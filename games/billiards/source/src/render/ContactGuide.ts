import { earliestContact, resolveBallCollision } from '../physics/CollisionSystem';
import { FIXED_DT } from '../physics/config';
import type { PhysicsConfig } from '../physics/config';
import { applyCloth, applyCueImpulse } from '../physics/SpinSystem';
import type { BallState, ShotInput, TableConfig, Vec2 } from '../physics/types';

export interface ContactPreview { end: Vec2; ballId: string | null; objectPath: Vec2[] }

function copyBall(ball: BallState): BallState {
  return { ...ball, position: { ...ball.position }, velocity: { ...ball.velocity }, angularVelocity: { ...ball.angularVelocity } };
}

/** Before the first contact a level cue's path stays straight. Sweep once along
 * that ray, then use the engine's cloth half-steps to find speed and spin at impact. */
export function firstContactGuide(
  table: TableConfig, balls: readonly BallState[], cue: BallState, shot: ShotInput, config: PhysicsConfig,
): ContactPreview {
  const r = table.ballRadius;
  const dir = { x: Math.cos(shot.angle), z: Math.sin(shot.angle) };
  const trial = copyBall(cue);
  const cueIndex = balls.indexOf(cue);
  const ray = balls.map((ball, index) => index === cueIndex ? { ...trial, velocity: dir } : ball);
  const horizon = Math.hypot(table.width, table.height) + r;
  const contact = earliestContact(ray, table, horizon);
  const limit = contact?.time ?? horizon;
  const objectIndex = contact?.b === undefined ? -1 : contact.a === cueIndex ? contact.b : contact.a;
  applyCueImpulse(trial, shot, r, shot.power * config.maxShotSpeed);
  let distance = 0;
  do {
    applyCloth(trial, FIXED_DT / 2, r, config);
    const speed = Math.hypot(trial.velocity.x, trial.velocity.z);
    if (speed <= config.restSpeed) break;
    distance = Math.min(limit, distance + speed * FIXED_DT);
    if (distance < limit) applyCloth(trial, FIXED_DT / 2, r, config);
  } while (distance < limit);
  const end = { x: cue.position.x + dir.x * distance, z: cue.position.z + dir.z * distance };
  const hit = objectIndex >= 0 && distance === limit ? balls[objectIndex] : undefined;
  const objectPath: Vec2[] = [];
  if (hit) {
    const object = copyBall(hit);
    trial.position = end;
    resolveBallCollision(trial, object, table, config);
    const speed = Math.hypot(object.velocity.x, object.velocity.z);
    if (speed > config.restSpeed) {
      const departure = { x: object.velocity.x / speed, z: object.velocity.z / speed };
      const inspection = balls.filter(ball => ball !== cue).map(ball => ball === hit ? { ...object, velocity: departure } : ball);
      const maxLength = Math.min(r * 14, speed * speed / (2 * config.rollingFriction * config.gravity));
      const travel = earliestContact(inspection, table, maxLength)?.time ?? maxLength;
      if (travel > r) {
        objectPath.push(hit.position, { x: hit.position.x + departure.x * travel, z: hit.position.z + departure.z * travel });
      }
    }
  }
  return { end, ballId: hit?.id ?? null, objectPath };
}
