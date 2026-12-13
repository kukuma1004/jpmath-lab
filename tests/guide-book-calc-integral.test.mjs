/* 수학 풀이 지침서(책판) 7단원 「정적분의 성질과 넓이」의 성질과 연습 답을 다시 계산한다.
   정적분은 분수로 정확히 계산하고, 넓이는 근에서 나눈 조각의 절댓값 합으로 구한 뒤 잘게 나눈 합(실수)과도 맞춰 본다.
   실행: node --test tests/guide-book-calc-integral.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qabs, show, P, padd, psub, pmul, pscale, lin, pval, pder, pint, peq,
  ratRoots, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261216);
const lt = (a, b) => sub(a, b).n < 0n;
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
const num = a => Number(a.n) / Number(a.d);
const randomPoly = deg => { const p = []; for (let i = 0; i < deg; i++) p.push(rq()); p.push(rqNonzero()); return p; };
/* [a, b]에서 |p| 의 정적분: 구간 안 유리근에서 나눈다 */
const absInt = (p, a, b) => {
  const cuts = [a, ...ratRoots(p).filter(r => lt(a, r) && lt(r, b)), b];
  let s = Q(0);
  for (let i = 0; i + 1 < cuts.length; i++) s = add(s, qabs(pint(p, cuts[i], cuts[i + 1])));
  return s;
};
/* 잘게 나눈 합(가운데 점) */
const riemannAbs = (p, a, b, n = 20000) => {
  const A = num(a), B = num(b), h = (B - A) / n; let s = 0;
  const coef = p.map(num);
  for (let i = 0; i < n; i++) { const x = A + (i + 0.5) * h; let v = 0; for (let j = coef.length - 1; j >= 0; j--) v = v * x + coef[j]; s += Math.abs(v) * h; }
  return s;
};
/* 정수 근을 가진 다항식 */
const withRoots = (k, rs) => rs.reduce((acc, r) => pmul(acc, lin(Q(r))), P(k));

/* ================== 성질 ================== */

test('부정적분: 미분하면 돌아오고, 도함수가 같은 두 함수는 상수만큼 다르다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 5)), C = rq();
    assert.ok(peq(pder(anti(f)), f));
    assert.ok(peq(pder(padd(anti(f), [C])), f));
    const g = randomPoly(rint(1, 5));
    assert.ok(peq(psub(anti(pder(g)), g), [neg(g[0])])); /* ∫ g′ = g + C */
  }
});

test('구간 나누기: ∫ₐᵇ + ∫ᵇᶜ = ∫ₐᶜ, 위끝·아래끝을 바꾸면 부호가 바뀐다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(rint(0, 5)), a = rq(), b = rq(), c = rq();
    assert.ok(eq(add(pint(f, a, b), pint(f, b, c)), pint(f, a, c)));
    assert.ok(eq(pint(f, b, a), neg(pint(f, a, b))));
  }
});

test('대칭 구간: 홀수 차 항은 0, 짝수 차 항은 2∫₀ᵃ', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(), n = rint(0, 7), c = rqNonzero();
    const mono = Array.from({ length: n + 1 }, (_, i) => (i === n ? c : Q(0)));
    const v = pint(mono, neg(a), a);
    if (n % 2) assert.ok(eq(v, Q(0)));
    else assert.ok(eq(v, mul(Q(2), pint(mono, Q(0), a))));
  }
});

test('삼차함수: 대칭 중심 m 을 가운데 둔 구간의 정적분 = 2h·f(m) (이차함수는 아니다)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomPoly(3), m = div(neg(f[2]), mul(Q(3), f[3])), h = rqNonzero();
    assert.ok(eq(pint(f, sub(m, h), add(m, h)), mul(mul(Q(2), h), pval(f, m))));
    const q = randomPoly(2), v = div(neg(q[1]), mul(Q(2), q[2]));
    const diff = sub(pint(q, sub(v, h), add(v, h)), mul(mul(Q(2), h), pval(q, v)));
    assert.ok(eq(diff, mul(q[2], div(mul(Q(2), mul(h, mul(h, h))), Q(3))))); /* 2ah³/3 만큼 남는다 */
  }
});

test('절댓값의 정적분: 근에서 나눈 조각의 절댓값 합 = 잘게 나눈 합, |∫f| 이상', () => {
  for (let t = 0; t < TRIALS; t++) {
    let rs = new Set(); const k = rint(1, 4); while (rs.size < k) rs.add(rint(-4, 4));
    const f = withRoots(Q(rint(1, 3) * (rint(0, 1) ? 1 : -1)), [...rs]);
    const a = Q(rint(-5, 0)), b = Q(rint(1, 5));
    const S = absInt(f, a, b);
    assert.ok(Math.abs(num(S) - riemannAbs(f, a, b)) < 1e-4 * Math.max(1, num(S)));
    assert.ok(!lt(S, qabs(pint(f, a, b))));
  }
});

test('정적분 = 위 넓이 − 아래 넓이, 넓이 = 위 + 아래', () => {
  for (let t = 0; t < TRIALS; t++) {
    let rs = new Set(); while (rs.size < 2) rs.add(rint(-4, 4));
    const f = withRoots(Q(1), [...rs]), a = Q(-5), b = Q(5);
    const cuts = [a, ...ratRoots(f).filter(r => lt(a, r) && lt(r, b)), b];
    let up = Q(0), down = Q(0);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const v = pint(f, cuts[i], cuts[i + 1]);
      if (v.n >= 0n) up = add(up, v); else down = add(down, neg(v));
    }
    assert.ok(eq(pint(f, a, b), sub(up, down)));
    assert.ok(eq(absInt(f, a, b), add(up, down)));
  }
});

test('넓이가 같다 ⇔ 이어진 구간의 정적분이 0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const p = rint(1, 5), c = Q(rint(1, 3));
    const f = pscale(pmul(lin(Q(0)), lin(Q(p))), c); /* x(x − p), 근 0, p */
    /* ∫₀ᵏ f = 0 인 k > p: c(k³/3 − p k²/2) = 0 에서 k = 3p/2 */
    const k = Q(3 * p, 2);
    assert.ok(eq(pint(f, Q(0), k), Q(0)));
    assert.ok(eq(qabs(pint(f, Q(0), Q(p))), qabs(pint(f, Q(p), k))));
  }
});

/* ================== 연습 답 ================== */

/* 유리수 연립일차방정식 */
const solve = (A, b) => {
  const n = A.length, M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    const piv = M.findIndex((row, i) => i >= c && row[c].n !== 0n);
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let i = 0; i < n; i++) if (i !== c && M[i][c].n !== 0n) {
      const f = div(M[i][c], M[c][c]);
      M[i] = M[i].map((v, j) => sub(v, mul(f, M[c][j])));
    }
  }
  return M.map((row, i) => div(row[n], row[i]));
};

const chapter = await loadChapter('calc-integral');


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

const beyondChecks = {
  'int-beyond-mean': () => {
    const f = EX.P(0, 0, 1), avg = EX.div(EX.pint(f, EX.Q(0), EX.Q(3)), EX.Q(3));
    const c = Math.sqrt(Number(avg.n) / Number(avg.d));
    assert.ok(c > 0 && c < 3);
    return EX.show(avg);
  },
  'int-beyond-sub': () => {
    const p = EX.ppow(EX.P(-5, 2), 3), v = EX.pint(p, EX.Q(2), EX.Q(4));
    assert.ok(EX.eq(v, EX.div(EX.sub(EX.Q(81), EX.Q(1)), EX.Q(8))));
    return EX.show(v);
  },
  'int-beyond-parts': () => {
    /* f(1) = 3, ∫₀¹ f = 1 인 다항식을 여러 개 만들어 모두 2 인지 */
    const { rq } = EX.makeRng(20261218);
    for (let i = 0; i < 30; i++) {
      const h = [rq(), rq(), rq(), rq()], h1 = EX.pval(h, EX.Q(1)), hi = EX.pint(h, EX.Q(0), EX.Q(1));
      const c2 = EX.mul(EX.Q(2), EX.add(EX.sub(EX.Q(2), h1), hi)), c1 = EX.sub(EX.sub(EX.Q(3), h1), c2);
      const f = EX.padd(h, [c1, c2]);
      assert.ok(EX.eq(EX.pval(f, EX.Q(1)), EX.Q(3)) && EX.eq(EX.pint(f, EX.Q(0), EX.Q(1)), EX.Q(1)));
      assert.ok(EX.eq(EX.pint(EX.pmul(EX.P(0, 1), EX.pder(f)), EX.Q(0), EX.Q(1)), EX.Q(2)));
    }
    return '2';
  }
};

testPractice(chapter, {
  ...beyondChecks,
  'antiderivative-constant': () => {
    const F0 = anti(P(1, -2, 6)), C = sub(Q(3), pval(F0, Q(1)));
    return show(pval(padd(F0, [C]), Q(2)));
  },
  'differentiate-integrate': () => {
    const F0 = anti(pder(P(0, -2, 0, 1))), C = sub(Q(1), pval(F0, Q(0)));
    return show(pval(padd(F0, [C]), Q(2)));
  },
  'split-interval': () => {
    /* ∫₀² f = 4, ∫₁³ f = 6, ∫₁² f = 1 을 만족시키는 서로 다른 f 두 개로 ∫₀³ f 를 구해 같은지 본다 */
    const ranges = [[0, 2], [1, 3], [1, 2]], targets = [Q(4), Q(6), Q(1)];
    const answers = new Set();
    for (const extra of [Q(0), Q(1), Q(-2)]) {
      /* f = a + bx + cx² + extra·x³ */
      const base = [0, 1, 2].map(j => ranges.map(([u, v]) => pint(Array.from({ length: j + 1 }, (_, i) => Q(i === j ? 1 : 0)), Q(u), Q(v))));
      const A = ranges.map((_, i) => base.map(col => col[i]));
      const cubicPart = ranges.map(([u, v]) => pint(P(0, 0, 0, extra), Q(u), Q(v)));
      const [a, b, c] = solve(A, targets.map((T, i) => sub(T, cubicPart[i])));
      const f = P(a, b, c, extra);
      ranges.forEach(([u, v], i) => assert.ok(eq(pint(f, Q(u), Q(v)), targets[i])));
      answers.add(show(pint(f, Q(0), Q(3))));
    }
    assert.equal(answers.size, 1); return [...answers][0];
  },
  'symmetric-interval': () => show(pint(P(1, 2, 3, 4, 5), Q(-1), Q(1))),
  'cubic-center': () => show(pint(P(5, 2, -3, 1), Q(0), Q(2))),
  'abs-integral': () => show(absInt(P(0, -2, 1), Q(0), Q(3))),
  'area-between': () => {
    const h = psub(P(0, 0, 0, 1), P(0, 1));
    return show(absInt(h, Q(-1), Q(1)));
  },
  'signed-vs-area': () => {
    const f = P(3, -4, 1);
    return `${show(absInt(f, Q(0), Q(3)))},${show(pint(f, Q(0), Q(3)))}`;
  },
  'equal-areas': () => {
    const f = P(0, -2, 1);
    const ks = ratRoots(anti(f)).filter(k => lt(Q(2), k)); /* ∫₀ᵏ f = 0 인 k > 2 */
    assert.equal(ks.length, 1);
    assert.ok(eq(qabs(pint(f, Q(0), Q(2))), qabs(pint(f, Q(2), ks[0]))));
    return show(ks[0]);
  }
});
