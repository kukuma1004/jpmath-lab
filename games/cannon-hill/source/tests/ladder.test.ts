import { describe, expect, it } from 'vitest';
import { BASE_RANGE, MAX_POWER, WIND_RANGE, scoreShot, slopeForDegrees, type TargetAim } from '../src/game/target/course';
import { LADDER_RANK_FACTOR, LADDER_STAGES, LEGACY_LADDER_STAGES, summarizeLadder } from '../src/game/target/ladder';

function attempts(index: number): TargetAim[] {
  const stage = LADDER_STAGES[index]!;
  return Array.from({length: 20}, (_, i) => slopeForDegrees(34 + i * 2)).map(slope => {
    const t = slope / 100;
    const fit = stage.distance ** 2 * (1 + t * t) /
      (2 * (BASE_RANGE + WIND_RANGE * stage.wind) * (stage.distance * t - stage.height));
    return {slope, power: Math.min(MAX_POWER, Math.round(MAX_POWER * Math.sqrt(fit)))};
  });
}

describe('포격 승급전', () => {
  it('고정 코스의 모든 단계가 통과 가능하고 다음 단계는 허용 오차가 더 작다', () => {
    expect(LADDER_STAGES).toHaveLength(50);
    const shots = LADDER_STAGES.map((stage, index) => {
      expect(stage.moving).toBeUndefined();
      if (index) expect(stage.passPoints).toBeGreaterThan(LADDER_STAGES[index - 1]!.passPoints);
      const valid = attempts(index).find(aim => scoreShot(stage, aim).points >= stage.passPoints);
      expect(valid, stage.name).toBeDefined();
      return valid!;
    });
    const result = summarizeLadder(shots);
    expect(result?.cleared).toBe(LADDER_STAGES.length);
    expect(result?.rank).toBe(LADDER_STAGES.length * LADDER_RANK_FACTOR + result!.score);
    const oldRun = shots.slice(0,LEGACY_LADDER_STAGES.length);
    expect(summarizeLadder(oldRun)).toBeNull();
    expect(summarizeLadder(oldRun,true)?.cleared).toBe(12);
  });

  it('위아래 차폐물을 피해 좁은 틈을 지나야 마지막 단계 점수를 얻는다', () => {
    const stage = LADDER_STAGES.at(-1)!;
    const aims = attempts(LADDER_STAGES.length-1);
    const hits = aims.map(aim=>scoreShot(stage,aim));
    expect(hits.some(shot=>shot.points >= stage.passPoints)).toBe(true);
    expect(hits.find(shot=>shot.stop === 'ceiling')?.points).toBe(0);
    expect(hits.find(shot=>shot.stop === 'wall')?.points).toBe(0);
    // The endpoints can be below the ceiling when the arc touches it in the middle.
    const aim = {slope:100,power:1000};
    const graze = scoreShot({distance:1750,height:0,wind:0,ceiling:{distance:1050,height:540}},aim);
    expect(graze.stop).toBe('ceiling');
    expect(graze.impactX).toBeCloseTo(1080);
  });

  it('실패 직후 종료되고 같은 단계는 누적 정확도로 비교한다', () => {
    const miss = {slope:0, power:0};
    const first = attempts(0)[5]!;
    const weaker = {...first, power:first.power - 15};
    expect(summarizeLadder([first])).toBeNull();
    expect(summarizeLadder([miss, first])).toBeNull();
    expect(summarizeLadder([{...first, phase:0}, miss])).toBeNull();
    const betterRun = summarizeLadder([first, miss])!;
    const weakerRun = summarizeLadder([weaker, miss])!;
    expect(betterRun.cleared).toBe(1);
    expect(weakerRun.cleared).toBe(1);
    expect(betterRun.rank).toBeGreaterThan(weakerRun.rank);
  });
});
