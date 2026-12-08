import { MINE_STAGES } from './stages';

const progressKey = 'jpml.warureu.collapse.campaign-v1';

export function loadCampaign(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(progressKey) ?? 'null');
    if (Array.isArray(saved)) {
      const progress: number[] = [];
      for (const [index, value] of saved.entries()) {
        const stage = MINE_STAGES[index];
        if (!stage || !Number.isInteger(value) || value < 1 || value > stage.shots) break;
        progress.push(value);
      }
      return progress;
    }
    const legacy = JSON.parse(localStorage.getItem('jpml.warureu.collapse.mine-v1') ?? 'null');
    if (legacy?.falls === 2 && Number.isInteger(legacy.shots) && legacy.shots >= 1 && legacy.shots <= MINE_STAGES[0]!.shots) {
      return [legacy.shots];
    }
  } catch { /* Progress can still be kept for the current session. */ }
  return [];
}

export function recordClear(progress: number[], stage: number, shots: number): boolean {
  if (stage > progress.length + 1 || !Number.isInteger(shots) || shots < 1 || shots > (MINE_STAGES[stage - 1]?.shots ?? 0)) return false;
  const previous = progress[stage - 1];
  if (previous !== undefined && previous <= shots) return false;
  progress[stage - 1] = shots;
  try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch { /* Current session keeps the record. */ }
  return true;
}

export function campaignShots(progress: readonly number[]): number {
  return progress.reduce((total, used) => total + used, 0);
}
