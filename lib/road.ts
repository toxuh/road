export type Segment = {
  start: number;
  length: number;
  curvature: number;
  widthDelta: number;
  elevationDelta: number;
};

export const createSegment = (totalLength: number): Segment => {
  const length = 400 + Math.random() * 1000;
  const curvature = (Math.random() * 0.16 - 0.08) * 0.5;
  const widthDelta = (Math.random() * 2 - 1) * 40;
  const elevationDelta = (Math.random() * 2 - 1) * 40;
  return { start: totalLength, length, curvature, widthDelta, elevationDelta };
};

export const ensureSegments = (
  segments: Segment[],
  totalLengthRef: { value: number },
  needed: number,
) => {
  while (totalLengthRef.value < needed) {
    const seg = createSegment(totalLengthRef.value);
    segments.push(seg);
    totalLengthRef.value += seg.length;
  }
};

export const getCenterOffsetAtS = (segments: Segment[], s: number) => {
  let offset = 0;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (s >= seg.start + seg.length) {
      offset += seg.curvature * seg.length;
      continue;
    }
    if (s >= seg.start) {
      offset += seg.curvature * (s - seg.start);
      break;
    }
    break;
  }
  return offset;
};

export const getRoadWidthAtS = (
  segments: Segment[],
  baseWidth: number,
  s: number,
) => {
  let width = baseWidth;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (s >= seg.start + seg.length) {
      width += seg.widthDelta;
      continue;
    }
    if (s >= seg.start) {
      width += seg.widthDelta * ((s - seg.start) / seg.length);
      break;
    }
    break;
  }
  return Math.max(200, width);
};

export const getElevationAtS = (segments: Segment[], s: number) => {
  let elev = 0;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (s >= seg.start + seg.length) {
      elev += seg.elevationDelta;
      continue;
    }
    if (s >= seg.start) {
      elev += seg.elevationDelta * ((s - seg.start) / seg.length);
      break;
    }
    break;
  }
  return elev;
};
