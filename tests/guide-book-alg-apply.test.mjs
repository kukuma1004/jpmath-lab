/* 수학 풀이 지침서(책판) 대수 4단원 「지수·로그 방정식과 부등식」의 성질과 연습 답을 다시 계산한다.
   방정식은 치환하지 않고 원래 식에 대입하거나 촘촘한 수치 탐색으로, 부등식은 정수를 하나씩 넣어 센다.
   실행: node --test tests/guide-book-alg-apply.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, mul, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { R, rpow, rmul, rlog, req, rtoQ } from './guide-book/radical.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261304);
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e * Math.max(1, Math.abs(b));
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
const L = (b, x) => Math.log(x) / Math.log(b);

/* ================== 성질 ================== */

test('지수 치환: aˣ = t 의 두 양수 근이면 x 의 두 근의 합 = logₐ(t₁t₂)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 9), t1 = rint(1, 40) / rint(1, 9), t2 = rint(1, 40) / rint(1, 9);
    /* (aˣ − t₁)(aˣ − t₂) = 0 의 근을 원래 식에서 수치로 찾는다 */
    const xs = roots(x => (a ** x - t1) * (a ** x - t2), -40, 40);
    if (t1 === t2) continue;
    assert.equal(xs.length, 2);
    assert.ok(close(xs[0] + xs[1], L(a, t1 * t2), 1e-7));
  }
});

test('로그 치환: logₐx = t 의 두 근이면 x 의 두 근의 곱 = a^(t₁ + t₂) (정확히)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = [2, 3, 5][rint(0, 2)], t1 = Q(rint(-6, 6), rint(1, 3)), t2 = Q(rint(-6, 6), rint(1, 3));
    assert.ok(req(rmul(rpow(R(a), t1), rpow(R(a), t2)), rpow(R(a), add(t1, t2))));
  }
});

test('부등식: 0 < a < 1 이면 a^f > a^g ⇔ f < g (정수 대입)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(1, 9) / 10, f = rint(-20, 20) / 3, g = rint(-20, 20) / 3;
    if (f === g) continue;
    assert.equal(a ** f > a ** g, f < g);
  }
});

test('산술·기하평균: 2^(x+p) + 2^(q−x) ≥ 2·2^((p+q)/2), 등호는 x = (q − p)/2', () => {
  for (let t = 0; t < 30; t++) {
    const p = rint(-5, 5), q = rint(-5, 5), f = x => 2 ** (x + p) + 2 ** (q - x), m = 2 * 2 ** ((p + q) / 2);
    for (let i = -400; i <= 400; i++) assert.ok(f(i / 40) >= m * (1 - 1e-12));
    assert.ok(close(f((q - p) / 2), m));
  }
});

test('지름길: aˣ = mx + n 의 실근은 많아야 2개 (수치 탐색)', () => {
  for (let t = 0; t < 40; t++) {
    const a = rint(2, 5), m = rint(-6, 6) / 2, n = rint(-6, 6) / 2;
    assert.ok(roots(x => a ** x - m * x - n, -30, 8, 40000).length <= 2, `a=${a}, m=${m}, n=${n}`);
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-apply');
testPractice(chapter, {
  'apply-same-base': () => {
    const x = 3;
    assert.ok(req(rpow(R(Q(1, 9)), x), rpow(R(27), x - 5)));
    assert.equal(roots(x => L(3, (1 / 9) ** x) - L(3, 27 ** (x - 5)), -10, 10.3).length, 1);
    return String(x);
  },
  'apply-substitute': () => {
    const xs = roots(x => 4 ** x - 5 * 2 ** (x + 1) + 16, -10, 10.3);
    assert.equal(xs.length, 2);
    return String(Math.round(xs[0] + xs[1]));
  },
  'apply-log-eq': () => {
    const sol = [];
    for (let x = -50; x <= 50; x++) if (x - 1 > 0 && x + 1 > 0 && close(Math.log2(x - 1) + Math.log2(x + 1), 3)) sol.push(x);
    assert.deepEqual(sol, [3]);
    return String(sol[0]);
  },
  'apply-log-substitute': () => {
    const xs = roots(x => L(3, x) ** 2 - 4 * L(3, x) + 1, 1e-3, 200);
    assert.equal(xs.length, 2);
    return String(Math.round(xs[0] * xs[1]));
  },
  'apply-take-log': () => {
    /* x = 16, 1/2 를 원래 식에 정확히 넣어 확인하고, 수치로 다른 근이 없음을 본다 */
    for (const x of [Q(16), Q(1, 2)]) {
      const k = rlog(R(x), R(2));
      assert.ok(req(rpow(R(x), k), rmul(R(16), rpow(R(x), 3))));
    }
    const xs = roots(x => L(2, x) * L(2, x) - L(2, 16 * x ** 3), 1e-3, 100.3);
    assert.equal(xs.length, 2);
    return show(mul(Q(16), Q(1, 2)));
  },
  'apply-ineq-flip': () => {
    let c = 0;
    for (let x = -30; x <= 30; x++) if (0.5 ** (x * x) > 0.5 ** (2 * x + 3)) c++;
    return String(c);
  },
  'apply-log-ineq': () => {
    let c = 0;
    for (let x = -30; x <= 30; x++) if (x - 2 > 0 && 8 - x > 0 && L(0.5, x - 2) > L(0.5, 8 - x)) c++;
    return String(c);
  },
  'apply-amgm': () => {
    let m = Infinity;
    for (let i = -6000; i <= 6000; i++) { const x = i / 1000; m = Math.min(m, 2 ** (x + 1) + 2 ** (3 - x)); }
    assert.ok(close(m, 8));
    return String(Math.round(m));
  },
  'apply-half-life': () => {
    let n = 0, v = Q(1);
    while (v.n * 100n > v.d) { v = mul(v, Q(1, 2)); n++; }
    assert.equal(Math.ceil(2 / 0.3010), n);
    return String(n);
  },
  'apply-beyond-convex': () => {
    const xs = roots(x => 2 ** x - x - 1, -30.01, 8.003);
    assert.equal(xs.length, 2);
    return String(Math.round(xs[0] + xs[1]));
  },
  'apply-beyond-gauss': () => {
    let s = 0;
    for (let n = 1; n <= 100; n++) s += String(n).length - 1;
    let s2 = 0;
    for (let n = 1; n <= 100; n++) { let k = 0; while (10 ** (k + 1) <= n) k++; s2 += k; }
    assert.equal(s, s2);
    return String(s);
  }
});
