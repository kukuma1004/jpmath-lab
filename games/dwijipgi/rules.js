// 뒤집기(오델로) 규칙. 화면을 모른다. 칸 번호 = 줄*8+칸, 먼저 두는 쪽이 1
export const N = 8, CELLS = 64;
const RAY = Array.from({ length: 64 }, (_, s) => { const o = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (dx || dy) { const L = []; let x = s % 8 + dx, y = (s >> 3) + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { L.push(y * 8 + x); x += dx; y += dy; } if (L.length > 1) o.push(L); } return o; });
export function newGame() { const b = new Uint8Array(64); b[27] = b[36] = 2; b[28] = b[35] = 1; return { b, turn: 1, log: [], over: false }; }
export function flips(b, s, c) { if (b[s]) return []; const o = []; for (const L of RAY[s]) { let k = 0; while (k < L.length && b[L[k]] === 3 - c) k++; if (k && k < L.length && b[L[k]] === c) for (let i = 0; i < k; i++) o.push(L[i]); } return o; }
export function moves(b, c) { const o = []; for (let s = 0; s < 64; s++) if (!b[s] && flips(b, s, c).length) o.push(s); return o; }
export const count = b => { const n = [0, 0, 0]; for (const v of b) n[v]++; return n; };
// 두면 뒤집힌 칸들, 상대가 둘 곳이 없어 건너뛰었는지(pass), 끝났는지(over)를 준다. 못 두는 칸이면 null
export function play(g, s) {
  const c = g.turn, f = g.over ? [] : flips(g.b, s, c); if (!f.length) return null; g.b[s] = c; for (const k of f) g.b[k] = c; g.log.push({ s, f, c });
  let pass = false; g.turn = 3 - c; if (!moves(g.b, g.turn).length) { g.turn = c; if (moves(g.b, c).length) pass = true; else g.over = true; } return { s, f, c, pass, over: g.over };
}
export function undo(g) { const m = g.log.pop(); if (!m) return null; g.b[m.s] = 0; for (const k of m.f) g.b[k] = 3 - m.c; g.turn = m.c; g.over = false; return m; }
