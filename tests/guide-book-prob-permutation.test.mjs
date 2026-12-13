/* 수학 풀이 지침서(책판) 확률과 통계 1단원 「중복순열과 같은 것이 있는 순열」의 성질과 연습 답을 다시 센다.
   공식을 다시 쓰지 않고, 가능한 배열을 모두 만들어 조건에 맞는 것을 하나씩 센다.
   실행: node --test tests/guide-book-prob-permutation.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

/* 길이 r, 각 자리 0 … n−1 인 모든 수열 */
function* tuples(n, r) {
  const a = Array(r).fill(0);
  for (;;) {
    yield a.slice();
    let i = r - 1;
    while (i >= 0 && a[i] === n - 1) a[i--] = 0;
    if (i < 0) return;
    a[i]++;
  }
}
/* 서로 다른 배열(중복 제거)을 모두: 같은 것이 섞인 나열 */
function distinctPerms(items) {
  const out = new Set();
  const rec = (rest, cur) => {
    if (!rest.length) { out.add(cur.join('')); return; }
    const used = new Set();
    rest.forEach((x, i) => { if (used.has(x)) return; used.add(x); rec([...rest.slice(0, i), ...rest.slice(i + 1)], [...cur, x]); });
  };
  rec(items, []);
  return [...out];
}
const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, k) => fact(n) / (fact(k) * fact(n - k));
const count = (it, pred = () => true) => { let c = 0; for (const x of it) if (pred(x)) c++; return c; };

/* ================== 성질 ================== */

test('중복순열: 길이 r, n 가지 → nʳ', () => {
  for (let n = 1; n <= 5; n++) for (let r = 1; r <= 5; r++) assert.equal(count(tuples(n, r)), n ** r);
});

test('빈 상자 없이: 3ʳ − 3·2ʳ + 3', () => {
  for (let r = 1; r <= 8; r++) assert.equal(count(tuples(3, r), t => new Set(t).size === 3), 3 ** r - 3 * 2 ** r + 3);
});

test('같은 것이 있는 순열: n!/(p!q!r!)', () => {
  for (const w of ['AAB', 'AABB', 'AABBB', 'AABBBC', 'ABCCDDD', 'AAAABBC']) {
    const cnt = {}; for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1;
    assert.equal(distinctPerms([...w]).length, Object.values(cnt).reduce((s, k) => s / fact(k), fact(w.length)));
  }
});

test('순서가 정해진 k 개: n!/k!', () => {
  for (let n = 3; n <= 7; n++) for (let k = 2; k <= Math.min(4, n); k++) {
    const letters = 'abcdefg'.slice(0, n).split('');
    const all = distinctPerms(letters);
    const ok = all.filter(s => { const pos = letters.slice(0, k).map(ch => s.indexOf(ch)); return pos.every((x, i) => i === 0 || pos[i - 1] < x); });
    assert.equal(ok.length, fact(n) / fact(k));
  }
});

test('최단 경로 = (m+n)!/(m!n!) (격자를 한 칸씩 따라가 센다)', () => {
  const paths = (m, n) => { const d = Array.from({ length: m + 1 }, () => Array(n + 1).fill(1)); for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = d[i - 1][j] + d[i][j - 1]; return d[m][n]; };
  for (let m = 0; m <= 7; m++) for (let n = 0; n <= 7; n++) assert.equal(paths(m, n), C(m + n, n));
});

test('지름길: 원순열 (n−1)!, 똑같은 상자 분할 = 빈 상자 없는 분배 ÷ k!', () => {
  /* 원순열: 일렬 배열을 회전으로 같은 것끼리 모아 대표 하나씩 */
  for (let n = 2; n <= 6; n++) {
    const reps = new Set(distinctPerms('ABCDEF'.slice(0, n).split('')).map(s => { const rots = []; for (let i = 0; i < n; i++) rots.push(s.slice(i) + s.slice(0, i)); return rots.sort()[0]; }));
    assert.equal(reps.size, fact(n - 1));
  }
  for (let n = 3; n <= 7; n++) {
    const onto = count(tuples(3, n), t => new Set(t).size === 3);
    /* 상자 이름을 지운 나눔: 각 원소가 속한 묶음을 묶음의 첫 등장 순서로 다시 번호 매김 */
    const parts = new Set();
    for (const t of tuples(3, n)) { if (new Set(t).size < 3) continue; const map = new Map(); parts.add(t.map(x => (map.has(x) ? map.get(x) : (map.set(x, map.size), map.size - 1))).join('')); }
    assert.equal(parts.size, onto / 6);
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('prob-permutation');
testPractice(chapter, {
  'perm-repeat': () => String(count(tuples(3, 4))),
  'perm-digits': () => String(count(tuples(4, 4), t => t[0] !== 0 && t[3] % 2 === 0)),
  'perm-onto': () => String(count(tuples(3, 4), t => new Set(t).size === 3)),
  'perm-same': () => String(distinctPerms([...'AABBBC']).length),
  'perm-order': () => String(distinctPerms([...'abcdef']).filter(s => s.indexOf('a') < s.indexOf('b') && s.indexOf('b') < s.indexOf('c')).length),
  'perm-apart': () => String(distinctPerms([...'aaabbcc']).filter(s => !s.includes('cc')).length),
  'perm-path': () => {
    /* → 5개, ↑ 3개의 모든 나열을 걸어 보며 (2,1) 을 지나는지 */
    let total = 0, avoid = 0;
    for (const s of distinctPerms([...'RRRRRUUU'])) {
      total++;
      let x = 0, y = 0, hit = false;
      for (const ch of s) { ch === 'R' ? x++ : y++; if (x === 2 && y === 1) hit = true; }
      if (!hit) avoid++;
    }
    assert.equal(total, 56);
    return String(avoid);
  },
  'perm-beyond-circular': () => {
    const reps = new Set();
    for (const s of distinctPerms([...'ABCDEF'])) {
      const n = s.length, i = s.indexOf('A'), j = s.indexOf('B');
      if (!(Math.abs(i - j) === 1 || Math.abs(i - j) === n - 1)) continue;
      const rots = []; for (let k = 0; k < n; k++) rots.push(s.slice(k) + s.slice(0, k));
      reps.add(rots.sort()[0]);
    }
    return String(reps.size);
  },
  'perm-beyond-partition': () => {
    const parts = new Set();
    for (const t of tuples(3, 5)) { if (new Set(t).size < 3) continue; const map = new Map(); parts.add(t.map(x => (map.has(x) ? map.get(x) : (map.set(x, map.size), map.size - 1))).join('')); }
    return String(parts.size);
  }
});
