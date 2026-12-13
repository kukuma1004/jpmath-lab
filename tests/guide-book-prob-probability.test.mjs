/* 수학 풀이 지침서(책판) 확률과 통계 4단원 「확률의 뜻과 덧셈정리」의 성질과 연습 답을 다시 구한다.
   표본공간을 모두 나열하고 조건에 맞는 근원사건을 하나씩 센다.
   실행: node --test tests/guide-book-prob-probability.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, show } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

function* perms(a) {
  if (a.length <= 1) { yield a.slice(); return; }
  for (let i = 0; i < a.length; i++) for (const rest of perms([...a.slice(0, i), ...a.slice(i + 1)])) yield [a[i], ...rest];
}
function* subsets(n, k, start = 0, cur = []) {
  if (cur.length === k) { yield cur.slice(); return; }
  for (let i = start; i < n; i++) { cur.push(i); yield* subsets(n, k, i + 1, cur); cur.pop(); }
}
const prob = (it, pred) => { let all = 0, hit = 0; for (const x of it) { all++; if (pred(x)) hit++; } return Q(BigInt(hit), BigInt(all)); };
const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, k) => (k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k)));
/* 1 을 m 개, 2 를 n 개 나열한 서로 다른 배열 */
function* words(m, n, cur = '') {
  if (m === 0 && n === 0) { yield cur; return; }
  if (m) yield* words(m - 1, n, cur + '1');
  if (n) yield* words(m, n - 1, cur + '2');
}
const neverBehind = w => { let d = 0; for (const ch of w) { d += ch === '1' ? 1 : -1; if (d < 0) return false; } return true; };

/* ================== 성질 ================== */

test('주사위 두 개: 합이 k 인 칸 수는 k ≤ 7 이면 k − 1, k ≥ 7 이면 13 − k', () => {
  for (let k = 2; k <= 12; k++) {
    let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === k) c++;
    assert.equal(c, k <= 7 ? k - 1 : 13 - k);
  }
});

test('덧셈정리: |A ∪ B| = |A| + |B| − |A ∩ B| (배수 세기)', () => {
  for (let N = 10; N <= 60; N++) for (const [p, q] of [[2, 3], [3, 5], [4, 6], [6, 10]]) {
    const all = Array.from({ length: N }, (_, i) => i + 1);
    const A = all.filter(x => x % p === 0), B = all.filter(x => x % q === 0);
    const both = all.filter(x => x % p === 0 && x % q === 0), either = all.filter(x => x % p === 0 || x % q === 0);
    assert.equal(either.length, A.length + B.length - both.length);
  }
});

test('지름길: 제자리 없는 배열 Dₙ = (n−1)(Dₙ₋₁ + Dₙ₋₂)', () => {
  const D = [1, 0];
  for (let n = 2; n <= 7; n++) D.push((n - 1) * (D[n - 1] + D[n - 2]));
  for (let n = 1; n <= 7; n++) {
    let c = 0; for (const p of perms([...Array(n).keys()])) if (p.every((v, i) => v !== i)) c++;
    assert.equal(c, D[n]);
  }
  assert.deepEqual(D.slice(2, 6), [1, 2, 9, 44]);
});

test('지름길: 뒤처지지 않는 배열 = ₘ₊ₙCₙ − ₘ₊ₙCₙ₋₁, m = n 이면 ₂ₙCₙ ÷ (n+1)', () => {
  for (let m = 0; m <= 7; m++) for (let n = 0; n <= m; n++) {
    let c = 0; for (const w of words(m, n)) if (neverBehind(w)) c++;
    assert.equal(c, C(m + n, n) - C(m + n, n - 1));
    if (m === n) assert.equal(c, C(2 * n, n) / (n + 1));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-probability');
testPractice(chapter, {
  'pr-label': () => { const col = 'WWWBB'; return show(prob(subsets(5, 2), ([i, j]) => col[i] === col[j])); },
  'pr-dice': () => {
    const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push([a, b]);
    return show(prob(S, ([a, b]) => (a + b) % 4 === 0));
  },
  'pr-seats': () => show(prob(perms(['A', 'B', 'c', 'd', 'e', 'f']), p => Math.abs(p.indexOf('A') - p.indexOf('B')) === 3)),
  'pr-union': () => show(prob(Array.from({ length: 50 }, (_, i) => i + 1), x => x % 3 === 0 || x % 5 === 0)),
  'pr-cases': () => { const col = 'WWWWBBB'; return show(prob(subsets(7, 3), s => s.filter(i => col[i] === 'W').length >= 2)); },
  'pr-complement': () => { const sex = 'MMMMFFF'; return show(prob(subsets(7, 3), s => s.some(i => sex[i] === 'F'))); },
  'pr-beyond-derange': () => show(prob(perms([0, 1, 2, 3]), p => p.every((v, i) => v !== i))),
  'pr-beyond-ballot': () => show(prob(words(4, 4), neverBehind))
});
