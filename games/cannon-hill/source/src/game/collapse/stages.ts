import { COLLAPSE_SHOTS, MINE_JOINTS, MINE_SPAWNS, mineConfig } from './course';
import { CHAPTER_SIZE, MINE_STAGE_COUNT, stageShotLimit } from './rank';
import { CANYON_CHAPTERS, canyonStage } from './canyon';
import { EXPEDITION_CHAPTERS, expeditionStage } from './expedition';
import type { CollapseEdition } from './rank';
import { atlasStage } from './atlas';
import { ATLAS_CHAPTERS } from './atlasPlans';
export { CHAPTER_SIZE, MINE_STAGE_COUNT } from './rank';
const CLASSIC_CHAPTERS = [
  ['매달린 광산', '공용 연결부와 개별 지지대', 'hanging-mine', '#efbe77'],
  ['채석장 승강로', '높이가 다른 독립 작업대', 'quarry', '#a9def2'],
  ['바람길 적재장', '순풍을 타고 협곡 너머까지', 'windrift', '#e6c290'],
  ['산성 낙교', '성벽 위로 쏘아 뒤쪽 지지대 절단', 'sanseong', '#f5ba93'],
  ['화산 하역장', '세 작업대와 강한 맞바람', 'baekdu', '#ff9e76'],
  ['도깨비 목책', '엇갈린 작업대와 양쪽 바람', 'forest', '#b4aefe'],
  ['구름 아래 조선소', '이중 지지대와 높은 포대', 'cloud', '#a4d9f9'],
  ['저승 쇠사슬', '낮은 작업대와 차폐 바위', 'underworld', '#e8a7f4'],
  ['솔바람 기중기', '장거리 세 작업대', 'meadow', '#c2e48f'],
  ['폭풍의 심층부', '차폐·이중 지지대·강풍 복합', 'windgate', '#f4cd88'],
] as const;

export type Box = readonly [left: number, top: number, right: number, bottom: number];
export interface MineJoint { x0: number; y0: number; x1: number; y1: number; seat: number | null; label?: string }
export interface MineStage {
  number: number;
  chapter: number;
  name: string;
  background: string;
  brief?: string;
  shots: number;
  wind: number;
  spawns: readonly {x: number; y: number}[];
  joints: readonly MineJoint[];
  wood: readonly Box[];
  core: readonly Box[];
  rock: readonly Box[];
  ringOutY: number;
  variant?: number;
  structure?: string;
  surface?: 'industrial' | 'orbital';
  launchPad?: { flat: number; edge: number; foot: number };
}

// Ten authored routes per sector vary elevation, separation, and wind together.
const ROUTES = [
  [-34, -22, 0], [10, 30, 1], [30, -26, -1], [-18, 36, 1], [62, 0, -2],
  [-56, -44, 2], [38, 40, -2], [60, -48, 2], [-10, 54, -3], [74, 24, 3],
] as const;

const CLASSIC_STAGES: readonly MineStage[] = CLASSIC_CHAPTERS.flatMap(([name,,background], chapter) => ROUTES.map(([dx, dy, gust], index): MineStage => {
  const number = chapter * CHAPTER_SIZE + index + 1;
  if (number === 1) return {number, chapter, name, background, shots:COLLAPSE_SHOTS, wind:0,
    spawns:MINE_SPAWNS, joints:MINE_JOINTS, wood:[], core:[], rock:[], ringOutY:955};

  const wood: Box[] = [], core: Box[] = [], rock: Box[] = [];
  const joints: MineJoint[] = [];
  const gunY = chapter === 6 ? 588 : 650 + Math.round(dy / 8) * 2;
  const spawns = [{x:364, y:gunY}];
  const count = [4, 5, 7, 8, 9].includes(chapter) ? 3 : 2;
  const shared = chapter === 0;
  const doubled = chapter === 6 || chapter === 9;
  const screened = chapter === 3 || chapter === 7 || chapter === 9;
  const roof = screened ? 276 : 340;
  const span = chapter === 8 ? 450 : chapter === 9 ? 400 : chapter === 4 ? 346 : 386;
  const wind = chapter === 0 ? Math.sign(gust) : Math.max(-8, Math.min(8,
    gust + [0,0,3,0,-4,0,2,-2,3,-4][chapter]!));

  const support = (x: number, top: number, bottom: number, width: number, seat: number | null, cut: number) => {
    const x0 = x - width / 2, x1 = x + width / 2;
    wood.push([x0, top, x1, bottom]);
    joints.push({x0, y0:cut - 26, x1, y1:cut + 26, seat});
  };
  if (shared) {
    const center = 1410 + dx;
    core.push([center - 138, 24, center + 138, 376], [center - 150, 376, center + 150, 400]);
    support(center, 394, 556, index < 5 ? 48 : 68, null, 476);
    wood.push([990 + dx, 538, 1820 + dx, 564]);
  }
  if (screened) {
    const x = 685 + 2 * index;
    core.push([x, 802, x + 68, 1040]);
    const screenTop = chapter === 9 ? 552 + Math.round(dy / 4) * 2 : 485 - Math.round(dy / 4) * 2;
    rock.push([x + 4, screenTop, x + 64, 810]);
  }
  for (let i = 0; i < count; i++) {
    const x = (count === 3 ? 994 : 1064) + dx + i * span + (chapter === 7 && i === 1 ? -28 : 0);
    const y = 766 + dy + (i % 2 === 0 ? 0 : 54) + (chapter === 7 ? 40 : 0);
    const top = shared ? 550 : roof - 8 + (i % 2) * 28;
    if (!shared) {
      const crown = 28 + (i % 2) * 20;
      const lip = doubled ? 70 : 45;
      if (chapter === 9) core.push([x - 86, crown, x + 86, top + 14]);
      else core.push([x - 86, crown, x + 86, top - 36], [x - 70, top - 36, x + 72, top - 10],
          [x - lip, top - 10, x + lip, top + 14]);
    }
    const pair = doubled && (i === count - 1 || index > 6 && i === 0);
    const cut = 616 + (i % 2) * 30;
    const width = chapter === 9 && pair ? 22 : 32 + 4 * Math.floor(index / 4);
    const separation = chapter === 9 ? 22 : 46;
    for (const offset of pair ? [-separation,separation] : [0]) support(x + offset, top, y + 18, width, i + 1, cut);
    wood.push([x - 62, y, x + 190, y + 28]);
    spawns.push({x:x + 92, y});
  }
  return {number, chapter, name, background, shots:stageShotLimit(number,true), wind,
    spawns, joints, wood, core, rock, ringOutY:995};
})).slice(0, MINE_STAGE_COUNT);

export const MINE_STAGES: readonly MineStage[] = Array.from({length:MINE_STAGE_COUNT}, (_, index) =>
  index ? canyonStage(index+1) : CLASSIC_STAGES[0]!);

export function mineChapters(edition: CollapseEdition) {
  const chapters = { atlas:ATLAS_CHAPTERS, expedition:EXPEDITION_CHAPTERS, classic:CLASSIC_CHAPTERS, canyon:CANYON_CHAPTERS };
  return chapters[edition];
}

export function mineStage(number = 1, edition: CollapseEdition = 'canyon', variant = 0): MineStage {
  const stageNumber = Number.isInteger(number) && number >= 1 && number <= MINE_STAGE_COUNT ? number : 1;
  if (edition === 'atlas') return atlasStage(stageNumber);
  if (edition === 'expedition') return expeditionStage(stageNumber);
  if (edition === 'classic') return CLASSIC_STAGES[stageNumber - 1]!;
  return variant ? canyonStage(stageNumber,variant) : MINE_STAGES[stageNumber - 1]!;
}

export function campaignBattle(number: number, edition: CollapseEdition = 'canyon', variant = 0) {
  const stage = mineStage(number,edition,variant);
  const seed = edition === 'atlas' ? 73063 + stage.number * 907
    : edition === 'expedition' ? 40873 + stage.number * 631
    : !stage.variant && stage.number === 1 ? mineConfig.seed : 591 + stage.number * 79 + 7919 * (stage.variant ?? 0);
  return {...mineConfig, seed, collapseStage:stage.number, collapseEdition:edition, collapseVariant:stage.variant,
    chars:['general','dokkaebi','turtle','driller'].slice(0,stage.spawns.length),
    controllers:stage.spawns.map(() => 'human' as const)};
}
