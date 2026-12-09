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

export function releaseSpeed(points, distance, time, window = 84) {
  const first = points[0];
  const end = points.at(-1);
  const start = Math.max(first.time, time - window);
  if (start >= end.time) return 0;
  let i = points.length - 1;
  while (i > 0 && points[i - 1].time > start) i--;
  const from = points[Math.max(0, i - 1)];
  const to = points[i];
  const fraction = (start - from.time) / Math.max(1, to.time - from.time);
  const startY = from.y + (to.y - from.y) * fraction;
  return clamp((startY - end.y) * 78 / (distance * Math.max(24, time - start)), 0, 1);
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

  const speed = releaseSpeed(points, throwDistance, releaseTime);
  const stretch = Math.sqrt(clamp(forward / throwDistance, 0, 1));
  return {
    forward, hook, bend,
    aim: clamp(early * 1.25 + clamp(late - early, -0.45, 0.45) * 0.075, -0.82, 0.82),
    power: 0.31 + stretch * 0.21 + speed * 0.48,
    loft: 0.10 + speed * 0.80,
  };
}
