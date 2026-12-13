/* 수학 풀이 지침서(책판) 대수 10단원 「귀납적 정의와 수학적 귀납법」의 성질과 연습 답을 다시 계산한다.
   귀납적으로 정의된 수열은 관계식대로 항을 만들어 확인하고, 거꾸로 묻는 문항은 첫째항을 모두 대입해 센다.
   실행: node --test tests/guide-book-alg-induction.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261310);
/* 관계식 step 으로 a₁ … aₙ 을 만든다(번호 n 도 넘겨 준다) */
const make = (a1, step, n) => { const o = [a1]; for (let k = 1; k < n; k++) o.push(step(o[k - 1], k, o)); return o; };
const collatz = x => (x % 2 === 0 ? x / 2 : 3 * x + 1);
const fact = n => { let f = 1n; for (let i = 2n; i <= BigInt(n); i++) f *= i; return f; };

/* ================== 성질 ================== */

test('차를 더하기: aₘ = a₁ + ∑ f(k), 비를 곱하기: aₘ = a₁ ∏ g(k)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a1 = Q(rint(-9, 9)), c = rint(-3, 3), m = rint(1, 25);
    const f = k => Q(c * k * k + k), xs = make(a1, (prev, k) => add(prev, f(k)), m);
    let s = a1; for (let k = 1; k < m; k++) s = add(s, f(k));
    assert.ok(eq(xs[m - 1], s));
    const g = k => Q(k + 2, k), ys = make(Q(3), (prev, k) => mul(prev, g(k)), m);
    let p = Q(3); for (let k = 1; k < m; k++) p = mul(p, g(k));
    assert.ok(eq(ys[m - 1], p));
  }
});

test('aₙ₊₂ = 2aₙ₊₁ − aₙ 은 등차수열', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = Q(rint(-9, 9)), b = Q(rint(-9, 9)), xs = [a, b];
    for (let k = 2; k < 20; k++) xs.push(sub(mul(Q(2), xs[k - 1]), xs[k - 2]));
    const d = sub(b, a);
    for (let k = 1; k < 20; k++) assert.ok(eq(sub(xs[k], xs[k - 1]), d));
  }
});

test('주기: 다음 항이 지금 항만으로 정해지면 같은 값에서 같은 길을 걷는다', () => {
  for (let a1 = 1; a1 <= 60; a1++) {
    const xs = make(a1, x => (x % 2 === 0 ? x / 2 : x + 5), 200);
    /* 처음으로 되풀이되는 값을 찾아 그 뒤가 주기적인지 */
    const seen = new Map(); let i = 0;
    while (!seen.has(xs[i])) { seen.set(xs[i], i); i++; }
    const start = seen.get(xs[i]), p = i - start;
    for (let k = start; k + p < 200; k++) assert.equal(xs[k + p], xs[k]);
  }
});

test('수학적 귀납법 예: 1·1! + … + n·n! = (n + 1)! − 1, 2ⁿ > n² 는 n ≥ 5 에서', () => {
  let s = 0n;
  for (let n = 1; n <= 30; n++) { s += BigInt(n) * fact(n); assert.equal(s, fact(n + 1) - 1n); }
  for (let n = 1; n <= 200; n++) assert.equal(2n ** BigInt(n) > BigInt(n * n), n === 1 || n >= 5);
});

test('지름길: 특성방정식 일반항, 고정점 일반항', () => {
  for (let t = 0; t < TRIALS; t++) {
    /* 두 근 α, β 를 먼저 고르고 p = α + β, q = −αβ */
    const al = rint(-3, 3), be = rint(-3, 3);
    if (al === be || al === 0 || be === 0) continue;
    const A = Q(rint(-5, 5)), B = Q(rint(-5, 5));
    const pw = (x, n) => Q(x ** n);
    const term = n => add(mul(A, pw(al, n)), mul(B, pw(be, n)));
    const xs = [term(1), term(2)];
    for (let k = 2; k < 12; k++) xs.push(add(mul(Q(al + be), xs[k - 1]), mul(Q(-al * be), xs[k - 2])));
    for (let k = 0; k < 12; k++) assert.ok(eq(xs[k], term(k + 1)));
  }
  for (let t = 0; t < TRIALS; t++) {
    const p = Q(rint(-5, 5), rint(1, 4)), q = Q(rint(-9, 9));
    if (eq(p, Q(1))) continue;
    const al = div(q, sub(Q(1), p)), a1 = Q(rint(-9, 9));
    const xs = make(a1, prev => add(mul(p, prev), q), 10);
    let pk = Q(1);
    for (let n = 1; n <= 10; n++) { assert.ok(eq(xs[n - 1], add(al, mul(sub(a1, al), pk)))); pk = mul(pk, p); }
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-induction');
testPractice(chapter, {
  'ind-compute': () => String(make(1, x => 2 * x + 1, 6)[5]),
  'ind-periodic': () => String(make(6, x => (x % 2 === 0 ? x / 2 : x + 5), 100)[99]),
  'ind-backward': () => {
    /* 1 부터 1000 까지 모든 첫째항을 앞으로 돌려 a₆ = 1 인 것만 모은다 */
    const ok = [];
    for (let a1 = 1; a1 <= 1000; a1++) if (make(a1, collatz, 6)[5] === 1) ok.push(a1);
    assert.deepEqual(ok, [4, 5, 32]);
    return String(ok.reduce((s, x) => s + x, 0));
  },
  'ind-difference': () => String(make(2, (x, n) => x + 2 * n, 10)[9]),
  'ind-ratio': () => show(make(Q(3), (x, n) => mul(x, Q(n + 2, n)), 10)[9]),
  'ind-recognize': () => {
    const xs = [2, 5];
    for (let k = 2; k < 20; k++) xs.push(2 * xs[k - 1] - xs[k - 2]);
    return String(xs[19]);
  },
  'ind-proof': () => {
    /* (가) = 다음에 더하는 항 (k+1)(k+1)!, (나) = (가)를 더한 뒤 (k+1)! 의 계수 */
    const f = k => BigInt(k + 1) * fact(k + 1);
    const g = k => ((fact(k + 1) - 1n + f(k)) + 1n) / fact(k + 1);
    for (let k = 1; k <= 10; k++) assert.equal(g(k), BigInt(k + 2));
    return String(f(2) + g(3));
  },
  'ind-start': () => {
    /* n ≥ m 인 모든 n(200 까지 확인)에서 성립하는 가장 작은 m */
    for (let m = 1; m <= 50; m++) {
      let all = true;
      for (let n = m; n <= 200 && all; n++) all = 2n ** BigInt(n) > BigInt(n * n);
      if (all) return String(m);
    }
    return null;
  },
  'ind-beyond-char': () => {
    const xs = [1, 3];
    for (let k = 2; k < 10; k++) xs.push(3 * xs[k - 1] - 2 * xs[k - 2]);
    assert.equal(xs[9], 2 ** 10 - 1);
    return String(xs[9]);
  },
  'ind-beyond-fixed': () => show(make(Q(5), x => add(mul(Q(1, 2), x), Q(3)), 5)[4])
});
