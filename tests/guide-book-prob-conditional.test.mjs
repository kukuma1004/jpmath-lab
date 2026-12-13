/* 수학 풀이 지침서(책판) 확률과 통계 5단원 「조건부확률」의 성질과 연습 답을 다시 구한다.
   같은 정도로 일어나는 경우(주사위·공·사람·제품)를 모두 나열하고 조건을 만족하는 것만 남겨 센다.
   실행: node --test tests/guide-book-prob-conditional.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

/* 조건 cond 를 만족하는 것들 중 target 을 만족하는 비율 */
const given = (S, cond, target) => { const A = S.filter(cond); return Q(BigInt(A.filter(target).length), BigInt(A.length)); };
/* 사람 수를 [특성, 명수] 로 받아 펼친다 */
const people = groups => groups.flatMap(([o, k]) => Array.from({ length: k }, () => ({ ...o })));

/* ================== 성질 ================== */

test('P(B|A) = P(A∩B)/P(A) 와 원인 찾기의 비 (무작위 유한 표본공간)', () => {
  const { rnd: rng } = makeRng();
  for (let t = 0; t < 200; t++) {
    const S = Array.from({ length: 30 }, () => ({ a: rng() < 0.5, b: rng() < 0.4, h: Math.floor(rng() * 3) }));
    if (!S.some(x => x.a) || !S.some(x => x.b)) continue;
    const P = f => Q(BigInt(S.filter(f).length), BigInt(S.length));
    assert.ok(eq(given(S, x => x.a, x => x.b), div(P(x => x.a && x.b), P(x => x.a))));
    /* 원인 h 가 셋: P(h=k | b) = P(h=k)P(b|h=k) / Σ */
    const parts = [0, 1, 2].filter(k => S.some(x => x.h === k)).map(k => mul(P(x => x.h === k), given(S, x => x.h === k, x => x.b)));
    const total = parts.reduce(add, Q(0n));
    [0, 1, 2].filter(k => S.some(x => x.h === k)).forEach((k, i) => assert.ok(eq(given(S, x => x.b, x => x.h === k), div(parts[i], total))));
  }
});

test('P(Aᶜ|B) = 1 − P(A|B) 이지만 P(A|Bᶜ) 는 그렇지 않을 수 있다', () => {
  const S = people([[{ a: 1, b: 1 }, 3], [{ a: 0, b: 1 }, 2], [{ a: 1, b: 0 }, 1], [{ a: 0, b: 0 }, 4]]);
  assert.ok(eq(given(S, x => x.b, x => !x.a), sub(Q(1n), given(S, x => x.b, x => x.a))));
  assert.ok(!eq(given(S, x => !x.b, x => x.a), sub(Q(1n), given(S, x => x.b, x => x.a))));
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-conditional');
testPractice(chapter, {
  'cond-shrink': () => {
    const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push([a, b]);
    return show(given(S, ([a, b]) => a + b === 8, ([a, b]) => a % 2 === 0 && b % 2 === 0));
  },
  'cond-table': () => {
    const S = people([[{ sex: '남', bus: 1 }, 12], [{ sex: '남', bus: 0 }, 10], [{ sex: '여', bus: 1 }, 9], [{ sex: '여', bus: 0 }, 9]]);
    assert.equal(S.length, 40);
    return show(given(S, x => x.bus, x => x.sex === '여'));
  },
  'cond-with-union': () => {
    /* 표본공간 12 칸: A∩B 1, A만 5, B만 3, 둘 다 아님 3 → P(A)=6/12, P(B)=4/12, P(A∪B)=9/12 */
    const S = people([[{ a: 1, b: 1 }, 1], [{ a: 1, b: 0 }, 5], [{ a: 0, b: 1 }, 3], [{ a: 0, b: 0 }, 3]]);
    const P = f => Q(BigInt(S.filter(f).length), BigInt(S.length));
    assert.ok(eq(P(x => x.a), Q(1n, 2n)) && eq(P(x => x.b), Q(1n, 3n)) && eq(P(x => x.a || x.b), Q(3n, 4n)));
    return show(given(S, x => x.a, x => x.b));
  },
  'cond-atleast': () => {
    const S = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) S.push([a, b]);
    assert.equal(S.filter(([a, b]) => a === 6 || b === 6).length, 11);
    return show(given(S, ([a, b]) => a === 6 || b === 6, ([a, b]) => a + b >= 10));
  },
  'cond-tree': () => {
    /* 주사위 6 × 공 5 = 30 가지가 같은 정도로 일어난다 */
    const bags = { A: 'WWBBB', B: 'WWWWB' }, S = [];
    for (let d = 1; d <= 6; d++) for (let i = 0; i < 5; i++) { const bag = d <= 2 ? 'A' : 'B'; S.push({ bag, ball: bags[bag][i] }); }
    return show(given(S, x => x.ball === 'W', x => x.bag === 'A'));
  },
  'cond-count': () => {
    const S = people([[{ ill: 1, pos: 1 }, 40], [{ ill: 1, pos: 0 }, 10], [{ ill: 0, pos: 1 }, 95], [{ ill: 0, pos: 0 }, 855]]);
    assert.equal(S.length, 1000);
    return show(given(S, x => x.pos, x => x.ill));
  },
  'cond-beyond-bayes': () => {
    const S = people([[{ f: 'A', bad: 1 }, 5], [{ f: 'A', bad: 0 }, 495], [{ f: 'B', bad: 1 }, 6], [{ f: 'B', bad: 0 }, 294], [{ f: 'C', bad: 1 }, 6], [{ f: 'C', bad: 0 }, 194]]);
    return show(given(S, x => x.bad, x => x.f === 'C'));
  },
  'cond-beyond-odds': () => {
    /* 10000 명: 환자 500 명(두 번 다 양성 0.8², 나머지는 아님), 환자 아님 9500 명(두 번 다 양성 0.1²) */
    const S = people([[{ ill: 1, pp: 1 }, 320], [{ ill: 1, pp: 0 }, 180], [{ ill: 0, pp: 1 }, 95], [{ ill: 0, pp: 0 }, 9405]]);
    assert.equal(S.length, 10000);
    return show(given(S, x => x.pp, x => x.ill));
  }
});
