import type { PhysicsEvent } from '../physics/types';

/** Every sound is computed: phenolic clicks, rubber, leather and wooden beads. No downloaded audio. */
type Bank = Record<'click' | 'soft' | 'rail' | 'tip' | 'drop' | 'bead' | 'chalk', AudioBuffer[]>;
export class AudioManager {
  enabled = true;
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private dry: GainNode | null = null;
  private room: ConvolverNode | null = null;
  private bank: Bank | null = null;
  private roll: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private live = 0;

  /** Must follow a touch or key press, which is when browsers allow sound to start. */
  async wake(): Promise<void> {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const c = this.ctx = new AudioContext(); const limiter = c.createDynamicsCompressor(); limiter.threshold.value = -9; limiter.ratio.value = 9; limiter.attack.value = .002; limiter.release.value = .12;
        this.out = c.createGain(); this.out.gain.value = .9; this.out.connect(limiter); limiter.connect(c.destination);
        this.dry = c.createGain(); this.dry.connect(this.out);
        this.room = c.createConvolver(); this.room.buffer = roomResponse(c); const wet = c.createGain(); wet.gain.value = .34; this.room.connect(wet); wet.connect(this.out);
        this.bank = buildBank(c); this.startRoll(c);
      }
      if (this.ctx.state === 'suspended') await this.ctx.resume();
    } catch { this.enabled = false; }
  }
  setEnabled(v: boolean) { this.enabled = v; if (this.out && this.ctx) this.out.gain.setTargetAtTime(v ? .9 : 0, this.ctx.currentTime, .02); if (v) void this.wake(); }

  private play(kind: keyof Bank, volume: number, rate = 1, pan = 0, delay = 0, cut = 0) {
    const c = this.ctx; if (!c || !this.enabled || !this.bank || volume < .004 || this.live > 28) return;
    const takes = this.bank[kind], s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = takes[Math.floor(Math.random() * takes.length)];
    s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = Math.min(1.1, volume); p.pan.value = Math.max(-.8, Math.min(.8, pan));
    let node: AudioNode = s; if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; s.connect(f); node = f; }
    node.connect(g); g.connect(p); p.connect(this.dry!); p.connect(this.room!); this.live++; s.onended = () => { this.live--; p.disconnect(); }; s.start(c.currentTime + delay);
  }
  /** slow = playback rate of the picture; sounds drop in pitch with it. */
  impact(e: PhysicsEvent, pan: number, slow = 1) {
    const bend = .55 + .45 * Math.min(1, slow);
    if (e.type === 'ball-ball') { const v = Math.min(1, e.speed / 3.2); if (v < .012) return; this.play('click', .10 + Math.pow(v, .72) * .85, (.94 + v * .14) * bend, pan, 0, 1800 + v * 15000); }
    else if (e.type === 'cushion') { const v = Math.min(1, e.speed / 3.5); if (v > .02) this.play('rail', .10 + v * .75, (.9 + v * .25) * bend, pan, 0, 500 + v * 5200); }
    else if (e.type === 'pocket') { this.play('drop', .5 + Math.min(.4, e.speed * .2), bend, pan); }
    else if (e.type === 'shot') { const v = Math.min(1, e.speed / 6.5); this.play('tip', .25 + v * .75, .9 + v * .2, pan, 0, 1500 + v * 9000); }
  }
  bead(i = 0, volume = .5) { this.play('bead', volume, 1 + (i % 3) * .035, 0, i * .055); }
  chalk() { this.play('chalk', .22); }
  /** A few beads run along the wire, then the bell on the counter for a win. */
  score(run: number) { this.bead(0, .7); this.tone([[660 * Math.pow(2, Math.min(7, run - 1) / 12), 0, .5]], .16); }
  sad() { this.tone([[196, 0, .28], [164.8, .13, .4]], .1); }
  win() { for (let i = 0; i < 9; i++) this.bead(i, .6); this.tone([[523.3, 0, .5], [659.3, .12, .5], [784, .24, .5], [1046.5, .4, 1.3]], .17); }
  star(i: number) { this.tone([[[784, 988, 1318.5][i] ?? 784, 0, .7]], .17); }
  private tone(notes: [number, number, number][], volume: number) {
    const c = this.ctx; if (!c || !this.enabled || !this.dry) return;
    for (const [f, at, len] of notes) for (const [m, a, d] of [[1, 1, 1], [2.76, .34, .4], [5.4, .12, .2]] as const) {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len * d);
      o.connect(g); g.connect(this.dry); g.connect(this.room!); o.start(t); o.stop(t + len * d + .02); o.onended = () => g.disconnect();
    }
  }
  private startRoll(c: AudioContext) {
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { last = last * .985 + (Math.random() * 2 - 1) * .12; d[i] = last; }
    for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[n - 2000 + i] * (1 - k); }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 2000) / c.sampleRate; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = .6; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.dry!); s.start(); this.roll = { gain: g, filter: f };
  }
  rolling(speed: number) { if (!this.roll || !this.ctx) return; const t = this.ctx.currentTime; this.roll.gain.gain.setTargetAtTime(this.enabled ? Math.min(.30, speed * .11) : 0, t, .05); this.roll.filter.frequency.setTargetAtTime(160 + Math.min(3, speed) * 210, t, .05); }
}

/** Struck solids ring at a few unrelated frequencies and die fast; that is the whole recipe. */
export function modal(rate: number, seconds: number, modes: readonly (readonly [number, number, number])[], noise: { level: number; decay: number; dark: number }, seed: number): Float32Array {
  const n = Math.floor(rate * seconds), out = new Float32Array(n); let s = seed * 7919 + 1, low = 0; const rnd = () => { s = Math.imul(s ^ (s >>> 13), 1274126177) + 12345 | 0; return s / 2147483648; };
  const detune = modes.map(() => 1 + rnd() * .012), phase = modes.map(() => rnd() * .6);
  for (let i = 0; i < n; i++) { const t = i / rate; let v = 0; modes.forEach(([f, a, d], k) => { if (f * 2.1 < rate) v += a * Math.exp(-t / d) * Math.sin(6.28318 * f * detune[k] * t + phase[k]); }); low += (rnd() - low) * noise.dark; v += low * noise.level * Math.exp(-t / noise.decay); out[i] = v * Math.min(1, i / (rate * .0002)) * Math.min(1, (n - i) / (rate * .004)); }
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v)); for (let i = 0; i < n; i++) out[i] /= peak || 1; return out;
}
export const RECIPES = {
  click: (r: number, s: number) => modal(r, .09, [[2750, 1, .0062], [4480, .8, .0046], [7150, .55, .003], [10400, .3, .0018], [1180, .22, .009]], { level: .9, decay: .0011, dark: .9 }, s),
  soft: (r: number, s: number) => modal(r, .09, [[1900, 1, .007], [3300, .4, .004]], { level: .3, decay: .002, dark: .5 }, s),
  rail: (r: number, s: number) => modal(r, .24, [[92, 1, .05], [148, .75, .038], [236, .4, .022], [410, .2, .012]], { level: 1.3, decay: .009, dark: .16 }, s),
  tip: (r: number, s: number) => modal(r, .16, [[720, 1, .011], [1240, .7, .008], [2150, .4, .005], [205, .55, .03]], { level: 1.1, decay: .0022, dark: .6 }, s),
  bead: (r: number, s: number) => modal(r, .08, [[1680, 1, .010], [2920, .7, .007], [4700, .3, .004]], { level: .5, decay: .0012, dark: .8 }, s),
  chalk: (r: number, s: number) => modal(r, .22, [[900, .02, .01]], { level: 1, decay: .07, dark: .75 }, s),
  drop: (r: number, s: number) => {
    const n = Math.floor(r * .95), out = new Float32Array(n), add = (b: Float32Array, at: number, g: number) => { const o = Math.floor(at * r); for (let i = 0; i < b.length && o + i < n; i++) out[o + i] += b[i] * g; };
    add(modal(r, .3, [[118, 1, .06], [190, .6, .04], [330, .3, .02]], { level: 1.2, decay: .02, dark: .12 }, s), 0, .9);
    [[.085, .5], [.16, .34], [.215, .24], [.262, .15]].forEach(([t, g], i) => { add(RECIPES.click(r, s + i), t, g); add(modal(r, .12, [[170, 1, .03], [300, .5, .02]], { level: .8, decay: .01, dark: .2 }, s + i), t, g * .9); });
    const roll = modal(r, .6, [[70, .1, .2]], { level: 1, decay: .19, dark: .08 }, s + 9); add(roll, .27, .3); let p = 0; for (const v of out) p = Math.max(p, Math.abs(v)); for (let i = 0; i < n; i++) out[i] /= p; return out;
  },
} as const;
function buildBank(c: AudioContext): Bank {
  const make = (f: (r: number, s: number) => Float32Array, takes: number) => Array.from({ length: takes }, (_, i) => { const d = f(c.sampleRate, i + 1), b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); return b; });
  return { click: make(RECIPES.click, 5), soft: make(RECIPES.soft, 2), rail: make(RECIPES.rail, 4), tip: make(RECIPES.tip, 3), drop: make(RECIPES.drop, 3), bead: make(RECIPES.bead, 3), chalk: make(RECIPES.chalk, 2) };
}
function roomResponse(c: AudioContext) { const n = Math.floor(c.sampleRate * .55), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let low = 0; for (let i = 0; i < n; i++) { const t = i / n; low += ((Math.random() * 2 - 1) - low) * (.75 - t * .6); d[i] = low * Math.pow(1 - t, 3.2) * (i < c.sampleRate * .008 ? 0 : 1) * .5; } } return b; }
