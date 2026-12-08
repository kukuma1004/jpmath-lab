import { mineStage, MINE_STAGE_COUNT } from './stages';

const key = (classic: boolean) => `jpml.warureu.collapse.campaign-v${classic ? 1 : 2}`;

export function loadCampaign(classic = false): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(classic)) ?? 'null');
    if (Array.isArray(saved)) {
      const progress: number[] = [];
      for (const [index, value] of saved.entries()) {
        if (index >= MINE_STAGE_COUNT || !Number.isInteger(value) || value < 1 || value > mineStage(index+1,classic).shots) break;
        progress.push(value);
      }
      return progress;
    }
    if (!classic) return loadCampaign(true).slice(0,1);
    const legacy = JSON.parse(localStorage.getItem('jpml.warureu.collapse.mine-v1') ?? 'null');
    if (legacy?.falls === 2 && Number.isInteger(legacy.shots) && legacy.shots >= 1 && legacy.shots <= mineStage().shots) {
      return [legacy.shots];
    }
  } catch { /* Progress can still be kept for the current session. */ }
  return [];
}

export function recordClear(progress: number[], stage: number, shots: number, classic = false): boolean {
  if (!Number.isInteger(stage) || stage < 1 || stage > MINE_STAGE_COUNT || stage > progress.length + 1 ||
      !Number.isInteger(shots) || shots < 1 || shots > mineStage(stage,classic).shots) return false;
  const previous = progress[stage - 1];
  if (previous !== undefined && previous <= shots) return false;
  progress[stage - 1] = shots;
  try { localStorage.setItem(key(classic), JSON.stringify(progress)); } catch { /* Current session keeps the record. */ }
  return true;
}

export function campaignShots(progress: readonly number[]): number {
  return progress.reduce((total, used) => total + used, 0);
}
