import { PhysicsEngine } from '../physics/PhysicsEngine';
import { FIXED_DT } from '../physics/config';
import type { ShotInput, Vec2 } from '../physics/types';
import type { Discipline } from '../rules/types';
import { numberOf } from '../rules/events';

/** The table is deterministic, so the shot can be read ahead the instant the tip touches the ball.
 * The director uses that to slow down the one moment worth watching and to skip the dead roll. */
export interface Moment { time: number; at: Vec2; kind: 'score' | 'near' }
/** One cue-ball bounce, angles measured from the line perpendicular to the cushion. */
export interface Bounce { time: number; at: Vec2; into: number; out: number }
export interface Plan { moment: Moment | null; lastEvent: number; end: number; cuePath: Vec2[]; bounces: Bounce[] }

export function readAhead(engine: PhysicsEngine, shot: ShotInput, discipline: Discipline, breakShot = false): Plan {
  const sim = new PhysicsEngine(engine.snapshot().balls, engine.table, engine.config);
  const cue = sim.balls.find(b => b.id === shot.ballId)!, r = engine.table.ballRadius;
  const cuePath: Vec2[] = [{ ...cue.position }];
  const bounces: Bounce[] = []; let vx = 0, vz = 0;
  if (!sim.strike(shot)) return { moment: null, lastEvent: 0, end: 0, cuePath, bounces };
  const targets = discipline === 'four-ball' ? ['red', 'red2'] : discipline === 'three-cushion' ? sim.balls.filter(b => b.id !== cue.id).map(b => b.id) : [];
  const hit = new Set<string>(); let cushions = 0, seen = 0, lastEvent = 0, lastTouch = 0, moment: Moment | null = null;
  let near: Moment | null = null, nearest = Infinity;
  for (let i = 1; i < 240 * 40 && !sim.settled; i++) {
    vx = cue.velocity.x; vz = cue.velocity.z; sim.step(FIXED_DT);
    if (i % 5 === 0 && !cue.pocketed) { const q = cuePath.at(-1)!; if (Math.hypot(q.x - cue.position.x, q.z - cue.position.z) > .006) cuePath.push({ ...cue.position }); }
    for (; seen < sim.events.length; seen++) {
      const e = sim.events[seen]; if (e.type === 'rest' || e.type === 'shot') continue; lastEvent = e.time;
      if (e.type === 'cushion' && e.ballId === cue.id) { cushions++; const flat = e.rail === 'left' || e.rail === 'right', deg = (x: number, z: number) => Math.atan2(Math.abs(flat ? z : x), Math.abs(flat ? x : z)) * 180 / Math.PI; if (Math.hypot(vx, vz) > .25) bounces.push({ time: e.time, at: { ...e.position! }, into: deg(vx, vz), out: deg(cue.velocity.x, cue.velocity.z) }); if (hit.size < 2) cuePath.push({ ...e.position! }); }
      if (e.type === 'ball-ball') {
        const other = e.ballA === cue.id ? e.ballB : e.ballB === cue.id ? e.ballA : null;
        if (other && targets.includes(other) && !hit.has(other)) {
          hit.add(other);
          const enough = discipline === 'four-ball' || cushions >= 3;
          if (hit.size === 2 && !moment && enough && e.time - lastTouch > .55) moment = { time: e.time, at: { ...(e.ballA === cue.id ? e.positionB! : e.positionA!) }, kind: 'score' };
          lastTouch = e.time;
        }
      }
      if (e.type === 'pocket' && !breakShot && e.ballId !== 'white' && !moment && e.time > .7) { const p = engine.table.pockets!.find(q => q.id === e.pocketId)!; moment = { time: e.time, at: { x: p.x, z: p.z }, kind: 'score' }; }
    }
    // The other kind of drama: it goes past with a coin's width to spare.
    if (targets.length && hit.size === 1 && !moment && (discipline === 'four-ball' || cushions >= 3)) {
      const last = sim.balls.find(b => targets.includes(b.id) && !hit.has(b.id))!, d = Math.hypot(last.position.x - cue.position.x, last.position.z - cue.position.z) - 2 * r;
      if (d < .05 && d < nearest && Math.hypot(cue.velocity.x, cue.velocity.z) > .06 && sim.time - lastTouch > .55) { nearest = d; near = { time: sim.time, at: { ...last.position }, kind: 'near' }; }
    }
    if (discipline === 'eight-ball' && !breakShot && !moment) for (const b of sim.balls) {
      if (b.pocketed || numberOf(b.id, sim.balls) < 1 || Math.hypot(b.velocity.x, b.velocity.z) < .03) continue;
      for (const p of engine.table.pockets!) { const d = Math.hypot(b.position.x - p.x, b.position.z - p.z); if (d < .13 && d < nearest && sim.time > .7) { nearest = d; near = { time: sim.time, at: { x: p.x, z: p.z }, kind: 'near' }; } }
    }
  }
  return { moment: moment ?? near, lastEvent, end: sim.time, cuePath, bounces };
}

/** Playback speed at shot time t. Slow through the moment, brisk once nothing more can happen. */
export function tempo(plan: Plan | null, t: number, calm = false): { rate: number; focus: number } {
  if (!plan) return { rate: 1, focus: 0 };
  const m = plan.moment; let rate = 1, focus = 0;
  if (m && !calm) {
    const before = m.time - t, after = t - m.time;
    if (before > 0 && before < .62) { const k = smooth(1 - before / .62); rate = 1 - .72 * smooth(Math.min(1, (1 - before / .62) * 1.7)); focus = k; }
    else if (after >= 0 && after < .34) { rate = .28 + .72 * smooth(after / .34); focus = 1; }
    else if (after >= .34 && after < .9) focus = 1 - smooth((after - .34) / .56);
  }
  const quiet = t - Math.max(plan.lastEvent, m ? m.time : 0) - .35;
  if (quiet > 0) rate = 1 + 2.6 * smooth(Math.min(1, quiet / .8));
  return { rate, focus };
}
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

export interface AimPreview { cue: Vec2[]; ghost: Vec2 | null; after: Vec2[]; object: Vec2[]; ballId: string | null; thickness: number; side: number }
/** What the chosen stroke would do, traced by the same engine for a limited distance after contact. */
export function previewShot(engine: PhysicsEngine, shot: ShotInput, afterLength: number, objectLength: number, bankLength = .5): AimPreview {
  const start = engine.balls.find(b => b.id === shot.ballId)!, r = engine.table.ballRadius;
  const sim = new PhysicsEngine(engine.snapshot().balls, engine.table, engine.config), cue = sim.balls.find(b => b.id === shot.ballId)!;
  const out: AimPreview = { cue: [{ ...start.position }], ghost: null, after: [], object: [], ballId: null, thickness: 0, side: 0 };
  if (!sim.strike(shot)) return out;
  let seen = 1, object: typeof cue | null = null, travelled = 0, rolled = 0, rails = 0, banked = 0; let last = { ...cue.position }, olast = { x: 0, z: 0 };
  const add = (path: Vec2[], p: Vec2) => { const q = path.at(-1); if (!q || Math.hypot(q.x - p.x, q.z - p.z) > .004) path.push({ ...p }); };
  for (let i = 0; i < 240 * 9 && !sim.settled; i++) {
    sim.step(FIXED_DT);
    for (; seen < sim.events.length; seen++) {
      const e = sim.events[seen];
      if (e.type === 'cushion' && e.ballId === cue.id) { rails++; if (object) out.after.push({ ...e.position! }); else out.cue.push({ ...e.position! }); }
      if (e.type === 'ball-ball' && !object && (e.ballA === cue.id || e.ballB === cue.id)) {
        const c = e.ballA === cue.id ? e.positionA! : e.positionB!, o = e.ballA === cue.id ? e.positionB! : e.positionA!;
        out.ballId = e.ballA === cue.id ? e.ballB : e.ballA; object = sim.balls.find(b => b.id === out.ballId)!; out.ghost = { ...c }; out.cue.push({ ...c }); out.after.push({ ...c }); out.object.push({ ...o }); last = { ...c }; olast = { ...o };
        const a = out.cue.at(-2)!, dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, off = ((o.x - c.x) * -dz + (o.z - c.z) * dx) / l;
        out.side = off / (2 * r); out.thickness = Math.max(0, 1 - Math.abs(out.side));
      }
    }
    const step = Math.hypot(cue.position.x - last.x, cue.position.z - last.z); last = { ...cue.position };
    if (!object) { if (rails) { banked += step; if (banked >= bankLength || cue.pocketed) break; } else if (cue.pocketed) break; continue; }
    if (travelled < afterLength && !cue.pocketed) { travelled += step; add(out.after, cue.position); }
    if (rolled < objectLength && !object.pocketed) { rolled += Math.hypot(object.position.x - olast.x, object.position.z - olast.z); olast = { ...object.position }; add(out.object, object.position); }
    if ((travelled >= afterLength || cue.pocketed) && (rolled >= objectLength || object.pocketed)) break;
  }
  if (!object) out.cue.push({ ...cue.position });
  return out;
}
export const thicknessName = (t: number): string => t > .93 ? '정면' : t > .69 ? '¾ 두께' : t > .57 ? '⅔ 두께' : t > .43 ? '½ 두께' : t > .29 ? '⅓ 두께' : t > .17 ? '¼ 두께' : '얇게';
