import test from 'node:test';
import assert from 'node:assert/strict';
import { countPins, createMatch, currentSeat, FULL_RACK, recordDelivery, scorecard, totalScore } from '../src/rules.js';
import { aimGuide, BALL_RADIUS, physicsReady, RACK, sanitizeIntent, simulateDelivery } from '../src/physics.js';
import { armSample, bowlingStance, CameraGrip, CameraPlacement, CameraSwing } from '../src/camera-swing.js';
import { measureStroke } from '../src/stroke.js';

function drop(mask, count) {
  while (count--) mask &= mask - 1;
  return mask;
}

function delivery(match, pins) {
  return recordDelivery(match, drop(match.standing, pins));
}

test('perfect and spare games receive exact 10th-frame bonus scores', () => {
  const perfect = Array.from({ length: 10 }, (_, i) => i === 9 ? [10, 10, 10] : [10]);
  const spare = Array.from({ length: 10 }, (_, i) => i === 9 ? [5, 5, 5] : [5, 5]);
  assert.equal(totalScore(perfect, 10), 300);
  assert.equal(totalScore(spare, 10), 150);
  assert.deepEqual(scorecard([[10], [10], [7, 2]], 4).map(cell => cell.total), [27, 46, 55, null]);
  assert.deepEqual(scorecard([[10], [7]], 4).map(cell => cell.total), [null, null, null, null]);
});

test('2:2 alternates seats by full frame and each team shares a scorecard', () => {
  const match = createMatch('doubles', 4);
  assert.equal(currentSeat(match), 0);
  delivery(match, 7);
  assert.equal(currentSeat(match), 0);
  assert.equal(countPins(match.standing), 3);
  assert.deepEqual(delivery(match, 3), { pins: 3, mark: '/' });
  assert.equal(currentSeat(match), 1);
  delivery(match, 10);
  assert.equal(currentSeat(match), 2);
  delivery(match, 8);
  delivery(match, 0);
  assert.equal(currentSeat(match), 3);
  assert.equal(totalScore(match.cards[0], 4), 26);
  assert.deepEqual(match.cards[0], [[7, 3], [8, 0]]);
  assert.deepEqual(match.cards[1], [[10]]);
});

test('last frame refills the rack only after a strike or first-two-ball spare', () => {
  const match = createMatch('duel', 4);
  while (match.frame < 3) delivery(match, 10);
  delivery(match, 10);
  assert.equal(currentSeat(match), 0);
  assert.equal(match.standing, FULL_RACK);
  delivery(match, 0);
  assert.deepEqual(delivery(match, 10), { pins: 10, mark: '/' });
  assert.equal(currentSeat(match), 1);
  delivery(match, 0);
  assert.deepEqual(delivery(match, 10), { pins: 10, mark: '/' });
  assert.equal(match.standing, FULL_RACK);
  assert.equal(delivery(match, 10).mark, 'X');
  assert.equal(match.winner, 0);
  assert.deepEqual(match.cards.map(card => totalScore(card, 4)), [100, 90]);
});

test('open last frame, draw, and invalid pinfall close cleanly', () => {
  const match = createMatch('duel', 4);
  assert.throws(() => recordDelivery(match, 1024), RangeError);
  delivery(match, 6);
  assert.throws(() => recordDelivery(match, FULL_RACK), RangeError);
  delivery(match, 2);
  for (let i = 0; i < 7; i++) {
    delivery(match, 6);
    delivery(match, 2);
  }
  assert.equal(match.winner, 'tie');
  assert.deepEqual(match.cards.map(card => totalScore(card, 4)), [32, 32]);
  assert.throws(() => recordDelivery(match, 0), RangeError);
});

test('fixed-step collisions can strike, hit a single spare pin, and miss in the gutter', async () => {
  await physicsReady;
  const input = { x: 0, aim: 0.05, hook: 0, power: 0.9 };
  const shot = simulateDelivery(FULL_RACK, input);
  assert.equal(shot.standingAfter, 0);
  assert.ok(shot.impactFrame > 0);
  assert.ok(shot.frames.length > shot.impactFrame + 25);
  assert.deepEqual(simulateDelivery(FULL_RACK, input), shot);
  const corner = 1 << 9;
  const spare = simulateDelivery(corner, { ...input, aim: RACK[9][0] });
  assert.equal(spare.standingAfter, 0);
  const gutter = simulateDelivery(FULL_RACK, { ...input, aim: 0.8 });
  assert.equal(gutter.standingAfter, FULL_RACK);
  assert.equal(gutter.gutter, true);
  assert.equal(gutter.impactFrame, -1);
});

test('hook moves the guide and ball in both directions and inputs reject non-finite values', async () => {
  await physicsReady;
  const input = { x: -0.38, aim: -0.12, hook: 0.5, power: 0.8 };
  assert.ok(aimGuide(input).at(-1).x > 0);
  assert.ok(aimGuide({ ...input, hook: 0 }).at(-1).x < 0);
  for (const direction of [-1, 1]) {
    const delivery = { x: 0, aim: 0, hook: direction * 0.8, power: 0.8 };
    const replay = simulateDelivery(FULL_RACK, delivery);
    const crossing = replay.frames.find(({ ball }) => ball && ball[2] <= -15);
    assert.ok(direction * aimGuide(delivery).at(-1).x > 0.23);
    assert.ok(crossing && direction * crossing.ball[0] > 0.15);
  }
  assert.equal(sanitizeIntent({ ...input, hook: Infinity }), null);
  assert.equal(sanitizeIntent({ ...input, power: 0.19 }), null);
});

// The ball's board where it crosses `z`, read between recorded frames.
function boardAt(replay, z) {
  for (let i = 1; i < replay.frames.length; i++) {
    const a = replay.frames[i - 1].ball;
    const b = replay.frames[i].ball;
    if (a && b && b[2] <= z) return a[0] + (b[0] - a[0]) * (z - a[2]) / (b[2] - a[2]);
  }
  return NaN;
}

test('physical releases land under gravity and a hook swings out and back to the aimed board', async () => {
  await physicsReady;
  const input = { x: 0, aim: 0, hook: 0, power: 0.78, loft: 0 };
  const low = simulateDelivery(FULL_RACK, input);
  const high = simulateDelivery(FULL_RACK, { ...input, loft: 1 });
  assert.ok(low.landingFrame > 0 && high.landingFrame > low.landingFrame);
  assert.ok(high.frames[0].ball[1] > low.frames[0].ball[1] + 0.1);
  assert.ok(Math.abs(high.frames[high.landingFrame].ball[1] - BALL_RADIUS) < 0.02);
  for (const side of [-1, 1]) {
    // The aim is the board at the head pin, whatever the hook and speed.
    for (const [power, hook] of [[0.6, 0.3], [0.6, 0.6], [0.78, 0.6], [0.78, 1], [1, 0.3], [1, 1]]) {
      const shot = simulateDelivery(0, { x: 0, aim: -side * 0.07, hook: side * hook, power, loft: 0.35 });
      assert.ok(Math.abs(boardAt(shot, -18) + side * 0.07) < 0.02, `power ${power} hook ${side * hook}`);
    }
    // It leaves toward the far side, skids, then turns back late.
    const spun = { x: 0, aim: -side * 0.07, hook: side * 0.6, power: 0.78, loft: 0.35 };
    const shot = simulateDelivery(0, spun);
    const slopeAt = z => (boardAt(shot, z - 0.5) - boardAt(shot, z)) / 0.5;
    assert.ok(-side * boardAt(shot, -10) > 0.15);
    assert.ok(side * slopeAt(-6) < 0 && side * slopeAt(-16.5) > 0.03);
    const entry = replay => side * (boardAt(replay, -17.5) - boardAt(replay, -17)) / 0.5;
    const slow = simulateDelivery(0, { ...spun, power: 0.6 });
    const fast = simulateDelivery(0, { ...spun, power: 1 });
    assert.ok(entry(slow) > entry(fast));
  }
  assert.equal(sanitizeIntent({ ...input, loft: null }), null);
  assert.equal(sanitizeIntent({ ...input, loft: 1.01 }), null);
});

test('the guide draws the whole hooked line the ball will roll and a straight line without hook', async () => {
  await physicsReady;
  for (const intent of [{ x: 0.1, aim: 0, hook: 0.6, power: 0.78, loft: 0.35 }, { x: 0.1, aim: 0, hook: -1, power: 1, loft: 0.35 },
    { x: -0.2, aim: 0.05, hook: 0.3, power: 0.6, loft: 0.6 }]) {
    const guide = aimGuide(intent);
    const shot = simulateDelivery(0, intent);
    assert.ok(guide.at(-1).z < -17.5);
    assert.ok(Math.abs(guide.at(-1).x - boardAt(shot, guide.at(-1).z)) < 0.02);
    for (const point of guide.slice(1)) assert.ok(Math.abs(point.x - boardAt(shot, point.z)) < 0.02);
  }
  const straight = aimGuide({ x: -0.2, aim: 0.1, hook: 0, power: 0.8, loft: 0.4 });
  for (const point of straight) assert.ok(Math.abs(point.x - (-0.2 + 0.3 * (-0.12 - point.z) / 17.88)) < 1e-6);
});

test('a hook into the pocket strikes over a wider window and mirrors left and right', async () => {
  await physicsReady;
  const line = { x: 0, aim: -0.085, hook: 0.55, power: 0.8, loft: 0.565 };
  for (const x of [-0.1, 0, 0.1]) assert.equal(simulateDelivery(FULL_RACK, { ...line, x }).standingAfter, 0);
  let hooked = 0;
  let straight = 0;
  for (let aim = -0.13; aim <= -0.0399; aim += 0.01) {
    if (!simulateDelivery(FULL_RACK, { ...line, aim }).standingAfter) hooked++;
    if (!simulateDelivery(FULL_RACK, { ...line, aim, hook: 0 }).standingAfter) straight++;
  }
  assert.ok(hooked >= straight + 2, `hooked ${hooked}, straight ${straight}`);
  const right = simulateDelivery(FULL_RACK, { ...line, x: 0.1 });
  const left = simulateDelivery(FULL_RACK, { ...line, x: -0.1, aim: 0.085, hook: -0.55 });
  for (let i = 0; i < right.impactFrame; i++) assert.ok(Math.abs(right.frames[i].ball[0] + left.frames[i].ball[0]) < 1e-3);
});

test('physical releases reward pocket accuracy, still clear a corner spare and keep gutters scoreless', async () => {
  await physicsReady;
  const input = { x: 0, aim: -0.085, hook: 0.55, power: 0.8, loft: 0.35 };
  const pocket = simulateDelivery(FULL_RACK, input);
  assert.equal(pocket.standingAfter, 0);
  assert.deepEqual(simulateDelivery(FULL_RACK, input), pocket);
  assert.notEqual(simulateDelivery(FULL_RACK, { ...input, aim: 0, hook: 0, power: 1 }).standingAfter, 0);
  assert.equal(simulateDelivery(1 << 9, { ...input, aim: RACK[9][0], hook: 0 }).standingAfter, 0);
  const gutter = simulateDelivery(FULL_RACK, { ...input, aim: 0.8, hook: 0 });
  assert.equal(gutter.gutter, true);
  assert.equal(gutter.standingAfter, FULL_RACK);
  assert.equal(gutter.impactFrame, -1);
  const split = (1 << 3) | (1 << 5) | (1 << 6) | (1 << 9);
  const miss = simulateDelivery(split, { ...input, aim: 0, hook: 0 });
  assert.equal(miss.gutter, false);
  assert.equal(miss.standingAfter, split);
  assert.equal(miss.impactFrame, -1);
});

test('a one-stroke flick distinguishes a curved ending from diagonal aim', () => {
  const points = (dx, curve) => Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return { x: dx * t + curve * Math.max(0, t * 2 - 1) ** 2, y: -65 * t, time: i * 14 };
  });
  const diagonal = measureStroke(points(26, 0), 55);
  assert.equal(diagonal.hook, 0);
  assert.ok(diagonal.aim > 0.4);
  assert.equal(measureStroke([{ x: -16, y: 0, time: -40 }, ...points(0, 0)], 55).hook, 0);
  for (const side of [-1, 1]) {
    const curve = measureStroke(points(0, side * 15), 55);
    assert.ok(side * curve.hook > 0.5);
    assert.ok(Math.abs(curve.aim) < 0.05);
  }
  const flick = points(0, 14);
  assert.ok(measureStroke(flick, 55, 300).power < measureStroke(flick, 55).power);
});

test('release power follows recent speed across screen sizes and falls when the hand pauses', () => {
  const points = (distance, duration) => Array.from({ length: 7 }, (_, i) => ({
    x: 0, y: -distance * i / 6, time: duration * i / 6,
  }));
  const fast = measureStroke(points(42, 74), 72);
  const slow = measureStroke(points(83, 380), 72);
  const paused = measureStroke(points(42, 74), 72, 190);
  assert.ok(fast.power > slow.power + 0.12);
  assert.ok(fast.loft > slow.loft + 0.28);
  assert.ok(paused.power < slow.power);
  const touch = measureStroke(points(28, 74), 48);
  assert.ok(Math.abs(touch.power - fast.power) < 0.000001);
});

function testPose({ side = 'right', x = 0.35, y = 0.74, depth = 0, bodyX = 0, bodyY = 0, bodyZ = 0 } = {}) {
  const pose = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
  const point = (x, y, z = 0) => ({ x: x + bodyX, y: y + bodyY, z: z + bodyZ, visibility: 0.98 });
  pose[11] = point(0.64, 0.30);
  pose[12] = point(0.36, 0.30);
  const rightArm = side === 'right';
  const offset = Number(rightArm);
  pose[13 + offset] = point(rightArm ? 0.35 : 0.65, 0.51 - (0.74 - y) * 0.20, -depth * 0.20);
  pose[15 + offset] = point(rightArm ? x : 1 - x, y, -depth);
  return pose;
}

test('pose tracking uses shoulder-relative arm motion and requires a visible elbow and wrist', () => {
  const swing = new CameraSwing();
  const sample = (time, options) => swing.track(armSample(testPose(options), 4 / 3, 'right'), time);
  assert.equal(sample(0, { y: 0.38 }).phase, 'lower');
  assert.equal(sample(60).phase, 'arming');
  assert.equal(sample(165).phase, 'ready');
  for (let step = 1; step <= 6; step++) {
    assert.equal(sample(165 + step * 40, {
      bodyX: step * 0.012, bodyY: -step * 0.016, bodyZ: -step * 0.022,
    }).phase, 'ready');
  }
  const centered = bowlingStance(testPose());
  const moved = bowlingStance(testPose({ bodyX: -0.09 }));
  assert.ok(moved.x > centered.x);
  assert.ok(Math.abs(moved.width - centered.width) < 1e-9);
  const cropped = testPose();
  cropped[14].visibility = 0.2;
  assert.equal(armSample(cropped, 4 / 3, 'right'), null);
});

test('short arm swings release once from the last forward motion even with a missing frame', () => {
  for (const missed of [false, true]) {
    const swing = new CameraSwing();
    const move = (time, options) => swing.track(armSample(testPose(options), 4 / 3, 'right'), time);
    move(0);
    assert.equal(move(110).phase, 'ready');
    assert.equal(move(155, { y: 0.697, depth: 0.055 }).phase, 'swing');
    const apex = move(200, { y: 0.632, depth: 0.133 });
    assert.equal(apex.phase, 'swing');
    assert.equal(apex.released, false);
    const missing = swing.track(null, 250);
    assert.equal(missing.phase, 'lost');
    assert.equal(missing.progress, apex.progress);
    const shot = missed ? swing.track(null, 313) : move(275, { y: 0.664, depth: 0.11 });
    assert.equal(shot.released, true);
    assert.deepEqual(shot.stroke, apex.stroke);
    assert.equal(move(345, { y: 0.648, depth: 0.14 }).phase, 'return');
    assert.equal(move(450).released, undefined);
  }
});

test('a stalled or interrupted small arm movement does not throw and can rearm', () => {
  const swing = new CameraSwing();
  const move = (time, options) => swing.track(armSample(testPose(options), 4 / 3, 'right'), time);
  move(0);
  assert.equal(move(110).phase, 'ready');
  assert.equal(move(155, { y: 0.697, depth: 0.02 }).phase, 'swing');
  assert.equal(swing.track(null, 245).phase, 'lost');
  assert.equal(swing.track(null, 432).phase, 'seek');
  assert.equal(move(465).phase, 'arming');
  assert.equal(move(575).phase, 'ready');
  move(618, { y: 0.698, depth: 0.018 });
  assert.equal(move(922, { y: 0.698, depth: 0.018 }).released, undefined);
});

test('reaching straight toward the camera without an upswing does not roll', () => {
  for (const side of ['left', 'right']) {
    const swing = new CameraSwing();
    const move = (time, depth) => swing.track(armSample(testPose({ side, depth }), 4 / 3, side), time);
    move(0, 0);
    assert.equal(move(110, 0).phase, 'ready');
    move(150, 0.065);
    move(195, 0.14);
    const apex = move(235, 0.215);
    assert.equal(apex.phase, 'swing');
    assert.equal(move(280, 0.15).released, false);
    assert.equal(move(375, 0.09).released, undefined);
  }
});

test('a slow lift and a single pose jump both require another swing', () => {
  const slowLift = [
    [255, 0.711, 0.022], [400, 0.687, 0.048], [550, 0.658, 0.076], [690, 0.629, 0.107],
    [841, 0.607, 0.141], [990, 0.607, 0.141], [1141, 0.607, 0.141], [1292, 0.607, 0.141],
  ];
  const poseJump = [
    [165, 0.614, 0.157], [204, 0.614, 0.157], [250, 0.614, 0.157],
    [420, 0.614, 0.157], [575, 0.614, 0.157],
  ];
  for (const frames of [slowLift, poseJump]) {
    const swing = new CameraSwing();
    const move = (time, y = 0.74, depth = 0) =>
      swing.track(armSample(testPose({ y, depth }), 4 / 3, 'right'), time);
    move(0);
    assert.equal(move(110).phase, 'ready');
    for (const frame of frames) assert.notEqual(move(...frame).released, true);
    assert.equal(move(frames.at(-1)[0] + 35, frames.at(-1)[1], frames.at(-1)[2]).phase, 'short');
  }
});

test('a continuous backswing is preparation, followed by one early forward release', () => {
  const swing = new CameraSwing();
  const move = (time, y, depth) => swing.track(armSample(testPose({ y, depth }), 4 / 3, 'right'), time);
  assert.equal(move(0, 0.74, 0).phase, 'arming');
  assert.equal(move(43, 0.78, -0.09).phase, 'back');
  assert.equal(move(92, 0.67, -0.13).phase, 'back');
  assert.equal(move(145, 0.66, 0).released, false);
  move(181, 0.65, 0.07);
  assert.equal(move(222, 0.60, 0.17).released, false);
  const release = move(256, 0.54, 0.21);
  assert.equal(release.released, true);
  assert.ok(release.stroke.power > 0.75);
  assert.equal(move(295, 0.53, 0.21).released, undefined);
});

test('a depth spike while the wrist is near the elbow cannot prepare a throw', () => {
  const swing = new CameraSwing();
  const pose = testPose({ y: 0.54 });
  pose[14].y = 0.53;
  const world = pose.map(point => ({ ...point }));
  const move = (time, z) => {
    pose[16].z = z;
    const arm = armSample(pose, 4 / 3, 'right', world);
    assert.equal(arm.depth, 0);
    return swing.track(arm, time);
  };
  for (const [time, z] of [[0, 0], [44, -0.65], [86, -0.75], [125, 0]]) {
    assert.equal(move(time, z).phase, 'lower');
  }
});

test('a longer swing behind the torso waits for the arm to swing back down', () => {
  const swing = new CameraSwing();
  const move = (time, y, depth, x = 0.35) =>
    swing.track(armSample(testPose({ y, depth, x }), 4 / 3, 'right'), time);
  move(0, 0.74, 0);
  move(45, 0.74, 0);
  assert.equal(move(80, 0.77, -0.095).phase, 'back');
  assert.equal(move(170, 0.70, -0.13).phase, 'back');
  assert.equal(move(250, 0.59, 0.03, 0.445).phase, 'back');
  assert.equal(move(290, 0.54, 0.15, 0.45).phase, 'back');
  move(430, 0.74, 0);
  move(470, 0.74, 0);
  move(520, 0.711, 0.045);
  move(570, 0.671, 0.102);
  assert.equal(move(615, 0.61, 0.163).released, false);
  assert.equal(move(655, 0.58, 0.19).released, true);
});

test('only the selected arm can prepare, roll or affect a throw', () => {
  for (const side of ['left', 'right']) {
    const swing = new CameraSwing();
    const other = side === 'left' ? 'right' : 'left';
    const otherElbow = other === 'left' ? 13 : 14;
    const otherWrist = otherElbow + 2;
    const move = (time, selectedPose, otherPose) => {
      const pose = testPose({ ...selectedPose, side });
      const spare = testPose({ ...otherPose, side: other });
      pose[otherElbow] = spare[otherElbow];
      pose[otherWrist] = spare[otherWrist];
      return swing.track(armSample(pose, 4 / 3, side), time);
    };

    assert.equal(swing.track(armSample(testPose({ side: other }), 4 / 3, side), 0).phase, 'seek');
    move(40);
    assert.equal(move(80).phase, 'ready');
    assert.equal(move(120, {}, { y: 0.695, depth: 0.07 }).phase, 'ready');
    assert.equal(move(165, {}, { y: 0.619, depth: 0.16 }).phase, 'ready');
    move(205, { y: 0.70, depth: 0.05 }, { y: 0.70, depth: 0.05 });
    move(247, { y: 0.665, depth: 0.096 }, { y: 0.665, depth: 0.096 });
    assert.equal(move(290, { y: 0.612, depth: 0.15 }, { y: 0.612, depth: 0.15 }).released, false);
    const release = move(330, { y: 0.587, depth: 0.17 });
    assert.equal(release.released, true);
    assert.equal(move(370, { y: 0.581, depth: 0.18 }).released, undefined);
  }
});

test('a camera delivery starts by deliberately holding the ball and regrips after a reset', () => {
  const grip = new CameraGrip();
  const move = (time, options) => grip.track(armSample(testPose(options), 4 / 3, 'right'), time);
  assert.equal(move(0).phase, 'arming');
  assert.equal(move(85, { y: 0.68, depth: 0.1 }).phase, 'arming');
  assert.equal(move(160, { y: 0.61, depth: 0.16 }).holding, undefined);
  assert.equal(move(205).phase, 'arming');
  assert.equal(move(390).holding, undefined);
  assert.equal(move(455).holding, true);
  assert.equal(move(500, { bodyX: -0.09 }).phase, 'ready');
  move(545, { y: 0.70, depth: 0.05 });
  move(585, { y: 0.66, depth: 0.10 });
  assert.equal(move(630, { y: 0.61, depth: 0.16 }).released, false);
  const released = move(668, { y: 0.58, depth: 0.18 });
  assert.equal(released.released, true);
  assert.equal(released.holding, false);
  grip.reset();
  assert.equal(move(720).phase, 'arming');
});

test('small body shifts and hand slides move placement in both directions without jitter', () => {
  const placement = new CameraPlacement();
  const place = options => {
    const pose = testPose(options);
    let x;
    for (let frame = 0; frame < 8; frame++) {
      x = placement.update(armSample(pose, 4 / 3, 'right'), bowlingStance(pose));
    }
    return x;
  };
  assert.equal(place(), 0);
  assert.equal(place({ bodyX: 0.005, x: 0.354 }), 0);
  assert.ok(place({ bodyX: -0.032 }) > 0.07);
  assert.ok(place({ bodyX: 0.032 }) < -0.07);
  assert.ok(place({ x: 0.319 }) > 0.07);
  assert.ok(place({ x: 0.381 }) < -0.07);
  assert.equal(place(), 0);
});

test('sliding the held hand sideways preserves a straight forward delivery', () => {
  const swing = new CameraSwing();
  const move = (time, x = 0.35, y = 0.74, depth = 0) =>
    swing.track(armSample(testPose({ x, y, depth }), 4 / 3, 'right'), time);
  move(0);
  move(113);
  for (let time = 150; time <= 335; time += 37) assert.equal(move(time, 0.304).phase, 'ready');
  move(377, 0.304, 0.700, 0.048);
  move(415, 0.304, 0.665, 0.098);
  move(454, 0.304, 0.611, 0.16);
  const shot = move(493, 0.304, 0.586, 0.18);
  assert.equal(shot.released, true);
  assert.ok(Math.abs(shot.stroke.aim) < 0.035);
  assert.equal(shot.stroke.hook, 0);
});

test('a small turn just after the release line adds hook while preserving aim and power', () => {
  const throwWith = lateral => {
    const swing = new CameraSwing();
    const move = (time, y = 0.74, depth = 0, x = 0.35) =>
      swing.track(armSample(testPose({ x, y, depth }), 4 / 3, 'right'), time);
    move(0);
    move(113);
    move(155, 0.70, 0.048);
    move(195, 0.664, 0.098);
    assert.equal(move(237, 0.611, 0.16).released, false);
    const shot = move(277, 0.588, 0.178, 0.35 + lateral);
    assert.equal(shot.released, true);
    return shot.stroke;
  };
  const straight = throwWith(0);
  assert.equal(straight.hook, 0);
  for (const side of [-1, 1]) {
    const turned = throwWith(side * 0.020);
    assert.ok(-side * turned.hook >= 0.08);
    assert.equal(turned.aim, straight.aim);
    assert.equal(turned.power, straight.power);
  }
});

test('camera hooks follow late arm curvature while a straight diagonal still aims diagonally', async () => {
  await physicsReady;
  const throwWith = (side, lateral) => {
    const swing = new CameraSwing();
    const move = (time, y, depth, x) =>
      swing.track(armSample(testPose({ side, y, depth, x }), 4 / 3, side), time);
    move(0, 0.74, 0, 0.35);
    move(115, 0.74, 0, 0.35);
    move(155, 0.708, 0.036, lateral[0]);
    move(197, 0.679, 0.079, lateral[1]);
    const peak = move(242, 0.63, 0.137, lateral[2]);
    const follow = move(281, 0.678, 0.102, 0.41);
    const shot = peak.released ? peak : follow;
    assert.equal(shot.released, true);
    assert.deepEqual(shot.stroke, peak.stroke);
    return shot.stroke;
  };
  const straight = throwWith('right', [0.35, 0.35, 0.35]);
  const diagonal = throwWith('right', [0.342, 0.332, 0.318]);
  assert.ok(diagonal.aim > 0.11);
  assert.equal(diagonal.hook, 0);
  assert.ok(straight.loft < 0.36);
  for (const side of ['left', 'right']) {
    const hook = throwWith(side, [0.35, 0.35, 0.272]);
    const direction = side === 'right' ? 1 : -1;
    assert.ok(direction * hook.hook > 0.45);
    assert.ok(Math.abs(hook.aim) < 0.09);
    // A camera hook swings out first and curls back to the board it aimed at.
    const intent = { ...hook, x: 0 };
    const shots = [simulateDelivery(0, { ...intent, hook: 0 }), simulateDelivery(0, intent)];
    assert.ok(direction * (boardAt(shots[0], -10) - boardAt(shots[1], -10)) > 0.12);
    assert.ok(Math.abs(boardAt(shots[1], -18) - boardAt(shots[0], -18)) < 0.02);
  }
});

test('computer opponent releases valid throws and reads spares by level', async () => {
  const { CPU_LEVELS, cpuCandidates, cpuIntent } = await import('../src/cpu.js');
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const level of Object.keys(CPU_LEVELS)) {
    for (const mask of [FULL_RACK, 0b1000000000, 0b0000001001, 0b0000000001]) {
      for (let i = 0; i < 40; i++) assert.ok(sanitizeIntent(cpuIntent(mask, level, null, random)), level + ' throw is valid');
    }
    assert.equal(cpuCandidates(FULL_RACK, level, random).length, 1);
  }
  assert.equal(cpuCandidates(0b1000000000, 'easy', random).length, 1);
  assert.equal(cpuCandidates(0b1000000000, 'hard', random).length, 7);
  const corner = cpuCandidates(0b1000000000, 'hard', random)[0];
  assert.ok(corner.aim > 0.35, 'the 10-pin line aims at the right edge');
  await physicsReady;
  const read = cpuIntent(0b1000000000, 'hard', (mask, intent) => simulateDelivery(mask, intent).standingAfter, random);
  assert.ok(sanitizeIntent(read));
});
