// 소리는 모두 그 자리에서 만든다 (파일 없음). 첫 누름 뒤에만 켜진다.
let ac = null, out = null, noise = null, muted = false, loop = null;
try { muted = localStorage.getItem('hanpan-mute') === '1'; } catch {}
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem('hanpan-mute', m ? '1' : '0'); } catch {} if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .02); }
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
  place(p, pow = 1) { hiss('bandpass', 2700, 1500, 1.6, .05, 1.5 * pow, 0, p); tone('sine', 520, 180, .09, 1.7 * pow, 0, p); tone('triangle', 1240, 1100, .045, .7* pow, 0, p); },   // 딱!
  pick(p) { tone('triangle', 660, 760, .06, .3, 0, p); }, nope() { tone('square', 190, 150, .12, .2); tone('square', 150, 120, .16, .2, .11); },
  slide(p) { hiss('bandpass', 700, 1100, 1.2, .12, .16, 0, p); tone('sine', 300, 150, .1, .6, .1, p); hiss('bandpass', 1900, 900, 1.6, .05, .4, .1, p); },
  take(p) { hiss('bandpass', 2400, 600, .9, .1, .7, .07, p); tone('sine', 230, 58, .22, .85, .07, p); for (let i = 0; i < 4; i++) tone('triangle', 1500 + Math.random() * 1600, 1200, .07, .13, .1 + i * .035, p); },
  three() { pluck(PEN[3], 0, .4); pluck(PEN[5], .06, .3); }, four() { pluck(PEN[5], 0, .24); pluck(PEN[7], .07, .24); kung(0, .5); },
  check() { tone('sine', 196, 188, 1.1, .55); tone('sine', 294, 283, .8, .3); tone('triangle', 588, 560, .35, .2); hiss('bandpass', 1700, 900, 3, .2, .3); },
  star(k) { pluck(PEN[k % 8], 0, .4); }, promo() { [3, 5, 6, 7].forEach((k, i) => pluck(PEN[k], i * .07, .22)); }, undo() { tone('triangle', 520, 300, .12, .4); },
  ready(p) { pluck(PEN[5], 0, .2, p); }, tap() { deok(0, .7); }, go() { kung(0, .95); deok(0, .55); deok(.09, .4); }, low() { tone('sine', 880, 870, .07, .4); },
  draw() { [3, 2, 0].forEach((k, i) => pluck(PEN[k], i * .16, .22)); },
  win() { [0, 2, 3, 5, 3, 5, 7].forEach((k, i) => pluck(PEN[k], .25 + i * .115, .24)); kung(.25, .8); kung(.71, .8); kung(1.05, .95); },
};
export function sfx(name, ...a) { if (!ac || muted) return; try { FX[name](...a); } catch {} }
