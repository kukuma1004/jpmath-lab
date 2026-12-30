import type { BallColor, BallState, ShotInput, ShotResult } from '../physics/types';
import type { Discipline } from '../rules/types';
import { makeBall } from '../physics/presets';
import { orderedEvents, otherBall } from '../rules/events';

export interface Drill {
  id: string; discipline: Discipline; name: string; tip: string;
  /** [id, x, z] in table metres. */
  balls: [string, number, number][];
  goal: { kind: 'reds' | 'three' | 'pot'; bankFirst?: number; rails?: number; pot?: string[]; objectRail?: boolean; combo?: boolean };
  answer: Pick<ShotInput, 'angle' | 'power' | 'tip'>;
  /** Width of the winning aim window in degrees, measured by simulation. */
  window: number;
}
export function drillBalls(d: Pick<Drill, 'balls'>): BallState[] {
  return d.balls.map(([id, x, z]) => { const number = Number(id.replace(/\D/g, '')); const pool = id.startsWith('ball-'); const b = makeBall(id, (pool ? 'pool' : id) as BallColor, x, z); if (pool) b.number = number; return b; });
}
/** A drill is judged from the same ordered contact stream as a match. */
export function judgeDrill(goal: Drill['goal'], result: ShotResult): { ok: boolean; why: string } {
  const cue = result.input.ballId, events = orderedEvents(result);
  if (goal.kind === 'pot') {
    const pots = events.filter(e => e.type === 'pocket').map(e => e.type === 'pocket' ? e.ballId : '');
    if (pots.includes(cue)) return { ok: false, why: '흰 공이 빠졌어요' };
    const missing = (goal.pot ?? []).filter(id => !pots.includes(id));
    if (missing.length) return { ok: false, why: `${missing.map(id => id.replace('ball-', '') + '번').join(', ')} 공이 남았어요` };
    const first = events.findIndex(e => !!otherBall(e, cue));
    if (goal.bankFirst && events.slice(0, first).filter(e => e.type === 'cushion' && e.ballId === cue).length < goal.bankFirst) return { ok: false, why: '쿠션을 먼저 맞혀야 해요' };
    if (goal.objectRail && !events.some(e => e.type === 'cushion' && goal.pot!.includes(e.ballId))) return { ok: false, why: '쿠션에 튕겨서 넣어야 해요' };
    if (goal.combo && events.some(e => goal.pot!.includes(otherBall(e, cue) ?? ''))) return { ok: false, why: '다른 공으로 밀어 넣어야 해요' };
    return { ok: true, why: '' };
  }
  const targets = result.before.balls.filter(b => b.id !== cue && (goal.kind === 'three' || b.color === 'red' || b.color === 'red2')).map(b => b.id);
  const opponent = cue === 'white' ? 'yellow' : 'white', hit = new Set<string>(); let rails = 0, before = 0;
  for (const e of events) {
    if (e.type === 'cushion' && e.ballId === cue && hit.size < 2) { rails++; if (!hit.size) before++; }
    const o = otherBall(e, cue); if (!o) continue;
    if (goal.kind === 'reds' && o === opponent) return { ok: false, why: '노란 공은 건드리면 안 돼요' };
    if (targets.includes(o)) hit.add(o);
  }
  if (goal.bankFirst && before < goal.bankFirst) return { ok: false, why: goal.bankFirst > 1 ? `쿠션 ${goal.bankFirst}번을 먼저 맞혀야 해요` : '쿠션을 먼저 맞혀야 해요' };
  if (hit.size < 2) return { ok: false, why: hit.size ? '하나만 맞았어요' : '아무 공도 안 맞았어요' };
  const need = goal.kind === 'three' ? 3 : goal.rails ?? 0;
  if (rails < need) return { ok: false, why: `쿠션이 ${rails}번이에요. ${need}번이 필요해요` };
  return { ok: true, why: '' };
}
