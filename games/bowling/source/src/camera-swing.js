import { clamp, measureStroke } from './stroke.js';

export function handSample(landmarks, aspect, time) {
  if (!landmarks?.length) return null;
  const wrist = landmarks[0];
  const middle = landmarks[9];
  const x = 1 - (wrist.x * 0.65 + middle.x * 0.35);
  const y = wrist.y * 0.65 + middle.y * 0.35;
  const size = Math.hypot((wrist.x - middle.x) * aspect, wrist.y - middle.y);
  return size >= 0.025 ? { x: x * aspect, y, size, time, marker: { x, y } } : null;
}

export class CameraSwing {
  anchor = null;
  ready = false;
  samples = [];
  last = null;
  peak = 0;

  reset() {
    this.anchor = this.last = null;
    this.ready = false;
    this.samples = [];
    this.peak = 0;
  }

  track(hand, now) {
    if (!hand) {
      if (this.last && now - this.last.time > 175) this.reset();
      return { phase: 'seek' };
    }
    if (this.last && (now - this.last.time > 175 || Math.hypot(hand.x - this.last.x, hand.y - this.last.y) >
      Math.max(this.last.size, hand.size) * 1.55)) this.reset();
    this.last = hand;

    if (!this.ready) {
      if (hand.y < 0.53) this.anchor = null;
      else if (!this.anchor || Math.hypot(hand.x - this.anchor.x, hand.y - this.anchor.y) > this.anchor.size * 0.30) {
        this.anchor = hand;
      } else if (now - this.anchor.time >= 125) {
        this.anchor = hand;
        this.ready = true;
        this.samples = [{ x: 0, y: 0, time: now }];
      }
      return { phase: this.ready ? 'ready' : 'seek' };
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
    const last = this.samples.at(-1);
    const velocity = (last.y + forward) / Math.max(1, now - last.time);
    this.samples.push({ x, y: -forward, time: now });
    this.peak = Math.max(this.peak, forward);
    if (now - startTime > 850 || forward < this.peak - 16) {
      this.reset();
      return { phase: 'seek' };
    }

    const stroke = measureStroke(this.samples, 66);
    const released = this.samples.length >= 3 && rise > 19 && (forward >= 70
      || (forward >= 44 && velocity < 0.12 && now - startTime > 100));
    if (released) this.reset();
    return { phase: 'swing', stroke, released };
  }
}
