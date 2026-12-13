/* 수학 풀이 지침서(책판) 확률과 통계 8단원 「이항분포」의 성질과 연습 답을 다시 구한다.
   작은 n 은 시행 결과를 모두 나열하고, 큰 n 은 분포의 확률을 정확한 분수로 모두 더한다.
   실행: node --test tests/guide-book-prob-binomial.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, qpow } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

function* tuples(n, r) { const a = Array(r).fill(0); for (;;) { yield a.slice(); let i = r - 1; while (i >= 0 && a[i] === n - 1) a[i--] = 0; if (i < 0) return; a[i]++; } }
/* 파스칼 삼각형(덧셈만) */
const T = [[1n]]; for (let n = 1; n <= 120; n++) { const row = [1n]; for (let k = 1; k < n; k++) row.push(T[n - 1][k - 1] + T[n - 1][k]); row.push(1n); T.push(row); }
/* B(n,p) 분포를 정확한 분수로 */
const binom = (n, p) => T[n].map((c, k) => mul(Q(c), mul(qpow(p, k), qpow(sub(Q(1n), p), n - k))));
const moment = (d, f) => d.reduce((s, pk, k) => add(s, mul(Q(BigInt(f(k))), pk)), Q(0n));
const meanOf = xs => Q(BigInt(xs.reduce((s, x) => s + x, 0)), BigInt(xs.length));
const varOf = xs => sub(meanOf(xs.map(x => x * x)), mul(meanOf(xs), meanOf(xs)));

/* ================== 성질 ================== */

test('이항분포: 시행 나열로 센 분포 = ₙCₓpˣqⁿ⁻ˣ, 평균 np, 분산 npq', () => {
  /* p = a/b 를 b 면 주사위의 0 … a−1 이 나오는 것으로 */
  for (const [a, b] of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]) for (let n = 1; n <= 6; n++) {
    const p = Q(BigInt(a), BigInt(b)), q = sub(Q(1n), p);
    const xs = [...tuples(b, n)].map(t => t.filter(v => v < a).length);
    const d = binom(n, p);
    for (let k = 0; k <= n; k++) assert.ok(eq(Q(BigInt(xs.filter(x => x === k).length), BigInt(xs.length)), d[k]));
    assert.ok(eq(meanOf(xs), mul(Q(BigInt(n)), p)));
    assert.ok(eq(varOf(xs), mul(mul(Q(BigInt(n)), p), q)));
  }
});

test('지름길: 확률이 가장 큰 x = ⌊(n+1)p⌋, 같은 p 끼리의 합은 B(m+n, p)', () => {
  for (const [a, b] of [[1, 4], [1, 3], [3, 10], [2, 5]]) for (let n = 1; n <= 40; n++) {
    const d = binom(n, Q(BigInt(a), BigInt(b)));
    const mp = ((n + 1) * a) / b;
    let best = 0; d.forEach((v, k) => { const w = d[best]; if (v.n * w.d > w.n * v.d) best = k; });
    if (Number.isInteger(mp)) { assert.ok(eq(d[mp], d[mp - 1])); assert.equal(best, mp - 1); }
    else assert.equal(best, Math.floor(mp));
  }
  for (let m = 1; m <= 5; m++) for (let n = 1; n <= 5; n++) {
    const xs = [...tuples(2, m + n)];
    for (let k = 0; k <= m + n; k++) {
      const got = Q(BigInt(xs.filter(t => t.slice(0, m).filter(Boolean).length + t.slice(m).filter(Boolean).length === k).length), BigInt(xs.length));
      assert.ok(eq(got, binom(m + n, Q(1n, 2n))[k]));
    }
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-binomial');
testPractice(chapter, {
  'bin-prob': () => {
    const xs = [...tuples(3, 4)].map(t => t.filter(v => v === 0).length);
    return show(Q(BigInt(xs.filter(x => x >= 3).length), BigInt(xs.length)));
  },
  'bin-sum': () => {
    let s = Q(0n); for (let k = 0; k <= 8; k++) s = add(s, Q(BigInt(k) * T[8][k] * 3n ** BigInt(k), 4n ** 8n));
    return show(s);
  },
  'bin-mean': () => {
    const q = div(Q(4n), Q(6n)), p = sub(Q(1n), q), n = div(Q(6n), p);
    assert.equal(n.d, 1n);
    const d = binom(Number(n.n), p);
    assert.ok(eq(moment(d, k => k), Q(6n)) && eq(sub(moment(d, k => k * k), Q(36n)), Q(4n)));
    return show(n);
  },
  'bin-square': () => show(moment(binom(10, Q(1n, 4n)), k => k * k)),
  'bin-linear': () => {
    const d = binom(100, Q(1n, 5n));
    const v = sub(moment(d, k => (3 * k - 2) ** 2), qpow(moment(d, k => 3 * k - 2), 2));
    assert.ok(eq(v, Q(144n)));
    return '12';
  },
  'bin-score': () => show(varOf([...tuples(2, 10)].map(t => t.reduce((s, h) => s + (h ? 3 : -1), 0)))),
  'bin-beyond-mode': () => {
    const d = binom(30, Q(1n, 4n));
    let best = 0; d.forEach((v, k) => { const w = d[best]; if (v.n * w.d > w.n * v.d) best = k; });
    return String(best);
  },
  'bin-beyond-merge': () => {
    const xs = [...tuples(2, 5)];
    return show(Q(BigInt(xs.filter(t => t.slice(0, 2).filter(Boolean).length + t.slice(2).filter(Boolean).length === 2).length), BigInt(xs.length)));
  }
});
