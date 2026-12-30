// 컴퓨터 상대: 나가서 네모를 그리고 돌아온다. 위험하면 서둘러 돌아오고, 상대 금이 가까우면 자르러 간다
import { N, D } from './rules.js';
const dist = (a, b, c, d) => Math.abs(a - c) + Math.abs(b - d);
export function brain(i, level, rand = Math.random) {
  let plan = [], size = 0; const LV = [{ far: 5, hunt: 0, care: 1, slip: .16 }, { far: 7, hunt: .6, care: 2, slip: .04 }, { far: 9, hunt: 1, care: 3, slip: 0 }][level];
  return g => {
    const p = g.p[i], o = g.p[1 - i], me = i + 1, own = (x, y) => g.own[y * N + x] === me, inn = (x, y) => x >= 0 && y >= 0 && x < N && y < N, tr = (x, y) => g.trail[y * N + x]; if (p.wait) { plan = []; return -1; }
    const ok = d => { const x = p.x + D[d][0], y = p.y + D[d][1]; return inn(x, y) && tr(x, y) !== me && !(p.out.length && p.d === (d + 2) % 4); };
    const path = goal => { const from = new Int16Array(N * N).fill(-1), q = [p.y * N + p.x]; from[q[0]] = q[0]; for (let h = 0; h < q.length; h++) { const s = q[h], x = s % N, y = s / N | 0; if (h && goal(x, y)) { let k = s, L = 1; while (from[k] !== q[0]) { k = from[k]; L++; } const dx = k % N - p.x, dy = (k / N | 0) - p.y; return { d: D.findIndex(v => v[0] === dx && v[1] === dy), L }; } for (let d = 0; d < 4; d++) { if (!h && !ok(d)) continue; const u = x + D[d][0], v = y + D[d][1], t = v * N + u; if (inn(u, v) && from[t] < 0 && g.trail[t] !== me) { from[t] = s; q.push(t); } } } return null; };
    const near = p.out.length ? Math.min(...p.out.map(c => dist(o.x, o.y, ...c)), dist(o.x, o.y, p.x, p.y)) : 99, home = p.out.length ? path((x, y) => own(x, y)) : null;
    if (o.out.length && rand() < LV.hunt) { const k = path((x, y) => tr(x, y) === 2 - i), back = Math.min(...o.out.slice(-1).map(() => { let m = 99; for (let s = 0; s < N * N; s++) if (g.own[s] === 2 - i) m = Math.min(m, dist(o.x, o.y, s % N, s / N | 0)); return m; })); if (k && k.L <= back + 1 && k.L < 14 && (!p.out.length || k.L < near)) { plan = []; return k.d; } }
    if (home && (near <= home.L + LV.care || p.out.length > size)) { plan = []; if (rand() >= LV.slip) return home.d; }
    if (plan.length) { const m = plan[0]; if (ok(m.d) && m.n > 0) { m.n--; if (!m.n) plan.shift(); return m.d; } plan.shift(); }
    if (p.out.length) return home ? home.d : [0, 1, 2, 3].find(ok) ?? -1;
    if (own(p.x, p.y)) { const edge = D.map(([a, b], d) => { let x = p.x, y = p.y, n = 0; while (inn(x + a, y + b) && own(x + a, y + b)) { x += a; y += b; n++; } return { d, n, room: inn(x + a, y + b), foe: g.own[(y + b) * N + x + a] === 2 - i }; }).filter(e => e.room && ok(e.d)); if (!edge.length) return [0, 1, 2, 3].find(ok) ?? -1; const e = edge.sort((a, b) => (a.n + rand() * 5 - (a.foe ? 3 : 0)) - (b.n + rand() * 5 - (b.foe ? 3 : 0)))[0], a = 2 + (rand() * LV.far | 0), b = 3 + (rand() * LV.far | 0), side = (e.d + (rand() < .5 ? 1 : 3)) % 4; size = e.n + a * 2 + b + 6; plan = [{ d: e.d, n: e.n + a }, { d: side, n: b }, { d: (e.d + 2) % 4, n: a + 9 }]; plan[0].n--; return e.d; }
    return -1;
  };
}
