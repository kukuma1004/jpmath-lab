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
const BALL_MASS = 5.44;
const GRAVITY = 9.81;
const RELEASE_Z = -0.12;
const IDENTITY = [0, 0, 0, 1];
const SPACING = 0.305;
const EFFECTIVE_MASS = BALL_MASS / 3.5; // Solid sphere, I = 2mR²/5.
const BALL_INERTIA = 0.4 * BALL_MASS * BALL_RADIUS * BALL_RADIUS;
const HOOK_SPIN = 34;
const SWING_LIMIT = 0.45;
const GUIDE_STEP = 0.36;
const GUIDE_END = HEAD_PIN_Z + 0.3;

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
  if (!intent || typeof intent !== 'object' || Array.isArray(intent)) return null;
  const { x, aim, hook, power, loft } = intent;
  const valid = Number.isFinite(x) && Math.abs(x) <= 0.48
    && Number.isFinite(aim) && Math.abs(aim) <= 0.82
    && Number.isFinite(hook) && Math.abs(hook) <= 1
    && Number.isFinite(power) && power >= 0.2 && power <= 1
    && (loft === undefined || (Number.isFinite(loft) && loft >= 0 && loft <= 1));
  if (!valid) return null;
  return loft === undefined ? { x, aim, hook, power } : { x, aim, hook, power, loft };
}

export function releaseHeight(loft) {
  return BALL_RADIUS + 0.028 + 0.115 * loft;
}

function positionAt(intent, z) {
  const t = -z / -HEAD_PIN_Z;
  const hook = intent.hook * (0.54 - 0.21 * intent.power);
  return intent.x + (intent.aim - intent.x) * t + hook * t * t * t;
}

function physicalSpeed(intent) {
  return 3.8 + intent.power * 6.25;
}

function releaseMotion(intent, speed, slope) {
  const revs = speed * (0.46 + 0.14 * intent.power) / BALL_RADIUS;
  return {
    linear: { x: speed * slope, y: -0.32 + 0.62 * intent.loft, z: -speed },
    angular: { x: -revs, y: 7 * intent.hook, z: -revs * slope - HOOK_SPIN * intent.hook },
  };
}

function laneGrip(z) {
  // Grip builds as the oil tapers off.
  const dry = Math.max(0, Math.min(1, (-z - 9) / 5));
  return 0.014 + 0.23 * dry * dry * (3 - 2 * dry);
}

// The ball alone on an endless lane, stepped like the full simulation:
// cheap enough to aim a hook and draw its line while the player swipes.
function traceRoll(intent, speed, slope, sample) {
  const { linear, angular } = releaseMotion(intent, speed, slope);
  let { x: vx, y: vy, z: vz } = linear;
  let { x: wx, z: wz } = angular;
  let x = intent.x;
  let y = releaseHeight(intent.loft);
  let z = RELEASE_Z;
  for (let tick = 0; tick < 1200; tick++) {
    if (y <= BALL_RADIUS + 0.002) {
      const slipX = vx + wz * BALL_RADIUS;
      const slipZ = vz - wx * BALL_RADIUS;
      const slip = Math.hypot(slipX, slipZ);
      if (slip >= 1e-5) {
        const impulse = Math.min(EFFECTIVE_MASS * slip, laneGrip(z) * BALL_MASS * GRAVITY * STEP) / slip;
        const jx = -slipX * impulse;
        const jz = -slipZ * impulse;
        vx += jx / BALL_MASS;
        vz += jz / BALL_MASS;
        wx -= BALL_RADIUS * jz / BALL_INERTIA;
        wz += BALL_RADIUS * jx / BALL_INERTIA;
      }
    }
    vy -= GRAVITY * STEP;
    const lastX = x;
    const lastZ = z;
    x += vx * STEP;
    y = Math.max(BALL_RADIUS, y + vy * STEP);
    if (y === BALL_RADIUS) vy = Math.max(0, vy);
    z += vz * STEP;
    if (sample && sample(x, z) === false) return x;
    if (z <= HEAD_PIN_Z) return lastX + (x - lastX) * (HEAD_PIN_Z - lastZ) / (z - lastZ);
  }
  return x;
}

// A hooked release leaves outward by as much as the ball will come back,
// so the aim is the board it reaches at the head pin. Straight balls keep
// their plain line.
function releaseSlope(intent, speed) {
  const distance = RELEASE_Z - HEAD_PIN_Z;
  let slope = (intent.aim - intent.x) / distance;
  if (!intent.hook) return slope;
  for (let i = 0; i < 3; i++) slope += (intent.aim - traceRoll(intent, speed, slope)) / distance;
  // A slow ball with a big hook would have to start off the lane: keep it on
  // the boards and let it come back past the aim instead.
  const side = Math.sign(intent.hook);
  for (let i = 0; i < 3; i++) {
    let widest = 0;
    let widestZ = RELEASE_Z;
    traceRoll(intent, speed, slope, (x, z) => {
      if (-side * x > widest) {
        widest = -side * x;
        widestZ = z;
      }
      return z > HANDOFF_Z;
    });
    if (widest <= SWING_LIMIT) break;
    slope += side * (widest - SWING_LIMIT) / (RELEASE_Z - widestZ);
  }
  return slope;
}

export function aimGuide(intent) {
  const guide = [];
  if (intent.loft !== undefined) {
    const speed = physicalSpeed(intent);
    let next = RELEASE_Z;
    guide.push({ x: intent.x, z: RELEASE_Z });
    traceRoll(intent, speed, releaseSlope(intent, speed), (x, z) => {
      if (z > next - GUIDE_STEP && z > GUIDE_END) return true;
      next = z;
      guide.push({ x, z });
      return z > GUIDE_END && Math.abs(x) <= GUTTER_EDGE;
    });
    return guide;
  }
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

export function pinIsStanding(p) {
  if (!p) return false;
  const [x, y, z, qx, , qz] = p;
  const up = 1 - 2 * (qx * qx + qz * qz);
  return y > 0.14 && up > 0.85 && Math.abs(x) < GUTTER_EDGE && z > -19.38;
}

function setRelease(ball, intent, speed) {
  const { linear, angular } = releaseMotion(intent, speed, releaseSlope(intent, speed));
  const wrist = intent.hook * 1.55;
  ball.setRotation({ x: 0, y: Math.sin(wrist), z: 0, w: Math.cos(wrist) }, true);
  ball.setLinvel(linear, true);
  ball.setAngvel(angular, true);
}

function laneTraction(ball, position) {
  const velocity = ball.linvel();
  const angular = ball.angvel();
  const slipX = velocity.x + angular.z * BALL_RADIUS;
  const slipZ = velocity.z - angular.x * BALL_RADIUS;
  const slip = Math.hypot(slipX, slipZ);
  if (slip < 1e-5) return;

  // Contact friction trades slip for spin.
  const impulse = Math.min(EFFECTIVE_MASS * slip, laneGrip(position.z) * BALL_MASS * GRAVITY * STEP) / slip;
  ball.applyImpulseAtPoint({ x: -slipX * impulse, y: 0, z: -slipZ * impulse },
    { x: position.x, y: position.y - BALL_RADIUS, z: position.z }, true);
}

export function simulateDelivery(mask, rawIntent) {
  const intent = sanitizeIntent(rawIntent);
  if (!Number.isInteger(mask) || mask < 0 || mask > FULL_RACK || !intent) {
    throw new RangeError('Invalid bowling simulation');
  }
  const physicalRelease = intent.loft !== undefined;
  const world = new RAPIER.World({ x: 0, y: -GRAVITY, z: 0 });
  world.timestep = STEP;
  world.numSolverIterations = 8;
  const floor = (halfWidth, x, y) => {
    const surface = RAPIER.ColliderDesc.cuboid(halfWidth, 0.10, 10.2).setTranslation(x, y - 0.1, -9.25)
      .setFriction(physicalRelease ? 0.47 : 0.38).setRestitution(0.09)
      .setCollisionGroups(physicalRelease ? 0x00010004 : 0x0001ffff);
    world.createCollider(surface);
    if (physicalRelease) {
      world.createCollider(surface.setFriction(0).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
        .setRestitution(0).setCollisionGroups(0x00010002));
    }
  };
  floor(0.55, 0, 0);
  floor(0.19, -0.74, -GUTTER_DEPTH);
  floor(0.19, 0.74, -GUTTER_DEPTH);
  if (physicalRelease) {
    for (const side of [-1, 1]) {
      world.createCollider(RAPIER.ColliderDesc.cuboid(0.05, 0.115, 10.2)
        .setTranslation(side * 0.94, -0.10, -9.25).setCollisionGroups(0x00010002));
    }
  }

  const pinHandles = new Set();
  const pins = RACK.map(([x, y, z], index) => {
    if (!(mask & (1 << index))) return null;
    const pin = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, y, z).setLinearDamping(physicalRelease ? 0.22 : 0.15)
      .setAngularDamping(physicalRelease ? 0.27 : 0.18));
    const collider = world.createCollider(RAPIER.ColliderDesc.convexHull(hull)
      .setMass(physicalRelease ? 1.58 : 1.53).setRestitution(physicalRelease ? 0.20 : 0.36).setFriction(0.33)
      .setCollisionGroups(0x0004ffff), pin);
    pinHandles.add(collider.handle);
    return pin;
  });

  const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(intent.x,
    physicalRelease ? releaseHeight(intent.loft) : BALL_RADIUS + 0.001, physicalRelease ? RELEASE_Z : 0)
    .setCcdEnabled(true).setCanSleep(false));
  const collider = world.createCollider(RAPIER.ColliderDesc.ball(BALL_RADIUS)
    .setMass(physicalRelease ? BALL_MASS : 6.35).setFriction(0.20).setRestitution(0.22)
    .setCollisionGroups(0x0002ffff).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), ball);

  const speed = physicalRelease ? physicalSpeed(intent) : 5.55 + intent.power * 7.45;
  if (physicalRelease) setRelease(ball, intent, speed);
  const frames = [];
  const maxTicks = Math.ceil((19 / (physicalRelease ? speed * 0.83 : speed) + 1.16) / STEP);
  let gutter = false;
  let landingFrame = -1;
  let impactFrame = -1;
  const contactEvents = new RAPIER.EventQueue(true);
  const onContact = (a, b, started) => {
    if (started && ((a === collider.handle && pinHandles.has(b)) || (b === collider.handle && pinHandles.has(a)))) {
      impactFrame = frames.length;
    }
  };
  try {
    for (let tick = 0; tick <= maxTicks; tick++) {
      if (tick % 2 === 0) {
        const ballPose = pose(ball);
        const pinPoses = pins.map(pin => pin ? pose(pin) : null);
        frames.push({ ball: ballPose[1] > -0.9 ? ballPose : null, pins: pinPoses });
      }
      const position = ball.translation();
      if (physicalRelease) {
        if (!gutter && Math.abs(position.x) > GUTTER_EDGE && position.z > HANDOFF_Z) {
          gutter = true;
          collider.setCollisionGroups(0x00020001);
        }
        const floorY = gutter ? -GUTTER_DEPTH : 0;
        if (position.y <= floorY + BALL_RADIUS + 0.002 && position.y > floorY) {
          if (landingFrame < 0) landingFrame = Math.floor(tick / 2);
          laneTraction(ball, position);
        }
      } else if (position.z > HANDOFF_Z || gutter) {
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
      if (!gutter && impactFrame < 0 && position.z < HANDOFF_Z) {
        world.step(contactEvents);
        contactEvents.drainCollisionEvents(onContact);
      } else world.step();
    }
    const standingAfter = gutter ? mask : pins.reduce((standing, pin, index) =>
      pinIsStanding(pin && pose(pin)) ? standing | (1 << index) : standing, 0);
    return { standingAfter, frames, impactFrame: Math.min(impactFrame, frames.length - 1), landingFrame, gutter };
  } finally {
    contactEvents.free();
    world.free();
  }
}
