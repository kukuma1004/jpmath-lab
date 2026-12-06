const SAMPLE_INTERVAL = 1 / 20;
const MAX_FRAMES = 2401;
const PROGRESS_MAX = 65535;
const POSITION_SCALE = 32;
const ANGLE_SCALE = 8192;
const MAX_ENCODED_ANGLE = Math.round(Math.PI * ANGLE_SCALE);
const FRAME_BYTES = 14;
const MAX_RECORD_CHARS = Math.ceil(MAX_FRAMES * FRAME_BYTES / 3) * 4 + 512;
const TIME_EPSILON = 1e-8;
const POSE_FIELDS = ['x', 'y', 'z', 'yaw', 'pitch', 'roll'];

const mix = (from, to, fraction) => from + (to - from) * fraction;
const wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
const mixAngle = (from, to, fraction) => wrapAngle(from + wrapAngle(to - from) * fraction);

function readRecord(raw, length) {
  if (typeof raw !== 'string' || raw.length > MAX_RECORD_CHARS) return null;
  const record = JSON.parse(raw);
  if (record?.version !== 1 || record.length !== length) return null;

  const { time, splits, sampleTicks, trace } = record;
  if (!Number.isFinite(time) || time <= 0 || time > Number.MAX_SAFE_INTEGER ||
      !Array.isArray(splits) || splits.length !== 3 ||
      !splits.every(split => Number.isFinite(split) && split > 0) ||
      Math.abs(splits.reduce((total, split) => total + split, 0) - time) > TIME_EPSILON ||
      !Number.isSafeInteger(sampleTicks) || !Number.isInteger(Math.log2(sampleTicks))) return null;

  const interval = sampleTicks * SAMPLE_INTERVAL;
  const frameCount = Math.max(1, Math.ceil((time - TIME_EPSILON) / interval)) + 1;
  if (frameCount > MAX_FRAMES || typeof trace !== 'string' ||
      trace.length !== Math.ceil(frameCount * FRAME_BYTES / 3) * 4) return null;

  const bytes = Uint8Array.from(atob(trace), char => char.charCodeAt(0));
  if (bytes.byteLength !== frameCount * FRAME_BYTES) return null;
  const view = new DataView(bytes.buffer);
  let previous = 0;
  for (let offset = 0; offset < bytes.byteLength; offset += FRAME_BYTES) {
    const progress = view.getUint16(offset, true);
    if ((!offset && progress !== 0) || progress < previous ||
        (progress === PROGRESS_MAX) !== (offset === bytes.byteLength - FRAME_BYTES)) return null;
    for (let angleOffset = 8; angleOffset < FRAME_BYTES; angleOffset += 2) {
      if (Math.abs(view.getInt16(offset + angleOffset, true)) > MAX_ENCODED_ANGLE) return null;
    }
    previous = progress;
  }

  const summary = Object.freeze({ time, splits: Object.freeze(splits) });
  return { summary, interval, frameCount, view };
}

function frameTime(record, index) {
  return index === record.frameCount - 1 ? record.summary.time : index * record.interval;
}

function timeAtProgress(record, progress) {
  if (progress <= 0) return 0;
  if (progress >= PROGRESS_MAX) return record.summary.time;

  let low = 0;
  let high = record.frameCount - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (record.view.getUint16(middle * FRAME_BYTES, true) < progress) low = middle;
    else high = middle;
  }
  const from = record.view.getUint16(low * FRAME_BYTES, true);
  const to = record.view.getUint16(high * FRAME_BYTES, true);
  return mix(frameTime(record, low), frameTime(record, high), (progress - from) / (to - from));
}

export function createPracticeRun(track, vehicleId, {
  read = key => localStorage.getItem(key),
  readBackup,
  save = (key, value) => localStorage.setItem(key, value),
} = {}) {
  const { length } = track;
  const courseId = track.recordId ?? track.id;
  const key = `jp-apex-circuit-practice:v1:${encodeURIComponent(courseId)}:${encodeURIComponent(vehicleId)}`;
  const sectorLines = [length / 3, length * 2 / 3, length];
  const ghost = load();
  let bytes, view;
  const previousPose = {};
  let best = ghost?.summary ?? null;
  let clock = 0;
  let delta = null;
  let splits = Object.freeze([null, null, null]);
  let previousTime = null;
  let previousDistance = 0;
  let startTime = null;
  let sectorStartTime = null;
  let finishTime = null;
  let nextSector = 0;
  let sampleTicks = 1;
  let frameCount = 0;
  let result = null;

  function loadFrom(reader) {
    try { return readRecord(reader?.(key), length); }
    catch { return null; }
  }

  function load() {
    const saved = loadFrom(read);
    const backup = loadFrom(readBackup);
    return backup && (!saved || backup.summary.time < saved.summary.time) ? backup : saved;
  }

  function writeFrame(distance, from, to, fraction) {
    if (!view) {
      bytes = new Uint8Array(MAX_FRAMES * FRAME_BYTES);
      view = new DataView(bytes.buffer);
    }
    const offset = frameCount * FRAME_BYTES;
    const progress = distance <= 0 ? 0 : distance >= length ? PROGRESS_MAX :
      Math.max(1, Math.min(PROGRESS_MAX - 1, Math.round(distance / length * PROGRESS_MAX)));
    view.setUint16(offset, progress, true);
    for (let i = 0; i < POSE_FIELDS.length; i++) {
      const field = POSE_FIELDS[i];
      const value = i < 3 ? mix(from[field], to[field], fraction) * POSITION_SCALE :
        mixAngle(from[field], to[field], fraction) * ANGLE_SCALE;
      view.setInt16(offset + 2 + i * 2, Math.round(value), true);
    }
    frameCount++;
  }

  function recordFrames(time, distance, pose) {
    // Keep alternate samples if a long lap fills the buffer. The final pose
    // has its exact crossing time, even when it falls between regular samples.
    const ending = finishTime !== null;
    let interval = sampleTicks * SAMPLE_INTERVAL;
    function regularFrames() {
      return ending ? Math.max(1, Math.ceil((clock - TIME_EPSILON) / interval)) :
        Math.floor(clock / interval) + 1;
    }
    while (frameCount < regularFrames()) {
      if (frameCount === MAX_FRAMES - 1) {
        for (let i = 1; i * 2 < frameCount; i++) {
          bytes.copyWithin(i * FRAME_BYTES, i * 2 * FRAME_BYTES, (i * 2 + 1) * FRAME_BYTES);
        }
        frameCount = Math.ceil(frameCount / 2);
        sampleTicks *= 2;
        interval = sampleTicks * SAMPLE_INTERVAL;
      } else {
        const fraction = (startTime + frameCount * interval - previousTime) / (time - previousTime);
        writeFrame(mix(previousDistance, distance, fraction), previousPose, pose, fraction);
      }
    }
    if (ending) {
      frameCount = Math.min(frameCount, regularFrames());
      const fraction = (length - previousDistance) / (distance - previousDistance);
      writeFrame(length, previousPose, pose, fraction);
    }
  }

  function step(time, distance, pose) {
    if (finishTime !== null || !Number.isFinite(time) || time < 0 || time > Number.MAX_SAFE_INTEGER ||
        !Number.isFinite(distance) || !pose ||
        !POSE_FIELDS.every(field => Number.isFinite(pose[field])) ||
        Math.max(Math.abs(pose.x), Math.abs(pose.y), Math.abs(pose.z)) * POSITION_SCALE > 32767 ||
        (previousTime !== null && (time <= previousTime || distance < previousDistance))) return;

    if (startTime === null) {
      if (distance === 0) {
        startTime = time;
        writeFrame(0, pose, pose, 1);
      } else if (distance > 0 && previousTime !== null && previousDistance < 0) {
        const fraction = -previousDistance / (distance - previousDistance);
        startTime = mix(previousTime, time, fraction);
        writeFrame(0, previousPose, pose, fraction);
      }
      sectorStartTime = startTime;
    }

    if (startTime !== null) {
      if (distance >= sectorLines[nextSector]) {
        const updatedSplits = splits.slice();
        while (distance >= sectorLines[nextSector]) {
          const fraction = (sectorLines[nextSector] - previousDistance) / (distance - previousDistance);
          const crossing = mix(previousTime, time, fraction);
          updatedSplits[nextSector++] = crossing - sectorStartTime;
          sectorStartTime = crossing;
        }
        splits = Object.freeze(updatedSplits);
        if (nextSector === sectorLines.length) finishTime = sectorStartTime;
      }
      clock = (finishTime ?? time) - startTime;
      if (clock > 0) recordFrames(time, distance, pose);
      if (ghost) delta = clock - timeAtProgress(ghost, distance / length * PROGRESS_MAX);
    }

    previousTime = time;
    previousDistance = distance;
    for (const field of POSE_FIELDS) previousPose[field] = pose[field];
  }

  function finish() {
    if (result) return result;
    if (finishTime === null || !splits.every(split => split > 0)) {
      return { personalBest: false, previous: best, best };
    }

    const stored = load()?.summary;
    const previous = stored && (!best || stored.time < best.time) ? stored : best;
    const personalBest = !previous || clock < previous.time;
    best = personalBest ? Object.freeze({ time: clock, splits }) : previous;
    result = Object.freeze({ personalBest, previous, best });
    if (personalBest) {
      try {
        const usedBytes = bytes.subarray(0, frameCount * FRAME_BYTES);
        const trace = btoa(String.fromCharCode(...usedBytes));
        save(key, JSON.stringify({ version: 1, length, time: clock, splits, sampleTicks, trace }));
      } catch {
        // A restricted or full browser store still allows the current run.
      }
    }
    return result;
  }

  function playback(time, target) {
    if (!ghost || !target || !Number.isFinite(time) || time < 0 || time > ghost.summary.time) return false;
    const low = Math.min(Math.floor(time / ghost.interval), ghost.frameCount - 2);
    const high = low + 1;
    const lowTime = frameTime(ghost, low);
    const fraction = (time - lowTime) / (frameTime(ghost, high) - lowTime);
    for (let i = 0; i < POSE_FIELDS.length; i++) {
      const offset = 2 + i * 2;
      const scale = i < 3 ? POSITION_SCALE : ANGLE_SCALE;
      const from = ghost.view.getInt16(low * FRAME_BYTES + offset, true) / scale;
      const to = ghost.view.getInt16(high * FRAME_BYTES + offset, true) / scale;
      target[POSE_FIELDS[i]] = i < 3 ? mix(from, to, fraction) : mixAngle(from, to, fraction);
    }
    return true;
  }

  return {
    get best() { return best; },
    get clock() { return clock; },
    get delta() { return delta; },
    get splits() { return splits; },
    step,
    finish,
    playback,
  };
}
