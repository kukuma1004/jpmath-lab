// 퍼즐의 자료와 규칙. 화면과 떼어 두어 dev/check.py가 따로 풀어 견준다.
export const ROPE = {
  goal: [[90, 90], [300, 60], [510, 100], [180, 270], [410, 260], [80, 480], [310, 440], [520, 500]],
  start: [[430, 420], [120, 420], [230, 110], [530, 250], [80, 230], [400, 90], [300, 300], [250, 520]],
  edges: [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4], [3, 5], [0, 5], [3, 6], [5, 6], [4, 6], [4, 7], [6, 7], [2, 7]],
};
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
// 엉킨 줄 번호들. 다른 말뚝 위로 지나가는 줄도 엉킨 것으로 본다
export function tangled(p, E = ROPE.edges) {
  const bad = new Set();
  E.forEach(([a, b], i) => {
    E.forEach(([c, d], j) => { if (j <= i || a === c || a === d || b === c || b === d) return; const A = p[a], B = p[b], U = p[c], V = p[d]; if (side(A, B, U) * side(A, B, V) <= 0 && side(U, V, A) * side(U, V, B) <= 0) bad.add(i), bad.add(j); });
    p.forEach((q, k) => { if (k !== a && k !== b && near(q, p[a], p[b]) < 17) bad.add(i); });
  });
  return bad;
}
export const CLOCK = { shown: [545, 505, 520], fast: 15, slow: 25, answer: 530 };
// 빵틀: 3x3 칸, 살 24자리. h r c = 가로살, v r c = 세로살
export const TRAY = { start: 'h00 h10 v00 v01 h02 h12 v02 v03 v10 v11 v12 v13 h11 h20 h21 h22'.split(' '), max: 3, want: 4 };
export const SLOTS = [...Array(4)].flatMap((_, r) => [0, 1, 2].map(c => `h${r}${c}`)).concat([0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => `v${r}${c}`)));
export function squares(set) {
  const s = new Set(set), out = [], used = new Set();
  for (let k = 1; k <= 3; k++) for (let r = 0; r + k <= 3; r++) for (let c = 0; c + k <= 3; c++) {
    const q = []; for (let i = 0; i < k; i++) q.push(`h${r}${c + i}`, `h${r + k}${c + i}`, `v${r + i}${c}`, `v${r + i}${c + k}`);
    if (q.every(x => s.has(x))) { out.push([r, c, k]); q.forEach(x => used.add(x)); }
  }
  return { list: out, spare: s.size - used.size };
}
export const trayMoved = set => TRAY.start.filter(x => !set.includes(x)).length;
export const trayDone = set => { const q = squares(set); return trayMoved(set) <= TRAY.max && q.spare === 0 && q.list.length === TRAY.want && new Set(q.list.map(x => x[2])).size === 1; };
export const ROAD = { at: { A: [80, 100], B: [300, 70], C: [520, 110], D: [165, 265], E: [430, 255], F: [80, 470], G: [300, 420], H: [520, 480] }, edges: 'AB BC AD BD BE CE DE DF DG EG EH FG GH'.split(' ') };
export const roadLeft = path => { const left = [...ROAD.edges]; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], k = left.findIndex(e => e === a + b || e === b + a); if (k < 0) return null; left.splice(k, 1); } return left; };
// 저울: 운이 아니라 재는 방법으로 가려지도록, 남은 후보가 많은 쪽으로 기운다
export function weigh(cand, L, R) { const l = cand.filter(x => L.includes(x)), r = cand.filter(x => R.includes(x)), o = cand.filter(x => !L.includes(x) && !R.includes(x)); const m = Math.max(l.length, r.length, o.length); return l.length === m ? [-1, l] : r.length === m ? [1, r] : [0, o]; }
export const LOCK = { code: [3, 1, 5], clues: [[[6, 5, 4], 0, 1], [[4, 6, 3], 0, 1], [[5, 3, 4], 0, 2], [[3, 2, 1], 1, 1]] };
export const BOAT = { load: 9, who: [['덕배', 8, 1], ['여울', 3, 1], ['반디', 2, 1], ['고양이', 1, 0], ['생선', 5, 0], ['기름통', 5, 0]] };
export function boatBad(far, on, boat) { // 건넌 뒤 남는 문제. null이면 괜찮다
  const w = on.reduce((s, i) => s + BOAT.who[i][1], 0); if (!on.length || !on.some(i => BOAT.who[i][2])) return 'row'; if (w > BOAT.load) return 'heavy';
  const f = far.map((v, i) => on.includes(i) ? 1 - v : v); for (const s of [0, 1]) { const here = i => f[i] === s; if (here(3) && here(4) && !here(0) && !here(1) && !here(2)) return 'cat'; } return null;
}
export const JUG = { cap: [12, 9, 5], goal: [6, 6, 0] };
export const pour = (a, i, j) => { const m = Math.min(a[i], JUG.cap[j] - a[j]), b = [...a]; b[i] -= m; b[j] += m; return b; };
// 종이: 6x6. 접은 차례 = [축, 접는 줄, 넘어가는 쪽]
export const FOLD = { n: 6, folds: [['x', 2, 'low'], ['x', 5, 'high'], ['y', 4, 'high']], punch: [[3, 1], [4, 2]] };
export function layers() { // 접은 자리 -> 원래 칸들
  let m = new Map(); for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) m.set(`${x},${y}`, [[x, y]]);
  for (const [ax, at, s] of FOLD.folds) { const n = new Map(); for (const [k, v] of m) { let [x, y] = k.split(',').map(Number); let t = ax === 'x' ? x : y; if (s === 'low' ? t < at : t >= at) t = 2 * at - 1 - t; const q = ax === 'x' ? `${t},${y}` : `${x},${t}`; n.set(q, [...(n.get(q) || []), ...v]); } m = n; }
  return m;
}
export const foldAnswer = () => { const m = layers(); return FOLD.punch.flatMap(([x, y]) => m.get(`${x},${y}`)).map(([x, y]) => y * 6 + x).sort((a, b) => a - b); };
export const CRATE = { n: 5, box: [[0, 0, 2, 2], [3, 1, 2, 1], [2, 1, 1, 2], [2, 3, 1, 1], [0, 2, 1, 3], [3, 2, 1, 2], [2, 4, 1, 1], [3, 0, 2, 1], [4, 3, 1, 2], [4, 2, 1, 1]], exit: [3, 3] };
export function crateFree(pos, i, x, y) { const B = CRATE.box, [, , w, h] = B[i]; if (x < 0 || y < 0 || x + w > 5 || y + h > 5) return false; return pos.every(([a, b], j) => j === i || a >= x + w || a + B[j][2] <= x || b >= y + h || b + B[j][3] <= y); }
export function crateSolve(start) { // 가장 적은 차례
  const B = CRATE.box, key = p => { const g = Array(25).fill(0); p.forEach(([x, y], i) => { for (let b = 0; b < B[i][3]; b++) for (let a = 0; a < B[i][2]; a++) g[(y + b) * 5 + x + a] = i ? B[i][2] * 3 + B[i][3] : 9; }); return String.fromCharCode(...g.map(v => v + 48)); };
  const from = new Map([[key(start), null]]); let fr = [start]; if (start[0][0] === 3 && start[0][1] === 3) return [start];
  while (fr.length) { const nx = []; for (const p of fr) for (let i = 0; i < B.length; i++) { const seen = new Set([p[i] + '']), st = [p[i]]; while (st.length) { const [a, b] = st.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + dx, y = b + dy; if (seen.has(x + ',' + y) || !crateFree(p, i, x, y)) continue; seen.add(x + ',' + y); st.push([x, y]); const q = p.map(v => v); q[i] = [x, y]; const k = key(q); if (from.has(k)) continue; from.set(k, p); if (!i && x === 3 && y === 3) { const r = [q]; let c = p; while (c) { r.unshift(c); c = from.get(key(c)); } return r; } nx.push(q); } } } fr = nx; }
  return null;
}
export const TALK = {
  who: ['덕배', '은초', '보름', '무진'], say: ['나도 은초 할머니도 안 갖고 있었소.', '덕배 아니면 보름이가 갖고 있었어.', '무진 아저씨가 갖고 있었어요.', '나는 안 갖고 있었네.'],
  ok: [k => k !== 0 && k !== 1, k => k === 0 || k === 2, k => k === 3, k => k !== 3], answer: { key: 2, liar: 2 },
};
export const LIGHT = { n: 7, src: [-1, 5, 0], out: [7, 1], glass: [8, 11, 18], at: [10, 2, 29, 15, 16, 22, 24, 30, 1, 20, 41], goal: 1505, start: 0b01101001110 };
export function beam(m) { // m[i]=1이면 ／, 0이면 ＼
  let [x, y, d] = LIGHT.src; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], pts = [[x, y]], cells = []; let n = 0;
  while (n++ < 200) { x += D[d][0]; y += D[d][1]; if (x < 0 || y < 0 || x > 6 || y > 6) { pts.push([x, y]); break; } const c = y * 7 + x; cells.push(c); const i = LIGHT.at.indexOf(c); if (i >= 0) { pts.push([x, y]); d = m[i] ? [3, 2, 1, 0][d] : [1, 0, 3, 2][d]; } }
  return { pts, end: [x, y], lit: LIGHT.glass.map(g => cells.includes(g)) };
}
export const bits = v => LIGHT.at.map((_, i) => v >> i & 1);
export const lightDone = m => { const b = beam(m); return b.lit.every(Boolean) && b.end[0] === LIGHT.out[0] && b.end[1] === LIGHT.out[1]; };
