// 땅따먹기 규칙. 화면을 모른다. N×N 모눈에서 한 칸씩 움직이고, 금을 그으며 나갔다 내 땅으로 돌아오면 둘러싼 칸이 내 땅이 된다
export const N = 27, D = [[1, 0], [0, 1], [-1, 0], [0, -1]];          // 0 오른쪽 1 위 2 왼쪽 3 아래 (y는 위가 +)
const id = (x, y) => y * N + x, HOME = [[4, 4], [N - 5, N - 5]];
export function newGame() {
  const own = new Uint8Array(N * N), trail = new Uint8Array(N * N), base = new Uint8Array(N * N);
  HOME.forEach(([x, y], i) => { for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { own[id(x + a, y + b)] = i + 1; if (Math.abs(a) < 2 && Math.abs(b) < 2) base[id(x + a, y + b)] = i + 1; } });
  return { own, trail, base, p: HOME.map(([x, y], i) => ({ x, y, d: -1, want: -1, out: [], wait: 0, i })), n: [25, 25], t: 0 };
}
export const want = (g, i, d) => { const p = g.p[i]; if (d >= 0 && (p.d < 0 || p.d !== (d + 2) % 4 || !p.out.length)) p.want = d; };
export function area(g) { const n = [0, 0]; for (const v of g.own) if (v) n[v - 1]++; g.n = n; return n; }
function claim(g, i) {                                                // 바깥에서 닿지 못하는 칸은 모두 둘러싸인 칸
  const me = i + 1, wall = new Uint8Array(N * N); for (let s = 0; s < N * N; s++) wall[s] = g.own[s] === me || g.trail[s] === me ? 1 : 0; const q = [], out = new Uint8Array(N * N), push = s => { if (!wall[s] && !out[s]) { out[s] = 1; q.push(s); } };
  for (let k = 0; k < N; k++) { push(k); push(id(k, N - 1)); push(id(0, k)); push(id(N - 1, k)); } while (q.length) { const s = q.pop(), x = s % N, y = s / N | 0; if (x) push(s - 1); if (x < N - 1) push(s + 1); if (y) push(s - N); if (y < N - 1) push(s + N); }
  const got = []; for (let s = 0; s < N * N; s++) { if (g.trail[s] === me) g.trail[s] = 0; if (!out[s] && g.own[s] !== me && g.base[s] !== 2 - i) { got.push(s); g.own[s] = me; } } g.p[i].out = []; area(g); return got;
}
function cut(g, i, wait) { const p = g.p[i], lost = p.out.map(o => id(...o)); for (const s of lost) if (g.trail[s] === i + 1) g.trail[s] = 0; const at = [p.x, p.y]; [p.x, p.y] = HOME[i]; p.d = p.want = -1; p.out = []; p.wait = wait; return { type: 'cut', i, lost, at }; }
// 한 걸음. 두 사람이 똑같이 동시에 움직인다. 일어난 일을 돌려준다
export function step(g, rest = 7) {
  const ev = [], next = g.p.map(p => { if (p.wait > 0) { p.wait--; return null; } if (p.want >= 0) p.d = p.want; if (p.d < 0) return null; const x = p.x + D[p.d][0], y = p.y + D[p.d][1]; if (x < 0 || y < 0 || x >= N || y >= N) return null; return [x, y]; }); g.t++;
  const dead = [false, false], swap = next[0] && next[1] && next[0][0] === g.p[1].x && next[0][1] === g.p[1].y && next[1][0] === g.p[0].x && next[1][1] === g.p[0].y;
  next.forEach((c, i) => { if (!c) return; const s = id(...c), tr = g.trail[s]; if (tr === i + 1) dead[i] = true; else if (tr === 2 - i) dead[1 - i] = true; });
  const pos = i => next[i] || [g.p[i].x, g.p[i].y], same = pos(0)[0] === pos(1)[0] && pos(0)[1] === pos(1)[1];
  if (same || swap) { const s = id(...pos(0)), safe = i => g.own[swap ? id(...pos(i)) : s] === i + 1 && !g.p[i].out.length; for (const i of [0, 1]) if (!safe(i)) dead[i] = true; if (safe(0) && safe(1)) dead[0] = dead[1] = true; }
  next.forEach((c, i) => { if (!c || dead[i]) return; const p = g.p[i]; [p.x, p.y] = c; });
  for (const i of [0, 1]) if (dead[i]) ev.push(cut(g, i, rest));
  const back = [false, false]; next.forEach((c, i) => { if (!c || dead[i]) return; const s = id(...c); if (g.own[s] === i + 1) back[i] = g.p[i].out.length > 0; else { g.trail[s] = i + 1; g.p[i].out.push(c); } });
  for (const i of [0, 1]) if (back[i]) { const n = g.p[i].out.length, got = claim(g, i); ev.push({ type: 'claim', i, got, n }); const o = g.p[1 - i]; if (!back[1 - i] && g.own[id(o.x, o.y)] === i + 1 && !o.out.length && got.includes(id(o.x, o.y))) ev.push(cut(g, 1 - i, rest)); else if (o.out.length && got.some(s => g.trail[s] === 2 - i)) ev.push(cut(g, 1 - i, rest)); }
  return ev;
}
