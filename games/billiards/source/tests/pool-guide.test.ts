import { describe, expect, it } from 'vitest';
import { getPocketLabel, getPoolGuide, poolBallStyle } from '../src/game/PoolGuide';
import { createPoolRack } from '../src/physics/pool';
import type { BallState, ShotResult } from '../src/physics/types';
import { EightBallRules } from '../src/rules/EightBallRules';
import { MatchController } from '../src/rules/MatchController';
import type { BallGroup, MatchConfig } from '../src/rules/types';

function pool(config: Partial<MatchConfig> = {}) {
  const match = new MatchController({ discipline: 'eight-ball', profile: 'casual', callShots: false, ...config });
  match.state.breakShot = false;
  match.state.ballInHand = false;
  match.state.headStringRestriction = false;
  return { match, balls: createPoolRack() };
}

function assign(match: MatchController, group: BallGroup): void {
  match.state.openTable = false;
  match.state.players[match.state.currentPlayer].group = group;
  match.state.players[match.state.currentPlayer === 0 ? 1 : 0].group = group === 'solid' ? 'stripe' : 'solid';
}

function clear(balls: BallState[], group: BallGroup): void {
  for (const ball of balls) {
    const number = ball.number ?? 0;
    if (group === 'solid' ? number >= 1 && number <= 7 : number >= 9 && number <= 15) ball.pocketed = true;
  }
}

describe('beginner pool guidance', () => {
  it('guides the break without requiring a call, even for WPA', () => {
    const { match, balls } = pool({ profile: 'wpa', callShots: true });
    match.state.breakShot = true;
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide).toMatchObject({ stage: 'break', group: null, remaining: 15, requiresCall: false });
    expect(guide.targetIds).toContain('ball-8');
    expect(guide.targetIds).not.toContain('white');
    expect(guide.autoCalledBall).toBeUndefined();
    expect(guide.detail).toContain('흰 공');
  });

  it('exposes both ordinary groups on an open table, never the black8', () => {
    const { match, balls } = pool();
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide).toMatchObject({ stage: 'open', group: null, remaining: 14, requiresCall: false });
    expect(guide.targetIds).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].map(number => `ball-${number}`));
    expect(guide.detail).toContain('단색');
    expect(guide.detail).toContain('띠무늬');
    expect(guide.detail).toContain('숫자는 치는 순서가 아니');
  });

  it.each(['solid', 'stripe'] as const)('guides only live %s balls belonging to the current player', group => {
    const { match, balls } = pool();
    match.state.currentPlayer = 1;
    assign(match, group);
    const first = group === 'solid' ? 1 : 9;
    balls.find(ball => ball.number === first)!.pocketed = true;
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide).toMatchObject({ stage: 'group', group, remaining: 6, requiresCall: false });
    expect(guide.targetIds).toEqual(Array.from({ length: 6 }, (_, index) => `ball-${first + 1 + index}`));
    expect(guide.autoCalledBall).toBeUndefined();
  });

  it.each(['solid', 'stripe'] as const)('automatically selects the black8 only after the %s group is empty', group => {
    const { match, balls } = pool();
    assign(match, group);
    clear(balls, group);
    expect(getPoolGuide(match.config, match.state, balls)).toMatchObject({
      stage: 'eight', targetIds: ['ball-8'], group, remaining: 0, requiresCall: true, autoCalledBall: 'ball-8',
    });
  });

  it.each([
    { profile: 'wpa', callShots: false, requiresCall: true },
    { profile: 'wpa', callShots: true, requiresCall: true },
    { profile: 'casual', callShots: true, requiresCall: true },
    { profile: 'casual', callShots: false, requiresCall: false },
  ] as const)('matches regular-shot call requirements for $profile, callShots=$callShots', config => {
    const { match, balls } = pool(config);
    expect(getPoolGuide(match.config, match.state, balls).requiresCall).toBe(config.requiresCall);
    assign(match, 'solid');
    expect(getPoolGuide(match.config, match.state, balls).requiresCall).toBe(config.requiresCall);
  });

  it('never requires declarations in practice, including a black8 drill', () => {
    const { match, balls } = pool({ mode: 'practice', profile: 'wpa', callShots: true });
    expect(getPoolGuide(match.config, match.state, balls).requiresCall).toBe(false);
    assign(match, 'solid');
    expect(getPoolGuide(match.config, match.state, balls).requiresCall).toBe(false);
    clear(balls, 'solid');
    expect(getPoolGuide(match.config, match.state, balls)).toMatchObject({ stage: 'eight', requiresCall: false, targetIds: ['ball-8'] });
  });

  it('excludes pocketed targets and resolves ball numbers from IDs as the rules do', () => {
    const { match, balls } = pool();
    balls.find(ball => ball.number === 1)!.pocketed = true;
    delete balls.find(ball => ball.number === 9)!.number;
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide.remaining).toBe(13);
    expect(guide.targetIds).not.toContain('ball-1');
    expect(guide.targetIds).toContain('ball-9');
  });

  it.each(['solid', 'stripe'] as const)('guides a legal temporary %s claim when that group emptied before assignment', group => {
    const { match, balls } = pool();
    clear(balls, group);
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide).toMatchObject({ stage: 'eight', group, targetIds: ['ball-8'], autoCalledBall: 'ball-8', requiresCall: true });
    const result: ShotResult = {
      input: { ballId: 'white', angle: 0, power: .5, tip: { x: 0, y: 0 }, calledBall: guide.autoCalledBall, calledPocket: 'tm' },
      before: { balls, time: 0 }, after: { balls: structuredClone(balls), time: 3 },
      events: [
        { type: 'ball-ball', ballA: 'white', ballB: 'ball-8', time: 1, sequence: 0, speed: 1 },
        { type: 'pocket', ballId: 'ball-8', pocketId: 'tm', time: 2, sequence: 1, speed: 1 },
      ],
    };
    expect(new EightBallRules().evaluate(result, { config: match.config, state: match.state, cueBall: 'white' }))
      .toMatchObject({ winner: 0, assignedGroup: group, foul: null });
  });

  it('does not offer a black8 that has already been pocketed', () => {
    const { match, balls } = pool();
    assign(match, 'solid');
    clear(balls, 'solid');
    balls.find(ball => ball.number === 8)!.pocketed = true;
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide.targetIds).toEqual([]);
    expect(guide.autoCalledBall).toBeUndefined();
  });

  it.each([0, 1, 'draw'] as const)('prioritizes recorded winner %s over a stale break flag', winner => {
    const { match, balls } = pool();
    match.state.breakShot = true;
    match.state.winner = winner;
    const guide = getPoolGuide(match.config, match.state, balls);
    expect(guide).toMatchObject({ stage: 'finished', targetIds: [], remaining: 0, requiresCall: false });
    expect(guide.title).toContain(winner === 'draw' ? '무승부' : match.state.players[winner].name);
  });

  it('handles finished status without a winner and never mutates inputs', () => {
    const { match, balls } = pool();
    const before = structuredClone({ config: match.config, state: match.state, balls });
    getPoolGuide(match.config, match.state, balls);
    expect({ config: match.config, state: match.state, balls }).toEqual(before);
    match.state.status = 'finished';
    expect(getPoolGuide(match.config, match.state, balls).stage).toBe('finished');
  });
});

describe('pool visual labels', () => {
  it('uses stable distinct A–F hole labels with no direction-dependent names', () => {
    expect(['tl', 'tm', 'tr', 'bl', 'bm', 'br'].map(getPocketLabel)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(getPocketLabel('unknown')).toBe('?');
  });

  it('pairs solid and stripe colours and preserves the distinct black8', () => {
    expect(poolBallStyle(1)).toEqual({ color: '#f0b52d', pattern: 'solid' });
    expect(poolBallStyle(9)).toEqual({ color: '#f0b52d', pattern: 'stripe' });
    expect(poolBallStyle(8)).toEqual({ color: '#101417', pattern: 'solid' });
    expect(poolBallStyle(15)).toEqual({ color: '#792e39', pattern: 'stripe' });
    expect(poolBallStyle(0)).toEqual({ color: '#f7f0dc', pattern: 'solid' });
  });
});
