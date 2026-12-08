import { clamp } from './stroke.js';

const OPEN = 0.48;
const PINCHED = 0.28;
const SETTLE_MS = 190;
const CONFIRM_MS = 85;
const LOST_GRACE_MS = 230;

export class CameraSignal {
  reset() {
    this.anchor = null;
    this.neutral = null;
    this.aim = null;
    this.lastSeen = null;
    this.lostAt = null;
    this.pinchAt = null;
    this.released = false;
  }

  constructor() {
    this.reset();
  }

  track(hand, now) {
    if (!hand) {
      this.pinchAt = null;
      this.anchor = null;
      this.lostAt ??= now;
      if (now - this.lostAt <= LOST_GRACE_MS) return { phase: this.neutral ? 'lost' : 'seek' };
      this.reset();
      return { phase: 'seek' };
    }
    if (this.lastSeen && (now - this.lastSeen.time > 450
      || Math.hypot(hand.x - this.lastSeen.x, hand.y - this.lastSeen.y) > hand.size * 1.8)) {
      this.reset();
    }
    this.lastSeen = hand;
    this.lostAt = null;

    if (!this.neutral) {
      if (hand.pinch < OPEN) {
        this.anchor = null;
        return { phase: 'open' };
      }
      const anchor = this.anchor;
      if (!anchor || Math.hypot(hand.x - anchor.x, hand.y - anchor.y) > anchor.size * 0.26) {
        this.anchor = hand;
        return { phase: 'arming', progress: 0 };
      }
      const progress = clamp((now - anchor.time) / SETTLE_MS, 0, 1);
      if (progress < 1) return { phase: 'arming', progress };
      this.neutral = hand;
    }

    if (this.released) {
      if (hand.pinch < OPEN) return { phase: 'return', progress: 1 };
      this.released = false;
    }

    if (hand.pinch <= PINCHED && this.aim) {
      this.pinchAt ??= now;
      const progress = clamp((now - this.pinchAt) / CONFIRM_MS, 0, 1);
      if (progress < 1) return { phase: 'signal', progress, stroke: this.aim };
      this.released = true;
      this.pinchAt = null;
      return { phase: 'return', progress: 1, stroke: this.aim, released: true };
    }

    this.pinchAt = null;
    if (hand.pinch >= OPEN) {
      const { x, y, size } = this.neutral;
      const across = (hand.x - x) / size;
      const upward = (y - hand.y) / size;
      const aim = clamp((across - clamp(across, -0.09, 0.09)) * 0.62, -0.82, 0.82);
      const power = clamp(0.72 + (upward - clamp(upward, -0.09, 0.09)) * 0.24, 0.46, 0.99);
      this.aim = { aim, power, hook: 0, loft: 0.26 };
    }
    return { phase: 'ready', stroke: this.aim };
  }
}
