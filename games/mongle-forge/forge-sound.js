'use strict';

// 소리는 모두 그 자리에서 만들어 낸다(소리 파일 없음).
const ForgeSound = (() => {
  const key = 'jp-math-lab:mongle-forge:sound:v1';
  // 단계가 오를수록 한 음씩 올라가는 다섯 음 음계
  const scale = [0, 2, 4, 7, 9];
  const note = step => 392 * 2 ** ((scale[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12);
  let context, master, noise, fire, on = true, lifting;
  try { on = localStorage.getItem(key) !== 'off'; } catch {}

  function start() {
    if (!on) return false;
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      const squeeze = context.createDynamicsCompressor();
      squeeze.threshold.value = -16; squeeze.ratio.value = 5;
      master = context.createGain(); master.gain.value = .62;
      master.connect(squeeze); squeeze.connect(context.destination);
      noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      hearth();
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return true;
  }

  function hearth() {
    const length = context.sampleRate * 4, buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < length; i++) { low += (Math.random() * 2 - 1 - low) * .02; data[i] = low * .55; }
    for (let i = 0; i < 26; i++) { const at = Math.floor(Math.random() * (length - 900)), v = .15 + Math.random() * .5; for (let j = 0; j < 700; j++) data[at + j] += (Math.random() * 2 - 1) * v * Math.exp(-j / 90); }
    fire = context.createBufferSource(); fire.buffer = buffer; fire.loop = true;
    const gain = context.createGain(); gain.gain.value = .085; fire.connect(gain); gain.connect(master); fire.start();
  }

  function tone(freq, at, length, volume, type = 'sine', to = freq) {
    const o = context.createOscillator(), g = context.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at); if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(volume, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + length + .03);
    return { o, g };
  }

  function hiss(at, length, volume, type, from, to = from, q = .8) {
    const s = context.createBufferSource(), f = context.createBiquadFilter(), g = context.createGain();
    s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(volume, at + Math.min(.012, length / 4)); g.gain.exponentialRampToValueAtTime(.0001, at + length);
    s.connect(f); f.connect(g); g.connect(master); s.start(at, Math.random()); s.stop(at + length + .03);
    return { s, g };
  }

  const play = make => (...values) => { if (start()) make(context.currentTime + .001, ...values); };
  const sounds = {
    lift: play(at => { lifting = [hiss(at, .62, .05, 'bandpass', 260, 1500, 1.6), tone(120, at, .62, .05, 'triangle', 260)]; }),
    letGo() { if (!lifting || !context) return; for (const item of lifting) { try { item.g.gain.cancelScheduledValues(context.currentTime); item.g.gain.setTargetAtTime(.0001, context.currentTime, .012); } catch {} } lifting = null; },
    ripe: play(at => { tone(1976, at, .12, .10); tone(2960, at, .08, .05); }),
    // 모루 소리: 배음이 정수배가 아니라야 쇠를 치는 소리가 난다.
    clang: play((at, perfect, combo = 0) => {
      const f = (perfect ? 660 : 520) * (1 + Math.random() * .025);
      for (const [ratio, volume, length] of [[1, .24, .55], [1.51, .13, .42], [2.76, .17, .5], [5.4, .10, .34], [8.93, .05, .2]]) tone(f * ratio, at, length * (perfect ? 1.5 : 1), volume * (perfect ? 1.1 : .8), 'sine', f * ratio * .995);
      hiss(at, .035, .5, 'highpass', 2600); tone(150, at, .16, .55, 'sine', 55);
      if (perfect && combo >= 2) { tone(note(combo - 2 + 5), at + .01, .4, .11, 'triangle'); if (combo >= 5) tone(note(combo + 5), at + .06, .4, .07, 'triangle'); }
      if (perfect && combo >= 8) { tone(82, at, .34, .4, 'sine', 48); }
    }),
    thud: play(at => { tone(130, at, .2, .5, 'sine', 50); hiss(at, .05, .22, 'lowpass', 900); }),
    wait: play((at, ms) => { const s = ms / 1000; tone(880, at, s + .08, .05, 'triangle', 1420); tone(1320, at, s + .08, .035, 'sine', 2130); }),
    success: play((at, level, big) => {
      const step = level % 15;
      tone(note(step), at + .03, .34, .15, 'triangle'); tone(note(step + 2), at + .1, .42, .13, 'triangle');
      if (big) { for (let i = 0; i < 5; i++) tone(note(step + 3 + i), at + .2 + i * .075, .6, .11, 'triangle'); hiss(at + .1, .7, .04, 'highpass', 5000, 9000); }
    }),
    fail: play(at => { hiss(at, 1.15, .16, 'bandpass', 3800, 700, .5); tone(196, at, .34, .2, 'triangle', 98); tone(147, at + .16, .5, .18, 'triangle', 73); }),
    shatter: play(at => {
      hiss(at, .4, .5, 'highpass', 1800, 5200); tone(110, at, .3, .5, 'sine', 40);
      for (let i = 0; i < 17; i++) { const f = 1500 + Math.random() * 5200; tone(f, at + i * .028 + Math.random() * .05, .12 + Math.random() * .4, .06, 'sine', f * .97); }
      tone(233, at + .3, .9, .12, 'triangle', 110);
    }),
    guard: play(at => { for (const [f, d] of [[523, 0], [784, .04], [1175, .08]]) tone(f, at + d, .9, .13, 'sine'); hiss(at, .28, .12, 'bandpass', 1200, 3600, 2); }),
    reforge: play(at => { for (let i = 0; i < 6; i++) tone(note(i), at + i * .06, .5, .1, 'triangle'); hiss(at, .6, .06, 'bandpass', 700, 4200); }),
    engrave: play((at, ok) => { if (ok) { for (let i = 0; i < 4; i++) tone(note(5 + i * 2), at + i * .055, .7, .1, 'sine'); hiss(at, .5, .05, 'highpass', 6000); } else { tone(330, at, .3, .12, 'triangle', 196); hiss(at, .5, .08, 'lowpass', 1800, 300); } }),
    awaken: play(at => { for (let i = 0; i < 14; i++) tone(note(i), at + i * .09, 1.3, .09, i % 2 ? 'sine' : 'triangle'); tone(65, at, 2.2, .5, 'sine', 98); hiss(at, 2, .08, 'bandpass', 400, 7000); }),
    coin: play(at => { for (let i = 0; i < 9; i++) tone(1568 + (i % 3) * 392, at + i * .045, .16, .08, 'square'); }),
    stamp: play(at => { tone(110, at, .16, .5, 'sine', 60); tone(note(7), at + .09, .4, .12, 'triangle'); tone(note(10), at + .18, .6, .12, 'triangle'); }),
    tap: play(at => { tone(620, at, .05, .06, 'triangle'); }),
    swing: play(at => hiss(at, .16, .14, 'bandpass', 900, 3400, 1.4)),
    dodge: play(at => hiss(at, .2, .10, 'bandpass', 2600, 700, 1.4)),
    hurt: play(at => { tone(160, at, .24, .4, 'sawtooth', 60); hiss(at, .12, .2, 'lowpass', 1200); }),
    set(value) {
      on = value;
      try { localStorage.setItem(key, on ? 'on' : 'off'); } catch {}
      if (on) { start(); master?.gain.setTargetAtTime(.62, context.currentTime, .03); } else if (context) { master.gain.setTargetAtTime(0, context.currentTime, .02); setTimeout(() => { if (!on) context.suspend().catch(() => {}); }, 160); }
    },
    isOn: () => on,
    start,
    state: () => context?.state ?? 'none',
  };
  document.addEventListener('visibilitychange', () => { if (!context) return; if (document.hidden) context.suspend().catch(() => {}); else if (on) context.resume().catch(() => {}); });
  return sounds;
})();
