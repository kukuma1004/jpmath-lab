// 스스로 하는 손. 첫 화면의 맛보기와 시험(dev/)이 함께 쓴다.
import { abs, clamp, round } from './kit.js';

// skill: 맞힐 확률, slow: 문제마다 생각하는 시간(초)
export function player(game, name, { skill = 1, slow = 1.2, rnd = Math.random } = {}) {
  let seen = null, go = 0, plan = null, sent = 0;
  if (name === 'cut') return dt => {
    if (game.phase !== 'aim') return; if (seen !== game.q) { seen = game.q; go = slow * (.7 + rnd() * .6); const q = game.q, k = round((q.ans - q.lo) / q.step); plan = rnd() < skill ? k : clamp(k + (rnd() < .5 ? -1 : 1) * round(game.N * (.06 + rnd() * .2)), 0, game.N); }
    go -= dt; if (go > .45) return; const d = plan - game.k; if (abs(d) > 0) { game.f += (plan - game.f) * Math.min(1, dt * 9) + Math.sign(d) * dt * 9; if (abs(game.f - plan) < 1) game.f = plan; game.settle(); } else if (go < 0) game.chop();
  };
  if (name === 'ridge') return () => {
    const s = game.cur; if (seen !== s) { seen = s; plan = s.events.filter(e => e.kind !== 'pass').map(e => ({ w: e.w + (rnd() < skill ? (rnd() - .5) * .12 : (rnd() < .5 ? -1 : 1) * (.6 + rnd() * .4)), done: false })); sent = 0; if (rnd() >= skill) sent = 9; }
    if (game.w < s.gate) { if (sent < 1 && game.w > s.gate - s.v * .9) { sent = 1; if (!game.hop && game.dir !== s.start) game.tap(); } return; }
    for (const p of plan) if (!p.done && game.w >= p.w) { p.done = true; game.tap(); }
  };
  return dt => {
    if (game.fly || game.over) { seen = null; return; } if (seen === null) { seen = 1; go = slow * (.7 + rnd() * .6); plan = rnd() < skill ? solve(game) : guess(game, rnd); sent = 0; }
    go -= dt; if (go > 0) return; if (!plan) { seen = null; return; } if (sent < plan.length) { const p = plan[sent++]; if (sent === 1) { game.bad = null; game.path = []; } game.touch(p); go = .13; } else { game.serve(); seen = null; if (!game.fly) go = .4; }
  };
}
const around = ([c, i], g) => { const o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && inside(c + a, i + b, g)) o.push([c + a, i + b]); return o; };
const inside = (c, i, g) => c >= 0 && i >= 0 && c < g.cols && i < g.rows;
export function solve(g) {
  let hit = null, tries = 0; const cap = g.k.match ? 6 : 4, has = (p, q) => p.some(x => x[0] === q[0] && x[1] === q[1]);
  const dfs = p => { if (hit && (hit.length >= 3 || !g.k.match) || tries++ > 60000) return; const v = g.k.match ? null : g.sum(p); if (g.k.match ? p.length >= 3 && (!hit || p.length > hit.length) : p.length > 1 && g.k.same(v, g.goal)) { hit = [...p]; return; } if (p.length >= cap) return; for (const q of around(p.at(-1), g)) if (!has(p, q) && (!g.k.match || g.grid[q[0]][q[1]].v === g.grid[p[0][0]][p[0][1]].v)) dfs([...p, q]); };
  for (let L = 2; L <= cap && !hit; L++) for (let c = 0; c < g.cols && !hit; c++) for (let i = 0; i < g.rows && !hit; i++) { if (g.k.match) dfs([[c, i]]); else { const lim = (p) => { if (hit || tries++ > 60000) return; if (p.length === L) { if (g.k.same(g.sum(p), g.goal)) hit = [...p]; return; } for (const q of around(p.at(-1), g)) if (!has(p, q)) lim([...p, q]); }; lim([[c, i]]); } }
  return hit;
}
export function guess(g, rnd) { const n = g.k.match ? 3 : 2 + Math.floor(rnd() * 2), p = [[Math.floor(rnd() * g.cols), Math.floor(rnd() * g.rows)]]; while (p.length < n) { const o = around(p.at(-1), g).filter(q => !p.some(x => x[0] === q[0] && x[1] === q[1])); p.push(o[Math.floor(rnd() * o.length)]); } return p; }
