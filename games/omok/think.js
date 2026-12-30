// 컴퓨터 상대. 다섯 칸짜리 창마다 돌을 세어 점수를 매기고 몇 수 앞을 본다.
import { SIZE, CELLS, DIR, banned } from './rules.js';
const WIN = [], AT = Array.from({ length: CELLS }, () => []);
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) for (const [dx, dy] of DIR) { const ex = x + dx * 4, ey = y + dy * 4; if (ex < 0 || ex >= SIZE || ey < 0 || ey >= SIZE) continue; const id = WIN.length; WIN.push(1); for (let k = 0; k < 5; k++) AT[(y + dy * k) * SIZE + x + dx * k].push(id); }
const VAL = [0, 1, 12, 90, 900, 1e6], SELF = [7, 35, 800, 15000, 9e6, 0], FOE = [7, 15, 400, 1800, 1e6, 0];
export function think(board, me, level, rand = Math.random) {
  const b = Uint8Array.from(board), n = [null, new Uint8Array(WIN.length), new Uint8Array(WIN.length)]; let sc = 0, stones = 0;
  const wv = i => n[1][i] && n[2][i] ? 0 : n[1][i] ? VAL[n[1][i]] : n[2][i] ? -VAL[n[2][i]] : 0;
  const put = (s, c, d) => { for (const i of AT[s]) { sc -= wv(i); n[c][i] += d; sc += wv(i); } b[s] = d > 0 ? c : 0; stones += d; };
  const init = [...b]; b.fill(0); init.forEach((c, s) => c && put(s, c, 1));
  if (!stones) return CELLS >> 1;
  const near = s => { const x = s % SIZE, y = s / SIZE | 0; for (let v = Math.max(0, y - 2); v <= Math.min(14, y + 2); v++) for (let u = Math.max(0, x - 2); u <= Math.min(14, x + 2); u++) if (b[v * SIZE + u]) return true; return false; };
  const heat = (s, c) => { const o = 3 - c; let v = 0; for (const i of AT[s]) { const a = n[c][i], z = n[o][i]; if (a && z) continue; v += z ? FOE[z] : SELF[a]; } return v; };
  const cand = (c, k) => { const o = []; for (let s = 0; s < CELLS; s++) if (!b[s] && near(s)) o.push([heat(s, c), s]); o.sort((p, q) => q[0] - p[0]); const r = []; for (const p of o) { if (r.length >= k) break; if (c === 1 && p[0] > 700 && banned(b, p[1], 1)) continue; r.push(p); if (p[0] >= 9e6) break; } return r; };
  const end = Date.now() + [40, 220, 1100][level], OUT = {};
  const search = (c, d, al, be) => { if (Date.now() > end) throw OUT; const L = cand(c, 9); if (!L.length) return 0; if (L[0][0] >= 9e6) return 5e6 + d; if (!d) return (c === 1 ? sc : -sc) + L[0][0] * .3;
    for (const [, s] of L) { put(s, c, 1); let v; try { v = -search(3 - c, d - 1, -be, -al); } finally { put(s, c, -1); } if (v > al) al = v; if (al >= be) break; } return al; };
  let L = cand(me, [10, 14, 14][level]); if (!L.length) { for (let s = 0; s < CELLS; s++) if (!b[s] && !banned(b, s, me)) return s; return -1; }
  if (L[0][0] >= 1e6 && !(level === 0 && L[0][0] < 9e6 && rand() < .12)) return L[0][1];
  if (level === 0) { const ok = L.filter(p => p[0] >= L[0][0] * .45); return ok[rand() * Math.min(4, ok.length) | 0][1]; }
  let best = L[0][1];
  try { for (let d = 1; d <= (level === 1 ? 2 : 9); d++) { let al = -1e9, bs = best; const cur = []; for (const [h, s] of L) { put(s, me, 1); let v; try { v = -search(3 - me, d, -1e9, -al + 1); } finally { put(s, me, -1); } v += rand() * 8; cur.push([v, s]); if (v > al) { al = v; bs = s; } } best = bs; L = cur.sort((p, q) => q[0] - p[0]); if (Math.abs(al) > 4e6) break; } } catch (e) { if (e !== OUT) throw e; }
  return best;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const { id, b, me, level } = e.data; self.postMessage({ id, m: think(b, me, level) }); };
