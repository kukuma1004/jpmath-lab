/* 수식이 분수로 조판되는지 본다.

   jp-math-render.js 는 문제 생성기가 쓰는 (분자)/(분모) 표기를 KaTeX 의
   \dfrac 으로 바꾼다. 규칙이 못 잡는 모양이 있으면 화면에 / 가 그대로
   남는다 — 학생 눈에는 그냥 틀린 식이다.

   이 파일이 잡아 낸 것:
     · √(25x²−4x)/(4x−1)   무한비의 거신 심화 — 전 문제
     · |x−2|/(x−2)          양면의 경계자 응용 — 전 문제
     · (x²−4)/|x−2|         양면의 경계자 심화 — 전 문제
     · (f(2+h)−f(2))/h      차분몫의 원형 — 전 난이도 전 문제

   새 보스를 만들면 그 식도 여기를 지나가므로, 분수가 안 잡히면
   보스를 붙이는 시점에 바로 실패한다. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const N = Number(process.env.JP_TEX_N || 300);

// ── 렌더러에서 toTex 만 떼어낸다 ────────────────────────────────────
function loadToTex() {
  const lines = fs.readFileSync(path.join(ROOT, 'jp-math-render.js'), 'utf8').split(/\r?\n/);
  const at = (p) => {
    const i = lines.findIndex((l) => l.startsWith(p));
    if (i < 0) throw new Error('못 찾음: ' + p);
    return i;
  };
  const start = at('  function toTex');
  let end = -1;
  for (let i = start + 1; i < lines.length; i += 1) if (lines[i] === '  }') { end = i; break }
  const supStart = at('  const superMap');
  let supEnd = supStart;
  for (let i = supStart; i < lines.length; i += 1) if (/\};?$/.test(lines[i])) { supEnd = i; break }
  const code = lines.slice(supStart, supEnd + 1).join('\n') + '\n'
    + lines.slice(start, end + 1).join('\n') + '\nglobalThis.toTex = toTex;';
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: 'jp-math-render.js' });
  return ctx.toTex;
}

const toTex = loadToTex();
const bank = require('./boss-bank-load.js');

// 조판된 LaTeX 안에 분수가 되지 못한 / 가 남았는지 본다.
// 이미 \dfrac 이 된 부분은 지우고 나서 확인한다.
function leftoverSlash(tex) {
  let t = tex;
  for (let i = 0; i < 6; i += 1) t = t.replace(/\\dfrac\{[^{}]*\}\{[^{}]*\}/g, '');
  return /\//.test(t);
}

/* 새 문제은행은 처음부터 LaTeX 로 적는다. 어림 조판을 거치지 않으므로
   여기서는 \dfrac 으로 쓰지 않은 / 가 수식 안에 남았는지만 본다. */
const bad = new Map();
for (const subject of Object.keys(bank.banks)) for (const id of Object.keys(bank.banks[subject]))
  for (const lv of ['basic', 'applied', 'deep']) for (let i = 0; i < N; i += 1) {
    const q = bank.make(subject, id, lv, {});
    const why = Object.values(q.why || {});
    for (const tex of [q.equation, ...[q.prompt, q.explanation, ...q.choices.map(String), ...why].flatMap(t => [...t.matchAll(/\$([^$]+)\$/g)].map(m => m[1]))])
      // 분수 안의 σ/√n 만은 한 줄로 적는다. 분수를 겹치면 휴대폰에서 읽을 수 없다.
      if (tex && leftoverSlash(tex.replace(/[\w.]+\/\\sqrt\{n\}/g, ''))) bad.set(`${id}(${lv}) · "${tex}"`, tex);
  }

// 한번 고친 네 가지가 다시 깨지지 않는지 못박아 둔다.
const MUST_BE_FRACTION = [
  'lim x→−∞  √(25x²−4x)/(4x−1)',
  '|x−2|/(x−2)',
  '(x²−4)/|x−2|',
  'lim h→0  (f(2+h)−f(2))/h',
  '(x²−5x+6)/(x²−9)',
  'lim x→3  (1/x−1/3)/(x−3)'
];
for (const s of MUST_BE_FRACTION) {
  const tex = toTex(s);
  assert.ok(/\\dfrac/.test(tex), `분수로 조판돼야 한다: ${s}\n  → ${tex}`);
  assert.ok(!leftoverSlash(tex), `조판 안 된 / 가 남았다: ${s}\n  → ${tex}`);
}

assert.equal(bad.size, 0, '분수로 조판되지 않은 식이 있다:\n\n'
  + [...bad].map(([k, v]) => `${k}\n    → ${v}`).join('\n\n') + '\n');

console.log(`수식 조판 검사 통과 — 난이도마다 ${N}문제씩`);
