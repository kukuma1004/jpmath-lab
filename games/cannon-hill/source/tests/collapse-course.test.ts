import { describe, expect, it } from 'vitest';
import { Battle } from '../src/game/combat/battle';
import { COLLAPSE_SHOTS, MINE_JOINTS, MINE_ID, collapseRecord, compareCollapse, mineConfig } from '../src/game/collapse/course';
import { CELL } from '../src/game/config/constants';
import { MAPS } from '../src/game/data/maps';
import { Mat } from '../src/game/terrain/terrain';

function fire(b: Battle, angle: number, power: number): void {
  for (let i = 0; i < 100 && !b.isPlayerPhase(); i++) b.step();
  expect(b.isPlayerPhase()).toBe(true);
  const turn = b.turnNo;
  b.setAngle(angle);
  b.fireNow(power);
  for (let i = 0; i < 900 && b.winner === null && b.turnNo === turn; i++) b.step();
}

describe('매달린 광산 붕괴 도전', () => {
  it('가운데 연결부를 맞히면 두 작업대가 함께 떨어진다', () => {
    const b = new Battle(mineConfig);
    expect(MAPS.some(map => map.id === MINE_ID)).toBe(false);
    expect(collapseRecord(b.fighters, b.terrain)).toEqual({ falls: 0, shots: 0, support: 0 });
    fire(b, 33, 87);
    expect(b.fighters.slice(1).map(f => f.deathCause)).toEqual(['fall', 'fall']);
    expect(b.winner).toBe(0);
    expect(collapseRecord(b.fighters, b.terrain)).toEqual({ falls: 2, shots: 1, support: 0 });
  });

  it('가까운 지지대부터 두 발로 무너뜨릴 수 있다', () => {
    const b = new Battle(mineConfig);
    fire(b, 31, 59);
    expect(b.fighters.slice(1).map(f => f.alive)).toEqual([false, true]);
    expect(b.current).toBe(0);
    expect(b.wind).toBe(0);
    fire(b, 11, 100);
    expect(b.winner).toBe(0);
    expect(collapseRecord(b.fighters, b.terrain)).toEqual({ falls: 2, shots: 2, support: 0 });
  });

  it('빗나가도 포수만 조작하고 네 번째 발이 끝나면 기록을 마친다', () => {
    const b = new Battle(mineConfig);
    for (let i = 0; i < COLLAPSE_SHOTS; i++) {
      expect(b.winner).toBeNull();
      fire(b, 178, 75);
      expect(b.current).toBe(0);
    }
    expect(b.winner).toBe(1);
    expect(collapseRecord(b.fighters, b.terrain)).toEqual({ falls: 0, shots: 4, support: 0 });
    expect(b.fighters.slice(1).every(f => f.stats.shots === 0 && f.hp === f.maxHp)).toBe(true);
  });

  it('낙사 수와 사용 탄 수, 남은 지지부 파괴율 순으로 기록을 비교한다', () => {
    const b = new Battle(mineConfig);
    const joint = MINE_JOINTS[1];
    for (let y = joint.y0 / CELL; y < joint.y1 / CELL; y++)
      b.terrain.set(joint.x0 / CELL, y, Mat.Empty);
    expect(collapseRecord(b.fighters, b.terrain).support).toBeGreaterThan(0);
    expect(compareCollapse({ falls: 2, shots: 4, support: 0 }, { falls: 1, shots: 1, support: 9000 })).toBeLessThan(0);
    expect(compareCollapse({ falls: 1, shots: 2, support: 0 }, { falls: 1, shots: 4, support: 9000 })).toBeLessThan(0);
    expect(compareCollapse({ falls: 1, shots: 4, support: 600 }, { falls: 1, shots: 4, support: 599 })).toBeLessThan(0);
  });
});
