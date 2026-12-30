// 소리는 모두 그 자리에서 만든다 (파일 없음). 첫 누름 뒤에만 켜진다.
let ac = null, out = null, noise = null, muted = false, loop = null;
try { muted = localStorage.getItem('chaltteok-mute') === '1'; } catch {}
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem('chaltteok-mute', m ? '1' : '0'); } catch {} if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .02); }
export function wake(Ctx = window.AudioContext || window.webkitAudioContext, given = null) {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  if (!Ctx && !given) return;
  ac = given || new Ctx(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
  out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(comp); comp.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
const pan = p => { if (!p || !ac.createStereoPanner) return out; const n = ac.createStereoPanner(); n.pan.value = p; n.connect(out); return n; };
function tone(type, f0, f1, dur, vol, at = 0, p = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(pan(p)); o.start(t); o.stop(t + dur + .02);
}
function hiss(kind, f0, f1, q, dur, vol, at = 0, p = 0) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * 2.6, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(pan(p)); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const kung = (at, v) => { tone('sine', 128, 58, .26, v, at); hiss('lowpass', 420, 120, .7, .06, v * .5, at); };
const deok = (at, v) => { hiss('bandpass', 2300, 1500, 2.2, .055, v * .8, at); tone('triangle', 520, 330, .05, v * .5, at); };
const pluck = (f, at, v = .22, p = 0) => { tone('triangle', f * 1.012, f, .5, v, at, p); tone('sine', f * 2, f * 2, .22, v * .35, at, p); };
const PEN = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784];   // 평조 다섯 음

const FX = {
  hit(pow) { hiss('bandpass', 1500 + 900 * pow, 380, .9, .07 + .06 * pow, .35 + .75 * pow); tone('sine', 210, 56, .18 + .12 * pow, .7 + .8 * pow); if (pow > .55) { hiss('highpass', 3200, 2600, .5, .035, .5 * pow); tone('triangle', 330, 90, .09, .35, .006); } },
  dash(c, p) { hiss('bandpass', 420, 1500 + 1300 * c, 1.4, .16 + .1 * c, .5 + .5 * c, 0, p); },
  peg(pow) { tone('sine', 1180, 1080, .1, .5 + .4 * pow); tone('triangle', 790, 760, .06, .25); },
  warn() { for (let i = 0; i < 8; i++) deok(i * .085, .1 + i * .035); },
  crack() { for (let i = 0; i < 5; i++) hiss('bandpass', 2600 - i * 380, 700, 1.1, .08, .45, i * .035 + Math.random() * .02); tone('sine', 110, 40, .4, 1.1); },
  fall(p) { tone('sine', 820, 170, .46, .4, 0, p); },
  splat(p) { hiss('lowpass', 1300, 160, .8, .2, .9, 0, p); tone('sine', 120, 44, .2, .7, 0, p); hiss('bandpass', 700, 300, 2, .12, .35, .07, p); },
  item() { pluck(PEN[4], 0, .16); pluck(PEN[6], .09, .16); },
  bean(p) { [0, 2, 3].forEach((k, i) => pluck(PEN[k] / 2, i * .07, .26, p)); },
  chili(p) { [3, 5, 7].forEach((k, i) => pluck(PEN[k], i * .055, .2, p)); hiss('bandpass', 1800, 4200, 1, .3, .13, 0, p); },
  ready(p) { pluck(PEN[5], 0, .2, p); }, tap() { deok(0, .3); },
  count() { kung(0, .7); deok(0, .35); }, go() { kung(0, .95); deok(0, .55); deok(.09, .4); },
  point() { [0, 2, 3, 5].forEach((k, i) => pluck(PEN[k], i * .085, .22)); },
  win() { [0, 2, 3, 5, 3, 5, 7].forEach((k, i) => pluck(PEN[k], i * .115, .24)); for (let i = 0; i < 9; i++) hiss('bandpass', 3400, 3100, 14, .16, .11, i * .115 + 0); kung(0, .8); kung(.46, .8); kung(.8, .95); },
};
export function sfx(name, ...a) { if (!ac || muted) return; try { FX[name](...a); } catch {} }

const held = [null, null];
export function chargeOn(i, p) { if (!ac || muted || held[i]) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(390, t + .72); o.frequency.setValueAtTime(390, t + .74);
  const w = ac.createOscillator(), wg = ac.createGain(); w.frequency.value = 17; wg.gain.setValueAtTime(0, t); wg.gain.setValueAtTime(26, t + .74); w.connect(wg); wg.connect(o.frequency); w.start(t);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.075, t + .1); o.connect(g); g.connect(pan(p)); o.start(t); held[i] = { o, g, w }; }
export function chargeOff(i) { const h = held[i]; if (!h) return; held[i] = null; const t = ac.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(.0001, t, .015); h.o.stop(t + .12); h.w.stop(t + .12); }

// 자진모리 한 장단을 낮게 깔고, 접시가 작아질수록 빨라진다
const BEAT = [[0, 'b', 1], [3, 'k', .7], [5, 'd', .55], [6, 'k', .8], [8, 'd', .75], [10, 'd', .45], [11, 'd', .3]];
export function music(on) { if (!on) { clearInterval(loop?.id); loop = null; return; } if (!ac || loop) return; loop = { next: ac.currentTime + .1, step: 0, bpm: 1 }; loop.id = setInterval(tick, 60); }
export const hurry = k => { if (loop) loop.bpm = k; };
function tick() { if (!loop || !ac) return; const s = .125 / loop.bpm; if (loop.next < ac.currentTime - .3) loop.next = ac.currentTime;
  while (loop.next < ac.currentTime + .16) { if (!muted) for (const [k, w, v] of BEAT) if (k === loop.step) { const at = Math.max(0, loop.next - ac.currentTime); if (w !== 'd') kung(at, .2 * v); if (w !== 'k') deok(at, .05 * v); } loop.step = (loop.step + 1) % 12; loop.next += s; } }
