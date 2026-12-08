export const COLLAPSE_BRANCH = 'warureuCollapseV1';
export const MINE_STAGE_COUNT = 100;
export const CHAPTER_SIZE = 10;
const SECTOR_SHOT_LIMITS = [4, 3, 3, 4, 4, 4, 5, 5, 4, 6] as const;
export const MAX_STAGE_SHOTS = Math.max(...SECTOR_SHOT_LIMITS);
export const COLLAPSE_RANK_STEP = MINE_STAGE_COUNT * MAX_STAGE_SHOTS + 1;

export function stageShotLimit(stage: number): number {
  return SECTOR_SHOT_LIMITS[Math.floor((stage - 1) / CHAPTER_SIZE)] ?? 0;
}

export function collapseRank(cleared: number, shots: number): number {
  return cleared * COLLAPSE_RANK_STEP - shots;
}

export function validCollapseRank(cleared: number, shots: number): boolean {
  return Number.isInteger(cleared) && cleared >= 1 && cleared <= MINE_STAGE_COUNT &&
    Number.isInteger(shots) && shots >= cleared && shots <= cleared * MAX_STAGE_SHOTS;
}
