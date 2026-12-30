// 컴퓨터 상대. 정해진 시간 안에서 깊이를 늘려 가며 찾는다.
import { P, N, B, R, Q, K, pseudo, make, unmake, legal, attacked, fromFen } from './rules.js';
const VAL = [0, 100, 320, 330, 500, 900, 0], mid = s => { const x = Math.abs((s & 7) - 3.5), y = Math.abs((s >> 3) - 3.5); return 7 - x - y; };
const PST = [0, 1, 2, 3, 4, 5, 6].map(p => Array.from({ length: 64 }, (_, s) => { const x = s & 7, y = s >> 3, c = mid(s); return [0, y === 6 ? 60 : (y - 1) * 6 + (x > 1 && x < 6 ? (y - 1) * 5 : 0) - (y === 1 && (x === 3 || x === 4) ? 14 : 0), c * 9 - 26 - (y ? 0 : 8), c * 5 - 10 - (y ? 0 : 8), (y === 6 ? 16 : 0) + (x > 2 && x < 5 ? 5 : 0), c * 2 - 4, y ? -y * 14 : (x > 5 || x < 3 ? 22 : -4)][p]; }));
const KEND = Array.from({ length: 64 }, (_, s) => mid(s) * 8);
function score(g) { const { b } = g; let v = 0, big = 0; for (let s = 0; s < 64; s++) { const a = Math.abs(b[s]); if (a > 1 && a < 6) big += VAL[a]; } const end = big < 2700;
  for (let s = 0; s < 64; s++) { const p = b[s]; if (!p) continue; const a = p > 0 ? p : -p, q = p > 0 ? s : s ^ 56; v += (p > 0 ? 1 : -1) * (VAL[a] + (a === K && end ? KEND[q] : PST[a][q])); }
  if (end) { const [w, k] = g.king, d = Math.abs((w & 7) - (k & 7)) + Math.abs((w >> 3) - (k >> 3)); if (Math.abs(v) > 300) v += Math.sign(v) * ((14 - d) * 4 + (10 - KEND[v > 0 ? k : w] / 4)); }
  return v * g.turn; }
const order = m => (m.x ? 10 * VAL[Math.abs(m.x)] - VAL[Math.abs(m.p)] + 1e4 : 0) + (m.pr ? VAL[m.pr] : 0) + (m.cs ? 60 : 0);
const safe = g => !attacked(g.b, g.king[g.turn > 0 ? 1 : 0], g.turn);
let stop = 0, nodes = 0; const OUT = { out: 1 };
function quiet(g, a, z, d) { if ((++nodes & 1023) === 0 && Date.now() > stop) throw OUT; const s = score(g); if (s >= z || d <= 0) return s; if (s > a) a = s;
  for (const m of pseudo(g, true).sort((x, y) => order(y) - order(x))) { make(g, m); if (!safe(g)) { unmake(g, m); continue; } let v; try { v = -quiet(g, -z, -a, d - 1); } finally { unmake(g, m); } if (v >= z) return v; if (v > a) a = v; } return a; }
function search(g, d, a, z, ply) {
  if ((++nodes & 1023) === 0 && Date.now() > stop) throw OUT;
  const chk = attacked(g.b, g.king[g.turn > 0 ? 0 : 1], -g.turn); if (chk && ply < 12) d++; if (d <= 0) return quiet(g, a, z, 6);
  let any = false; for (const m of pseudo(g).sort((x, y) => order(y) - order(x))) { make(g, m); if (!safe(g)) { unmake(g, m); continue; } any = true; let v; try { v = -search(g, d - 1, -z, -a, ply + 1); } finally { unmake(g, m); } if (v >= z) return v; if (v > a) a = v; }
  return any ? (g.half >= 100 ? 0 : a) : chk ? ply - 1e5 : 0;
}
// level 0 쉬움 1 보통 2 어려움. seen: 지나온 국면(되풀이를 피한다)
export function think(fen, level, repeats = [], rand = Math.random) {
  const g = fromFen(fen), list = legal(g); if (!list.length) return null; nodes = 0;
  stop = Date.now() + [120, 450, 1500][level]; const deep = [1, 2, 9][level], wob = [90, 28, 6][level];
  let rows = list.map(m => ({ m, v: order(m), j: (rand() - .5) * wob })).sort((x, y) => y.v - x.v), done = null;
  try { for (let d = 1; d <= deep; d++) { let a = -1e9; const cur = [];
      for (const w of rows) { make(g, w.m); let v; try { v = -search(g, d - 1, -1e9, -(a - 2 * wob), 1); } finally { unmake(g, w.m); } if (repeats.includes(w.m.a * 64 + w.m.z)) v -= 60; cur.push({ m: w.m, j: w.j, v }); if (v > a) a = v; }
      cur.sort((x, y) => y.v + y.j - x.v - x.j); rows = done = cur; if (Math.abs(a) > 9e4) break; } } catch (e) { if (e !== OUT) throw e; }
  if (level === 0 && rand() < .22) { const ok = rows.filter(w => w.v > rows[0].v - 220); return pack(ok[rand() * ok.length | 0].m); }
  return pack((done || rows)[0].m);
}
const pack = m => ({ a: m.a, z: m.z, pr: m.pr });
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, fen, level, repeats } = e.data; self.postMessage({ id, m: think(fen, level, repeats) }); };
