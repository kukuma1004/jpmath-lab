import test from 'node:test';
import assert from 'node:assert/strict';
import { countPins, createMatch, currentSeat, FULL_RACK, recordDelivery, scorecard, totalScore } from '../src/rules.js';
import { aimGuide, BALL_RADIUS, physicsReady, RACK, sanitizeIntent, simulateDelivery } from '../src/physics.js';
import { CameraSwing, handSample } from '../src/camera-swing.js';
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

test('camera motion waits for a low hand, sends one swing, and resets after tracking loss', () => {
  const track = new CameraSwing();
  const move = (x, y, time) => track.track({ x, y, time, size: 0.13 }, time);
  assert.equal(move(0.5, 0.70, 0).phase, 'arming');
  assert.equal(move(0.5, 0.70, 80).phase, 'arming');
  assert.equal(move(0.5, 0.70, 140).phase, 'ready');
  assert.equal(move(0.5, 0.65, 185).released, false);
  assert.equal(move(0.5, 0.60, 230).released, false);
  assert.equal(move(0.51, 0.565, 275).released, false);
  const shot = move(0.55, 0.51, 320);
  assert.equal(shot.released, true);
  assert.equal(Math.abs(shot.stroke.hook), 0);
  assert.equal(move(0.56, 0.48, 365).released, undefined);
  assert.equal(move(0.5, 0.70, 600).phase, 'arming');
  assert.equal(move(0.5, 0.70, 740).phase, 'ready');
  assert.equal(track.track(null, 770).phase, 'lost');
  assert.equal(track.track(null, 950).phase, 'seek');
  assert.equal(move(0.5, 0.52, 970).released, undefined);
});

test('short swings release from their highest point and survive one missing camera frame', () => {
  const track = new CameraSwing();
  const move = (time, y, x = 0.5) => track.track({ x, y, time, size: 0.13 }, time);
  move(0, 0.70);
  move(80, 0.70);
  assert.equal(move(140, 0.70).phase, 'ready');
  move(175, 0.652);
  const apex = move(210, 0.577, 0.521);
  assert.equal(apex.released, false);
  const missing = track.track(null, 243);
  assert.equal(missing.phase, 'lost');
  assert.equal(missing.progress, apex.progress);
  assert.equal(missing.released, undefined);
  const shot = move(278, 0.61, 0.52);
  assert.equal(shot.released, true);
  assert.deepEqual(shot.stroke, apex.stroke);
  assert.equal(move(310, 0.58).phase, 'return');
  assert.equal(move(450, 0.66).phase, 'arming');
});

test('a delayed frame does not count toward hand occlusion before the camera misses a hand', () => {
  const track = new CameraSwing();
  const move = (time, y) => track.track({ x: 0.5, y, time, size: 0.13 }, time);
  move(0, 0.70);
  move(75, 0.70);
  move(140, 0.70);
  move(175, 0.652);
  const apex = move(220, 0.577);
  assert.equal(track.track(null, 405).phase, 'lost');
  const shot = move(452, 0.61);
  assert.equal(shot.released, true);
  assert.deepEqual(shot.stroke, apex.stroke);
});

test('an advancing swing tolerates slow capture while a stalled partial swing resets', () => {
  for (const completes of [true, false]) {
    const track = new CameraSwing();
    const move = (time, y) => track.track({ x: 0.5, y, time, size: 0.13 }, time);
    move(0, 0.72);
    move(80, 0.72);
    move(155, 0.72);
    move(280, 0.68);
    move(450, 0.66);
    const partial = move(620, 0.645);
    assert.equal(partial.released, false);
    if (completes) {
      move(790, 0.62);
      const apex = move(980, 0.601);
      const shot = move(1120, 0.601);
      assert.equal(shot.released, true);
      assert.deepEqual(shot.stroke, apex.stroke);
    } else {
      move(800, 0.645);
      const stalled = move(980, 0.645);
      assert.equal(stalled.released, undefined);
      assert.equal(stalled.phase, 'seek');
    }
  }
});

test('camera release separates a short swing from palm rotation in either hand', async () => {
  await physicsReady;
  const throwWith = (handedness, turn, followThrough = turn) => {
    const swing = new CameraSwing();
    const move = (time, y, angle, scale = 1) => {
      const points = Array.from({ length: 21 }, () => ({ x: 0.5, y, z: 0 }));
      const orientation = handedness === 'Left' ? -1 : 1;
      points[9].z = -0.10 * scale;
      points[5] = {
        x: 0.5 - orientation * Math.cos(angle) * 0.035 * scale,
        y: y + orientation * Math.sin(angle) * 0.045 * scale,
        z: -0.08 * scale,
      };
      points[17] = { x: 1 - points[5].x, y: 2 * y - points[5].y, z: points[5].z };
      const hand = handSample(points, 4 / 3, time, undefined, handedness);
      return swing.track(hand, time);
    };
    move(0, 0.65, 0);
    assert.equal(move(150, 0.65, 0).phase, 'ready');
    assert.equal(move(190, 0.65, 0.85).released, undefined);
    assert.equal(move(225, 0.625, 0, 1.08).released, false);
    move(270, 0.603, turn, 1.2);
    const peak = move(310, 0.574, turn, 1.28);
    assert.equal(peak.released, false);
    const shot = move(355, 0.603, followThrough, 1.2);
    assert.equal(shot.released, true);
    assert.deepEqual(shot.stroke, peak.stroke);
    assert.equal(move(410, 0.57, -turn).released, undefined);
    return shot.stroke;
  };
  const straight = throwWith('Right', 0.10, -0.95);
  assert.equal(Math.abs(straight.hook), 0);
  assert.ok(straight.loft < 0.36);
  for (const [hand, side] of [['Right', -1], ['Left', 1]]) {
    const hook = throwWith(hand, side * 0.90);
    assert.equal(hook.aim, straight.aim);
    assert.equal(hook.power, straight.power);
    assert.ok(side * hook.hook > 0.55);
    const intent = { ...hook, x: 0 };
    const shots = [simulateDelivery(FULL_RACK, { ...intent, hook: 0 }), simulateDelivery(FULL_RACK, intent)];
    const ballX = shots.map(shot => shot.frames.find(frame => frame.ball?.[2] < -17).ball[0]);
    assert.ok(side * (ballX[1] - ballX[0]) > 0.12);
  }
});
