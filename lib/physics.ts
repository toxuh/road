export type Car = {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  speed: number;
  angularVelocity: number;
  maxAngularVelocity: number;
  turnAccel: number;
  angularDamping: number;
};

export const updateCar = (
  car: Car,
  keys: { left: boolean; right: boolean },
  dt: number,
) => {
  const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const desiredAV = steer * car.maxAngularVelocity;
  car.angularVelocity +=
    (desiredAV - car.angularVelocity) * Math.min(1, 8 * dt);
  car.angularVelocity *= 1 - Math.min(1, car.angularDamping * dt);
  car.angle += car.angularVelocity * dt;
  const vx = Math.sin(car.angle) * car.speed * dt;
  car.x += vx;
  const forwardDistance = car.speed * dt;
  return forwardDistance;
};
