/* 수학 풀이 지침서(책판) 확률과 통계 10단원 「표본평균·표본비율과 추정」의 성질과 연습 답을 다시 구한다.
   표본평균·표본비율은 표본을 모두 나열해 정확한 분수로 확인하고, 표준정규분포표 값은 수치적분으로 확인한다.
   실행: node --test tests/guide-book-prob-estimation.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

function* tuples(n, r) { const a = Array(r).fill(0); for (;;) { yield a.slice(); let i = r - 1; while (i >= 0 && a[i] === n - 1) a[i--] = 0; if (i < 0) return; a[i]++; } }
const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const TABLE = { 1: 3413, 1.5: 4332, 1.96: 4750 };
const show4 = k => (k / 10000).toFixed(4);
/* 모집단 분포 [값, 확률] 에서 크기 n 표본의 표본평균 분포의 평균·분산(정확한 분수) */
function sampleMeanMoments(dist, n) {
  let e = Q(0n), e2 = Q(0n);
  for (const t of tuples(dist.length, n)) {
    let pr = Q(1n), s = Q(0n);
    for (const i of t) { pr = mul(pr, dist[i][1]); s = add(s, dist[i][0]); }
    const xbar = div(s, Q(BigInt(n)));
    e = add(e, mul(pr, xbar)); e2 = add(e2, mul(pr, mul(xbar, xbar)));
  }
  return { mean: e, variance: sub(e2, mul(e, e)) };
}
const popMoments = dist => {
  const m = dist.reduce((s, [x, p]) => add(s, mul(x, p)), Q(0n));
  const m2 = dist.reduce((s, [x, p]) => add(s, mul(mul(x, x), p)), Q(0n));
  return { m, v: sub(m2, mul(m, m)) };
};

/* ================== 성질 ================== */

test('표준정규분포표 값(1, 1.5, 1.96) = 수치적분 넷째 자리', () => {
  for (const [z, v] of Object.entries(TABLE)) assert.equal(Math.round(simpson(phi, 0, Number(z)) * 10000), v);
});

test('표본평균: E(X̄) = m, V(X̄) = σ²/n (여러 모집단, 표본 모두 나열)', () => {
  const pops = [
    [[Q(0n), Q(1n, 4n)], [Q(2n), Q(1n, 2n)], [Q(4n), Q(1n, 4n)]],
    [[Q(1n), Q(1n, 3n)], [Q(2n), Q(1n, 6n)], [Q(5n), Q(1n, 2n)]],
    [1, 2, 3, 4, 5, 6].map(x => [Q(BigInt(x)), Q(1n, 6n)])
  ];
  for (const d of pops) {
    const { m, v } = popMoments(d);
    for (let n = 1; n <= (d.length > 3 ? 3 : 5); n++) {
      const s = sampleMeanMoments(d, n);
      assert.ok(eq(s.mean, m)); assert.ok(eq(s.variance, div(v, Q(BigInt(n)))));
    }
  }
});

test('표본비율: E(p̂) = p, V(p̂) = pq/n (0, 1 모집단)', () => {
  for (const [a, b] of [[1n, 5n], [1n, 2n], [2n, 3n]]) {
    const p = Q(a, b), d = [[Q(1n), p], [Q(0n), sub(Q(1n), p)]];
    for (let n = 1; n <= 7; n++) {
      const s = sampleMeanMoments(d, n);
      assert.ok(eq(s.mean, p)); assert.ok(eq(s.variance, div(mul(p, sub(Q(1n), p)), Q(BigInt(n)))));
    }
  }
});

test('신뢰구간: 양 끝의 합 = 2x̄, 길이는 x̄와 무관하고 n 을 4배 하면 반', () => {
  const half = (s, n) => (1.96 * s) / Math.sqrt(n);
  for (const xbar of [40, 60, 71.5]) for (const n of [16, 25, 100]) {
    const a = xbar - half(10, n), b = xbar + half(10, n);
    assert.ok(Math.abs(a + b - 2 * xbar) < 1e-9);
    assert.ok(Math.abs(b - a - 2 * half(10, n)) < 1e-9);
    assert.ok(Math.abs(2 * half(10, 4 * n) - (b - a) / 2) < 1e-9);
  }
});

test('지름길: p(1 − p) ≤ 1/4, 주사위 105번의 실제 확률이 근사값과 가깝다', () => {
  for (let k = 0; k <= 1000; k++) { const p = Q(BigInt(k), 1000n); assert.ok(mul(p, sub(Q(1n), p)).n * 4n <= mul(p, sub(Q(1n), p)).d); }
  /* 합의 분포를 합성곱으로 */
  let dist = [1]; for (let i = 0; i < 105; i++) { const nx = Array(dist.length + 6).fill(0); dist.forEach((v, s) => { for (let f = 1; f <= 6; f++) nx[s + f] += v / 6; }); dist = nx; }
  const real = dist.reduce((s, v, k) => (k >= 385 ? s + v : s), 0);
  assert.ok(Math.abs(real - 0.1587) < 0.02, String(real));
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-estimation');
testPractice(chapter, {
  'est-mean': () => {
    const s = sampleMeanMoments([[Q(0n), Q(1n, 4n)], [Q(2n), Q(1n, 2n)], [Q(4n), Q(1n, 4n)]], 4);
    return show(add(s.mean, s.variance));
  },
  'est-normal': () => { assert.equal((52 - 50) / (8 / Math.sqrt(16)), 1); return show4(5000 - TABLE[1]); },
  'est-prop': () => {
    const v = div(mul(Q(1n, 5n), Q(4n, 5n)), Q(400n));        /* 1/2500 */
    assert.ok(eq(v, Q(1n, 2500n)));
    const z = div(sub(Q(23n, 100n), Q(1n, 5n)), Q(1n, 50n));   /* σ = 1/50 */
    assert.ok(eq(z, Q(3n, 2n)));
    return show4(5000 - TABLE[1.5]);
  },
  'est-interval': () => {
    const b = add(Q(60n), mul(Q(196n, 100n), Q(10n, 5n)));
    return (Number(b.n) / Number(b.d)).toFixed(2);
  },
  'est-length': () => {
    /* 2·1.96·10/√n ≤ 7.84  ⟺  3920² ≤ 784²·n (양변 100 배) */
    let n = 1; while (3920n ** 2n > 784n ** 2n * BigInt(n)) n++;
    return String(n);
  },
  'est-prop-interval': () => {
    const ph = Q(80n, 400n), v = div(mul(ph, sub(Q(1n), ph)), Q(400n));
    assert.ok(eq(v, Q(1n, 2500n)));                             /* 표준편차 1/50 */
    const a = sub(ph, mul(Q(196n, 100n), Q(1n, 50n)));
    return (Number(a.n) / Number(a.d)).toFixed(4);
  },
  'est-beyond-clt': () => {
    const d = [1, 2, 3, 4, 5, 6].map(x => [Q(BigInt(x)), Q(1n, 6n)]);
    const { m, v } = popMoments(d);
    const vbar = div(v, Q(105n));
    assert.ok(eq(vbar, Q(1n, 36n)));
    const z = div(sub(Q(11n, 3n), m), Q(1n, 6n));
    assert.ok(eq(z, Q(1n)));
    return show4(5000 - TABLE[1]);
  },
  'est-beyond-quarter': () => {
    /* 모든 p 에 대해 2·1.96·√(pq/n) ≤ 0.098 가 되는 최소 n: 가장 나쁜 pq = 1/4 → 1.96/√n ≤ 0.098
       ⟺ (196/100)² ≤ (98/1000)²·n ⟺ 196²·100 ≤ 98²·n */
    const ok = n => 196n ** 2n * 100n <= 98n ** 2n * BigInt(n);
    let n = 1; while (!ok(n)) n++;
    /* 확인: p = 1/2 이면 n − 1 에서는 길이가 0.098 을 넘는다 */
    assert.ok(!ok(n - 1));
    return String(n);
  }
});
