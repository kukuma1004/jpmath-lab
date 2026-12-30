// 컴퓨터 상대: 귀와 움직일 자리를 세며 몇 수 앞을 보고, 끝판은 끝까지 센다
import { flips, moves, count } from './rules.js';
const W = [120, -25, 18, 6, 6, 18, -25, 120, -25, -45, -4, -4, -4, -4, -45, -25, 18, -4, 14, 3, 3, 14, -4, 18, 6, -4, 3, 2, 2, 3, -4, 6], V = [...W, ...Array.from({ length: 4 }, (_, i) => W.slice((3 - i) * 8, (4 - i) * 8)).flat()], NEAR = { 0: [1, 8, 9], 7: [6, 15, 14], 56: [57, 48, 49], 63: [62, 55, 54] }, OUT = {};
let stop = 0, n = 0;
function score(b, me) { let v = 0; for (let s = 0; s < 64; s++) if (b[s]) v += b[s] === me ? V[s] : -V[s]; for (const c in NEAR) if (b[c]) for (const s of NEAR[c]) if (b[s]) v += (b[s] === me ? 1 : -1) * (-V[s] + 12); return v + 9 * (moves(b, me).length - moves(b, 3 - me).length); }
const end = (b, me) => { const c = count(b); return (c[me] - c[3 - me]) * 1000; };
function search(b, me, d, a, z, passed) {
  if (!(++n & 255) && Date.now() > stop) throw OUT; const list = moves(b, me); if (!list.length) return passed ? end(b, me) : -search(b, 3 - me, d, -z, -a, true); if (d <= 0) return score(b, me);
  list.sort((x, y) => V[y] - V[x]); for (const s of list) { const f = flips(b, s, me); b[s] = me; for (const k of f) b[k] = me; let v; try { v = -search(b, 3 - me, d - 1, -z, -a, false); } finally { b[s] = 0; for (const k of f) b[k] = 3 - me; } if (v > a) a = v; if (a >= z) break; } return a;
}
export function think(board, me, level, rand = Math.random) {
  const b = Uint8Array.from(board), list = moves(b, me); if (!list.length) return -1; stop = Date.now() + [80, 350, 1300][level]; n = 0; const empty = count(b)[0], top = level === 0 ? 1 : level === 1 ? (empty <= 8 ? 8 : 3) : 60, wob = [55, 14, 0][level]; let best = list.map(s => ({ s, v: V[s], j: (rand() - .5) * wob })).sort((x, y) => y.v - x.v);
  try { for (let d = 1; d <= Math.min(top, empty); d++) { const cur = []; let a = -1e9; for (const w of best) { const f = flips(b, w.s, me); b[w.s] = me; for (const k of f) b[k] = me; let v; try { v = -search(b, 3 - me, d - 1, -1e9, -(a - 2 * wob), false); } finally { b[w.s] = 0; for (const k of f) b[k] = 3 - me; } cur.push({ ...w, v }); if (v > a) a = v; } best = cur.sort((x, y) => y.v + y.j - x.v - x.j); } } catch (e) { if (e !== OUT) throw e; }
  if (level === 0 && rand() < .3) return list[rand() * list.length | 0]; return best[0].s;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, b, me, level } = e.data; self.postMessage({ id, m: think(b, me, level) }); };
