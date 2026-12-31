// 4·5·6부 퍼즐의 규칙. 자료(logic3.js)와 떼어 두어 새 문제를 찾을 때도 같은 규칙을 쓴다.
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const range = n => [...Array(n).keys()];

// 겹친 편지: 기울어진 네모끼리 겹치는 깊이 (0보다 작으면 떨어진 거리)
export const corners = ([x, y, r, w, h]) => { const a = r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c - j * h / 2 * s, y + i * w / 2 * s + j * h / 2 * c]); };
export function overlap(p, q) { const A = corners(p), B = corners(q); let m = 1e9; for (const r of [p[2], p[2] + 90, q[2], q[2] + 90]) { const x = Math.cos(r * Math.PI / 180), y = Math.sin(r * Math.PI / 180), f = P => { const v = P.map(k => k[0] * x + k[1] * y); return [Math.min(...v), Math.max(...v)]; }, [a, b] = f(A), [c, d] = f(B); m = Math.min(m, Math.min(b, d) - Math.max(a, c)); } return m; }
export const covered = (env, gone, i) => env.some((e, j) => j > i && !gone.includes(j) && overlap(env[i], e) > 0);

// 매듭: 줄이 지나는 차례대로 [교차점, 위인가]. 색칠 행렬의 행렬식이 1이면 풀리는 끈
export function knotDet(seq) { const n = seq.length / 2, under = seq.map((s, i) => s[1] ? -1 : i).filter(i => i >= 0); if (!n) return 1; const arcAt = i => { const k = under.findIndex(u => u >= i); return k < 0 ? 0 : k; }; const M = range(n).map(() => Array(n).fill(0)); seq.forEach(([c, over], i) => { if (over) M[c][arcAt(i)] += 2; else { const k = under.indexOf(i); M[c][k] -= 1; M[c][(k + 1) % n] -= 1; } }); const A = M.slice(1).map(r => r.slice(1)); let det = 1; const m = n - 1; for (let i = 0; i < m; i++) { let p = i; for (let r = i; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; if (Math.abs(A[p][i]) < 1e-9) return 0; if (p !== i) [A[p], A[i]] = [A[i], A[p]], det = -det; det *= A[i][i]; for (let r = i + 1; r < m; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < m; c++) A[r][c] -= f * A[i][c]; } } return Math.round(Math.abs(det)); }

// 돌아간 사진: 손잡이 k를 누르면 둘레 네 칸이 시계 방향으로 한 칸씩
export const twist = (s, k) => { const a = (k >> 1) * 3 + k % 2, q = [a, a + 1, a + 4, a + 3], t = [...s]; q.forEach((c, i) => { t[q[(i + 1) % 4]] = s[c]; }); return t; };

// 소포: 전개도 위 0, 왼 1, 앞 2, 오른 3, 뒤 4, 아래 5. 변은 위 0 오른 1 아래 2 왼 3
export const GLUE = { '1,1': [2, 3], '2,1': [3, 3], '3,1': [4, 3], '4,1': [1, 3], '0,2': [2, 0], '0,3': [1, 0], '0,1': [3, 0], '0,0': [4, 0], '5,0': [2, 2], '5,3': [1, 2], '5,1': [3, 2], '5,2': [4, 2] };
for (const [k, [f, s]] of Object.entries(GLUE)) GLUE[f + ',' + s] = k.split(',').map(Number);
export const ends = (type, r) => (type === 's' ? [0, 2] : [0, 1]).map(v => (v + r) % 4);
export function parcelLoop(types, rot) { const E = types.map((t, i) => ends(t, rot[i])); for (let f = 0; f < 6; f++) for (const s of E[f]) { const [g, u] = GLUE[f + ',' + s]; if (!E[g].includes(u)) return 0; } let f = 0, s = E[0][1], n = 0; do { const [g, u] = GLUE[f + ',' + s]; f = g; s = E[g].find(v => v !== u); n++; } while (f !== 0 && n < 9); return n; }

// 자루 밀기. 벽은 글자판 '#'
export function pushGo(L, st, d) { const [dx, dy] = DIR[d], w = L.w, wall = p => L.map[p] === '#', a = st.me + dx + dy * w; if (wall(a)) return null; if (!st.box.includes(a)) return { me: a, box: st.box }; const b = a + dx + dy * w; if (wall(b) || st.box.includes(b)) return null; return { me: a, box: st.box.map(v => v === a ? b : v) }; }
export const pushDone = (L, st) => st.box.every(b => L.goal.includes(b));

// 병이 떠가는 길. 화살표 0→ 1↓ 2← 3↑
export function drift(L, i) { const path = [i], seen = new Set([i]); let x = i % L.n, y = i / L.n | 0; for (;;) { const c = y * L.n + x; if (c === L.goal) return { path, end: 'goal' }; const [a, b] = DIR[L.g[c]]; x += a; y += b; if (x < 0 || y < 0 || x >= L.n || y >= L.n) return { path, end: 'out', to: [x, y] }; const n = y * L.n + x; path.push(n); if (seen.has(n)) return { path, end: 'loop' }; seen.add(n); } }

export const inTri = (t, p) => { const s = range(3).map(i => { const a = t[i], b = t[(i + 1) % 3]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }); return s.every(v => v > 0) || s.every(v => v < 0); };

// 암초: 이웃 여덟 칸
export const around = (n, i) => { const x = i % n, y = i / n | 0, o = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && y + b >= 0 && x + a < n && y + b < n) o.push((y + b) * n + x + a); return o; };

// 배 시간표: [가, 나, [떠나는 분], 걸리는 분]
export function sail(R, at, t, to) { const r = R.find(r => r[0] === at && r[1] === to || r[1] === at && r[0] === to); if (!r) return null; let h = Math.floor(t / 60); for (;; h++) for (const m of r[2]) if (h * 60 + m >= t) return { dep: h * 60 + m, arr: h * 60 + m + r[3] }; }

// 되풀이 노 젓기: 카드 F 앞으로, L 왼쪽 돌기, R 오른쪽 돌기, J 두 칸 앞으로
export function rowRun(L, cards, max = 48) { let { x, y, d } = L.start; const path = [[x, y, d]]; for (let i = 0; i < max; i++) { const c = cards[i % cards.length]; if (c === 'L') d = (d + 3) % 4; else if (c === 'R') d = (d + 1) % 4; else for (let k = 0; k < (c === 'J' ? 2 : 1); k++) { const X = x + DIR[d][0], Y = y + DIR[d][1]; if (X < 0 || Y < 0 || X >= L.n || Y >= L.n || L.rock.includes(Y * L.n + X)) { path.push([X, Y, d]); return { path, end: 'crash' }; } x = X; y = Y; if (c === 'J' && !k) path.push([x, y, d]); if (y * L.n + x === L.goal) { path.push([x, y, d]); return { path, end: 'goal' }; } } path.push([x, y, d]); } return { path, end: 'long' }; }

// 산호 둘레: 변 번호. 가로 h = r*n+c (r 0..n), 세로 v = (n+1)*n + r*(n+1)+c
export const cellEdges = (n, i) => { const r = i / n | 0, c = i % n, V = (n + 1) * n; return [r * n + c, V + r * (n + 1) + c + 1, (r + 1) * n + c, V + r * (n + 1) + c]; };
export const edgeEnds = (n, e) => { const V = (n + 1) * n; if (e < V) { const r = e / n | 0, c = e % n; return [r * (n + 1) + c, r * (n + 1) + c + 1]; } const k = e - V, r = k / (n + 1) | 0, c = k % (n + 1); return [r * (n + 1) + c, (r + 1) * (n + 1) + c]; };
export function fenceDone(L, on) { const set = new Set(on); if (!on.length) return false; for (const [i, v] of Object.entries(L.num)) if (cellEdges(L.n, +i).filter(e => set.has(e)).length !== v) return false; const at = {}; for (const e of on) for (const p of edgeEnds(L.n, e)) (at[p] ||= []).push(e); if (Object.values(at).some(v => v.length !== 2)) return false; let e = on[0], p = edgeEnds(L.n, e)[0], n = 0; do { p = edgeEnds(L.n, e).find(q => q !== p); e = at[p].find(q => q !== e); n++; } while (e !== on[0] && n < 99); return n === on.length; }

// 두 그림자: h[y*4+x] 높이
export const shades = (h, n = 4) => ({ front: range(n).map(x => Math.max(...range(n).map(y => h[y * n + x]))), side: range(n).map(y => Math.max(...range(n).map(x => h[y * n + x]))) });

// 거울 배: 두 배가 함께, 오른쪽 배는 좌우가 반대로
export function twinGo(L, s, d) { const [dx, dy] = DIR[d], go = (p, a, b, rock) => { const x = p % L.w + a, y = (p / L.w | 0) + b; return x < 0 || y < 0 || x >= L.w || y >= L.h || rock.includes(y * L.w + x) ? p : y * L.w + x; }; const n = [go(s[0], dx, dy, L.rock[0]), go(s[1], -dx, dy, L.rock[1])]; return n[0] === s[0] && n[1] === s[1] ? null : n; }

// 물통: 물은 열린 관 가운데 물이 넘어갈 높이가 가장 낮은 쪽으로 먼저 간다
export function fillOrder(L) { const seen = [], top = p => Math.max(p.at, p.over || 0); let c = L.from; for (let k = 0; k < 20; k++) { const o = L.pipe.filter(p => p.a === c && !p.shut).sort((p, q) => top(p) - top(q))[0]; seen.push([c, o ? top(o) : null]); if (!o) return seen; c = o.b; } return seen; }

export const flipTop = (s, k) => [...s.slice(0, k + 1).reverse(), ...s.slice(k + 1)]; // s[0]이 맨 위, 위에서 k+1장을 뒤집기

// 사다리: 가로줄 [칸, 층]
export function climb(n, rows, bars, i) { const path = [[i, -1]]; for (let r = 0; r < rows; r++) { const a = bars.find(b => b[1] === r && (b[0] === i || b[0] === i - 1)); if (a) { path.push([i, r]); i = a[0] === i ? i + 1 : i - 1; path.push([i, r]); } } path.push([i, rows]); return { end: i, path }; }
export const barFits = (bars, [c, r]) => !bars.some(b => b[1] === r && Math.abs(b[0] - c) <= 1);

// 윷판. 바깥 0~19(0은 날 자리 앞 참먹이), 안길 20~28. 모퉁이와 한가운데에 딱 서면 지름길
const A1 = [5, 20, 21, 22, 23, 24, 15, 16, 17, 18, 19, 0], B1 = [10, 25, 26, 22, 27, 28, 0], C1 = [22, 27, 28, 0];
export function yutRoute(at) { if (at === 5) return A1; if (at === 10) return B1; if (at === 22) return C1; if (at >= 25 && at < 27) return B1.slice(B1.indexOf(at)); if (at >= 27) return C1.slice(C1.indexOf(at)); if (at === 20 || at === 21 || at === 23 || at === 24) return A1.slice(A1.indexOf(at)); return [...range(20).slice(at === -1 ? 0 : at), 0]; }
export function yutMove(at, n) { const r = yutRoute(at === -1 ? 0 : at), w = r.slice(1, n + 1); return { path: w, at: w.length < n ? 99 : w.at(-1), over: n - w.length }; }
export function yutRun(cards) { let at = -1; const stops = [], paths = []; for (const c of cards) { if (at === 0 || at === 99) return { stops, paths, end: 'early' }; const m = yutMove(at, c); stops.push(m.at); paths.push(m.path); at = m.at; } return { stops, paths, end: at === 0 ? 'home' : at === 99 ? 'over' : 'short' }; }

export const jarMove = (s, i, j, cap = 4) => { if (i === j || !s[i].length || s[j].length >= cap) return null; const c = s[i].at(-1); if (s[j].length && s[j].at(-1) !== c) return null; const t = s.map(v => [...v]); t[i].pop(); t[j].push(c); return t; };
export const jarDone = (s, cap = 4) => s.every(v => !v.length || v.length === cap && new Set(v).size === 1);

// 키 큰 등탑: 줄의 앞에서 보이는 수
export const seen = a => { let m = 0, n = 0; for (const v of a) if (v > m) m = v, n++; return n; };
export const towerLines = (n, k) => { const s = k / n | 0, i = k % n; return range(n).map(j => [j * n + i, i * n + n - 1 - j, (n - 1 - j) * n + i, i * n + j][s]); }; // 위 0, 오른쪽 1, 아래 2, 왼쪽 3

export function dists(n, E, s) { const d = Array(n).fill(Infinity); d[s] = 0; for (let k = 0; k < n; k++) for (const [a, b, w] of E) { if (d[a] + w < d[b]) d[b] = d[a] + w; if (d[b] + w < d[a]) d[a] = d[b] + w; } return d; }

// 세 번의 불빛: 방향 12칸. 고래는 저마다 정한 때에 정한 칸에 있다. 한 박자에 빛을 -1, 0, +1칸 돌린다
export const podAt = (L, t) => L.pod.map(w => t >= w.t0 && t < w.t0 + w.way.length ? w.way[t - w.t0] : -1);
export function blinkGo(L, s, k) { if (s.t >= L.max) return null; const d = (s.d + k + 12) % 12, t = s.t + 1, a = podAt(L, s.t), b = podAt(L, t); const i = b.findIndex((v, j) => v === d || k && v === s.d && a[j] === d); return i >= 0 ? { hit: i } : { d, t, n: s.n + (d === L.isle && s.d !== L.isle ? 1 : 0) }; } // 빛과 고래가 서로 엇갈려도 비춘 것이다

export function bfs(start, nexts, goal, key = String, limit = 3e6) { const from = new Map([[key(start), null]]), q = [start]; for (let i = 0; i < q.length && i < limit; i++) { const s = q[i]; if (goal(s)) { const o = []; let c = s; while (c != null) { o.unshift(c); c = from.get(key(c)); } return o; } for (const n of nexts(s)) { const k = key(n); if (!from.has(k)) { from.set(k, s); q.push(n); } } } return null; }
