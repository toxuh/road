export const rectsCollideSAT = (
  cx: number,
  cy: number,
  angle: number,
  w: number,
  h: number,
  ox: number,
  oy: number,
  ow: number,
  oh: number,
) => {
  const toWorld = (px: number, py: number) => {
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    return { x: px * cos - py * sin + cx, y: px * sin + py * cos + cy };
  };
  const aCorners = [
    toWorld(-w / 2, -h / 2),
    toWorld(w / 2, -h / 2),
    toWorld(w / 2, h / 2),
    toWorld(-w / 2, h / 2),
  ];
  const bCorners = [
    { x: ox - ow / 2, y: oy - oh / 2 },
    { x: ox + ow / 2, y: oy - oh / 2 },
    { x: ox + ow / 2, y: oy + oh / 2 },
    { x: ox - ow / 2, y: oy + oh / 2 },
  ];
  const axes: { x: number; y: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const p1 = aCorners[i];
    const p2 = aCorners[(i + 1) % 4];
    const edge = { x: p2.x - p1.x, y: p2.y - p1.y };
    axes.push({ x: -edge.y, y: edge.x });
  }
  axes.push({ x: 1, y: 0 }, { x: 0, y: 1 });
  const proj = (
    axis: { x: number; y: number },
    pts: { x: number; y: number }[],
  ) => {
    let min = Infinity;
    let max = -Infinity;
    const a = axis.x;
    const b = axis.y;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const d = (p.x * a + p.y * b) / Math.hypot(a, b);
      if (d < min) min = d;
      if (d > max) max = d;
    }
    return { min, max };
  };
  for (let i = 0; i < axes.length; i++) {
    const axis = axes[i];
    const pa = proj(axis, aCorners);
    const pb = proj(axis, bCorners);
    if (pa.max < pb.min || pb.max < pa.min) return false;
  }
  return true;
};
