import { afterEach, describe, expect, it, vi } from 'vitest';
import { Battle } from '../src/game/combat/battle';
import { CanyonDraw, campaignShots, loadCampaign, recordClear, stageUnlocked } from '../src/game/collapse/progress';
import { CANYON_VARIANTS } from '../src/game/collapse/canyon';
import { collapseRank, MINE_STAGE_COUNT } from '../src/game/collapse/rank';
import { campaignBattle, mineStage, MINE_STAGES } from '../src/game/collapse/stages';
import { spotScore } from '../src/game/data/maps';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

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
    expect(stageUnlocked(progress,2)).toBe(true);
    expect(stageUnlocked(progress,3)).toBe(false);
    expect(recordClear(progress,3,1)).toBe(false);
    expect(recordClear(progress,2,2)).toBe(true);
    expect(recordClear(progress,1,4)).toBe(false);
    expect(recordClear(progress,1,1)).toBe(true);
    expect(loadCampaign()).toEqual([1,2]);
    expect(campaignShots(progress)).toBe(3);
  });

  it('같은 단계의 재도전은 직전 배치를 피하고 재접속해도 마지막 배치를 기억한다', () => {
    const stored = new Map<string,string>();
    vi.stubGlobal('localStorage', {
      getItem:(key:string) => stored.get(key) ?? null,
      setItem:(key:string,value:string) => stored.set(key,value),
    });
    vi.spyOn(Math,'random').mockReturnValue(0);
    const draw = new CanyonDraw();
    expect(draw.next(1)).toBe(1);
    expect(draw.next(2)).toBe(1);
    expect(draw.next(1)).toBe(2);
    expect(new CanyonDraw().next(2)).toBe(2);
  });

  it('한 단계에서도 여러 구조와 충돌 지형 및 안전한 출발점이 나온다', () => {
    const battles = Array.from({length:CANYON_VARIANTS}, (_,index) => new Battle(campaignBattle(3,'canyon',index+1)));
    const opening = battles[0]!;
    expect(new Set(battles.map(battle => battle.collapseCourse!.name)).size).toBeGreaterThan(1);
    expect(new Set(battles.map(battle => JSON.stringify(battle.fighters.map(fighter => [fighter.x,fighter.y])))).size).toBe(CANYON_VARIANTS);
    expect(battles[1]!.terrain.cells.some((cell,index) => cell !== opening.terrain.cells[index])).toBe(true);
    for (const battle of battles) {
      expect(battle.collapseCourse!.shots).toBe(opening.collapseCourse!.shots);
      expect(battle.fighters.every(fighter => spotScore(battle.terrain,fighter.x,fighter.y) >= 0)).toBe(true);
    }
    const repeat = new Battle(campaignBattle(3,'canyon',1));
    expect(repeat.terrain.cells.every((cell,index) => cell === opening.terrain.cells[index])).toBe(true);
    expect(campaignBattle(3,'classic',1)).toEqual(campaignBattle(3,'classic',2));
  });

  it('새 협곡의 입구부터 구조가 달라지고 기존 광산 기록은 별도로 이어진다', () => {
    expect(new Set(MINE_STAGES.slice(0,10).map(stage=>stage.background)).size).toBeGreaterThanOrEqual(4);
    expect(new Set(MINE_STAGES.map(stage=>stage.name)).size).toBe(8);
    expect(mineStage(2).joints.every(joint=>joint.x1-joint.x0>joint.y1-joint.y0)).toBe(true);
    expect(mineStage(3).joints.map(joint=>joint.label)).toEqual(['왼쪽 교각','오른쪽 교각']);
    expect(mineStage(3,'classic').joints.map(joint=>joint.label)).not.toEqual(['왼쪽 교각','오른쪽 교각']);

    vi.stubGlobal('localStorage',{getItem:(name:string)=>name.endsWith('campaign-v1') ? '[2,3,2,1,2]' : null});
    expect(loadCampaign('classic')).toEqual([2,3,2,1,2]);
    expect(loadCampaign()).toEqual([2]);
    expect(loadCampaign('expedition')).toEqual([]);
    expect(loadCampaign('atlas')).toEqual([]);
  });

  it('정규 코스 100개 전장의 실제 지형이 다르고 같은 단계는 항상 재현된다', () => {
    const course = Array.from({length:MINE_STAGE_COUNT}, (_,index) => mineStage(index+1,'expedition'));
    expect(new Set(course.map(stage => stage.name)).size).toBe(14);
    expect(new Set(course.map(({wood,core,rock}) => JSON.stringify([wood,core,rock]))).size).toBe(MINE_STAGE_COUNT);
    for (const stage of course) {
      const config = campaignBattle(stage.number,'expedition');
      expect(campaignBattle(stage.number,'expedition',7)).toEqual(config);
      const battle = new Battle(config);
      expect(battle.wind).toBe(stage.wind);
      expect(battle.fighters.every(fighter => spotScore(battle.terrain,fighter.x,fighter.y) >= 0)).toBe(true);
    }
  });

  it('시대 횡단은 100개 구조도가 겹치지 않고 현대와 미래 전장도 같은 조건으로 재현된다', () => {
    const course = Array.from({length:MINE_STAGE_COUNT}, (_,index) => mineStage(index+1,'atlas'));
    expect(new Set(course.map(stage=>stage.structure)).size).toBe(MINE_STAGE_COUNT);
    expect(new Set(course.map(({wood,core,rock})=>JSON.stringify([wood,core,rock]))).size).toBe(MINE_STAGE_COUNT);
    expect(new Set(course.filter(stage=>stage.surface).map(stage=>stage.background)).size).toBe(4);
    for (const stage of course) {
      const config = campaignBattle(stage.number,'atlas');
      const battle = new Battle(config);
      expect(campaignBattle(stage.number,'atlas',7)).toEqual(config);
      expect(battle.wind).toBe(stage.wind);
      expect(battle.fighters).toHaveLength(stage.spawns.length);
      expect(battle.fighters.every(fighter=>spotScore(battle.terrain,fighter.x,fighter.y)>=0)).toBe(true);
    }
  });

  it('같은 단계는 탄이 적은 순이고 한 단계라도 더 통과한 기록이 항상 높다', () => {
    expect(collapseRank(20,21)).toBeGreaterThan(collapseRank(20,24));
    expect(collapseRank(MINE_STAGE_COUNT,500)).toBeGreaterThan(collapseRank(MINE_STAGE_COUNT - 1,99));
  });
});
