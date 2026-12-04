import RAPIER from '@dimforge/rapier3d-compat';
import { FULL_RACK } from './rules.js';

export const physicsReady = RAPIER.init();
export const BALL_RADIUS = 0.108;
export const FRAME_RATE = 60;
export const HEAD_PIN_Z = -18;
export const PIN_CENTER = 0.164;
const STEP = 1 / 120;
const GUTTER_EDGE = 0.567;
const GUTTER_DEPTH = 0.218;
const HANDOFF_Z = -17.47;
const IDENTITY = [0, 0, 0, 1];
const SPACING = 0.305;

export const RACK = Array.from({ length: 4 }, (_, row) =>
  Array.from({ length: row + 1 }, (_, column) => [
    (column - row / 2) * SPACING, PIN_CENTER, HEAD_PIN_Z - row * SPACING * 0.8660254,
  ]),
).flat();

const PIN_PROFILE = [
  [-0.164, 0.032], [-0.155, 0.039], [-0.119, 0.057], [-0.074, 0.061],
  [-0.029, 0.054], [0.026, 0.035], [0.077, 0.029], [0.116, 0.039],
  [0.158, 0.039], [0.191, 0.026], [0.207, 0.008],
];
const rings = [
  [1, 0], [0.70710678, 0.70710678], [0, 1], [-0.70710678, 0.70710678],
  [-1, 0], [-0.70710678, -0.70710678], [0, -1], [0.70710678, -0.70710678],
];
const hull = new Float32Array(PIN_PROFILE.flatMap(([y, radius]) =>
  rings.flatMap(([x, z]) => [x * radius, y, z * radius]),
));

export function sanitizeIntent(intent) {
  if (!intent) return null;
  const { x, aim, hook, power } = intent;
  return Number.isFinite(x) && Math.abs(x) <= 0.48
    && Number.isFinite(aim) && Math.abs(aim) <= 0.82
    && Number.isFinite(hook) && Math.abs(hook) <= 1
    && Number.isFinite(power) && power >= 0.2 && power <= 1
    ? { x, aim, hook, power } : null;
}

function positionAt(intent, z) {
  const t = -z / -HEAD_PIN_Z;
  const hook = intent.hook * (0.54 - 0.21 * intent.power);
  return intent.x + (intent.aim - intent.x) * t + hook * t * t * t;
}

export function aimGuide(intent) {
  const guide = [];
  for (let i = 0; i <= 60; i++) {
    const z = i * HEAD_PIN_Z / 60;
    const x = positionAt(intent, z);
    guide.push({ x, z });
    if (Math.abs(x) > GUTTER_EDGE) break;
  }
  return guide;
}

export function restingView(mask, x) {
  return {
    ball: [x, BALL_RADIUS, 0, ...IDENTITY],
    pins: RACK.map((pin, i) => mask & (1 << i) ? [...pin, ...IDENTITY] : null),
  };
}

function pose(body) {
  const p = body.translation();
  const q = body.rotation();
  return [p.x, p.y, p.z, q.x, q.y, q.z, q.w];
}

function stood(body, p) {
  if (!body) return false;
  const [x, y, z, qx, , qz] = p;
  const up = 1 - 2 * (qx * qx + qz * qz);
  return y > 0.14 && up > 0.85 && Math.abs(x) < GUTTER_EDGE && z > -19.38;
}

export function simulateDelivery(mask, rawIntent) {
  const intent = sanitizeIntent(rawIntent);
  if (!Number.isInteger(mask) || mask < 0 || mask > FULL_RACK || !intent) {
    throw new RangeError('Invalid bowling simulation');
  }
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP;
  world.numSolverIterations = 8;
  const floor = (halfWidth, x, y) => world.createCollider(RAPIER.ColliderDesc
    .cuboid(halfWidth, 0.10, 10.2).setTranslation(x, y - 0.1, -9.25)
    .setFriction(0.38).setRestitution(0.09).setCollisionGroups(0x0001ffff));
  floor(0.55, 0, 0);
  floor(0.19, -0.74, -GUTTER_DEPTH);
  floor(0.19, 0.74, -GUTTER_DEPTH);

  const pins = RACK.map(([x, y, z], index) => {
    if (!(mask & (1 << index))) return null;
    const pin = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, y, z).setLinearDamping(0.15).setAngularDamping(0.18));
    world.createCollider(RAPIER.ColliderDesc.convexHull(hull)
      .setMass(1.53).setRestitution(0.36).setFriction(0.33).setCollisionGroups(0x0004ffff), pin);
    return pin;
  });

  const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(intent.x, BALL_RADIUS + 0.001, 0).setCcdEnabled(true).setCanSleep(false));
  const collider = world.createCollider(RAPIER.ColliderDesc.ball(BALL_RADIUS)
    .setMass(6.35).setFriction(0.20).setRestitution(0.22).setCollisionGroups(0x0002ffff), ball);

  const speed = 5.55 + intent.power * 7.45;
  const frames = [];
  const maxTicks = Math.ceil((19 / speed + 1.16) / STEP);
  let gutter = false;
  let impactFrame = -1;
  try {
    for (let tick = 0; tick <= maxTicks; tick++) {
      if (tick % 2 === 0) {
        const ballPose = pose(ball);
        const pinPoses = pins.map(pin => pin ? pose(pin) : null);
        if (impactFrame < 0 && ballPose[2] < -17.65 && pinPoses.some((p, i) =>
          p && (Math.abs(p[0] - RACK[i][0]) + Math.abs(p[2] - RACK[i][2]) > 0.012))) {
          impactFrame = frames.length;
        }
        frames.push({ ball: ballPose[1] > -0.9 ? ballPose : null, pins: pinPoses });
      }
      const position = ball.translation();
      if (position.z > HANDOFF_Z || gutter) {
        const nextZ = position.z - speed * STEP;
        const pathX = positionAt(intent, nextZ);
        if (!gutter && Math.abs(pathX) > GUTTER_EDGE) {
          gutter = true;
          collider.setCollisionGroups(0x00020001);
        }
        const nextX = gutter ? Math.sign(position.x) * 0.73 : pathX;
        const vx = gutter ? (nextX - position.x) * 9 : (nextX - position.x) / STEP;
        ball.setLinvel({ x: vx, y: ball.linvel().y, z: -speed }, true);
        ball.setAngvel({ x: -speed / BALL_RADIUS, y: intent.hook * 9, z: -vx / BALL_RADIUS }, true);
      }
      world.step();
    }
    const standingAfter = gutter ? mask : pins.reduce((standing, pin, index) =>
      stood(pin, pin && pose(pin)) ? standing | (1 << index) : standing, 0);
    return { standingAfter, frames, impactFrame, gutter };
  } finally {
    world.free();
  }
}
