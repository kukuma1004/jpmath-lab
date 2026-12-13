/* 수학 풀이 지침서(책판) 9단원 「적분으로 정의된 함수」의 성질과 연습 답을 다시 계산한다.
   적분으로 정의된 함수는 다항식으로 정확히 만들고(분수), 극값은 도함수의 부호 변화로 센다.
   실행: node --test tests/guide-book-calc-accumulation.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qabs, show, P, padd, psub, pmul, pscale, ppow, lin, pval, pder, pint, peq, pcomp,
  ratRoots, countRoots, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261217);
const lt = (a, b) => sub(a, b).n < 0n;
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
/* ∫_a^x f(t) dt 를 x의 다항식으로 */
const accum = (f, a) => { const A = anti(f); return padd(A, [neg(pval(A, a))]); };
const randomPoly = deg => { const p = []; for (let i = 0; i < deg; i++) p.push(rq()); p.push(rqNonzero()); return p; };
const tx = p => pmul(P(0, 1), p); /* t·p(t) */
/* 부호가 바뀌는 점: 서로 다른 유리근 사이·바깥의 부호를 비교해 센다 (근이 모두 유리수인 다항식에만 쓴다) */
const signChanges = p => {
  const rs = ratRoots(p).sort((a, b) => (lt(a, b) ? -1 : 1));
  let n = 0;
  rs.forEach(r => {
    const e = Q(1, 1000);
    if (sgn(pval(p, sub(r, e))) * sgn(pval(p, add(r, e))) < 0) n++;
  });
  return { n, at: rs.filter(r => sgn(pval(p, sub(r, Q(1, 1000)))) * sgn(pval(p, add(r, Q(1, 1000)))) < 0) };
};
const absInt = (p, a, b) => {
  const cuts = [a, ...ratRoots(p).filter(r => lt(a, r) && lt(r, b)), b];
  let s = Q(0);
  for (let i = 0; i + 1 < cuts.length; i++) s = add(s, qabs(pint(p, cuts[i], cuts[i + 1])));
  return s;
};

/* ================== 성질 ================== */

test('위끝이 x인 적분: 미분하면 피적분함수, x = a 에서 0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 5)), a = rq(), F = accum(f, a);
    assert.ok(peq(pder(F), f));
    assert.ok(eq(pval(F, a), Q(0)));
    const b = rq(); assert.ok(eq(pval(F, b), pint(f, a, b)));
  }
});

test('적분이 들어 있는 등식: g = ∫ₐˣ f 이면 g′ = f, g(a) = 0 이고 이 둘이 g 를 하나로 정한다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 4)), a = rq();
    const g = accum(f, a);
    /* 미분만 같은 g + c 는 c = 0 일 때만 x = a 조건을 만족한다 */
    const c = rqNonzero();
    assert.ok(peq(pder(padd(g, [c])), f));
    assert.ok(!eq(pval(padd(g, [c]), a), Q(0)));
  }
});

test('끝이 상수인 정적분: f = p + c·k, k = ∫₀¹ f 를 풀면 등식이 맞는다 (c ≠ 1)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const p = randomPoly(rint(0, 4)); let c = rq(); if (eq(c, Q(1))) c = Q(2);
    const k = div(pint(p, Q(0), Q(1)), sub(Q(1), c));
    const f = padd(p, [mul(c, k)]);
    assert.ok(eq(pint(f, Q(0), Q(1)), k));
  }
});

test('피적분식의 x: d/dx ∫₀ˣ (x−t) f(t) dt = ∫₀ˣ f(t) dt, d/dx [x²∫₀ˣ f − ∫₀ˣ t² f] = 2x∫₀ˣ f', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 4)), A = accum(f, Q(0)), B = accum(tx(f), Q(0)), C = accum(tx(tx(f)), Q(0));
    const G = psub(pmul(P(0, 1), A), B);
    assert.ok(peq(pder(G), A));
    /* G(x) = ∫₀ˣ (x − t) f(t) dt 를 점마다 직접 계산해도 같다 */
    const x0 = rq();
    assert.ok(eq(pval(G, x0), pint(pmul(psub(P(x0), P(0, 1)), f), Q(0), x0)));
    const g = psub(pmul(P(0, 0, 1), A), C);
    assert.ok(peq(pder(g), pmul(P(0, 2), A)));
  }
});

test('극값의 개수 = 피적분함수에서 홀수 번 겹친 근의 개수', () => {
  for (let t = 0; t < TRIALS; t++) {
    const k = rint(1, 3), roots = new Map();
    while (roots.size < k) roots.set(rint(-4, 4), rint(1, 3));
    let f = P(rint(0, 1) ? 1 : -1);
    for (const [r, m] of roots) f = pmul(f, ppow(lin(Q(r)), m));
    const odd = [...roots.values()].filter(m => m % 2 === 1).length;
    assert.equal(signChanges(f).n, odd);
  }
});

test('2x∫₀ˣ f: f(0) ≠ 0 이면 x = 0 은 부호가 바뀌지 않는다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 3)); if (f[0].n === 0n) f[0] = Q(1);
    const gp = pmul(P(0, 2), accum(f, Q(0)));
    const e = Q(1, 10 ** 6);
    assert.equal(sgn(pval(gp, e)), sgn(pval(gp, neg(e))));
    assert.equal(sgn(pval(gp, e)), sgn(f[0]));
  }
});

test('절댓값의 누적은 감소하지 않는다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const rs = new Set(); while (rs.size < 2) rs.add(rint(-3, 3));
    const f = [...rs].reduce((acc, r) => pmul(acc, lin(Q(r))), P(1));
    let prev = Q(0);
    for (let x = 1; x <= 8; x++) {
      const v = absInt(f, Q(-4), Q(-4 + x));
      assert.ok(!lt(v, prev)); prev = v;
    }
  }
});

test('적분의 극한: (1/h)∫ₐ^{a+h} f → f(a), (1/h)∫_{a−h}^{a+h} f → 2f(a)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 4)), a = rq(), A = anti(f);
    const one = psub(pcomp(A, P(a, 1)), [pval(A, a)]);           /* ∫ₐ^{a+h} f 를 h 의 다항식으로 */
    const two = psub(pcomp(A, P(a, 1)), pcomp(A, P(a, -1)));     /* ∫_{a−h}^{a+h} f */
    assert.ok(eq(one[0], Q(0)) && eq(two[0], Q(0)));
    assert.ok(eq(one[1] ?? Q(0), pval(f, a)));
    assert.ok(eq(two[1] ?? Q(0), mul(Q(2), pval(f, a))));
  }
});

/* ================== 연습 답 ================== */

/* ================== 교과서 밖 지름길 ================== */

test('지름길: 끝이 x의 식인 적분의 미분 = 적분해 전개한 다항식의 미분', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 3)), g = randomPoly(rint(1, 2)), h = randomPoly(rint(1, 2)), a = rq();
    const A = anti(f);
    /* 교과서 길: G(g(x)) − G(a) 를 전개해 미분 */
    const F = psub(pcomp(A, g), [pval(A, a)]);
    assert.ok(peq(pder(F), pmul(pcomp(f, g), pder(g))));
    const H = psub(pcomp(A, g), pcomp(A, h));
    assert.ok(peq(pder(H), psub(pmul(pcomp(f, g), pder(g)), pmul(pcomp(f, h), pder(h)))));
  }
});

test('지름길: 폭이 k인 구간을 미는 적분의 도함수는 f(x+k) − f(x)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 4)), k = rqNonzero(), A = anti(f);
    const G = psub(pcomp(A, P(k, 1)), A);
    assert.ok(peq(pder(G), psub(pcomp(f, P(k, 1)), f)));
  }
});

const chapter = await loadChapter('calc-accumulation');

testPractice(chapter, {
  'derivative-of-accumulation': () => {
    const f = P(3, -4, 1), F = accum(f, Q(0));
    const maxAt = signChanges(f).at.filter(r => sgn(pval(f, sub(r, Q(1, 1000)))) > 0);
    assert.equal(maxAt.length, 1);
    return show(pval(F, maxAt[0]));
  },
  'integral-equation': () => {
    /* g(x) = x³ + a x² − 2, g(1) = 0 에서 a */
    const a = sub(Q(2), Q(1));
    const g = P(-2, 0, a, 1);
    assert.ok(eq(pval(g, Q(1)), Q(0)));
    return show(pval(pder(g), Q(2)));
  },
  'constant-integral': () => {
    /* k = ∫₀¹ (3t² + 2k) dt = 1 + 2k */
    const k = div(pint(P(0, 0, 3), Q(0), Q(1)), sub(Q(1), Q(2)));
    const f = P(mul(Q(2), k), 0, 3);
    assert.ok(eq(pint(f, Q(0), Q(1)), k));
    return show(pval(f, Q(2)));
  },
  'x-outside': () => {
    const rhs = P(0, 0, 0, -2, 1);
    const f = pder(pder(rhs));
    /* 거꾸로 ∫₀ˣ (x − t) f(t) dt 를 만들어 오른쪽과 같은지 본다 */
    const G = psub(pmul(P(0, 1), accum(f, Q(0))), accum(tx(f), Q(0)));
    assert.ok(peq(G, rhs));
    return show(pval(f, Q(2)));
  },
  'odd-roots': () => {
    let n = 0;
    for (let k = -10; k <= 10; k++) {
      const f = P(k, -3, 0, 1);
      /* 서로 다른 세 실근 ⇔ 부호 변화 세 번 (스투름 열로 센다) */
      if (countRoots(f) === 3) n++;
    }
    /* 경계 k = ±2 는 중근이 생겨 부호 변화가 한 번뿐 */
    for (const k of [-2, 2]) assert.equal(signChanges(P(k, -3, 0, 1)).n, 1);
    return String(n);
  },
  'times-x': () => {
    const f = P(-2, 1);
    const g = psub(pmul(P(0, 0, 1), accum(f, Q(0))), accum(tx(tx(f)), Q(0)));
    const at = signChanges(pder(g)).at;
    assert.equal(at.length, 1);
    return show(at[0]);
  },
  'abs-accumulation': () => show(absInt(P(-1, 0, 1), Q(0), Q(2))),
  'average-limit': () => {
    const A = anti(P(0, 3, 1));
    const two = psub(pcomp(A, P(1, 1)), pcomp(A, P(1, -1)));
    return show(two[1]);
  },
  /* 지름길 답은 교과서 길(적분해서 전개한 뒤 미분)로 낸다 */
  'acc-beyond-chain': () => {
    const A = anti(P(0, -2, 1));
    const F = psub(pcomp(A, P(0, 0, 1)), [pval(A, Q(1))]);
    return show(pval(pder(F), Q(2)));
  },
  'acc-beyond-window': () => {
    const A = anti(P(0, 0, 1));
    const G = psub(pcomp(A, P(2, 1)), A);
    const { at } = signChanges(pder(G));
    assert.equal(at.length, 1);
    assert.ok(pval(pder(pder(G)), at[0]).n > 0n); /* 아래로 볼록한 이차식 → 최소 */
    return show(pval(G, at[0]));
  }
});
