// 2부와 3부 퍼즐의 자료와 규칙
export const GLYPH = { words: ['고등어', '등대', '모래', '모자', '자두'], sign: { 고: 0, 등: 1, 어: 2, 대: 3, 모: 4, 래: 5, 자: 6, 두: 7 }, rows: [3, 0, 4, 1, 2], ask: '고래', tiles: ['두', '고', '대', '래', '어', '모', '등', '자'] };
export const DICE = { top: 2, side: [[3, 1], [4, 1], [6, 2]], answer: 19 };
// 이름표: 0 조개, 1 소라, 2 섞임. 셋 다 틀린 경우는 두 가지뿐
export const LABEL = { cases: [[1, 2, 0], [2, 0, 1]] };
export function openBox(i) { return i === 2 ? { item: 0, cand: [LABEL.cases[0]] } : { item: i === 0 ? 1 : 0, cand: LABEL.cases }; }
export const HOP = { n: 5, g: [2, 2, 2, 4, 2, 1, 4, 4, 2, 1, 1, 3, 3, 3, 1, 4, 3, 1, 2, 2, 1, 3, 3, 3, 1] };
export const hopTo = p => { const n = HOP.g[p], x = p % 5, y = p / 5 | 0; return [[n, 0], [-n, 0], [0, n], [0, -n]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < 5 && b < 5).map(([a, b]) => b * 5 + a); };
// 모빌: 고리 0·1은 왼쪽 막대, 2·3은 오른쪽 막대, 4는 큰 막대에 바로
export const MOB = { w: [1, 2, 3, 4, 6], p: 3, q: 3, r: 1, a: [1, 2], b: [3, 1] };
export function mobTilt(h) { const w = h.map(i => i < 0 ? 0 : MOB.w[i]), A = w[1] * MOB.a[1] - w[0] * MOB.a[0], B = w[3] * MOB.b[1] - w[2] * MOB.b[0]; return [MOB.q * (w[2] + w[3]) + MOB.r * w[4] - MOB.p * (w[0] + w[1]), A, B]; }
export const mobDone = h => h.every(i => i >= 0) && new Set(h).size === 5 && mobTilt(h).every(v => v === 0);
const PK = [[0, 1, 2, 6, 12], [3, 8, 9, 14], [4, 5, 10, 11, 17], [7, 13, 19], [15, 16, 20, 21, 22], [18, 24, 25, 26], [23, 27, 28, 29]];
export const PACK = { w: 6, h: 5, home: PK.map(p => [Math.min(...p.map(c => c % 6)), Math.min(...p.map(c => c / 6 | 0))]), pcs: PK.map(p => { const x = Math.min(...p.map(c => c % 6)), y = Math.min(...p.map(c => c / 6 | 0)); return p.map(c => [c % 6 - x, (c / 6 | 0) - y]); }) };
export const packFits = (pos, i, x, y) => { const used = new Set(pos.flatMap((q, j) => q && j !== i ? PACK.pcs[j].map(([a, b]) => (q[1] + b) * 6 + q[0] + a) : [])); return PACK.pcs[i].every(([a, b]) => x + a >= 0 && x + a < 6 && y + b >= 0 && y + b < 5 && !used.has((y + b) * 6 + x + a)); };
// 굴리는 상자: 빨간 면 0위 1바닥 2왼 3오 4아래쪽 5위쪽
export const ROLL = { n: 4, hole: [2, 6, 9], goal: 15 };
const RM = { '1,0': [3, 2, 0, 1, 4, 5], '-1,0': [2, 3, 1, 0, 4, 5], '0,1': [4, 5, 2, 3, 1, 0], '0,-1': [5, 4, 2, 3, 0, 1] };
export function roll(p, f, dx, dy) { const x = p % 4 + dx, y = (p / 4 | 0) + dy; if (x < 0 || y < 0 || x > 3 || y > 3 || ROLL.hole.includes(y * 4 + x)) return null; return [y * 4 + x, RM[dx + ',' + dy][f]]; }
export const LAMP = { start: 34778 };
export const lampPress = (m, i) => { const x = i % 4, y = i >> 2; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < 4 && y + b >= 0 && y + b < 4) m ^= 1 << (y + b) * 4 + x + a; return m; };
export const LINE = { who: ['덕배', '은초', '보름', '무진', '반디'], start: [0, 2, 3, 1, 4], clue: ['무진은 덕배 바로 뒤에 섰어요', '보름과 반디 사이에는 딱 한 사람', '반디는 은초보다 앞에 섰어요', '덕배는 보름보다 뒤에 섰어요'], ok: [p => p.indexOf(3) === p.indexOf(0) + 1, p => Math.abs(p.indexOf(2) - p.indexOf(4)) === 2, p => p.indexOf(4) < p.indexOf(1), p => p.indexOf(0) > p.indexOf(2)], answer: [4, 1, 2, 0, 3] };
export const WIRE = { n: 6, ends: [[0, 29], [7, 16], [10, 21], [25, 6], [35, 18]], sol: [[0, 1, 2, 3, 4, 5, 11, 17, 23, 29], [7, 8, 14, 20, 26, 27, 28, 22, 16], [10, 9, 15, 21], [25, 19, 13, 12, 6], [35, 34, 33, 32, 31, 30, 24, 18]] };
export const next6 = (a, b) => Math.abs(a % 6 - b % 6) + Math.abs((a / 6 | 0) - (b / 6 | 0)) === 1;
export const wireDone = p => p.every((q, i) => q.length > 1 && WIRE.ends[i].includes(q[0]) && WIRE.ends[i].includes(q.at(-1)) && q[0] !== q.at(-1)) && new Set(p.flat()).size === 36 && p.flat().length === 36;
export const CAKE = { r: 222, berry: [[136, 208], [200, 424], [216, 152], [400, 456], [296, 288], [400, 216], [480, 312]], sol: [[224, 18], [348, 150], [108, 258]] };
export const chord = ([a, b]) => [a, b].map(t => [300 + CAKE.r * Math.cos(t * Math.PI / 180), 300 + CAKE.r * Math.sin(t * Math.PI / 180)]);
export function cakeSign(lines, [x, y]) { return lines.map(l => { const [p, q] = chord(l), d = ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0])) / Math.hypot(q[0] - p[0], q[1] - p[1]); return Math.abs(d) < 13 ? 0 : Math.sign(d); }); }
export const cakeDone = lines => { if (lines.length !== 3) return false; const s = CAKE.berry.map(b => cakeSign(lines, b)); return s.every(v => !v.includes(0)) && new Set(s.map(String)).size === 7; };
// 물길: 위1 오른2 아래4 왼8
export const PIPE = (() => { let s = 77; const R = () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296), m = Array(36).fill(0), seen = new Set([0]), st = [0]; m[0] = 8; while (seen.size < 36) { const i = R() < .72 ? st.length - 1 : R() * st.length | 0, c = st[i], x = c % 6, y = c / 6 | 0, o = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]].filter(([a, b]) => x + a >= 0 && x + a < 6 && y + b >= 0 && y + b < 6 && !seen.has((y + b) * 6 + x + a)); const deg = v => [1, 2, 4, 8].filter(k => v & k).length; if (!o.length || deg(m[c]) > 2) { st.splice(i, 1); if (!st.length) st.push(...[...seen].filter(v => deg(m[v]) < 4)); continue; } const [a, b, p, q] = o[R() * o.length | 0], d = (y + b) * 6 + x + a; m[c] |= p; m[d] |= q; seen.add(d); st.push(d); } m[35] |= 2; const turn = m.map(() => R() * 4 | 0); return { sol: m, start: m.map((v, i) => { for (let k = 0; k < turn[i]; k++) v = (v << 1 | v >> 3) & 15; return v; }) }; })();
export const spin4 = v => (v << 1 | v >> 3) & 15;
export function pipeFlow(m) { const wet = new Set(); if (!(m[0] & 8)) return { wet, leak: true }; const st = [0]; wet.add(0); let leak = false; while (st.length) { const c = st.pop(), x = c % 6, y = c / 6 | 0; for (const [a, b, p, q] of [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]) { if (!(m[c] & p) || c === 0 && p === 8 || c === 35 && p === 2) continue; const X = x + a, Y = y + b, d = Y * 6 + X; if (X < 0 || Y < 0 || X > 5 || Y > 5 || !(m[d] & q)) { leak = true; continue; } if (!wet.has(d)) { wet.add(d); st.push(d); } } } return { wet, leak }; }
export const pipeDone = m => { const f = pipeFlow(m); return !f.leak && f.wet.size === 36 && !!(m[35] & 2); };

// 3부
export const NONO = ['.#.#.....', '..#......', '..#......', '.####...#', '######.##', '#.#######', '########.', '.######..', '..####...'];
const runs = s => { const r = s.split('.').filter(Boolean).map(v => v.length); return r.length ? r : [0]; };
export const nonoRow = NONO.map(runs), nonoCol = [...Array(9)].map((_, c) => runs(NONO.map(r => r[c]).join('')));
export const nonoDone = c => { const g = [...Array(9)].map((_, r) => c.slice(r * 9, r * 9 + 9).map(v => v === 1 ? '#' : '.').join('')); return nonoRow.every((q, r) => q + '' === runs(g[r]) + '') && nonoCol.every((q, k) => q + '' === runs(g.map(r => r[k]).join('')) + ''); };
export const nonoLine = (c, r, k) => r >= 0 ? runs(c.slice(r * 9, r * 9 + 9).map(v => v === 1 ? '#' : '.').join('')) + '' === nonoRow[r] + '' : runs([...Array(9)].map((_, i) => c[i * 9 + k] === 1 ? '#' : '.').join('')) + '' === nonoCol[k] + '';
export const GLASS = { star: [8, 11, 19, 22, 23], pl: [[0, 7, 8, 11, 14, 16, 19, 20, 22, 23], [1, 3, 5, 8, 11, 15, 19, 20, 22, 23], [3, 7, 8, 11, 12, 17, 18, 19, 22, 23, 24]], start: [1, 3, 2] };
export const rot5 = (c, k) => { for (let i = 0; i < k; i++) c = c % 5 * 5 + 4 - (c / 5 | 0); return c; };
export const glassSee = r => { const h = GLASS.pl.map((p, i) => new Set(p.map(c => rot5(c, r[i])))); return [...Array(25).keys()].filter(c => h.every(s => s.has(c))); };
export const glassDone = r => { const s = glassSee(r); return GLASS.star.every(c => s.includes(c)); };
export const GEAR = { motor: [110, 300, 50], bell: [490, 300, 50], peg: [[230, 300], [370, 300], [180.7, 215.7], [419.3, 215.7], [300, 164], [300, 400]], tray: [70, 70, 60, 60, 45] };
export const gearHit = (pos, i, k) => { const [x, y] = GEAR.peg[k], r = GEAR.tray[i], all = [GEAR.motor, GEAR.bell, ...pos.flatMap((q, j) => q >= 0 && j !== i ? [[...GEAR.peg[q], GEAR.tray[j]]] : [])]; return all.some(([a, b, c]) => Math.hypot(a - x, b - y) < r + c - 2); };
export function gearSpin(pos) { // 도는 쪽과 빠르기. 0은 멈춤
  const g = [GEAR.motor, GEAR.bell, ...pos.map((q, j) => q >= 0 ? [...GEAR.peg[q], GEAR.tray[j]] : null)], v = g.map(() => 0); v[0] = 1; const st = [0]; let jam = false;
  while (st.length) { const a = st.pop(); g.forEach((q, b) => { if (!q || b === a || Math.abs(Math.hypot(q[0] - g[a][0], q[1] - g[a][1]) - q[2] - g[a][2]) > 1.5) return; const w = -v[a] * g[a][2] / q[2]; if (!v[b]) { v[b] = w; st.push(b); } else if (v[b] * w < 0) jam = true; }); }
  return { v, jam, bell: v[1] };
}
export const gearDone = p => { const s = gearSpin(p); return !s.jam && s.bell > 0; };
export const SAND = { cap: [4, 7], goal: 9 };
export const sandRun = s => { const m = Math.min(...[s.a, s.b].filter(v => v > 0)); return m === Infinity ? null : { a: Math.max(0, s.a - m), b: Math.max(0, s.b - m), t: s.t + m }; };
// 조개 세모: 줄 r, 칸 c (줄마다 반 칸씩 밀림)
export const FLIP = { start: [[2, 3], [3, 2], [3, 3], [4, 2], [4, 3], [4, 4], [5, 1], [5, 2], [5, 3], [5, 4]].map(v => v + ''), max: 3 };
export const flipXY = k => { const [r, c] = k.split(',').map(Number); return [70 + c * 74 + r % 2 * 37 - 37 + 8, 78 + r * 64]; };
export const FSLOT = [...Array(8)].flatMap((_, r) => [...Array(7)].map((_, c) => r + ',' + c)).filter(k => { const [x] = flipXY(k); return x > 60 && x < 540; });
export const flipDone = s => { const p = s.map(flipXY).sort((a, b) => a[1] - b[1] || a[0] - b[0]), y0 = p[0][1], x0 = p[0][0]; let i = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++, i++) if (Math.abs(p[i][1] - y0 - r * 64) > 1 || Math.abs(p[i][0] - x0 - r * 37 - c * 74) > 1) return false; return FLIP.start.filter(k => !s.includes(k)).length <= FLIP.max; };
export const FIELD = { n: 6, num: { 7: 6, 3: 5, 16: 4, 5: 2, 25: 8, 20: 3, 29: 4, 28: 2, 33: 2 }, sol: [[0, 0, 3, 2], [3, 0, 1, 5], [4, 0, 1, 4], [5, 0, 1, 2], [0, 2, 2, 4], [2, 2, 1, 3], [5, 2, 1, 4], [4, 4, 1, 2], [2, 5, 2, 1]] };
export const cellsOf = ([x, y, w, h]) => [...Array(w * h)].map((_, i) => (y + (i / w | 0)) * 6 + x + i % w);
export const fieldOk = r => { const n = cellsOf(r).filter(c => FIELD.num[c]); return n.length === 1 && FIELD.num[n[0]] === r[2] * r[3]; };
export const fieldDone = R => R.every(fieldOk) && R.reduce((s, r) => s + r[2] * r[3], 0) === 36 && new Set(R.flatMap(cellsOf)).size === 36;
export const BEAM = { fix: 1, answer: [1, 3, 5, 0, 2, 4] };
export const beamClash = c => { const o = []; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const x = Math.abs(c[i] % 6 - c[j] % 6), y = Math.abs((c[i] / 6 | 0) - (c[j] / 6 | 0)); if (!x || !y || x === y) o.push([c[i], c[j]]); } return o; };
export const SHELL = { conch: 4, star: 6, clam: 1 }; // 불가사리 2 = 소라 3, 소라 1 + 불가사리 1 = 조개 10
export const BRIDGE = { isl: [[1, 0, 1], [1, 2, 4], [1, 4, 6], [1, 6, 4], [3, 0, 1], [3, 2, 2], [3, 6, 2], [5, 0, 2], [5, 4, 6], [5, 6, 2]], sol: [[0, 1, 1], [1, 5, 1], [1, 2, 2], [2, 8, 2], [2, 3, 2], [3, 6, 2], [4, 5, 1], [7, 8, 2], [8, 9, 2]] };
export const bridgeEdges = (() => { const I = BRIDGE.isl, o = []; I.forEach((a, i) => { for (const [x, y] of [[1, 0], [0, 1]]) { let b = -1, d = 99; I.forEach((q, j) => { const k = x ? q[0] - a[0] : q[1] - a[1]; if (j !== i && (x ? q[1] === a[1] : q[0] === a[0]) && k > 0 && k < d) d = k, b = j; }); if (b >= 0) o.push([i, b]); } }); return o; })();
export const bridgeCross = (e, f) => { const I = BRIDGE.isl, [a, b] = e.map(i => I[i]), [c, d] = f.map(i => I[i]), H = a[1] === b[1]; if (H === (c[1] === d[1])) return false; const [h0, h1, v0, v1] = H ? [a, b, c, d] : [c, d, a, b]; return v0[0] > h0[0] && v0[0] < h1[0] && h0[1] > v0[1] && h0[1] < v1[1]; };
export function bridgeDone(n) { const I = BRIDGE.isl, sum = I.map((_, i) => bridgeEdges.reduce((s, e, k) => s + (e.includes(i) ? n[k] : 0), 0)); if (sum.some((v, i) => v !== I[i][2])) return false; const seen = new Set([0]), st = [0]; while (st.length) { const u = st.pop(); bridgeEdges.forEach((e, k) => { if (n[k] && e.includes(u)) { const o = e[0] === u ? e[1] : e[0]; if (!seen.has(o)) seen.add(o), st.push(o); } }); } return seen.size === I.length; }
export const NIGHT = { who: [['여울', 1], ['반디', 2], ['은초', 6], ['덕배', 8]], max: 15 };
export const SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011']; // 위 왼위 오위 가운데 왼아래 오아래 아래
export const SUM = { start: [3, 5, 4] };
export const sumStart = SUM.start.flatMap((d, i) => [...SEG[d]].flatMap((v, k) => v === '1' ? [i * 7 + k] : [])).concat(21);
export const sumRead = s => { const d = [0, 1, 2].map(i => SEG.indexOf([...Array(7)].map((_, k) => s.includes(i * 7 + k) ? '1' : '0').join(''))); return { d, plus: s.includes(21) }; };
export const sumDone = s => { const { d, plus } = sumRead(s); return d.every(v => v >= 0) && (plus ? d[0] + d[1] : d[0] - d[1]) === d[2] && sumStart.filter(k => !s.includes(k)).length === 1; };
export const STAR = { sides: [[0, 1, 2], [2, 3, 4], [4, 5, 0]], sum: 10 };
export const starDone = a => a.every(v => v > 0) && new Set(a).size === 6 && STAR.sides.every(s => s.reduce((t, i) => t + a[i], 0) === STAR.sum);
export const swapMove = (s, i) => { const d = s[i], e = s.indexOf(0); if (!d) return null; const k = (e - i) * d; if (k === 1 || k === 2 && s[i + d] === -d) { const q = [...s]; q[e] = d; q[i] = 0; return q; } return null; };
export const WHALE = { n: 8, rock: [8, 11, 12, 13, 20, 23, 29, 43, 47], start: 56, gate: 1 };
export function whaleGo(p, dx, dy) { let x = p % 8, y = p / 8 | 0; const path = [p]; for (;;) { const X = x + dx, Y = y + dy; if (X === 8 && Y === WHALE.gate) return { p: 64, path }; if (X < 0 || Y < 0 || X > 7 || Y > 7 || WHALE.rock.includes(Y * 8 + X)) break; x = X; y = Y; path.push(y * 8 + x); } return { p: y * 8 + x, path }; }
// 가장 짧은 풀이 찾기 (풀이 보기용)
export function bfs(start, nexts, goal, key = String) { const from = new Map([[key(start), null]]), q = [start]; for (let i = 0; i < q.length; i++) { const s = q[i]; if (goal(s)) { const o = []; let c = s; while (c != null) { o.unshift(c); c = from.get(key(c)); } return o; } for (const n of nexts(s)) if (!from.has(key(n))) { from.set(key(n), s); q.push(n); } } return null; }
