// 소리는 모두 그 자리에서 만들어 낸다. 음원 파일 없음.
let ac, out, bed, timer, on = true;
export const muted = () => !on;
export function setSound(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); v ? wake() : clearInterval(timer), v || (timer = 0); }
export function wake() {
  try {
    if (!on) return;
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = .8;
      const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination);
      waves();
    }
    if (ac.state === 'suspended') ac.resume();
    timer ||= setInterval(tune, 3400);
  } catch { /* 소리가 막혀도 게임은 된다 */ }
}
export function rest() { ac?.suspend?.(); clearInterval(timer); timer = 0; }
function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
function waves() {
  const n = noise(4); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  bed = ac.createGain(); bed.gain.value = .05; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .11; lg.gain.value = .03;
  l.connect(lg).connect(bed.gain); n.connect(f).connect(bed).connect(out); n.start(); l.start();
}
function ping(hz, t = 0, vol = .12, len = .5, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = hz;
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .008); g.gain.exponentialRampToValueAtTime(.0005, s + len);
  o.connect(g).connect(out); o.start(s); o.stop(s + len + .02);
}
function puff(t, hz, vol, len) { const n = noise(len), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + t; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = .8; g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.0005, s + len); n.connect(f).connect(g).connect(out); n.start(s); }
// 배경 음: 다섯 음에서 그때그때 골라 튕긴다
const scale = [220, 261.6, 293.7, 329.6, 392, 440, 523.3]; let at = 3;
function tune() { if (!on || document.hidden || ac.state !== 'running') return; const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { at = Math.max(0, Math.min(6, at + (Math.random() * 5 | 0) - 2)); ping(scale[at], i * .42, .035, 1.8, 'triangle'); } }
const F = {
  tap() { puff(0, 1800, .12, .05); ping(520, 0, .05, .07); },
  pick() { puff(0, 2600, .1, .06); },
  put() { puff(0, 700, .25, .08); ping(180, 0, .16, .12); },
  slide() { puff(0, 380, .3, .16); },
  no() { ping(196, 0, .12, .18, 'triangle'); ping(165, .12, .12, .28, 'triangle'); },
  pour() { for (let i = 0; i < 6; i++) ping(300 + i * 55 + Math.random() * 40, i * .06, .06, .1); },
  weigh() { ping(740, 0, .09, .9, 'triangle'); ping(1108, .02, .05, .7); },
  thud() { puff(0, 160, .9, .22); ping(82, 0, .5, .25); puff(.02, 1200, .2, .06); },
  win() { [392, 523.3, 659.3, 784].forEach((h, i) => ping(h, .28 + i * .11, .11, 1.1, 'triangle')); },
  open() { puff(0, 3000, .14, .18); puff(.1, 2000, .1, .14); },
  horn() { for (const [h, v] of [[110, .22], [165, .12], [220, .07]]) ping(h, 0, v, 2.6, 'triangle'); },
};
export const hook = { f: null };
export function sfx(k) { hook.f?.(k); if (on && ac && ac.state !== 'closed') try { F[k]?.(); } catch { } }
