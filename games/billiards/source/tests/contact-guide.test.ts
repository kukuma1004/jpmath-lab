import { describe, expect, it } from 'vitest';
import { firstContactGuide } from '../src/render/ContactGuide';
import { FIXED_DT, TABLE } from '../src/physics/config';
import { POOL_TABLE } from '../src/physics/pool';
import { PhysicsEngine } from '../src/physics/PhysicsEngine';
import { makeBall } from '../src/physics/presets';
import type { ShotInput } from '../src/physics/types';

const shot = (power = .4, angle = 0, tip = { x: 0, y: 0 }): ShotInput => ({ ballId: 'white', angle, power, tip });
const forecast = (engine: PhysicsEngine, input = shot()) =>
  firstContactGuide(engine.table, engine.balls, engine.balls[0], input, engine.config);

describe('first contact guide', () => {
  it('matches the initial collision of a cut shot and stops the second line at an obstruction', () => {
    const cue = makeBall('white', 'white', -.6, 0);
    const object = makeBall('ball-8', 'pool', 0, .03);
    const blocker = makeBall('ball-3', 'pool', .12, .10);
    const engine = new PhysicsEngine([cue, object, blocker], POOL_TABLE);
    const original = engine.snapshot();
    const guide = forecast(engine);
    expect(engine.snapshot()).toEqual(original);
    expect(guide.ballId).toBe(object.id);
    expect(guide.objectPath).toHaveLength(2);
    const next = guide.objectPath[1];
    expect(Math.hypot(next.x - blocker.position.x, next.z - blocker.position.z)).toBeCloseTo(2 * POOL_TABLE.ballRadius, 5);
    engine.strike(shot());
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
    const guide = forecast(new PhysicsEngine([cue, unavailable], TABLE));
    expect(guide.ballId).toBeNull();
    expect(guide.end.x).toBeCloseTo(TABLE.width / 2 - TABLE.ballRadius, 5);
    expect(guide.objectPath).toEqual([]);
  });

  it('leaves the side pocket opening unobstructed by an imaginary straight rail', () => {
    const cue = makeBall('white', 'white', 0, 0);
    const guide = forecast(new PhysicsEngine([cue], POOL_TABLE), shot(.4, -Math.PI / 2));
    expect(guide.ballId).toBeNull();
    expect(guide.end.z).toBeLessThan(-POOL_TABLE.height / 2 + POOL_TABLE.ballRadius);
    expect(guide.objectPath).toEqual([]);
  });

  it.each([0, -.6, .6])('matches the actual cut-shot departure with side tip %s', side => {
    const cue = makeBall('white', 'white', -.5, 0);
    const target = makeBall('ball-8', 'pool', .2, .027);
    const engine = new PhysicsEngine([cue, target], POOL_TABLE);
    const input = shot(.32, 0, { x: side, y: -.25 });
    const guide = forecast(engine, input);
    expect(guide.ballId).toBe(target.id);
    expect(guide.objectPath).toHaveLength(2);
    engine.strike(input);
    for (let step = 0; step < 240 && !engine.events.some(event => event.type === 'ball-ball'); step++) engine.step(FIXED_DT);
    const v = engine.balls[1].velocity;
    const [start, end] = guide.objectPath;
    const predicted = Math.atan2(end.z - start.z, end.x - start.x);
    const geometric = Math.atan2(target.position.z - guide.end.z, target.position.x - guide.end.x);
    expect(Math.abs(predicted - Math.atan2(v.z, v.x))).toBeLessThan(.001);
    if (side === 0) expect(Math.abs(predicted - geometric)).toBeGreaterThan(.02);
  });

  it('shows a soft shot stopping before contact at the same point as the live engine', () => {
    const cue = makeBall('white', 'white', -.5, 0);
    const target = makeBall('ball-8', 'pool', 0, 0);
    const engine = new PhysicsEngine([cue, target], POOL_TABLE);
    const input = shot(.025);
    const guide = forecast(engine, input);
    expect(guide.ballId).toBeNull();
    expect(guide.objectPath).toEqual([]);
    engine.strike(input);
    while (!engine.settled) engine.step(FIXED_DT);
    expect(guide.end.x).toBeCloseTo(engine.balls[0].position.x, 5);
    expect(guide.end.x - cue.position.x).toBeCloseTo(.13, 2);
  });
});
