/* 수학 풀이 지침서(책판) 4단원 「증가·감소와 극값」의 성질과 연습 답을 다시 계산한다.
   극값은 도함수의 부호 변화(근 양옆 r ± 1/1000 의 정확한 값)와 함숫값 비교로 판정한다.
   실행: node --test tests/guide-book-calc-extrema.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, show, P, padd, pmul, pscale, ppow, lin, pval, pder, ratRoots, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261213);
const tiny = Q(1, 1000);
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const lt = (a, b) => sub(a, b).n < 0n;
const qmax = xs => xs.reduce((m, x) => (lt(m, x) ? x : m));
const qmin = xs => xs.reduce((m, x) => (lt(x, m) ? x : m));
/* 부정적분(상수항 0) */
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
/* 도함수 fp 의 근 r 에서 부호 변화: 'max'(+→−), 'min'(−→+), 'none' */
const kind = (fp, r) => {
  const L = sgn(pval(fp, sub(r, tiny))), R = sgn(pval(fp, add(r, tiny)));
  return L > 0 && R < 0 ? 'max' : L < 0 && R > 0 ? 'min' : 'none';
};
/* 함숫값으로 본 극값: 양옆 r ± h 와 비교 */
const kindByValue = (f, r, h = tiny) => {
  const c = pval(f, r), l = sub(pval(f, sub(r, h)), c), rr = sub(pval(f, add(r, h)), c);
  return l.n < 0n && rr.n < 0n ? 'max' : l.n > 0n && rr.n > 0n ? 'min' : 'none';
};
/* 서로 다른 정수 근 k 개 */
const distinctInts = (k, lo = -6, hi = 6) => {
  const s = new Set(); while (s.size < k) s.add(rint(lo, hi)); return [...s].sort((a, b) => a - b);
};
/* 닫힌구간 [a, b] 에서 다항함수의 최댓값·최솟값: 양 끝과 구간 안 도함수 근의 값 */
const extremaOn = (f, a, b) => {
  const inside = ratRoots(pder(f)).filter(r => lt(a, r) && lt(r, b));
  const vals = [a, b, ...inside].map(x => pval(f, x));
  return [qmax(vals), qmin(vals)];
};

/* ================== 성질 ================== */

test('겹수: 홀수 번 겹친 근에서만 도함수 부호가 바뀌고, 오른쪽 끝 부호는 최고차항 부호', () => {
  for (let t = 0; t < TRIALS; t++) {
    const rs = distinctInts(rint(1, 4)), ms = rs.map(() => rint(1, 4)), k = rqNonzero();
    const fp = rs.reduce((acc, r, i) => pmul(acc, ppow(lin(Q(r)), ms[i])), P(k));
    rs.forEach((r, i) => {
      const L = sgn(pval(fp, sub(Q(r), tiny))), R = sgn(pval(fp, add(Q(r), tiny)));
      assert.equal(L !== R, ms[i] % 2 === 1);
    });
    assert.equal(sgn(pval(fp, Q(rs[rs.length - 1] + 1))), sgn(k));
  }
});

test('부호 변화로 본 극값이 함숫값 비교와 같다 (+→− 극대, −→+ 극소, 그대로면 극값 아님)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const rs = distinctInts(rint(1, 4)), ms = rs.map(() => rint(1, 3)), k = rqNonzero();
    const fp = rs.reduce((acc, r, i) => pmul(acc, ppow(lin(Q(r)), ms[i])), P(k));
    const f = padd(anti(fp), [rq()]);
    for (const r of rs) assert.equal(kind(fp, Q(r)), kindByValue(f, Q(r)));
  }
  /* y = x³ 의 원점: 수평 접선, 극값 아님 */
  assert.equal(kind(P(0, 0, 3), Q(0)), 'none');
});

test('극값 조건: 극대·극소 위치 α, β 가 주어지면 f′ = 3a(x − α)(x − β)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const [al, be] = distinctInts(2), a = rqNonzero();
    const fp = pscale(pmul(lin(Q(al)), lin(Q(be))), mul(Q(3), a));
    const f = padd(anti(fp), [rq()]);
    assert.ok(eq(pval(pder(f), Q(al)), Q(0)) && eq(pval(pder(f), Q(be)), Q(0)));
    /* a > 0 이면 작은 쪽이 극대, 큰 쪽이 극소 */
    assert.equal(kindByValue(f, Q(al)), a.n > 0n ? 'max' : 'min');
    assert.equal(kindByValue(f, Q(be)), a.n > 0n ? 'min' : 'max');
  }
});

test('삼차함수가 실수 전체에서 증가 ⟺ f′ 의 판별식 D ≤ 0 (D = 0 이어도 증가)', () => {
  for (let t = 0; t < TRIALS * 3; t++) {
    const a = Q(rint(1, 3)), b = Q(rint(-6, 6)), c = Q(rint(-6, 6));
    const fp = P(c, mul(Q(2), b), mul(Q(3), a));
    const D = sub(mul(b, b), mul(Q(3), mul(a, c))); /* D/4 */
    const vertexValue = pval(fp, div(neg(b), mul(Q(3), a)));
    assert.equal(D.n <= 0n, vertexValue.n >= 0n);
  }
  /* D = 0: f′ = 3(x − 1)² 이어도 f 는 증가한다 */
  const f = anti(pscale(pmul(lin(Q(1)), lin(Q(1))), Q(3)));
  for (let t = 0; t < TRIALS; t++) {
    const x1 = rq(), x2 = add(x1, Q(rint(1, 50), 37));
    assert.ok(lt(pval(f, x1), pval(f, x2)));
  }
});

test('아래로 볼록한 이차함수의 구간 최댓값은 양 끝 중 하나', () => {
  for (let t = 0; t < TRIALS; t++) {
    const q = P(rq(), rq(), Q(rint(1, 5))), a = rq(), b = add(a, Q(rint(1, 40), 7));
    const top = qmax([pval(q, a), pval(q, b)]);
    for (let i = 0; i <= 20; i++) {
      const x = add(a, mul(sub(b, a), Q(i, 20)));
      assert.ok(!lt(top, pval(q, x)));
    }
  }
});

test('닫힌구간의 최댓값·최솟값은 양 끝과 구간 안 극값 가운데에 있다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const [al, be] = distinctInts(2), a = Q(rint(1, 3));
    const f = padd(anti(pscale(pmul(lin(Q(al)), lin(Q(be))), a)), [Q(rint(-5, 5))]);
    const lo = Q(rint(-8, 2)), hi = add(lo, Q(rint(1, 10)));
    const [M, m] = extremaOn(f, lo, hi);
    for (let i = 0; i <= 60; i++) {
      const v = pval(f, add(lo, mul(sub(hi, lo), Q(i, 60))));
      assert.ok(!lt(M, v) && !lt(v, m));
    }
  }
});

test('움직이는 끝: [−2, t] 에서 x³ − 3x 의 최댓값은 따라가다 극댓값 2에서 멈추고 t = 2부터 다시 따라간다', () => {
  const f = P(0, -3, 0, 1);
  for (let i = 1; i <= 90; i++) {
    const t = add(Q(-2), Q(i, 20));
    const [M] = extremaOn(f, Q(-2), t);
    const expect = lt(Q(-1), t) && !lt(Q(2), t) ? Q(2) : pval(f, t);
    assert.ok(eq(M, expect), `t = ${show(t)}`);
  }
});

test('사차함수(최고차항 양수)의 최솟값은 두 극솟값 중 작은 쪽', () => {
  for (let t = 0; t < TRIALS; t++) {
    const [p, q, r] = distinctInts(3), a = Q(rint(1, 3));
    const f = padd(anti(pscale(pmul(pmul(lin(Q(p)), lin(Q(q))), lin(Q(r))), a)), [rq()]);
    assert.equal(kindByValue(f, Q(p)), 'min');
    assert.equal(kindByValue(f, Q(q)), 'max');
    assert.equal(kindByValue(f, Q(r)), 'min');
    const m = qmin([pval(f, Q(p)), pval(f, Q(r))]);
    for (let i = -40; i <= 40; i++) assert.ok(!lt(pval(f, Q(i, 4)), m));
  }
});

/* ================== 연습 답 ================== */

const chapter = await loadChapter('calc-extrema');


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: 삼차함수의 극점에서 f = (f 를 f′ 으로 나눈 나머지)', () => {
  const { rint } = EX.makeRng(20261216);
  for (let i = 0; i < 40; i++) {
    const a = EX.Q(rint(-3, 3) || 1), r1 = EX.Q(rint(-5, 5)), r2 = EX.add(r1, EX.Q(rint(1, 4)));
    /* f′ = 3a(x − r1)(x − r2) 를 적분해 f 를 만든다 */
    const fp = EX.pscale(EX.pmul(EX.lin(r1), EX.lin(r2)), EX.mul(EX.Q(3), a));
    const f = [EX.Q(rint(-9, 9)), ...fp.map((c, k) => EX.div(c, EX.Q(k + 1)))];
    const R = EX.pdivmod(f, EX.pder(f))[1];
    for (const r of [r1, r2]) assert.ok(EX.eq(EX.pval(R, r), EX.pval(f, r)));
  }
});
const beyondChecks = {
  'ext-beyond-second': () => {
    const f = EX.P(5, -9, -3, 1), f2 = EX.pder(EX.pder(f));
    const crit = EX.ratRoots(EX.pder(f), 20, 3);
    const top = crit.filter(x => EX.pval(f2, x).n < 0n);
    assert.equal(top.length, 1);
    return EX.show(EX.pval(f, top[0]));
  },
  'ext-beyond-remainder': () => {
    const f = EX.P(1, 9, -6, 1), R = EX.pdivmod(f, EX.pder(f))[1];
    const [p, q] = EX.ratRoots(EX.pder(f), 20, 3);
    const slope = EX.div(EX.sub(EX.pval(f, q), EX.pval(f, p)), EX.sub(q, p));
    assert.ok(EX.eq(R[1], slope));
    return EX.show(R[0]);
  }
};

testPractice(chapter, {
  ...beyondChecks,
  'sign-change': () => {
    const f = P(0, 0, 0, -4, 1), fp = pder(f), rs = ratRoots(fp);
    const none = rs.filter(r => kind(fp, r) === 'none').map(show);
    assert.deepEqual(none, ['0']);
    const mins = rs.filter(r => kind(fp, r) === 'min').map(r => pval(f, r));
    assert.equal(mins.length, 1); return show(mins[0]);
  },
  'odd-even': () => {
    const fp = pmul(pmul(ppow(lin(Q(-1)), 2), ppow(lin(Q(2)), 3)), lin(Q(4)));
    const rs = ratRoots(fp);
    const mx = rs.filter(r => kind(fp, r) === 'max'), mn = rs.filter(r => kind(fp, r) === 'min');
    assert.equal(mx.length, 1); assert.equal(mn.length, 1);
    return `${show(mx[0])},${show(mn[0])}`;
  },
  'extremum-condition': () => {
    const found = [];
    for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) {
      const f = P(1, b, a, 1), fp = pder(f);
      if (eq(pval(fp, Q(2)), Q(0)) && eq(pval(f, Q(2)), Q(-3)) && kind(fp, Q(2)) === 'min') found.push(`${a},${b}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  'derivative-graph': () => {
    const fp = P(-3, 4, -1);
    const mx = ratRoots(fp).filter(r => kind(fp, r) === 'max');
    const steep = ratRoots(pder(fp)); /* f′ 의 꼭짓점 */
    assert.equal(mx.length, 1); assert.equal(steep.length, 1);
    assert.ok(sgn(pval(pder(pder(fp)), steep[0])) < 0); /* f′ 의 꼭대기 */
    return show(add(mx[0], steep[0]));
  },
  'always-increasing': () => {
    let n = 0;
    for (let a = -30; a <= 30; a++) {
      const fp = P(3, 2 * a, 3), v = pval(fp, Q(-a, 3)); /* f′ 의 최솟값 */
      if (v.n >= 0n) n++;
    }
    return `${n}`;
  },
  'interval-decrease': () => {
    const ok = a => { const f = P(0, a, -3, 1); return !lt(Q(0), extremaOn(pder(f), Q(1), Q(3))[0]); };
    assert.ok(ok(Q(-9)) && !ok(add(Q(-9), tiny)) && ok(Q(-20)));
    return '-9';
  },
  'endpoints-and-extrema': () => {
    const [M, m] = extremaOn(P(0, -3, 0, 1), Q(-3), Q(2));
    return show(add(M, m));
  },
  'sliding-max': () => {
    const f = P(0, -3, 0, 1);
    return show(add(extremaOn(f, Q(-2), Q(0))[0], extremaOn(f, Q(-2), Q(3))[0]));
  },
  'quartic-min': () => {
    const f = P(0, 0, -12, -4, 3), fp = pder(f);
    const mins = ratRoots(fp).filter(r => kind(fp, r) === 'min').map(r => pval(f, r));
    assert.equal(mins.length, 2); return show(qmin(mins));
  }
});
