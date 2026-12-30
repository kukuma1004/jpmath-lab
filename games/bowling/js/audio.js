// 소리는 모두 그 자리에서 만든다. 핀 소리는 물리 결과에서 뽑은 부딪힘마다 한 번씩 난다.
export class Sound {
  constructor() { this.ctx = null; this.muted = false; this.roll = null; this.music = null; }

  unlock() {
    if (this.muted) return;
    try {
      if (!this.ctx) this.open(new (window.AudioContext || window.webkitAudioContext)());
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch { /* 소리가 없어도 게임은 된다 */ }
  }
  open(ctx) {
    this.ctx = ctx;
    const rate = ctx.sampleRate;
    this.out = ctx.createGain(); this.out.gain.value = this.muted ? 0 : 0.85;
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -14; squash.ratio.value = 5; squash.attack.value = 0.002; squash.release.value = 0.16;
    const soft = ctx.createWaveShaper(), curve = new Float32Array(1025); // 큰 충돌이 찢어지지 않게 둥글린다
    for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 1.6) / 1.6 * 1.45;
    soft.curve = curve;
    this.out.connect(squash); squash.connect(soft); soft.connect(ctx.destination);
    this.noise = ctx.createBuffer(1, rate * 2, rate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    // 넓은 실내의 울림
    const ir = ctx.createBuffer(2, rate * 0.9, rate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let low = 0; for (let i = 0; i < d.length; i++) { const t = i / rate; low += ((Math.random() * 2 - 1) - low) * 0.42; d[i] = low * Math.exp(-t * 6.2) * (t < 0.012 ? 0 : 1); } }
    const hall = ctx.createConvolver(); hall.buffer = ir;
    this.wet = ctx.createGain(); this.wet.gain.value = 0.55;
    this.wet.connect(hall).connect(this.out);
  }
  get on() { return !this.muted && this.ctx?.state === 'running'; }
  mute(value) {
    this.muted = value;
    if (this.ctx) this.out.gain.setTargetAtTime(value ? 0 : 0.85, this.ctx.currentTime, 0.02);
    if (!value) this.unlock();
  }
  bus(pan = 0, wet = 0.4) {
    const g = this.ctx.createGain(), p = this.ctx.createStereoPanner(), w = this.ctx.createGain();
    p.pan.value = Math.max(-1, Math.min(1, pan)); w.gain.value = wet;
    g.connect(p); p.connect(this.out); p.connect(w).connect(this.wet);
    return g;
  }
  tone(to, type, f0, f1, t, len, gain, attack = 0.002) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02);
  }
  hiss(to, type, f, q, t, len, gain, attack = 0.001, f1 = f) {
    const s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
    if (f1 !== f) b.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 1.5); s.stop(t + len + 0.02);
  }

  // 단풍나무 핀끼리 부딪히는 소리: 짧은 잡음 + 나무의 고유 진동 넷
  clack(power, x = 0, bright = 1) {
    if (!this.on) return;
    const t = this.ctx.currentTime, b = this.bus(x * 1.3, 0.5), k = (0.93 + Math.random() * 0.15) * bright, v = 0.05 + 0.3 * power;
    this.hiss(b, 'bandpass', 2600 * k, 0.8, t, 0.022, v * 1.2);
    for (const [f, a, d] of [[690, 0.8, 0.1], [1180, 1, 0.075], [1930, 0.55, 0.05], [3020, 0.3, 0.032]]) this.tone(b, 'sine', f * k, f * k * 0.985, t, d * (0.8 + power * 0.6), v * a);
  }
  crack(power, x = 0) { // 공이 첫 핀을 때릴 때
    if (!this.on) return;
    const t = this.ctx.currentTime, b = this.bus(x, 0.75);
    this.tone(b, 'sine', 165, 52, t, 0.3, 0.4 + 0.2 * power);
    this.hiss(b, 'lowpass', 1500, 0.7, t, 0.13, 0.36 + 0.2 * power);
    this.hiss(b, 'highpass', 2300, 0.6, t, 0.05, 0.22 + 0.2 * power);
    this.clack(0.7 + 0.3 * power, x, 0.86); this.clack(0.6, x, 1.12);
  }
  land(power) { if (!this.on) return; const t = this.ctx.currentTime, b = this.bus(0, 0.3); this.tone(b, 'sine', 118, 44, t, 0.22, 0.3 + 0.3 * power); this.hiss(b, 'lowpass', 520, 0.7, t, 0.09, 0.2); }
  whoosh(power) { if (!this.on) return; this.hiss(this.bus(0, 0.15), 'bandpass', 420, 0.9, this.ctx.currentTime, 0.24, 0.05 + 0.1 * power, 0.07, 1300); }
  gutter(x) { if (!this.on) return; const t = this.ctx.currentTime, b = this.bus(x, 0.45); this.tone(b, 'triangle', 96, 48, t, 0.4, 0.4); this.hiss(b, 'lowpass', 340, 2, t, 0.5, 0.32); this.tone(b, 'sine', 233, 175, t + 0.16, 0.5, 0.12, 0.03); this.tone(b, 'sine', 175, 116, t + 0.44, 0.6, 0.12, 0.03); }
  tick(k = 1) { if (!this.on) return; this.tone(this.bus(0, 0.1), 'triangle', 720 * k, 540 * k, this.ctx.currentTime, 0.05, 0.12); }
  machine() { // 쓸어 내고 새 핀을 내려놓는 기계
    if (!this.on) return;
    const t = this.ctx.currentTime, b = this.bus(0, 0.35);
    this.tone(b, 'sawtooth', 58, 74, t, 0.95, 0.09, 0.1);
    this.hiss(b, 'bandpass', 310, 1.4, t, 0.9, 0.14, 0.1, 520);
    this.tone(b, 'square', 92, 60, t + 0.02, 0.07, 0.07);
    this.tone(b, 'square', 92, 60, t + 0.96, 0.08, 0.08);
    for (let i = 0; i < 5; i++) this.tone(b, 'sine', 900 + i * 120, 880, t + 0.98 + i * 0.012, 0.05, 0.04);
  }

  rolling(speed, x, slow = 1) {
    if (!this.on) return this.stopRolling();
    const t = this.ctx.currentTime;
    if (!this.roll) {
      const s = this.ctx.createBufferSource(), low = this.ctx.createBiquadFilter(), mid = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), gm = this.ctx.createGain(), p = this.ctx.createStereoPanner(), w = this.ctx.createGain();
      s.buffer = this.noise; s.loop = true; s.playbackRate.value = 0.5;
      low.type = 'lowpass'; low.Q.value = 3; mid.type = 'bandpass'; mid.Q.value = 5;
      g.gain.value = gm.gain.value = 0; w.gain.value = 0.3;
      s.connect(low).connect(g).connect(p); s.connect(mid).connect(gm).connect(p); p.connect(this.out); p.connect(w).connect(this.wet);
      s.start(t); this.roll = { s, low, mid, g, gm, p };
    }
    const k = Math.min(1, speed / 10), r = this.roll;
    r.low.frequency.setTargetAtTime((85 + k * 120) * slow, t, 0.05); r.mid.frequency.setTargetAtTime((340 + k * 420) * slow, t, 0.05);
    r.g.gain.setTargetAtTime(0.75 * k, t, 0.05); r.gm.gain.setTargetAtTime(0.16 * k, t, 0.05); r.p.pan.setTargetAtTime(x, t, 0.05);
  }
  stopRolling() {
    if (!this.roll) return;
    const t = this.ctx.currentTime, r = this.roll; this.roll = null;
    r.g.gain.setTargetAtTime(0, t, 0.03); r.gm.gain.setTargetAtTime(0, t, 0.03); r.s.stop(t + 0.25);
  }

  cheer(level) { // 1 스페어, 2 스트라이크, 그 위는 연속
    if (!this.on) return;
    const t = this.ctx.currentTime, len = 0.9 + level * 0.35, crowd = this.bus(0, 0.6), v = 0.2 + level * 0.05;
    for (const [f, q, a] of [[620, 1.6, 1], [1150, 2, 0.8], [2500, 1.4, 0.3]]) this.hiss(crowd, 'bandpass', f, q, t + 0.05, len, v * a, 0.22, f * 1.12);
    const claps = Math.min(70, 16 + level * 12);
    for (let i = 0; i < claps; i++) this.hiss(this.bus(Math.random() * 1.6 - 0.8, 0.3), 'bandpass', 900 + Math.random() * 1100, 1.6, t + 0.12 + Math.random() * len, 0.028, 0.14 + Math.random() * 0.14);
    // 연속일수록 한 음씩 올라가는 짧은 가락
    const root = 392 * 2 ** (Math.min(level - 1, 7) / 12), notes = level === 1 ? [0, 4, 7] : [0, 4, 7, 12, 16, 19];
    const brass = this.bus(0, 0.35);
    notes.forEach((n, i) => { const f = root * 2 ** (n / 12), s = t + 0.06 + i * 0.075, last = i === notes.length - 1; this.tone(brass, 'triangle', f, f, s, last ? 0.6 : 0.16, 0.3, 0.008); this.tone(brass, 'square', f, f, s, last ? 0.4 : 0.1, 0.05, 0.008); });
  }

  // 락볼링 시간에만 나오는 음악. 여덟 박을 되풀이한다.
  playMusic(on) {
    this.wantMusic = on;
    if (!on && this.music) { const m = this.music; this.music = null; clearInterval(m.id); m.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.35); setTimeout(() => m.g.disconnect(), 2500); }
    if (!on || !this.on || this.music) return;
    const g = this.ctx.createGain(); g.gain.value = 0.0001; g.connect(this.out); g.gain.setTargetAtTime(0.42, this.ctx.currentTime, 0.4);
    const m = this.music = { g, step: 0, next: this.ctx.currentTime + 0.06 };
    const beat = 60 / 122 / 4, bass = [33, 0, 0, 33, 0, 36, 0, 38, 29, 0, 0, 29, 0, 33, 0, 36, 31, 0, 0, 31, 0, 35, 0, 38, 28, 0, 28, 0, 32, 0, 35, 0];
    const chords = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], lead = [76, 0, 0, 74, 0, 72, 0, 0, 0, 0, 72, 0, 74, 0, 0, 0, 74, 0, 0, 71, 0, 67, 0, 0, 0, 0, 68, 0, 71, 0, 76, 0];
    const hz = n => 440 * 2 ** ((n - 69) / 12);
    m.id = setInterval(m.tick = () => {
      if (!this.on || document.hidden) { m.next = Math.max(m.next, this.ctx.currentTime + 0.06); return; }
      while (m.next < this.ctx.currentTime + 0.16) {
        const i = m.step++ % 32, t = m.next, bar = i >> 3; m.next += beat;
        if (i % 4 === 0) { this.tone(g, 'sine', 130, 44, t, 0.16, 0.6); }
        if (i % 8 === 4) this.hiss(g, 'bandpass', 1700, 0.7, t, 0.13, 0.3);
        this.hiss(g, 'highpass', 7800, 0.8, t, i % 4 === 2 ? 0.07 : 0.025, i % 2 ? 0.05 : 0.09);
        if (bass[i]) { this.tone(g, 'sawtooth', hz(bass[i]), hz(bass[i]), t, 0.15, 0.17, 0.004); this.tone(g, 'sine', hz(bass[i]), hz(bass[i]), t, 0.17, 0.35, 0.004); }
        if (i % 8 === 2 || i % 8 === 5) for (const n of chords[bar]) this.tone(g, 'square', hz(n), hz(n), t, 0.1, 0.035, 0.004);
        if (lead[i] && m.step > 32) this.tone(g, 'triangle', hz(lead[i]), hz(lead[i]), t, 0.22, 0.11, 0.006);
      }
    }, 40);
  }
}
