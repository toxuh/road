export type Obstacle = {
  s: number;
  offset: number;
  w: number;
  h: number;
  vx: number;
  moving: boolean;
};

export const ensureObstacles = (
  obstacles: Obstacle[],
  sStart: number,
  sMax: number,
  roadWidth: number,
) => {
  while (obstacles.length === 0 || obstacles[obstacles.length - 1].s < sMax) {
    const lastS =
      obstacles.length === 0 ? sStart : obstacles[obstacles.length - 1].s;
    const s = lastS + 200 + Math.random() * 800;
    const offset = (Math.random() * 2 - 1) * (roadWidth / 2 - 40);
    const w = 24 + Math.random() * 40;
    const h = 24 + Math.random() * 40;
    const moving = Math.random() < 0.25;
    const vx = moving ? (Math.random() * 2 - 1) * 60 : 0;
    obstacles.push({ s, offset, w, h, vx, moving });
  }
};

export const updateObstacles = (obstacles: Obstacle[], dt: number) => {
  for (let i = 0; i < obstacles.length; i++) {
    const ob = obstacles[i];
    if (ob.moving) ob.offset += ob.vx * dt;
  }
};

export const resetObstacles = (obstacles: Obstacle[]) => {
  obstacles.length = 0;
};
