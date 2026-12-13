/* 수학 풀이 지침서(책판) 3단원 「미분계수와 접선」의 성질과 연습 답을 다시 계산한다.
   극한은 분자를 h(또는 x−a)의 다항식으로 정확히 전개해 구하고, 근은 유리근 탐색과 스투름 열로 찾는다.
   실행: node --test tests/guide-book-calc-tangent.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qabs, show, P, padd, psub, pmul, pscale, lin, pval, pder, peq,
  limitAt, fromRoots, pdivmod, pcomp, pgcd, ratRoots, countRoots, countRootsOpen, isZero, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261215);
const randomPoly = deg => { const p = []; for (let i = 0; i < deg; i++) p.push(rq()); p.push(rqNonzero()); return p; };
const tiny = Q(1, 1000);
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
/* lim_{h→0} [f(a+ph) − f(a+qh)] / h : 분자를 h의 다항식으로 전개하면 일차 계수 */
const hLimit = (f, a, p, q) => {
  const N = psub(pcomp(f, P(a, p)), pcomp(f, P(a, q)));
  assert.equal(N[0].n, 0n); return N[1] || Q(0);
};
/* x = t 에서의 접선 */
const tangentAt = (f, t) => padd(pscale(lin(t), pval(pder(f), t)), [pval(f, t)]);

/* ================== 성질 ================== */

test('h꼴: lim [f(a+ph) − f(a+qh)]/h = (p − q) f′(a)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(1, 5)), a = rq(), p = Q(rint(-5, 5)), q = Q(rint(-5, 5));
    assert.ok(eq(hLimit(f, a, p, q), mul(sub(p, q), pval(pder(f), a))));
  }
});

test('미분계수 꼴: [f(x) − f(a)]/(x² − a²) → f′(a)/(2a), (xⁿ − 1)/(x − 1) → n', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(1, 5)), a = rqNonzero();
    const L = limitAt(psub(f, [pval(f, a)]), P(neg(mul(a, a)), 0, 1), a);
    assert.ok(eq(L, div(pval(pder(f), a), mul(Q(2), a))));
  }
  for (let n = 1; n <= 20; n++) {
    const xn = Array.from({ length: n + 1 }, (_, i) => Q(i === n ? 1 : i === 0 ? -1 : 0));
    assert.ok(eq(limitAt(xn, P(-1, 1), Q(1)), Q(n)));
  }
});

test('곱의 미분법과 중근: (fg)′ = f′g + fg′, (x−a)²g 는 a에서 값·미분계수 0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 4)), g = randomPoly(rint(0, 4)), a = rq();
    assert.ok(peq(pder(pmul(f, g)), padd(pmul(pder(f), g), pmul(f, pder(g)))));
    const h = pmul(pmul(lin(a), lin(a)), g);
    assert.ok(eq(pval(h, a), Q(0)) && eq(pval(pder(h), a), Q(0)));
    /* 거꾸로: f(a)=f′(a)=0 이면 (x−a)² 로 나누어떨어진다 */
    const r = pdivmod(h, pmul(lin(a), lin(a)))[1];
    assert.ok(isZero(r));
  }
});

test('|x| 는 0에서 연속이지만 좌우 기울기가 −1, 1 로 달라 미분가능하지 않다', () => {
  for (const h of [Q(1, 10), Q(1, 1000)]) {
    assert.ok(eq(div(qabs(h), h), Q(1)));
    assert.ok(eq(div(qabs(neg(h)), neg(h)), Q(-1)));
  }
});

test('구간별 함수: 값과 기울기가 같으면 좌우 미분계수가 같다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq(), g = randomPoly(rint(1, 4));
    /* h = g + (x−a)²·k(x) 는 a에서 g와 값·기울기가 같다 */
    const h = padd(g, pmul(pmul(lin(a), lin(a)), randomPoly(rint(0, 2))));
    const left = limitAt(psub(g, [pval(g, a)]), lin(a), a), right = limitAt(psub(h, [pval(h, a)]), lin(a), a);
    assert.ok(eq(pval(g, a), pval(h, a)) && eq(left, right));
  }
});

test('|f|: 단근에서 좌우 기울기 −|f′(a)|, |f′(a)|, 중근에서 둘 다 0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq(); const g = padd(randomPoly(rint(0, 2)), [Q(0)]);
    if (pval(g, a).n === 0n) continue;
    const simple = pmul(lin(a), g), d = pval(pder(simple), a);
    /* a 의 오른쪽·왼쪽에서 |f| = s·f 인 부호 s */
    const sR = sgn(pval(simple, add(a, tiny))), sL = sgn(pval(simple, sub(a, tiny)));
    assert.ok(eq(mul(Q(sR), d), qabs(d)) && eq(mul(Q(sL), d), neg(qabs(d))));
    const dbl = pmul(lin(a), simple);
    assert.ok(eq(pval(pder(dbl), a), Q(0)));
  }
});

test('접선: 곡선 − 접선 = a(x−t)²(x−s), 2t + s = −b/a', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(3), tt = rq();
    const D = psub(f, tangentAt(f, tt));
    const [q, rem] = pdivmod(D, pmul(lin(tt), lin(tt)));
    assert.ok(isZero(rem));
    const s = div(neg(q[0]), q[1]); /* q = a(x − s) */
    assert.ok(eq(add(mul(Q(2), tt), s), div(neg(f[2]), f[3])));
  }
});

test('밖의 점에서 그은 접선: y=x² 의 접점 t 는 t² − 2pt + q = 0 을 만족', () => {
  const f = P(0, 0, 1);
  for (let k = 0; k < TRIALS; k++) {
    const p = rq(), q = rq(), t = rq();
    const through = sub(pval(tangentAt(f, t), p), q);   /* 접선이 (p, q)를 지나면 0 */
    assert.ok(eq(through, neg(add(sub(mul(t, t), mul(mul(Q(2), p), t)), q))));
  }
});

test('평균값 정리: 현의 기울기와 같은 f′(c) 가 열린구간 안에 있다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(2, 5)), a = rq(), b = add(a, Q(rint(1, 6), rint(1, 3)));
    const m = div(sub(pval(f, b), pval(f, a)), sub(b, a));
    assert.ok(countRootsOpen(psub(pder(f), [m]), a, b) >= 1);
  }
});

/* ================== 연습 답 ================== */
const chapter = await loadChapter('calc-tangent');

const checks = {
  'difference-quotient': () => show(hLimit(P(0, 1, 0, 1), Q(1), Q(3), Q(-1))),
  'limit-as-derivative': () => { const f = P(0, -1, 0, 1); return show(limitAt(psub(f, [pval(f, Q(2))]), P(-4, 0, 1), Q(2))); },
  'double-root-derivative': () => {
    const found = [];
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++)
      if (isZero(pdivmod(P(b, a, 0, 0, 1), P(1, -2, 1))[1])) found.push(`${a},${b}`);
    assert.equal(found.length, 1); return found[0];
  },
  'diff-implies-cont': () => {
    /* 여러 다항함수 중 극한 [f(x) − 3]/(x − 1) = 5 인 것은 모두 f(1) = 3, f′(1) = 5 */
    const found = [];
    for (let v = -10; v <= 10; v++) for (let k = -10; k <= 10; k++) {
      const f = padd(P(v, k), pmul(pmul(lin(Q(1)), lin(Q(1))), P(2, 1)));
      const L = limitAt(psub(f, [Q(3)]), lin(Q(1)), Q(1));
      if (L !== 'diverge' && eq(L, Q(5))) found.push(show(add(pval(f, Q(1)), pval(pder(f), Q(1)))));
    }
    assert.ok(found.length > 0 && new Set(found).size === 1); return found[0];
  },
  'piecewise-diff': () => {
    const found = [];
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) {
      const g = P(0, a, 0, 1), h = P(2, 0, b), one = Q(1);
      if (eq(pval(g, one), pval(h, one)) && eq(pval(pder(g), one), pval(pder(h), one))) found.push(`${a},${b}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  'abs-smooth': () => {
    /* |f| 가 어디서나 미분가능 ⟺ f 의 실근이 모두 f′ 의 근 ⟺ f 와 gcd(f, f′) 의 서로 다른 실근 수가 같다 */
    const ok = k => { const f = P(k, 0, -2, 0, 1); return countRoots(f) === countRoots(pgcd(f, pder(f))); };
    const ks = []; for (let n = -24; n <= 24; n++) ks.push(Q(n, 8));
    const good = ks.filter(ok);
    assert.ok(good.every(k => sub(k, Q(1)).n >= 0n) && ks.filter(k => sub(k, Q(1)).n >= 0n).every(ok));
    return show(good[0]);
  },
  'tangent-difference': () => {
    const f = P(0, 0, -3, 1), t = Q(-1);
    assert.ok(eq(pval(f, t), Q(-4)));
    const [q, rem] = pdivmod(psub(f, tangentAt(f, t)), pmul(lin(t), lin(t)));
    assert.ok(isZero(rem)); return show(div(neg(q[0]), q[1]));
  },
  'tangent-from-outside': () => {
    const f = P(0, 0, 1), p = Q(1), q = Q(-3);
    /* 접점 t 의 방정식: 접선(t)(p) − q = 0 을 t 의 다항식으로 */
    const eqT = P(neg(q), mul(Q(2), p), Q(-1)); /* 2pt − t² − q */
    for (const t of [Q(-5), Q(0), Q(7)]) assert.ok(eq(pval(eqT, t), sub(pval(tangentAt(f, t), p), q)));
    const ts = ratRoots(eqT); assert.equal(ts.length, 2);
    return show(ts.reduce((s, t) => add(s, pval(pder(f), t)), Q(0)));
  },
  'mean-value': () => {
    const f = P(0, 0, 0, 1), a = Q(-1), b = Q(2);
    const m = div(sub(pval(f, b), pval(f, a)), sub(b, a));
    const inside = ratRoots(psub(pder(f), [m])).filter(c => sub(c, a).n > 0n && sub(b, c).n > 0n);
    assert.equal(inside.length, 1); return show(inside[0]);
  }
};


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: (x − t)² 으로 나눈 나머지 = x = t 에서의 접선', () => {
  const { rq, rqNonzero } = EX.makeRng(20261215);
  for (let i = 0; i < 40; i++) {
    const f = [rq(), rq(), rq(), rq(), rqNonzero()], t = rq();
    const R = EX.pdivmod(f, EX.ppow(EX.lin(t), 2))[1];
    const tangent = EX.padd(EX.pscale(EX.lin(t), EX.pval(EX.pder(f), t)), [EX.pval(f, t)]);
    assert.ok(EX.peq(R, tangent));
  }
});
const beyondChecks = {
  'tan-beyond-chain': () => {
    const y = EX.ppow(EX.P(1, 0, 1), 3);
    return EX.show(EX.pval(EX.pder(y), EX.Q(1)));
  },
  'tan-beyond-remainder': () => {
    const R = EX.pdivmod(EX.P(1, -2, 0, 1), EX.ppow(EX.lin(EX.Q(1)), 2))[1];
    assert.ok(EX.peq(R, EX.P(-1, 1)));
    return EX.show(EX.pval(R, EX.Q(3)));
  }
};

testPractice(chapter, { ...checks, ...beyondChecks });
