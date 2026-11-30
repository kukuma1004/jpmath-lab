import { describe, expect, it } from 'vitest';
import { Battle, defaultConfig } from '../src/game/combat/battle';

const config = defaultConfig({ mapId: 'windgate', seed: 13 });

describe('쌍기둥 바람길', () => {
  it('낮은 포격은 바위에 막히고 고각 포격은 순풍과 맞바람에서 넘어간다', () => {
    const b = new Battle({ ...config, chars: Array(4).fill('general'), controllers: Array(4).fill('human') });
    const right = b.fighters[0]!;
    const left = b.fighters[1]!;
    expect(right.x).toBeGreaterThan(left.x);
    expect(b.terrain.topSurface(1091)).toBeLessThan(365);
    expect(b.terrain.topSurface(1309)).toEqual(b.terrain.topSurface(1091));
    expect(b.terrain.topSurface(1200)).toBeGreaterThan(850);

    b.wind = -9;
    const low = b.dryShot(right.idx, 0, 145, 100);
    expect(low.damage[left.idx]).toBe(0);
    expect(low.impacts[0]!.x).toBeGreaterThan(1200);
    const withWind = b.dryShot(right.idx, 0, 106, 78.2);
    expect(withWind.damage[left.idx]).toBeGreaterThanOrEqual(100);

    b.wind = 9;
    expect(b.dryShot(right.idx, 0, 106, 78.2).damage[left.idx]).toBe(0);
    const againstWind = b.dryShot(right.idx, 0, 116, 85.5);
    expect(againstWind.damage[left.idx]).toBeGreaterThanOrEqual(100);
  });

  it('두 차례가 같은 바람을 받고 다음 두 차례에는 방향이 반대가 된다', () => {
    const b = new Battle(config);
    const winds: number[] = [];
    for (let steps = 0; steps < 1200 && winds.length < 6; steps++) {
      b.step();
      if (b.isPlayerPhase()) {
        winds.push(b.wind);
        b.skipTurn();
      }
    }
    expect(winds).toHaveLength(6);
    for (let i = 0; i < winds.length; i += 2) {
      const wind = winds[i]!;
      expect(winds[i+1]).toBe(wind);
      expect(Math.abs(wind)).toBeGreaterThanOrEqual(6);
      expect(Math.abs(wind)).toBeLessThanOrEqual(9);
      if (i > 0) expect(Math.sign(wind)).toBe(-Math.sign(winds[i-1]!));
    }
  });
});
