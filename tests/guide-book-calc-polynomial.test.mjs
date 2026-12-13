/* 수학 풀이 지침서(책판) 5단원 「다항함수의 그래프 개형」의 성질과 연습 답을 다시 계산한다.
   극값은 도함수의 부호 변화(근 양옆 r ± 1/1000)로, 근의 개수는 스투름 열로 센다.
   실행: node --test tests/guide-book-calc-polynomial.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, show, P, padd, psub, pmul, pscale, ppow, lin, pval, pder, peq,
  pcomp, ratRoots, countRoots, countRootsOpen, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261214);
const tiny = Q(1, 1000);
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const lt = (a, b) => sub(a, b).n < 0n;
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
const kind = (fp, r) => {
  const L = sgn(pval(fp, sub(r, tiny))), R = sgn(pval(fp, add(r, tiny)));
  return L > 0 && R < 0 ? 'max' : L < 0 && R > 0 ? 'min' : 'none';
};
/* 도함수 fp 의 부호가 바뀌는 근(극값의 x좌표)의 개수. 근은 스투름 열로 세고, 겹근 여부는 유리근으로 본다 */
const extremaCount = fp => ratRoots(fp).filter(r => kind(fp, r) !== 'none').length;
const distinctInts = (k, lo = -6, hi = 6) => {
  const s = new Set(); while (s.size < k) s.add(rint(lo, hi)); return [...s].sort((a, b) => a - b);
};
const cubic = () => P(rq(), rq(), rq(), Q(rint(1, 4)));

/* ================== 성질 ================== */

test('근의 겹수: 홀수 겹이면 x축을 뚫고, 짝수 겹이면 닿기만 한다. 양 끝 부호는 최고차항과 차수', () => {
  for (let t = 0; t < TRIALS; t++) {
    const rs = distinctInts(rint(1, 4)), ms = rs.map(() => rint(1, 4)), k = rqNonzero();
    const f = rs.reduce((acc, r, i) => pmul(acc, ppow(lin(Q(r)), ms[i])), P(k));
    const n = ms.reduce((a, b) => a + b, 0);
    rs.forEach((r, i) => {
      const L = sgn(pval(f, sub(Q(r), tiny))), R = sgn(pval(f, add(Q(r), tiny)));
      assert.equal(L !== R, ms[i] % 2 === 1);
    });
    assert.equal(sgn(pval(f, Q(100))), sgn(k));
    assert.equal(sgn(pval(f, Q(-100))), sgn(k) * (n % 2 ? -1 : 1));
  }
});

test('계수 읽기: d = f(0), c = f′(0), 극점의 가운데 m = −b/(3a), 그래프는 (m, f(m))에 대해 점대칭', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = cubic(), [d, c, b, a] = f;
    assert.ok(eq(pval(f, Q(0)), d) && eq(pval(pder(f), Q(0)), c));
    const m = div(neg(b), mul(Q(3), a)), h = rq();
    assert.ok(eq(add(pval(f, add(m, h)), pval(f, sub(m, h))), mul(Q(2), pval(f, m))));
  }
});

test('삼차함수의 세 모양: D > 0 이면 수평 접선 2곳·극값 2개, D = 0 이면 1곳·0개, D < 0 이면 0곳', () => {
  let seen = new Set();
  for (let t = 0; t < TRIALS * 4; t++) {
    const a = Q(rint(1, 3)), b = Q(rint(-6, 6)), c = Q(rint(-12, 12));
    const fp = P(c, mul(Q(2), b), mul(Q(3), a));
    const D = sub(mul(b, b), mul(Q(3), mul(a, c)));
    const flats = countRoots(fp);
    if (D.n > 0n) assert.equal(flats, 2);
    else if (D.n === 0n) { assert.equal(flats, 1); assert.equal(extremaCount(fp), 0); }
    else assert.equal(flats, 0);
    seen.add(sgn(D));
  }
  assert.equal(seen.size, 3);
});

test('기울기가 가장 작은 접선: f′(x) − f′(m) = 3a(x − m)² (a > 0)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = cubic(), fp = pder(f), a = f[3], m = div(neg(f[2]), mul(Q(3), a));
    assert.ok(peq(psub(fp, [pval(fp, m)]), pscale(pmul(lin(m), lin(m)), mul(Q(3), a))));
  }
});

test('극댓값 + 극솟값 = 2f(m)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const [al, be] = distinctInts(2), a = rqNonzero();
    const f = padd(anti(pscale(pmul(lin(Q(al)), lin(Q(be))), mul(Q(3), a))), [rq()]);
    const m = Q(al + be, 2);
    assert.ok(eq(add(pval(f, Q(al)), pval(f, Q(be))), mul(Q(2), pval(f, m))));
  }
});

test('구간 안의 극대: m ≥ q 이면 (p, q) 에 극대 ⟺ f′(p) > 0 > f′(q)', () => {
  for (let t = 0; t < TRIALS * 3; t++) {
    const a = Q(rint(1, 3)), m = Q(rint(-3, 3)), k = rq();
    const fp = padd(pscale(pmul(lin(m), lin(m)), mul(Q(3), a)), [k]); /* 꼭짓점 m 의 도함수 */
    const q = sub(m, Q(rint(0, 4), 2)), p = sub(q, Q(rint(1, 6), 2));
    /* 직접 판정: (p, q) 안에 근이 있고, 그 근이 부호 +→− (작은 근) */
    const inside = countRootsOpen(fp, p, q);
    const direct = inside > 0 && sgn(pval(fp, p)) > 0;
    const rule = sgn(pval(fp, p)) > 0 && sgn(pval(fp, q)) < 0;
    assert.equal(direct, rule);
  }
});

test('사차함수(최고차항 양수): f′ 이 서로 다른 세 실근이면 극값 3개, 아니면 1개', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = Q(rint(1, 3));
    const three = distinctInts(3);
    let fp = pscale(three.reduce((acc, r) => pmul(acc, lin(Q(r))), P(1)), a);
    assert.equal(extremaCount(fp), 3);
    const [u, v] = distinctInts(2);
    fp = pscale(pmul(ppow(lin(Q(u)), 2), lin(Q(v))), a); /* 중근 섞임 */
    assert.equal(extremaCount(fp), 1);
    fp = pscale(ppow(lin(Q(u)), 3), a); /* 삼중근 */
    assert.equal(extremaCount(fp), 1);
  }
});

test('y축 대칭: f(−x) = f(x) 이면 홀수 차 계수 0, f′(0) = 0, ±k 에서 같은 극값', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = P(rq(), 0, rq(), 0, Q(rint(1, 4)));
    assert.ok(peq(pcomp(f, P(0, -1)), f));
    assert.ok(eq(pval(pder(f), Q(0)), Q(0)));
    const k = rq(); assert.ok(eq(pval(pder(f), neg(k)), neg(pval(pder(f), k))));
    /* 거꾸로: f(−x) = f(x) 이면 홀수 차 계수가 0 */
    const g = P(rq(), rq(), rq(), rq(), Q(1));
    const sym = peq(pcomp(g, P(0, -1)), g);
    assert.equal(sym, g[1].n === 0n && g[3].n === 0n);
  }
});

/* ================== 연습 답 ================== */

const chapter = await loadChapter('calc-polynomial');


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: 삼차함수는 변곡점 x = −b/3a 에 대하여 점대칭', () => {
  const { rq, rqNonzero } = EX.makeRng(20261217);
  for (let i = 0; i < 40; i++) {
    const f = [rq(), rq(), rq(), rqNonzero()], m = EX.div(EX.neg(f[2]), EX.mul(EX.Q(3), f[3]));
    assert.ok(EX.pval(EX.pder(EX.pder(f)), m).n === 0n);
    for (const h of [EX.Q(1), EX.Q(5, 2), EX.Q(-3)])
      assert.ok(EX.eq(EX.add(EX.pval(f, EX.add(m, h)), EX.pval(f, EX.sub(m, h))), EX.mul(EX.Q(2), EX.pval(f, m))));
  }
});
const beyondChecks = {
  'poly-beyond-inflection': () => {
    const f = EX.P(-1, 5, -3, 1), f2 = EX.pder(EX.pder(f));
    const m = EX.div(EX.neg(f2[0]), f2[1]);
    return EX.show(EX.pval(f, m));
  },
  'poly-beyond-concave': () => {
    const f = EX.P(0, 2, -6, 0, 1), f2 = EX.pder(EX.pder(f));
    const [a, b] = EX.ratRoots(f2, 10, 2);
    assert.ok(EX.pval(f2, EX.div(EX.add(a, b), EX.Q(2))).n < 0n);
    return EX.show(EX.sub(b, a));
  }
};

testPractice(chapter, {
  ...beyondChecks,
  'root-multiplicity': () => {
    const f = pmul(pmul(ppow(lin(Q(-2)), 2), lin(Q(1))), lin(Q(4)));
    let n = 0;
    for (let x = -50; x <= 50; x++) if (sgn(pval(f, Q(x))) <= 0) n++;
    return `${n}`;
  },
  'coefficient-signs': () => {
    const counts = new Set();
    for (const [a, d] of [[1, 5], [2, 1], [Q(1, 3), 7]]) {
      const A = typeof a === 'object' ? a : Q(a);
      const f = padd(anti(pscale(pmul(lin(Q(-1)), lin(Q(3))), mul(Q(3), A))), [Q(d)]);
      assert.equal(kind(pder(f), Q(-1)), 'max'); assert.equal(kind(pder(f), Q(3)), 'min');
      counts.add([f[2], f[1], f[0]].filter(c => c.n < 0n).length);
    }
    assert.equal(counts.size, 1); return `${[...counts][0]}`;
  },
  'cubic-shapes': () => {
    let s = Q(0);
    for (let a = -40; a <= 40; a++) if (countRoots(P(a, 2 * a, 3)) === 1) s = add(s, Q(a));
    return show(s);
  },
  'min-slope': () => {
    const fp = pder(P(1, 9, -6, 1)), [m] = ratRoots(pder(fp));
    for (let i = -40; i <= 40; i++) assert.ok(!lt(pval(fp, Q(i, 4)), pval(fp, m)));
    return `${show(pval(fp, m))},${show(m)}`;
  },
  'sum-of-extrema': () => {
    const f = P(2, -9, 3, 1), fp = pder(f), rs = ratRoots(fp);
    assert.deepEqual(rs.map(r => kind(fp, r)), ['max', 'min']);
    return show(add(pval(f, rs[0]), pval(f, rs[1])));
  },
  'extremum-in-interval': () => {
    let n = 0;
    for (let a = -30; a <= 30; a++) {
      const fp = P(a, -6, 3);
      /* 서로 다른 두 근이 있고, 작은 근(극대)이 (0, 1) 안에: 두 근은 1에 대칭이므로 (0,1) 안의 근은 작은 근 */
      if (countRoots(fp) === 2 && countRootsOpen(fp, Q(0), Q(1)) === 1) n++;
    }
    return `${n}`;
  },
  'quartic-shapes': () => {
    let n = 0;
    for (let a = 1; a <= 40; a++) if (countRoots(pder(P(0, 0, a, -4, 1))) === 3) n++;
    return `${n}`;
  },
  'even-symmetric': () => {
    const found = [];
    for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) {
      const f = P(b, 0, a, 0, 1), fp = pder(f);
      if (eq(pval(fp, Q(1)), Q(0)) && eq(pval(f, Q(1)), Q(-2)) && kind(fp, Q(1)) === 'min') {
        const mx = ratRoots(fp).filter(r => kind(fp, r) === 'max').map(r => show(pval(f, r)));
        found.push(mx.join(','));
      }
    }
    assert.equal(found.length, 1); return found[0];
  }
});
