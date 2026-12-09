import { clamp, measureStroke, releaseSpeed } from './stroke.js';

const ARM_JOINTS = { left: [11, 13, 15], right: [12, 14, 16] };
const LOST_GRACE = 160;
const MAX_FRAME_GAP = 350;
const SHORT_SWING = 28;
const RELEASE_LINE = 40;
const FOLLOW_THROUGH_MS = 56;
const MIN_RISE = 10;
const MIN_SPEED = 0.24;
const GRAB_TIME = 240;
const POWER_DISTANCE = 47;
const SPEED_WINDOW = 115;
const MAX_SWING_TIME = 1250;
const MAX_SWING_IDLE = 300;

function visible(point) {
  return point && (point.visibility ?? 1) >= 0.46
    && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
}

function spatialDistance(a, b) {
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) : 0;
}

export function armSample(pose, aspect, side, worldPose) {
  const indices = ARM_JOINTS[side];
  const joints = indices.map(index => pose?.[index]);
  if (!joints.every(visible)) return null;
  const [shoulder, elbow, wrist] = joints;
  const left = pose[11], right = pose[12];
  const width = visible(left) && visible(right)
    ? Math.hypot((left.x - right.x) * aspect, left.y - right.y) : 0;
  const upperArm = Math.hypot((elbow.x - shoulder.x) * aspect, elbow.y - shoulder.y);
  const size = Math.max(width * 0.64, upperArm);
  if (!Number.isFinite(size) || size < 0.075) return null;
  // Normalize the swing around its shoulder, independent of where the player stands.
  const center = key => (wrist[key] ?? 0) * 0.82 + (elbow[key] ?? 0) * 0.18;
  const x = (shoulder.x - center('x')) * aspect;
  const y = center('y') - shoulder.y;
  const [worldShoulder, worldElbow, worldWrist] = indices.map(index => worldPose?.[index]);
  const worldWidth = spatialDistance(worldPose?.[11], worldPose?.[12]);
  const worldSize = Math.max(worldWidth * 0.64, spatialDistance(worldShoulder, worldElbow));
  const depth = worldWrist && worldElbow && worldShoulder && worldSize >= 0.08
    ? (worldShoulder.z - (worldWrist.z * 0.82 + worldElbow.z * 0.18)) * size / worldSize
    : ((shoulder.z ?? 0) - center('z')) * aspect;
  const wristBelowElbow = wrist.y - elbow.y;
  const lowered = y >= size * 1.10 && wristBelowElbow >= size * 0.29;
  const tucked = (side === 'left' ? x : -x) > size * 0.14
    && y < size * 1.70 && wristBelowElbow < size * 0.85;
  if (!Number.isFinite(depth)) return null;
  return { x, y, depth, size, lowered, tucked, joints };
}

export function bowlingStance(pose) {
  const left = pose?.[11], right = pose?.[12];
  const width = visible(left) && visible(right) ? Math.abs(left.x - right.x) : 0;
  return width >= 0.08 ? { x: 1 - (left.x + right.x) * 0.5, width } : null;
}

function outsideDeadZone(value, radius) {
  return value - clamp(value, -radius, radius);
}

export class CameraPlacement {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 0;
    this.bodyHome = this.armHome = null;
    this.bodyOffset = 0;
  }

  update(arm, stance) {
    if (stance) {
      this.bodyHome ??= stance;
      const bodyShift = (stance.x - this.bodyHome.x) / this.bodyHome.width;
      this.bodyOffset = outsideDeadZone(bodyShift, 0.028) * 0.90;
    }
    this.armHome ??= arm;
    // The hand is measured relative to its shoulder. A step and a hand slide add independently.
    const handSlide = (arm.x - this.armHome.x) / this.armHome.size;
    const target = clamp(this.bodyOffset + outsideDeadZone(handSlide, 0.045) * 0.78, -0.44, 0.44);
    const remaining = target - this.x;
    this.x = Math.abs(remaining) < 0.006 ? target : this.x + remaining * 0.46;
    return this.x;
  }
}

function smoothArm(arm, last, gap) {
  if (!last) return arm;
  const dx = arm.x - last.x, dy = arm.y - last.y, dz = arm.depth - last.depth;
  const speed = Math.hypot(dx, dy, dz) * 1000 / (last.size * gap);
  // Reduce hand jitter at rest and let quick swings pass with little delay.
  const cutoff = 5 + Math.min(25, speed * 5);
  const blend = gap / (gap + 1000 / (2 * Math.PI * cutoff));
  const depthBlend = Math.min(blend, gap / (gap + 9));
  return { ...arm, x: last.x + dx * blend, y: last.y + dy * blend, depth: last.depth + dz * depthBlend };
}

function delivery(samples) {
  const stroke = measureStroke(samples, POWER_DISTANCE);
  const speed = releaseSpeed(samples, POWER_DISTANCE, samples.at(-1).time, SPEED_WINDOW);
  const bend = outsideDeadZone(stroke.bend, 0.085);
  const hook = clamp(bend / 0.34, -0.78, 0.78) * clamp((stroke.forward - 17) / 14, 0, 1);
  return { ...stroke, aim: stroke.aim * 0.78, hook,
    power: 0.33 + 0.20 * Math.sqrt(clamp(stroke.forward / POWER_DISTANCE, 0, 1)) + 0.47 * speed,
    loft: 0.04 + speed * 0.28 };
}

function armRaised(arm, home) {
  return arm.y < home.y - home.size * 0.20 || arm.depth > home.depth + home.size * 0.23;
}

export class CameraSwing {
  constructor() {
    this.reset();
  }

  reset() {
    this.anchor = this.last = this.lastRaw = this.peak = this.returnTo = this.missingSince = null;
    this.release = null;
    this.backAt = null;
    this.behind = this.returnedLow = false;
    this.returnPhase = 'return';
    this.advances = 0;
    this.samples = [];
  }

  finish(release = this.peak) {
    const stroke = delivery(this.samples.slice(0, release.index + 1));
    const follow = this.peak;
    if (follow.index > release.index && follow.time - release.time <= FOLLOW_THROUGH_MS) {
      const { hook } = delivery(this.samples.slice(0, follow.index + 1));
      if (Math.abs(hook) > Math.abs(stroke.hook) && hook * stroke.hook >= 0) stroke.hook = hook;
    }
    const returnTo = this.anchor;
    this.reset();
    this.returnTo = returnTo;
    return { phase: 'return', stroke, released: true, progress: 1 };
  }

  track(arm, now) {
    // Capture a final forward sample for spin. Aim and speed come from the release itself.
    if (this.release && (!arm || now - this.release.time > FOLLOW_THROUGH_MS)) return this.finish(this.release);
    if (!arm) {
      if (this.returnTo) return { phase: this.returnPhase };
      if (this.samples.length && now - this.last.time <= MAX_FRAME_GAP) {
        this.missingSince ??= now;
        const missing = now - this.missingSince;
        if (missing >= 55 && missing <= LOST_GRACE && this.peak?.forward >= SHORT_SWING + 8
            && this.peak.valid && now - this.samples[0].time <= MAX_SWING_TIME) return this.finish();
        if (missing <= LOST_GRACE) {
          return { phase: 'lost', progress: clamp((this.peak?.forward ?? 0) / RELEASE_LINE, 0, 1) };
        }
      }
      this.reset();
      return { phase: 'seek' };
    }
    if (this.returnTo) {
      if (armRaised(arm, this.returnTo)) return { phase: this.returnPhase };
      this.reset();
    }
    if (this.last) {
      const gap = now - this.last.time;
      const jump = Math.hypot(arm.x - this.last.x, arm.y - this.last.y);
      const maxJump = Math.max(this.last.size, arm.size) * 0.65 + Math.min(0.24, gap * 0.0024);
      if (gap <= 0 || gap > MAX_FRAME_GAP || jump > maxJump
          || (this.missingSince !== null && now - this.missingSince > LOST_GRACE)) this.reset();
    }
    const previousRaw = this.lastRaw;
    this.lastRaw = arm;
    arm = smoothArm(arm, this.last, now - (this.last?.time ?? now));
    this.last = { ...arm, time: now };
    this.missingSince = null;

    if (!this.samples.length) {
      if (!this.anchor) {
        if (!arm.lowered) return { phase: 'lower' };
        this.anchor = this.last;
        return { phase: 'arming' };
      }
      if (now - this.anchor.time < 32) return { phase: 'arming' };
      this.samples = [{ x: 0, y: 0, time: this.anchor.time }];
    }

    const { anchor } = this;
    const scale = 52 / anchor.size;
    const rise = (anchor.y - arm.y) * scale;
    const reach = (arm.depth - anchor.depth) * scale;
    const forward = rise + clamp(reach * 0.64, -22, 36);
    const x = (arm.x - anchor.x) * scale;
    if (this.release) {
      const release = this.release;
      if (forward >= release.forward - 2.5 && !arm.tucked && reach >= -7) {
        const followForward = Math.max(forward, release.forward);
        this.samples.push({ x, y: -followForward, time: now });
        this.peak = { index: this.samples.length - 1, forward: followForward, time: now };
      }
      return this.finish(release);
    }
    if (reach < -9) this.backAt ??= now;
    // A longer backswing can look like a forward lift when the wrist disappears against the torso.
    const longBackswing = this.backAt !== null && now - this.backAt >= 130;
    const sustainedTuck = now - this.samples[0].time >= 230 && forward >= (this.peak?.forward ?? 0) - 2;
    if (!this.returnedLow && arm.tucked && rise >= 8
        && (longBackswing || sustainedTuck)) {
      this.behind = true;
    }
    if (this.behind) {
      if (arm.lowered && rise <= 8) {
        this.behind = false;
        this.returnedLow = true;
      } else {
        this.samples = [{ x: 0, y: 0, time: now }];
        this.peak = null;
        this.advances = 0;
        return { phase: 'back' };
      }
    }
    if (this.samples.length === 1 && (forward < 7 || reach < -9)) {
      // Let the resting height follow a lowering arm as it passes the hip in a longer approach.
      if (arm.lowered && arm.y > anchor.y + anchor.size * 0.10) {
        this.anchor = { ...anchor, x: arm.x, y: arm.y };
      } else if (arm.lowered && Math.abs(rise) < 5 && Math.abs(reach) < 8) {
        // Moving the held ball sideways sets its position. Start measuring aim at the new spot.
        this.anchor = { ...anchor, x: arm.x };
      }
      this.samples[0].time = now;
      return { phase: reach < -9 ? 'back' : 'ready' };
    }

    const advance = forward + this.samples.at(-1).y;
    const rawAdvance = previousRaw
      ? (previousRaw.y - this.lastRaw.y + (this.lastRaw.depth - previousRaw.depth) * 0.64) * scale : 0;
    if (advance >= 3 && rawAdvance >= 2) this.advances++;
    else if (advance <= -5) this.advances = 0;
    this.samples.push({ x, y: -forward, time: now });
    const index = this.samples.length - 1;
    const speed = releaseSpeed(this.samples, POWER_DISTANCE, now, SPEED_WINDOW);
    const valid = this.advances >= 2 && speed >= MIN_SPEED && rise >= MIN_RISE && reach >= -7;
    if (!this.peak || forward > this.peak.forward + 1.5
        || (valid && !this.peak.valid && forward >= SHORT_SWING && forward >= this.peak.forward - 2)) {
      this.peak = { index, forward, time: now, valid };
    }
    const peak = this.peak;
    const age = now - this.samples[0].time;
    const atApex = peak.forward - forward >= 5 || now - peak.time >= 78;
    if (age <= MAX_SWING_TIME && peak.valid) {
      if (atApex && peak.forward >= SHORT_SWING) return this.finish();
      if (peak.forward >= RELEASE_LINE) this.release = peak;
    }
    if (age > MAX_SWING_TIME || now - peak.time > MAX_SWING_IDLE || forward < peak.forward - 15) {
      this.reset();
      this.returnTo = anchor;
      this.returnPhase = 'short';
      return { phase: 'short' };
    }
    return { phase: 'swing', stroke: delivery(this.samples), released: false,
      progress: clamp(peak.forward / RELEASE_LINE, 0, 1) };
  }
}

export class CameraGrip {
  swing = new CameraSwing();
  start = null;
  lastTime = null;
  holding = false;

  reset() {
    this.swing.reset();
    this.start = null;
    this.lastTime = null;
    this.holding = false;
  }

  track(arm, now) {
    if (!this.holding) {
      if (this.lastTime !== null && now - this.lastTime > MAX_FRAME_GAP) this.start = null;
      this.lastTime = now;
      if (!arm?.lowered) {
        this.start = null;
        return { phase: arm ? 'lower' : 'seek' };
      }
      const start = this.start;
      if (!start || Math.hypot(arm.x - start.x, arm.y - start.y, (arm.depth - start.depth) * 0.35) > start.size * 0.20) {
        this.start = { ...arm, time: now };
      }
      const progress = clamp((now - this.start.time) / GRAB_TIME, 0, 1);
      if (progress < 1) return { phase: 'arming', progress };
      this.holding = true;
    }
    const motion = this.swing.track(arm, now);
    if (motion.released || motion.phase === 'seek') this.reset();
    return { ...motion, phase: motion.phase === 'arming' ? 'ready' : motion.phase, holding: this.holding };
  }
}
