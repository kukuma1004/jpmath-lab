/* 수학 풀이 지침서(책판) 확률과 통계 2단원 「중복조합과 분배」의 성질과 연습 답을 다시 센다.
   순서쌍·함수·분배를 모두 만들어 조건에 맞는 것을 하나씩 센다.
   실행: node --test tests/guide-book-prob-combination.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, k) => (k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k)));
const H = (n, r) => C(n + r - 1, r);
/* k 개의 음이 아닌 정수로 합 s 를 만드는 모든 순서쌍 */
function* sols(k, s) {
  if (k === 1) { yield [s]; return; }
  for (let x = 0; x <= s; x++) for (const rest of sols(k - 1, s - x)) yield [x, ...rest];
}
function* tuples(n, r) { const a = Array(r).fill(0); for (;;) { yield a.slice(); let i = r - 1; while (i >= 0 && a[i] === n - 1) a[i--] = 0; if (i < 0) return; a[i]++; } }
const count = (it, pred = () => true) => { let c = 0; for (const x of it) if (pred(x)) c++; return c; };

/* ================== 성질 ================== */

test('중복조합: x₁ + … + xₙ = r 의 음이 아닌 정수해 = ₙHᵣ = ₙ₊ᵣ₋₁Cᵣ', () => {
  for (let n = 1; n <= 5; n++) for (let r = 0; r <= 8; r++) assert.equal(count(sols(n, r)), H(n, r));
});

test('하한은 먼저 넣기, 상한은 여사건', () => {
  for (let s = 3; s <= 14; s++) {
    assert.equal(count(sols(3, s), t => t.every(x => x >= 1)), H(3, s - 3));
    const lim = 4, over = s - (lim + 1);
    let byFormula = H(3, s) - 3 * (over >= 0 ? H(3, over) : 0) + 3 * (s - 2 * (lim + 1) >= 0 ? H(3, s - 2 * (lim + 1)) : 0) - (s - 3 * (lim + 1) >= 0 ? H(3, s - 3 * (lim + 1)) : 0);
    assert.equal(count(sols(3, s), t => t.every(x => x <= lim)), byFormula);
  }
});

test('≤ 인 함수 = ₙHᵣ, < 인 함수 = ₙCᵣ', () => {
  for (let n = 1; n <= 5; n++) for (let r = 1; r <= 4; r++) {
    assert.equal(count(tuples(n, r), t => t.every((x, i) => i === 0 || t[i - 1] <= x)), H(n, r));
    assert.equal(count(tuples(n, r), t => t.every((x, i) => i === 0 || t[i - 1] < x)), C(n, r));
  }
});

test('전개식의 서로 다른 항의 개수 = ₙHᵣ (지수 모양을 모은다)', () => {
  for (let n = 2; n <= 4; n++) for (let r = 1; r <= 5; r++) {
    const shapes = new Set();
    for (const t of tuples(n, r)) { const e = Array(n).fill(0); t.forEach(i => e[i]++); shapes.add(e.join(',')); }
    assert.equal(shapes.size, H(n, r));
  }
});

test('지름길: 다항계수 n!/(p!q!r!) = 괄호마다 문자를 고르는 방법 수', () => {
  for (let n = 1; n <= 7; n++) {
    const coef = new Map();
    for (const t of tuples(3, n)) { const e = [0, 0, 0]; t.forEach(i => e[i]++); const k = e.join(','); coef.set(k, (coef.get(k) || 0) + 1); }
    for (const [k, v] of coef) { const [p, q, r] = k.split(',').map(Number); assert.equal(v, fact(n) / (fact(p) * fact(q) * fact(r))); }
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-combination');
testPractice(chapter, {
  'comb-H': () => String(count(sols(3, 5))),
  'comb-lower': () => String(count(sols(3, 10), t => t.every(x => x >= 1))),
  'comb-upper': () => String(count(sols(3, 8), t => t.every(x => x <= 4))),
  'comb-odd': () => String(count(sols(3, 15), t => t.every(x => x % 2 === 1))),
  'comb-monotone': () => String(count(tuples(5, 4), t => t.every((x, i) => i === 0 || t[i - 1] <= x))),
  'comb-mixed': () => {
    /* 흰 공 3개, 검은 공 2개의 상자별 개수 (w₁,w₂,w₃), (b₁,b₂,b₃) 의 모든 짝 */
    let c = 0;
    for (const w of sols(3, 3)) for (const b of sols(3, 2)) c++;
    return String(c);
  },
  'comb-terms': () => {
    const shapes = new Set();
    for (const t of tuples(4, 5)) { const e = [0, 0, 0, 0]; t.forEach(i => e[i]++); shapes.add(e.join(',')); }
    return String(shapes.size);
  },
  'comb-beyond-multinomial': () => {
    /* 6 개의 괄호에서 x, y, z 중 하나씩 고르는 3⁶ 가지 중 x 2번, y 3번, z 1번 */
    return String(count(tuples(3, 6), t => t.filter(i => i === 0).length === 2 && t.filter(i => i === 1).length === 3));
  },
  'comb-beyond-partition': () => {
    const parts = new Set();
    for (const t of sols(3, 8)) if (t.every(x => x >= 1)) parts.add([...t].sort((a, b) => b - a).join('+'));
    return String(parts.size);
  }
});
