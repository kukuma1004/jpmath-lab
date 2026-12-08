import { clamp, measureStroke } from './stroke.js';

const ARM_JOINTS = [[11, 13, 15], [12, 14, 16]];
const LOST_GRACE = 160;
const MAX_FRAME_GAP = 350;
const SHORT_SWING = 25;
const FULL_SWING = 47;
const MAX_SWING_TIME = 1250;
const MAX_SWING_IDLE = 300;

function visible(point) {
  return point && (point.visibility ?? 1) >= 0.46
    && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1;
}

export function armSamples(pose, aspect) {
  const left = pose?.[11], right = pose?.[12];
  const width = visible(left) && visible(right)
    ? Math.hypot((left.x - right.x) * aspect, left.y - right.y) : 0;
  return ARM_JOINTS.map(indices => {
    const joints = indices.map(index => pose?.[index]);
    if (!joints.every(visible)) return null;
    const [shoulder, elbow, wrist] = joints;
    const upperArm = Math.hypot((elbow.x - shoulder.x) * aspect, elbow.y - shoulder.y,
      ((elbow.z ?? 0) - (shoulder.z ?? 0)) * aspect);
    const size = Math.max(width * 0.64, upperArm);
    if (!Number.isFinite(size) || size < 0.075) return null;
    // Track the swing relative to the shoulder so stepping toward the camera cannot roll the ball.
    const center = key => (wrist[key] ?? 0) * 0.82 + (elbow[key] ?? 0) * 0.18;
    const x = (shoulder.x - center('x')) * aspect;
    const y = center('y') - shoulder.y;
    const depth = ((shoulder.z ?? 0) - center('z')) * aspect;
    if (!Number.isFinite(depth)) return null;
    return { x, y, depth, size, joints };
  });
}

function delivery(samples) {
  const stroke = measureStroke(samples, FULL_SWING);
  const hook = Math.abs(stroke.hook) >= 0.12 ? clamp(stroke.hook * 0.85, -0.78, 0.78) : 0;
  return { ...stroke, aim: stroke.aim * 0.78, hook, loft: stroke.loft * 0.39 };
}

class ArmSwing {
  constructor() {
    this.reset();
  }

  reset() {
    this.anchor = this.last = this.peak = this.returnLine = this.missingSince = null;
    this.samples = [];
  }

  finish() {
    const stroke = delivery(this.samples.slice(0, this.peak.index + 1));
    const returnLine = this.anchor.y - this.anchor.size * 0.20;
    this.reset();
    this.returnLine = returnLine;
    return { phase: 'return', stroke, released: true, progress: 1 };
  }

  track(arm, now) {
    if (!arm) {
      if (this.returnLine !== null) return { phase: 'return' };
      if (this.samples.length && now - this.last.time <= MAX_FRAME_GAP) {
        this.missingSince ??= now;
        const missing = now - this.missingSince;
        if (missing >= 55 && missing <= LOST_GRACE && this.peak?.forward >= SHORT_SWING + 8
            && this.peak.valid && now - this.samples[0].time <= MAX_SWING_TIME) return this.finish();
        if (missing <= LOST_GRACE) {
          return { phase: 'lost', progress: clamp((this.peak?.forward ?? 0) / FULL_SWING, 0, 1) };
        }
      }
      this.reset();
      return { phase: 'seek' };
    }
    if (this.returnLine !== null) {
      if (arm.y < this.returnLine) return { phase: 'return' };
      this.reset();
    }
    if (this.last) {
      const gap = now - this.last.time;
      const jump = Math.hypot(arm.x - this.last.x, arm.y - this.last.y);
      const maxJump = Math.max(this.last.size, arm.size) * 0.65 + Math.min(0.24, gap * 0.0024);
      if (gap <= 0 || gap > MAX_FRAME_GAP || jump > maxJump
          || (this.missingSince !== null && now - this.missingSince > LOST_GRACE)) this.reset();
    }
    this.last = { ...arm, time: now };
    this.missingSince = null;

    if (!this.samples.length) {
      if (arm.y < arm.size * 0.60) this.anchor = null;
      else if (!this.anchor || Math.hypot(arm.x - this.anchor.x, arm.y - this.anchor.y,
        arm.depth - this.anchor.depth) > this.anchor.size * 0.24) this.anchor = this.last;
      else if (now - this.anchor.time >= 95) {
        this.anchor = this.last;
        this.samples = [{ x: 0, y: 0, time: now }];
      }
      return { phase: this.samples.length ? 'ready' : this.anchor ? 'arming' : 'lower' };
    }

    const { anchor } = this;
    const scale = 52 / anchor.size;
    const rise = (anchor.y - arm.y) * scale;
    const reach = (arm.depth - anchor.depth) * scale;
    const forward = rise + clamp(reach * 0.60, -18, 32);
    const x = (arm.x - anchor.x) * scale;
    if (this.samples.length === 1 && forward < 7) {
      if (Math.abs(x) > 25) {
        this.reset();
        return { phase: 'lower' };
      }
      this.samples[0].time = now;
      return { phase: 'ready' };
    }

    this.samples.push({ x, y: -forward, time: now });
    const index = this.samples.length - 1;
    const valid = index >= 2 && (rise >= 7 || (reach >= 26 && rise >= -3));
    if (!this.peak || forward > this.peak.forward + 1.5
        || (valid && !this.peak.valid && forward >= SHORT_SWING && forward >= this.peak.forward - 2)) {
      this.peak = { index, forward, time: now, valid };
    }
    const peak = this.peak;
    const age = now - this.samples[0].time;
    const atApex = peak.forward - forward >= 6 || now - peak.time >= 78;
    if (age <= MAX_SWING_TIME && peak.valid
        && (peak.forward >= FULL_SWING || (peak.forward >= SHORT_SWING && atApex))) return this.finish();
    if (age > MAX_SWING_TIME || now - peak.time > MAX_SWING_IDLE || forward < peak.forward - 15) {
      this.reset();
      return { phase: 'lower' };
    }
    return { phase: 'swing', stroke: delivery(this.samples), released: false,
      progress: clamp(peak.forward / FULL_SWING, 0, 1) };
  }
}

export class CameraSwing {
  arms = [new ArmSwing(), new ArmSwing()];
  active = null;

  reset() {
    this.active = null;
    for (const arm of this.arms) arm.reset();
  }

  track(arms, now) {
    if (this.active !== null) {
      const side = this.active;
      const result = this.arms[side].track(arms[side], now);
      if (['seek', 'lower', 'arming', 'ready'].includes(result.phase)) this.reset();
      return { ...result, side };
    }
    const results = this.arms.map((arm, side) => arm.track(arms[side], now));
    const motion = results.map((result, side) => ({ ...result, side }))
      .filter(result => result.stroke).sort((a, b) => b.progress - a.progress)[0];
    if (motion) {
      this.active = motion.side;
      this.arms[1 - motion.side].reset();
      return motion;
    }
    for (const phase of ['ready', 'arming', 'lower']) {
      if (results.some(result => result.phase === phase)) return { phase };
    }
    return { phase: 'seek' };
  }
}
