export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function xAtHeight(points, y) {
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    if (from.y > y && to.y <= y) {
      const fraction = (from.y - y) / (from.y - to.y);
      return from.x + (to.x - from.x) * fraction;
    }
  }
  return points.at(-1).x;
}

export function measureStroke(points, throwDistance, releaseTime = points.at(-1).time) {
  const start = points[0];
  const end = points.at(-1);
  const forward = Math.max(0, start.y - end.y);
  const entry = 0.10;
  const halfway = 0.56;
  const entryX = xAtHeight(points, start.y - forward * entry);
  const middleX = xAtHeight(points, start.y - forward * halfway);
  const early = (middleX - entryX) / Math.max(1, forward * (halfway - entry));
  const late = (end.x - middleX) / Math.max(1, forward * (1 - halfway));
  const bend = Math.atan(late) - Math.atan(early);
  const deadZone = 0.075;
  const curvature = bend - clamp(bend, -deadZone, deadZone);
  const hook = clamp(curvature / 0.62, -1, 1) * clamp((forward - 12) / 18, 0, 1);

  const cutoff = releaseTime - 100;
  let sample = start;
  for (let i = points.length - 2; i > 0; i--) {
    sample = points[i];
    if (sample.time <= cutoff) break;
  }
  const speed = clamp((sample.y - end.y) / Math.max(26, releaseTime - sample.time), 0, 1);
  const stretch = Math.sqrt(clamp(forward / throwDistance, 0, 1));
  return {
    forward, hook,
    aim: clamp(early * 1.25 + clamp(late - early, -0.45, 0.45) * 0.075, -0.82, 0.82),
    power: clamp(0.29 + stretch * 0.45 + speed * 0.32, 0.2, 1),
    loft: 0.12 + speed * 0.8,
  };
}
