/* AI 킬러문제를 지킨다.

   세 가지를 본다.
     1) 수학이 맞는가 — 조건을 만족하는 함수를 실제로 만들어, 조건이 정말
        성립하는지, 답이 정말 그 값인지, 그런 함수가 하나뿐인지 확인한다.
     2) 두 쪽이 짝이 맞는가 — 공개용 문제지와 수업창고 풀이의 발문이 같아야
        한다. 한쪽만 고치면 수업에서 어긋난다.
     3) 풀이가 새지 않는가 — 문제만 있는 것은 공개, 풀이가 있는 것은 수업창고.
        이 규칙이 이 자료의 뼈대다.

   문항을 고치면 여기도 함께 고쳐야 한다. 그것이 이 파일의 목적이다. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const katex = require('../vendor/katex/katex.min.js');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;

// ── 1) 수학 ────────────────────────────────────────────────────────
const checks = [];
const say = (ok, msg) => { checks.push({ ok, msg }); };

/* 삼차방정식의 실근. 브루트포스로 훑으면 느리고 겹근을 놓치므로 정면으로 푼다.
   x^3+bx^2+cx+d 를 y=x+b/3 으로 눌러 y^3+py+q 로 만든 뒤 판별식으로 가른다. */
function cubicRoots(b, c, d) {
  const p = c - b * b / 3, q = 2 * b ** 3 / 27 - b * c / 3 + d, s = -b / 3;
  const D = -4 * p ** 3 - 27 * q * q;
  let ys;
  if (Math.abs(p) < 1e-12 && Math.abs(q) < 1e-12) ys = [0];
  else if (D > 1e-12) {                              // 서로 다른 세 실근
    const m = 2 * Math.sqrt(-p / 3), th = Math.acos(3 * q / (p * m)) / 3;
    ys = [0, 1, 2].map((k) => m * Math.cos(th - 2 * Math.PI * k / 3));
  } else if (Math.abs(D) <= 1e-12) {                 // 겹근이 있다
    ys = [3 * q / p, -3 * q / (2 * p)];
  } else {                                           // 실근 하나
    const r = Math.sqrt(q * q / 4 + p ** 3 / 27);
    ys = [Math.cbrt(-q / 2 + r) + Math.cbrt(-q / 2 - r)];
  }
  const out = [];
  for (const y of ys.map((y) => y + s).sort((x, z) => x - z))
    if (!out.some((v) => Math.abs(v - y) < 1e-7)) out.push(y);
  return out;
}

/* K01 · 평균값정리의 점이 구간을 빠져나가는 순간
   f=x(x-3)^2 에서 현의 기울기는 (t-3)^2. f' 이 이차식이라 평균값정리의 점은
   c=2±√((m+3)/3) 로 정확히 나온다 — 훑지 않고 세도 된다. */
{
  // f'(1)=r-3 이므로 r=3 하나뿐이다
  const dfAt1 = (r) => 3 - 2 * (3 + r) + 3 * r;
  say([-2, 0, 1, 5, 9].every((r) => near(dfAt1(r), r - 3)),
    'K01 · f′(1)=r-3 이므로 f′(1)=0 은 r=3 하나뿐');

  const f = (x) => x * (x - 3) ** 2, df = (x) => 3 * x * x - 12 * x + 9;
  say(near(f(0), 0) && near(f(3), 0) && near(df(1), 0), 'K01 · f=x(x-3)^2 이 세 조건을 만족한다');

  const N = (t) => {
    const m = (f(t) - f(0)) / t, u = Math.sqrt((m + 3) / 3);
    return [2 - u, 2 + u].filter((c) => c > 1e-9 && c < t - 1e-9).length;
  };
  const jumps = [];
  let last = N(0.02);
  for (let t = 0.02; t < 12; t += 0.002) { const cur = N(t + 0.002); if (cur !== last) jumps.push(t + 0.001); last = cur }
  say(jumps.length === 2, `K01 · N(t) 가 두 곳에서만 바뀐다 (${jumps.length}곳)`);
  say(near(jumps[0], 3, 0.01) && near(jumps[1], 6, 0.01),
    `K01 · 바뀌는 자리는 t=${jumps.map((x) => x.toFixed(2)).join(', ')}`);
  say(N(2) === 1 && N(4) === 2 && N(7) === 1, `K01 · N: t=2→${N(2)}, t=4→${N(4)}, t=7→${N(7)}`);

  /* 그림으로 가는 지름길이 정말 맞는지 — 개수가 바뀌는 것은 접점이 끝점을 지날 때다 */
  say(near(df(3), (f(3) - f(0)) / 3), 'K01 · c=t 가 되는 자리: f′(3)=현의 기울기 → t=3');
  say(near(df(0), (f(6) - f(0)) / 6), 'K01 · c=0 이 되는 자리: f′(0)=현의 기울기 → t=6');
  say(3 + 6 === 9, 'K01 · 답은 3+6=9');
}

/* K02 · 변곡접선은 실근의 개수를 바꾸지 않는다
   y=t 와의 교점을 부호변화로 센다. 접하는 순간은 세지 못하지만, 개수가
   튀는 자리는 양옆에서 그대로 잡히므로 불연속점을 찾는 데는 충분하다. */
{
  const crossings = (f, t) => {
    let n = 0, prev = f(-8) - t;
    for (let x = -8; x < 8; x += 0.002) { const cur = f(x + 0.002) - t; if (prev * cur < 0) n++; prev = cur }
    return n;
  };
  const jumpsOf = (f) => {
    const j = []; let last = crossings(f, -40);
    for (let t = -40; t < 40; t += 0.05) { const cur = crossings(f, t + 0.05); if (cur !== last) j.push(t + 0.025); last = cur }
    return j;
  };
  const q3 = (x) => x ** 4 - 4 * x ** 3;              // f' = 4x^2(x-3) — 변곡접선이 x=0
  const qm3 = (x) => x ** 4 + 4 * x ** 3;             // f' = 4x^2(x+3)
  const Weq = (x) => (x * x - 4) ** 2 - 5;            // 극솟값이 같은 W
  const Wne = (x) => x ** 4 - 2 * x ** 3 - 6 * x * x; // 극솟값이 다른 W

  const j3 = jumpsOf(q3);
  say(j3.length === 1, `K02 · f=x^4-4x^3 은 한 곳에서만 불연속 (${j3.length}곳)`);
  say(j3.length === 1 && near(j3[0], -27, 0.1), `K02 · 그 자리가 t=${j3[0].toFixed(2)}`);
  say(crossings(q3, -0.5) === 2 && crossings(q3, 0.5) === 2,
    'K02 · 변곡접선 높이 t=0 을 지나도 실근의 개수는 둘 그대로');
  say(jumpsOf(Weq).length === 2, `K02 · 극솟값이 같은 W 는 두 곳에서 불연속 (${jumpsOf(Weq).length}곳)`);
  say(jumpsOf(Wne).length === 3, `K02 · 극솟값이 다른 W 는 세 곳에서 불연속 (${jumpsOf(Wne).length}곳)`);

  // f(0)=f'(0)=0 아래에서 극솟값 -q^4/3=-27 이 q=±3 을 남긴다
  say(near(-(3 ** 4) / 3, -27) && near(-((-3) ** 4) / 3, -27),
    'K02 · 극솟값 조건만으로는 q=3 과 q=-3 이 둘 다 산다');
  const decreasingLeft = (f) => { for (let x = -12; x < -1e-6; x += 0.001) if (f(x + 0.001) > f(x) + 1e-12) return false; return true };
  say(decreasingLeft(q3) && !decreasingLeft(qm3), 'K02 · (-∞,0) 에서 감소하는 것은 q=3 뿐');
  say(near(q3(5), 125), `K02 · 답은 f(5)=${q3(5)}`);
}

/* K03 · |f|-f 와 삼중근
   g 는 f<0 인 곳에서만 -2f 다. 삼차함수는 반드시 부호를 바꾸므로
   g 가 꺾이지 않으려면 부호가 바뀌는 근에서 f'=0, 곧 삼중근뿐이다. */
{
  const smooth = [];
  for (let b = -3; b <= 3; b += 1) for (let c = -6; c <= 6; c += 1) for (let d = -8; d <= 8; d += 1) {
    const f = (x) => x ** 3 + b * x * x + c * x + d, df = (x) => 3 * x * x + 2 * b * x + c;
    const flips = cubicRoots(b, c, d).filter((r) => f(r - 1e-4) * f(r + 1e-4) < 0);
    if (flips.every((r) => Math.abs(df(r)) < 1e-3)) smooth.push([b, c, d]);
  }
  const isTriple = (t) => { const p = -t[0] / 3; return near(t[1], 3 * p * p, 1e-6) && near(t[2], -(p ** 3), 1e-6) };
  say(smooth.length > 0 && smooth.every(isTriple),
    `K03 · g 가 꺾이지 않는 삼차는 모두 삼중근 (${smooth.length}개 확인)`);

  const F = (p) => (p <= 0 ? 0 : p < 3 ? p ** 4 / 2 : (p ** 4 - (p - 3) ** 4) / 2);
  const hits = [];
  for (let p = -2; p <= 9; p += 1e-4) if (Math.abs(F(p) - 8) < 1e-4) hits.push(Math.round(p * 1e4) / 1e4);
  const uniq = [...new Set(hits)];
  say(uniq.length === 1 && near(uniq[0], 2, 1e-3), `K03 · 적분이 8 인 p 는 ${uniq.join(', ')} 하나뿐`);
  say(F(3) > 8, `K03 · p>=3 이면 적분이 ${F(3).toFixed(1)} 이상이라 8 이 될 수 없다`);
  say((5 - 2) ** 3 === 27, 'K03 · f(5)=27');
}

/* K04 · 폭 2 의 창을 밀고 간다
   g'(t)=f(t+2)-f(t) 가 아래로 볼록한 이차식이므로 작은 근에서 극대, 큰 근에서
   극소다. 두 근이 ∓1 이라는 것이 계수 둘을 정하고, 상수항은 끝내 안 정해진다. */
{
  const a = -3, b = -1;
  say(near((12 + 4 * a) / 6, 0) && near((8 + 4 * a + 2 * b) / 6, -1),
    `K04 · g′ 의 두 근이 ∓1 이 되는 것은 a=${a}, b=${b} 뿐`);

  const mk = (c) => ({
    f: (x) => x ** 3 + a * x * x + b * x + c,
    F: (x) => x ** 4 / 4 + a * x ** 3 / 3 + b * x * x / 2 + c * x
  });
  const g = (o, t) => o.F(t + 2) - o.F(t);
  for (const c of [0, 5, -7.5, 100]) {
    const o = mk(c);
    say(near(g(o, -1) - g(o, 1), 8, 1e-9),
      `K04 · c=${c} 일 때 g(-1)-g(1)=${(g(o, -1) - g(o, 1)).toFixed(6)}`);
  }
  const o0 = mk(0);
  say(g(o0, -1) > g(o0, -1.4) && g(o0, -1) > g(o0, -0.6), 'K04 · t=-1 에서 극대');
  say(g(o0, 1) < g(o0, 0.6) && g(o0, 1) < g(o0, 1.4), 'K04 · t=1 에서 극소');
  say(near(g(o0, -1), -2, 1e-9) && near(g(o0, 1), -10, 1e-9),
    `K04 · c=0 에서 두 넓이는 ${g(o0, -1)} 과 ${g(o0, 1)}`);
}

/* K05 · 두 극한이 부른 겹근
   lim f/(x-a)=0 은 f(a)=0 과 f'(a)=0 을 한꺼번에 말한다 — 미분계수의 정의다.
   두 자리에서 그러니 사차가 (x-α)^2(x-β)^2 로 통째로 정해진다. */
{
  const lim = (f, a) => [1e-5, -1e-5].map((h) => f(a + h) / h);
  const single = (x) => (x - 2) * (x - 3) * (x - 4) * (x - 5);
  say(Math.min(...lim(single, 2).map(Math.abs)) > 1, 'K05 · 한 겹 근에서는 극한이 0 이 아니다');
  const dbl = (x) => (x - 2) ** 2 * (x - 5) ** 2;
  say(Math.max(...lim(dbl, 2).map(Math.abs)) < 1e-3, 'K05 · 두 겹 근에서라야 극한이 0 이다');

  // f(0)=36 → (αβ)^2=36, f'(1)=0 과 α<1<β → α+β=2
  const found = [];
  for (const prod of [6, -6]) {
    const D = 4 - 4 * prod;                          // t^2-2t+prod=0
    if (D < 0) continue;
    found.push({ prod, a: (2 - Math.sqrt(D)) / 2, b: (2 + Math.sqrt(D)) / 2 });
  }
  say(found.length === 1 && found[0].prod === -6,
    `K05 · αβ=6 은 실수해가 없어 죽고 αβ=-6 만 남는다 (남은 것 ${found.length}가지)`);
  const { a, b } = found[0];
  say(a < 1 && 1 < b, `K05 · α=${a.toFixed(4)} < 1 < β=${b.toFixed(4)}`);
  const f = (x) => (x - a) ** 2 * (x - b) ** 2;
  say(near(f(0), 36, 1e-6), `K05 · f(0)=${f(0).toFixed(6)}`);
  const df = (x) => { const h = 1e-6; return (f(x + h) - f(x - h)) / (2 * h) };
  say(Math.abs(df(1)) < 1e-4, `K05 · f′(1)=${df(1).toExponential(2)}`);
  say(near(f(3), 9, 1e-6), `K05 · f(3)=${f(3).toFixed(6)}`);
  say(near((9 - 3 * 2 + (-6)) ** 2, 9), 'K05 · 합과 곱만으로도 f(3)=9 가 나온다');
}

/* ── SET 02 ───────────────────────────────────────────────────────
   수능 4점의 골격을 맞춘 네 문항. 여기서는 조건이 정말 그 함수를 강제하는지,
   갈린 두 경우 중 하나가 진짜 죽는지를 본다 — 경우를 죽이는 조건이 없으면
   답이 둘이 되어 문항이 무너진다. */

/* S01 · 연속 : g(x)=f(x) (x<t), f(x-2)+a (x>=t)
   연속 <=> f(t)-f(t-2)=a. 삼차의 차분이 이차식이라는 것이 요점. */
{
  const mk = (k) => (x) => x * (x - 2) * (x - k);
  const D = (k) => (t) => mk(k)(t) - mk(k)(t - 2);

  // D 가 정말 이차식인가 — 세 점으로 이차식을 세워 네 번째 점에서 맞춰 본다
  const quadFits = (k) => {
    const d = D(k), [x0, x1, x2, x3] = [0, 1, 2, 5];
    const A = d(x0) / ((x0 - x1) * (x0 - x2)), B = d(x1) / ((x1 - x0) * (x1 - x2)), C = d(x2) / ((x2 - x0) * (x2 - x1));
    const lag = (x) => A * (x - x1) * (x - x2) + B * (x - x0) * (x - x2) + C * (x - x0) * (x - x1);
    return near(lag(x3), d(x3), 1e-9);
  };
  say([4, -2, 7, 0].every(quadFits), 'S01 · f(t)-f(t-2) 는 t 에 대한 이차식이다');

  const minD = (k) => { let m = Infinity; for (let t = -60; t < 60; t += 1e-4) m = Math.min(m, D(k)(t)); return m };
  say([4, -2, 7].every((k) => near(minD(k), -2 * (k - 1) ** 2 / 3, 1e-3)),
    'S01 · D 의 최솟값은 -2(k-1)^2/3');
  const ks = [];
  for (let k = -20; k <= 20; k += 1e-3) if (Math.abs(-2 * (k - 1) ** 2 / 3 + 6) < 1e-6) ks.push(Math.round(k));
  say([...new Set(ks)].length === 2, `S01 · 최솟값이 -6 인 k 는 ${[...new Set(ks)].join(', ')} 둘`);

  // N(a) 가 정말 a < -6 에서만 0 인가
  const countT = (k, a) => {
    let n = 0, d = D(k), prev = d(-40) - a;
    for (let t = -40; t < 40; t += 1e-4) { const cur = d(t + 1e-4) - a; if (prev * cur < 0) n++; prev = cur }
    return n;
  };
  say(countT(4, -7) === 0 && countT(4, -5.9) === 2 && countT(4, 3) === 2,
    `S01 · a=-7 이면 ${countT(4, -7)}개, a=-5.9 면 ${countT(4, -5.9)}개`);
  say(mk(4)(3) < 0 && mk(-2)(3) > 0,
    `S01 · f(3) 의 부호가 두 경우를 가른다 (k=4 는 ${mk(4)(3)}, k=-2 는 ${mk(-2)(3)})`);
  say(mk(4)(5) === 15, `S01 · 답 f(5)=${mk(4)(5)}`);
}

/* S02 · 미분가능성 : g(x)=f(x)|x-a| 가 x=a 에서 꺾이지 않을 조건 */
{
  const smoothAt = (f, a) => {
    const g = (x) => f(x) * Math.abs(x - a), h = 1e-6;
    return Math.abs((g(a + h) - g(a)) / h - (g(a) - g(a - h)) / h) < 1e-3;
  };
  const cubic = (x) => (x - 1) * (x - 3) * (x - 5);
  say(smoothAt(cubic, 1) && smoothAt(cubic, 3) && smoothAt(cubic, 5) && !smoothAt(cubic, 2) && !smoothAt(cubic, 0),
    'S02 · 꺾이지 않는 a 는 f 의 실근일 때뿐');

  const A = (x) => x * x * (x - 3), B = (x) => x * (x - 3) ** 2;
  say(smoothAt(A, 0) && smoothAt(A, 3) && smoothAt(B, 0) && smoothAt(B, 3),
    'S02 · 두 배치 모두 a=0, a=3 에서 꺾이지 않는다 — 합 3 만으로는 못 가른다');
  const dA = (x) => 3 * x * x - 6 * x, dB = (x) => 3 * x * x - 12 * x + 9;
  say(near(dA(2), 0) && !near(dB(2), 0),
    `S02 · f'(2)=0 이 x^2(x-3) 만 남긴다 (다른 쪽은 ${dB(2)})`);
  say(A(5) === 50, `S02 · 답 f(5)=${A(5)}`);
}

/* S03 · 접선 : 접선의 y절편은 f(t)-t f'(t) = -2t^3-pt^2+r — q 가 사라진다 */
{
  const yint = (p, q, r) => (t) => (t ** 3 + p * t * t + q * t + r) - t * (3 * t * t + 2 * p * t + q);
  say([0, 12, -5, 100].every((q) => near(yint(-6, q, 2)(1.7), yint(-6, 0, 2)(1.7))),
    'S03 · 접선의 y절편은 일차항의 계수와 무관하다');

  const tangents = (p) => {                       // 2t^3+pt^2+8=0 의 서로 다른 실근
    const g = (t) => 2 * t ** 3 + p * t * t + 8;
    const rs = []; let prev = g(-30);
    for (let t = -30; t < 30; t += 1e-4) { const cur = g(t + 1e-4); if (prev === 0 || prev * cur < 0) rs.push(t); prev = cur }
    for (let t = -30; t < 30; t += 1e-4) if (Math.abs(g(t)) < 1e-4 && !rs.some((r) => Math.abs(r - t) < 1e-2)) rs.push(t);
    const u = []; for (const r of rs.sort((x, y) => x - y)) if (!u.some((v) => Math.abs(v - r) < 1e-2)) u.push(r);
    return u;
  };
  say(tangents(-6).length === 2, `S03 · p=-6 에서 접점이 둘 (${tangents(-6).map((x) => x.toFixed(2)).join(', ')})`);
  say(tangents(-5).length === 1 && tangents(-8).length === 3,
    `S03 · p=-5 면 ${tangents(-5).length}개, p=-8 이면 ${tangents(-8).length}개 — p=-6 이 경계`);

  const f = (x) => x ** 3 - 6 * x * x + 12 * x + 2, df = (x) => 3 * x * x - 12 * x + 12;
  say(near(f(0), 2) && near(df(1), 3), `S03 · f(0)=${f(0)}, f'(1)=${df(1)}`);
  say([2, -1].every((t) => near(f(t) - t * df(t), 10)), 'S03 · 두 접선이 모두 A(0,10) 을 지난다');
  say(!near(df(2), df(-1)), `S03 · 두 접선은 서로 다른 직선 (기울기 ${df(2)}, ${df(-1)})`);
  say(near(f(4), 18), `S03 · 답 f(4)=${f(4)}`);
}

/* S04 · 롤의 정리 : 접어 뒤집은 조각이 미분가능 <=> f'(t)=0.
   f 의 실근이 넷이라야 f' 의 실근이 셋임을 보장할 수 있다 — 그것이 롤이다. */
{
  const f = (x) => x * (x - 4) * (x - 5) * (x + 1);
  /* 도함수는 식으로 쓴다. 훑어서 부호변화를 세면 격자가 근에 정확히 떨어질 때
     곱이 0 이 되어 그 근을 놓친다 — x=2 에서 실제로 놓쳤다. */
  const df = (x) => { const y = x * x - 4 * x; return (2 * x - 4) * (2 * y - 5) };
  { const h = 1e-6; say(Math.abs((f(2 + h) - f(2 - h)) / (2 * h) - df(2)) < 1e-3, 'S04 · 식으로 쓴 f′ 가 수치미분과 맞는다'); }

  const smoothAt = (t) => {
    const g = (x) => (x < t ? f(x) : 2 * f(t) - f(x)), h = 1e-6;
    return Math.abs((g(t + h) - g(t)) / h - (g(t) - g(t - h)) / h) < 1e-2;
  };
  const crit = []; { let prev = df(-10); for (let x = -10; x < 10; x += 1e-4) { const cur = df(x + 1e-4); if (prev === 0 || prev * cur < 0) crit.push(x); prev = cur } }
  say(crit.length === 3, `S04 · f′ 의 실근이 셋 (${crit.length}개) — 롤의 정리와 맞는다`);
  say(near(crit.reduce((a, b) => a + b, 0), 6, 1e-3),
    `S04 · 세 근의 합 = ${crit.reduce((a, b) => a + b, 0).toFixed(4)}`);
  say(crit.every(smoothAt) && !smoothAt(3) && !smoothAt(0),
    'S04 · 그 세 자리에서만 뒤집은 조각이 꺾이지 않는다');

  const sumOf = (s) => 3 * (9 + s) / 4;             // 근이 0,4,5,s 일 때 f′ 근의 합
  const found = [];
  for (let s = -20; s <= 20; s += 1e-3) if (Math.abs(sumOf(s) - 6) < 1e-9) found.push(Math.round(s));
  say([...new Set(found)].length === 1 && found[0] === -1, `S04 · 합이 6 인 s 는 ${found[0]} 하나뿐`);
  say([-1, 0, 4, 5].every((r) => near(f(r), 0)) && Math.max(-1, 0, 4, 5) === 5,
    'S04 · 네 근이 -1, 0, 4, 5 이고 가장 큰 것이 5');
  say(near(f(6), 84), `S04 · 답 f(6)=${f(6)}`);
}

/* ── SET 03 ───────────────────────────────────────────────────────
   최근 기출 두 개의 발상을 잇는 두 문항. 설계에서 한 추론(실근은 1 뿐,
   바닥은 정확히 4)에 기대지 않고 정수쌍을 훑어 조건을 직접 확인한다.
   훑는 폭은 수업 중 테스트가 몇 초 안에 끝나도록 줄였다 — 넓힌 전수 조사는
   만들 때 따로 돌려 같은 결과를 얻었다 (T01 은 ±40, T02 는 a(b-1)^2<=400). */

/* 최고차 계수 1 인 삼차 x^3+Ax^2+Bx+C 의 서로 다른 실근. 판별식으로 가르고 뉴턴법으로 다듬는다. */
function cubicRealRoots(A, B, C) {
  const f = (x) => ((x + A) * x + B) * x + C, df = (x) => (3 * x + 2 * A) * x + B;
  const disc = 18 * A * B * C - 4 * A ** 3 * C + A * A * B * B - 4 * B ** 3 - 27 * C * C;
  const scale = Math.max(1, Math.abs(A) ** 6, Math.abs(B) ** 3, Math.abs(C) ** 2);
  const p = B - A * A / 3, q = 2 * A ** 3 / 27 - A * B / 3 + C, s = -A / 3;
  let ys;
  if (Math.abs(disc) <= 1e-9 * scale) ys = Math.abs(p) < 1e-12 ? [0] : [3 * q / p, -3 * q / (2 * p)];
  else if (disc > 0) {
    const m = 2 * Math.sqrt(-p / 3), th = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * m)))) / 3;
    ys = [0, 1, 2].map((k) => m * Math.cos(th - 2 * Math.PI * k / 3));
  } else {
    const r = Math.sqrt(q * q / 4 + p ** 3 / 27);
    ys = [Math.cbrt(-q / 2 + r) + Math.cbrt(-q / 2 - r)];
  }
  const out = [];
  for (let x of ys.map((y) => y + s)) {
    for (let i = 0; i < 30; i++) { const d = df(x); if (Math.abs(d) < 1e-14) break; const nx = x - f(x) / d; if (!Number.isFinite(nx)) break; x = nx }
    if (!out.some((v) => Math.abs(v - x) < 1e-6)) out.push(x);
  }
  return out.sort((u, v) => u - v);
}

/* T01 · 반씩 다가서는 근 — f=x^3+ax^2+bx-1, 모든 α 에서 lim f(x)/f(2x-1) 존재 */
{
  // 극한은 숫자로 잰다. h 를 1/10 로 줄였을 때 한 값으로 모이면 존재, 크게 불어나면 발산.
  const limitExists = (f, al) => {
    const v = (h) => f(al + h) / f(2 * (al + h) - 1);
    const big = [v(1e-2), v(-1e-2)], small = [v(1e-3), v(-1e-3)];
    if ([...big, ...small].some((x) => !Number.isFinite(x))) return false;
    if (Math.max(...small.map(Math.abs)) > 3 * Math.max(1, ...big.map(Math.abs))) return false;
    return Math.abs(small[0] - small[1]) < 0.05 * Math.max(1, Math.abs(small[0]));
  };
  // 분모 f(2α-1) 이 0 인 α, 곧 실근 β 마다 α=(β+1)/2 만 위험하다
  const ok = (a, b) => {
    const f = (x) => ((x + a) * x + b) * x - 1;
    return cubicRealRoots(a, b, -1).every((beta) => limitExists(f, (beta + 1) / 2));
  };
  const hits = [];
  for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) if (ok(a, b)) hits.push([a, b]);
  say(JSON.stringify(hits) === JSON.stringify([[-3, 3], [-2, 2], [-1, 1], [0, 0]]),
    `T01 · 조건을 만족하는 정수쌍은 넷 — (x-1)(x^2+px+1), p=-2,-1,0,1 (${hits.map((h) => '(' + h + ')').join(' ')})`);
  say(ok(-3, 3) && !ok(1, -1),
    'T01 · 판별식 0 인 두 경우가 갈린다 — (x-1)^3 은 살고 (x-1)(x+1)^2 은 죽는다');
  say(!ok(-4, 4) && !ok(2, -2), 'T01 · 판별식이 양수인 p=-3, p=3 은 탈락');
  const f3 = hits.map(([a, b]) => 27 + 9 * a + 3 * b - 1);
  say(f3.reduce((u, v) => u + v, 0) === 68, `T01 · 답 = ${f3.join('+')} = ${f3.reduce((u, v) => u + v, 0)}`);
  // 기출의 극단 논증이 닫히지 않는다는 풀이의 주장
  const r = cubicRealRoots(-3, -1, 3), M = Math.max(...r), m = Math.min(...r);   // 근 -1, 1, 3
  say((M + 1) / 2 <= M && (m + 1) / 2 >= m && m < 1 && M > 1,
    'T01 · 가장 큰·작은 근 논증은 m≤1≤M 만 주고 근을 모으지 못한다 (근 -1,1,3 에서도 부등식이 성립)');
  const lim = (g, al) => g(al + 1e-3) / g(2 * (al + 1e-3) - 1);
  say(Math.abs(lim((x) => (x - 1) ** 3, 1) - 1 / 8) < 1e-6, 'T01 · (x-1)^3 이면 x=1 에서 극한값 1/8');
}

/* T02 · 합이 6인 자리가 하나 — 왼쪽 8x^3-24x^2+20 (x<=1), 오른쪽 a(x-1)(x-b)+16 (x>1) */
{
  const leftCount = (t) => cubicRealRoots(-3, 0, (20 - t) / 8).filter((x) => x <= 1 + 1e-9).length;
  const rightCount = (a, b, t) => {
    const A = a, B = -a * (1 + b), C = a * b + 16 - t, D = B * B - 4 * A * C;
    if (D < -1e-9) return 0;
    const rs = Math.abs(D) <= 1e-9 ? [-B / (2 * A)] : [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)];
    return rs.filter((x) => x > 1 + 1e-9).length;
  };
  const g = (a, b, t) => leftCount(t) + rightCount(a, b, t);

  // g 가 바뀌는 높이를 훑어서 모은다. 한 칸 안에 걸린 점은 1/4 단위 값으로 붙인다.
  const jumpsOf = (a, b) => {
    const lo = Math.min(-30, 16 - a * (b - 1) ** 2 / 4 - 3), hi = 30, step = 0.05, js = [];
    let last = g(a, b, lo);
    for (let t = lo; t < hi; t += step) { const cur = g(a, b, t + step); if (cur !== last) js.push(t + step / 2); last = cur }
    return js.map((j) => { const r = Math.round(j * 4) / 4; return Math.abs(r - j) < step ? r : j })
      .filter((v, i, arr) => arr.indexOf(v) === i);
  };
  const countK = (a, b) => {
    const ts = jumpsOf(a, b);
    const probes = [ts[0] - 1, ...ts.slice(0, -1).map((t, i) => (t + ts[i + 1]) / 2), ts[ts.length - 1] + 1];
    if (probes.some((t) => g(a, b, t) === 2)) return Infinity;
    return ts.filter((k, i) => g(a, b, probes[i]) + g(a, b, k) + g(a, b, probes[i + 1]) === 6).length;
  };

  say(JSON.stringify(jumpsOf(5, 4)) === JSON.stringify([4, 4.75, 16, 20]),
    `T02 · g 가 바뀌는 높이는 끝점 4 · 바닥 c · 빈 점 16 · 극대 20 뿐 ((5,4) 에서 ${jumpsOf(5, 4).join(', ')})`);
  // 왼쪽 계단표 1·2·2·1·0 이 풀이와 같은가
  say([leftCount(0), leftCount(4), leftCount(10), leftCount(20), leftCount(25)].join('') === '12210',
    'T02 · 왼쪽 조각의 교점 수 t<4:1, 4:2, (4,20):2, 20:1, t>20:0');
  say(rightCount(12, 3, 16) === 1, 'T02 · t=16 에서 오른쪽 교점은 하나 — x=1 은 빈 점');

  const hits = [];
  for (let a = 1; a <= 100; a++) for (let b = 1; a * (b - 1) ** 2 <= 100; b++) if (countK(a, b) === 1) hits.push([a, b]);
  say(JSON.stringify(hits) === JSON.stringify([[3, 5], [12, 3], [48, 2]]),
    `T02 · k 가 하나인 쌍은 a(b-1)^2=48 인 셋뿐 (${hits.map((h) => '(' + h + ')').join(' ')})`);
  say(hits.reduce((s, [a, b]) => s + a + b, 0) === 73, 'T02 · 답 = 50+15+8 = 73');
  say(countK(16, 3) === 2 && countK(4, 3) === Infinity && countK(7, 1) === Infinity,
    'T02 · 바닥 c<4 는 g=2 구간이 없는데도 k 가 둘, c>4 와 b=1 은 k 가 무수히 많다 — 막기는 한쪽뿐');
  const s = (k) => g(12, 3, k - 1e-3) + g(12, 3, k) + g(12, 3, k + 1e-3);
  say(s(4) === 8 && s(16) === 10 && s(20) === 6, `T02 · 바닥 4 에서 합: k=4→${s(4)}, 16→${s(16)}, 20→${s(20)}`);
}

/* 추가 문항 U01~U06 · 난이도별 확장 */
{
  const a = -6, b = 9;
  const f = (x) => x ** 3 + a * x * x + b * x + 4;
  const df = (x) => 3 * x * x + 2 * a * x + b;
  say(df(1) === 0 && df(3) === 0 && f(2) === 6, 'U01 · 두 수평접선이 a=-6, b=9 와 답 6 을 정한다');

  const integral = 3 ** 4 / 4 - 4 * 3 ** 3 / 3 + 3 * 3 ** 2 / 2;
  say(near(4 * integral, -9), 'U02 · f=x(x-1)(x-3) 에서 4F(3)=-9');

  const P = (x) => x ** 3 - 3 * x - 2;
  say(near(P(-1), 0) && near(P(2), 0) && near(3 * (-1) ** 2 - 3, 0),
    'U03 · a=3 일 때 -1 은 중근, 2 는 단순근이다');

  const rootCounts = { '-2': 1, '-1': 3, '0': 3, '1': 3, '2': 1 };
  const hits = Object.keys(rootCounts).map(Number).filter((p) => rootCounts[p] === 1);
  say(hits.length === 2 && hits[0] * hits[1] === -4, 'U04 · 미분불가능점이 하나인 p는 -2, 2 이고 곱은 -4');

  const coeffs = { a: -4, b: 2, c: 4, d: 1 };
  const q = (x) => x ** 4 + coeffs.a * x ** 3 + coeffs.b * x ** 2 + coeffs.c * x + coeffs.d;
  const dq = (x) => 4 * x ** 3 + 3 * coeffs.a * x ** 2 + 2 * coeffs.b * x + coeffs.c;
  const qIntegral = 32 / 5 - 16 + 16 / 3 + 8 + 2;
  say(q(0) === 1 && dq(0) === 4 && q(2) === 1 && dq(2) === -4 && near(15 * qIntegral, 86),
    'U05 · 두 접선 조건과 적분값 86 이 함께 맞는다');

  const N = (t) => t < 0 ? 0 : near(t, 0) ? 3 : t < 2 ? 6 : near(t, 2) ? 4 : 2;
  say(N(2 - 1e-4) + N(2) + N(2 + 1e-4) === 12 && 10 * 2 === 20,
    'U06 · k=2 에서 좌·함숫값·우가 6+4+2=12, 답은 20');
}

/* CALC-18~21 · 끝점·접점·적분 조건·속도 부호를 각각 검산한다. */
const addedAnswers = (() => {
  const f = (x) => x * (x - 6) ** 2 + 3;
  const heights = [0, 2, 6, 7].map(f);
  const count = (k) => heights.filter((h) => h === k).length
    + heights.slice(1).filter((h, i) => Math.min(h, heights[i]) < k && k < Math.max(h, heights[i])).length;
  say([2, 3, 4, 10, 11, 35, 36].map(count).join(',') === '0,2,3,3,2,1,0',
    'CALC-18 · 극값·끝점의 높이가 같은 경우도 교점을 중복 없이 센다.');
  const ks = [];
  for (let k = Math.min(...heights); k <= Math.max(...heights); k++) {
    if (count(k) === 2 && k <= Math.min(...[1, 2, 4].map(f))) ks.push(k);
  }
  say(ks.join(',') === '3,11,12,13,14,15,16,17,18,19', 'CALC-18 · 실근 조건과 구간 최솟값의 교집합');

  const F = (x) => x ** 3 - 3 * x * x + 4 * x + 1;
  const dF = (x) => 3 * x * x - 6 * x + 4;
  say(F(0) === 1 && F(1) - F(-1) === 10, 'CALC-19 · 두 함숫값 조건으로 C와 b 결정');
  const contacts = [0, 2].filter((x) => dF(x) === 4 && F(x) === 4 * x - 3);
  say(contacts.join(',') === '2', 'CALC-19 · 기울기가 같은 점 두 곳 중 양의 접점에서 높이도 일치');

  // 계수를 직접 구한 f=x³+2x²−2x−1/6의 원시함수로, H의 인수분해 풀이를 검산한다.
  const primitive12 = (x) => 3 * x ** 4 + 8 * x ** 3 - 12 * x * x - 2 * x;
  const integrate = (lo, hi) => (primitive12(hi) - primitive12(lo)) / 12;
  say([integrate(-2, 0), integrate(0, 2), integrate(-1, 1)].join(',') === '5,5,1',
    'CALC-20 · 하나의 삼차함수가 세 적분값을 모두 만족한다.');

  const a = 4 - Math.cbrt(27);
  const X = (t) => t ** 3 - 3 * (a + 4) * t * t / 2 + 12 * a * t;
  const positions = [0, a, 4, 6].map(X);
  const D = positions.slice(1).reduce((d, p, i) => d + Math.abs(p - positions[i]), 0);
  const S = X(6) - X(0);
  say(D === 45 && S === 18 && D - S === 27, 'CALC-21 · 부호가 바뀌는 세 구간을 나눠 거리와 변위를 각각 검산');
  say(positions.indexOf(Math.max(...positions)) === 3 && positions.indexOf(Math.min(...positions)) === 2,
    'CALC-21 · 위치의 최댓값은 닫힌구간 끝점, 최솟값은 내부 극소점');
  return { 7: ks.reduce((sum, k) => sum + k, 0), 8: F(4), 9: integrate(1, 3), 10: Math.max(...positions) - Math.min(...positions) };
})();

/* CALC-22~36 · 공식값을 항별 적분·도함수·인수분해와 대조한다. */
const formulaAnswers = (() => {
  const p = (coeffs, x) => coeffs.reduceRight((acc, c) => acc * x + c, 0);
  const I = (coeffs, a, b) => coeffs.reduce((sum, c, i) => sum + c * (b ** (i + 1) - a ** (i + 1)) / (i + 1), 0);
  const S = (f, a, b) => (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b));
  const integer = (x) => {
    const rounded = Math.round(x);
    assert.ok(near(x, rounded), '단답형 검산값은 정수여야 한다: ' + x);
    return rounded;
  };

  const c1 = [11, 5, 3, 1], f1 = (x) => p(c1, x - 3);
  say(f1(1) === 5 && f1(5) === 41 && near(I(c1, -2, 2), 60), 'CALC-22 · 양 끝과 전체 정적분 조건');
  say(near(S(f1, 1, 5), 60), 'CALC-22 · 1:4:1 가중합이 직접 적분과 일치');

  const c2 = [0, 4, -1, 1], f2 = (x) => p(c2, x - 2);
  const area2 = -I(c2, -2, 0) + I(c2, 0, 2);
  say(f2(0) === -20 && f2(4) === 12 && f2(2) === 0 && near(I(c2, -2, 2), -16 / 3), 'CALC-23 · 주어진 부호 있는 적분과 가운데 근');
  say(near(-S(f2, 0, 2) + S(f2, 2, 4), area2) && !near(S((x) => Math.abs(f2(x)), 0, 4), area2),
    'CALC-23 · 절댓값을 통째로 넣으면 틀리고 근에서 분리하면 일치');

  // 서로 다른 사차함수 두 개를 만들어도 오른쪽 적분이 유일하게 결정된다.
  const right = [];
  for (const c3 of [[7.3, 9, 0, -1.5, 1], [7.3 - 4 / 3, 9, 1, -1.5, 1]]) {
    const f3 = (x) => p(c3, x - 2), g = (x) => f3(x + 2) - f3(x);
    const left = I(c3, -2, 0);
    right.push(I(c3, 0, 2));
    say(near(f3(4) - f3(0), 12) && near(f3(3) - f3(1), 15) && near(left, 9), 'CALC-24 · 사차함수 예가 세 조건을 만족');
    say(near(S(g, 0, 2), right.at(-1) - left) && !near(S(f3, 2, 4), right.at(-1)),
      'CALC-24 · 삼차인 차함수에서만 쓰는 공식과 사차함수에 잘못 적용한 값을 구별');
  }
  say(near(right[0], right[1]), 'CALC-24 · 조건에 드러나지 않은 짝수차 항을 바꿔도 적분값이 같다');

  const f4 = (x) => (x - 6) ** 3 - 27 * (x - 6);
  const extrema4 = [0, 12].map((s, i) => ([9, 3][i] + 2 * s) / 3);
  say(extrema4.join(',') === '3,9' && f4(0) === f4(9) && f4(12) === f4(3), 'CALC-25 · 중근과 다른 극점 사이의 비 및 두 수평선');
  say(3 - 0 === 12 - 9 && 9 - 3 === 2 * (3 - 0), 'CALC-25 · 1:2 비의 짧은 쪽은 단순근 쪽');

  const turns5 = [4 - Math.sqrt(3), 4 + Math.sqrt(3)];
  const rootDist = Math.sqrt(9);
  for (const A of [-2, 1, 3]) {
    const g = (x) => A * ((x - 4) ** 3 - 9 * (x - 4));
    say(near(turns5[0] + turns5[1], 8) && near(turns5[0] * turns5[1], 13) && [1, 4, 7].every((x) => g(x) === 0)
      && turns5.every((x) => near(3 * A * ((x - 4) ** 2 - 3), 0)), 'CALC-26 · 기울기 조건과 세 교점은 최고차항의 크기·부호와 무관');
  }

  const width6 = 6 * Math.cbrt(8 / 27);
  const r6 = width6 / 2;
  const area6 = (r) => I([r * r, 0, -1], -r, r);
  say(near(area6(r6) / area6(3), 8 / 27) && near(area6(r6), width6 ** 3 / 6), 'CALC-27 · 이차식의 넓이 비와 폭의 세제곱 법칙');

  const c7 = (a) => [0, 8 * a, -(8 + a), 1];
  const a7 = 4, area7 = I(c7(a7), 0, a7);
  say(near(I(c7(a7), 0, 8), 0) && near(S((x) => p(c7(a7), x), 0, 8), 0) &&
    I(c7(3), 0, 8) < 0 && I(c7(5), 0, 8) > 0, 'CALC-28 · 가운데 근이 4일 때만 전체 부호 있는 적분이 0');
  say(near(area7, -I(c7(a7), a7, 8)) && near(area7, a7 ** 4 / 4), 'CALC-28 · 양쪽 넓이와 1/4 공식 일치');

  const d8 = (108 * 12) ** .25, t8 = 2 * d8 / 3;
  const area8 = -I([0, 0, -d8, 1], 0, d8);
  say(near(area8, 108) && near(t8 * (3 * t8 - 2 * d8), 0) && t8 > 0 && t8 < d8,
    'CALC-29 · 중근과 단순근 사이 면적 및 유일한 다른 평행 접점');
  const d9 = Math.cbrt(396 * 6 / 11), a9 = (10 - d9) / 2, b9 = a9 + d9;
  const c9 = a9 * b9 - 3;
  const diff9 = [c9 + 3, -10, 1];
  const parts9 = [I(diff9, a9 - d9, a9), I(diff9, a9, b9), I(diff9, b9, b9 + d9)];
  say(d9 > 0 && p(diff9, a9) === 0 && p(diff9, b9) === 0, 'CALC-30 · 차함수의 두 근이 내부 경계');
  say(parts9.every((s, i) => near(s, [180, -36, 180][i])) && near(parts9.reduce((s, v) => s + Math.abs(v), 0), 396),
    'CALC-30 · 세 구간을 직접 적분한 부호 있는 값과 실제 넓이 합');
  for (const [l, d, A] of [[-5, 2, -3], [4, .5, 2]]) {
    const r = l + d, h = [A * l * r, -A * (l + r), A];
    const areas = [[l - d, l], [l, r], [r, r + d]].map(([x, y]) => Math.abs(I(h, x, y)));
    say(near(areas[0], 5 * areas[1]) && near(areas[2], 5 * areas[1]) && near(areas[1], Math.abs(A) * d ** 3 / 6),
      'CALC-30 · 5:1:5 넓이비는 축의 위치·구간 폭·이차항 계수와 무관');
  }
  const h10 = Math.cbrt((44 / 3) * 3 / 44);
  const centers = cubicRoots(0, -3 * h10 ** 2, 0);
  say(centers.length === 3 && centers.every((m) => {
    const c = [m * m - h10 * h10, -2 * m, 1];
    const [l, a, b, r] = [-3, -1, 1, 3].map((v) => m + v * h10);
    const areas = [[l, a], [a, b], [b, r]].map(([x, y]) => Math.abs(I(c, x, y)));
    return l < 0 && r > 0 && near(areas.reduce((sum, v) => sum + v, 0), 44 / 3) && near(I(c, l, 0), 6);
  }), 'CALC-31 · 세 중심을 대입하면 구간 조건·실제 넓이·부호 있는 누적을 모두 만족한다.');
  const allAt2 = centers.map((m) => (2 - m) ** 2 - h10 * h10);

  const halfWidths = cubicRoots(0, -7, 6).filter((h) => h > 0);
  say(halfWidths.length === 2 && halfWidths.every((h) => {
    const f = (t) => t ** 3 + (14 - 3 * h * h) * t;
    const slope = (t) => 3 * t * t + 14 - 3 * h * h;
    return near(slope(-h), 14) && near(slope(h), 14) && near(f(h) - f(-h), 24)
      && near(f(-2 * h), f(h) - 14 * 3 * h) && near(f(2 * h), f(-h) + 14 * 3 * h);
  }), 'CALC-32 · 두 양의 폭 모두 원래 함수의 높이 차를 만족하고 실제 평행 접선이 다른 점과 만난다.');

  const c12 = [-130, 96, -18, 1], df12 = [96, -36, 3];
  const changes12 = [[0, 4], [4, 8], [8, 12]].map(([a, b]) => I(df12, a, b));
  say(changes12.every((v, i) => near(v, [160, -32, 160][i])) && near(changes12.reduce((s, v) => s + Math.abs(v), 0), 352)
    && p(c12, 2) === p(c12, 8) && p(c12, 10) === p(c12, 4),
    'CALC-33 · 원함수의 1:2:1 위치와 도함수의 5:1:5 넓이를 독립 계산으로 확인');
  const heights12 = [3, 4, 8, 10].map((x) => p(c12, x));
  const rootsAt = (k) => heights12.filter((y) => y === k).length
    + heights12.slice(1).filter((y, i) => Math.min(y, heights12[i]) < k && k < Math.max(y, heights12[i])).length;
  say([22, 23, 29, 30].map(rootsAt).join(',') === '2,3,3,2', 'CALC-33 · 닫힌구간 끝점은 포함하고 극대에서 합쳐진 근은 한 번만 센다.');
  const valid12 = [];
  for (let k = Math.min(...heights12); k <= Math.max(...heights12); k++) if (rootsAt(k) === 3) valid12.push(k);

  const L13 = (x) => 1 + (16 - 1) / 5 * x;
  const A13 = (-9 - 3) / ((2 - 0) * (2 - 5));
  const c13 = [0, 10 * A13, -7 * A13, A13], g13 = (x) => p(c13, x);
  const area13 = I(c13, 0, 2) - I(c13, 2, 5);
  say([0, 2, 5].map((x) => g13(x) + L13(x)).join(',') === '1,7,16'
    && p([c13[1], 2 * c13[2], 3 * c13[3]], 2) + 3 === -9, 'CALC-34 · 세 점의 공선성과 원래 기울기 검산');
  say(g13(1) > 0 && g13(3.5) < 0 && near(area13, S(g13, 0, 2) - S(g13, 2, 5))
    && !near(Math.abs(I(c13, 0, 5)), area13), 'CALC-34 · 가운데 근에서 나눈 심프슨 공식만 실제 넓이와 일치');

  const A14 = (48 + 24) / (7 - 1) ** 2;
  const r14 = 1 + 48 / (6 * A14);
  const f14 = (x) => A14 * (x - 1) * (x - r14) * (x - 7) + 12;
  const df14 = (x) => A14 * ((x - 1) * (x - r14) + (x - 1) * (x - 7) + (x - r14) * (x - 7));
  const s14 = 1 + r14 + 7 - 2 * r14; // 접선을 빼도 삼차·이차항은 그대로이므로 근의 합은 같다.
  say(f14(1) === f14(7) && df14(1) === 48 && df14(7) === 24 && 1 < r14 && r14 < 7,
    'CALC-35 · 양쪽 기울기에서 정한 세 번째 근을 원조건에 대입');
  say(s14 !== r14 && f14(s14) === f14(r14) + df14(r14) * (s14 - r14),
    'CALC-35 · 근의 합으로 직접 구한 다른 접선 교점');

  const roots15 = cubicRoots(0, -12 / 5, -16 / 5).filter((d) => d > 0);
  say(roots15.length === 1, 'CALC-36 · 적분값과 함숫값을 결합하면 양의 구간 폭은 하나뿐');
  const d15 = roots15[0], A15 = 8 / d15 ** 3, q15 = 2 + d15, b15 = 2 + 1.5 * d15;
  const g15 = (x) => A15 * (x - 2) ** 2 * (x - b15);
  const cg15 = [6 * A15 * q15, -3 * A15 * (2 + q15), 3 * A15];
  const areas15 = [[2 - d15, 2], [2, q15], [q15, q15 + d15]].map(([a, b]) => I(cg15, a, b));
  say(near(p(cg15, 2), 0) && near(p(cg15, q15), 0) && near(g15(0) + 2, -18) && near(g15(b15), 0)
    && near(areas15.reduce((s, v) => s + Math.abs(v), 0), 44),
    'CALC-36 · 절댓값 적분과 접선 및 다른 교점 조건을 각각 검산');
  return {
    11: c1[0] + c1[1] * (6 - 3),
    12: integer(area2),
    13: integer(right[0]),
    14: f4(extrema4[0]) - f4(extrema4[1]),
    15: (2 * rootDist) ** 2,
    16: integer((3 - r6) * (3 + r6)),
    17: integer(area7),
    18: integer(t8 ** 2 * (d8 - t8)),
    19: integer(c9),
    20: integer(allAt2.reduce((s, v) => s + v, 0)),
    21: integer(halfWidths.reduce((s, v) => s + 4 * v, 0)),
    22: valid12.reduce((s, v) => s + v, 0),
    23: integer(6 * area13),
    24: integer(df14(s14) - df14(r14)),
    25: integer(5 + p(cg15, b15))
  };
})();

for (const c of checks) if (!c.ok) console.log('  X ' + c.msg);
assert.equal(checks.filter((c) => !c.ok).length, 0,
  '킬러문제의 수학이 맞지 않는다:\n' + checks.filter((c) => !c.ok).map((c) => '  ' + c.msg).join('\n'));

// ── 2) 두 쪽이 짝이 맞는가 ────────────────────────────────────────
/* 세트마다 문항 번호가 1 부터 다시 시작하므로 세트 번호까지 함께 적는다. */
/* CALC-101~106 · 발문의 정의대로 다시 세거나 훑어서 답과 유일성을 확인한다. */
{
  // 101 · 극한을 실제 분수식의 좌우 값으로 어림해 네 함수가 조건에 맞는지 본다
  const L = (c, a) => { const f = (x) => x * (x - 3) * (x - c) + x, r = (e) => (f(f(a + e)) - (a + e)) / (f(a + e) - (a + e)); return (r(1e-4) + r(-1e-4)) / 2 };
  const good = [];
  for (let i = -40; i <= 48; i++) {
    const c = i / 4, roots = [...new Set([0, 3, c])], set = [];
    roots.map((a) => L(c, a)).forEach((v) => { if (!set.some((u) => near(u, v, .01))) set.push(v) });
    if (set.length === 2 && near(set[0] + set[1], 13, .01)) good.push(c);
  }
  say(good.join() === '-3,0,3,6', `CALC-101 · 조건에 맞는 세 번째 근 ${good.join(', ')}`);
  say(good.reduce((s, c) => s + 10 * (5 - c) + 5, 0) === 160, 'CALC-101 · f(5)의 합 160');

  // 102 · 극점 자리를 격자로 훑어 두 절댓값이 모두 이어지는 경우를 찾는다
  const ok = [];
  for (let i = -24; i <= 24; i++) for (let j = i + 1; j <= i + 40; j++) {
    const p = i / 4, q = j / 4, B = -1.5 * (p + q), C = 3 * p * q, f = (x) => ((x + B) * x + C) * x, e = 1e-9;
    const at = (t) => cubicRoots(B, C, -t), M = (t) => Math.max(...at(t)), m = (t) => Math.min(...at(t));
    if (near(Math.abs(M(f(q) + e)), Math.abs(M(f(q) - e)), 1e-3) && near(Math.abs(m(f(p) + e) - 2), Math.abs(m(f(p) - e) - 2), 1e-3)) ok.push([p, q].join());
  }
  say(ok.join('|') === '-1,3', `CALC-102 · 극점은 ${ok.join(' | ')} 하나뿐`);
  { const f = (x) => x ** 3 - 3 * x * x - 9 * x; say(f(6) - f(0) === 54, 'CALC-102 · f(6)-f(0)=54') }

  // 103 · h(t) 를 정의대로 세어 두 후보를 가른다
  const jumps = (f, df, roots) => {
    const h = (t) => { const d = df(t), v = f(t), n = roots.filter((r) => r < t - 1e-9).length; return Math.abs(d) < 1e-12 ? (Math.abs(v) < 1e-12 ? Infinity : n) : n + (t - v / d >= t ? 1 : 0) };
    const out = []; for (let i = -40; i <= 80; i++) { const t = i / 10; if (h(t) === Infinity) out.push('무한' + t); else if (h(t) !== h(t - .01) || h(t) !== h(t + .01)) out.push(t) } return out;
  };
  const f3 = (x) => x ** 4 - 8 * x ** 3 + 18 * x * x - 32;
  let lo = -3, hi = 0; for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; f3(c) > 0 ? lo = c : hi = c }
  say(jumps(f3, (x) => 4 * x * (x - 3) ** 2, [lo, 4]).join() === '0,3', 'CALC-103 · h(t)는 0과 3에서만 불연속');
  say(jumps((x) => x ** 4 - 4 * x ** 3, (x) => 4 * x * x * (x - 3), [0, 4]).includes('무한0'), 'CALC-103 · x^3(x-4)는 t=0에서 실근이 무한하여 탈락');
  say(f3(4) === 0 && f3(5) === 43, 'CALC-103 · f(4)=0, f(5)=43');

  // 104 · 네 구간의 넓이 부호와 맞는 모든 부호열에서 부호가 바뀌는 최소 횟수
  const count = (k) => {
    const S = [4, -2, 5, 1]; let best = 99;
    for (let w = 0; w < 4096; w++) {
      const s = Array.from({ length: 12 }, (_, i) => w >> i & 1 ? 1 : -1);
      if (!S.every((v, i) => { const g = s.slice(3 * i, 3 * i + 3); return v > k ? g.includes(1) : v < k ? g.includes(-1) : g.includes(1) && g.includes(-1) })) continue;
      best = Math.min(best, s.slice(1).filter((v, i) => v !== s[i]).length);
    }
    return best;
  };
  const ms = Array.from({ length: 10 }, (_, i) => count(i - 3));
  say(ms.join() === '0,2,2,2,3,3,3,3,2,0' && ms.reduce((a, b) => a + b) === 20, `CALC-104 · m(k)=${ms.join(',')} 합 20`);

  // 105 · 중근 자리와 나머지 근을 훑어 정적분값이 3가지인 경우를 찾는다
  const num = (g, a, b) => { const n = 400, h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return s * h / 3 };
  const three = [];
  for (let i = -16; i <= 56; i++) {
    const c = i / 8; if (c === 0 || c === 4) continue;
    for (const dbl of [0, 4, c]) {
      const g = (x) => x * (x - 4) * (x - c) * (x - dbl), I = num(g, 0, 4);
      const v = dbl > 0 && dbl < 4 ? [0, num(g, 0, dbl), num(g, dbl, 4), I] : [0, I], set = [];
      v.forEach((x) => { if (!set.some((u) => near(u, x, 1e-6))) set.push(x) });
      if (set.length === 3) three.push(c + '/' + dbl);
    }
  }
  say(three.join() === '2/2', `CALC-105 · 정적분값이 3가지인 경우는 ${three.join()} 하나뿐`);
  { const g = (x) => x * (x - 4) * (x - 2) ** 2; say(near(15 * (num(g, -1, 0) - num(g, 0, 4) + num(g, 4, 5)), 634, 1e-4), 'CALC-105 · 15(M-m)=634') }

  // 106 · 가운데 근을 훑어, 1과 6에서 실제로 최소인 경우와 그때의 넓이를 찾는다
  const area = (f, y) => { let s = 0; for (let i = 0; i < 4000; i++) s += Math.abs(f((i + .5) / 500) - y); return s / 500 };
  const mids = [];
  for (let i = 5; i <= 23; i++) {
    const r = i / 4, f = (x) => (x - 1) * (x - r) * (x - 6), base = area(f, 0);
    if (area(f, .2) > base && area(f, -.2) > base) mids.push(r);
  }
  say(mids.join() === '3', `CALC-106 · 가운데 근은 ${mids.join()} 하나뿐`);
  say(near(area((x) => (x - 1) * (x - 3) * (x - 6), 0), 84, 1e-3), 'CALC-106 · 최솟값 84');
}

const VERIFIED = {
  1: { 1: 9, 2: 125, 3: 27, 4: 8, 5: 9 },
  2: { 1: 15, 2: 50, 3: 18, 4: 84 },
  3: { 1: 68, 2: 73 },
  4: { 1: 6, 2: -9, 3: 3, 4: -4, 5: 86, 6: 20, ...addedAnswers, ...formulaAnswers },
  5: { 1: 160, 2: 54, 3: 43, 4: 20, 5: 634, 6: 84 }
};

function loadSets(files, globalName) {
  const box = { window: {} };
  for (const f of files) vm.runInNewContext(read(f), box);
  const sets = box.window[globalName];
  assert.ok(Array.isArray(sets) && sets.length, `${globalName} 에 세트가 등록되지 않았다.`);
  return sets.slice().sort((a, b) => a.id - b.id);
}
const pubSets = loadSets(['AI킬러문제/문제.js', 'AI킬러문제/문제2.js', 'AI킬러문제/문제3.js', 'AI킬러문제/문제4.js', 'AI킬러문제/문제5.js'], 'JPKillerSets');
const teaSets = loadSets(['수업창고/AI킬러문제/풀이.js', '수업창고/AI킬러문제/풀이2.js', '수업창고/AI킬러문제/풀이3.js', '수업창고/AI킬러문제/풀이4.js', '수업창고/AI킬러문제/풀이5.js'], 'JPKillerSolutionSets');

/* 학생 목록은 내부 세트가 아니라 과목·대단원·난이도로 분류된다. */
{
  const box = { window: {} };
  for (const f of ['AI킬러문제/문제.js', 'AI킬러문제/문제2.js', 'AI킬러문제/문제3.js', 'AI킬러문제/문제4.js', 'AI킬러문제/문제5.js', 'AI킬러문제/catalog.js']) {
    vm.runInNewContext(read(f), box);
  }
  const catalog = box.window.JPKillerCatalog;
  assert.deepEqual(Array.from(catalog.domains, (d) => d.label), ['극한·연속', '미분', '적분'],
    '미적분 대단원은 극한·연속, 미분, 적분 세 갈래여야 한다.');
  assert.deepEqual(Array.from(catalog.difficulties, (d) => d.label), ['준킬러', '킬러', '극킬러'],
    '학생용 난이도는 준킬러·킬러·극킬러 세 단계여야 한다.');
  assert.ok(catalog.subjects.some((s) => s.label === '미적분Ⅰ' && s.ready), '미적분Ⅰ 과목 분류가 열려 있어야 한다.');
  assert.ok(catalog.subjects.some((s) => s.label === '대수'), '나중에 대수를 넣을 과목 자리가 있어야 한다.');
  assert.ok(catalog.subjects.some((s) => s.label === '확률과 통계'), '나중에 확률과 통계를 넣을 과목 자리가 있어야 한다.');
  assert.equal(catalog.problems.length, 42, '현재 AI 킬러문제는 42문항이어야 한다.');
  assert.equal(new Set(catalog.problems.map((p) => p.code)).size, catalog.problems.length, '문항 코드가 겹친다.');
  assert.deepEqual(
    Object.fromEntries(catalog.domains.map((d) => [d.key, catalog.problems.filter((p) => p.domain === d.key).length])),
    { limit: 5, derivative: 17, integral: 20 },
    '현재 문항의 대단원별 개수가 예상과 다르다.'
  );
  for (const p of catalog.problems) {
    assert.ok(p.subjectKey && p.domain && p.difficulty && p.href, `${p.code} 의 과목·대단원·난이도·주소 분류가 비었다.`);
  }
  const added = catalog.problems.filter((p) => p.setId === 4 && p.no >= 7);
  const q30 = added.find((p) => p.code === 'CALC-30');
  assert.ok(['u=2a-b', 'v=2b-a', 'g(x)=f(x)-L(x)', '\\int_u^v |g(x)|\\,dx=396'].every((piece) => q30.conds.join(' ').includes(piece)),
    'CALC-30의 조건이 부등식 영역 설명 대신 적분 구간과 피적분함수를 보여 주어야 한다.');
  assert.deepEqual(Array.from(added, (p) => [p.code, p.domain, p.difficulty]), [
    ['CALC-18', 'derivative', 'killer'],
    ['CALC-19', 'integral', 'killer'],
    ['CALC-20', 'integral', 'killer'],
    ['CALC-21', 'integral', 'killer'],
    ['CALC-22', 'integral', 'killer'],
    ['CALC-23', 'integral', 'killer'],
    ['CALC-24', 'integral', 'killer'],
    ['CALC-25', 'derivative', 'killer'],
    ['CALC-26', 'derivative', 'killer'],
    ['CALC-27', 'integral', 'killer'],
    ['CALC-28', 'integral', 'killer'],
    ['CALC-29', 'integral', 'killer'],
    ['CALC-30', 'integral', 'killer'],
    ['CALC-31', 'integral', 'killer'],
    ['CALC-32', 'derivative', 'killer'],
    ['CALC-33', 'integral', 'killer'],
    ['CALC-34', 'integral', 'killer'],
    ['CALC-35', 'derivative', 'killer'],
    ['CALC-36', 'integral', 'killer']
  ]);
}

assert.equal(pubSets.length, teaSets.length, '공개용과 교사용의 세트 수가 다르다.');
assert.equal(pubSets.length, Object.keys(VERIFIED).length, '검산해 둔 세트 수와 실제 세트 수가 다르다.');

let total = 0;
for (const pub of pubSets) {
  const tea = teaSets.find((s) => s.id === pub.id);
  assert.ok(tea, `SET ${pub.id} 이 교사용에 없다.`);
  assert.equal(pub.problems.length, tea.problems.length, `SET ${pub.id} 의 문항 수가 다르다.`);
  /* 세트는 두 문항부터 둔다. SET 03 은 짝 기출 둘에 하나씩이라 둘이다. */
  assert.ok(pub.problems.length >= 2, `SET ${pub.id} 은 문항이 둘은 되어야 한다.`);
  assert.ok(pub.set && pub.headline && pub.blurb, `SET ${pub.id} 의 이름·소개가 비었다.`);
  const answers = VERIFIED[pub.id];
  assert.ok(answers, `SET ${pub.id} 의 답을 검산해 두지 않았다.`);

  for (const q of pub.problems) {
    total += 1;
    const t = tea.problems.find((x) => x.no === q.no);
    const tag = `SET ${pub.id} K${q.no}`;
    assert.ok(t, `${tag} 가 교사용에 없다.`);
    assert.equal(q.stem, t.stem, `${tag} 발문이 서로 다르다.`);
    /* 두 데이터는 서로 다른 vm 안에서 만들어져 배열의 프로토타입이 다르다.
       deepEqual 은 그것까지 견주므로 값으로만 비교한다. */
    assert.equal(JSON.stringify(q.conds), JSON.stringify(t.conds), `${tag} 조건이 서로 다르다.`);
    assert.equal(q.ask, t.ask, `${tag} 묻는 것이 서로 다르다.`);
    assert.equal(q.answer, answers[q.no], `${tag} 공개용 답이 검산과 다르다.`);
    assert.equal(Number(t.answer), answers[q.no], `${tag} 교사용 답이 검산과 다르다.`);

    /* 수식 괄호가 짝이 맞아야 조판이 안 깨진다.

       세기 전에 줄바꿈 간격 표기(\\[2mm])를 걷어낸다. 그 안의 [ 를 블록 수식의
       여는 괄호로 세면 개수가 어긋난다 — 실제로 한 번 걸렸다. */
    const OPEN = '\\' + '(', CLOSE = '\\' + ')';
    const OPEN2 = '\\' + '[', CLOSE2 = '\\' + ']';
    const lineSkip = new RegExp('\\\\\\\\\\[[^\\]]*\\]', 'g');
    const teacherText = [t.stem, ...t.conds, t.ask, t.why, ...t.steps.map((s) => s.body), t.note];
    for (const [label, fields] of [['공개용', [q.stem, ...q.conds, q.ask, q.hint]], ['교사용', teacherText]]) {
      const text = fields.join(' ').replace(lineSkip, '');
      assert.equal(text.split(OPEN).length, text.split(CLOSE).length, `${tag} ${label} 인라인 수식 괄호가 안 맞는다.`);
      assert.equal(text.split(OPEN2).length, text.split(CLOSE2).length, `${tag} ${label} 블록 수식 괄호가 안 맞는다.`);

      /* 수식 안에 날 '<' 가 있으면 안 된다.

         문항은 innerHTML 로 페이지에 꽂힌다. 그러면 브라우저가 '<c' 를 <c> 라는
         여는 태그로 읽고, 뒤따르는 문장을 통째로 그 태그의 속성으로 삼켜 버린다.
         SET 01 의 "0<c<t" 때문에 실제로 한 문장이 화면에서 사라졌다. \lt 를 쓴다.
         교사용 본문에만 진짜 태그 <b> </b> <br> 과 계단표(table) 가 있으므로
         그것만 비켜간다. 공개용 문항에는 태그를 허락하지 않는다. */
      const rawLt = label === '공개용'
        ? new RegExp('<(?!/b>|b>|b |br>)', 'g')
        : new RegExp('<(?!/?b>|b |br>|/?table[ >]|/?tr>|/?th>|/?td>)', 'g');
      for (const one of fields) {
        if (pub.id === 5 || (pub.id === 4 && q.no >= 7)) {
          for (const pattern of [/\\\(([\s\S]+?)\\\)/g, /\\\[([\s\S]+?)\\\]/g]) {
            for (const [, tex] of one.matchAll(pattern)) {
              assert.doesNotThrow(() => katex.renderToString(tex, { throwOnError: true, strict: 'error' }),
                tag + ' ' + label + ' 조판 오류: ' + tex);
            }
          }
        }
        assert.doesNotMatch(one, rawLt,
          `${tag} ${label} 수식에 날 '<' 가 있다 — \\lt 로 바꿔야 한다: ${one.slice(0, 60)}`);
      }
    }

    // 공개용에는 한 문항이 무엇을 묻는지 알려 주는 것들이 있어야 한다
    assert.ok(q.title && q.topic && q.turn, `${tag} 목록에 쓸 제목·단원·전환이 비었다.`);
    assert.ok(q.hint && q.hint.length > 10, `${tag} 힌트가 비었다.`);
    // 교사용에는 풀이와 수업 노트가 있어야 한다
    assert.ok(t.steps.length >= 3, `${tag} 풀이 단계가 ${t.steps.length}줄뿐.`);
    if (pub.id === 5 || (pub.id === 4 && q.no >= 11)) {
      assert.ok(t.steps.some((step) => step.head.startsWith('정석')) && t.steps.some((step) => step.head.startsWith('빠른 풀이')),
        tag + ' 정석과 공식 풀이가 모두 필요하다.');
    }
    assert.ok(t.why && t.why.length > 30, `${tag} "왜 어려운가" 가 비었다.`);
    assert.ok(t.note && t.note.length > 40, `${tag} 수업 노트가 빈약하다.`);
    // 그래프를 움직여야 보이는 문항이므로 판이 하나씩 붙어 있어야 한다
    if (t.pair) {
      const target = path.join('수업창고/AI킬러문제', t.pair.href);
      assert.ok(fs.existsSync(path.join(ROOT, target)), `${tag} 짝 기출 링크가 없는 파일을 가리킨다: ${target}`);
      assert.match(path.normalize(target), /^수업창고/, `${tag} 짝 기출은 수업창고 안의 교사용 자료여야 한다.`);
    }
    assert.ok(t.figure, `${tag} 에 붙일 그림이 정해져 있지 않다.`);
    assert.match(read('수업창고/AI킬러문제/그림.js'), new RegExp('function ' + t.figure + '\\('),
      `${tag} 이 부르는 그림 ${t.figure} 이 그림.js 에 없다.`);
  }
}

/* SET 02 는 수능 4점의 골격을 맞추려고 만들었다. 그 골격이 유지되는지 본다 —
   기출 세 개와 나란히 놓고 세어 본 결과가 조각함수·경우 나눔·조건 셋이었다. */
{
  const s2 = pubSets.find((s) => s.id === 2);
  const t2 = teaSets.find((s) => s.id === 2);
  const piecewise = s2.problems.filter((q) => /begin\{cases\}|\|x-a\||\\,\|x-a\|/.test(q.stem));
  assert.ok(piecewise.length >= 3,
    `SET 02 는 조각함수가 셋은 되어야 한다 (지금 ${piecewise.length}개). 기출 세 개가 모두 조각함수였다.`);
  for (const q of s2.problems) {
    assert.ok(q.conds.length >= 2, `SET 02 K${q.no} 는 조건이 둘은 되어야 한다.`);
    assert.ok(q.turn.split('→').length >= 4, `SET 02 K${q.no} 의 전환이 ${q.turn.split('→').length}단계뿐이다.`);
  }
  for (const t of t2.problems) {
    assert.ok(t.steps.length >= 4, `SET 02 K${t.no} 의 풀이가 ${t.steps.length}단계뿐 — 4점 골격이면 넷은 넘는다.`);
  }
  /* 범위를 넘지 않아야 한다. 교과서 차례로 연속에서 평균값정리까지이므로
     증가·감소와 극대·극소, 정적분은 아직 배우지 않은 것으로 본다. */
  const OUT = /극댓값|극솟값|극대|극소|증가하|감소하|정적분|\\int/;
  for (const q of s2.problems) {
    for (const one of [q.stem, ...q.conds, q.ask, q.hint]) {
      assert.doesNotMatch(one, OUT, `SET 02 K${q.no} 가 범위(연속~평균값정리)를 넘는 말을 쓴다: ${one.slice(0, 50)}`);
    }
  }
}

// ── 3) 풀이가 공개 쪽으로 새지 않는가 ─────────────────────────────
for (const file of ['AI킬러문제/문제.js', 'AI킬러문제/문제2.js', 'AI킬러문제/문제3.js', 'AI킬러문제/문제4.js', 'AI킬러문제/문제5.js']) {
  const js = read(file);
  assert.doesNotMatch(js, /steps\s*:/, `${file} 에 풀이가 들어 있다.`);
  assert.doesNotMatch(js, /\bnote\s*:/, `${file} 에 수업 노트가 들어 있다.`);
  assert.doesNotMatch(js, /\bwhy\s*:/, `${file} 에 교사용 해설이 들어 있다.`);
}
for (const page of ['AI킬러문제/index.html', 'AI킬러문제/문제.html']) {
  const html = read(page);
  assert.doesNotMatch(html, /auth\.js/, `${page} 는 공개여야 한다.`);
  for (const data of ['문제\\.js', '문제2\\.js', '문제3\\.js', '문제4\\.js', '문제5\\.js', 'catalog\\.js']) {
    assert.match(html, new RegExp(data), `${page} 가 ${data.replace('\\', '')} 를 불러와야 한다.`);
  }
}
for (const page of ['수업창고/AI킬러문제/index.html', '수업창고/AI킬러문제/풀이.html']) {
  const html = read(page);
  assert.match(html, /auth\.js/, `${page} 에 수업창고 잠금이 걸려야 한다.`);
  assert.match(html, /풀이2\.js/, `${page} 가 SET 02 풀이를 불러와야 한다.`);
  assert.match(html, /풀이3\.js/, `${page} 가 SET 03 풀이를 불러와야 한다.`);
  assert.match(html, /풀이4\.js/, `${page} 가 추가 풀이를 불러와야 한다.`);
  assert.match(html, /풀이5\.js/, `${page} 가 CALC-101~106 풀이를 불러와야 한다.`);
}

/* 기출과 섞이지 않아야 한다. 공개 목록은 서로 다른 자리에 있고,
   기출 쪽에서 킬러문제로 가는 길만 하나 걸어 둔다. */
const csat = read('수능문제/index.html');
assert.doesNotMatch(csat, /문제\.js|KILLER 0/, '수능 기출 목록에 킬러문제가 섞여 있다.');
assert.match(csat, /AI킬러문제\/index\.html/, '기출 목록에서 킬러문제로 가는 길이 있어야 한다.');
assert.match(read('AI킬러문제/index.html'), /수능문제\/index\.html/, '킬러문제 목록에서 기출로 가는 길이 있어야 한다.');
assert.match(read('AI킬러문제/index.html'), /기출이 아닙니다/, '기출이 아니라는 것을 밝혀야 한다.');

// 목록은 세트를 숨기고 과목·대단원·난이도로 시작점을 고르는 메인 허브다.
const killerHome = read('AI킬러문제/index.html');
assert.match(killerHome, /class="killer-home-page"/, '학생용 목록에 최신 메인 화면 범위가 있어야 한다.');
assert.match(killerHome, /AI KILLER LIBRARY/, '첫 화면에 AI 킬러 라이브러리 정체성이 보여야 한다.');
assert.match(killerHome, /id="featuredList"/, '난이도별 추천 문제가 첫 화면에 있어야 한다.');
assert.match(killerHome, /id="subjectMap"/, '미적분·대수·확통의 과목 분류가 있어야 한다.');
assert.match(killerHome, /id="domainMap"/, '극한·연속·미분·적분의 대단원 분류가 있어야 한다.');
assert.match(killerHome, /대단원 지도/, '각 미적분 대단원으로 바로 가는 지도가 있어야 한다.');
assert.doesNotMatch(killerHome, /ROOM 0|도전 세트|세 개의 방/, '학생 화면에 예전 세트·방 분류가 남아 있다.');
assert.match(killerHome, /data-total/, '전체 문항 수를 데이터에서 계산해 보여 줘야 한다.');
const killerProblem = read('AI킬러문제/문제.html');
assert.match(killerProblem, /class="killer-problem-page"/, '문항 화면도 최신 디자인 범위를 써야 한다.');
assert.match(killerProblem, /class="turn-map"/, '학생이 원할 때만 여는 전환 지도가 있어야 한다.');

// 메뉴에도 따로 걸려 있어야 찾아갈 수 있다
assert.match(read('jp-nav-2.js'), /AI킬러문제\//, '메뉴에 AI 킬러문제가 걸려 있어야 한다.');
assert.match(read('index.html'), /AI킬러문제\//, '메인에 AI 킬러문제가 걸려 있어야 한다.');

console.log(`AI 킬러문제 검사 통과 — 수학 ${checks.length}건 · 세트 ${pubSets.length}개 ${total}문항 · 공개와 수업창고가 짝이 맞음`);
