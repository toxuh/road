"use client";

import { useEffect, useRef } from "react";
import {
  ensureSegments,
  getCenterOffsetAtS,
  getRoadWidthAtS,
  type Segment,
} from "../lib/road";
import { Car, updateCar } from "../lib/physics";
import {
  ensureObstacles,
  updateObstacles,
  type Obstacle,
} from "../lib/obstacles";
import { rectsCollideSAT } from "../lib/collision";
import { getElevationAtS } from "../lib/road";
import { createAgent } from "../lib/ai";

type Props = {
  roadWidth: number;
  carSpeed: number;
  obstacleCount?: number;
  obsOpts?: {
    spacing?: number;
    movingProb?: number;
    sizeMin?: number;
    sizeMax?: number;
    maxCount?: number;
    speedMultiplier?: number;
  };
  onCrash?: () => void;
  onDistance?: (meters: number) => void;
  resetSignal?: number;
  aiDrive?: boolean;
  aiTrain?: boolean;
  onStats?: (s: {
    episodes: number;
    avgReward: number;
    lastReward: number;
  }) => void;
};

const CanvasRenderer = ({
  roadWidth,
  carSpeed,
  obsOpts,
  onCrash,
  onDistance,
  resetSignal,
  aiDrive,
  aiTrain,
  onStats,
}: Props) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const DPR = Math.max(window.devicePixelRatio || 1, 1);
    let raf = 0;
    let last = performance.now();
    let crashed = false;
    const road = {
      width: roadWidth,
      laneCount: 2,
      stripeHeight: 40,
      stripeGap: 40,
    };
    const car: Car = {
      x: 0,
      y: 0,
      width: 40,
      height: 70,
      angle: 0,
      speed: carSpeed,
      angularVelocity: 0,
      maxAngularVelocity: Math.PI / 1.6,
      turnAccel: Math.PI * 2,
      angularDamping: 4,
    };
    const segments: Segment[] = [];
    const totalLengthRef = { value: 0 };
    let pathScroll = 0;
    const keys = { left: false, right: false };
    const obstacles: Obstacle[] = [];
    const agent = createAgent();
    let episodeBuffer: { features: number[]; action: number }[] = [];
    let episodes = 0;
    let totalReward = 0;
    let lastReward = 0;
    let saveTimer: number | null = null;
    agent.loadFromServer().then(() => {});
    if (obsOpts && typeof window !== "undefined") {
      saveTimer = window.setInterval(() => agent.saveToServer(), 15000);
    }

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      car.y = h * 0.75;
    };

    const keyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
    };
    const keyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    const draw = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const w = canvas.width / DPR;
      const h = canvas.height / DPR;
      ensureSegments(segments, totalLengthRef, pathScroll + h + 400);
      car.speed = carSpeed;
      let steerInput = 0;
      const features = [
        car.x,
        Math.sin(car.angle),
        Math.cos(car.angle),
        car.angularVelocity,
        car.speed,
        pathScroll % 100,
      ];
      if (aiDrive) {
        steerInput = agent.predict(features);
      } else {
        steerInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      }
      // apply steer
      car.angularVelocity +=
        (steerInput - car.angularVelocity) * Math.min(1, 8 * dt);
      const forward = updateCar(car, keys, dt);
      pathScroll += forward;
      episodeBuffer.push({ features, action: steerInput });
      if (onDistance) {
        const meters = Math.floor(pathScroll / 5);
        onDistance(meters);
      }
      updateObstacles(obstacles, dt);
      ensureObstacles(
        obstacles,
        pathScroll,
        pathScroll + h + 400,
        road.width,
        obsOpts,
      );
      const centerAtCar = getCenterOffsetAtS(segments, pathScroll);
      const centerElev = getElevationAtS(segments, pathScroll);
      const roadShade = Math.max(0.2, 1 - Math.abs(centerElev) / 200);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#6fc3df";
      ctx.fillRect(0, 0, w, h);
      const leftPoints = [];
      const rightPoints = [];
      const step = 4;
      for (let y = 0; y <= h; y += step) {
        const s = pathScroll + (car.y - y);
        const cx = w / 2 + getCenterOffsetAtS(segments, s);
        const rw = getRoadWidthAtS(segments, road.width, s);
        leftPoints.push({ x: cx - rw / 2, y });
        rightPoints.push({ x: cx + rw / 2, y });
      }
      ctx.beginPath();
      ctx.moveTo(leftPoints[0].x, leftPoints[0].y);
      for (let i = 1; i < leftPoints.length; i++)
        ctx.lineTo(leftPoints[i].x, leftPoints[i].y);
      for (let i = rightPoints.length - 1; i >= 0; i--)
        ctx.lineTo(rightPoints[i].x, rightPoints[i].y);
      ctx.closePath();
      const baseRoad = 43;
      const rv = Math.max(0, Math.min(255, Math.floor(baseRoad * roadShade)));
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 4;
      ctx.stroke();
      const period = road.stripeHeight + road.stripeGap;
      const sMin = pathScroll + car.y - h;
      const sMax = pathScroll + car.y + h;
      const start = Math.floor(sMin / period) * period;
      for (let s = start; s < sMax + period; s += period) {
        const stripeS = s;
        const stripeY = car.y + pathScroll - stripeS;
        if (stripeY < -road.stripeHeight) continue;
        if (stripeY > h) break;
        const cx = w / 2 + getCenterOffsetAtS(segments, stripeS);
        ctx.fillStyle = "#fff700";
        ctx.fillRect(cx - 6, stripeY, 12, road.stripeHeight);
      }

      // center dashed line that moves with the road
      const dashH = 18;
      const gap = 18;
      const dashPeriod = dashH + gap;
      const sStart = Math.floor((pathScroll - h) / dashPeriod) * dashPeriod;
      for (let s = sStart; s < pathScroll + h + dashPeriod; s += dashPeriod) {
        const y = car.y + pathScroll - s;
        if (y < -dashH || y > h + dashH) continue;
        const cx = w / 2 + getCenterOffsetAtS(segments, s);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cx - 2, y - dashH / 2, 4, dashH);
      }
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const ob = obstacles[i];
        const cx = w / 2 + getCenterOffsetAtS(segments, ob.s);
        const ox = cx + ob.offset;
        const oy = car.y + pathScroll - ob.s;
        if (oy < -400 || oy > h + 400) continue;
        if (ob.type === "rotating") {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(ob.angle ?? 0);
          ctx.fillStyle = "#ff7b00";
          ctx.fillRect(-ob.w / 2, -ob.h / 2, ob.w, ob.h);
          ctx.restore();
        } else if (ob.type === "pickup") {
          ctx.fillStyle = "#00d4ff";
          ctx.beginPath();
          ctx.arc(ox, oy, Math.max(6, ob.w / 3), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#ffb703";
          ctx.fillRect(ox - ob.w / 2, oy - ob.h / 2, ob.w, ob.h);
        }
        const hit = rectsCollideSAT(
          w / 2 + car.x,
          car.y,
          car.angle,
          car.width,
          car.height,
          ox,
          oy,
          ob.w,
          ob.h,
        );
        if (hit) {
          if (ob.type === "pickup") {
            obstacles.splice(i, 1);
          } else {
            crashed = true;
            lastReward = -1;
            if (aiTrain) {
              for (let t = 0; t < episodeBuffer.length; t++) {
                const e = episodeBuffer[t];
                const r = -1 * (1 - t / episodeBuffer.length);
                agent.update(e.features, e.action, r);
              }
              episodes++;
              totalReward += -1;
              if (onStats)
                onStats({
                  episodes,
                  avgReward: totalReward / episodes,
                  lastReward,
                });
            }
            if (onCrash) onCrash();
            break;
          }
        }
      }
      if (crashed) return;
      const wallLeftX = w / 2 + centerAtCar - road.width / 2;
      const wallRightX = w / 2 + centerAtCar + road.width / 2;
      ctx.fillStyle = "#a8dadc";
      ctx.fillRect(0, 0, Math.max(0, wallLeftX), h);
      ctx.fillRect(Math.min(w, wallRightX), 0, Math.max(0, w - wallRightX), h);
      const hitWall = rectsCollideSAT(
        w / 2 + car.x,
        car.y,
        car.angle,
        car.width,
        car.height,
        wallLeftX / 2,
        car.y,
        wallLeftX,
        h,
      );
      const hitWall2 = rectsCollideSAT(
        w / 2 + car.x,
        car.y,
        car.angle,
        car.width,
        car.height,
        (wallRightX + w) / 2,
        car.y,
        w - wallRightX,
        h,
      );
      if (hitWall || hitWall2) {
        crashed = true;
        lastReward = -1;
        if (aiTrain) {
          for (let t = 0; t < episodeBuffer.length; t++) {
            const e = episodeBuffer[t];
            const r = -1 * (1 - t / episodeBuffer.length);
            agent.update(e.features, e.action, r);
          }
          episodes++;
          totalReward += -1;
          if (onStats)
            onStats({
              episodes,
              avgReward: totalReward / episodes,
              lastReward,
            });
        }
        if (onCrash) onCrash();
        ctx.fillStyle = "rgba(255,0,0,0.12)";
        ctx.fillRect(0, 0, w, h);
        return;
      }
      ctx.save();
      ctx.translate(w / 2 + car.x, car.y);
      ctx.rotate(car.angle);
      ctx.fillStyle = "#e63946";
      ctx.fillRect(-car.width / 2, -car.height / 2, car.width, car.height);
      ctx.fillStyle = "#222";
      ctx.fillRect(-car.width / 2 + 4, -car.height / 2 + 6, 8, 6);
      ctx.fillRect(car.width / 2 - 12, -car.height / 2 + 6, 8, 6);
      ctx.fillRect(-car.width / 2 + 4, car.height / 2 - 12, 8, 6);
      ctx.fillRect(car.width / 2 - 12, car.height / 2 - 12, 8, 6);
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      if (saveTimer) clearInterval(saveTimer);
      agent.saveToServer().then(() => {});
    };
  }, [
    roadWidth,
    carSpeed,
    resetSignal,
    obsOpts,
    onCrash,
    onDistance,
    aiDrive,
    aiTrain,
    onStats,
  ]);

  return <canvas ref={ref} className="w-full h-full block" />;
};

export default CanvasRenderer;
