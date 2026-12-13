/* 수학 풀이 지침서(책판) 대수 9단원 「∑와 여러 가지 수열의 합」의 성질과 연습 답을 다시 계산한다.
   합은 항을 하나씩 분수로 더해서 구하고, 공식은 여러 n 에서 그 값과 맞춰 본다.
   실행: node --test tests/guide-book-alg-series.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261309);
const S = (f, m, n) => { let s = Q(0); for (let k = m; k <= n; k++) s = add(s, f(k)); return s; };
const B = x => BigInt(x);

/* ================== 성질 ================== */

test('∑ 는 합과 상수배를 나눈다, 곱은 나누지 않는다', () => {
  let counter = 0;
  for (let t = 0; t < TRIALS; t++) {
    const n = rint(1, 15), a = Array.from({ length: n + 1 }, () => Q(rint(-9, 9))), b = Array.from({ length: n + 1 }, () => Q(rint(-9, 9)));
    const p = Q(rint(-5, 5)), q = Q(rint(-5, 5));
    assert.ok(eq(S(k => add(mul(p, a[k]), mul(q, b[k])), 1, n), add(mul(p, S(k => a[k], 1, n)), mul(q, S(k => b[k], 1, n)))));
    if (!eq(S(k => mul(a[k], b[k]), 1, n), mul(S(k => a[k], 1, n), S(k => b[k], 1, n)))) counter++;
  }
  assert.ok(counter > TRIALS / 2, '곱은 대개 나눠지지 않는다');
});

test('거듭제곱의 합 공식 세 개', () => {
  for (let n = 1; n <= 60; n++) {
    const N = B(n);
    assert.equal(S(k => Q(k), 1, n).n, (N * (N + 1n)) / 2n);
    assert.equal(S(k => Q(k * k), 1, n).n, (N * (N + 1n) * (2n * N + 1n)) / 6n);
    assert.equal(S(k => Q(k ** 3), 1, n).n, ((N * (N + 1n)) / 2n) ** 2n);
  }
});

test('범위: ∑ₖ₌ₘⁿ = ∑₁ⁿ − ∑₁ᵐ⁻¹', () => {
  for (let t = 0; t < TRIALS; t++) {
    const n = rint(2, 30), m = rint(1, n), f = k => Q(rint(-3, 3) * k * k + k);
    const vals = Array.from({ length: n + 1 }, (_, k) => f(k));
    assert.ok(eq(S(k => vals[k], m, n), sub(S(k => vals[k], 1, n), S(k => vals[k], 1, m - 1))));
  }
});

test('부분분수: 1/(AB) = (1/A − 1/B)/(B − A), 합은 처음과 끝만 남는다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const d = rint(1, 4), c = rint(1, 5), n = rint(1, 30);
    const A = k => d * k + c - d, Bk = k => d * k + c; /* 이웃한 두 항의 차가 d */
    const lhs = S(k => div(Q(1), Q(A(k) * Bk(k))), 1, n);
    const rhs = mul(Q(1, d), sub(Q(1, A(1)), Q(1, Bk(n))));
    assert.ok(eq(lhs, rhs));
  }
});

test('유리화: ∑ 1/(√k + √(k+1)) = √(n+1) − 1 (수치), 로그의 합 = log(n+1)', () => {
  for (let n = 1; n <= 200; n++) {
    let s = 0, l = 0;
    for (let k = 1; k <= n; k++) { s += 1 / (Math.sqrt(k) + Math.sqrt(k + 1)); l += Math.log2((k + 1) / k); }
    assert.ok(Math.abs(s - (Math.sqrt(n + 1) - 1)) < 1e-9 && Math.abs(l - Math.log2(n + 1)) < 1e-9);
  }
});

test('지름길: 연속 정수의 곱의 합, 등차×등비의 합', () => {
  for (let n = 1; n <= 40; n++) {
    const N = B(n);
    assert.equal(S(k => Q(k * (k + 1)), 1, n).n, (N * (N + 1n) * (N + 2n)) / 3n);
    assert.equal(S(k => Q(k * (k + 1) * (k + 2)), 1, n).n, (N * (N + 1n) * (N + 2n) * (N + 3n)) / 4n);
    let agp = 0n; for (let k = 1n; k <= N; k++) agp += k * 2n ** k;
    assert.equal(agp, (N - 1n) * 2n ** (N + 1n) + 2n);
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-series');
testPractice(chapter, {
  'sig-linear': () => {
    /* 조건을 만족하는 서로 다른 두 수열에서 ∑aₖ² 가 같은지 본다(정수만으로는 홀짝이 안 맞아 ½ 을 섞는다) */
    const h = Q(1, 2);
    const seqs = [[Q(3), Q(0), Q(0), Q(0), Q(0), Q(0), h, h, h, h], [Q(2), Q(2), Q(-1), Q(0), Q(0), Q(0), h, h, h, h]];
    const vals = seqs.map(xs => {
      assert.ok(eq(S(k => xs[k - 1], 1, 10), Q(5)));
      assert.ok(eq(S(k => mul(add(xs[k - 1], Q(1)), add(xs[k - 1], Q(1))), 1, 10), Q(30)));
      return show(S(k => mul(xs[k - 1], xs[k - 1]), 1, 10));
    });
    assert.equal(vals[0], vals[1]);
    return vals[0];
  },
  'sig-power': () => show(S(k => Q(k * (k + 1)), 1, 10)),
  'sig-range': () => show(S(k => Q(k * k), 11, 20)),
  'sig-partial': () => show(S(k => Q(1, (2 * k - 1) * (2 * k + 1)), 1, 10)),
  'sig-root': () => {
    let s = 0; for (let k = 1; k <= 80; k++) s += 1 / (Math.sqrt(k) + Math.sqrt(k + 1));
    assert.ok(Math.abs(s - 8) < 1e-9);
    return String(Math.round(s));
  },
  'sig-alternate': () => show(S(k => Q((k % 2 ? -1 : 1) * k * k), 1, 20)),
  'sig-group': () => {
    const xs = [];
    for (let m = 1; xs.length < 50; m++) for (let j = 1; j <= m && xs.length < 50; j++) xs.push(j);
    assert.equal(xs[49], 5);
    return String(xs.reduce((s, x) => s + x, 0));
  },
  'sig-beyond-hockey': () => show(S(k => Q(k * (k + 1) * (k + 2)), 1, 10)),
  'sig-beyond-agp': () => show(S(k => Q(k * 2 ** k), 1, 10))
});
