/* 보스전 문제은행 검산: 대수·확률과 통계·미적분Ⅰ 의 모든 유형을 많이 뽑아
   1. 화면에 보이는 식과 발문만으로 다시 풀어, 맞는 보기가 딱 하나이고 그것이 정답인지
   2. 네 보기의 값이 서로 다른지(꼴만 다르고 값이 같은 보기가 없는지)
   3. 해설의 등식이 맞고, 끝에 정답과 어긋나는 값을 말하지 않는지
   4. 수식이 KaTeX 로 오류 없이 그려지는지, 쓰면 안 되는 말이 없는지 본다.
   JP_BANK_N 으로 표본 수를, 인자로 과목을 고른다: node tests/boss-bank.test.js calculus */
'use strict';
const assert = require('node:assert/strict'), path = require('path');
const ROOT = path.join(__dirname, '..');
const S = require('./boss-bank-solver.js'), katex = require(path.join(ROOT, 'vendor/katex/katex.min.js'));
const N = Number(process.env.JP_BANK_N || 120), only = process.argv[2], onlyId = process.argv[3];

const Bank = require('./boss-bank-load.js');

const seenTex = new Set();
function drawable(s, where, raw) {
  const parts = raw ? [s] : S.maths(s);
  if (!raw) {
    assert.equal((s.match(/\$/g) || []).length % 2, 0, `${where}: $ 짝이 안 맞는다 ${s}`);
    assert.doesNotMatch(s.replace(/\$[^$]+\$/g, ''), /[\\^_{}]|undefined|NaN|null|Infinity/, `${where}: 글 속에 수식 조각이 있다 ${s}`);
  }
  for (const t of parts) {
    assert.doesNotMatch(t, /undefined|NaN|Infinity|\[object|--|\+-|\+\+|(?<![\d.])1[a-z](?![a-z])|(?<!\d)0[a-z]/, `${where}: 어색한 식 ${t}`);
    if (seenTex.has(t)) continue; seenTex.add(t);
    try { katex.renderToString(t, { throwOnError: true, strict: false }) } catch (e) { assert.fail(`${where}: 그려지지 않는 식 ${t} — ${e.message}`) }
  }
}
const plain = c => c.replace(/^\$|\$$/g, '');
const valueOf = c => { try { return S.ev(plain(c)) } catch (_) { return null } };
// 해설 속 a=b=c 가운데 글자가 없는 것끼리 값이 같은지
function chains(s, where) {
  for (const t of S.maths(s)) {
    if (/\\(?:le|ge|ne|to|begin|text|int|sum|lim|left\\\[|cdots|approx|Rightarrow|times\\infty)|[<>,:]|\\approx/.test(t)) continue;
    const v = t.split('=').map(z => { try { return S.ev(z) } catch (_) { return null } }).filter(z => z !== null && Number.isFinite(z));
    for (let i = 1; i < v.length; i++) assert.ok(S.near(v[i], v[0], 2e-3), `${where}: 해설의 등식이 틀렸다 ${t}`);
  }
}
const BAN = { calculus: /변곡|이계도|연쇄법칙|합성함수|몫의 미분|\\sin|\\cos|\\ln|e\^/, algebra: /미분|적분|극한/, statistics: /원순열|미분|적분|모비율/ };

let total = 0; const fails = new Map();
for (const sub of Object.keys(Bank.banks)) {
  if (only && only !== sub) continue;
  const solve = require(`./boss-bank-${sub}.js`), met = new Set();
  for (const id of Object.keys(Bank.banks[sub])) {
    if (onlyId && !id.includes(onlyId)) continue;
    for (const level of ['basic', 'applied', 'deep']) {
      const state = {};
      const kinds = Bank.banks[sub][id][level].length;
      for (let i = 0; i < N * Math.max(1, kinds); i++) {
        if (/^boss_/.test(id)) { state.sniperLock = i % 3; state.nextBlade = i % 2 ? 'right' : 'left' }
        const q = Bank.make(sub, id, level, state), where = `${sub}/${id}/${level}/${q.kind}`; met.add(q.kind); total++;
        try {
          assert.equal(q.choices.length, 4); assert.equal(new Set(q.choices).size, 4, '같은 보기'); assert.ok(q.choices.includes(q.correct), '정답이 보기에 없다');
          assert.ok(q.prompt && q.equation && q.explanation && q.type, '빈 칸');
          const f = solve[q.kind]; assert.ok(f, '검산식이 없다: ' + q.kind);
          const r = f(q);
          let ok;
          if (typeof r === 'function') ok = q.choices.filter(r);
          else {
            assert.ok(typeof r === 'number' && Number.isFinite(r), '검산값 ' + r);
            const v = q.choices.map(valueOf); assert.ok(v.every(z => z !== null), '숫자로 읽을 수 없는 보기');
            for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) assert.ok(Math.abs(v[a] - v[b]) > 1e-9, '값이 같은 보기');
            const gap = Math.min(...v.filter((_, k) => q.choices[k] !== q.correct).map(z => Math.abs(z - r)));
            ok = q.choices.filter((_, k) => Math.abs(v[k] - r) <= Math.min(2e-3 * (1 + Math.abs(r)), gap / 20 + 1e-12)); q.solved = r;
          }
          assert.ok(ok.length === 1 && ok[0] === q.correct, `다시 푼 답 ${typeof r === 'number' ? r : JSON.stringify(ok)} ≠ 적힌 답 ${q.correct}`);
          drawable(q.equation, where, true); [q.prompt, q.explanation, ...q.choices, ...Object.values(q.why)].forEach(s => drawable(s, where));
          chains(q.explanation, where);
          for (const k of Object.keys(q.why)) assert.ok(q.choices.includes(k) && k !== q.correct, '이유가 붙은 보기가 없다');
          assert.doesNotMatch(q.equation + q.prompt + q.explanation + Object.values(q.why).join(), BAN[sub], '교육과정 밖의 말');
          assert.doesNotMatch(q.explanation, /[①②③④]|[1-4]번 보기/, '해설이 보기 번호를 말한다');
        } catch (e) {
          const k = where + ' :: ' + e.message.split('\n')[0]; const z = fails.get(q.kind) || { n: 0, k, q }; z.n++; fails.set(q.kind, z);
        }
      }
    }
  }
  if (!onlyId) for (const k of Object.keys(solve)) if (!met.has(k)) console.log(`(안 나온 유형 ${sub}/${k})`);
}
for (const [kind, { n, k, q }] of fails) console.log(`✗ ${kind} ${n}번  ${k}\n    식 ${q.equation}\n    발문 ${q.prompt}\n    보기 ${q.choices.join(' , ')}\n    해설 ${q.explanation}`);
if (fails.size) { console.error(`문제은행 검산 실패: ${fails.size}유형`); process.exit(1) }
console.log(`문제은행 검산 통과: ${only || '세 과목'} ${total}문제를 다시 풀어 모두 일치`);
