/* 수학 풀이 지침서(책판) 1단원 「극한값과 극한 조건」의 성질과 연습 답을 다시 계산한다.
   다항식의 극한은 공통인수 (x-a)를 정확히 지워서(BigInt 분수) 구하고,
   근호가 들어간 극한만 큰 x(또는 a에 아주 가까운 x)에서 실수로 재서 가장 가까운 분수와 맞춘다.
   실행: node --test tests/guide-book-calc-limits.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, show, P, pscale, psub, pmul, padd, lin, pval,
  limitAt, limitInf, fromRoots, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261213);
const randomPoly = deg => { const p = []; for (let i = 0; i < deg; i++) p.push(rq()); p.push(rqNonzero()); return p; };

/* 실수 값을 분모 60 이하의 가장 가까운 분수로 */
function nearFrac(v, tol = 1e-6) {
  for (let d = 1; d <= 60; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < tol) return show(Q(n, d));
  }
  return `실수 ${v}`;
}

/* ================== 성질 ================== */

test('0/0: 분모가 a에서 0이고 극한값이 있으면 분자도 a에서 0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq();
    const g = pmul(lin(a), randomPoly(rint(0, 2)));
    const c = rint(0, 1) ? Q(0) : rqNonzero();
    const f = padd(pmul(lin(a), randomPoly(rint(0, 3))), [c]);
    const L = limitAt(f, g, a);
    if (L !== 'diverge') assert.ok(eq(pval(f, a), Q(0)), '극한값이 있는데 분자가 0이 아님');
    if (c.n !== 0n) assert.equal(L, 'diverge', '분자가 0이 아닌 값으로 가면 발산');
  }
});

test('(x-a)²: 분모가 (x-a)²이고 극한값 L이 있으면 분자 = (x-a)²q(x), q(a)=L', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq(); const q = randomPoly(rint(0, 2));
    const sq = pmul(lin(a), lin(a));
    assert.ok(eq(limitAt(pmul(sq, q), sq, a), pval(q, a)));
    /* (x-a)를 한 번만 가진 분자(남은 몫이 a에서 0이 아님)는 발산 */
    const r = padd(pmul(lin(a), q), [rqNonzero()]);
    assert.equal(limitAt(pmul(lin(a), r), sq, a), 'diverge');
  }
});

test('차수 비교: 낮으면 0, 같으면 계수의 비, 높으면 발산', () => {
  for (let t = 0; t < TRIALS; t++) {
    const m = rint(0, 4), n = rint(0, 4);
    const p = randomPoly(m), q = randomPoly(n);
    const L = limitInf(p, q);
    if (m < n) assert.ok(eq(L, Q(0)));
    else if (m === n) assert.ok(eq(L, div(p[m], q[n])));
    else assert.equal(L, 'diverge');
  }
});

test('끼우기: 같은 극한으로 모이는 두 식 사이 (수치로 한 번 더)', () => {
  /* 3 - 2/x ≤ 3 + 1.6 sin(3.2x)/x ≤ 3 + 2/x (그림의 예) */
  for (const x of [10, 100, 1000, 1e5]) {
    const mid = 3 + (1.6 * Math.sin(3.2 * x)) / x;
    assert.ok(3 - 2 / x <= mid && mid <= 3 + 2 / x);
  }
  assert.ok(Math.abs(3 + (1.6 * Math.sin(3.2e6)) / 1e6 - 3) < 1e-5);
});

test('켤레식: √A−√B = (A−B)/(√A+√B) (수치)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const A = rint(1, 50) + Math.random(), B = rint(1, 50) + Math.random();
    assert.ok(Math.abs((Math.sqrt(A) - Math.sqrt(B)) - (A - B) / (Math.sqrt(A) + Math.sqrt(B))) < 1e-12);
  }
});

test('a/2: √(x²+ax+b) − x → a/2, √(k²x²+ax) − kx → a/(2k) (큰 x에서)', () => {
  for (let t = 0; t < 40; t++) {
    const a = rint(-12, 12), b = rint(-12, 12), k = rint(1, 4);
    const x = 1e6;
    /* 큰 수끼리 빼면 자릿수가 깎이니 켤레식이 아닌 바깥 근사 대신 BigInt 없이 두 번 계산해 비교 */
    const v1 = Math.sqrt(x * x + a * x + b) - x;
    const v2 = Math.sqrt(k * k * x * x + a * x) - k * x;
    assert.ok(Math.abs(v1 - a / 2) < 1e-3, `a=${a}, b=${b}: ${v1}`);
    assert.ok(Math.abs(v2 - a / (2 * k)) < 1e-3, `k=${k}, a=${a}: ${v2}`);
  }
});

test('x→−∞: √(x²+ax) + x → −a/2 (부호가 뒤집힌다)', () => {
  for (let a = -9; a <= 9; a++) {
    const x = -1e6;
    assert.ok(Math.abs(Math.sqrt(x * x + a * x) + x - (-a / 2)) < 1e-3);
  }
});

/* ================== 연습 답 ================== */
const chapter = await loadChapter('calc-limits');

const checks = {
  'one-sided': () => {
    const found = [];
    for (let a = -20; a <= 20; a++) if (1 + 1 === a * 1 - 3) found.push(a);
    assert.equal(found.length, 1); return `${found[0]}`;
  },
  'zero-over-zero': () => { /* lim (x²+ax+b)/(x−2) = 5 */
    const found = [];
    for (let a = -20; a <= 20; a++) for (let b = -40; b <= 40; b++) {
      const L = limitAt(P(b, a, 1), P(-2, 1), Q(2));
      if (L !== 'diverge' && eq(L, Q(5))) found.push(`${a},${b}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  'double-zero': () => { /* lim (x³+ax+b)/(x−1)² = L */
    const found = [];
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) {
      const L = limitAt(P(b, a, 0, 1), P(1, -2, 1), Q(1));
      if (L !== 'diverge') found.push(`${a},${b},${show(L)}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  'find-polynomial': () => { /* f = 2x³+3x²+px+q, lim f/(x−1) = 4 */
    const found = [];
    for (let p = -30; p <= 30; p++) for (let q = -30; q <= 30; q++) {
      const f = P(q, p, 3, 2);
      /* 첫 조건 확인: (f − 2x³)/x² → 3 */
      assert.ok(eq(limitInf(psub(f, P(0, 0, 0, 2)), P(0, 0, 1)), Q(3)));
      const L = limitAt(f, P(-1, 1), Q(1));
      if (L !== 'diverge' && eq(L, Q(4))) found.push(f);
    }
    assert.equal(found.length, 1); return show(pval(found[0], Q(2)));
  },
  'degree-race': () => { /* lim (ax²+bx+1)/(2x−3) = 4 */
    const found = [];
    for (let a = -10; a <= 10; a++) for (let b = -20; b <= 20; b++) {
      const L = limitInf(P(1, b, a), P(-3, 2));
      if (L !== 'diverge' && eq(L, Q(4))) found.push(`${a},${b}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  squeeze: () => {
    const lo = limitInf(P(0, -2, 3), P(1, 0, 1)), hi = limitInf(P(4, 0, 3), P(1, 0, 1));
    assert.ok(eq(lo, hi)); return show(lo);
  },
  conjugate: () => {
    const g = x => (Math.sqrt(x + 1) - 2) / (x - 3);
    const L = g(3 + 1e-7); assert.ok(Math.abs(L - g(3 - 1e-7)) < 1e-6);
    return nearFrac(L);
  },
  'half-a': () => {
    const x = 1e6; return nearFrac(Math.sqrt(x * x + 6 * x) - Math.sqrt(x * x - 2 * x), 1e-4);
  },
  'minus-infinity': () => {
    const x = -1e6; return nearFrac(Math.sqrt(4 * x * x + x) + 2 * x, 1e-4);
  }
};


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: 0/0 꼴 다항식 극한 = 미분계수의 비', () => {
  const { rq, rqNonzero } = EX.makeRng(20261214);
  for (let t = 0; t < 40; t++) {
    const a = rq(), p = EX.pmul(EX.lin(a), [rq(), rq(), rqNonzero()]), q = EX.pmul(EX.lin(a), [rqNonzero(), rqNonzero()]);
    const dq = EX.pval(EX.pder(q), a); if (dq.n === 0n) continue;
    assert.ok(EX.eq(EX.limitAt(p, q, a), EX.div(EX.pval(EX.pder(p), a), dq)));
  }
});
const beyondChecks = {
  'lim-beyond-lhopital': () => {
    const p = EX.P(-8, 0, 0, 1), q = EX.P(-4, 0, 1), l = EX.limitAt(p, q, EX.Q(2));
    assert.ok(EX.eq(l, EX.div(EX.pval(EX.pder(p), EX.Q(2)), EX.pval(EX.pder(q), EX.Q(2)))));
    return EX.show(l);
  },
  'lim-beyond-taylor': () => {
    const f = EX.pcomp(EX.P(0, 0, 2, 1), EX.lin(EX.Q(1)));          /* t³ + 2t², t = x − 1 */
    assert.equal(EX.show(f[3]), '1');
    assert.ok(EX.eq(EX.limitAt(f, EX.ppow(EX.lin(EX.Q(1)), 2), EX.Q(1)), EX.Q(2)));
    return EX.show(EX.pval(f, EX.Q(3)));
  }
};

testPractice(chapter, { ...checks, ...beyondChecks });
