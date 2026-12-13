/* 수학 풀이 지침서(책판) 6단원 「방정식과 부등식」의 성질과 연습 답을 다시 계산한다.
   실근의 개수는 스투름 열(countRoots, countRootsOpen)로 정확히 센다.
   실행: node --test tests/guide-book-calc-roots.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, show, P, padd, psub, pmul, pscale, lin, pval, pder, ratRoots,
  countRoots, countRootsOpen, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261215);
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const lt = (a, b) => sub(a, b).n < 0n;
const anti = p => [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
const shift = (f, k) => padd(f, [neg(k)]); /* f(x) − k */
/* 닫힌구간 [a, b] 안의 서로 다른 실근 수 */
const rootsClosed = (p, a, b) => countRootsOpen(p, a, b) + (pval(p, a).n === 0n ? 1 : 0) + (pval(p, b).n === 0n ? 1 : 0);
/* 서로 다른 정수 극점을 가진 삼차함수 */
const cubicWith = () => {
  let al = rint(-5, 5), be = rint(-5, 5); while (be === al) be = rint(-5, 5);
  const a = Q(rint(1, 3) * (rint(0, 1) ? 1 : -1));
  return { f: padd(anti(pscale(pmul(lin(Q(al)), lin(Q(be))), mul(Q(3), a))), [rq()]), al: Q(al), be: Q(be) };
};

/* ================== 성질 ================== */

test('수평선: 삼차 f(x) = k 는 두 극값 사이에서 3개, 극값 높이에서 2개, 바깥에서 1개', () => {
  for (let t = 0; t < TRIALS; t++) {
    const { f, al, be } = cubicWith();
    const [lo, hi] = [pval(f, al), pval(f, be)].sort((u, v) => (lt(u, v) ? -1 : 1));
    const mid = div(add(lo, hi), Q(2));
    assert.equal(countRoots(shift(f, mid)), 3);
    assert.equal(countRoots(shift(f, lo)), 2);
    assert.equal(countRoots(shift(f, hi)), 2);
    assert.equal(countRoots(shift(f, add(hi, Q(1, 7)))), 1);
    assert.equal(countRoots(shift(f, sub(lo, Q(1, 7)))), 1);
  }
});

test('구간의 실근: [0, 2]의 x³ − 3x 와 수평선 — 교점 수는 극값과 끝점 높이에서만 바뀐다', () => {
  const f = P(0, -3, 0, 1);
  const count = k => rootsClosed(shift(f, k), Q(0), Q(2));
  const table = [];
  for (let i = -30; i <= 30; i++) table.push([Q(i, 10), count(Q(i, 10))]);
  for (const [k, n] of table) {
    const expect = lt(k, Q(-2)) ? 0 : eq(k, Q(-2)) ? 1 : !lt(Q(0), k) ? 2 : !lt(Q(2), k) ? 1 : 0;
    assert.equal(n, expect, `k = ${show(k)}`);
  }
});

test('|f(x)| = k (k > 0) 의 실근 수 = f = k 의 실근 수 + f = −k 의 실근 수 (겹치지 않는다)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const { f } = cubicWith(), k = Q(rint(1, 40), rint(1, 4));
    const a = countRoots(shift(f, k)), b = countRoots(shift(f, neg(k)));
    const both = pmul(shift(f, k), shift(f, neg(k))); /* f² − k² */
    assert.equal(countRoots(both), a + b);
  }
});

test('극값의 곱: f(α)f(β) < 0 이면 3개, = 0 이면 2개, > 0 이면 1개', () => {
  let seen = new Set();
  for (let t = 0; t < TRIALS * 3; t++) {
    const { f, al, be } = cubicWith();
    const g = shift(f, Q(rint(-6, 6))); /* 상수항을 바꿔 세 경우가 모두 나오게 */
    const s = sgn(mul(pval(g, al), pval(g, be)));
    assert.equal(countRoots(g), s < 0 ? 3 : s === 0 ? 2 : 1);
    seen.add(s);
  }
  assert.equal(seen.size, 3);
});

test('정점 (0, 2)를 지나는 직선과 y = x³ − x: 접선 기울기 2를 경계로 1개 → 2개 → 3개', () => {
  const f = P(0, -1, 0, 1);
  for (let i = -40; i <= 60; i++) {
    const m = Q(i, 10), n = countRoots(psub(f, P(2, m)));
    assert.equal(n, lt(m, Q(2)) ? 1 : eq(m, Q(2)) ? 2 : 3, `m = ${show(m)}`);
  }
  /* 접점: 2 = −2t³ */
  const t = ratRoots(P(2, 0, 0, 2));
  assert.deepEqual(t.map(show), ['-1']);
});

test('차함수: 두 곡선의 교점 수 = h = f − g 의 실근 수, h > 0 이면 f 가 위', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = P(rq(), rq(), rq(), Q(rint(1, 3))), g = P(rq(), rq(), rq());
    const h = psub(f, g);
    const x = rq();
    assert.equal(sgn(sub(pval(f, x), pval(g, x))) > 0, sgn(pval(h, x)) > 0);
    /* 최고차항이 같으면 차가 이차 이하: 교점은 2개 이하 */
    const g3 = P(rq(), rq(), rq(), f[3]);
    assert.ok(countRoots(psub(f, g3)) <= 2);
  }
});

test('늘 성립하는 부등식: 최고차항 양수인 사차 h 의 최솟값은 극솟값 가운데 작은 쪽 (촘촘한 값과 비교)', () => {
  for (let t = 0; t < TRIALS; t++) {
    let rs = new Set(); while (rs.size < 3) rs.add(rint(-4, 4)); rs = [...rs].sort((u, v) => u - v);
    const h = padd(anti(pscale(rs.reduce((acc, r) => pmul(acc, lin(Q(r))), P(1)), Q(rint(1, 3)))), [rq()]);
    const m = [rs[0], rs[2]].map(r => pval(h, Q(r))).reduce((u, v) => (lt(v, u) ? v : u));
    for (let i = -64; i <= 64; i++) assert.ok(!lt(pval(h, Q(i, 8)), m));
  }
});

test('구간 부등식: x ≥ 0 에서 h 의 최솟값은 끝점 값과 구간 안 극솟값 가운데 작은 쪽', () => {
  for (let t = 0; t < TRIALS; t++) {
    let p = rint(-4, 5), q = rint(-4, 5); while (q === p) q = rint(-4, 5);
    const h = padd(anti(pscale(pmul(lin(Q(p)), lin(Q(q))), Q(3))), [Q(rint(-10, 10))]);
    const cands = [Q(0), ...[p, q].filter(r => r > 0).map(r => Q(r))].map(x => pval(h, x));
    const m = cands.reduce((u, v) => (lt(v, u) ? v : u));
    for (let i = 0; i <= 80; i++) assert.ok(!lt(pval(h, Q(i, 8)), m));
  }
});

/* ================== 연습 답 ================== */

const chapter = await loadChapter('calc-roots');


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: x³ + px + q 의 실근 개수는 판별식 −4p³ − 27q² 의 부호로 정해진다', () => {
  for (let p = -6; p <= 3; p++) for (let q = -8; q <= 8; q++) {
    const D = -4 * p ** 3 - 27 * q * q, n = EX.countRoots(EX.P(q, p, 0, 1));
    assert.equal(n, D > 0 ? 3 : D === 0 ? (p === 0 && q === 0 ? 1 : 2) : 1, `p=${p}, q=${q}`);
  }
});
const beyondChecks = {
  'roots-beyond-vieta': () => {
    const f = EX.P(2, -1, -3, 1);
    assert.equal(EX.countRoots(f), 3);
    /* 실근을 수치로 찾아 제곱의 합을 확인 */
    const g = x => x ** 3 - 3 * x * x - x + 2, roots = [];
    for (let x = -5; x < 5; x += 0.01) if (g(x) * g(x + 0.01) < 0) { let a = x, b = x + 0.01; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } roots.push(a); }
    assert.equal(roots.length, 3);
    const s2 = roots.reduce((s, r) => s + r * r, 0);
    const exact = EX.sub(EX.mul(EX.neg(f[2]), EX.neg(f[2])), EX.mul(EX.Q(2), f[1]));
    assert.ok(Math.abs(s2 - Number(exact.n)) < 1e-9);
    return EX.show(exact);
  },
  'roots-beyond-disc': () => {
    let n = 0;
    for (let k = -20; k <= 20; k++) if (EX.countRoots(EX.P(k, -3, 0, 1)) === 3) { n++; assert.ok(108 - 27 * k * k > 0); }
    return String(n);
  }
};

testPractice(chapter, {
  ...beyondChecks,
  'horizontal-line': () => {
    let n = 0;
    for (let k = -100; k <= 100; k++) if (countRoots(P(-k, -12, -3, 2)) === 3) n++;
    return `${n}`;
  },
  'interval-count': () => {
    let n = 0;
    for (let k = -20; k <= 20; k++) if (rootsClosed(P(-k, -3, 0, 1), Q(0), Q(2)) === 2) n++;
    return `${n}`;
  },
  'abs-count': () => {
    const f = P(0, -3, 0, 1), found = [];
    for (let i = 0; i <= 80; i++) {
      const k = Q(i, 10);
      const n = i === 0 ? countRoots(f) : countRoots(pmul(shift(f, k), shift(f, neg(k))));
      if (n === 4) found.push(show(k));
    }
    assert.equal(found.length, 1); return found[0];
  },
  'extrema-product': () => {
    const found = [];
    for (let i = 1; i <= 200; i++) {
      const a = Q(i, 20);
      if (countRoots(P(2, mul(Q(-3), a), 0, 1)) === 2) found.push(show(a));
    }
    assert.equal(found.length, 1); return found[0];
  },
  'rotating-line': () => {
    for (let m = -10; m <= 10; m++) if (countRoots(psub(P(0, -1, 0, 1), P(2, m))) === 3) return `${m}`;
    return 'none';
  },
  'difference-function': () => {
    let n = 0;
    for (let k = -100; k <= 100; k++) {
      const h = psub(P(0, 2, -1, 1), P(k, 11, 2));
      if (countRoots(h) === 3) n++;
    }
    return `${n}`;
  },
  'always-nonneg': () => {
    /* a 를 1/100 간격으로 올리며 처음으로 실근이 모두 닿기만(또는 없음) 하는 값 */
    const ok = a => { const h = P(a, -4, 0, 0, 1); const rs = ratRoots(h); return countRoots(h) === 0 || (countRoots(h) === rs.length && rs.every(r => eq(pval(pder(h), r), Q(0)))); };
    assert.ok(ok(Q(3)) && !ok(sub(Q(3), Q(1, 100))) && ok(Q(5)));
    return '3';
  },
  'interval-inequality': () => {
    const ok = k => { const h = P(k, 0, -3, 1); return [Q(0), ...ratRoots(pder(h)).filter(r => !lt(r, Q(0)))].every(x => pval(h, x).n >= 0n); };
    assert.ok(ok(Q(4)) && !ok(sub(Q(4), Q(1, 100))) && ok(Q(9)));
    /* 직접 확인: k = 4 이면 x ≥ 0 에서 h = (x − 2)²(x + 1) ≥ 0 */
    assert.ok(eq(pval(P(4, 0, -3, 1), Q(2)), Q(0)));
    return '4';
  }
});
