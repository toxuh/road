export type Segment = { start: number; length: number; curvature: number };

export const createSegment = (totalLength: number): Segment => {
  const length = 400 + Math.random() * 1000;
  const curvature = (Math.random() * 0.16 - 0.08) * 0.5;
  return { start: totalLength, length, curvature };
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
