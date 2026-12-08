import { clamp, measureStroke } from './stroke.js';

export const READY_LINE = 0.45;
const LOST_GRACE = 150;
const MAX_FRAME_GAP = 350;
const SHORT_SWING = 33;
const FULL_SWING = 56;
const MAX_SWING_TIME = 1250;
const MAX_SWING_IDLE = 300;
const RELEASE_WINDOW = 145;

function palmTurn(points, aspect, handedness) {
  const wrist = points[0], middle = points[9];
  const index = points[5], pinky = points[17];
  const acrossX = (index.x - pinky.x) * aspect;
  const acrossY = index.y - pinky.y;
  const acrossZ = (index.z - pinky.z) * aspect;
  const alongX = (middle.x - wrist.x) * aspect;
  const alongY = middle.y - wrist.y;
  const alongZ = (middle.z - wrist.z) * aspect;
  // The two palm axes give a surface normal without using the fingertips.
  const normalX = acrossY * alongZ - acrossZ * alongY;
  const normalY = acrossZ * alongX - acrossX * alongZ;
  const normalZ = acrossX * alongY - acrossY * alongX;
  const length = Math.hypot(normalX, normalY, normalZ);
  if (!(length > 0) || Math.hypot(normalX, normalY) < length * 0.50) return null;
  const sign = handedness === 'Left' ? 1 : -1;
  const up = normalY * sign;
  if (up < -length * 0.15) return null;
  // The front camera sees the player's left and right mirrored.
  return Math.atan2(normalX * sign, Math.max(0, up));
}

export function handSample(landmarks, aspect, time, worldLandmarks, handedness) {
  if (!landmarks || landmarks.length < 18) return null;
  const wrist = landmarks[0];
  const middle = landmarks[9];
  const x = 1 - wrist.x;
  const y = wrist.y;
  // Including depth makes the scale less sensitive to turning the palm edge-on.
  const size = Math.hypot((wrist.x - middle.x) * aspect, wrist.y - middle.y,
    ((wrist.z ?? 0) - (middle.z ?? 0)) * aspect);
  if (!Number.isFinite(size) || size < 0.025) return null;
  const turn = worldLandmarks?.length >= 18
    ? palmTurn(worldLandmarks, 1, handedness)
    : palmTurn(landmarks, aspect, handedness);
  return { x: x * aspect, y, size, turn, time, marker: { x, y } };
}

function measureDelivery(samples) {
  const stroke = measureStroke(samples, FULL_SWING);
  const end = samples.at(-1).time;
  let angle = 0;
  let weight = 0;
  let count = 0;
  for (let i = samples.length - 1; i >= 0; i--) {
    const sample = samples[i];
    const age = end - sample.time;
    if (age > RELEASE_WINDOW) break;
    if (!Number.isFinite(sample.turn)) continue;
    const influence = 1 - age / (RELEASE_WINDOW + 30);
    angle += sample.turn * influence;
    weight += influence;
    count++;
  }
  const turn = count >= 2 ? angle / weight : 0;
  const deadZone = 0.20;
  const rotation = turn - clamp(turn, -deadZone, deadZone);
  return { ...stroke, hook: clamp(rotation / 0.81, -1, 1), loft: stroke.loft * 0.39 };
}

export class CameraSwing {
  anchor = null;
  ready = false;
  samples = [];
  last = null;
  peak = null;
  lastRise = 0;
  returnLine = null;
  missingSince = null;

  reset() {
    this.anchor = this.last = null;
    this.ready = false;
    this.samples = [];
    this.peak = null;
    this.lastRise = 0;
    this.returnLine = null;
    this.missingSince = null;
  }

  track(hand, now) {
    if (!hand) {
      if (this.returnLine !== null) return { phase: 'return', progress: 1 };
      if (this.ready && this.last && now - this.last.time <= MAX_FRAME_GAP) {
        this.missingSince ??= now;
        if (now - this.missingSince <= LOST_GRACE) {
          return { phase: 'lost', progress: clamp((this.peak?.forward ?? 0) / FULL_SWING, 0, 1) };
        }
      }
      this.reset();
      return { phase: 'seek' };
    }
    if (this.returnLine !== null) {
      if (hand.y < this.returnLine) return { phase: 'return', progress: 1 };
      this.reset();
    }
    if (this.last) {
      const gap = now - this.last.time;
      const jump = Math.hypot(hand.x - this.last.x, hand.y - this.last.y);
      const maxJump = Math.max(this.last.size, hand.size) * 0.85 + Math.min(0.24, gap * 0.0024);
      const missedTooLong = this.missingSince !== null && now - this.missingSince > LOST_GRACE;
      if (gap <= 0 || gap > MAX_FRAME_GAP || missedTooLong || jump > maxJump) this.reset();
    }
    this.last = hand;
    this.missingSince = null;

    if (!this.ready) {
      if (hand.y < READY_LINE) this.anchor = null;
      else if (!this.anchor || Math.hypot(hand.x - this.anchor.x, hand.y - this.anchor.y) > this.anchor.size * 0.30) {
        this.anchor = hand;
      } else if (now - this.anchor.time >= 125) {
        this.anchor = hand;
        this.ready = true;
        this.samples = [{ x: 0, y: 0, time: now }];
      }
      return { phase: this.ready ? 'ready' : this.anchor ? 'arming' : 'seek' };
    }

    const { anchor } = this;
    const scale = 52 / anchor.size;
    const rise = (anchor.y - hand.y) * scale;
    const reach = clamp(hand.size / anchor.size - 1, 0, 0.7) * 28;
    const forward = rise + reach;
    const x = (hand.x - anchor.x) * scale;
    if (this.samples.length === 1 && forward < 9) {
      if (rise < -16 || Math.abs(x) > 45) this.reset();
      else this.samples[0].time = now;
      return { phase: this.ready ? 'ready' : 'seek' };
    }

    const startTime = this.samples[0].time;
    this.samples.push({ x, y: -forward, turn: hand.turn, time: now });
    if (!this.peak || forward > this.peak.forward + 1.5) {
      this.peak = { forward, rise, index: this.samples.length - 1 };
      this.lastRise = now;
    }

    // Use the last forward motion, even if the hand is already returning.
    const peak = this.peak;
    const atApex = peak.forward - forward >= 8 || now - this.lastRise >= 70;
    const released = peak.index >= 2 && peak.rise >= 14
      && (peak.forward >= FULL_SWING || (peak.forward >= SHORT_SWING && atApex));
    const progress = clamp(peak.forward / FULL_SWING, 0, 1);
    if (released && now - startTime <= MAX_SWING_TIME) {
      const stroke = measureDelivery(this.samples.slice(0, peak.index + 1));
      this.reset();
      this.returnLine = Math.max(READY_LINE, anchor.y - 0.075);
      return { phase: 'return', stroke, released: true, progress: 1 };
    }
    if (now - startTime > MAX_SWING_TIME || now - this.lastRise > MAX_SWING_IDLE || forward < peak.forward - 19) {
      this.reset();
      return { phase: 'seek' };
    }
    return { phase: 'swing', stroke: measureDelivery(this.samples), released: false, progress };
  }
}
