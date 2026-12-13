/* 수학 풀이 지침서(책판) 대수 6단원 「삼각함수의 그래프와 방정식」의 성질과 연습 답을 다시 계산한다.
   해의 개수와 합은 촘촘한 부호 변화 탐색으로, 최대·최소는 촘촘한 표본으로 따로 구해 맞춰 본다.
   실행: node --test tests/guide-book-alg-trig-graph.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261306);
const { sin, cos, tan, PI, abs } = Math;
const close = (a, b, e = 1e-9) => abs(a - b) < e * Math.max(1, abs(b));
function asQ(x) {
  for (let d = 1; d <= 200; d++) { const n = Math.round(x * d); if (abs(n / d - x) < 1e-9) return show(Q(n, d)); }
  return null;
}
/* π 의 유리수배로 알아맞힌다: 11π/6 → \frac{11\pi}{6} */
function asPi(x) {
  const q = asQ(x / PI);
  if (q === null) return null;
  const [n, d] = q.split('/');
  if (!d) return n === '1' ? String.raw`\pi` : String.raw`${n}\pi`;
  return String.raw`\frac{${n === '1' ? '' : n}\pi}{${d}}`;
}
function roots(g, lo, hi, n = 200000) {
  const out = [];
  let x0 = lo, g0 = g(lo);
  for (let i = 1; i <= n; i++) {
    const x1 = lo + ((hi - lo) * i) / n, g1 = g(x1);
    if (g0 === 0) out.push(x0);
    else if (g0 * g1 < 0) { let a = x0, b = x1; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? (b = m) : (a = m); } out.push((a + b) / 2); }
    x0 = x1; g0 = g1;
  }
  return out;
}
const sample = (f, lo, hi, n = 200000) => { let M = -Infinity, m = Infinity; for (let i = 0; i <= n; i++) { const v = f(lo + ((hi - lo) * i) / n); M = Math.max(M, v); m = Math.min(m, v); } return [M, m]; };

/* ================== 성질 ================== */

test('y = a sin(bx + p) + c: 최댓값 c + |a|, 최솟값 c − |a|, 주기 2π/|b|', () => {
  for (let t = 0; t < 30; t++) {
    const a = rint(-6, 6) || 1, b = rint(1, 5) * (rint(0, 1) ? 1 : -1), p = rint(-30, 30) / 10, c = rint(-5, 5);
    const f = x => a * sin(b * x + p) + c, T = (2 * PI) / abs(b);
    const [M, m] = sample(f, 0, T, 20000);
    assert.ok(close(M, c + abs(a), 1e-6) && close(m, c - abs(a), 1e-6));
    for (let k = 0; k < 5; k++) { const x = rint(-100, 100) / 10; assert.ok(close(f(x + T), f(x), 1e-9)); }
  }
});

test('tan: 주기 π, cos x = 0 인 곳에서 정의되지 않는다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const x = rint(-1500, 1500) / 1000;
    assert.ok(close(tan(x + PI), tan(x), 1e-7));
  }
  assert.ok(abs(tan(PI / 2 - 1e-9)) > 1e8);
});

test('cos x = sin(x + π/2)', () => {
  for (let t = 0; t < TRIALS; t++) { const x = rint(-1000, 1000) / 100; assert.ok(close(cos(x), sin(x + PI / 2))); }
});

test('대칭축: cos x = k 의 [0, 2π] 두 해의 합 2π, sin x = k 의 [0, 4π) 네 해의 합 6π', () => {
  for (let t = 0; t < 20; t++) {
    const k = rint(-99, 99) / 100;
    const xs = roots(x => cos(x) - k, 0, 2 * PI);
    assert.equal(xs.length, 2); assert.ok(close(xs[0] + xs[1], 2 * PI, 1e-8));
    if (k > 0) {
      const ys = roots(x => sin(x) - k, 0, 4 * PI);
      assert.equal(ys.length, 4); assert.ok(close(ys.reduce((s, y) => s + y, 0), 6 * PI, 1e-8));
    }
  }
});

test('해의 개수: sin bx = k (|k| < 1) 는 한 주기에 두 개', () => {
  for (let t = 0; t < 20; t++) {
    const b = rint(1, 6), k = rint(-95, 95) / 100, periods = rint(1, 4);
    const xs = roots(x => sin(b * x) - k, 1e-7, (periods * 2 * PI) / b - 1e-7);
    assert.equal(xs.length, 2 * periods, `b=${b}, k=${k}`);
  }
});

test('sin πx = x/m 의 실근 개수 (수치 탐색)와 원점 대칭', () => {
  for (const m of [3, 5, 7, 9]) {
    const xs = roots(x => sin(PI * x) - x / m, -m - 1.01, m + 1.003, 400000);
    const pos = xs.filter(x => x > 1e-9).length, neg = xs.filter(x => x < -1e-9).length;
    assert.equal(pos, neg, `m=${m}`);
    assert.equal(xs.length, 2 * pos + 1);
  }
});

test('지름길: a sin x + b cos x 의 최댓값 √(a² + b²)', () => {
  for (let t = 0; t < 30; t++) {
    const a = rint(-9, 9), b = rint(-9, 9);
    const [M, m] = sample(x => a * sin(x) + b * cos(x), 0, 2 * PI, 40000);
    assert.ok(close(M, Math.hypot(a, b), 1e-6) && close(m, -Math.hypot(a, b), 1e-6));
  }
});

test('지름길: x > 0 이면 sin x < x, sin x = kx 는 0 < k < 1 이면 원점 밖에도 해', () => {
  for (let i = 1; i <= 2000; i++) { const x = i / 100; assert.ok(sin(x) < x); }
  for (const k of [0.2, 0.5, 0.9]) assert.ok(roots(x => sin(x) - k * x, 0.001, 50).length >= 1);
  for (const k of [1, 1.5]) assert.equal(roots(x => sin(x) - k * x, 0.001, 50).length, 0);
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-trig-graph');
testPractice(chapter, {
  'tg-period': () => {
    /* a, b, c 를 작은 정수에서 모두 찾아 조건을 만족하는 것을 고른다 */
    const found = [];
    for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) for (let c = -9; c <= 9; c++) {
      const [M, m] = sample(x => a * sin(b * x) + c, 0, 2 * PI, 4000);
      if (close(M, 5, 1e-6) && close(m, -1, 1e-6) && close((2 * PI) / b, PI)) found.push(a + b + c);
    }
    assert.equal(found.length, 1);
    return String(found[0]);
  },
  'tg-tan': () => {
    /* 주기: tan(πx/4) 가 처음으로 반복되는 양수, 점근선: (0, p) 에서 값이 폭발하는 곳 */
    let p = null;
    for (let i = 1; i <= 1000 && p === null; i++) { const T = i / 100; if ([0.3, 0.7, 1.1].every(x => close(tan((PI * (x + T)) / 4), tan((PI * x) / 4), 1e-7))) p = T; }
    const big = roots(x => cos((PI * x) / 4), 0.001, p - 0.001);
    assert.equal(big.length, 1);
    return String(Math.round(p + big[0]));
  },
  'tg-shift': () => {
    let best = null;
    for (let i = 1; i <= 24 * 4; i++) {
      const a = (i * PI) / 24;
      if ([0.1, 0.9, 2.3, 4.4].every(x => close(2 * sin(x - a + PI / 3), 2 * cos(x), 1e-9))) { best = a; break; }
    }
    return asPi(best);
  },
  'tg-root-sum': () => {
    const xs = roots(x => cos(x) + 0.25, 0, 2 * PI);
    assert.equal(xs.length, 2);
    return asPi(xs[0] + xs[1]);
  },
  'tg-root-count': () => String(roots(x => abs(sin(2 * x)) - 0.5, 0, 2 * PI - 1e-9).length),
  'tg-inequality': () => {
    /* 경계 = 방정식의 해, 그 사이 한 점이 부등식을 만족하는지 확인 */
    const [al, be] = roots(x => 2 * cos(x) + 1, 0, 2 * PI);
    assert.ok(2 * cos((al + be) / 2) + 1 < 0 && 2 * cos(al / 2) + 1 > 0);
    return asPi(be - al);
  },
  'tg-line': () => String(roots(x => sin(PI * x) - x / 5, -6.01, 6.003, 400000).length),
  'tg-quadratic': () => {
    const [M, m] = sample(x => sin(x) ** 2 + cos(x) + 1, 0, 2 * PI, 400000);
    return asQ(M + m);
  },
  'tg-beyond-compose': () => {
    const [M] = sample(x => 3 * sin(x) + 4 * cos(x), 0, 2 * PI, 400000);
    assert.ok(close(M, 5, 1e-9));
    return String(Math.round(M));
  },
  'tg-beyond-tangent': () => String(roots(x => sin(x) - x / 2, -10.01, 10.003).length)
});
