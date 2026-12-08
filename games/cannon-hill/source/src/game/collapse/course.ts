import { CELL, COLS } from '../config/constants';
import type { BattleConfig, Fighter } from '../combat/types';
import { Mat, type Terrain } from '../terrain/terrain';

export const MINE_ID = 'hanging-mine';
export const COLLAPSE_SHOTS = 4;
export const MINE_SPAWNS = [{ x: 364, y: 650 }, { x: 1214, y: 742 }, { x: 1766, y: 820 }];
export const MINE_JOINTS = [
  { x0: 1464, y0: 398, x1: 1536, y1: 462, seat: null },
  { x0: 1084, y0: 594, x1: 1120, y1: 688, seat: 1 },
  { x0: 1632, y0: 646, x1: 1668, y1: 744, seat: 2 },
] as const;

export const mineConfig: BattleConfig = {
  mapId: MINE_ID, seed: 481, chars: ['general', 'dokkaebi', 'turtle'],
  controllers: ['human', 'human', 'human'], difficulty: 'normal', turnTime: 30, turnLimit: 0,
  collapse: true,
};

export interface CollapseRecord {
  falls: number;
  shots: number;
  support: number; // hundredths of a percent
}

export function countFalls(fighters: readonly Fighter[]): number {
  return fighters.slice(1).filter(f => f.deathCause === 'fall').length;
}

export function collapseRecord(fighters: readonly Fighter[], terrain: Terrain, joints: readonly {x0:number; y0:number; x1:number; y1:number; seat:number|null}[] = MINE_JOINTS): CollapseRecord {
  const falls = countFalls(fighters);
  let total = 0, broken = 0;
  for (const joint of joints) {
    if (joint.seat !== null && !fighters[joint.seat]?.alive) continue;
    for (let y = Math.floor(joint.y0 / CELL); y < Math.floor(joint.y1 / CELL); y++) {
      for (let x = Math.floor(joint.x0 / CELL); x < Math.floor(joint.x1 / CELL); x++) {
        total++;
        if (terrain.cells[y * COLS + x] !== Mat.Wood) broken++;
      }
    }
  }
  return { falls, shots: fighters[0]!.stats.shots, support: falls === fighters.length - 1 || !total ? 0 : Math.round(broken * 10000 / total) };
}

/** Negative means a places above b. */
export function compareCollapse(a: CollapseRecord, b: CollapseRecord): number {
  return b.falls - a.falls || a.shots - b.shots || b.support - a.support;
}

const recordKey = 'jpml.warureu.collapse.mine-v1';
export function keepCollapseBest(record: CollapseRecord): { best: CollapseRecord; improved: boolean } {
  let best: CollapseRecord | null = null;
  try {
    const saved = JSON.parse(localStorage.getItem(recordKey) ?? 'null') as CollapseRecord | null;
    if (saved && Number.isInteger(saved.falls) && saved.falls >= 0 && saved.falls <= 2 &&
        Number.isInteger(saved.shots) && saved.shots >= 1 && saved.shots <= COLLAPSE_SHOTS &&
        Number.isInteger(saved.support) && saved.support >= 0 && saved.support <= 10000) best = saved;
  } catch { /* A run still has a result when storage is unavailable. */ }
  if (best && compareCollapse(record, best) >= 0) return { best, improved: false };
  try { localStorage.setItem(recordKey, JSON.stringify(record)); } catch { /* Optional local persistence. */ }
  return { best: record, improved: true };
}
