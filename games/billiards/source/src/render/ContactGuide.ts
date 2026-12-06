import { getPocketGeometry, getRailSegments } from '../physics/pool';
import type { BallState, TableConfig, Vec2 } from '../physics/types';

export interface ContactPreview { end: Vec2; ballId: string | null; objectPath: Vec2[] }

const dot = (a: Vec2, b: Vec2) => a.x * b.x + a.z * b.z;
const delta = (a: Vec2, b: Vec2) => ({ x: a.x - b.x, z: a.z - b.z });
const along = (a: Vec2, dir: Vec2, t: number) => ({ x: a.x + dir.x * t, z: a.z + dir.z * t });

function circleEntry(origin: Vec2, dir: Vec2, center: Vec2, radius: number): number {
  const offset = delta(center, origin), forward = dot(offset, dir);
  const side = offset.x * dir.z - offset.z * dir.x;
  const chord = radius * radius - side * side;
  return forward > 0 && chord >= 0 ? Math.max(0, forward - Math.sqrt(chord)) : Infinity;
}

function boundaryDistance(table: TableConfig, origin: Vec2, dir: Vec2) {
  let nearest = Infinity;
  for (const { a, b, normal } of getRailSegments(table)) {
    const speed = dot(dir, normal);
    if (speed < -1e-10) {
      const t = (table.ballRadius - dot(delta(origin, a), normal)) / speed;
      const segment = delta(b, a), projection = dot(delta(along(origin, dir, t), a), segment);
      if (t >= 0 && projection >= 0 && projection <= dot(segment, segment)) nearest = Math.min(nearest, t);
    }
    nearest = Math.min(nearest, circleEntry(origin, dir, a, table.ballRadius), circleEntry(origin, dir, b, table.ballRadius));
  }
  for (const { throat, outward } of getPocketGeometry(table)) {
    const speed = dot(dir, outward);
    if (speed <= 0) continue;
    const t = dot(delta(throat.a, origin), outward) / speed;
    const segment = delta(throat.b, throat.a), projection = dot(delta(along(origin, dir, t), throat.a), segment);
    if (t >= 0 && projection >= 0 && projection <= dot(segment, segment)) nearest = Math.min(nearest, t);
  }
  return nearest;
}

/** First contact for straight rolling geometry. Direction markers do not simulate spin or speed. */
export function firstContactGuide(table: TableConfig, balls: readonly BallState[], cue: BallState, angle: number): ContactPreview {
  const dir = { x: Math.cos(angle), z: Math.sin(angle) }, radius = table.ballRadius;
  let distance = boundaryDistance(table, cue.position, dir), hit: BallState | undefined;
  for (const ball of balls) {
    if (ball.id === cue.id || ball.pocketed) continue;
    const t = circleEntry(cue.position, dir, ball.position, 2 * radius);
    if (t < distance) { distance = t; hit = ball; }
  }
  const end = along(cue.position, dir, Number.isFinite(distance) ? distance : 0);
  const objectPath: Vec2[] = [];
  if (hit) {
    const normal = delta(hit.position, end), length = Math.hypot(normal.x, normal.z);
    if (length > 0) {
      normal.x /= length; normal.z /= length;
      let travel = Math.min(radius * 9, boundaryDistance(table, hit.position, normal));
      for (const ball of balls) {
        if (ball.id !== cue.id && ball.id !== hit.id && !ball.pocketed)
          travel = Math.min(travel, circleEntry(hit.position, normal, ball.position, 2 * radius));
      }
      if (travel > radius) objectPath.push(hit.position, along(hit.position, normal, travel));
    }
  }
  return { end, ballId: hit?.id ?? null, objectPath };
}
