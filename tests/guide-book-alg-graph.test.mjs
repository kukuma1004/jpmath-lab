/* 수학 풀이 지침서(책판) 대수 3단원 「지수함수와 로그함수의 그래프」의 성질과 연습 답을 다시 계산한다.
   좌표가 유리수로 떨어지는 곳은 소수 지수 표로 정확히, 교점 개수와 넓이는 촘촘한 수치 계산으로 따로 확인한다.
   실행: node --test tests/guide-book-alg-graph.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, mul, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { R, rpow, rmul, rtoQ, rlog, rroot, req } from './guide-book/radical.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261303);
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e * Math.max(1, Math.abs(b));
/* [lo, hi]를 n칸으로 나눠 g의 부호가 바뀌거나 0이 되는 곳을 이분법으로 다듬어 돌려준다 */
function roots(g, lo, hi, n = 200000) {
  const out = [];
  let x0 = lo, g0 = g(lo);
  for (let i = 1; i <= n; i++) {
    const x1 = lo + ((hi - lo) * i) / n, g1 = g(x1);
    if (g0 === 0) out.push(x0);
    else if (g0 * g1 < 0) {
      let a = x0, b = x1;
      for (let k = 0; k < 80; k++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? (b = m) : (a = m); }
      out.push((a + b) / 2);
    }
    x0 = x1; g0 = g1;
  }
  return out;
}
/* 넓이: 세로 폭(위 − 아래가 양수인 부분)을 가운데점 공식으로 더한다 */
function area(top, bottom, a, b, n = 400000) {
  let s = 0;
  for (let i = 0; i < n; i++) { const x = a + ((b - a) * (i + 0.5)) / n; s += Math.max(0, top(x) - bottom(x)); }
  return (s * (b - a)) / n;
}

/* ================== 성질 ================== */

test('지수함수: (0, 1)을 지나고, a > 1 이면 증가·0 < a < 1 이면 감소, (1/a)ˣ = a⁻ˣ', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 30) / rint(1, 30);
    if (a === 1) continue;
    assert.equal(a ** 0, 1);
    const x = rint(-40, 40) / 7, y = x + rint(1, 30) / 9;
    assert.equal(a ** y > a ** x, a > 1);
    assert.ok(close((1 / a) ** x, a ** -x));
  }
});

test('역함수: (p, q) 가 y = aˣ 위이면 (q, p) 가 y = logₐx 위 (정확히)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = [2, 3, 5, 6][rint(0, 3)], p = Q(rint(-12, 12), rint(1, 4));
    const q = rpow(R(a), p);           /* q = a^p */
    assert.ok(eq(rlog(q, R(a)), p));   /* log_a q = p */
  }
});

test('평행이동: y = a^(x−m) + n 은 (m, n + 1)을 지나고 x → −∞ 에서 n 에 다가간다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 9), m = rint(-5, 5), n = rint(-5, 5), f = x => a ** (x - m) + n;
    assert.ok(close(f(m), n + 1));
    assert.ok(Math.abs(f(m - 60) - n) < 1e-12);
  }
});

test('밑이 클수록: a > b > 1 이면 x > 0 에서 aˣ > bˣ, x < 0 에서 aˣ < bˣ', () => {
  for (let t = 0; t < TRIALS; t++) {
    const b = 1 + rint(1, 40) / 10, a = b + rint(1, 40) / 10, x = rint(1, 50) / 9;
    assert.ok(a ** x > b ** x && a ** -x < b ** -x);
  }
});

test('x 등차 → y 등비: 가운데 y 는 양 끝의 기하평균 (정확히)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = [2, 3, 5, 7][rint(0, 3)], p = Q(rint(-9, 9), rint(1, 3)), d = Q(rint(1, 9), rint(1, 3));
    const y1 = rpow(R(a), p), y2 = rpow(R(a), add(p, d)), y3 = rpow(R(a), add(p, mul(Q(2), d)));
    assert.ok(req(rmul(y2, y2), rmul(y1, y3)));
  }
});

test('평행이동한 두 곡선 사이 띠의 넓이 = 폭 × 높이 (수치 적분)', () => {
  for (let t = 0; t < 12; t++) {
    const a = rint(2, 5), p = rint(1, 4), c = rint(1, 4), d = c + rint(1, 6);
    const lo = Math.log(c) / Math.log(a), hi = Math.log(d) / Math.log(a) + p;
    const s = area(x => Math.min(d, a ** x), x => Math.max(c, a ** (x - p)), lo, hi);
    assert.ok(Math.abs(s - p * (d - c)) < 1e-4, `a=${a}, p=${p}: ${s}`);
  }
});

test('|aˣ − k| = t 의 실근: 0 < t < k 이면 2개, t ≥ k 이면 1개', () => {
  for (let t = 0; t < 30; t++) {
    const a = rint(2, 5), k = rint(1, 9), h = rint(1, 40) / 4;
    /* aˣ 가 10⁻⁶ 이 되는 곳부터 본다. 더 왼쪽은 k − aˣ 가 소수점 계산에서 k 와 같아져 가짜 근이 생긴다 */
    const n = roots(x => Math.abs(a ** x - k) - h, Math.log(1e-6) / Math.log(a), 10).length;
    assert.equal(n, h < k ? 2 : 1, `a=${a}, k=${k}, t=${h}`);
  }
});

test('a > 1 이면 aˣ 와 logₐx 의 교점은 모두 y = x 위에 있다', () => {
  for (const a of [1.05, 1.1, 1.2, 1.3, 1.4, 1.44]) {
    const xs = roots(x => a ** x - Math.log(x) / Math.log(a), 1e-6, 200);
    for (const x of xs) assert.ok(Math.abs(a ** x - x) < 1e-6, `a=${a}, x=${x}`);
  }
});

test('지름길: a > 1 에서 aˣ = x 의 실근은 e^(1/e) 보다 작으면 2개, 크면 0개', () => {
  const c = Math.exp(1 / Math.E);
  for (const a of [1.1, 1.3, 1.4, c - 0.01, c + 0.01, 1.5, 2]) {
    const n = roots(x => a ** x - x, -5, 100).length;
    assert.equal(n, a < c ? 2 : 0, `a=${a}`);
  }
});

test('지름길: 현의 중점은 지수 곡선보다 위 (산술평균 ≥ 기하평균)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 30) / rint(1, 30), p = rint(-30, 30) / 7, q = rint(-30, 30) / 7;
    assert.ok((a ** p + a ** q) / 2 >= a ** ((p + q) / 2) * (1 - 1e-12));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-graph');
testPractice(chapter, {
  'graph-exp-basic': () => {
    const f = x => rpow(R(Q(1, 3)), x);
    let M = null, m = null;
    for (let i = -20; i <= 10; i++) { /* 구간을 0.1 간격으로 훑어 최대·최소가 양 끝인지 본다 */
      const v = 3 ** -(i / 10);
      if (M === null || v > M.v) M = { v, x: i / 10 };
      if (m === null || v < m.v) m = { v, x: i / 10 };
    }
    assert.ok(M.x === -2 && m.x === 1);
    return show(rtoQ(rmul(f(-2), f(1))));
  },
  'graph-inverse': () => {
    const A = [3, 2 ** 3], B = [A[1], A[0]];
    assert.ok(close(Math.log2(B[0]), B[1]));
    const d2 = (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2; /* 50 = 5² × 2 */
    const k = Math.round(Math.sqrt(d2 / 2));
    assert.equal(k * k * 2, d2);
    return String.raw`${k}\sqrt{2}`;
  },
  'graph-transform': () => {
    /* 점근선 x = −a = −3, 점 (1, 5): log₂(1 + a) + b = 5 */
    const a = 3, b = 5 - Number(rlog(R(1 + a), R(2)).n);
    assert.ok(close(Math.log2(1 + a) + Number(b), 5));
    return String(a + Number(b));
  },
  'graph-minmax': () => {
    let best = -Infinity;
    for (let i = -4000; i <= 8000; i++) { const x = i / 1000; best = Math.max(best, Math.log(x * x - 4 * x + 12) / Math.log(0.5)); }
    assert.ok(close(best, -3));
    return show(rlog(R(8), R(Q(1, 2))));
  },
  'graph-base-order': () => {
    const xs = roots(t => 4 ** t - 2 ** t - 12, 0.001, 10);
    assert.equal(xs.length, 1);
    return String(Math.round(xs[0]));
  },
  'graph-arith-geo': () => {
    const xa = Math.log(2) / Math.log(3), xc = Math.log(18) / Math.log(3);
    const yb = 3 ** ((xa + xc) / 2);
    assert.ok(close(yb, 6));
    return String(Math.round(yb));
  },
  'graph-shift-area': () => {
    const s = area(x => Math.min(6, 2 ** x), x => Math.max(2, 2 ** (x - 3)), 1, Math.log2(6) + 3);
    assert.ok(Math.abs(s - 12) < 1e-4);
    return String(Math.round(s));
  },
  'graph-abs-count': () => {
    let c = 0;
    for (let t = 1; t <= 20; t++) if (roots(x => Math.abs(2 ** x - 4) - t, Math.log2(1e-6), 10).length === 2) c++;
    return String(c);
  },
  'graph-sixteen': () => {
    const a = R(Q(1, 16));
    /* (1/2, 1/4), (1/4, 1/2) 이 두 곡선 위에 있는지 정확히 */
    for (const [x, y] of [[Q(1, 2), Q(1, 4)], [Q(1, 4), Q(1, 2)]]) {
      assert.ok(eq(rtoQ(rpow(a, x)), y));
      assert.ok(eq(rlog(R(x), a), y));
    }
    /* 교점은 모두 세 개이고, y = x 밖의 것은 이 둘뿐 */
    const xs = roots(x => 16 ** -x - Math.log(x) / Math.log(1 / 16), 1e-6, 2);
    assert.equal(xs.length, 3);
    const off = xs.filter(x => Math.abs(16 ** -x - x) > 1e-6);
    assert.ok(close(off.reduce((s, x) => s + x, 0), 0.75, 1e-7));
    return show(add(Q(1, 2), Q(1, 4)));
  },
  'graph-beyond-tangent': () => {
    /* 교과서 길: y = x 와의 교점을 대입으로 확인하고, 수치로 다른 교점이 없음을 본다 */
    const a = rroot(R(2), 2);
    for (const x of [2, 4]) assert.ok(eq(rtoQ(rpow(a, x)), Q(x)));
    const xs = roots(x => Math.SQRT2 ** x - Math.log(x) / Math.log(Math.SQRT2), 1e-6, 100);
    assert.equal(xs.length, 2);
    return String(Math.round(xs[0] + xs[1]));
  },
  'graph-beyond-convex': () => {
    const M = [Q(1), mul(add(Q(1), Q(4)), Q(1, 2))], P = rtoQ(rpow(R(2), 1));
    return show(add(M[1], mul(Q(-1), P)));
  }
});
