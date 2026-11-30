import { describe, expect, it, vi } from 'vitest';
import { BallPresentation } from '../src/game/BallPresentation';
import { GameManager } from '../src/game/GameManager';
import { PhysicsEngine } from '../src/physics/PhysicsEngine';
import { FIXED_DT } from '../src/physics/config';
import { createLayout } from '../src/physics/presets';

const finish = (game: GameManager) => {
  for (let i = 0; game.busy && i < 30000; i++) game.update(FIXED_DT);
  expect(game.busy).toBe(false);
};

describe('fixed-step ball presentation', () => {
  it('interpolates position and shortest quaternion arc without modifying physics or allocating new views', () => {
    const engine = new PhysicsEngine(createLayout('collision'));
    const presentation = new BallPresentation(); presentation.reset(engine.balls);
    const views = presentation.states, ball = views[0], position = ball.position, orientation = ball.orientation;
    presentation.capture(engine.balls);
    const beforeX = engine.balls[0].position.x;
    engine.balls[0].position.x += .04;
    engine.balls[0].orientation = { x: 0, y: -Math.sin(Math.PI / 4), z: 0, w: -Math.cos(Math.PI / 4) };
    const authoritative = engine.snapshot();
    presentation.sample(engine.balls, .5);
    expect(ball.position.x).toBeCloseTo(beforeX + .02, 12);
    expect(ball.orientation.y).toBeCloseTo(Math.sin(Math.PI / 8), 12);
    expect(Math.hypot(...Object.values(ball.orientation))).toBeCloseTo(1, 12);
    expect(engine.snapshot()).toEqual(authoritative);
    expect(presentation.sample(engine.balls, .75)).toBe(views);
    expect(views[0]).toBe(ball); expect(views[0].position).toBe(position); expect(views[0].orientation).toBe(orientation);
  });

  it('uses the final fixed step of a frame and keeps pocket transitions discrete', () => {
    const engine = new PhysicsEngine(createLayout('collision'));
    const presentation = new BallPresentation(); presentation.reset(engine.balls);
    presentation.capture(engine.balls); engine.balls[0].position.x += .1;
    presentation.capture(engine.balls); engine.balls[0].position.x += .1;
    const current = engine.balls[0].position.x;
    expect(presentation.sample(engine.balls, .25)[0].position.x).toBeCloseTo(current - .075, 12);
    engine.balls[0].pocketed = true; engine.balls[0].pocketId = 'test';
    expect(presentation.sample(engine.balls, 0)[0]).toMatchObject({ position: engine.balls[0].position, pocketed: true, pocketId: 'test' });
  });

  it('smooths frames between 240 Hz steps and freezes the same rendered state on pause', () => {
    const game = new GameManager(); game.reset('collision'); game.shoot(); game.update(.48);
    expect(game.phase).toBe('moving');
    const views = game.renderBalls, before = structuredClone(views);
    const events = structuredClone(game.engine.events), authoritative = game.engine.snapshot();
    game.update(FIXED_DT / 2);
    expect(game.engine.snapshot()).toEqual(authoritative);
    expect(game.engine.events).toEqual(events);
    expect(game.renderBalls).toBe(views);
    expect(game.renderBalls[0].position.x).toBeGreaterThan(before[0].position.x);
    expect(game.renderBalls[0].position.x).toBeLessThanOrEqual(game.engine.balls[0].position.x);
    const pausedView = structuredClone(game.renderBalls); game.paused = true;
    game.update(1); expect(game.renderBalls).toEqual(pausedView); expect(game.engine.snapshot()).toEqual(authoritative);
  });

  it('captures one previous transform set for a frame with several physics substeps', () => {
    const game = new GameManager(); game.reset('collision'); game.power = .2; game.shoot(); game.update(.48);
    const capture = vi.spyOn(BallPresentation.prototype, 'capture');
    try {
      const beforeTime = game.engine.time;
      game.update(1 / 30);
      expect(game.engine.time - beforeTime).toBeGreaterThan(6 * FIXED_DT);
      expect(capture).toHaveBeenCalledTimes(1);
      expect(game.renderBalls[0].position.x).toBeLessThanOrEqual(game.engine.balls[0].position.x);
    } finally { capture.mockRestore(); }
  });

  it('snaps placement, reset, new match and replay boundaries to the exact authoritative state', () => {
    const game = new GameManager(); game.reset('collision');
    const view = game.renderBalls;
    expect(game.movePracticeBall('white', { x: -.8, z: -.3 })).toBe(true);
    expect(game.renderBalls).toBe(view); expect(game.renderBalls).toEqual(game.engine.balls);
    game.shoot(); game.update(.48); game.update(FIXED_DT / 2);
    game.reset('three'); expect(game.renderBalls).toEqual(game.engine.balls); expect(game.renderBalls).toHaveLength(3);
    game.newMatch({ mode: 'practice', discipline: 'eight-ball' });
    expect(game.renderBalls).toEqual(game.engine.balls); expect(game.renderBalls).toHaveLength(16);
    game.newMatch({ mode: 'practice', discipline: 'four-ball' }); game.reset('collision');
    game.power = .2; game.shoot(); finish(game);
    const savedEngine = game.engine, savedState = game.engine.snapshot();
    expect(game.renderBalls).toEqual(game.engine.balls);
    expect(game.replay()).toBe(true); expect(game.renderBalls).toEqual(game.engine.balls);
    finish(game); expect(game.engine).toBe(savedEngine); expect(game.engine.snapshot()).toEqual(savedState);
    expect(game.renderBalls).toEqual(savedState.balls);
  });

  it('leaves shot dynamics and ordered authoritative events identical when presentation is sampled', () => {
    const visible = new GameManager(), control = new GameManager();
    for (const game of [visible, control]) { game.reset('cushion'); game.power = .3; game.shoot(); }
    for (let i = 0; i < 10000 && (visible.busy || control.busy); i++) {
      const delta = i % 2 ? 1 / 144 : 1 / 60;
      visible.update(delta); visible.renderBalls; control.update(delta);
    }
    expect(visible.busy).toBe(false); expect(visible.engine.snapshot()).toEqual(control.engine.snapshot());
    expect(visible.engine.events).toEqual(control.engine.events); expect(visible.lastShot).toEqual(control.lastShot);
    expect(visible.match.state).toEqual(control.match.state);
  });
});
