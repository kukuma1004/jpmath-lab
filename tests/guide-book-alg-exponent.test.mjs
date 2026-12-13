/* 수학 풀이 지침서(책판) 대수 1단원 「거듭제곱근과 지수법칙」의 성질과 연습 답을 다시 계산한다.
   거듭제곱은 소수 지수 표(분수)로, 무리수 지수는 a + b√d 꼴로 정확히 계산한다.
   실행: node --test tests/guide-book-alg-exponent.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, P, countRoots, makeRng, TRIALS } from './guide-book/exact.mjs';
import { R, rmul, rpow, rdiv, rroot, req, rtoQ, rexp, S, sadd, smul, sinv, spow, seq, stoQ, exactRoot } from './guide-book/radical.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq } = makeRng(20261301);
const xnMinus = (n, a) => { const p = Array.from({ length: n + 1 }, () => Q(0)); p[0] = Q(-a); p[n] = Q(1); return p; };

/* ================== 성질 ================== */

test('실수인 n제곱근의 개수: x^n − a 의 실근 수(스투름)와 표가 같다', () => {
  for (let n = 2; n <= 9; n++) for (let a = -6; a <= 6; a++) {
    const rule = n % 2 ? 1 : a > 0 ? 2 : a === 0 ? 1 : 0;
    assert.equal(countRoots(xnMinus(n, a)), rule, `n=${n}, a=${a}`);
  }
});

test('짝수 번 거듭제곱근은 절댓값, 홀수 번은 그대로', () => {
  for (let n = 2; n <= 7; n++) for (let a = -6; a <= 6; a++) {
    /* 짝수 n: a^n ≥ 0 의 양의 n제곱근, 홀수 n: 실수 n제곱근 */
    const v = exactRoot(BigInt(a) ** BigInt(n), n);
    assert.equal(v, n % 2 ? BigInt(a) : BigInt(Math.abs(a)));
  }
});

test('거듭제곱근이 자연수: 2^m 의 n제곱근이 정수 ⇔ n | m', () => {
  for (let m = 1; m <= 30; m++) for (let n = 2; n <= 31; n++) {
    assert.equal(exactRoot(2n ** BigInt(m), n) !== null, m % n === 0, `m=${m}, n=${n}`);
  }
});

test('거듭제곱근의 성질: 곱, 겹침, 약분이 분수 지수 계산과 같다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = R(rint(2, 60)), b = R(rint(2, 60)), m = rint(1, 6), n = rint(2, 6), p = rint(2, 4);
    assert.ok(req(rmul(rroot(a, n), rroot(b, n)), rroot(rmul(a, b), n)));
    assert.ok(req(rroot(rroot(a, m + 1), n), rroot(a, (m + 1) * n)));
    assert.ok(req(rroot(rpow(a, m * p), n * p), rpow(a, Q(m, n))));
  }
});

test('밑이 음수이면 분수 지수가 모순된다: (−8)^(1/3) 과 (−8)^(2/6)', () => {
  assert.equal(exactRoot(-8n, 3), -2n);
  assert.equal(exactRoot((-8n) ** 2n, 6), 2n);
});

test('실수 지수: (3^(√d + m))^(√d − m) = 3^(d − m²) — 지수끼리 곱하면 무리수가 사라진다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const d = [2, 3, 5, 6, 7][rint(0, 4)], m = rint(-6, 6);
    const e = smul(S(m, 1, d), S(-m, 1, d));
    assert.ok(stoQ(e) && eq(stoQ(e), Q(d - m * m)));
    /* 곱의 순서를 바꿔도 같다: (a^r)^s = (a^s)^r */
    assert.ok(seq(e, smul(S(-m, 1, d), S(m, 1, d))));
  }
});

test('역수끼리의 합: u + 1/u = t 이면 u² + u⁻² = t² − 2, u³ + u⁻³ = t³ − 3t', () => {
  for (let t = 0; t < TRIALS; t++) {
    const u = Q(rint(1, 30), rint(1, 30));
    const tt = add(u, div(Q(1), u));
    const sq = add(mul(u, u), div(Q(1), mul(u, u)));
    const cu = add(mul(mul(u, u), u), div(Q(1), mul(mul(u, u), u)));
    assert.ok(eq(sq, sub(mul(tt, tt), Q(2))));
    assert.ok(eq(cu, sub(mul(mul(tt, tt), tt), mul(Q(3), tt))));
  }
});

test('같은 값으로 놓기: a^x = b^y = k 이면 ab = k^(1/x + 1/y) (소수점 계산으로 확인)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 40), b = rint(2, 40), k = rint(2, 500);
    const x = Math.log(k) / Math.log(a), y = Math.log(k) / Math.log(b);
    assert.ok(Math.abs(k ** (1 / x + 1 / y) - a * b) < 1e-9 * a * b);
  }
});

test('크기 비교: 2^30 < 5^10·… 처럼 지수를 맞추면 밑만 비교한다', () => {
  assert.ok(2n ** 30n < 3n ** 20n && 5n ** 10n < 2n ** 30n);
  for (let a = 2; a <= 12; a++) for (let b = a + 1; b <= 13; b++) {
    /* ᵃ√a 와 ᵇ√b 는 ab 제곱하면 a^b 와 b^a */
    const big = BigInt(a) ** BigInt(b) > BigInt(b) ** BigInt(a);
    if (a >= 3) assert.ok(big, `${a}^${b} > ${b}^${a}`);
  }
});

test('지름길: n겹 근호 √(a√(a…)) 의 지수는 1 − 1/2^n', () => {
  for (let n = 1; n <= 10; n++) {
    /* 가장 안쪽 √5 에서 시작해 √(5 · ) 로 n − 1 번 더 감싼다 */
    let v = rroot(R(5), 2);
    for (let i = 1; i < n; i++) v = rroot(rmul(R(5), v), 2);
    assert.ok(eq(rexp(v, 5), sub(Q(1), Q(1, 2 ** n))), `n=${n}`);
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-exponent');
testPractice(chapter, {
  'exp-root-count': () => {
    let s = 0;
    for (let n = 2; n <= 6; n++) s += countRoots(xnMinus(n, n - 4));
    return String(s);
  },
  'exp-even-root-abs': () => {
    /* √9 은 양의 제곱근, ∛(−8) 은 실수 세제곱근, ⁴√1 */
    const v = exactRoot(9n, 2) + exactRoot(-8n, 3) + exactRoot(1n, 4);
    return String(v);
  },
  'exp-natural-condition': () => {
    let c = 0;
    for (let n = 2; n <= 100; n++) if (exactRoot(2n ** 24n, n) !== null) c++;
    return String(c);
  },
  'exp-root-rules': () => show(rtoQ(rmul(rroot(rroot(R(64), 2), 3), rroot(R(81), 4)))),
  'exp-real-power': () => {
    const e = smul(S(2, 1, 2), S(-2, 1, 2)); /* (√2 + 2)(√2 − 2) */
    assert.ok(stoQ(e));
    return show(rtoQ(rpow(R(3), stoQ(e))));
  },
  'exp-same-base': () => {
    /* 왼쪽의 2의 지수를 x에 대한 일차식으로 뽑아(x = 0, 1 에서) 8³ 의 지수와 같게 푼다 */
    const left = x => rexp(rmul(rpow(R(2), x), rpow(R(4), add(x, Q(1)))), 2);
    const c0 = left(Q(0)), c1 = sub(left(Q(1)), c0);
    const x = div(sub(rexp(rpow(R(8), 3), 2), c0), c1);
    assert.ok(req(rmul(rpow(R(2), x), rpow(R(4), add(x, Q(1)))), rpow(R(8), 3)));
    return show(x);
  },
  'exp-reciprocal': () => {
    const u = S(Q(3, 2), Q(1, 2), 5); /* 2^x = (3 + √5)/2 */
    assert.ok(seq(sadd(u, sinv(u)), S(3, 0, 5)));
    return show(stoQ(sadd(spow(u, 3), spow(u, -3))));
  },
  'exp-same-value': () => {
    const a = Math.log(100) / Math.log(2), b = Math.log(100) / Math.log(5);
    const v = 2 / a + 2 / b;
    assert.ok(Math.abs(v - 1) < 1e-12);
    return String(Math.round(v));
  },
  'exp-compare': () => {
    const c = [{ s: String.raw`\sqrt{2}`, b: 2n, k: 2n }, { s: String.raw`\sqrt[3]{3}`, b: 3n, k: 3n }, { s: String.raw`\sqrt[6]{6}`, b: 6n, k: 6n }];
    const six = c.map(o => ({ ...o, v: o.b ** (6n / o.k) }));
    return six.reduce((m, o) => (o.v > m.v ? o : m)).s;
  },
  'exp-beyond-nested': () => {
    /* 안쪽부터: √16 → √(8·) → √(4·) → √(2·) */
    let v = rroot(R(16), 2);
    for (const a of [8, 4, 2]) v = rroot(rmul(R(a), v), 2);
    return show(rexp(v, 2));
  },
  'exp-beyond-e': () => {
    let best = 2;
    /* ᵃ√a > ᵇ√b ⇔ a^b > b^a */
    for (let n = 3; n <= 10; n++) if (BigInt(n) ** BigInt(best) > BigInt(best) ** BigInt(n)) best = n;
    return String(best);
  }
});
