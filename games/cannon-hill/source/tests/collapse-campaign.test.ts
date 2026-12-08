import { afterEach, describe, expect, it, vi } from 'vitest';
import { Battle } from '../src/game/combat/battle';
import { campaignShots, loadCampaign, recordClear } from '../src/game/collapse/progress';
import { collapseRank, MINE_STAGE_COUNT } from '../src/game/collapse/rank';
import { campaignBattle, mineStage, MINE_STAGES } from '../src/game/collapse/stages';

afterEach(() => vi.unstubAllGlobals());

describe('붕괴 캠페인', () => {
  it('각 단계는 작업대 위에서 시작하고 설정된 발 수와 바람으로 진행한다', () => {
    expect(MINE_STAGES.map(stage => stage.number)).toEqual(Array.from({length:100}, (_, index) => index + 1));
    for (const stage of MINE_STAGES) {
      const battle = new Battle(campaignBattle(stage.number));
      expect(battle.wind).toBe(stage.wind);
      expect(battle.fighters).toHaveLength(stage.spawns.length);
      for (const fighter of battle.fighters) {
        expect(battle.terrain.solidAt(fighter.x,fighter.y)).toBe(true);
        expect(battle.terrain.solidAt(fighter.x,fighter.y - 32)).toBe(false);
      }
    }
  });

  it('다음 단계만 열고 재도전으로 줄인 탄을 누적에 반영한다', () => {
    const stored = new Map<string,string>();
    vi.stubGlobal('localStorage', {
      getItem:(key:string) => stored.get(key) ?? null,
      setItem:(key:string,value:string) => stored.set(key,value),
    });
    stored.set('jpml.warureu.collapse.mine-v1',JSON.stringify({falls:2,shots:3,support:0}));
    const progress=loadCampaign();
    expect(progress).toEqual([3]);
    expect(recordClear(progress,3,1)).toBe(false);
    expect(recordClear(progress,2,2)).toBe(true);
    expect(recordClear(progress,1,4)).toBe(false);
    expect(recordClear(progress,1,1)).toBe(true);
    expect(loadCampaign()).toEqual([1,2]);
    expect(campaignShots(progress)).toBe(3);
  });

  it('새 협곡의 입구부터 구조가 달라지고 기존 광산 기록은 별도로 이어진다', () => {
    expect(new Set(MINE_STAGES.slice(0,10).map(stage=>stage.background)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(MINE_STAGES.map(stage=>stage.name)).size).toBe(8);
    expect(mineStage(2).joints.every(joint=>joint.x1-joint.x0>joint.y1-joint.y0)).toBe(true);
    expect(mineStage(3).joints.map(joint=>joint.label)).toEqual(['왼쪽 교각','오른쪽 교각']);
    expect(mineStage(3,true).joints.map(joint=>joint.label)).not.toEqual(['왼쪽 교각','오른쪽 교각']);

    vi.stubGlobal('localStorage',{getItem:(name:string)=>name.endsWith('campaign-v1') ? '[2,3,2,1,2]' : null});
    expect(loadCampaign(true)).toEqual([2,3,2,1,2]);
    expect(loadCampaign()).toEqual([2]);
  });

  it('같은 단계는 탄이 적은 순이고 한 단계라도 더 통과한 기록이 항상 높다', () => {
    expect(collapseRank(20,21)).toBeGreaterThan(collapseRank(20,24));
    expect(collapseRank(MINE_STAGE_COUNT,500)).toBeGreaterThan(collapseRank(MINE_STAGE_COUNT - 1,99));
  });
});
