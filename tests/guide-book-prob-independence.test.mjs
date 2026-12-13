/* 수학 풀이 지침서(책판) 확률과 통계 6단원 「독립과 곱셈정리」의 성질과 연습 답을 다시 구한다.
   같은 정도로 일어나는 결과(꺼내는 순서, 던진 결과의 나열)를 모두 만들어 조건에 맞는 것을 센다.
   실행: node --test tests/guide-book-prob-independence.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, qpow } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

/* 길이 r, 각 자리 0 … n−1 인 모든 수열 */
function* tuples(n, r) { const a = Array(r).fill(0); for (;;) { yield a.slice(); let i = r - 1; while (i >= 0 && a[i] === n - 1) a[i--] = 0; if (i < 0) return; a[i]++; } }
const prob = (it, pred) => { let all = 0, hit = 0; for (const x of it) { all++; if (pred(x)) hit++; } return Q(BigInt(hit), BigInt(all)); };
/* 서로 다른 것 m 개에서 순서 있게 k 개를 (다시 넣지 않고) 꺼내는 모든 방법 */
function* draws(m, k, cur = []) { if (cur.length === k) { yield cur.slice(); return; } for (let i = 0; i < m; i++) if (!cur.includes(i)) { cur.push(i); yield* draws(m, k, cur); cur.pop(); } }
const sum = a => a.reduce((s, x) => s + x, 0);

/* ================== 성질 ================== */

test('독립이면 여사건끼리도 독립 (작은 표본공간 전부)', () => {
  /* 표본공간 {0..11} 의 부분집합 쌍 중 독립인 것을 골라 확인 */
  const N = 12, P = s => Q(BigInt(s.length), BigInt(N));
  const all = Array.from({ length: N }, (_, i) => i);
  for (let a = 1; a < N; a++) for (let b = 1; b < N; b++) for (let o = 0; o <= Math.min(a, b); o++) {
    if (a + b - o > N) continue;
    const A = all.slice(0, a), B = [...all.slice(a - o, a), ...all.slice(a, a + b - o)];
    const AB = A.filter(x => B.includes(x));
    if (!eq(P(AB), mul(P(A), P(B)))) continue;
    const Ac = all.filter(x => !A.includes(x)), Bc = all.filter(x => !B.includes(x));
    assert.ok(eq(P(Ac.filter(x => Bc.includes(x))), mul(P(Ac), P(Bc))));
  }
});

test('독립시행: 정확히 r 번 = ₙCᵣ pʳ qⁿ⁻ʳ (주사위 나열 전수)', () => {
  for (let n = 1; n <= 5; n++) for (let r = 0; r <= n; r++) {
    const got = prob(tuples(6, n), t => t.filter(x => (x + 1) % 3 === 0).length === r);
    let c = 1; for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i;
    assert.ok(eq(got, mul(Q(BigInt(c)), mul(qpow(Q(1n, 3n), r), qpow(Q(2n, 3n), n - r)))));
  }
});

test('제비뽑기: k 번째 사람의 당첨 확률은 모두 같다', () => {
  for (const [m, w] of [[6, 2], [7, 3], [8, 3]]) for (let k = 1; k <= 4; k++)
    assert.ok(eq(prob(draws(m, k), d => d[k - 1] < w), Q(BigInt(w), BigInt(m))));
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-independence');
testPractice(chapter, {
  'ind-mult': () => show(prob(draws(10, 2), d => d.every(i => i < 4))),
  'ind-lottery': () => show(prob(draws(10, 2), d => d[1] < 3)),
  'ind-check': () => {
    let cnt = 0;
    for (let n = 10; n <= 20; n++) {
      const S = Array.from({ length: n }, (_, i) => i + 1);
      const nA = S.filter(x => x % 2 === 0).length, nB = S.filter(x => x % 3 === 0).length, nAB = S.filter(x => x % 6 === 0).length;
      if (eq(Q(BigInt(nAB), BigInt(n)), mul(Q(BigInt(nA), BigInt(n)), Q(BigInt(nB), BigInt(n))))) cnt++;
    }
    return String(cnt);
  },
  'ind-none': () => {
    /* A 는 10 가지 중 6 가지, B 는 10 가지 중 5 가지에서 명중 — 100 가지 짝 */
    const S = []; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) S.push([a < 6, b < 5]);
    return show(prob(S, ([a, b]) => a || b));
  },
  'ind-trial': () => show(prob(tuples(6, 5), t => t.filter(x => (x + 1) % 3 === 0).length === 2)),
  'ind-last': () => show(prob(tuples(2, 5), t => {
    /* 1 = A 승. A 의 3 번째 승리가 5 번째 경기이고 그 전에 B 가 3 승을 못 했다 */
    let a = 0, b = 0;
    for (let i = 0; i < 5; i++) { if (t[i]) a++; else b++; if (a === 3 || b === 3) return a === 3 && i === 4; }
    return false;
  })),
  'ind-walk': () => show(prob(tuples(2, 6), t => sum(t.map(x => (x ? 2 : -1))) === 3)),
  'ind-beyond-forever': () => {
    /* k 바퀴 안에 A 가 이길 확률을 판마다 정확히 더해, 닫힌 꼴 (6/11)(1 − (25/36)ᵏ) 과 비교 */
    const a = Q(1n, 6n), fail = Q(5n, 6n), round = mul(fail, fail);
    let pk = Q(0n), alive = Q(1n);
    for (let k = 1; k <= 20; k++) {
      pk = add(pk, mul(alive, a));          /* A 차례에 6 */
      alive = mul(alive, round);            /* 둘 다 실패하고 다음 바퀴 */
      assert.ok(eq(pk, mul(Q(6n, 11n), sub(Q(1n), qpow(round, k)))));
    }
    return show(div(a, sub(Q(1n), round)));
  },
  'ind-beyond-onemore': () => show(prob(tuples(2, 7), t => sum(t.slice(0, 4)) > sum(t.slice(4))))
});
