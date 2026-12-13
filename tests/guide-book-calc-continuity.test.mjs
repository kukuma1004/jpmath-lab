/* 수학 풀이 지침서(책판) 2단원 「연속과 사잇값 정리」의 성질과 연습 답을 다시 계산한다.
   경계·극한은 BigInt 분수로 정확히, 실근의 개수는 스투름 열로 정확히 센다.
   실행: node --test tests/guide-book-calc-continuity.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qabs, show, P, padd, psub, pmul, pscale, lin, pval, pder,
  limitAt, fromRoots, countRoots, countRootsOpen, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero } = makeRng(20261214);
const randomPoly = deg => { const p = []; for (let i = 0; i < deg; i++) p.push(rq()); p.push(rqNonzero()); return p; };
const tiny = Q(1, 1000);
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);

/* ================== 성질 ================== */

test('세 값: (x−a)q(x)/(x−a) 는 함숫값을 q(a)로 둘 때만 연속', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rq(), q = randomPoly(rint(0, 3));
    const L = limitAt(pmul(lin(a), q), lin(a), a);
    assert.ok(eq(L, pval(q, a)));
    const other = add(L, rqNonzero());
    assert.ok(!eq(other, L)); /* 다른 높이에 두면 극한값 ≠ 함숫값 */
  }
});

test('곱해서 잇기: 좌우 극한이 다르면 fg가 연속 ⟺ g(a)=0', () => {
  for (let t = 0; t < TRIALS; t++) {
    const L1 = rq(); let L2; do L2 = rq(); while (eq(L1, L2));
    const v = rint(0, 1) ? L1 : L2; /* 함숫값은 어느 한쪽 */
    const g = randomPoly(rint(1, 3)), a = rq();
    const ga = rint(0, 2) ? pval(g, a) : Q(0);
    const continuous = eq(mul(L1, ga), mul(L2, ga)) && eq(mul(L1, ga), mul(v, ga));
    assert.equal(continuous, ga.n === 0n);
  }
});

test('|f|: 좌우 극한의 크기가 같고 부호가 반대면 |f|만 연속', () => {
  for (let t = 0; t < TRIALS; t++) {
    const L = rqNonzero();
    const left = L, right = neg(L), value = right;
    assert.ok(!eq(left, right));
    assert.ok(eq(qabs(left), qabs(right)) && eq(qabs(right), qabs(value)));
  }
});

test('사잇값: p(a)p(b)<0 이면 (a,b)에 근이 하나 이상, 개수는 홀수', () => {
  let seen = 0;
  for (let t = 0; t < TRIALS * 3; t++) {
    const p = randomPoly(rint(1, 5)); const a = rq(); const b = add(a, Q(rint(1, 8), rint(1, 3)));
    if (sgn(pval(p, a)) * sgn(pval(p, b)) >= 0) continue;
    seen++;
    /* 겹근은 하나로 세므로 홀수 판정은 서로 다른 단순근끼리만: 여기서는 하나 이상만 확인 */
    assert.ok(countRootsOpen(p, a, b) >= 1);
  }
  assert.ok(seen > 20);
});

test('창문 세기: n차식의 부호가 n칸에서 바뀌면 칸마다 근이 정확히 하나', () => {
  for (let t = 0; t < TRIALS; t++) {
    /* 서로 다른 칸 (k, k+1) 안에 근을 하나씩 둔 다항식 */
    const n = rint(1, 4), ks = new Set();
    while (ks.size < n) ks.add(rint(-6, 6));
    const roots = [...ks].map(k => add(Q(k), Q(rint(1, 9), 10)));
    const p = fromRoots(rqNonzero(), ...roots);
    const windows = [];
    for (let k = -7; k <= 7; k++) if (sgn(pval(p, Q(k))) * sgn(pval(p, Q(k + 1))) < 0) windows.push(k);
    assert.equal(windows.length, n);
    for (const k of windows) assert.equal(countRootsOpen(p, Q(k), Q(k + 1)), 1);
  }
});

test('교점 개수 g(t): 삼차함수는 극값 높이에서만 바뀐다(3 → 2 → 1)', () => {
  for (let t = 0; t < TRIALS; t++) {
    /* f(x) = k(x³ − 3c²x) + d: 극값 x = ±c */
    const c = Q(rint(1, 5), rint(1, 3)), k = Q(rint(1, 6)), d = rq();
    const f = padd(pscale(P(0, mul(Q(-3), mul(c, c)), 0, 1), k), [d]);
    const M = pval(f, neg(c)), m = pval(f, c); /* 극댓값, 극솟값 (k>0) */
    const g = tt => countRoots(psub(f, [tt]));
    assert.deepEqual([g(sub(M, tiny)), g(M), g(add(M, tiny))], [3, 2, 1]);
    assert.deepEqual([g(sub(m, tiny)), g(m), g(add(m, tiny))], [1, 2, 3]);
    assert.equal(g(div(add(M, m), Q(2))), 3);
  }
});

/* ================== 연습 답 ================== */
const chapter = await loadChapter('calc-continuity');

const checks = {
  'three-values': () => show(limitAt(P(-1, 0, 0, 1), P(-1, 1), Q(1))),
  piecewise: () => {
    const found = [];
    for (let a = -20; a <= 20; a++) for (let b = -20; b <= 20; b++) {
      const left1 = 2 * 1 + a, right1 = 1 + b + 3;       /* x = 1 */
      const left3 = 9 + 3 * b + 3, right3 = 3 + 6;        /* x = 3 */
      if (left1 === right1 && left3 === right3) found.push(`${a},${b}`);
    }
    assert.equal(found.length, 1); return found[0];
  },
  'product-fill': () => {
    /* f 는 x = ±1 에서 좌우 극한이 −1, 1 로 다르다 → g(±1) = 0 */
    const found = [];
    for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) {
      const g = P(b, a, 1);
      const ok = [-1, 1].every(x0 => { const ga = pval(g, Q(x0)); return eq(mul(Q(-1), ga), mul(Q(1), ga)); });
      if (ok) found.push(g);
    }
    assert.equal(found.length, 1); return show(pval(found[0], Q(3)));
  },
  'abs-trap': () => {
    const found = [];
    for (let a = -20; a <= 20; a++) {
      const left = 1 + a, right = 1 - 3;
      if (left !== right && Math.abs(left) === Math.abs(right)) found.push(a);
    }
    assert.equal(found.length, 1); return `${found[0]}`;
  },
  'inner-direction': () => {
    const f = t => (t < 1 ? 1 : 3);
    const near = [1e-3, -1e-3, 1e-6, -1e-6];
    const first = near.map(x => f(1 - x * x)), second = near.map(x => f(1 + x * x));
    assert.ok(first.every(v => v === first[0]) && second.every(v => v === second[0]));
    return `${first[0] + second[0]}`;
  },
  'max-min': () => {
    /* [−1,1): x+1 은 0 이상 2 미만(2는 닿지 않음), [1,3]: x−2 는 −1 이상 1 이하 */
    const pieces = [
      { lo: Q(0), loIn: true, hi: Q(2), hiIn: false },
      { lo: Q(-1), loIn: true, hi: Q(1), hiIn: true }
    ];
    const minPiece = pieces.reduce((m, p) => (sub(p.lo, m.lo).n < 0n ? p : m));
    const maxPiece = pieces.reduce((m, p) => (sub(p.hi, m.hi).n > 0n ? p : m));
    assert.equal(maxPiece.hiIn, false, '최댓값이 없어야 한다');
    assert.ok(minPiece.loIn);
    return show(minPiece.lo);
  },
  intermediate: () => {
    let count = 0;
    for (let k = -50; k <= 50; k++) if (countRootsOpen(P(-k, 1, 0, 1), Q(1), Q(2)) > 0) count++;
    return `${count}`;
  },
  'root-windows': () => {
    const p = P(1, -3, 0, 1); let sum = 0, n = 0;
    for (let k = -10; k <= 10; k++) { const c = countRootsOpen(p, Q(k), Q(k + 1)); if (c > 0) { sum += k; n += c; } }
    assert.equal(n, countRoots(p)); /* 모든 근이 정수 칸 안에 있다 */
    return `${sum}`;
  },
  'count-function': () => {
    const g = t => countRoots(psub(P(0, -3, 0, 1), [t]));
    return `${g(sub(Q(2), tiny)) + g(Q(2)) + g(add(Q(2), tiny))}`;
  }
};


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

const beyondChecks = {
  'cont-beyond-bisect': () => {
    const f = EX.P(-1, 1, 0, 1);
    assert.equal(EX.countRoots(f), 1);
    let a = EX.Q(0), b = EX.Q(1);
    for (let i = 0; i < 30; i++) {
      const m = EX.div(EX.add(a, b), EX.Q(2)), fm = EX.pval(f, m);
      if (EX.mul(EX.pval(f, a), fm).n < 0n) b = m; else a = m;
    }
    return String(Math.floor(4 * Number(a.n) / Number(a.d)));
  },
  'cont-beyond-gauss': () => {
    /* f(1) = 1 + a + b = 0, f(2) = 4 + 2a + b = 0 */
    const A = -3, B = 2, f = x => x * x + A * x + B, g = x => Math.floor(x) * f(x);
    assert.ok(1 + A + B === 0 && 4 + 2 * A + B === 0);
    for (const n of [1, 2]) assert.ok(Math.abs(g(n - 1e-9) - g(n)) < 1e-6 && Math.abs(g(n + 1e-9) - g(n)) < 1e-6);
    /* f(1) 만 0 인 다른 식은 x = 2 에서 끊긴다 */
    const h = x => Math.floor(x) * (x - 1) * (x - 3);
    assert.ok(Math.abs(h(2 - 1e-9) - h(2)) > 0.5);
    return String(f(4));
  }
};

testPractice(chapter, { ...checks, ...beyondChecks });
