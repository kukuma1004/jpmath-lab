/* 수학 풀이 지침서(책판) 확률과 통계 7단원 「확률분포와 기댓값」의 성질과 연습 답을 다시 구한다.
   근원사건을 모두 나열해 확률변수의 값을 평균 내거나, 분포표를 정확한 분수로 계산한다.
   실행: node --test tests/guide-book-prob-distribution.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

/* 분포 [[값, 확률(Q)], …] */
const E = d => d.reduce((s, [x, p]) => add(s, mul(Q(BigInt(x)), p)), Q(0n));
const E2 = d => d.reduce((s, [x, p]) => add(s, mul(Q(BigInt(x * x)), p)), Q(0n));
const V = d => sub(E2(d), mul(E(d), E(d)));
const Vdev = d => { const m = E(d); return d.reduce((s, [x, p]) => { const dx = sub(Q(BigInt(x)), m); return add(s, mul(mul(dx, dx), p)); }, Q(0n)); };
/* 같은 정도로 일어나는 근원사건 목록에서 X 의 평균·분산 */
const meanOf = xs => Q(BigInt(xs.reduce((s, x) => s + x, 0)), BigInt(xs.length));
const varOf = xs => sub(meanOf(xs.map(x => x * x)), mul(meanOf(xs), meanOf(xs)));
function* subsets(n, k, start = 0, cur = []) { if (cur.length === k) { yield cur.slice(); return; } for (let i = start; i < n; i++) { cur.push(i); yield* subsets(n, k, i + 1, cur); cur.pop(); } }

/* ================== 성질 ================== */

const { rint } = makeRng();
const randDist = () => {
  const k = rint(2, 6), w = Array.from({ length: k }, () => rint(1, 9)), tot = w.reduce((a, b) => a + b, 0);
  return w.map((wi, i) => [rint(-5, 9) + i * 10, Q(BigInt(wi), BigInt(tot))]);
};

test('V(X) = E(X²) − E(X)² = Σ(x − m)²p, E(aX+b) = aE(X)+b, V(aX+b) = a²V(X)', () => {
  for (let t = 0; t < 120; t++) {
    const d = randDist(), a = rint(-4, 4), b = rint(-9, 9);
    assert.ok(eq(V(d), Vdev(d)));
    const y = d.map(([x, p]) => [a * x + b, p]);
    assert.ok(eq(E(y), add(mul(Q(BigInt(a)), E(d)), Q(BigInt(b)))));
    assert.ok(eq(V(y), mul(Q(BigInt(a * a)), V(d))));
  }
});

test('지름길: 꺼낸 흰 공 수의 평균 = 흰 공 수 × n/N (모든 조합 나열)', () => {
  for (let N = 3; N <= 9; N++) for (let K = 0; K <= N; K++) for (let n = 1; n <= N; n++) {
    const xs = [...subsets(N, n)].map(s => s.filter(i => i < K).length);
    assert.ok(eq(meanOf(xs), Q(BigInt(K * n), BigInt(N))));
  }
});

test('지름길: E(X) = Σ_{k≥1} P(X ≥ k) (두 주사위의 최댓값·최솟값·합)', () => {
  const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push([a, b]);
  for (const f of [([a, b]) => Math.max(a, b), ([a, b]) => Math.min(a, b), ([a, b]) => a + b]) {
    const xs = S.map(f);
    let tail = Q(0n); for (let k = 1; k <= 12; k++) tail = add(tail, Q(BigInt(xs.filter(x => x >= k).length), 36n));
    assert.ok(eq(tail, meanOf(xs)));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-distribution');
const twoBalls = [...subsets(5, 2)].map(s => s.filter(i => i < 3).length); /* 흰 공 0,1,2 번 */
testPractice(chapter, {
  'dist-sum1': () => {
    const w = [0, 1, 2, 3].map(x => x + 1), tot = w.reduce((a, b) => a + b, 0);
    return show(Q(BigInt(w[2] + w[3]), BigInt(tot)));
  },
  'dist-mean': () => show(meanOf(twoBalls)),
  'dist-var': () => show(varOf(twoBalls)),
  'dist-linear': () => {
    /* E = 3, V = 4 인 분포 하나(1 또는 5, 반반)로 Y = −2X + 5 를 직접 */
    const xs = [1, 5]; assert.ok(eq(meanOf(xs), Q(3n)) && eq(varOf(xs), Q(4n)));
    const ys = xs.map(x => -2 * x + 5);
    return show(add(meanOf(ys), varOf(ys)));
  },
  'dist-blank': () => {
    /* a + b = 3/4, b + 2·(1/4) = 1 */
    const b = sub(Q(1n), Q(1n, 2n)), a = sub(Q(3n, 4n), b);
    const d = [[0, a], [1, b], [2, Q(1n, 4n)]];
    assert.ok(eq(a.n >= 0n ? Q(1n) : Q(0n), Q(1n)) && eq(E(d), Q(1n)));
    return show(V(d));
  },
  'dist-symmetric': () => {
    /* 10 장의 카드: 1 이 1 장, 2 가 2 장, 3 이 4 장, 4 가 2 장, 5 가 1 장 */
    const xs = [1, 2, 2, 3, 3, 3, 3, 4, 4, 5];
    return show(add(meanOf(xs), varOf(xs)));
  },
  'dist-beyond-indicator': () => show(meanOf([...subsets(9, 3)].map(s => s.filter(i => i < 4).length))),
  'dist-beyond-tail': () => {
    const xs = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) xs.push(Math.max(a, b));
    return show(meanOf(xs));
  }
});
