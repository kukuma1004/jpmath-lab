/* 수학 풀이 지침서(책판) 대수 8단원 「등차수열과 등비수열」의 성질과 연습 답을 다시 계산한다.
   수열은 항을 직접 만들어 더하고, 조건을 만족하는 공차·공비는 작은 범위를 모두 뒤져 하나뿐인지 확인한다.
   실행: node --test tests/guide-book-alg-sequence.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261308);
const arith = (a, d, n) => Array.from({ length: n }, (_, i) => add(a, mul(d, Q(i))));       /* a₁ … aₙ */
const geo = (a, r, n) => { const o = [a]; for (let i = 1; i < n; i++) o.push(mul(o[i - 1], r)); return o; };
const sum = xs => xs.reduce((s, x) => add(s, x), Q(0));
const at = (xs, k) => xs[k - 1]; /* 번호로 꺼내기 */
const rq = () => Q(rint(-30, 30), rint(1, 4));

/* ================== 성질 ================== */

test('등차: aₘ − aₙ = (m − n)d, p + q = r + s 이면 합이 같다, Sₙ = n(a₁ + aₙ)/2', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq(), d = rq(), xs = arith(a, d, 40);
    const m = rint(1, 40), n = rint(1, 40);
    assert.ok(eq(sub(at(xs, m), at(xs, n)), mul(Q(m - n), d)));
    const p = rint(1, 20), q = rint(1, 20), r = rint(1, Math.min(39, p + q - 1)), s = p + q - r;
    if (s >= 1 && s <= 40) assert.ok(eq(add(at(xs, p), at(xs, q)), add(at(xs, r), at(xs, s))));
    const k = rint(1, 40);
    assert.ok(eq(sum(xs.slice(0, k)), div(mul(Q(k), add(xs[0], xs[k - 1])), Q(2))));
  }
});

test('등비: aₘ/aₙ = rᵐ⁻ⁿ, p + q = r + s 이면 곱이 같다, Sₙ = a(rⁿ − 1)/(r − 1)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = Q(rint(1, 9), rint(1, 3)), r = Q(rint(-5, 5) || 2, rint(1, 3)), xs = geo(a, r, 14);
    const m = rint(1, 14), n = rint(1, 14);
    const pw = (x, k) => { let o = Q(1); for (let i = 0; i < Math.abs(k); i++) o = mul(o, x); return k < 0 ? div(Q(1), o) : o; };
    assert.ok(eq(div(at(xs, m), at(xs, n)), pw(r, m - n)));
    assert.ok(eq(mul(at(xs, 3), at(xs, 9)), mul(at(xs, 5), at(xs, 7))));
    if (!eq(r, Q(1))) { const k = rint(1, 14); assert.ok(eq(sum(xs.slice(0, k)), div(mul(a, sub(pw(r, k), Q(1))), sub(r, Q(1))))); }
  }
});

test('Sₙ 으로 일반항: 상수항이 있는 이차식이면 첫째항만 벗어난다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const A = rint(-5, 5), B = rint(-5, 5), C = rint(-5, 5);
    const S = n => A * n * n + B * n + C, a = n => (n === 1 ? S(1) : S(n) - S(n - 1));
    const diffs = [3, 4, 5, 6].map(n => a(n) - a(n - 1));
    assert.ok(diffs.every(x => x === 2 * A), '둘째항부터 등차');
    assert.equal(a(2) - a(1) === 2 * A, C === 0, '상수항이 0 일 때만 첫째항부터 등차');
  }
});

test('묶음 합: 등비는 공비 rᵏ, 등차는 공차 k²d', () => {
  for (let t = 0; t < TRIALS; t++) {
    const k = rint(1, 5), a = rq(), d = rq(), r = Q(rint(-3, 3) || 2, rint(1, 2));
    const A = arith(a, d, 3 * k), G = geo(Q(rint(1, 5)), r, 3 * k);
    const blocks = xs => [0, 1, 2].map(i => sum(xs.slice(i * k, (i + 1) * k)));
    const [a1, a2, a3] = blocks(A), [g1, g2, g3] = blocks(G);
    assert.ok(eq(sub(a2, a1), mul(Q(k * k), d)) && eq(sub(a3, a2), mul(Q(k * k), d)));
    let rk = Q(1); for (let i = 0; i < k; i++) rk = mul(rk, r);
    assert.ok(eq(g2, mul(g1, rk)) && eq(g3, mul(g2, rk)));
  }
});

test('지름길: S₂ₘ₋₁ = (2m − 1)aₘ, 0 < r < 1 이면 Sₙ < a/(1 − r)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const xs = arith(rq(), rq(), 41), m = rint(1, 21);
    assert.ok(eq(sum(xs.slice(0, 2 * m - 1)), mul(Q(2 * m - 1), at(xs, m))));
    const a = Q(rint(1, 9)), r = Q(rint(1, 8), 9), lim = div(a, sub(Q(1), r));
    const G = geo(a, r, 25);
    for (let n = 1; n <= 25; n++) { const s = sum(G.slice(0, n)); assert.ok(Number(sub(lim, s).n) > 0); }
  }
});

/* ================== 직접 해 보기 ================== */

/* 정수·분수 범위에서 조건을 만족하는 (a₁, d) 를 모두 찾는다 */
function solveArith(cond, n = 40) {
  const out = [];
  for (let a = -60; a <= 60; a++) for (let d = -12; d <= 12; d++) { const xs = arith(Q(a), Q(d), n); if (cond(xs)) out.push(xs); }
  return out;
}

const chapter = await loadChapter('alg-sequence');
testPractice(chapter, {
  'seq-arith-term': () => {
    const s = solveArith(xs => eq(at(xs, 3), Q(7)) && eq(at(xs, 8), Q(22)));
    assert.equal(s.length, 1);
    return show(at(s[0], 20));
  },
  'seq-arith-pair': () => {
    const s = solveArith(xs => eq(add(at(xs, 2), at(xs, 9)), Q(20)) && eq(at(xs, 4), Q(7)));
    assert.equal(s.length, 1);
    return show(at(s[0], 7));
  },
  'seq-arith-sum': () => {
    /* a₅ + a₁₆ = 18 만으로 정해지는지: 여러 해에서 S₂₀ 이 모두 같아야 한다 */
    const s = solveArith(xs => eq(add(at(xs, 5), at(xs, 16)), Q(18)));
    assert.ok(s.length > 3);
    const vals = new Set(s.map(xs => show(sum(xs.slice(0, 20)))));
    assert.equal(vals.size, 1);
    return [...vals][0];
  },
  'seq-arith-max': () => {
    const xs = arith(Q(50), Q(-3), 60);
    let best = null;
    for (let n = 1; n <= 60; n++) { const s = sum(xs.slice(0, n)); if (best === null || Number(sub(s, best).n) > 0) best = s; }
    return show(best);
  },
  'seq-geo-term': () => {
    const found = [];
    for (let a = 1; a <= 20; a++) for (let r = 1; r <= 6; r++) { const xs = geo(Q(a), Q(r), 8); if (eq(at(xs, 2), Q(6)) && eq(at(xs, 5), Q(48))) found.push(xs); }
    assert.equal(found.length, 1);
    return show(at(found[0], 7));
  },
  'seq-geo-product': () => {
    /* 조건을 만족하는 여러 양수 등비수열에서 로그의 합이 모두 같은지 */
    const vals = new Set();
    for (const r of [Q(1), Q(2), Q(1, 2), Q(4), Q(1, 4)]) {
      /* a₅ = 4 로 맞춘다: a₁ = 4 / r⁴ */
      const a1 = div(Q(4), mul(mul(r, r), mul(r, r)));
      const xs = geo(a1, r, 9);
      assert.ok(eq(mul(at(xs, 4), at(xs, 6)), Q(16)));
      const prod = xs.reduce((s, x) => mul(s, x), Q(1));
      vals.add(Math.log2(Number(prod.n)) - Math.log2(Number(prod.d)));
    }
    assert.equal(vals.size, 1);
    return String(Math.round([...vals][0]));
  },
  'seq-geo-sum': () => {
    const xs = geo(Q(3), Q(2), 30);
    for (let n = 1; n <= 30; n++) if (Number(sub(sum(xs.slice(0, n)), Q(1000)).n) > 0) return String(n);
    return null;
  },
  'seq-sn-an': () => {
    const S = n => n * n + 3 * n + 2;
    const a = n => (n === 1 ? S(1) : S(n) - S(n - 1));
    let check = 0; for (let n = 1; n <= 10; n++) check += a(n);
    assert.equal(check, S(10));
    return String(a(1) + a(10));
  },
  'seq-block': () => {
    /* S₃ = 7, S₆ = 63 인 등비수열을 실수 공비에서 찾는다: r³ = 8 */
    const found = [];
    for (const r of [Q(2), Q(-2), Q(3), Q(1, 2)]) {
      const s3 = add(add(Q(1), r), mul(r, r)), a = div(Q(7), s3);
      const xs = geo(a, r, 9);
      if (eq(sum(xs.slice(0, 6)), Q(63))) found.push(show(sum(xs)));
    }
    assert.equal(found.length, 1);
    return found[0];
  },
  'seq-beyond-middle': () => {
    const s = solveArith(xs => eq(sum(xs.slice(0, 11)), Q(66)) && eq(sum(xs.slice(0, 21)), Q(231)));
    assert.equal(s.length, 1);
    return show(at(s[0], 31));
  },
  'seq-beyond-infinite': () => {
    const xs = geo(Q(6), Q(1, 3), 80);
    /* k 가 정수일 때 모든 n 에서 Sₙ < k 인 가장 작은 k */
    for (let k = 1; k <= 20; k++) if (xs.every((_, i) => Number(sub(Q(k), sum(xs.slice(0, i + 1))).n) > 0)) return String(k);
    return null;
  }
});
