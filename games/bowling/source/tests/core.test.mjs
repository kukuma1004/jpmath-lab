import test from 'node:test';
import assert from 'node:assert/strict';
import { countPins, createMatch, currentSeat, FULL_RACK, recordDelivery, scorecard, totalScore } from '../src/rules.js';
import { aimGuide, physicsReady, RACK, sanitizeIntent, simulateDelivery } from '../src/physics.js';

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
