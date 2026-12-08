import test from 'node:test';
import assert from 'node:assert/strict';
import { countPins, createMatch, currentSeat, FULL_RACK, recordDelivery, scorecard, totalScore } from '../src/rules.js';
import { aimGuide, BALL_RADIUS, physicsReady, RACK, sanitizeIntent, simulateDelivery } from '../src/physics.js';
import { armSamples, bowlingStance, CameraSwing } from '../src/camera-swing.js';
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

test('physical releases land under gravity and develop their hook late in either direction', async () => {
  await physicsReady;
  const input = { x: 0, aim: 0, hook: 0, power: 0.78, loft: 0 };
  const low = simulateDelivery(FULL_RACK, input);
  const high = simulateDelivery(FULL_RACK, { ...input, loft: 1 });
  assert.ok(low.landingFrame > 0 && high.landingFrame > low.landingFrame);
  assert.ok(high.frames[0].ball[1] > low.frames[0].ball[1] + 0.1);
  assert.ok(Math.abs(high.frames[high.landingFrame].ball[1] - BALL_RADIUS) < 0.02);
  for (const side of [-1, 1]) {
    const spun = { ...input, hook: side * 0.45, loft: 0.35 };
    const slow = simulateDelivery(FULL_RACK, spun);
    const fast = simulateDelivery(FULL_RACK, { ...spun, power: 1 });
    const boardAt = (replay, distance) => replay.frames.find(frame => frame.ball?.[2] <= -distance).ball[0];
    assert.ok(Math.abs(boardAt(slow, 5)) < 0.01);
    assert.ok(side * (boardAt(slow, 17) - boardAt(slow, 12)) > 0.1);
    assert.ok(side * boardAt(slow, 17) > side * boardAt(fast, 17));
    assert.ok(fast.impactFrame < slow.impactFrame);
    assert.deepEqual(aimGuide(spun), aimGuide({ ...spun, hook: 0 }));
    assert.ok(aimGuide(spun).at(-1).z > -6);
  }
  assert.equal(sanitizeIntent({ ...input, loft: null }), null);
  assert.equal(sanitizeIntent({ ...input, loft: 1.01 }), null);
});

test('physical releases reward pocket accuracy, still clear a corner spare and keep gutters scoreless', async () => {
  await physicsReady;
  const input = { x: 0, aim: -0.13, hook: 0.45, power: 0.78, loft: 0.35 };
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

function testPose({ side = 1, x = 0.35, y = 0.74, depth = 0, bodyX = 0, bodyY = 0, bodyZ = 0 } = {}) {
  const pose = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
  const point = (x, y, z = 0) => ({ x: x + bodyX, y: y + bodyY, z: z + bodyZ, visibility: 0.98 });
  pose[11] = point(0.64, 0.30);
  pose[12] = point(0.36, 0.30);
  pose[13 + side] = point(side ? 0.35 : 0.65, 0.51 - (0.74 - y) * 0.20, -depth * 0.20);
  pose[15 + side] = point(side ? x : 1 - x, y, -depth);
  return pose;
}

test('pose tracking uses shoulder-relative arm motion and requires a visible elbow and wrist', () => {
  const swing = new CameraSwing();
  const sample = (time, options) => swing.track(armSamples(testPose(options), 4 / 3), time);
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
  assert.equal(armSamples(cropped, 4 / 3)[1], null);
});

test('short arm swings release once from the last forward motion even with a missing frame', () => {
  for (const missed of [false, true]) {
    const swing = new CameraSwing();
    const move = (time, options) => swing.track(armSamples(testPose(options), 4 / 3), time);
    move(0);
    assert.equal(move(110).phase, 'ready');
    assert.equal(move(155, { y: 0.697, depth: 0.055 }).side, 1);
    const apex = move(200, { y: 0.632, depth: 0.133 });
    assert.equal(apex.phase, 'swing');
    assert.equal(apex.released, false);
    const missing = swing.track([null, null], 250);
    assert.equal(missing.phase, 'lost');
    assert.equal(missing.progress, apex.progress);
    const shot = missed ? swing.track([null, null], 313) : move(275, { y: 0.664, depth: 0.11 });
    assert.equal(shot.released, true);
    assert.deepEqual(shot.stroke, apex.stroke);
    assert.equal(move(345, { y: 0.648, depth: 0.14 }).phase, 'return');
    assert.equal(move(450).released, undefined);
  }
});

test('a stalled or interrupted small arm movement does not throw and can rearm', () => {
  const swing = new CameraSwing();
  const move = (time, options) => swing.track(armSamples(testPose(options), 4 / 3), time);
  move(0);
  assert.equal(move(110).phase, 'ready');
  assert.equal(move(155, { y: 0.697, depth: 0.02 }).phase, 'swing');
  assert.equal(swing.track([null, null], 245).phase, 'lost');
  assert.equal(swing.track([null, null], 432).phase, 'seek');
  assert.equal(move(465).phase, 'arming');
  assert.equal(move(575).phase, 'ready');
  move(618, { y: 0.698, depth: 0.018 });
  assert.equal(move(922, { y: 0.698, depth: 0.018 }).released, undefined);
});

test('a short reach toward the camera can deliver with either arm', () => {
  for (const side of [0, 1]) {
    const swing = new CameraSwing();
    const move = (time, depth) => swing.track(armSamples(testPose({ side, depth }), 4 / 3), time);
    move(0, 0);
    assert.equal(move(110, 0).phase, 'ready');
    move(150, 0.065);
    move(195, 0.14);
    const apex = move(235, 0.215);
    assert.equal(apex.phase, 'swing');
    const shot = move(280, 0.15);
    assert.equal(shot.released, true);
    assert.equal(shot.side, side);
    assert.equal(shot.stroke.hook, 0);
    assert.ok(shot.stroke.power > 0.6);
  }
});

test('a continuous backswing is preparation, followed by one early forward release', () => {
  const swing = new CameraSwing();
  const move = (time, y, depth) => swing.track(armSamples(testPose({ y, depth }), 4 / 3), time);
  assert.equal(move(0, 0.74, 0).phase, 'arming');
  assert.equal(move(43, 0.78, -0.09).phase, 'back');
  assert.equal(move(92, 0.67, -0.13).phase, 'back');
  assert.equal(move(145, 0.66, 0).released, false);
  move(181, 0.65, 0.07);
  const release = move(222, 0.60, 0.17);
  assert.equal(release.released, true);
  assert.ok(release.stroke.power > 0.75);
  assert.equal(move(256, 0.54, 0.21).released, undefined);
});

test('a depth spike while the wrist is near the elbow cannot prepare a throw', () => {
  const swing = new CameraSwing();
  const pose = testPose({ y: 0.54 });
  pose[14].y = 0.53;
  const world = pose.map(point => ({ ...point }));
  const move = (time, z) => {
    pose[16].z = z;
    const arms = armSamples(pose, 4 / 3, world);
    assert.equal(arms[1].depth, 0);
    return swing.track(arms, time);
  };
  for (const [time, z] of [[0, 0], [44, -0.65], [86, -0.75], [125, 0]]) {
    assert.equal(move(time, z).phase, 'lower');
  }
});

test('a longer swing behind the torso waits for the arm to swing back down', () => {
  const swing = new CameraSwing();
  const move = (time, y, depth, x = 0.35) =>
    swing.track(armSamples(testPose({ y, depth, x }), 4 / 3), time);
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
  assert.equal(move(615, 0.61, 0.163).released, true);
});

test('raising both arms together is ignored even when the hands move quickly', () => {
  const swing = new CameraSwing();
  const move = (time, y, depth) => {
    const pose = testPose({ y, depth });
    const left = testPose({ side: 0, y, depth });
    pose[13] = left[13];
    pose[15] = left[15];
    return swing.track(armSamples(pose, 4 / 3), time);
  };
  move(0, 0.74, 0);
  assert.equal(move(38, 0.74, 0).phase, 'ready');
  move(79, 0.709, 0.03);
  assert.equal(move(119, 0.68, 0.07).phase, 'lower');
  assert.equal(move(160, 0.629, 0.139).phase, 'lower');
  assert.equal(move(195, 0.55, 0.20).released, undefined);
  assert.equal(move(350, 0.74, 0).phase, 'arming');
  assert.equal(move(397, 0.74, 0).phase, 'ready');
});

test('camera hooks follow late arm curvature while a straight diagonal still aims diagonally', async () => {
  await physicsReady;
  const throwWith = (side, lateral) => {
    const swing = new CameraSwing();
    const move = (time, y, depth, x) =>
      swing.track(armSamples(testPose({ side, y, depth, x }), 4 / 3), time);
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
  const straight = throwWith(1, [0.35, 0.35, 0.35]);
  const diagonal = throwWith(1, [0.342, 0.332, 0.318]);
  assert.ok(diagonal.aim > 0.11);
  assert.equal(diagonal.hook, 0);
  assert.ok(straight.loft < 0.36);
  for (const side of [0, 1]) {
    const hook = throwWith(side, [0.35, 0.35, 0.272]);
    const direction = side ? 1 : -1;
    assert.ok(direction * hook.hook > 0.45);
    assert.ok(Math.abs(hook.aim) < 0.09);
    const intent = { ...hook, x: 0 };
    const shots = [simulateDelivery(FULL_RACK, { ...intent, hook: 0 }), simulateDelivery(FULL_RACK, intent)];
    const ballX = shots.map(shot => shot.frames.find(frame => frame.ball?.[2] < -17).ball[0]);
    assert.ok(direction * (ballX[1] - ballX[0]) > 0.12);
  }
});
