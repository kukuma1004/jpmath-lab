// 하키 물리. 화면을 모른다. u는 좌우(−50~50), v는 앞뒤(−L~L), 0번이 v<0 쪽을 지킨다
export const PR = 6.5, MR = 9.5, GOAL = 28, WIN = 5, W = 50;
export function newGame(L = 85) { return { L, puck: { u: 0, v: 0, du: 0, dv: 0, heat: 0 }, m: [0, 1].map(i => ({ u: 0, v: (i ? 1 : -1) * L * .62, du: 0, dv: 0, tu: 0, tv: (i ? 1 : -1) * L * .62 })), score: [0, 0], dead: false, stay: 0, side: 0, rally: 0 }; }
export function serve(g, to) { Object.assign(g.puck, { u: 0, v: to === undefined ? 0 : (to ? 1 : -1) * g.L * .24, du: 0, dv: 0, heat: 0 }); g.dead = false; g.stay = 0; g.rally = 0; }
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export function aim(g, i, u, v) { const m = g.m[i], s = i ? 1 : -1; m.tu = cl(u, -W + MR, W - MR); m.tv = s * cl(s * v, MR * .6, g.L - MR); }
// dt초 진행. 일어난 일: hit(세기) wall goal long
export function step(g, dt, cap = 640) {
  g.time = (g.time || 0) + dt; const ev = [], p = g.puck, n = Math.max(1, Math.ceil(dt / .0035)), h = dt / n, vmax = 250 + Math.min(110, g.rally * 7);
  for (let k = 0; k < n && !g.dead; k++) {
    for (const m of g.m) { let a = m.tu - m.u, b = m.tv - m.v; const d = Math.hypot(a, b), go = Math.min(d, cap * h); if (d > 1e-9) { a = a / d * go; b = b / d * go; } else a = b = 0; m.u += a; m.v += b; const f = Math.min(1, h * 45); m.du += (a / h - m.du) * f; m.dv += (b / h - m.dv) * f; }
    const eu = Math.abs(p.u) - (W - PR - 13), ev2 = Math.abs(p.v) - (g.L - PR - 13); if (eu > 0) p.du -= Math.sign(p.u) * eu * 14 * h; if (ev2 > 0 && Math.abs(p.u) > GOAL - PR) p.dv -= Math.sign(p.v) * ev2 * 18 * h;      // 번철 가장자리는 살짝 높아 호떡이 안으로 미끄러진다
    p.u += p.du * h; p.v += p.dv * h; const fr = Math.exp(-h * .4); p.du *= fr; p.dv *= fr;
    g.m.forEach((m, i) => { const a = p.u - m.u, b = p.v - m.v, d = Math.hypot(a, b) || 1e-6, R = PR + MR; if (d >= R) return; const x = d < 1e-5 ? 0 : a / d, y = d < 1e-5 ? (i ? -1 : 1) : b / d; p.u = m.u + x * R; p.v = m.v + y * R; const rel = (p.du - m.du) * x + (p.dv - m.dv) * y; if (rel < 0) { const j = -(1 + .82) * rel; p.du += x * j; p.dv += y * j; if (-rel > 12 && (g.time || 0) - (m.last ?? -1) > .09) { m.last = g.time || 0; ev.push({ type: 'hit', i, pow: Math.min(1, -rel / 420), u: m.u + x * MR, v: m.v + y * MR, x, y }); if (g.last !== i) g.rally++; g.last = i; } } });
    if (g.m.every(m => Math.hypot(p.u - m.u, p.v - m.v) < PR + MR + .6)) { p.du = (p.u > 0 ? -1 : 1) * 130; p.dv *= .3; }      // 두 누르개 사이에 끼면 옆으로 빠져나온다
    const s = Math.hypot(p.du, p.dv); if (s > vmax) { p.du *= vmax / s; p.dv *= vmax / s; }
    if (Math.abs(p.u) > W - PR) { const q = Math.sign(p.u); p.u = q * (W - PR); if (p.du * q > 0) { if (Math.abs(p.du) > 25) ev.push({ type: 'wall', pow: Math.min(1, Math.abs(p.du) / 300), u: q * W, v: p.v }); p.du *= -.9; } }
    const mouth = Math.abs(p.u) < GOAL - PR * .55; if (Math.abs(p.v) > g.L - PR) { const q = Math.sign(p.v); if (!mouth && Math.abs(p.v) < g.L) { p.v = q * (g.L - PR); if (p.dv * q > 0) { if (Math.abs(p.dv) > 25) ev.push({ type: 'wall', pow: Math.min(1, Math.abs(p.dv) / 300), u: p.u, v: q * g.L }); p.dv *= -.9; } } else if (Math.abs(p.v) > g.L + PR * .4) { g.dead = true; const i = q > 0 ? 0 : 1; g.score[i]++; ev.push({ type: 'goal', i, u: p.u, v: q * g.L, speed: s }); } else if (Math.abs(p.v) >= g.L) p.u = cl(p.u, -GOAL + PR * .5, GOAL - PR * .5); }
    for (const m of g.m) { const a = p.u - m.u, b = p.v - m.v, d = Math.hypot(a, b), R = PR + MR; if (d < R - .01 && d > 1e-6) { m.u = cl(m.u - a / d * (R - d), -W + MR, W - MR); m.v -= b / d * (R - d); } }      // 벽에 낀 호떡 대신 누르개가 물러난다
  }
  const side = p.v > 0 ? 1 : -1; if (side !== g.side) { g.side = side; g.stay = 0; } else if (!g.dead) { g.stay += dt; if (g.stay > 8) { ev.push({ type: 'long', i: side > 0 ? 1 : 0 }); g.stay = 0; } }
  return ev;
}
export const flip = g => ({ ...g, m: [g.m[1], g.m[0]].map(m => ({ ...m, v: -m.v })), puck: { ...g.puck, v: -g.puck.v, dv: -g.puck.dv } });
