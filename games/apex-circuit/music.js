const tracks = {
  garage: { file: './assets/audio/garage-soundtrack.mp3', gain: .37 },
  race: { file: './assets/audio/race-soundtrack.mp3', gain: .29 }
};

export function createMusic(enabled) {
  const warmed = new Map();
  const offsets = new Map();
  let context, mix, voice, scene;
  let hidden = false, duck = 1, revision = 0;

  function prepare(key) {
    if (!warmed.has(key)) {
      const url = new URL(tracks[key].file, import.meta.url);
      const ready = fetch(url).then(response => {
        if (!response.ok) throw new Error('Soundtrack unavailable');
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        warmed.delete(key);
        throw error;
      });
      warmed.set(key, ready);
    }
    return warmed.get(key);
  }

  function stop(preserve) {
    if (!voice) return;
    const { source, gain, key, since, offset } = voice;
    const now = context.currentTime;
    if (preserve) offsets.set(key, offset + now - since);
    else offsets.delete(key);
    // This voice may still be completing its initial fade.
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, .036);
    source.stop(now + .19);
    voice = null;
  }

  function sync() {
    if (!context) return;
    let key = null;
    if (enabled && !hidden) {
      if (scene === 'menu' || scene === 'results') key = 'garage';
      if (scene === 'countdown' || scene === 'racing') key = 'race';
    }
    if (key && voice?.key === key) return;
    const expected = ++revision;
    stop(!enabled || hidden || scene === 'paused');
    if (!key) return;
    prepare(key).then(buffer => {
      if (revision !== expected) return;
      const now = context.currentTime;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = context.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(mix);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      const offset = (offsets.get(key) || 0) % buffer.duration;
      gain.gain.setTargetAtTime(tracks[key].gain, now, .17);
      source.start(now, offset);
      voice = { source, gain, key, since: now, offset };
      // Warm the next cue only after the current cue can be played.
      prepare(key === 'garage' ? 'race' : 'garage').catch(() => {});
    }).catch(() => { /* A failed music request leaves gameplay and effects available. */ });
  }

  return {
    get enabled() { return enabled; },
    attach(audio, destination) {
      if (context) return;
      context = audio;
      mix = audio.createGain();
      mix.gain.value = duck;
      mix.connect(destination);
      sync();
    },
    setEnabled(value) {
      enabled = value;
      sync();
    },
    setScene(next, restart) {
      if (scene === next && !restart) return;
      scene = next;
      if (restart) {
        if (voice?.key === 'race') stop(false);
        offsets.delete('race');
      }
      sync();
    },
    setHidden(value) {
      if (hidden === value) return;
      hidden = value;
      sync();
    },
    setDuck(amount) {
      if (amount === duck) return;
      duck = amount;
      if (mix) mix.gain.setTargetAtTime(amount, context.currentTime, amount < 1 ? .055 : .19);
    }
  };
}
