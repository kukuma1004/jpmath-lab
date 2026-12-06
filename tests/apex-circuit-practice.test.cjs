const { test, before } = require('node:test');
const assert = require('node:assert/strict');

let createPracticeRun;
before(async () => {
  ({ createPracticeRun } = await import('../games/apex-circuit/practice.js'));
});

const course = { id: 'shortcut-course', length: 120 };
const pose = (x, overrides) => ({ x, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, ...overrides });

function storage() {
  const records = new Map();
  const writes = [];
  return {
    records,
    writes,
    read: key => records.get(key),
    save(key, value) {
      records.set(key, value);
      writes.push({ key, value });
    },
  };
}

function lap(run, time) {
  run.step(0, 0, pose(0));
  run.step(time, course.length, pose(course.length));
  return run.finish();
}

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);
}

test('the clock and three sector durations use the actual line crossings', () => {
  const io = storage();
  const run = createPracticeRun(course, 'car-a', io);
  const current = pose(-10);
  run.step(0, -10, current);
  assert.equal(run.clock, 0);
  assert.equal(run.delta, null);
  assert.deepEqual(run.splits, [null, null, null]);
  assert.equal(run.playback(0, {}), false);

  current.x = 10;
  run.step(2, 10, current);
  assert.equal(run.clock, 1);
  run.step(4, 50, pose(50));
  assert.deepEqual(run.splits, [2.5, null, null]);
  run.step(7, 90, pose(90));
  assert.deepEqual(run.splits, [2.5, 2.75, null]);
  assert.equal(run.finish().personalBest, false);
  assert.equal(io.writes.length, 0);
  run.step(12, 130, pose(130));

  assert.equal(run.clock, 9.75);
  const finish = run.finish();
  assert.deepEqual(finish, {
    personalBest: true, previous: null, best: { time: 9.75, splits: [2.5, 2.75, 4.5] },
  });
  assert.equal(run.best, finish.best);
  assert.ok(Object.isFrozen(finish.best) && Object.isFrozen(finish.best.splits));
  assert.equal(run.finish(), finish);
  assert.equal(io.writes.length, 1);

  const next = createPracticeRun(course, 'car-a', io);
  const target = {};
  assert.equal(next.playback(0, target), true);
  assert.equal(target.x, 0);
  assert.equal(next.playback(finish.best.time, target), true);
  assert.equal(target.x, 120);
  assert.equal(next.playback(finish.best.time + 0.001, target), false);
  assert.equal(next.playback(-0.001, target), false);
});

test('incomplete runs and attempts first observed after the start never save a trace', () => {
  const io = storage();
  const abandoned = createPracticeRun(course, 'car-a', io);
  abandoned.step(0, -10, pose(-10));
  abandoned.step(5, 90, pose(90));
  assert.equal(abandoned.finish().personalBest, false);

  const missedStart = createPracticeRun(course, 'car-a', io);
  missedStart.step(1, 1, pose(1));
  missedStart.step(10, 120, pose(120));
  assert.equal(missedStart.clock, 0);
  assert.equal(missedStart.finish().personalBest, false);
  assert.equal(io.writes.length, 0);
});

test('ghost playback preserves the recorded route and angles while delta compares the same progress', () => {
  const io = storage();
  const best = createPracticeRun(course, 'car-a', io);
  best.step(0, 0, pose(0));
  best.step(4, 40, pose(110, { y: 15, z: -20, yaw: 3.1, pitch: 0.3, roll: -0.2 }));
  best.step(4.05, 40.5, pose(111, { y: 16, z: -21, yaw: -3.1, pitch: 0.4, roll: -0.1 }));
  best.step(6, 60, pose(140));
  best.step(12, 120, pose(0));
  assert.equal(best.finish().best.time, 12);

  const attempt = createPracticeRun(course, 'car-a', io);
  const target = {};
  assert.equal(attempt.playback(4.025, target), true);
  close(target.x, 110.5);
  close(target.y, 15.5);
  close(target.z, -20.5);
  close(Math.abs(target.yaw), Math.PI, 0.0002);
  close(target.pitch, 0.35, 0.0002);
  close(target.roll, -0.15, 0.0002);

  attempt.step(0, 0, pose(0));
  attempt.step(3, 60, pose(60));
  close(attempt.delta, -3, 0.0002);
  attempt.step(10, 90, pose(90));
  close(attempt.delta, 1, 0.0002);
  attempt.step(13, 120, pose(0));
  assert.equal(attempt.delta, 1);
  assert.equal(attempt.finish().personalBest, false);
  assert.equal(io.writes.length, 1);
});

test('course and vehicle keys isolate personal bests from each other and existing mode records', () => {
  const io = storage();
  const arcadeKey = 'jp-apex-circuit-lap';
  io.records.set(arcadeKey, '21.4');
  assert.equal(lap(createPracticeRun(course, 'car-a', io), 12).personalBest, true);
  assert.equal(createPracticeRun(course, 'car-b', io).best, null);
  assert.equal(createPracticeRun({ ...course, id: 'another-course' }, 'car-a', io).best, null);
  assert.equal(createPracticeRun({ ...course, recordId: 'shortcut-course-revised' }, 'car-a', io).best, null);
  assert.equal(lap(createPracticeRun(course, 'car-a', io), 12).personalBest, false);
  const improved = lap(createPracticeRun(course, 'car-a', io), 11);
  assert.equal(improved.personalBest, true);
  assert.equal(improved.previous.time, 12);
  assert.equal(improved.best.time, 11);
  assert.equal(io.writes.length, 2);
  assert.equal(io.records.get(arcadeKey), '21.4');
});

test('a slower run cannot overwrite a faster best saved while it was open', () => {
  const io = storage();
  const firstTab = createPracticeRun(course, 'car-a', io);
  const secondTab = createPracticeRun(course, 'car-a', io);
  firstTab.step(0, 0, pose(0));
  firstTab.step(4, 35, pose(35));
  assert.equal(lap(secondTab, 10).personalBest, true);
  assert.equal(firstTab.delta, null);
  firstTab.step(11, 120, pose(120));
  const slower = firstTab.finish();
  assert.equal(slower.personalBest, false);
  assert.equal(slower.previous.time, 10);
  assert.equal(firstTab.best.time, 10);
  assert.equal(io.writes.length, 1);
});

test('storage recovery compares the session backup with the latest saved record', () => {
  const io = storage();
  const backup = storage();
  lap(createPracticeRun(course, 'car-a', io), 20);
  lap(createPracticeRun(course, 'car-a', backup), 15);
  const reopened = { ...io, readBackup: backup.read };
  assert.equal(createPracticeRun(course, 'car-a', reopened).best.time, 15);
  lap(createPracticeRun(course, 'car-a', io), 12);
  assert.equal(createPracticeRun(course, 'car-a', reopened).best.time, 12);
});

test('a long lap preserves start and finish poses in a bounded trace', () => {
  const io = storage();
  const longTime = 301.037;
  const final = lap(createPracticeRun(course, 'car-a', io), longTime);
  assert.equal(final.best.time, longTime);
  assert.ok(io.writes[0].value.length < 46000);
  assert.ok(JSON.parse(io.writes[0].value).sampleTicks > 1);
  const next = createPracticeRun(course, 'car-a', io);
  const target = {};
  assert.equal(next.best.time, longTime);
  assert.equal(next.playback(0, target), true);
  assert.equal(target.x, 0);
  assert.equal(next.playback(longTime / 2, target), true);
  close(target.x, 60, 0.04);
  assert.equal(next.playback(longTime, target), true);
  assert.equal(target.x, 120);
});

test('damaged records and denied storage allow another normal attempt', () => {
  const io = storage();
  lap(createPracticeRun(course, 'car-a', io), 12);
  const { value } = io.writes[0];
  const valid = JSON.parse(value);
  const bytes = Buffer.from(valid.trace, 'base64');
  bytes[0] = 1;
  const damaged = [
    '[',
    ' '.repeat(50000),
    JSON.stringify({ ...valid, version: 2 }),
    JSON.stringify({ ...valid, length: course.length + 1 }),
    JSON.stringify({ ...valid, splits: [1, 2, 3] }),
    JSON.stringify({ ...valid, sampleTicks: 3 }),
    JSON.stringify({ ...valid, trace: '!'.repeat(valid.trace.length) }),
    JSON.stringify({ ...valid, trace: bytes.toString('base64') }),
  ];
  for (const raw of damaged) {
    const run = createPracticeRun(course, 'car-a', { read: () => raw });
    assert.equal(run.best, null);
    assert.equal(run.playback(1, {}), false);
  }
  const unavailable = () => { throw new Error('storage denied'); };
  const withoutStorage = createPracticeRun(course, 'car-a', { read: unavailable, save: unavailable });
  assert.equal(withoutStorage.best, null);
  assert.equal(lap(withoutStorage, 12).best.time, 12);
});
