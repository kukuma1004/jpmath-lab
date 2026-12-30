// 찰떡 한판 — 규칙과 물리만 있는 파일. 화면·소리를 모른다.
// 두 사람의 처음 상태는 원점에 대해 점대칭이고, 모든 계산이 그 대칭을 지킨다.
// 그래서 어느 자리에 앉아도 조건이 같다.

export const DT = 1 / 120;
export const TAU = Math.PI * 2;

export const RULE = {
  win: 3,            // 꼬치에 먼저 끼울 떡 수
  r: 15,             // 떡 반지름 (접시 반지름이 100)
  start: 54,         // 처음 자리
  spin: TAU / 1.9,   // 화살표가 도는 빠르기
  charge: 0.72,      // 힘이 가득 차는 시간(초)
  holdMax: 1.45,     // 이만큼 누르면 저절로 나간다
  vMin: 78, vMax: 318,
  drag: 2.05, rub: 14,
  braceMass: 1.75, braceDrag: 2.3,
  bounce: 0.94, zing: 1.12, soft0: 0.7, softUp: 0.1, softMax: 1.25,
  cool: 0.16,
  itemFirst: 4.2, itemGap: 8.5, itemLife: 6.5,
  bigT: 6, bigR: 1.38, bigM: 2.3, hotK: 1.42,
  shrink: [[13, 0.8], [21, 0.62], [28, 0.44]], warn: 1.6, hop: 62,
};

// 접시: 가장자리를 각도의 함수 r(θ)로 적는다. r(θ+π)=r(θ)라서 점대칭이다.
export const ARENAS = {
  soban: { name: '둥근 소반', eq: 'x² + y² = 1', rad: () => 100 },
  flower: { name: '꽃잎 접시', eq: 'r = 1 + 0.11 cos 6θ', rad: a => 97 * (1 + 0.11 * Math.cos(6 * a)) },
  board: { name: '네모 떡판', eq: 'x⁶ + y⁶ = 1', rad: a => 89 / Math.pow(Math.cos(a) ** 6 + Math.sin(a) ** 6, 1 / 6) },
  mill: { name: '도는 맷돌', eq: '0.03 ≤ x² + y² ≤ 1', rad: () => 102, hole: 17, turn: 0.42 },
  oval: { name: '타원 놋그릇', eq: '대추 두 알은 타원의 초점', rad: a => 122 * 90 / Math.hypot(90 * Math.cos(a), 122 * Math.sin(a)),
    pegs: [[-Math.sqrt(122 ** 2 - 90 ** 2), 0], [Math.sqrt(122 ** 2 - 90 ** 2), 0]], pegR: 9 },
};
export const ARENA_KEYS = Object.keys(ARENAS);

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 속력 v로 나간 떡이 멈출 때까지 가는 거리
export const reach = v => v / RULE.drag - RULE.rub / RULE.drag ** 2 * Math.log(1 + RULE.drag * v / RULE.rub);
export const dashSpeed = (c, hot) => (RULE.vMin + (RULE.vMax - RULE.vMin) * c) * (hot ? RULE.hotK : 1);

const player = (i, ang) => ({
  i, x: i ? RULE.start : -RULE.start, y: 0, vx: 0, vy: 0, ang, dir: 1, hold: false, charge: 0, holdT: 0, cool: 0,
  big: 0, hot: false, alive: true, fallT: 0, falls: 0, r: RULE.r, dashFrom: null, struck: null, soft: 0, trail: [],
});

export function newRound(arenaKey, seed) {
  const rand = rng(seed), a0 = rand() * TAU, dir = rand() < 0.5 ? 1 : -1;
  const p = [player(0, a0), player(1, a0 + Math.PI)];
  p[0].dir = p[1].dir = dir;
  const A = ARENAS[arenaKey];
  return { key: arenaKey, A, rand, t: 0, p, scale: 1, cut: 0, warn: 0, rot: 0, items: [], itemAt: RULE.itemFirst, ev: [],
    pegs: (A.pegs || []).map(q => ({ x: q[0], y: q[1], on: true, hit: 0 })), over: false, loser: -1, ko: null };
}

export const edge = (g, x, y) => g.A.rad(Math.atan2(y, x) - g.rot) * g.scale;
export const outside = (g, x, y, slack = 0) => {
  const d = Math.hypot(x, y);
  return d > edge(g, x, y) + slack || (g.A.hole ? d < g.A.hole - slack : false);
};
// 맷돌 구멍은 빠르게 지나가면 건너뛴다
const falls = (g, q) => { const d = Math.hypot(q.x, q.y); return d > edge(g, q.x, q.y) + 1.5 || (g.A.hole && d < g.A.hole - 3 && Math.hypot(q.vx, q.vy) < RULE.hop); };
// 맞을수록 물렁해져 멀리 밀린다: 첫 타에 허무하게 끝나지 않고 갈수록 아슬아슬해진다
export const soft = q => Math.min(RULE.softMax, RULE.soft0 + RULE.softUp * q.soft);
export const mass = q => (q.big > 0 ? RULE.bigM : 1) * (q.hold ? RULE.braceMass : 1);

function press(g, q) { q.hold = true; q.charge = 0; q.holdT = 0; g.ev.push({ k: 'press', i: q.i }); }
function dash(g, q) {
  const v = dashSpeed(q.charge, q.hot), cx = Math.cos(q.ang), cy = Math.sin(q.ang);
  q.vx = q.vx * 0.25 + cx * v; q.vy = q.vy * 0.25 + cy * v;
  g.ev.push({ k: 'dash', i: q.i, x: q.x, y: q.y, ang: q.ang, c: q.charge, hot: q.hot });
  q.dashFrom = { x: q.x, y: q.y, ang: q.ang, c: q.charge, hot: q.hot, t: g.t };
  q.struck = null; q.hold = false; q.hot = false; q.cool = RULE.cool; q.dir = -q.dir;
}

// down = [누르고 있나, 누르고 있나]
export function step(g, down) {
  const P = g.p;
  g.t += DT;
  if (g.A.turn) g.rot += g.A.turn * DT;
  for (const q of P) {
    if (!q.alive) { q.fallT += DT; q.x += q.vx * DT; q.y += q.vy * DT; q.vx *= 0.985; q.vy *= 0.985; continue; }
    if (q.cool > 0) q.cool -= DT;
    if (q.big > 0) { q.big -= DT; if (q.big <= 0) g.ev.push({ k: 'small', i: q.i }); }
    const goal = RULE.r * (q.big > 0 ? RULE.bigR : 1);
    q.r += (goal - q.r) * 0.08;
    if (!down[q.i]) q.armed = true;                       // 한 번 떼야 다시 누를 수 있다
    if (!q.hold && down[q.i] && q.armed && q.cool <= 0 && !g.over) { q.armed = false; press(g, q); }
    if (q.hold) {
      q.holdT += DT; q.charge = Math.min(1, q.holdT / RULE.charge);
      if (!down[q.i] || q.holdT >= RULE.holdMax) dash(g, q);
    } else q.ang += q.dir * RULE.spin * DT;
    // 마찰: 접시가 돌면 접시에 대한 속도로 잰다
    const w = g.A.turn || 0, sx = -w * q.y, sy = w * q.x;
    let rx = q.vx - sx, ry = q.vy - sy; const s = Math.hypot(rx, ry);
    if (s > 0) { const ns = Math.max(0, s - (RULE.drag * (q.hold ? RULE.braceDrag : 1) * s + RULE.rub) * DT); rx *= ns / s; ry *= ns / s; }
    q.vx = rx + sx; q.vy = ry + sy;
  }
  for (const q of P) if (q.alive) { q.x += q.vx * DT; q.y += q.vy * DT; }
  // 떡끼리
  const [a, b] = P;
  if (a.alive && b.alive) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-9, R = a.r + b.r;
    if (d < R) {
      const nx = dx / d, ny = dy / d, ma = mass(a), mb = mass(b), over = R - d;
      a.x -= nx * over * mb / (ma + mb); a.y -= ny * over * mb / (ma + mb);
      b.x += nx * over * ma / (ma + mb); b.y += ny * over * ma / (ma + mb);
      const ua = a.vx * nx + a.vy * ny, ub = b.vx * nx + b.vy * ny, rel = ua - ub;
      if (rel > 0) {
        const J = (1 + RULE.bounce) * rel * ma * mb / (ma + mb) * RULE.zing;
        const sa = Math.hypot(a.vx, a.vy), sb = Math.hypot(b.vx, b.vy);
        const tag = (h, v, sgn) => {                       // h가 v를 때린 기록 (결정타 그림에 쓴다)
          const s = Math.hypot(h.vx, h.vy); if (s < 40) return null;
          const c = Math.max(0, Math.min(1, sgn * (h.vx * nx + h.vy * ny) / s));
          return { t: g.t, by: h.i, from: h.dashFrom, hx: h.x, hy: h.y, vx: v.x, vy: v.y, hv: [h.vx, h.vy], n: [sgn * nx, sgn * ny], cos: c, deg: Math.acos(c) * 180 / Math.PI };
        };
        const ta = tag(a, b, 1), tb = tag(b, a, -1);
        if (rel > 22) { if (ta) b.struck = ta; if (tb) a.struck = tb; }
        const ka = soft(a), kb = soft(b);
        a.vx -= J / ma * nx * ka; a.vy -= J / ma * ny * ka; b.vx += J / mb * nx * kb; b.vy += J / mb * ny * kb;
        if (rel > 45) { if (ua > -ub - 30) b.soft++; if (-ub > ua - 30) a.soft++; }   // 맞은 쪽이 물러진다
        if (rel > 12) g.ev.push({ k: 'hit', x: a.x + nx * a.r, y: a.y + ny * a.r, nx, ny, pow: Math.min(1, rel / RULE.vMax), sa, sb });
      }
    }
  }
  // 초점의 대추
  for (const m of g.pegs) {
    if (m.hit > 0) m.hit -= DT;
    if (!m.on) continue;
    for (const q of P) {
      if (!q.alive) continue;
      const dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy) || 1e-9, R = q.r + g.A.pegR;
      if (d < R) {
        const nx = dx / d, ny = dy / d, u = q.vx * nx + q.vy * ny;
        q.x = m.x + nx * R; q.y = m.y + ny * R;
        if (u < 0) { const k = -u * 1.95 + 30; q.vx += nx * k; q.vy += ny * k; m.hit = 0.25; if (u < -15) g.ev.push({ k: 'peg', i: q.i, x: m.x + nx * g.A.pegR, y: m.y + ny * g.A.pegR, nx, ny, pow: Math.min(1, -u / 250) }); }
      }
    }
  }
  // 접시가 깨져 작아진다
  if (g.cut < RULE.shrink.length && !g.over) {
    const [at, sc] = RULE.shrink[g.cut];
    if (!g.warn && g.t >= at) { g.warn = 1e-6; g.next = sc; g.ev.push({ k: 'warn', to: sc }); }
    if (g.warn) { g.warn += DT / RULE.warn; if (g.warn >= 1) { g.ev.push({ k: 'crack', from: g.scale, to: sc }); g.scale = sc; g.cut++; g.warn = 0;
      for (const m of g.pegs) if (m.on && outside(g, m.x, m.y)) { m.on = false; g.ev.push({ k: 'pegfall', x: m.x, y: m.y }); } } }
  }
  // 고명: 점대칭인 두 자리에 같은 것이 함께 놓인다
  if (g.t >= g.itemAt && !g.over) {
    g.itemAt = g.t + RULE.itemGap;
    const kind = g.rand() < 0.5 ? 'bean' : 'chili', d = 58 * Math.min(1, g.scale + 0.1), th = Math.PI / 2 + (g.rand() - 0.5) * 0.9;
    for (const s of [1, -1]) g.items.push({ kind, x: Math.cos(th) * d * s, y: Math.sin(th) * d * s, t: 0 });
    g.ev.push({ k: 'item', kind });
  }
  for (const it of g.items) {
    it.t += DT;
    if (g.A.turn) { const c = Math.cos(g.A.turn * DT), s = Math.sin(g.A.turn * DT), x = it.x; it.x = x * c - it.y * s; it.y = x * s + it.y * c; }
    if (it.t < 0.35) continue;
    // 두 떡이 같은 순간에 닿으면 더 가까운 쪽
    let best = null, bd = 1e9;
    for (const q of P) if (q.alive) { const d = Math.hypot(q.x - it.x, q.y - it.y); if (d < q.r + 8 && d < bd) { bd = d; best = q; } }
    if (best) { it.gone = true; if (it.kind === 'bean') best.big = RULE.bigT; else best.hot = true; g.ev.push({ k: 'pick', i: best.i, kind: it.kind, x: it.x, y: it.y }); }
    if (it.t > RULE.itemLife || outside(g, it.x, it.y)) it.gone = true;
  }
  if (g.items.some(it => it.gone)) g.items = g.items.filter(it => !it.gone);
  // 떨어짐
  const down2 = P.filter(q => q.alive && falls(g, q));
  for (const q of down2) {
    q.alive = false; q.hold = false; q.falls = g.t;
    const s = q.struck, byHit = !!(s && g.t - s.t < 2.2);
    q.cause = byHit ? 'hit' : 'self';
    g.ev.push({ k: 'fall', i: q.i, x: q.x, y: q.y, cause: q.cause });
  }
  if (!g.over && down2.length) {
    g.over = true; g.overT = g.t;
    if (down2.length === 2) g.loser = -1;
    else { const L = down2[0]; g.loser = L.i; g.ko = { cause: L.cause, s: L.cause === 'hit' ? L.struck : null, out: [L.x, L.y], dash: L.dashFrom, key: g.key, rot: g.rot, scale: g.scale }; }
  }
}

// ── 컴퓨터 떡: 혼자 연습과 공정성 시험에 쓴다 ──
// 누르고 있는 동안 미끄러질 거리까지 넣어, 힘 c로 나갔을 때 어디서 멈추는지 미리 본다.
function landing(g, me, c) {
  const k = RULE.drag * RULE.braceDrag, T = c * RULE.charge, m = (1 - Math.exp(-k * T)) / k, e = Math.exp(-k * T) * 0.25;
  const x = me.x + me.vx * m, y = me.y + me.vy * m, v = dashSpeed(c, me.hot);
  const vx = me.vx * e + Math.cos(me.ang) * v, vy = me.vy * e + Math.sin(me.ang) * v, s = Math.hypot(vx, vy), L = reach(s);
  let ok = !outside(g, x, y, -3);
  if (g.A.hole) for (let f = 0.55; f < 1; f += 0.15) if (Math.hypot(x + vx / s * L * f, y + vy / s * L * f) < g.A.hole) ok = false;
  const ex = x + vx / s * L, ey = y + vy / s * L;
  return { ok: ok && !outside(g, ex, ey, -6), x: ex, y: ey, L };
}
export function bot(skill, rand) {
  let want = false, until = 0, react = 0.2 + rand() * 0.5, look = 0;
  const go = (g, c) => { want = true; until = g.t + c * RULE.charge * (1 + (rand() - 0.5) * (1 - skill) * 0.6); react = until + 0.08 + (1 - skill) * 0.7 * rand(); return true; };
  return (g, i) => {
    const me = g.p[i], op = g.p[1 - i];
    if (!me.alive || g.over) return false;
    if (me.hold) { if (g.t >= until) want = false; return want; }
    want = false;
    if (me.cool > 0 || g.t < react || g.t < look) return false;
    look = g.t + 0.03 + (1 - skill) * 0.05;                         // 사람처럼 띄엄띄엄 본다
    const sp = Math.hypot(me.vx, me.vy);
    if (sp > 70) {                                                    // 밀려 나가는 중이면 버틴다
      const L = reach(sp), ex = me.x + me.vx / sp * L, ey = me.y + me.vy / sp * L;
      if (outside(g, ex, ey) && rand() < 0.15 + skill * 0.6) for (const c of [0.5, 0.3, 0.75, 0.12, 1]) if (landing(g, me, c).ok) return go(g, c);
    }
    let gx = op.x, gy = op.y, item = false;
    const near = g.items.find(it => it.t > 0.4 && Math.hypot(it.x - me.x, it.y - me.y) < 75);
    if (near && rand() < 0.5) { gx = near.x; gy = near.y; item = true; }
    const lead = 0.3 * skill, ox = gx + (item ? 0 : op.vx * lead) - me.x, oy = gy + (item ? 0 : op.vy * lead) - me.y, d = Math.hypot(ox, oy);
    const dx = Math.cos(me.ang), dy = Math.sin(me.ang), off = Math.atan2(dx * oy - dy * ox, dx * ox + dy * oy) + (rand() - 0.5) * (1 - skill) * 0.5;
    if (op.alive && Math.abs(off) < 0.13 + (1 - skill) * 0.15) {
      for (const c of d > 70 || skill > 0.6 ? [0.95, 0.75, 0.55, 0.35] : [0.7, 0.5, 0.3]) { const w = landing(g, me, c); if (w.L > d - 25 && (w.ok || rand() < 0.12 * (1 - skill))) return go(g, c); }
    }
    const rim = Math.hypot(me.x, me.y) / edge(g, me.x, me.y);         // 가장자리면 안쪽으로
    if (rim > 0.7 && dx * me.x + dy * me.y < -0.6 * Math.hypot(me.x, me.y) && rand() < 0.3) for (const c of [0.45, 0.25]) if (landing(g, me, c).ok) return go(g, c);
    return false;
  };
}
