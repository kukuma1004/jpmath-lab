/* 결투 화면 검사: 문제마다 장전 방식과 그림이 제대로 나오는가, 보스 그림과 페이지가 갖춰졌는가.
   문제 하나마다 두 크기(휴대폰, PC)로 겨누는 그림과 풀이 그림을 그려 본다. */
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), { load, roster, ROOT } = require('./boss-duel-dom.js');
const g = load(), B = g.JPBank.banks, only = process.argv[2], N = Number(process.env.JP_DUEL_N || 8), I = g.JPDuelInput, read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// 1. 보기 읽기
for (const [t, n, d, unit] of [['$-\\dfrac{3}{4}$', -3, 4, ''], ['$\\dfrac{3\\pi}{2}$', 3, 2, '\\pi'], ['$-\\pi$', -1, 1, '\\pi'], ['$270^{\\circ}$', 270, 1, '^{\\circ}'], ['$2\\sqrt{3}$', 2, 1, '\\sqrt{3}'], ['제16항', 16, 1, ''], ['2개', 2, 1, '']]) { const r = I.read(t); assert.ok(r && r.n === n && r.d === d && r.unit === unit, '보기를 잘못 읽는다: ' + t) }
for (const t of ['$y=3x-6$', '$0.4772$', '제3사분면', '$x\\ge 1$', '유리화']) assert.equal(I.read(t), null, '수가 아닌 보기다: ' + t);

// 2. 꼴마다 장전과 그림
let made = 0; const cur = [], spy = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => { const n = /Text$/.test(k) ? a.slice(1, 3) : a; if (['moveTo', 'lineTo', 'arc', 'fillRect', 'fillText', 'strokeText', 'rect'].includes(k) && n.some(v => typeof v === 'number' && !Number.isFinite(v))) cur.push(k) }, set: (t, k, v) => (t[k] = v, true) }), ink = { me: '', good: '', bg: '', red: '', boss: '', grid: '', axis: '', label: '' };
for (const s in B) { if (only && s !== only) continue; for (const id in B[s]) for (const lv of ['basic', 'applied', 'deep']) for (let i = 0; i < N; i++) {
  const r = g.JPBank.make(s, id, lv, {}), Q = I.load(r), say = m => `${m}: ${r.kind} ${r.equation} | ${r.prompt} | ${r.correct}`; made++;
  if (Q.input === 'num') {
    assert.ok(I.equal(Q, Q.frac[0] * 3, Q.frac[1] * 3), say('약분하지 않은 정답도 받아야 한다'));
    Q.reads.forEach((x, k) => { if (r.choices[k] !== r.correct) { assert.ok(!I.equal(Q, x.n, x.d), say('오답이 정답으로 통한다')); assert.ok(!(r.why && r.why[r.choices[k]]) || Q.why(x.n / x.d), say('적어 둔 까닭을 못 찾는다')) } });
    if (Q.mode === 'drag') { assert.ok(Q.answer >= Q.min && Q.answer <= Q.max && Q.answer % Q.step === 0, say('끌어서 맞출 수 없다')); assert.notEqual(Q.start, Q.answer, say('처음부터 정답에 놓여 있다')); assert.ok((Q.max - Q.min) / Q.step >= 5, say('눈금이 너무 적다')) }
  } else { assert.equal(Q.cards.length, 4); assert.equal(Q.cards.filter(Q.cardOk).length, 1, say('카드 정답은 하나다')) }
  for (const F of [{ x: 0, y: 0, w: 340, h: 130 }, { x: 20, y: 160, w: 750, h: 420 }]) {
    const S = Q.scene, v = S.view(F), val = Q.mode === 'drag' ? Q.start : Q.input === 'num' ? Q.values.find(x => x !== Q.answer) ?? null : null; cur.length = 0;
    S.grid(spy, v, ink); S.aim(spy, v, val, ink, 1, 3, null); S.aim(spy, v, null, ink, 1, 3, null); for (const p of [.01, .5, 1]) for (const ok of [true, false]) S.reveal(spy, v, val, p, ink, ok, null);
    const [x, y] = S.core(v); assert.ok(x >= F.x - 1 && x <= F.x + F.w + 1 && y >= F.y - 1 && y <= F.y + F.h + 1, say('핵이 화면 밖에 있다')); for (const ok of [true, false]) assert.ok(S.path(v, val, ok).flat().every(Number.isFinite), say('총알 길')); assert.deepEqual(cur, [], say('그림에 숫자가 아닌 값'));
  }
} }

// 3. 보스 예순둘의 그림과 약점 자리
for (const b of roster(g.JPBank)) {
  const r = g.JPDuelRigs[b.id]; assert.ok(r, '그림 자리가 없다: ' + b.id); const f = path.join(ROOT, '보스전/결투', r.src); assert.ok(fs.existsSync(f), '그림이 없다: ' + f); assert.ok(fs.statSync(f).size < 420e3, '그림이 너무 크다: ' + f);
  assert.equal(r.weak.length, 3); for (const [x, y] of [r.eye, r.muzzle, r.chest, ...r.weak]) assert.ok(x >= 0 && x <= r.w && y >= 0 && y <= r.h, '자리가 그림 밖이다: ' + b.id);
  if (b.cfg.stages) { assert.equal(r.relics.length, 3, '유물은 관문마다 하나: ' + b.id); for (const [x, y] of r.relics) assert.ok(x > r.rr * .5 && x < r.w - r.rr * .5 && y > 0 && y < r.h, '유물이 그림 밖이다: ' + b.id) }
}

// 4. 페이지
for (const [f, bank] of [['대수/연산스킬.html', 'algebra'], ['확률과통계/연산스킬.html', 'statistics'], ['미적분1/미적분1_계산스킬.html', 'calculus']]) {
  const h = read(f), at = ['문제은행/core.js', `문제은행/${bank}.js`, '결투/tex.js', '결투/scenes.js', '결투/input.js', '결투/rigs.js', '결투/duel.js'].map(x => h.indexOf(x + '?v=')); assert.ok(at.every((x, i) => x > 0 && (!i || x > at[i - 1])), f + ': 결투 파일이 빠졌거나 순서가 다르다.'); assert.match(h, /문제은행\/bank\.css\?v=/, f + ': 5문제·60초가 쓰는 글자 모양 bank.css 가 빠졌다.');
  const v = new Set([...h.matchAll(/결투\/[\w-]+\.js\?v=(\d+)/g)].map(m => m[1])); assert.equal(v.size, 1, f + ': 결투 파일의 버전은 함께 올린다.'); assert.doesNotMatch(h, /boss-engine\.js/, f + ': 예전 엔진은 기하만 쓴다.');
}
assert.match(read('subject-expansion.js'), /window\.JPDuel\.create\(/); assert.match(read('미적분1/미적분1_계산스킬.js'), /window\.JPDuel\.create\(/); assert.match(read('기하/기하_내신스킬.html'), /boss-engine\.js/);
console.log(`결투 화면 검사 통과: 문제 ${made}개, 보스 62종`);
