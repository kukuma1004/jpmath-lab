export const COLLAPSE_BRANCH = 'warureuCollapseV2';
export const CLASSIC_COLLAPSE_BRANCH = 'warureuCollapseV1';
export const EXPEDITION_COLLAPSE_BRANCH = 'warureuCollapseV3';
export const ATLAS_COLLAPSE_BRANCH = 'warureuCollapseV4';
export const COURSE_VERSION = {classic:1, canyon:2, expedition:3, atlas:4} as const;
export type CollapseEdition = keyof typeof COURSE_VERSION;
export const MINE_STAGE_COUNT = 100;
export const CHAPTER_SIZE = 10;
const CLASSIC_SHOT_LIMITS = [4, 3, 3, 4, 4, 4, 5, 5, 4, 6] as const;
const SECTOR_SHOT_LIMITS = [4, 4, 4, 4, 5, 5, 5, 5, 5, 6] as const;
export const MAX_STAGE_SHOTS = Math.max(...SECTOR_SHOT_LIMITS);
export const COLLAPSE_RANK_STEP = MINE_STAGE_COUNT * MAX_STAGE_SHOTS + 1;

export function stageShotLimit(stage: number, classic = false): number {
  return (classic ? CLASSIC_SHOT_LIMITS : SECTOR_SHOT_LIMITS)[Math.floor((stage - 1) / CHAPTER_SIZE)] ?? 0;
}

export function collapseRank(cleared: number, shots: number): number {
  return cleared * COLLAPSE_RANK_STEP - shots;
}

export function validCollapseRank(cleared: number, shots: number): boolean {
  return Number.isInteger(cleared) && cleared >= 1 && cleared <= MINE_STAGE_COUNT &&
    Number.isInteger(shots) && shots >= cleared && shots <= cleared * MAX_STAGE_SHOTS;
}
