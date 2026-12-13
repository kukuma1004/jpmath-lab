/* 수학 풀이 지침서(책판) 확률과 통계 3단원 「이항정리」의 성질과 연습 답을 다시 구한다.
   이항계수 공식을 쓰지 않고, 괄호마다 고르는 방법을 모두 나열하거나 다항식을 직접 곱한다.
   실행: node --test tests/guide-book-prob-binomial-theorem.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

/* 다항식: 계수 배열(BigInt), 차수 낮은 것부터 */
const mul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0n); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const pow = (p, n) => { let r = [1n]; for (let i = 0; i < n; i++) r = mul(r, p); return r; };
const popcount = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
/* 파스칼의 삼각형: 덧셈만으로 */
const pascal = N => { const t = [[1n]]; for (let n = 1; n <= N; n++) { const row = [1n]; for (let k = 1; k < n; k++) row.push(t[n - 1][k - 1] + t[n - 1][k]); row.push(1n); t.push(row); } return t; };
const T = pascal(24);

/* ================== 성질 ================== */

test('이항정리: (1 + x)ⁿ 을 직접 곱한 계수 = 부분집합을 크기별로 센 수', () => {
  for (let n = 0; n <= 12; n++) {
    const coef = pow([1n, 1n], n);
    const cnt = Array(n + 1).fill(0n);
    for (let m = 0; m < 1 << n; m++) cnt[popcount(m)]++;
    assert.deepEqual(coef, cnt);
    assert.deepEqual(coef, T[n]);
  }
});

test('계수의 합 2ⁿ, 짝수 번째 합 = 홀수 번째 합', () => {
  for (let n = 1; n <= 20; n++) {
    const row = T[n];
    const even = row.filter((_, k) => k % 2 === 0).reduce((s, v) => s + v, 0n);
    const odd = row.filter((_, k) => k % 2 === 1).reduce((s, v) => s + v, 0n);
    assert.equal(even + odd, 2n ** BigInt(n));
    assert.equal(even, odd);
  }
});

test('대각선 합: ₖCₒ + ₖ₊₁C₁ + … + ₖ₊ₘCₘ = ₖ₊ₘ₊₁Cₘ', () => {
  for (let k = 0; k <= 8; k++) for (let m = 0; m <= 8; m++) {
    let s = 0n; for (let i = 0; i <= m; i++) s += T[k + i][i];
    assert.equal(s, T[k + m + 1][m]);
  }
});

test('지름길: Σ r·ₙCᵣ = n·2ⁿ⁻¹, Σ (ₙCᵣ)² = ₂ₙCₙ', () => {
  for (let n = 1; n <= 12; n++) {
    let s = 0n; T[n].forEach((v, r) => { s += BigInt(r) * v; });
    assert.equal(s, BigInt(n) * 2n ** BigInt(n - 1));
    assert.equal(T[n].reduce((a, v) => a + v * v, 0n), T[2 * n][n]);
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-binomial-theorem');
testPractice(chapter, {
  'bt-term': () => {
    /* 괄호 6개에서 x(지수 +1, 계수 1) 또는 2/x(지수 −1, 계수 2)를 고르는 2⁶ 가지 */
    let s = 0;
    for (let m = 0; m < 64; m++) { const k = popcount(m); if (6 - 2 * k === 0) s += 2 ** k; }
    return String(s);
  },
  'bt-product': () => String(mul([1n, 0n, 1n], pow([-1n, 1n], 5))[3]),
  'bt-pascal': () => String(T[3][0] + T[4][1] + T[5][2] + T[6][3] + T[7][4]),
  'bt-sum': () => String(T[11].slice(1, 6).reduce((s, v) => s + v, 0n)),
  'bt-plug': () => { const a = pow([-1n, 2n], 5); return String(a[0] + a[2] + a[4]); },
  'bt-remainder': () => String(11n ** 11n % 100n),
  'bt-beyond-derivative': () => {
    /* 10 원소 집합의 모든 부분집합의 원소 개수를 더한다 */
    let s = 0; for (let m = 0; m < 1 << 10; m++) s += popcount(m);
    return String(s);
  },
  'bt-beyond-square': () => {
    /* 10 명(앞 5 명·뒤 5 명) 중 5 명 뽑기를 앞에서 뽑은 수 k 로 나눠 세면 (₅Cₖ)² 의 합 */
    let s = 0; for (let m = 0; m < 1 << 10; m++) if (popcount(m) === 5) s++;
    assert.equal(BigInt(s), T[5].reduce((a, v) => a + v * v, 0n));
    return String(s);
  }
});
