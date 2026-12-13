/* 수학 풀이 지침서(책판) 「그래프의 비율과 넓이」 단원의 수식을 지킨다.

   성질 카드에 적은 공식과 '직접 해 보기'의 답을 기억으로 믿지 않는다.
   유리수 계수 다항식을 정확히(BigInt 분수로) 계산해서
   임의의 계수·근으로 여러 번 확인한다. 무리수(√2, √3)가 나오는 성질은
   제곱한 값으로 바꿔 정확히 따지거나, 남는 곳만 실수 오차로 본다.

   실행: node --test tests/guide-book-calc-area-ratio.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Q, add, sub, mul, div, eq, neg, qpow, qabs, show, fact,
  P, padd, pscale, psub, pmul, ppow, lin, pval, pder, pint, peq, makeRng, TRIALS
} from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint, rq, rqNonzero, pair } = makeRng();

/* ================== 성질 ================== */

test('1/6 공식: 이차 차함수의 두 근 사이 정적분은 -a d³/6', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(); const [al, be] = pair(); const d = sub(be, al);
    const f = pscale(pmul(lin(al), lin(be)), a);
    assert.ok(eq(pint(f, al, be), neg(div(mul(a, qpow(d, 3)), Q(6)))));
  }
});

test('5:1:5: 두 근 바깥 같은 폭의 정적분은 5:(-1):5', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(); const [al, be] = pair(); const d = sub(be, al);
    const f = pscale(pmul(lin(al), lin(be)), a);
    const left = pint(f, sub(al, d), al), mid = pint(f, al, be), right = pint(f, be, add(be, d));
    const unit = div(mul(a, qpow(d, 3)), Q(6));
    assert.ok(eq(left, mul(unit, Q(5))) && eq(right, mul(unit, Q(5))) && eq(mid, neg(unit)));
  }
});

test('포물선의 두 접선: 교점은 가운데, 사이 넓이 |a|d³/12, 활꼴은 삼각형의 2/3', () => {
  for (let t = 0; t < TRIALS; t++) {
    const p = P(rq(), rq(), rqNonzero()); const a = p[2];
    const [al, be] = pair(); const d = sub(be, al);
    const tan = x0 => padd(P(pval(p, x0)), pscale(lin(x0), pval(pder(p), x0)));
    const tA = tan(al), tB = tan(be);
    /* 두 접선의 교점 x */
    const slopeDiff = sub(tA[1] || Q(0), tB[1] || Q(0));
    const xm = div(sub(tB[0], tA[0]), slopeDiff);
    assert.ok(eq(xm, div(add(al, be), Q(2))), '교점은 두 접점의 가운데');
    const between = add(pint(psub(p, tA), al, xm), pint(psub(p, tB), xm, be));
    assert.ok(eq(qabs(between), div(mul(qabs(a), qpow(d, 3)), Q(12))));
    /* 현(두 접점을 잇는 직선)과 포물선 사이 = 활꼴 */
    const chord = padd(P(pval(p, al)), pscale(lin(al), div(sub(pval(p, be), pval(p, al)), d)));
    const segment = qabs(pint(psub(chord, p), al, be));
    const triangle = add(segment, qabs(between));
    assert.ok(eq(div(segment, triangle), Q(2, 3)));
    assert.ok(eq(triangle, div(mul(qabs(a), qpow(d, 3)), Q(4))));
  }
});

test('1/12 공식: a(x-α)²(x-β)의 α~β 정적분은 -a d⁴/12', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(); const [al, be] = pair(); const d = sub(be, al);
    const f = pscale(pmul(ppow(lin(al), 2), lin(be)), a);
    assert.ok(eq(pint(f, al, be), neg(div(mul(a, qpow(d, 4)), Q(12)))));
  }
});

test('1/30 공식: a(x-α)²(x-β)²의 α~β 정적분은 a d⁵/30', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(); const [al, be] = pair(); const d = sub(be, al);
    const f = pscale(pmul(ppow(lin(al), 2), ppow(lin(be), 2)), a);
    assert.ok(eq(pint(f, al, be), div(mul(a, qpow(d, 5)), Q(30))));
  }
});

test('넓이 배율: |(x-α)^m(x-β)^n| 넓이는 d^(m+n+1)·m!n!/(m+n+1)!', () => {
  const table = {};
  for (let m = 1; m <= 3; m++) for (let n = m; n <= 3; n++) {
    for (let t = 0; t < 10; t++) {
      const [al, be] = pair(); const d = sub(be, al);
      const f = pmul(ppow(lin(al), m), ppow(lin(be), n));
      const c = Q(fact(m) * fact(n), fact(m + n + 1));
      assert.ok(eq(qabs(pint(f, al, be)), mul(c, qpow(d, m + n + 1))));
      table[`${m},${n}`] = show(c);
    }
  }
  assert.deepEqual(table, { '1,1': '1/6', '1,2': '1/12', '1,3': '1/20', '2,2': '1/30', '2,3': '1/60', '3,3': '1/140' });
});

/* 삼차함수 f(x)=ax³+bx²+cx+e, 대칭점 m=-b/(3a) */
const randomCubic = () => P(rq(), rq(), rq(), rqNonzero());
const centerOf = f => div(neg(f[2]), mul(Q(3), f[3]));

test('삼차 대칭 중심: f(m+t)+f(m-t)=2f(m), 기울기가 같은 두 접점의 합은 2m', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomCubic(); const m = centerOf(f); const s = rq();
    assert.ok(eq(add(pval(f, add(m, s)), pval(f, sub(m, s))), mul(Q(2), pval(f, m))));
    /* f'(x)=c 의 두 근 합: f' = 3a x² + 2b x + c → 합 = -2b/(3a) = 2m */
    const d1 = pder(f);
    assert.ok(eq(div(neg(d1[1]), d1[2]), mul(Q(2), m)));
  }
});

test('삼차 1:2: x=α 접선이 다시 만나는 점은 β=3m-2α', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomCubic(); const m = centerOf(f); const al = rq();
    const tan = padd(P(pval(f, al)), pscale(lin(al), pval(pder(f), al)));
    const be = sub(mul(Q(3), m), mul(Q(2), al));
    assert.ok(peq(psub(f, tan), pscale(pmul(ppow(lin(al), 2), lin(be)), f[3])));
  }
});

/* 극대·극소가 m±k 인 삼차: f(x)=a(x-m)³-3ak²(x-m)+h */
function cubicWithCritical(a, m, k, h) {
  const u = lin(m);
  return padd(padd(pscale(ppow(u, 3), a), pscale(u, mul(Q(-3), mul(a, mul(k, k))))), P(h));
}

test('삼차 등간격: f(x)=f(m-k)의 다른 근은 m+2k, f(x)=f(m+k)의 다른 근은 m-2k', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(), m = rq(), k = Q(rint(1, 7), rint(1, 4)), h = rq();
    const f = cubicWithCritical(a, m, k, h);
    assert.ok(eq(pval(pder(f), sub(m, k)), Q(0)) && eq(pval(pder(f), add(m, k)), Q(0)));
    const p = sub(m, k), q = add(m, k);
    assert.ok(peq(psub(f, P(pval(f, p))), pscale(pmul(ppow(lin(p), 2), lin(add(m, mul(Q(2), k)))), a)));
    assert.ok(peq(psub(f, P(pval(f, q))), pscale(pmul(ppow(lin(q), 2), lin(sub(m, mul(Q(2), k)))), a)));
  }
});

test('삼차 1:√3: f(x)=f(m)의 근은 m, m±√3k (제곱해서 정확히)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(), m = rq(), k = Q(rint(1, 7), rint(1, 4)), h = rq();
    const f = cubicWithCritical(a, m, k, h);
    /* f(x)-f(m) = a(x-m)((x-m)²-3k²) */
    const expect = pscale(pmul(lin(m), psub(ppow(lin(m), 2), P(mul(Q(3), mul(k, k))))), a);
    assert.ok(peq(psub(f, P(pval(f, m))), expect));
  }
});

test('삼차 극값의 차: |f(m-k)-f(m+k)| = |a|(2k)³/2', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(), m = rq(), k = Q(rint(1, 7), rint(1, 4)), h = rq();
    const f = cubicWithCritical(a, m, k, h);
    const gap = qabs(sub(pval(f, sub(m, k)), pval(f, add(m, k))));
    assert.ok(eq(gap, div(mul(qabs(a), qpow(mul(Q(2), k), 3)), Q(2))));
  }
});

test('삼차 대칭점을 지나는 직선: 양쪽 같은 폭의 정적분은 부호만 반대', () => {
  for (let t = 0; t < TRIALS; t++) {
    const f = randomCubic(); const m = centerOf(f); const s = rq(); const h = Q(rint(1, 9), rint(1, 3));
    const line = padd(P(pval(f, m)), pscale(lin(m), s));
    const g = psub(f, line);
    assert.ok(eq(pint(g, sub(m, h), m), neg(pint(g, m, add(m, h)))));
  }
});

test('사차 1:√2: a(x-α)²(x-β)²+c 에서 f(x)=f(m)의 근은 m, m±√2·k (k=d/2)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rqNonzero(); const [al, be] = pair(); const c = rq();
    const m = div(add(al, be), Q(2)), k = div(sub(be, al), Q(2));
    const f = padd(pscale(pmul(ppow(lin(al), 2), ppow(lin(be), 2)), a), P(c));
    assert.ok(eq(pval(pder(f), m), Q(0)), '가운데에서 극값');
    /* f(x)-f(m) = a(x-m)²((x-m)²-2k²) */
    const u = lin(m);
    const expect = pscale(pmul(ppow(u, 2), psub(ppow(u, 2), P(mul(Q(2), mul(k, k))))), a);
    assert.ok(peq(psub(f, P(pval(f, m))), expect));
  }
});

/* ================== 원고와 대조 ================== */
const chapter = await loadChapter('calc-area-ratio');

/* '직접 해 보기' 정답을 여기서 다시 계산한다. 키는 원고의 practice.check */
const checks = {
  'sixth-line': () => { /* y=x²-2x, y=x+4 */
    const g = psub(P(4, 1), P(0, -2, 1)); return show(qabs(pint(g, Q(-1), Q(4))));
  },
  'five-one-five-81': () => { /* 최고차 2, 세 구간 정적분 81 → 넓이, 간격 */
    for (let d = 1; d <= 9; d++) {
      const f = pscale(pmul(lin(Q(0)), lin(Q(d))), Q(2));
      const signed = pint(f, Q(-d), Q(2 * d));
      if (eq(signed, Q(81))) {
        const area = add(add(pint(f, Q(-d), Q(0)), qabs(pint(f, Q(0), Q(d)))), pint(f, Q(d), Q(2 * d)));
        return `${show(area)},${d}`;
      }
    }
    return 'none';
  },
  'two-tangents': () => { /* y=x², 접점 x=-1, 3 */
    const p = P(0, 0, 1);
    const tan = x0 => padd(P(pval(p, x0)), pscale(lin(x0), pval(pder(p), x0)));
    const s = add(pint(psub(p, tan(Q(-1))), Q(-1), Q(1)), pint(psub(p, tan(Q(3))), Q(1), Q(3)));
    return show(s);
  },
  'twelfth-cubic': () => { /* y=x³-3x, x=1 접선 */
    const f = P(0, -3, 0, 1); const t = padd(P(pval(f, Q(1))), pscale(lin(Q(1)), pval(pder(f), Q(1))));
    return show(qabs(pint(psub(f, t), Q(-2), Q(1))));
  },
  'thirtieth-quartic': () => show(pint(padd(P(0, 0, -2, 0, 1), P(1)), Q(-1), Q(1))),
  'scale-cubic': () => show(qabs(pint(pscale(pmul(lin(Q(0)), ppow(lin(Q(2)), 2)), Q(3)), Q(0), Q(2)))),
  'parallel-tangents': () => { /* y=x³-6x²+5x, 기울기 -4인 두 접점의 합 */
    const g = psub(pder(P(0, 5, -6, 1)), P(-4));
    const roots = [];
    for (let r = -10; r <= 10; r++) if (eq(pval(g, Q(r)), Q(0))) roots.push(r);
    assert.equal(roots.length, 2);
    return `${roots[0] + roots[1]}`;
  },
  'one-two': () => { /* f=x³-3x²+4x, x=-1 접선의 다른 교점 */
    const f = P(0, 4, -3, 1); const t = padd(P(pval(f, Q(-1))), pscale(lin(Q(-1)), pval(pder(f), Q(-1))));
    const g = psub(f, t); /* = (x+1)²(x-r) */
    for (let r = -10; r <= 10; r++) if (r !== -1 && eq(pval(g, Q(r)), Q(0))) return `${r}`;
    return 'none';
  },
  'equal-spacing': () => { /* 극대 x=1, 극소 x=3, f(x)=f(1)의 1 아닌 근 */
    const f = cubicWithCritical(Q(1), Q(2), Q(1), Q(0));
    for (let r = -10; r <= 10; r++) if (r !== 1 && eq(pval(f, Q(r)), pval(f, Q(1)))) return `${r}`;
    return 'none';
  },
  'root-three': () => { /* f=x³-12x+5: f(x)=5의 양의 근 α, 극소 x=β, α²+β² */
    const f = P(5, -12, 0, 1);
    const crit = 2; assert.ok(eq(pval(pder(f), Q(crit)), Q(0)));
    /* f(x)-5 = x(x²-12) → α²=12 */
    assert.ok(peq(psub(f, P(5)), pmul(lin(Q(0)), P(-12, 0, 1))));
    return `${12 + crit * crit}`;
  },
  'extreme-gap': () => { /* 최고차 1, 극값 x좌표 차 4 */
    const f = cubicWithCritical(Q(1), Q(0), Q(2), Q(0));
    return show(qabs(sub(pval(f, Q(-2)), pval(f, Q(2)))));
  },
  'bisect': () => { /* y=(x-1)³-4(x-1)+2 와 y=2 사이 넓이 합 */
    const u = lin(Q(1)); const g = padd(pscale(ppow(u, 3), Q(1)), pscale(u, Q(-4)));
    return show(add(qabs(pint(g, Q(-1), Q(1))), qabs(pint(g, Q(1), Q(3)))));
  },
  'root-two': () => { /* y=x⁴-8x², 원점 아닌 두 x절편 거리의 제곱: x²=8 → (2√8)²=32 */
    const f = P(0, 0, -8, 0, 1);
    assert.ok(peq(f, pmul(ppow(lin(Q(0)), 2), P(-8, 0, 1))));
    return `${4 * 8}`;
  }
};


/* ================== 교과서 밖 지름길 ================== */
import * as EX from './guide-book/exact.mjs';

test('지름길: 삼차 이하에서 심프슨 공식은 정확하다', () => {
  const { rq, rqNonzero } = EX.makeRng(20261219);
  for (let i = 0; i < 40; i++) {
    const f = [rq(), rq(), rq(), rq()], a = rq(), b = EX.add(a, EX.Q(1n + BigInt(i % 4))), m = EX.div(EX.add(a, b), EX.Q(2));
    const s = EX.mul(EX.div(EX.sub(b, a), EX.Q(6)), EX.add(EX.add(EX.pval(f, a), EX.mul(EX.Q(4), EX.pval(f, m))), EX.pval(f, b)));
    assert.ok(EX.eq(s, EX.pint(f, a, b)));
  }
  /* 사차는 맞지 않는다 */
  const x4 = EX.P(0, 0, 0, 0, 1);
  assert.ok(!EX.eq(EX.pint(x4, EX.Q(0), EX.Q(2)), EX.Q(20, 3)));
});
const beyondChecks = {
  'ratio-beyond-simpson': () => {
    const f = EX.P(1, 0, -1, 1);
    const s = EX.mul(EX.Q(2, 6), EX.add(EX.add(EX.pval(f, EX.Q(0)), EX.mul(EX.Q(4), EX.pval(f, EX.Q(1)))), EX.pval(f, EX.Q(2))));
    assert.ok(EX.eq(s, EX.pint(f, EX.Q(0), EX.Q(2))));
    return EX.show(s);
  },
  'ratio-beyond-inverse': () => {
    const f = x => x ** 3 + x;
    const g = y => { let a = 0, b = 3; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return a; };
    const n = 2000, h = 10 / n; let s = g(0) + g(10);
    for (let i = 1; i < n; i++) s += g(i * h) * (i % 2 ? 4 : 2);
    const numeric = (s * h) / 3, exact = EX.sub(EX.Q(20), EX.pint(EX.P(0, 1, 0, 1), EX.Q(0), EX.Q(2)));
    assert.ok(Math.abs(numeric - 14) < 1e-6);
    return EX.show(exact);
  }
};

testPractice(chapter, { ...checks, ...beyondChecks });
