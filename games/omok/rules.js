// 오목 규칙. 칸 번호 = y*15+x (x는 오른쪽, y는 위). 1 흑, 2 백. 먼저 두는 흑만 삼삼을 못 둔다.
export const SIZE = 15, CELLS = SIZE * SIZE, DIR = [[1, 0], [0, 1], [1, 1], [1, -1]];
const on = (x, y) => x >= 0 && x < SIZE && y >= 0 && y < SIZE;
export const newGame = () => ({ b: new Uint8Array(CELLS), turn: 1, log: [] });

// s를 지나는 한 방향의 줄. 0 빈칸, 1 내 돌, 2 막힘
function line(b, s, c, [dx, dy]) { const x = s % SIZE, y = s / SIZE | 0, o = []; for (let k = -5; k <= 5; k++) { const u = x + dx * k, v = y + dy * k; o.push(on(u, v) ? (b[v * SIZE + u] === 0 ? 0 : b[v * SIZE + u] === c ? 1 : 2) : 2); } return o; }
const fiveAt = L => { let n = 0; for (const v of L) { n = v === 1 ? n + 1 : 0; if (n >= 5) return true; } return false; };
const winsNext = L => { let n = 0; for (let i = 0; i < L.length; i++) if (!L[i]) { L[i] = 1; if (fiveAt(L)) n++; L[i] = 0; } return n; };
const straight = L => { for (let i = 0; i + 5 < L.length; i++) if (!L[i] && L[i + 1] === 1 && L[i + 2] === 1 && L[i + 3] === 1 && L[i + 4] === 1 && !L[i + 5]) return true; return false; };
const openThree = L => { if (winsNext(L)) return false; for (let i = 0; i < L.length; i++) if (!L[i]) { L[i] = 1; const ok = straight(L); L[i] = 0; if (ok) return true; } return false; };

// 돌이 이미 놓인 s에서 그 색이 만든 모양: 방향마다 five·four·three
export function shapes(b, s) { const c = b[s], o = { five: 0, four: 0, three: 0 }; for (const d of DIR) { const L = line(b, s, c, d); if (fiveAt(L)) o.five++; else if (winsNext(L)) o.four++; else if (openThree(L)) o.three++; } return o; }
export function banned(b, s, c) { if (c !== 1 || b[s]) return false; b[s] = 1; const h = shapes(b, s); b[s] = 0; return !h.five && h.three >= 2; }
export function winLine(b, s) { const c = b[s], x = s % SIZE, y = s / SIZE | 0; let best = null; for (const [dx, dy] of DIR) { const o = [s]; for (const k of [1, -1]) for (let u = x + dx * k, v = y + dy * k; on(u, v) && b[v * SIZE + u] === c; u += dx * k, v += dy * k) k > 0 ? o.push(v * SIZE + u) : o.unshift(v * SIZE + u); if (o.length >= 5 && (!best || o.length > best.cells.length)) best = { cells: o, d: [dx, dy] }; } return best; }
export function play(g, s) { if (g.b[s] || banned(g.b, s, g.turn)) return null; g.b[s] = g.turn; g.log.push(s); g.turn = 3 - g.turn; const h = shapes(g.b, s); return { ...h, win: h.five ? winLine(g.b, s) : null, full: g.log.length === CELLS }; }
export function undo(g) { const s = g.log.pop(); if (s === undefined) return -1; g.b[s] = 0; g.turn = 3 - g.turn; return s; }

// 이긴 줄을 직선의 식으로. 원점은 판 한가운데(천원).
export function equation(w) { const h = SIZE >> 1, x = w.cells[0] % SIZE - h, y = (w.cells[0] / SIZE | 0) - h, [dx, dy] = w.d; if (!dx) return `x = ${sg(x)}`; if (!dy) return `y = ${sg(y)}`; const m = dy / dx, k = y - m * x; return `y = ${m < 0 ? '−' : ''}x${k ? (k > 0 ? ' + ' : ' − ') + Math.abs(k) : ''}`; }
const sg = v => v < 0 ? '−' + -v : '' + v;
