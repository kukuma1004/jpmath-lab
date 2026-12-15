import {summarize, validCourseSeed, type TargetResult} from './course';
import {summarizeLadder, type LadderResult} from './ladder';

export const BEST_KEY = 'jpml.warureu.target.best.v8';
export const LADDER_BEST_KEY = 'jpml.warureu.ladder.best.v2';
const LEGACY_LADDER_BEST_KEY = 'jpml.warureu.ladder.best.v1';

export function readLocal(key: string): string {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}

export function writeLocal(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* Allow play without storage. */ }
}

// Recompute from shots, including the course seed. Never trust a cached total.
export function targetBest(): TargetResult | null {
  try {
    const stored = JSON.parse(readLocal(BEST_KEY) || 'null');
    if (stored && validCourseSeed(stored.seed) && Array.isArray(stored.aims)) return summarize(stored.aims, stored.seed);
  } catch { /* Ignore a damaged save. */ }
  return null;
}

export function ladderBest(legacy = false): LadderResult | null {
  try {
    const aims: unknown = JSON.parse(readLocal(legacy ? LEGACY_LADDER_BEST_KEY : LADDER_BEST_KEY) || 'null');
    return Array.isArray(aims) ? summarizeLadder(aims, legacy) : null;
  } catch { return null; }
}
