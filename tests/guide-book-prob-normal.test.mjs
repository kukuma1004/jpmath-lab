/* 수학 풀이 지침서(책판) 확률과 통계 9단원 「정규분포」의 성질과 연습 답을 다시 구한다.
   표준정규분포표 값은 밀도함수를 심프슨 공식으로 적분해 넷째 자리 반올림이 맞는지 확인하고,
   답은 그 표 값으로 소수 넷째 자리까지 정확하게(정수 만분율로) 계산한다.
   실행: node --test tests/guide-book-prob-normal.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
/* 문제에 준 표 값(만분율) */
const TABLE = { 0.9: 3159, 1: 3413, 1.5: 4332, 2: 4772, 3: 4987 };
const T = z => TABLE[z];
const show4 = k => (k / 10000).toFixed(4);

/* ================== 성질 ================== */

test('표준정규분포표 값 = ∫₀ᶻ φ 의 넷째 자리 반올림', () => {
  for (const [z, v] of Object.entries(TABLE)) assert.equal(Math.round(simpson(phi, 0, Number(z)) * 10000), v);
});

test('표준화: N(m, σ²) 의 넓이 = N(0, 1) 의 넓이, 대칭', () => {
  for (const [m, s] of [[50, 4], [170, 6], [0, 2.5]]) {
    const f = x => phi((x - m) / s) / s;
    for (const [a, b] of [[m, m + s], [m - 2 * s, m + s * 1.5], [m + 0.3 * s, m + 2 * s]]) {
      assert.ok(Math.abs(simpson(f, a, b) - simpson(phi, (a - m) / s, (b - m) / s)) < 1e-9);
    }
    assert.ok(Math.abs(simpson(f, m - 10 * s, m - s) - simpson(f, m + s, m + 10 * s)) < 1e-9);
  }
});

test('이항분포 B(400, 1/5) 는 평균 80, 표준편차 8 (정확한 합)', () => {
  /* 로그를 써서 확률을 실수로 만들고 평균·분산을 확인 */
  const n = 400, p = 0.2, lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i));
  const P = k => Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p));
  let m1 = 0, m2 = 0; for (let k = 0; k <= n; k++) { m1 += k * P(k); m2 += k * k * P(k); }
  assert.ok(Math.abs(m1 - 80) < 1e-9 && Math.abs(m2 - m1 * m1 - 64) < 1e-7);
  /* 근사가 실제와 가까운지: 실제 P(72 ≤ X ≤ 96) 와 0.8185 의 차이가 0.03 이내 */
  let real = 0; for (let k = 72; k <= 96; k++) real += P(k);
  assert.ok(Math.abs(real - 0.8185) < 0.03);
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-normal');
testPractice(chapter, {
  'norm-density': () => {
    /* 넓이 1 에서 k, 그 뒤 [1, 2] 넓이를 사다리꼴로 — 정확한 분수 */
    const k = div(Q(1n), Q(2n));                   /* ½·2·2k = 1 */
    const area = mul(div(add(k, mul(k, Q(2n))), Q(2n)), Q(1n));
    assert.ok(Math.abs(simpson(x => 0.5 * x, 1, 2) - 0.75) < 1e-12);
    return show(area);
  },
  'norm-z': () => { assert.equal((56 - 50) / 4, 1.5); return show4(5000 - T(1.5)); },
  'norm-sym': () => {
    /* m 을 바꿔 가며 두 꼬리 넓이가 같은 m 을 찾는다 */
    const s = 3; let best = null;
    for (let m = 10; m <= 22; m++) { const f = x => phi((x - m) / s) / s; if (Math.abs(simpson(f, m - 12 * s, 12) - simpson(f, 20, m + 12 * s)) < 1e-9) best = m; }
    return String(best);
  },
  'norm-same-z': () => { const z = (76 - 60) / 8; return String(70 + 5 * z); },
  'norm-solve': () => {
    /* 0.1587 = 0.5 − 0.3413 → z₁ = −1, 0.0228 = 0.5 − 0.4772 → z₂ = 2 */
    assert.equal(5000 - T(1), 1587); assert.equal(5000 - T(2), 228);
    const sigma = (70 - 40) / (2 - -1), m = 40 + sigma;
    return String(m + sigma);
  },
  'norm-approx': () => {
    const m = 400 / 5, s = Math.sqrt(400 * (1 / 5) * (4 / 5));
    assert.equal((72 - m) / s, -1); assert.equal((96 - m) / s, 2);
    return show4(T(1) + T(2));
  },
  'norm-beyond-half': () => { assert.equal((54.5 - 50) / 5, 0.9); return show4(5000 - T(0.9)); },
  'norm-beyond-rule': () => { assert.equal((182 - 170) / 6, 2); return show4(2 * T(2)); }
});
