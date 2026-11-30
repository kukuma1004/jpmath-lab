/**
 * 외부 음원 없이 Web Audio로 만든 소리.
 * 배경음은 우리 장단(굿거리·자진모리)을 단순하게 옮긴 순서기로 돈다.
 * 브라우저 자동 재생 제한 때문에 첫 터치·클릭에서 unlock()을 부른다.
 */
import type { DamageCause } from '../combat/types';
import type { WeaponDef } from '../data/weapons';

type Wave = OscillatorType;
type Music = 'title' | 'lobby' | 'battle' | 'range';
type Surface = 'soil' | 'stone' | 'wood' | 'ice';
type Look = WeaponDef['look'];

const SCALE = [43, 45, 48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76]; // 평조(솔라도레미)
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const note = (i: number) => mtof(SCALE[Math.max(0, Math.min(SCALE.length - 1, i))]!);

interface Song {
  bpm: number; // 점4분음표(한 박) 빠르기
  bars: number;
  drums: string[]; // 마디마다 12칸: D=덩 K=쿵 T=덕 g=기덕 r=더러러 .=쉼
  bass: number[][]; // [칸, 음]
  lead: number[][]; // [마디*12+칸, 음, 길이(칸)]
  pluck: number[][];
  leadWave: Wave;
  leadVol: number;
}

const TITLE: Song = {
  bpm: 56,
  bars: 4,
  drums: ['D..g.KT..r.K', 'D..g.KT..K..', 'D..g.KT..r.K', 'D..T.KT.gK..'],
  bass: [[0, 0], [6, 2]],
  lead: [
    [0, 7, 3], [3, 8, 3], [6, 9, 4], [10, 8, 2],
    [12, 7, 3], [15, 5, 3], [18, 6, 6],
    [24, 9, 3], [27, 10, 3], [30, 9, 2], [32, 8, 2], [34, 7, 2],
    [36, 8, 3], [39, 7, 3], [42, 5, 6],
  ],
  pluck: [[0, 5], [3, 7], [6, 9], [9, 7]],
  leadWave: 'sine',
  leadVol: 0.12,
};

const BATTLE: Song = {
  bpm: 96,
  bars: 4,
  drums: ['D.gK.TD.gK.T', 'D.gK.TK.TK.r', 'D.gK.TD.gK.T', 'D.TD.TK.rK.T'],
  bass: [[0, 0], [3, 0], [6, 2], [9, 3]],
  lead: [
    [0, 9, 2], [2, 10, 1], [3, 11, 3], [6, 10, 2], [8, 9, 1], [9, 7, 3],
    [12, 8, 2], [14, 9, 1], [15, 7, 3], [18, 5, 3], [21, 7, 3],
    [24, 9, 2], [26, 10, 1], [27, 12, 3], [30, 11, 2], [32, 10, 1], [33, 9, 3],
    [36, 10, 3], [39, 9, 2], [41, 7, 1], [42, 9, 6],
  ],
  pluck: [[0, 5], [2, 7], [4, 9], [6, 7], [8, 9], [10, 10]],
  leadWave: 'triangle',
  leadVol: 0.075,
};

const LOBBY: Song = {
  bpm: 48, bars: 4,
  drums: ['K........T..', '....T.K.....', 'K.......T...', '......K.....'],
  bass: [[0, 0], [8, 2]],
  lead: [[3, 7, 2], [8, 9, 4], [16, 8, 2], [21, 7, 2], [26, 10, 3], [32, 9, 3], [39, 8, 2], [43, 5, 5]],
  pluck: [[0, 5], [3, 7], [6, 6], [10, 8]],
  leadWave: 'sine', leadVol: .08,
};

const RANGE: Song = {
  bpm: 74, bars: 4,
  drums: ['K..T..K..g..', 'K.....T..T..', 'K..T..K..g..', 'K..g..T..K..'],
  bass: [[0, 2], [6, 3]],
  lead: [[0, 7, 2], [4, 8, 2], [9, 11, 3], [15, 9, 3], [21, 8, 2], [25, 9, 3], [30, 12, 3], [36, 10, 2], [40, 8, 2], [44, 7, 4]],
  pluck: [[0, 5], [3, 7], [7, 9], [10, 7]],
  leadWave: 'sine', leadVol: .076,
};

const SONGS: Record<Music, Song> = { title: TITLE, lobby: LOBBY, battle: BATTLE, range: RANGE };

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private bgmGain!: GainNode;
  private sfxGain!: GainNode;
  private duckGain!: GainNode;
  private flightGain!: GainNode;
  private flightPaused = false;
  private songBus: GainNode | null = null;
  private noiseBuf!: AudioBuffer;
  private bgmVol = 0.45;
  private sfxVol = 0.8;
  private song: Song | null = null;
  private wanted: Music | null = null;
  private timer: number | null = null;
  private nextStep = 0;
  private stepIdx = 0;
  private whistles = new Map<number, { osc: OscillatorNode; g: GainNode; base: number; pitch: number }>();
  private chargeOsc: { osc: OscillatorNode; g: GainNode; pitch: number } | null = null;
  private lastCue = new Map<string, number>();

  unlock(): void {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.9;
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        this.master.connect(comp).connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.duckGain = this.ctx.createGain();
        this.flightGain = this.ctx.createGain();
        this.flightGain.gain.value = this.flightPaused ? 0 : 1;
        this.flightGain.connect(this.sfxGain);
        this.bgmGain.connect(this.duckGain).connect(this.master);
        this.sfxGain.connect(this.master);
        this.setVolumes(this.bgmVol, this.sfxVol);
        const len = this.ctx.sampleRate * 1.5;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        let seed = 12345;
        for (let i = 0; i < len; i++) {
          seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
          d[i] = (seed / 0x7fffffff) * 2 - 1;
        }
        if (this.wanted) this.playBgm(this.wanted);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    } catch {
      this.ctx = null;
    }
  }

  setVolumes(bgm: number, sfx: number): void {
    this.bgmVol = bgm;
    this.sfxVol = sfx;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.bgmGain.gain.setTargetAtTime(bgm * 0.8, t, 0.05);
    this.sfxGain.gain.setTargetAtTime(sfx, t, 0.05);
  }

  /** 탭이 가려지면 멈추고 돌아오면 다시 낸다 */
  suspend(on: boolean): void {
    if (!this.ctx) return;
    const transition = on ? this.ctx.suspend() : this.ctx.resume();
    void transition.catch(() => {});
  }

  // ───────── 기본 소리 조각 ─────────

  private tone(freq: number, dur: number, wave: Wave, vol: number, opts: { attack?: number; to?: number; delay?: number; dest?: AudioNode; vib?: number; filter?: number } = {}): void {
    const c = this.ctx;
    if (!c || (opts.dest ? this.bgmVol : this.sfxVol) <= 0) return;
    const t0 = c.currentTime + (opts.delay ?? 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(freq, t0);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    if (opts.vib) {
      const l = c.createOscillator();
      const lg = c.createGain();
      l.frequency.value = 5.2;
      lg.gain.value = freq * opts.vib;
      l.connect(lg).connect(o.frequency);
      l.start(t0);
      l.stop(t0 + dur + 0.05);
    }
    const a = opts.attack ?? 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let out: AudioNode = g;
    if (opts.filter) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opts.filter;
      g.connect(f);
      out = f;
    }
    o.connect(g);
    out.connect(opts.dest ?? this.sfxGain);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, vol: number, type: BiquadFilterType, f0: number, f1: number, opts: { q?: number; delay?: number; dest?: AudioNode; attack?: number } = {}): void {
    const c = this.ctx;
    if (!c || (opts.dest ? this.bgmVol : this.sfxVol) <= 0) return;
    const t0 = c.currentTime + (opts.delay ?? 0);
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = type;
    f.Q.value = opts.q ?? 0.8;
    f.frequency.setValueAtTime(f0, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (opts.attack ?? 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(opts.dest ?? this.sfxGain);
    s.start(t0, Math.random() * 1.2);
    s.stop(t0 + dur + 0.05);
  }

  // ───────── 효과음 ─────────

  private cue(key: string, gap: number): boolean {
    const c = this.ctx;
    if (!c || this.sfxVol <= 0 || document.hidden) return false;
    const now = c.currentTime;
    if (now - (this.lastCue.get(key) ?? -Infinity) < gap) return false;
    this.lastCue.set(key, now);
    return true;
  }

  private duck(level: number, hold: number): void {
    if (!this.ctx || !this.song) return;
    const now = this.ctx.currentTime;
    const gain = this.duckGain.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level, now, .025);
    gain.setTargetAtTime(1, now + hold, .17);
  }

  click(): void {
    this.tone(510, .08, 'triangle', .11, { to: 360 });
    this.noise(.035, .06, 'bandpass', 1440, 740, { q: 2 });
  }

  select(): void {
    this.tone(note(7), .19, 'triangle', .17);
    this.tone(note(9), .3, 'sine', .14, { delay: .05 });
  }

  ready(): void {
    this.tone(130, .23, 'sine', .26, { to: 67 });
    this.tone(note(7), .29, 'triangle', .14, { delay: .07 });
    this.tone(note(10), .45, 'sine', .13, { delay: .17 });
  }

  /** Short signatures share the SFX bus, mute and suspended-context handling. */
  characterRelease(id: string): void {
    if (!this.cue(`signature-${id}`, .32)) return;
    const voices: Record<string, readonly [number, number, Wave, number]> = {
      general: [85, 43, 'triangle', .24], archer: [740, 330, 'triangle', .14],
      dokkaebi: [190, 430, 'square', .08], mudang: [660, 990, 'sine', .18],
      turtle: [120, 65, 'triangle', .22], gumiho: [890, 1320, 'sine', .15],
      hwacha: [240, 610, 'sawtooth', .08], alchemist: [360, 145, 'sine', .17],
      driller: [95, 280, 'sawtooth', .09], haewol: [280, 125, 'sine', .20],
      seolmae: [1320, 880, 'triangle', .12], yeonhwa: [540, 1080, 'triangle', .13],
      dolbi: [72, 36, 'triangle', .25], mukyeong: [480, 165, 'sine', .12],
      cheongyeon: [587, 880, 'sine', .16],
    };
    const v = voices[id];
    if (!v) return;
    this.tone(v[0], .28, v[2], v[3], { to: v[1], delay: .025, filter: 1900 });
    if (['mudang', 'gumiho', 'seolmae', 'cheongyeon'].includes(id))
      this.tone(v[1] * 1.5, .38, 'sine', .065, { delay: .105 });
  }

  /** Sparse stage punctuation, triggered by turns rather than a permanent loop. */
  stage(id: string): void {
    if (!this.cue('stage-air', 4)) return;
    const stages: Record<string, readonly [number, number, number]> = {
      meadow: [2400, 3900, 740], baekdu: [5600, 2400, 1174],
      sanseong: [620, 290, 196], forest: [3200, 1300, 523],
      cloud: [1800, 4400, 988], underworld: [320, 100, 146],
      bridge: [1700, 420, 294], quarry: [980, 270, 165],
      windrift: [650, 2700, 392], windgate: [480, 1650, 330],
    };
    const v = stages[id];
    if (!v) return;
    this.noise(1.6, .045, 'bandpass', v[0], v[1], { attack: .2, q: .7 });
    this.tone(v[2], 1.2, 'sine', .024, { attack: .12, to: v[2] * .99 });
    if (id === 'meadow' || id === 'forest')
      this.tone(v[2] * 2, .16, 'sine', .032, { delay: .58, to: v[2] * 2.4 });
    if (id === 'quarry' || id === 'sanseong' || id === 'bridge')
      this.tone(v[2] * 3, .32, 'triangle', .032, { delay: .34, to: v[2] * 2.9 });
  }

  fire(look: Look): void {
    if (!this.cue(`fire-${look}`, .055)) return;
    switch (look) {
      case 'arrow':
        this.tone(370, .12, 'triangle', .26, { to: 156 });
        this.noise(.14, .24, 'bandpass', 4300, 1750, { q: 1.1, delay: .012 });
        break;
      case 'drill':
        this.tone(112, .32, 'sawtooth', .21, { to: 245, filter: 820 });
        this.noise(.24, .20, 'bandpass', 1350, 720);
        break;
      case 'rocket':
        this.noise(.42, .35, 'lowpass', 2900, 470, { attack: .038 });
        this.tone(172, .31, 'triangle', .20, { to: 88 });
        break;
      case 'paper': case 'fox': case 'goblinfire': case 'fan':
        this.noise(.26, .17, 'bandpass', 800, 3000, { q: 2 });
        this.tone(note(9), .31, 'sine', .17, { to: note(12) });
        break;
      case 'poison':
        this.noise(.26, .20, 'bandpass', 1950, 480, { q: 3 });
        this.tone(226, .21, 'triangle', .12, { to: 105 });
        break;
      default:
        this.noise(.31, .48, 'lowpass', 2800, 190);
        this.tone(148, .26, 'sine', .47, { to: 44 });
    }
  }

  explode(size: number, surface: Surface = 'soil', big = size >= 60): void {
    if (!this.cue('explosion', big ? .04 : .075)) return;
    const weight = Math.min(1, .24 + size / 100);
    const tone = surface === 'wood' ? 980 : surface === 'ice' ? 3550 : surface === 'stone' ? 2170 : 570;
    this.noise(big ? .94 : .42, weight * .66, 'lowpass', 2200, 120);
    this.tone(big ? 94 : 122, big ? .62 : .29, 'sine', weight * .58, { to: 37 });
    this.noise(.18, weight * .34, 'bandpass', tone, tone * .51, { delay: .018, q: surface === 'ice' ? 3 : 1.25 });
    if (big) this.duck(.43, .37);
  }

  thunder(): void {
    this.noise(0.18, 0.8, 'highpass', 1800, 5000);
    this.noise(1.4, 0.55, 'lowpass', 900, 60, { delay: 0.05, attack: 0.05 });
    this.tone(60, 1.0, 'sine', 0.4, { to: 30, delay: 0.04 });
  }

  bounce(): void {
    this.tone(260, 0.16, 'sine', 0.3, { to: 520 });
    this.noise(0.08, 0.15, 'bandpass', 600, 400);
  }

  split(): void {
    [9, 11, 12, 14].forEach((n, i) => this.tone(note(n), 0.25, 'triangle', 0.12, { delay: i * 0.04 }));
  }

  fuse(): void {
    this.noise(1.0, 0.18, 'highpass', 4000, 7000, { attack: 0.02 });
  }

  rock(speed: number): void {
    const v = Math.min(0.7, 0.15 + speed / 1200);
    this.noise(0.22, v, 'lowpass', 900, 120);
    this.tone(90, 0.18, 'sine', v * 0.7, { to: 50 });
  }

  rumble(size: number): void {
    const v = Math.min(0.8, 0.25 + size / 4000);
    this.noise(1.2, v, 'lowpass', 500, 60, { attack: 0.06 });
  }

  hit(critical: boolean, cause: DamageCause): void {
    if (!this.cue(critical ? 'critical' : 'hit', .065)) return;
    if (cause === 'poison') {
      this.noise(.23, .27, 'bandpass', 1480, 510, { q: 2.4, attack: .012 });
      this.tone(380, .20, 'sine', .15, { to: 159, attack: .014 });
      return;
    }
    this.tone(265, .16, 'triangle', .18, { to: 102 });
    this.noise(.08, .23, 'bandpass', 1800, 850);
    if (critical) {
      this.tone(note(12), .27, 'triangle', .19, { delay: .022 });
      this.tone(note(14), .39, 'sine', .16, { delay: .06 });
      this.duck(.55, .26);
    }
  }

  ultimate(): void {
    if (!this.cue('ultimate', .18)) return;
    this.duck(.39, .57);
    this.tone(122, .43, 'sine', .28, { to: 68 });
    for (const [i, n] of [5, 9, 12].entries()) this.tone(note(n), .41, 'triangle', .16, { delay: .07 * i });
  }

  fall(): void {
    this.tone(460, .38, 'sine', .21, { to: 62 });
    this.noise(.31, .19, 'bandpass', 1070, 220);
  }

  targetContact(outcome: 'wall' | 'floor' | 'center' | 'hit' | 'miss'): void {
    if (outcome === 'wall' || outcome === 'floor') {
      this.explode(outcome === 'wall' ? 35 : 19, outcome === 'wall' ? 'stone' : 'soil');
      return;
    }
    this.tone(244, .19, 'triangle', .23, { to: 120 });
    if (outcome === 'miss') return;
    this.tone(note(9), .30, 'sine', .16, { delay: .025 });
    if (outcome === 'center') {
      this.tone(note(12), .36, 'triangle', .19, { delay: .075 });
      this.tone(note(14), .68, 'sine', .20, { delay: .14, vib: .009 });
      this.duck(.52, .36);
    }
  }

  land(speed: number): void {
    if (speed < 160) return;
    this.noise(0.14, Math.min(0.45, speed / 1500), 'lowpass', 600, 120);
  }

  turn(active: boolean): void {
    this.tone(note(active ? 8 : 5), .29, 'triangle', .16);
    if (active) this.tone(note(11), .39, 'sine', .14, { delay: .09 });
  }

  tick(): void {
    this.tone(1800, 0.04, 'square', 0.05, { filter: 3000 });
  }

  wind(): void {
    this.noise(0.9, 0.12, 'bandpass', 500, 1600, { q: 3, attack: 0.2 });
  }

  victory(): void {
    this.duck(.28, 1);
    [5, 7, 9, 10, 12, 14].forEach((n, i) => this.tone(note(n), 0.55, 'triangle', 0.2, { delay: i * 0.1 }));
    this.tone(note(14), 1.4, 'sine', 0.12, { delay: 0.6, vib: 0.01 });
    this.tone(112, .39, 'sine', .32, { to: 53 });
  }

  defeat(): void {
    this.duck(.37, .8);
    [9, 7, 5, 4, 2].forEach((n, i) => this.tone(note(n), 0.5, 'sine', 0.16, { delay: i * 0.16 }));
  }

  draw(): void {
    this.tone(note(6), .39, 'triangle', .15);
    this.tone(note(7), .53, 'sine', .14, { delay: .15 });
  }

  whistleStart(id: number, look: Look): void {
    const c = this.ctx;
    if (!c || !this.sfxVol || this.whistles.size >= 4 || this.whistles.has(id)) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const base = look === 'arrow' ? 1520 : look === 'drill' ? 380 : look === 'paper' ? 980 : 1120;
    o.type = 'sine';
    o.frequency.value = base;
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(look === 'arrow' ? .018 : .029, c.currentTime + .14);
    o.connect(g).connect(this.flightGain);
    o.start();
    this.whistles.set(id, { osc: o, g, base, pitch: base });
  }

  whistleUpdate(id: number, vy: number): void {
    const w = this.whistles.get(id);
    if (!w || !this.ctx) return;
    const pitch = Math.max(190, Math.round((w.base - vy * .57) / 16) * 16);
    if (pitch === w.pitch) return;
    w.pitch = pitch;
    w.osc.frequency.setTargetAtTime(pitch, this.ctx.currentTime, .045);
  }

  whistleStop(id: number): void {
    const w = this.whistles.get(id);
    if (!w || !this.ctx) return;
    this.whistles.delete(id);
    w.g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
    w.osc.stop(this.ctx.currentTime + 0.2);
  }

  stopAllWhistles(): void {
    for (const id of [...this.whistles.keys()]) this.whistleStop(id);
  }

  pauseFlight(on: boolean): void {
    if (this.flightPaused === on) return;
    this.flightPaused = on;
    if (this.ctx) this.flightGain.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, .034);
  }

  charge(power: number | null): void {
    const c = this.ctx;
    if (!c) return;
    if (power === null || this.sfxVol === 0) {
      if (this.chargeOsc) {
        this.chargeOsc.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.02);
        this.chargeOsc.osc.stop(c.currentTime + 0.1);
        this.chargeOsc = null;
      }
      return;
    }
    if (!this.chargeOsc) {
      this.tone(246, .12, 'sine', .12, { to: 415 });
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(.043, c.currentTime + .065);
      o.connect(g).connect(this.sfxGain);
      o.start();
      this.chargeOsc = { osc: o, g, pitch: -1 };
    }
    const pitch = Math.round((168 + power * 4.2) / 8) * 8;
    if (pitch === this.chargeOsc.pitch) return;
    this.chargeOsc.pitch = pitch;
    this.chargeOsc.osc.frequency.setTargetAtTime(pitch, c.currentTime, .035);
  }

  // ───────── 배경음 ─────────

  playBgm(which: Music | null): void {
    this.wanted = which;
    const song = which ? SONGS[which] : null;
    if (song === this.song && this.timer !== null) return;
    this.song = song;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const c = this.ctx;
    if (!c) return;
    const old = this.songBus;
    if (old) {
      old.gain.setTargetAtTime(0, c.currentTime, .075);
      window.setTimeout(() => old.disconnect(), 460);
      this.songBus = null;
    }
    if (!song) return;
    const bus = this.songBus = c.createGain();
    bus.gain.value = 0;
    bus.connect(this.bgmGain);
    bus.gain.setTargetAtTime(1, c.currentTime, .14);
    this.stepIdx = 0;
    this.nextStep = c.currentTime + 0.12;
    this.timer = window.setInterval(() => this.schedule(), 30);
  }

  private drum(k: string, delay: number, dest: GainNode): void {
    switch (k) {
      case 'D': // 덩: 북편+채편
        this.tone(95, 0.35, 'sine', 0.42, { to: 52, delay, dest });
        this.noise(0.09, 0.2, 'bandpass', 2200, 1600, { delay, dest, q: 1.5 });
        break;
      case 'K': // 쿵: 북편
        this.tone(88, 0.3, 'sine', 0.36, { to: 50, delay, dest });
        break;
      case 'T': // 덕: 채편
        this.noise(0.07, 0.22, 'bandpass', 2600, 1900, { delay, dest, q: 2 });
        break;
      case 'g': // 기덕
        this.noise(0.04, 0.12, 'bandpass', 2600, 2000, { delay, dest, q: 2 });
        this.noise(0.06, 0.2, 'bandpass', 2600, 1900, { delay: delay + 0.06, dest, q: 2 });
        break;
      case 'r': // 더러러
        for (let i = 0; i < 3; i++) this.noise(0.04, 0.1 + i * 0.03, 'bandpass', 2400, 1900, { delay: delay + i * 0.045, dest, q: 2 });
        break;
    }
  }

  private schedule(): void {
    const c = this.ctx;
    const s = this.song;
    const dest = this.songBus;
    if (!c || c.state !== 'running' || !s || !dest) return;
    const stepDur = 60 / s.bpm / 3;
    const total = s.bars * 12;
    if (this.nextStep < c.currentTime - .5) this.nextStep = c.currentTime + .035;
    while (this.nextStep < c.currentTime + 0.15) {
      const delay = Math.max(0, this.nextStep - c.currentTime);
      const i = this.stepIdx % total;
      const bar = Math.floor(i / 12);
      const st = i % 12;
      const d = s.drums[bar % s.drums.length]![st]!;
      if (d !== '.') this.drum(d, delay, dest);
      for (const [k, n] of s.bass) if (k === st) this.tone(note(n!) / 2, stepDur * 2.6, 'triangle', 0.13, { delay, dest });
      for (const [k, n] of s.pluck) {
        if (k !== st || (bar % 2 !== 0 && st % 4 !== 0)) continue;
        const f = note(n! + (bar === 3 ? 1 : 0));
        this.tone(f, stepDur * 2.15, 'triangle', .09, { delay, dest });
        this.tone(f * 2.01, stepDur * .62, 'sine', .032, { delay, dest });
      }
      for (const [k, n, len] of s.lead) {
        if (k === i) this.tone(note(n!), stepDur * len! * 1.05, s.leadWave, s.leadVol, { delay, dest, attack: 0.04, vib: 0.012, filter: 2200 });
      }
      this.nextStep += stepDur;
      this.stepIdx++;
    }
  }
}

export const audio = new AudioEngine();
