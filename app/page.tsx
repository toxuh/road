"use client";

import { useEffect, useRef } from "react";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    let raf = 0;
    let last = performance.now();

    const DPR = Math.max(window.devicePixelRatio || 1, 1);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      canvas.width = Math.floor(w * DPR);
      canvas.height = Math.floor(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const road = {
      width: 360,
      laneCount: 2,
      stripeHeight: 40,
      stripeGap: 40,
      offset: 0,
    };

    const car = {
      x: 0,
      y: 0,
      width: 40,
      height: 70,
      angle: 0,
      speed: 220,
      turnSpeed: Math.PI / 2,
    };

    car.y = window.innerHeight * 0.75;
    car.x = 0;

    const keys = { left: false, right: false };

    function keyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
    }
    function keyUp(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
    }

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    function clamp(v: number, a: number, b: number) {
      return Math.max(a, Math.min(b, v));
    }

    function draw(timestamp: number) {
      const dt = Math.min(0.05, (timestamp - last) / 1000);
      last = timestamp;

      const w = canvas.width / DPR;
      const h = canvas.height / DPR;

      const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      car.angle += steer * car.turnSpeed * dt;

      const vx = Math.sin(car.angle) * car.speed * dt;
      const vy = -Math.cos(car.angle) * car.speed * dt;

      car.x += vx;
      car.y += vy;

      const forwardDistance = Math.hypot(vx, vy);
      road.offset = (road.offset + forwardDistance) % (road.stripeHeight + road.stripeGap);
      car.y = h * 0.75;

      const roadLeft = w / 2 - road.width / 2 + car.width / 2;
      const roadRight = w / 2 + road.width / 2 - car.width / 2;
      const absX = w / 2 + car.x;
      const clampedX = clamp(absX, roadLeft, roadRight);
      car.x = clampedX - w / 2;

      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#6fc3df";
      ctx.fillRect(0, 0, w, h);

      const rx = w / 2 - road.width / 2;
      ctx.fillStyle = "#2b2b2b";
      ctx.fillRect(rx, 0, road.width, h);

      ctx.strokeStyle = "#111";
      ctx.lineWidth = 4;
      ctx.strokeRect(rx, 0, road.width, h);

      ctx.fillStyle = "#fff";
      const laneWidth = road.width / road.laneCount;
      for (let i = 1; i < road.laneCount; i++) {
        const cx = rx + i * laneWidth - 2;
        let y0 = -road.offset;
        while (y0 < h) {
          ctx.fillRect(cx, y0, 4, road.stripeHeight);
          y0 += road.stripeHeight + road.stripeGap;
        }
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
    }

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, []);

  return (
    <div className="fixed inset-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
