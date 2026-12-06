import { describe, expect, it } from 'vitest';
import { firstContactGuide } from '../src/render/ContactGuide';
import { FIXED_DT, TABLE } from '../src/physics/config';
import { POOL_TABLE } from '../src/physics/pool';
import { PhysicsEngine } from '../src/physics/PhysicsEngine';
import { makeBall } from '../src/physics/presets';

describe('first contact guide', () => {
  it('matches the initial collision of a cut shot and stops the second line at an obstruction', () => {
    const cue = makeBall('white', 'white', -.6, 0);
    const object = makeBall('ball-8', 'pool', 0, .03);
    const normalX = Math.sqrt(1 - (.03 / (2 * POOL_TABLE.ballRadius)) ** 2);
    const blocker = makeBall('ball-3', 'pool', .14 * normalX, .03 + .14 * .03 / (2 * POOL_TABLE.ballRadius));
    const engine = new PhysicsEngine([cue, object, blocker], POOL_TABLE);
    const original = engine.snapshot();
    const guide = firstContactGuide(engine.table, engine.balls, engine.balls[0], 0);
    expect(engine.snapshot()).toEqual(original);
    expect(guide.ballId).toBe(object.id);
    expect(guide.objectPath).toHaveLength(2);
    const next = guide.objectPath[1];
    expect(Math.hypot(next.x - blocker.position.x, next.z - blocker.position.z)).toBeCloseTo(2 * POOL_TABLE.ballRadius, 5);
    engine.strike({ ballId: cue.id, angle: 0, power: .4, tip: { x: 0, y: 0 } });
    for (let step = 0; step < 240 && !engine.events.some(event => event.type === 'ball-ball'); step++) {
      engine.step(FIXED_DT);
    }
    const event = engine.events.find(event => event.type === 'ball-ball');
    expect(event?.ballB).toBe(guide.ballId);
    expect(event?.positionA?.x).toBeCloseTo(guide.end.x, 4);
    expect(event?.positionA?.z).toBeCloseTo(guide.end.z, 4);
  });

  it('stops a carom guide at the cushion and ignores a pocketed ball', () => {
    const cue = makeBall('white', 'white', 0, 0);
    const unavailable = { ...makeBall('sunk', 'pool', .2, 0), pocketed: true };
    const guide = firstContactGuide(TABLE, [cue, unavailable], cue, 0);
    expect(guide.ballId).toBeNull();
    expect(guide.end.x).toBeCloseTo(TABLE.width / 2 - TABLE.ballRadius, 5);
    expect(guide.objectPath).toEqual([]);
  });

  it('leaves the side pocket opening unobstructed by an imaginary straight rail', () => {
    const cue = makeBall('white', 'white', 0, 0);
    const guide = firstContactGuide(POOL_TABLE, [cue], cue, -Math.PI / 2);
    expect(guide.ballId).toBeNull();
    expect(guide.end.z).toBeLessThan(-POOL_TABLE.height / 2 + POOL_TABLE.ballRadius);
    expect(guide.objectPath).toEqual([]);
  });
});
