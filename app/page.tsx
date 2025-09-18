"use client";

import { useEffect, useRef, useState } from "react";
import { ensureSegments, getCenterOffsetAtS, type Segment } from "../lib/road";
import { Car, updateCar } from "../lib/physics";
import SettingsPanel from "../components/SettingsPanel";

const Home = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showHelp, setShowHelp] = useState(true);
  const [roadWidth, setRoadWidth] = useState(520);
  const [carSpeed, setCarSpeed] = useState(220);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    const DPR = Math.max(window.devicePixelRatio || 1, 1);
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
      speed: 220,
      angularVelocity: 0,
      maxAngularVelocity: Math.PI / 1.6,
      turnAccel: Math.PI * 2,
      angularDamping: 4,
    };
    const segments: Segment[] = [];
    const totalLengthRef = { value: 0 };
    let pathScroll = 0;
    const keys = { left: false, right: false };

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

    const obstacles: { s: number; offset: number; w: number; h: number }[] = [];
    const ensureObstacles = (sMax: number) => {
      while (
        obstacles.length < 100 &&
        (obstacles.length === 0 || obstacles[obstacles.length - 1].s < sMax)
      ) {
        const s =
          obstacles.length === 0
            ? pathScroll + 200
            : obstacles[obstacles.length - 1].s + 200 + Math.random() * 800;
        const offset = (Math.random() * 2 - 1) * (road.width / 2 - 40);
        obstacles.push({
          s,
          offset,
          w: 24 + Math.random() * 40,
          h: 24 + Math.random() * 40,
        });
      }
    };

    const keyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
      if (e.key === "?") setShowHelp((v) => !v);
    };
    const keyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
    };

    const clamp = (v: number, a: number, b: number) =>
      Math.max(a, Math.min(b, v));

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    const draw = (timestamp: number) => {
      const dt = Math.min(0.05, (timestamp - last) / 1000);
      last = timestamp;
      const w = canvas.width / DPR;
      const h = canvas.height / DPR;
      ensureSegments(segments, totalLengthRef, pathScroll + h + 400);
      car.speed = carSpeed;
      const forwardDistance = updateCar(car, keys, dt);
      pathScroll += forwardDistance;
      const centerAtCar = getCenterOffsetAtS(segments, pathScroll);
      const roadLeft = w / 2 + centerAtCar - road.width / 2 + car.width / 2;
      const roadRight = w / 2 + centerAtCar + road.width / 2 - car.width / 2;
      const absX = w / 2 + car.x;
      const clampedX = clamp(absX, roadLeft, roadRight);
      car.x = clampedX - w / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#6fc3df";
      ctx.fillRect(0, 0, w, h);
      const leftPoints: { x: number; y: number }[] = [];
      const rightPoints: { x: number; y: number }[] = [];
      const step = 4;
      for (let y = 0; y <= h; y += step) {
        const s = pathScroll + (car.y - y);
        const cx = w / 2 + getCenterOffsetAtS(segments, s);
        leftPoints.push({ x: cx - road.width / 2, y });
        rightPoints.push({ x: cx + road.width / 2, y });
      }
      ctx.beginPath();
      ctx.moveTo(leftPoints[0].x, leftPoints[0].y);
      for (let i = 1; i < leftPoints.length; i++)
        ctx.lineTo(leftPoints[i].x, leftPoints[i].y);
      for (let i = rightPoints.length - 1; i >= 0; i--)
        ctx.lineTo(rightPoints[i].x, rightPoints[i].y);
      ctx.closePath();
      ctx.fillStyle = "#2b2b2b";
      ctx.fill();
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      const laneWidth = road.width / road.laneCount;
      const period = road.stripeHeight + road.stripeGap;
      const sMin = pathScroll + car.y - h;
      const sMax = pathScroll + car.y;
      const start = Math.floor(sMin / period) * period;
      for (let s = start; s < sMax + period; s += period) {
        const stripeS = s;
        const stripeY = car.y + pathScroll - stripeS;
        if (stripeY < -road.stripeHeight) continue;
        if (stripeY > h) break;
        const cx = w / 2 + getCenterOffsetAtS(segments, stripeS);
        const lx = cx - 4;
        ctx.fillStyle = "#fff700";
        ctx.fillRect(lx, stripeY, 8, road.stripeHeight);
      }

      for (let y = 0; y <= h; y += 16) {
        const s = pathScroll + (car.y - y);
        const cx = w / 2 + getCenterOffsetAtS(segments, s);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cx - 3, y - 3, 6, 6);
      }

      ensureObstacles(pathScroll + h);
      for (let i = 0; i < obstacles.length; i++) {
        const ob = obstacles[i];
        const cx = w / 2 + getCenterOffsetAtS(segments, ob.s);
        const ox = cx + ob.offset;
        const oy = car.y + pathScroll - ob.s;
        if (oy < -200 || oy > h + 200) continue;
        ctx.fillStyle = "#ffb703";
        ctx.fillRect(ox - ob.w / 2, oy - ob.h / 2, ob.w, ob.h);
        const carLeft = w / 2 + car.x - car.width / 2;
        const carRight = w / 2 + car.x + car.width / 2;
        const carTop = car.y - car.height / 2;
        const carBottom = car.y + car.height / 2;
        const obLeft = ox - ob.w / 2;
        const obRight = ox + ob.w / 2;
        const obTop = oy - ob.h / 2;
        const obBottom = oy + ob.h / 2;
        const hit = !(
          carRight < obLeft ||
          carLeft > obRight ||
          carBottom < obTop ||
          carTop > obBottom
        );
        if (hit) {
          ctx.fillStyle = "rgba(255,0,0,0.6)";
          ctx.fillRect(0, 0, w, h);
        }
      }

      const wallLeftX = w / 2 + centerAtCar - road.width / 2;
      const wallRightX = w / 2 + centerAtCar + road.width / 2;
      ctx.fillStyle = "#a8dadc";
      ctx.fillRect(0, 0, Math.max(0, wallLeftX), h);
      ctx.fillRect(Math.min(w, wallRightX), 0, Math.max(0, w - wallRightX), h);
      const absXAfterClamp = w / 2 + car.x;
      const collidedWall =
        absXAfterClamp <= wallLeftX + car.width / 2 ||
        absXAfterClamp >= wallRightX - car.width / 2;
      if (collidedWall) {
        ctx.fillStyle = "rgba(255,0,0,0.12)";
        ctx.fillRect(0, 0, w, h);
      }
      const carScreenX = w / 2 + car.x;
      const carScreenY = car.y;
      ctx.save();
      ctx.translate(carScreenX, carScreenY);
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
    };
  }, [roadWidth, carSpeed]);

  return (
    <div className="fixed inset-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <SettingsPanel
        roadWidth={roadWidth}
        setRoadWidth={setRoadWidth}
        carSpeed={carSpeed}
        setCarSpeed={setCarSpeed}
      />
      {showHelp && (
        <div className="absolute top-4 right-4 bg-black/40 text-white rounded-md p-3 text-sm">
          <div className="font-medium">Controls</div>
          <div className="mt-2">ArrowLeft / ArrowRight to steer</div>
          <div className="mt-1">? to toggle help</div>
        </div>
      )}
    </div>
  );
};

export default Home;
