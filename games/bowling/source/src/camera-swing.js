import { clamp, measureStroke } from './stroke.js';

export const READY_LINE = 0.53;
const LOST_GRACE = 150;
const MAX_FRAME_GAP = 350;
const FULL_SWING = 70;
const MAX_SWING_TIME = 1250;
const MAX_SWING_IDLE = 300;

export function handSample(landmarks, aspect, time) {
  if (!landmarks || landmarks.length < 10) return null;
  const wrist = landmarks[0];
  const middle = landmarks[9];
  const x = 1 - (wrist.x * 0.65 + middle.x * 0.35);
  const y = wrist.y * 0.65 + middle.y * 0.35;
  const size = Math.hypot((wrist.x - middle.x) * aspect, wrist.y - middle.y);
  if (!(size >= 0.025)) return null;
  const thumb = landmarks[4];
  const index = landmarks[8];
  const pinch = Math.hypot((thumb.x - index.x) * aspect, thumb.y - index.y,
    ((thumb.z ?? 0) - (index.z ?? 0)) * aspect * 0.4) / size;
  return Number.isFinite(pinch) ? { x: x * aspect, y, size, pinch, time, marker: { x, y } } : null;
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
      if (gap > MAX_FRAME_GAP || missedTooLong || jump > maxJump) this.reset();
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
    const reach = clamp(hand.size / anchor.size - 1, 0, 0.7) * 22;
    const forward = rise + reach;
    const x = (hand.x - anchor.x) * scale;
    if (this.samples.length === 1 && forward < 12) {
      if (rise < -16 || Math.abs(x) > 45) this.reset();
      else this.samples[0].time = now;
      return { phase: this.ready ? 'ready' : 'seek' };
    }

    const startTime = this.samples[0].time;
    this.samples.push({ x, y: -forward, time: now });
    if (!this.peak || forward > this.peak.forward + 1.5) {
      this.peak = { forward, rise, index: this.samples.length - 1 };
      this.lastRise = now;
    }

    // Use the upward stroke at its apex, even if we recognize the release on the way down.
    const peak = this.peak;
    const atApex = peak.forward - forward >= 8 || now - this.lastRise >= 70;
    const released = peak.index >= 2 && peak.rise > 19
      && (peak.forward >= FULL_SWING || (peak.forward >= 43 && atApex));
    const progress = clamp(peak.forward / FULL_SWING, 0, 1);
    if (released && now - startTime <= MAX_SWING_TIME) {
      const stroke = measureStroke(this.samples.slice(0, peak.index + 1), 66);
      this.reset();
      this.returnLine = Math.max(READY_LINE, anchor.y - 0.075);
      return { phase: 'return', stroke, released: true, progress: 1 };
    }
    if (now - startTime > MAX_SWING_TIME || now - this.lastRise > MAX_SWING_IDLE || forward < peak.forward - 19) {
      this.reset();
      return { phase: 'seek' };
    }
    return { phase: 'swing', stroke: measureStroke(this.samples, 66), released: false, progress };
  }
}
