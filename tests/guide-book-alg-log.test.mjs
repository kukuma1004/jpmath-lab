/* 수학 풀이 지침서(책판) 대수 2단원 「로그와 상용로그」의 성질과 연습 답을 다시 계산한다.
   로그값이 유리수이면 소수 지수 표로 정확히, 무리수가 섞이면 소수점 계산(오차 1e-9)으로 따로 확인한다.
   실행: node --test tests/guide-book-alg-log.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, mul, div, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { R, rmul, rpow, rdiv, rroot, rlog } from './guide-book/radical.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261302);
const L = (b, x) => Math.log(x) / Math.log(b);
const close = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

/* ================== 성질 ================== */

test('로그의 성질: 곱은 합, 몫은 차, 거듭제곱은 곱 (소수점 계산)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 12), M = rint(1, 500) / rint(1, 50), N = rint(1, 500) / rint(1, 50), k = rint(-5, 5);
    assert.ok(close(L(a, M * N), L(a, M) + L(a, N)));
    assert.ok(close(L(a, M / N), L(a, M) - L(a, N)));
    assert.ok(close(L(a, M ** k), k * L(a, M)));
  }
});

test('밑 변환과 사슬: logₐb · log_bc = logₐc, logₐb · log_ba = 1', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 30), b = rint(2, 30), c = rint(2, 30);
    assert.ok(close(L(a, b) * L(b, c), L(a, c)));
    assert.ok(close(L(a, b) * L(b, a), 1));
  }
});

test('거듭제곱 밑: log_{aᵐ} bⁿ = (n/m) logₐb (정확히)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = [2, 3, 5, 6, 10][rint(0, 4)];
    const m = Q(rint(1, 6) * (rint(0, 1) ? 1 : -1), rint(1, 3)), n = Q(rint(-8, 8), rint(1, 3)), k = Q(rint(-6, 6), rint(1, 4));
    const b = rpow(R(a), k); /* logₐb = k */
    assert.ok(eq(rlog(rpow(b, n), rpow(R(a), m)), mul(div(n, m), k)));
  }
});

test('맞바꾸기: a^(log_b c) = c^(log_b a) (소수점 계산)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(2, 9), b = rint(2, 9), c = rint(2, 9);
    assert.ok(close(a ** L(b, c), c ** L(b, a)));
  }
});

test('로그가 자연수: log_n(p^e) 가 자연수인 n 의 개수 = e 의 약수의 개수', () => {
  for (const p of [2n, 3n]) for (let e = 1; e <= 10; e++) {
    const m = p ** BigInt(e);
    let c = 0;
    for (let n = 2n; n <= m; n++) {
      let v = n, ok = false;
      while (v <= m) { if (v === m) { ok = true; break; } v *= n; }
      if (ok) c++;
    }
    let d = 0; for (let j = 1; j <= e; j++) if (e % j === 0) d++;
    assert.equal(c, d, `p=${p}, e=${e}`);
  }
});

test('자릿수: 2^k 의 자릿수 = ⌊k log 2⌋ + 1', () => {
  for (let k = 1; k <= 300; k++) assert.equal((2n ** BigInt(k)).toString().length, Math.floor(k * Math.log10(2)) + 1, `k=${k}`);
});

test('실생활 공식: 두 상황을 빼면 기준값이 지워진다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const I0 = rint(1, 99) / 7, I1 = rint(1, 9999), I2 = rint(1, 9999), k = rint(1, 20), c = rint(-50, 50);
    assert.ok(close((k * Math.log10(I1 / I0) + c) - (k * Math.log10(I2 / I0) + c), k * Math.log10(I1 / I2)));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-log');
testPractice(chapter, {
  'log-condition': () => {
    let c = 0;
    for (let x = -20; x <= 20; x++) {
      const base = x - 1, arg = -x * x + 6 * x - 5;
      if (base > 0 && base !== 1 && arg > 0) c++;
    }
    return String(c);
  },
  'log-rules': () => {
    const exact = rlog(rmul(rdiv(R(24), R(3)), rroot(R(2), 2)), R(2));
    assert.ok(close(Math.log2(24) - Math.log2(3) + Math.log2(Math.SQRT2), Number(exact.n) / Number(exact.d)));
    return show(exact);
  },
  'log-change-base': () => {
    assert.ok(close(L(2, 3) * L(3, 5) * L(5, 8), 3));
    return show(rlog(R(8), R(2)));
  },
  'log-power-base': () => show(add(rlog(R(8), rroot(R(2), 2)), rlog(R(9), R(27)))),
  'log-swap': () => {
    const v = 4 ** L(2, 3) + 9 ** L(3, 2);
    assert.ok(close(v, Math.round(v)));
    return String(Math.round(v));
  },
  'log-integer': () => {
    let c = 0;
    for (let n = 2n; n <= 64n; n++) { let v = n; while (v < 64n) v *= n; if (v === 64n) c++; }
    return String(c);
  },
  'log-compare': () => {
    const c = [{ s: String.raw`\log_410`, v: L(4, 10) }, { s: String.raw`\log_23`, v: L(2, 3) }, { s: '3/2', v: 1.5 }];
    /* 소수점으로 고른 순서를 정수 비교로도 확인: 10 > 9 이고 8 < 9 */
    assert.ok(10 > 9 && 2 ** 3 < 3 ** 2);
    return c.reduce((m, o) => (o.v > m.v ? o : m)).s;
  },
  'log-digits': () => {
    const n = (2n ** 50n).toString().length;
    assert.equal(Math.floor(50 * 0.3010) + 1, n);
    return String(n);
  },
  'log-real-life': () => show(mul(Q(10), rlog(R(1000), R(10)))),
  'log-beyond-72': () => {
    let n = 0, v = Q(1);
    while (v.n < 2n * v.d) { v = mul(v, Q(106, 100)); n++; }
    assert.equal(72 / 6, n);
    return String(n);
  },
  'log-beyond-mantissa': () => {
    /* log x = 1 + α (0 ≤ α < 1). log x³ − log x = 2 log x 가 정수인 α 를 분모 24 까지 모두 찾아 log x 를 더한다 */
    const found = new Map();
    for (let d = 1; d <= 24; d++) for (let k = 0; k < d; k++) {
      const lx = add(Q(1), Q(k, d));
      if (mul(Q(2), lx).d === 1n) found.set(show(lx), lx);
    }
    assert.deepEqual([...found.keys()].sort(), ['1', '3/2']);
    return show([...found.values()].reduce(add, Q(0)));
  }
});
