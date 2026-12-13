/* 수학 풀이 지침서(책판) 10단원 「속도·가속도와 거리」의 성질과 연습 답을 다시 계산한다.
   위치·속도는 다항식으로 정확히(분수) 다루고, 거리는 속도의 근에서 나눈 조각의 절댓값 합으로 구한다.
   실행: node --test tests/guide-book-calc-motion.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qabs, show, P, padd, psub, pmul, lin, pval, pder, pint, peq,
  ratRoots, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261218);
const lt = (a, b) => sub(a, b).n < 0n;
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
const sorted = rs => rs.slice().sort((a, b) => (lt(a, b) ? -1 : 1));
const E = Q(1, 1000);
/* 부호가 바뀌는 근 (근이 유리수인 다항식) */
const signRoots = p => sorted(ratRoots(p)).filter(r => sgn(pval(p, sub(r, E))) * sgn(pval(p, add(r, E))) < 0);
const distance = (v, a, b) => {
  const cuts = [a, ...sorted(ratRoots(v)).filter(r => lt(a, r) && lt(r, b)), b];
  let s = Q(0);
  for (let i = 0; i + 1 < cuts.length; i++) s = add(s, qabs(pint(v, cuts[i], cuts[i + 1])));
  return s;
};
const withRoots = (k, rs) => rs.reduce((acc, r) => pmul(acc, lin(Q(r))), P(k));

/* ================== 성질 ================== */

test('속력: v·a > 0 이면 |v| 가 커지고, v·a < 0 이면 작아진다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const v = [rq(), rq(), rq(), rqNonzero()], a = pder(v);
    const t0 = rq(), h = Q(1, 10 ** 5);
    const va = mul(pval(v, t0), pval(a, t0));
    if (va.n === 0n) continue;
    const before = qabs(pval(v, sub(t0, h))), after = qabs(pval(v, add(t0, h)));
    assert.equal(sgn(sub(after, before)), sgn(va));
  }
});

test('위치의 변화 = ∫v, 거리 = ∫|v| ≥ |∫v|, x(b) = x(a) + ∫v', () => {
  for (let t = 0; t < TRIALS; t++) {
    const rs = new Set(); while (rs.size < 2) rs.add(rint(-3, 5));
    const v = withRoots(rint(1, 3), [...rs]), x0 = rq(), x = padd(anti(v), [x0]);
    const a = Q(rint(-3, 1)), b = Q(rint(2, 6));
    assert.ok(eq(sub(pval(x, b), pval(x, a)), pint(v, a, b)));
    assert.ok(!lt(distance(v, a, b), qabs(pint(v, a, b))));
  }
});

test('속도 복원: v(t) = v(c) + ∫_c^t a 는 경계에서 이어지고 미분하면 a', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = [rq(), rq(), rqNonzero()], c = rq(), vc = rq();
    const A = anti(a), v = padd(psub(A, [pval(A, c)]), [vc]);
    assert.ok(eq(pval(v, c), vc));
    assert.ok(peq(pder(v), a));
  }
});

test('왕복: x(0) = x(T) 이고 방향을 한 번 바꾸면 가장 먼 거리 = 거리의 절반', () => {
  for (let t = 0; t < TRIALS; t++) {
    const T = rint(1, 5), k = rint(1, 3);
    const x = pmul(withRoots(k, [0, T]), withRoots(1, [0, T])); /* k t²(t − T)² : 방향을 한 번 바꾼다 */
    const v = pder(x);
    assert.equal(signRoots(v).filter(r => lt(Q(0), r) && lt(r, Q(T))).length, 1);
    const top = pval(x, Q(T, 2));
    assert.ok(eq(mul(Q(2), top), distance(v, Q(0), Q(T))));
  }
});

/* ================== 연습 답 ================== */

const chapter = await loadChapter('calc-motion');


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

const beyondChecks = {
  'motion-beyond-average': () => {
    const v = EX.P(-4, 2), qabs = x => (x.n < 0n ? EX.neg(x) : x);
    const dist = EX.add(qabs(EX.pint(v, EX.Q(0), EX.Q(2))), qabs(EX.pint(v, EX.Q(2), EX.Q(4))));
    assert.ok(EX.pint(v, EX.Q(0), EX.Q(4)).n === 0n);
    return EX.show(EX.div(dist, EX.Q(4)));
  },
  'motion-beyond-uniform': () => {
    const d = EX.pint(EX.P(10, -2), EX.Q(0), EX.Q(5));
    assert.ok(EX.eq(d, EX.div(EX.Q(100), EX.Q(4))));
    return EX.show(d);
  },
  'motion-beyond-plane': () => {
    const xp = EX.pder(EX.P(0, -3, 0, 1)), yp = EX.pder(EX.P(0, 0, 3));
    const s2 = EX.padd(EX.pmul(xp, xp), EX.pmul(yp, yp));
    assert.ok(EX.peq(s2, EX.pscale(EX.ppow(EX.P(1, 0, 1), 2), EX.Q(9))));
    /* 꺾은선 길이로도 확인 */
    const pos = t => [t ** 3 - 3 * t, 3 * t * t]; let L = 0;
    for (let i = 0; i < 20000; i++) { const [a, b] = pos(i / 20000), [c, d] = pos((i + 1) / 20000); L += Math.hypot(c - a, d - b); }
    assert.ok(Math.abs(L - 4) < 1e-6);
    return EX.show(EX.pint(EX.P(3, 0, 3), EX.Q(0), EX.Q(1)));
  }
};

testPractice(chapter, {
  ...beyondChecks,
  'direction-change': () => {
    const v = pder(P(0, 24, -9, 1));
    return show(signRoots(v).filter(r => lt(Q(0), r)).reduce(add, Q(0)));
  },
  'speed-change': () => {
    /* (0, 4) 를 v 와 a 의 근으로 나누고 v·a < 0 인 조각의 길이를 더한다 */
    const v = P(3, -4, 1), a = pder(v);
    const cuts = sorted([Q(0), Q(4), ...[...ratRoots(v), ...ratRoots(a)].filter(r => lt(Q(0), r) && lt(r, Q(4)))]);
    let len = Q(0);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const m = div(add(cuts[i], cuts[i + 1]), Q(2));
      if (sgn(mul(pval(v, m), pval(a, m))) < 0) len = add(len, sub(cuts[i + 1], cuts[i]));
    }
    return show(len);
  },
  'meeting': () => {
    const d = psub(P(0, 1, 0, 1), P(0, -2, 4));
    return show(ratRoots(d).filter(r => lt(Q(0), r)).reduce(add, Q(0)));
  },
  'displacement-distance': () => {
    const v = P(0, -6, 3);
    return `${show(pint(v, Q(0), Q(3)))},${show(distance(v, Q(0), Q(3)))}`;
  },
  'return-origin': () => {
    const x = anti(P(12, -14, 3));
    return show(sorted(ratRoots(x).filter(r => lt(Q(0), r)))[0]);
  },
  'piecewise-velocity': () => {
    const v1 = P(0, -2, 1), c = Q(3);
    const A = anti(P(2)), v2 = padd(psub(A, [pval(A, c)]), [pval(v1, c)]);
    assert.ok(peq(v2, P(-3, 2)));
    return show(add(distance(v1, Q(0), c), distance(v2, c, Q(4))));
  },
  'farthest-position': () => {
    const v = P(9, -12, 3), x = anti(v), T = Q(5);
    const cands = [Q(0), T, ...ratRoots(v).filter(r => lt(Q(0), r) && lt(r, T))];
    return show(cands.map(t => pval(x, t)).reduce((m, y) => (lt(m, y) ? y : m)));
  },
  'round-trip': () => {
    const v = P(0, 8, -12, 4), x = anti(v);
    assert.ok(eq(pval(x, Q(2)), Q(0)));
    assert.ok(eq(distance(v, Q(0), Q(2)), Q(2)));
    const cands = [Q(0), Q(2), ...ratRoots(v)];
    return show(cands.map(t => qabs(pval(x, t))).reduce((m, y) => (lt(m, y) ? y : m)));
  }
});
