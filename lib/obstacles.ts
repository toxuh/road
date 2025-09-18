export type Obstacle = {
  s: number;
  offset: number;
  w: number;
  h: number;
  vx: number;
  moving: boolean;
  type?: "static" | "moving" | "rotating" | "pickup";
  angle?: number;
  vangle?: number;
};

export const ensureObstacles = (
  obstacles: Obstacle[],
  sStart: number,
  sMax: number,
  roadWidth: number,
  opts: {
    spacing?: number;
    movingProb?: number;
    sizeMin?: number;
    sizeMax?: number;
    maxCount?: number;
    speedMultiplier?: number;
  } = {},
) => {
  const spacing = opts.spacing ?? 400;
  const movingProb = opts.movingProb ?? 0.25;
  const sizeMin = opts.sizeMin ?? 24;
  const sizeMax = opts.sizeMax ?? 64;
  const maxCount = opts.maxCount ?? 200;
  const speedMultiplier = opts.speedMultiplier ?? 1;
  while (obstacles.length === 0 || obstacles[obstacles.length - 1].s < sMax) {
    const lastS =
      obstacles.length === 0 ? sStart : obstacles[obstacles.length - 1].s;
    if (obstacles.length > maxCount) break;
    const s = lastS + spacing * (0.5 + Math.random());
    const offset = (Math.random() * 2 - 1) * (roadWidth / 2 - 40);
    const w = sizeMin + Math.random() * (sizeMax - sizeMin);
    const h = sizeMin + Math.random() * (sizeMax - sizeMin);
    const moving = Math.random() < movingProb;
    const vx = moving ? (Math.random() * 2 - 1) * 60 * speedMultiplier : 0;
    const isRot = Math.random() < 0.12;
    const isPickup = Math.random() < 0.08;
    const type: "static" | "moving" | "rotating" | "pickup" = isPickup
      ? "pickup"
      : isRot
        ? "rotating"
        : moving
          ? "moving"
          : "static";
    const angle = Math.random() * Math.PI * 2;
    const vangle = isRot ? (Math.random() * 2 - 1) * 2 : 0;
    obstacles.push({ s, offset, w, h, vx, moving, type, angle, vangle });
  }
};

export const updateObstacles = (obstacles: Obstacle[], dt: number) => {
  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    if (ob.moving) ob.offset += ob.vx * dt;
    if (ob.vangle) ob.angle = (ob.angle ?? 0) + (ob.vangle ?? 0) * dt;
  }
};

export const resetObstacles = (obstacles: Obstacle[]) => {
  obstacles.length = 0;
};
