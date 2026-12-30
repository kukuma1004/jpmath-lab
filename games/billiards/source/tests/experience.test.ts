import { describe, expect, it } from 'vitest';
import { GameManager, freshRack, pullToPower, powerToPull, tableFor } from '../src/game/GameManager';
import { previewShot, readAhead, tempo } from '../src/game/Director';
import { DRILLS } from '../src/game/drills';
import { drillBalls, judgeDrill } from '../src/game/drillRules';
import { CLOTHS, RIVALS, goalFor, readSave, settleMatch, starsFor } from '../src/game/Progress';
import { PhysicsEngine } from '../src/physics/PhysicsEngine';
import { POOL_TABLE, canPlaceBall } from '../src/physics/pool';
import { createCaromOpening } from '../src/rules/layouts';
import { MatchController } from '../src/rules/MatchController';
import type { ShotInput, ShotResult } from '../src/physics/types';

const play = (e: PhysicsEngine, input: ShotInput, watch?: () => void): ShotResult => { const before = e.snapshot(), n = e.events.length; expect(e.strike(input)).toBe(true); for (let i = 0; i < 240 * 40 && !e.settled; i++) { e.step(); watch?.(); } return { input, before, after: e.snapshot(), events: e.events.slice(n) }; };
const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 8) & 0xffffff) / 0x1000000; };

describe('pulling the cue', () => {
  it('strikes with the drawn power, and a barely moved cue goes back down', () => {
    const g = new GameManager(); g.newMatch({ discipline: 'four-ball', mode: 'practice' });
    expect(g.grip()).toBe(true); g.draw(.03); expect(g.release()).toBe(false); expect(g.phase).toBe('aiming'); expect(g.shotCount).toBe(0);
    g.grip(); g.draw(.6); expect(g.release()).toBe(true); expect(g.phase).toBe('stroking'); g.update(.2); expect(g.phase).toBe('moving'); expect(g.engine.events[0]).toMatchObject({ type: 'shot' });
    expect((g.engine.events[0] as { speed: number }).speed).toBeCloseTo(6.5 * pullToPower(.6), 6); expect(g.grip()).toBe(false);
  });
  it('is gentle at first and always increasing', () => { let last = 0; for (let p = 0; p <= 1.001; p += .05) { const v = pullToPower(p); expect(v).toBeGreaterThan(last); last = v; expect(powerToPull(v)).toBeCloseTo(Math.min(1, p), 6); } expect(pullToPower(.5)).toBeLessThan(.35); });
});

describe('the director reads the same future the table plays', () => {
  it('matches contact times and the end of the real shot', () => {
    const r = rng(5); let moments = 0;
    for (let k = 0; k < 40; k++) {
      const d = k % 2 ? 'three-cushion' : 'four-ball', e = new PhysicsEngine(createCaromOpening(0, d), tableFor(d)), shot = { ballId: 'white', angle: (r() - .5) * 1.2, power: .25 + r() * .6, tip: { x: 0, y: 0 } };
      const plan = readAhead(e, shot, d), actual = play(e, shot), last = actual.events.filter(x => x.type !== 'rest').at(-1)!;
      expect(plan.lastEvent).toBe(last.time); if (plan.moment) { moments++; if (plan.moment.kind === 'score') expect(actual.events.some(x => x.type === 'ball-ball' && x.time === plan.moment!.time)).toBe(true); }
    }
    expect(moments).toBeGreaterThan(0);
  });
  it('never stops or reverses time', () => { const plan = { moment: { time: 2, at: { x: 0, z: 0 }, kind: 'score' as const }, lastEvent: 2.4, end: 6, cuePath: [], bounces: [] }; for (let t = 0; t < 7; t += .02) { const b = tempo(plan, t); expect(b.rate).toBeGreaterThan(.2); expect(b.rate).toBeLessThanOrEqual(3.61); expect(b.focus).toBeGreaterThanOrEqual(0); expect(b.focus).toBeLessThanOrEqual(1); } expect(tempo(plan, 1.95).rate).toBeLessThan(.35); expect(tempo(plan, 1.95, true).rate).toBe(1); });
  it('draws the aim line from the same engine', () => { const e = new PhysicsEngine(createCaromOpening(0, 'four-ball'), tableFor('four-ball')), c = e.balls[0].position, t = e.balls[2].position, a = Math.atan2(t.z - c.z, t.x - c.x); const full = previewShot(e, { ballId: 'white', angle: a, power: .4, tip: { x: 0, y: 0 } }, 1, .5); expect(full.ballId).toBe('red'); expect(full.thickness).toBeGreaterThan(.99); const right = previewShot(e, { ballId: 'white', angle: a - .02, power: .4, tip: { x: 0, y: 0 } }, 1, .5); expect(right.side).toBeGreaterThan(0); expect(right.thickness).toBeLessThan(full.thickness); });
});

describe('한 큐 도전', () => {
  it('has thirty legal layouts, each beaten by its stored stroke', () => {
    expect(DRILLS).toHaveLength(30); expect(new Set(DRILLS.map(d => d.id)).size).toBe(30);
    for (const d of DRILLS) {
      const balls = drillBalls(d), t = tableFor(d.discipline); for (const b of balls) expect(canPlaceBall(t, balls, b.id, b.position), `${d.id} ${b.id}`).toBe(true);
      const g = new GameManager(); g.loadDrill(d.discipline, balls); expect(g.phase).toBe('aiming'); expect(g.shoot({ ballId: 'white', ...d.answer })).toBe(true); for (let i = 0; i < 240 * 40 && g.busy; i++) g.update(1 / 240);
      expect(judgeDrill(d.goal, g.lastShot!), `${d.id} ${d.name}`).toEqual({ ok: true, why: '' });
    }
  });
  it('is not solved by the aim you start with', () => { const free = DRILLS.filter(d => { const e = new PhysicsEngine(drillBalls(d), tableFor(d.discipline)), c = e.balls[0].position, t = e.balls.find(b => b.color === 'red' || b.color === 'pool')!.position; return [.2, .45, .7].some(power => judgeDrill(d.goal, play(new PhysicsEngine(e.balls, e.table), { ballId: 'white', angle: Math.atan2(t.z - c.z, t.x - c.x), power, tip: { x: 0, y: 0 } })).ok); }); expect(free.map(d => d.name)).toEqual(['일자', '흰 공 살리기']); /* both are about pace, not aim */ });
});

/** A second scorer that only watches where balls are, never the engine's event list. */
describe('scores agree with an independent observer', () => {
  it('four-ball and three-cushion', () => {
    const tally = { four: 0, three: 0, miss: 0 };
    for (const d of ['four-ball', 'three-cushion'] as const) {
      const r = rng(d.length * 7), table = tableFor(d), R = table.ballRadius, X = table.width / 2 - R, Z = table.height / 2 - R;
      for (let k = 0; k < 260; k++) {
        // Every third attempt starts from a set piece near its answer, so scoring shots are well represented.
        const piece = k % 3 === 0 ? DRILLS.filter(x => x.discipline === d)[(k / 3) % 10] : null;
        const spots: { x: number; z: number }[] = piece ? piece.balls.map(b => ({ x: b[1], z: b[2] })) : []; while (spots.length < (d === 'four-ball' ? 4 : 3)) { const p = { x: (r() * 2 - 1) * X * .95, z: (r() * 2 - 1) * Z * .95 }; if (spots.every(q => Math.hypot(p.x - q.x, p.z - q.z) > R * 3)) spots.push(p); }
        const balls = createCaromOpening(0, d); balls.forEach((b, i) => { b.position = spots[i]; }); const e = new PhysicsEngine(balls, table), m = new MatchController({ discipline: d, mode: 'local', target: 99 }); m.state.openingRequired = false;
        // Aim near a ball so that many of the shots are real attempts.
        const aim = spots[1 + Math.floor(r() * (spots.length - 1))], shot = { ballId: 'white', angle: Math.atan2(aim.z - spots[0].z, aim.x - spots[0].x) + (r() - .5) * .16, power: .3 + r() * .65, tip: { x: (r() - .5) * .8, y: (r() - .5) * .8 } }; if (piece) Object.assign(shot, piece.answer, { angle: piece.answer.angle + (r() - .5) * .024 });
        const res = play(e, shot);
        // Contacts from geometry: replay finely and look for centres one diameter apart while speeds change.
        const f = new PhysicsEngine(balls, table); f.strike(shot); let railCount = 0, fx = f.balls[0].velocity.x, fz = f.balls[0].velocity.z; const seen = new Set<string>(); let atSecond = -1, foul = false;
        for (let i = 0; i < 240 * 40 && !f.settled; i++) {
          const was = f.balls.map(b => ({ x: b.velocity.x, z: b.velocity.z })); f.step(); const c = f.balls[0]; const bumped = f.balls.slice(1).filter((b, j) => Math.hypot(b.velocity.x - was[j + 1].x, b.velocity.z - was[j + 1].z) > .0108 && Math.hypot(b.position.x - c.position.x, b.position.z - c.position.z) < 2 * R + .058);
          const flipX = X - Math.abs(c.position.x) < .034 && Math.sign(fx) === Math.sign(c.position.x) && Math.sign(c.velocity.x) === -Math.sign(fx) && Math.abs(c.velocity.x - fx) > .02, flipZ = Z - Math.abs(c.position.z) < .034 && Math.sign(fz) === Math.sign(c.position.z) && Math.sign(c.velocity.z) === -Math.sign(fz) && Math.abs(c.velocity.z - fz) > .02;
          const nearBall = bumped.length > 0; if ((flipX || flipZ) && !nearBall) railCount += Number(flipX) + Number(flipZ);
          for (const b of bumped) { if (d === 'four-ball' && b.id === 'yellow') foul = true; else if (!seen.has(b.id)) { seen.add(b.id); if (seen.size === 2) atSecond = railCount; } } fx = c.velocity.x; fz = c.velocity.z;
        }
        const mine = d === 'four-ball' ? !foul && seen.has('red') && seen.has('red2') : atSecond >= 3, rule = m.apply(res).scored;
        if (mine !== rule) { tally.miss++; console.log('다름', d, k, { mine, rule, atSecond, foul, seen: [...seen] }, res.events.filter(x => x.type !== 'rest').slice(0, 12).map(x => x.type === 'ball-ball' ? `${x.ballA}-${x.ballB}@${x.time.toFixed(2)}/${x.speed.toFixed(2)}` : x.type === 'cushion' ? `${x.ballId}|${x.rail}@${x.time.toFixed(2)}/${x.speed.toFixed(2)}` : '').join(' ')); } else if (rule) tally[d === 'four-ball' ? 'four' : 'three']++;
      }
    }
    console.log('판정 비교', tally); expect(tally.four).toBeGreaterThan(20); expect(tally.three).toBeGreaterThan(25); expect(tally.miss).toBeLessThanOrEqual(8);
  });
});

describe('수지', () => {
  it('ends each side at its own goal', () => {
    const m = new MatchController({ discipline: 'four-ball', mode: 'local', target: 9, targets: [3, 5] }); m.state.players[0].score = 2; m.state.players[1].score = 4;
    const make = (id: string): ShotResult => { const b = createCaromOpening(0, 'four-ball'); return { input: { ballId: id, angle: 0, power: .5, tip: { x: 0, y: 0 } }, before: { balls: b, time: 0 }, after: { balls: b, time: 1 }, events: [{ type: 'ball-ball', time: .1, sequence: 1, ballA: id, ballB: 'red', speed: 1 }, { type: 'ball-ball', time: .2, sequence: 2, ballA: id, ballB: 'red2', speed: 1 }] }; };
    m.apply(make('white')); expect(m.state).toMatchObject({ status: 'finished', winner: 0 });
    const n = new MatchController({ discipline: 'four-ball', mode: 'local', target: 9, targets: [6, 5] }); n.state.players[0].score = 4; n.state.players[1].score = 4; n.apply(make('white')); expect(n.state.status).toBe('playing'); n.state.currentPlayer = 1; n.apply(make('yellow')); expect(n.state).toMatchObject({ status: 'finished', winner: 1 });
  });
  it('rises one step only against an equal or stronger rival', () => { const s = readSave(null); expect(settleMatch(s, 30, true).up).toBe(true); expect(s.suji).toBe(50); expect(settleMatch(s, 30, true).up).toBe(false); expect(settleMatch(s, 80, false).up).toBe(false); expect(s).toMatchObject({ suji: 50, wins: 2, losses: 1 }); s.suji = 500; expect(settleMatch(s, 500, true).up).toBe(false); });
  it('survives damaged saves', () => { for (const raw of ['', '{', 'null', '[]', '{"suji":77,"stars":{"f1":9,"x":3},"best":null,"cloth":"nope"}']) { const s = readSave(raw); expect(s.suji).toBe(30); expect(s.cloth).toBe('club'); } expect(readSave('{"stars":{"f1":9,"zz":2}}').stars).toEqual({ f1: 3 }); });
  it('keeps goals and prizes reachable', () => { for (const d of ['four-ball', 'three-cushion'] as const) { let last = 0; for (const r of RIVALS) { const g = goalFor(r.suji, d); expect(g).toBeGreaterThanOrEqual(last); last = g; } } expect(Math.max(...CLOTHS.map(c => c.stars))).toBeLessThanOrEqual(90); expect([1, 2, 3, 4].map(starsFor)).toEqual([3, 2, 2, 1]); });
});

describe('the break', () => {
  it('opens a loose rack and never starts with overlapping balls', () => {
    let rails = 0; for (let k = 0; k < 14; k++) { const e = new PhysicsEngine(freshRack(), POOL_TABLE), r = play(e, { ballId: 'white', angle: 0, power: .97, tip: { x: 0, y: 0 }, break: true }); expect(e.safetyStops).toBe(0); rails += new Set(r.events.flatMap(x => x.type === 'cushion' && x.ballId !== 'white' ? [x.ballId] : [])).size; } expect(rails / 14).toBeGreaterThan(4.5);
  });
});
