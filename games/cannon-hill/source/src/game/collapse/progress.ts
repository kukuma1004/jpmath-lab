import { mineStage, MINE_STAGE_COUNT } from './stages';
import { CANYON_VARIANTS } from './canyon';
import { COURSE_VERSION, stageShotLimit, type CollapseEdition } from './rank';

const key = (edition: CollapseEdition) => `jpml.warureu.collapse.campaign-v${COURSE_VERSION[edition]}`;
const variantsKey = 'jpml.warureu.collapse.recent-variants';

export function stageUnlocked(progress: readonly number[], stage: number): boolean {
  return Number.isInteger(stage) && stage >= 1 && stage <= MINE_STAGE_COUNT && stage <= progress.length + 1;
}

export class CanyonDraw {
  private readonly recent: number[];

  constructor() {
    this.recent = [];
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(variantsKey) ?? 'null');
      if (Array.isArray(saved)) {
        this.recent = saved.slice(0,MINE_STAGE_COUNT).map(value =>
          Number.isInteger(value) && value >= 1 && value <= CANYON_VARIANTS ? value : 0);
      }
    } catch { /* The current session can still avoid repeat draws. */ }
  }

  next(stage: number): number {
    const previous = this.recent[stage - 1] ?? 0;
    const rank = 1 + Math.floor(Math.random() * (CANYON_VARIANTS - Number(previous !== 0)));
    const variant = previous && rank >= previous ? rank + 1 : rank;
    this.recent[stage - 1] = variant;
    try { localStorage.setItem(variantsKey, JSON.stringify(this.recent)); } catch { /* Keep the draw in memory. */ }
    return variant;
  }
}

export function loadCampaign(edition: CollapseEdition = 'canyon'): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(edition)) ?? 'null');
    if (Array.isArray(saved)) {
      const progress: number[] = [];
      for (const [index, value] of saved.entries()) {
        if (index >= MINE_STAGE_COUNT || !Number.isInteger(value) || value < 1 || value > stageShotLimit(index+1,edition==='classic')) break;
        progress.push(value);
      }
      return progress;
    }
    if (edition === 'atlas' || edition === 'expedition') return [];
    if (edition === 'canyon') return loadCampaign('classic').slice(0,1);
    const legacy = JSON.parse(localStorage.getItem('jpml.warureu.collapse.mine-v1') ?? 'null');
    if (legacy?.falls === 2 && Number.isInteger(legacy.shots) && legacy.shots >= 1 && legacy.shots <= mineStage().shots) {
      return [legacy.shots];
    }
  } catch { /* Progress can still be kept for the current session. */ }
  return [];
}

export function recordClear(progress: number[], stage: number, shots: number, edition: CollapseEdition = 'canyon'): boolean {
  if (!stageUnlocked(progress,stage) ||
      !Number.isInteger(shots) || shots < 1 || shots > stageShotLimit(stage,edition==='classic')) return false;
  const previous = progress[stage - 1];
  if (previous !== undefined && previous <= shots) return false;
  progress[stage - 1] = shots;
  try { localStorage.setItem(key(edition), JSON.stringify(progress)); } catch { /* Current session keeps the record. */ }
  return true;
}

export function campaignShots(progress: readonly number[]): number {
  return progress.reduce((total, used) => total + used, 0);
}
