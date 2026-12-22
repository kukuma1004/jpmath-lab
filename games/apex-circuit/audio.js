import { createMusic } from './music.js?v=45';

export function createAudio(enabled, musicEnabled = false) {
  const music = createMusic(musicEnabled);
  let context, master, bus, noiseBuffer, engine, motor, road, tires, boostEngine, boostExhaust;
  let electric = 0, nextMix = 0, previousState = '';
  let boostStarted = null;
  const floor = .0001;

  function layer(type, frequency, resonance = .7) {
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = resonance;
    const gain = context.createGain();
    gain.gain.value = 0;
    filter.connect(gain).connect(bus);
    return { filter, gain: gain.gain };
  }

  function tone(harmonics, type, cutoff, resonance) {
    const channel = layer(type, cutoff, resonance);
    const oscillator = context.createOscillator();
    const sine = new Float32Array([0, ...harmonics]);
    oscillator.setPeriodicWave(context.createPeriodicWave(new Float32Array(sine.length), sine));
    oscillator.connect(channel.filter);
    oscillator.start();
    return { ...channel, pitch: oscillator.frequency };
  }

  // Opening the sound device can block the page for half a second. The loading
  // screen does it, and the start button only has to resume it.
  function prepare() {
    if (!enabled && !music.enabled) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        master = context.createGain();
        master.gain.value = enabled ? .72 : 0;
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -13;
        limiter.knee.value = 12;
        limiter.ratio.value = 5;
        limiter.attack.value = .005;
        limiter.release.value = .19;
        bus = context.createGain();
        const output = context.createGain();
        bus.connect(limiter).connect(master).connect(output).connect(context.destination);
        music.attach(context, output);

        engine = tone([1, .49, .36, .21, .17, .12, .08], 'lowpass', 405);
        motor = tone([1, .15, .20, .08, .14], 'lowpass', 1700);
        boostEngine = tone([1, .56, .46, .70, .27, .42, .18, .26, .12, .14], 'lowpass', 740, .9);
        boostExhaust = tone([1, .18, .56, .20, .46, .16, .18, .14], 'bandpass', 320, .94);
        road = layer('bandpass', 810, .62);
        tires = layer('bandpass', 1650, 1.85);
        noiseBuffer = context.createBuffer(1, Math.round(context.sampleRate * 2.4), context.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        let seed = 32749;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          samples[i] = seed / 2147483648 - 1;
        }
        const noise = context.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;
        noise.connect(road.filter);
        noise.connect(tires.filter);
        noise.start();
      }
    } catch {
      // The race can continue on a device with audio blocked.
    }
  }
  function unlock() {
    prepare();
    if (!context || (!enabled && !music.enabled)) return;
    try {
      if (context.state === 'suspended' || context.state === 'interrupted') context.resume().catch(() => {});
    } catch {
      // The race can continue on a device with audio blocked.
    }
  }

  function drive(speed = 0, {
    boosting = false, drifting = false, airborne = false, running = false,
    braking = false, slip = 0, driftPower = 0
  } = {}) {
    if (!engine) return;
    const now = context.currentTime;
    const active = enabled && running;
    music.setDuck(active && boosting ? .55 : active && drifting ? .70 : 1);
    const state = `${active}/${boosting}/${drifting}/${airborne}/${braking}`;
    if (state === previousState && (!active || now < nextMix)) return;
    previousState = state;
    nextMix = now + 1 / 30;
    const pace = Math.min(1, speed / 60);
    const engaged = active && boosting;
    boostStarted = engaged ? (boostStarted ?? now) : null;
    const rev = engaged ? 1 - Math.exp(-(now - boostStarted) / .14) : 0;
    // The lower exhaust pulses and higher firing harmonics rise together under load.
    const firingRate = 73 + speed * 1.34 + rev * 45;
    const regularMix = engaged ? .58 : braking && !drifting ? .62 : 1;
    const tireLoad = Math.min(1, Math.abs(slip) / .48);
    const scrub = drifting ? .20 + .21 * tireLoad + .06 * driftPower : .065 * tireLoad ** 2;
    engine.gain.setTargetAtTime(active ? (.09 + pace * .045) * (1 - electric * .58) * regularMix : 0, now, .045);
    engine.pitch.setTargetAtTime(38 + speed * 1.46 + (boosting ? 12 : 0), now, .065);
    engine.filter.frequency.setTargetAtTime(153 + speed * 12 + (boosting ? 123 : 0), now, .075);
    motor.gain.setTargetAtTime(active ? (.026 + electric * .026) * (.38 + pace * .62) * regularMix : 0, now, .065);
    motor.pitch.setTargetAtTime(78 + speed * (2.8 + electric * 1.8) + (boosting ? 35 : 0), now, .08);
    road.gain.setTargetAtTime(active ? pace ** 1.6 * (airborne ? .075 : .19) * regularMix : 0, now, .075);
    road.filter.frequency.setTargetAtTime(260 + speed * 16, now, .10);
    tires.gain.setTargetAtTime(active && !airborne ? scrub * Math.min(1, pace * 2) : 0, now, .046);
    tires.filter.frequency.setTargetAtTime(840 + pace * 720 + tireLoad * 510 + driftPower * 210, now, .055);
    boostEngine.gain.setTargetAtTime(engaged ? .30 + rev * .10 : 0, now, engaged ? .024 : .051);
    boostExhaust.gain.setTargetAtTime(engaged ? .22 + rev * .06 : 0, now, engaged ? .033 : .063);
    boostEngine.pitch.setTargetAtTime(firingRate, now, .040);
    boostExhaust.pitch.setTargetAtTime(firingRate * .502, now, .047);
    boostEngine.filter.frequency.setTargetAtTime(390 + pace * 390 + rev * 690, now, .054);
    boostExhaust.filter.frequency.setTargetAtTime(195 + pace * 180 + rev * 160, now, .065);
  }

  function shot(from, to, duration, level, type = 'sine', delay = 0) {
    const when = context.currentTime + delay;
    const source = type === 'noise' ? context.createBufferSource() : context.createOscillator();
    let voice = source;
    if (type === 'noise') {
      source.buffer = noiseBuffer;
      voice = context.createBiquadFilter();
      voice.type = 'bandpass';
      voice.Q.value = 1.08;
      source.connect(voice);
    } else {
      source.type = type;
    }
    const frequency = voice.frequency;
    frequency.setValueAtTime(from, when);
    frequency.exponentialRampToValueAtTime(to, when + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(floor, when);
    gain.gain.exponentialRampToValueAtTime(level, when + Math.min(.018, duration * .17));
    gain.gain.exponentialRampToValueAtTime(floor, when + duration);
    voice.connect(gain).connect(bus);
    source.start(when);
    source.stop(when + duration + .01);
    source.onended = () => {
      source.disconnect();
      if (voice !== source) voice.disconnect();
      gain.disconnect();
    };
  }

  function signal(event) {
    if (!enabled || !noiseBuffer || context.state !== 'running') return;
    switch (event) {
      case 'ready': shot(388, 388, .132, .15, 'triangle'); break;
      case 'go':
        shot(523, 523, .28, .135, 'triangle');
        shot(784, 852, .23, .12, 'triangle', .04);
        break;
      case 'boost':
        shot(104, 46, .18, .34, 'triangle');
        shot(193, 284, .14, .055, 'sawtooth', .018);
        break;
      case 'item':
        shot(784, 784, .10, .11, 'triangle');
        shot(1175, 1175, .11, .11, 'triangle', .06);
        shot(1568, 1568, .22, .10, 'triangle', .12);
        break;
      case 'dash':
        shot(420, 1460, .24, .20, 'noise');
        shot(247, 494, .20, .11, 'triangle');
        break;
      case 'charge':
        shot(664, 744, .17, .125, 'triangle');
        shot(990, 1175, .22, .105, 'triangle', .08);
        break;
      case 'wall':
        shot(145, 44, .25, .29, 'triangle');
        shot(1950, 460, .29, .41, 'noise');
        break;
      case 'bump':
        shot(96, 41, .18, .27);
        shot(690, 170, .16, .24, 'noise');
        break;
      case 'drift':
        shot(86, 158, .23, .23, 'triangle');
        shot(181, 442, .30, .105, 'triangle', .028);
        break;
      case 'overtake': shot(510, 980, .14, .09, 'triangle'); break;
      case 'launch': shot(280, 1180, .32, .27, 'noise'); break;
      case 'land':
        shot(103, 39, .23, .28);
        shot(480, 175, .18, .29, 'noise');
        break;
      case 'lap':
        shot(523, 523, .17, .12, 'triangle');
        shot(784, 784, .22, .11, 'triangle', .07);
        break;
      case 'finish':
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((note, index) =>
          shot(note, note, .33, .145, 'triangle', .085 * index));
        break;
    }
  }

  return {
    prepare, unlock, drive, signal, music,
    select(vehicle) { electric = vehicle.brand === 'tesla' || vehicle.brand === 'hyundai' || vehicle.brand === 'audi' ? 1 : 0; },
    get enabled() { return enabled; },
    setEnabled(value) {
      enabled = value;
      if (value) unlock();
      if (master) master.gain.setTargetAtTime(value ? .72 : 0, context.currentTime, .02);
      if (!value) drive();
    }
  };
}
