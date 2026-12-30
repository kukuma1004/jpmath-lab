/* 보스를 진짜 엔진으로 싸워 본다(화면 없이).
   대수·확통 보스 28종은 한 방 크기가 설정에서 빠져 체력이 NaN 이 되는 바람에,
   모든 문제를 맞혀도 이길 수 없었다. 문제만 검산해서는 이런 고장이 안 보인다.
   그래서 세 학생을 앉혀 끝까지 싸우게 한다.
     다 아는 학생   모두 맞힌다. 주어진 풀이 시간의 85%를 쓴다 → 반드시 이긴다
     아는 학생      한 문제 틀린다 → 반드시 이긴다
     찍는 학생      아무거나 바로 누른다 → 이기지 못한다
   인자로 과목을 고를 수 있다: node tests/boss-arena.test.js algebra */
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const { play } = require('./boss-arena-sim.js'), bank = require('./boss-bank-load.js');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const only = process.argv[2], GUESS = Number(process.env.JP_ARENA_N || 25);

const box = { window: {}, Math }; vm.runInNewContext(read('subject-expansion-data.js'), box);
const D = box.window.JPSubjectExpansion;
const calc = read('미적분1/미적분1_계산스킬.js').replace(/\r\n/g, '\n');
const cut = (a, b) => { const i = calc.indexOf(a), j = calc.indexOf(b, i); assert.ok(i >= 0 && j > i, '못 찾음: ' + a); return calc.slice(i, j + b.length) };
const c2 = {}; vm.runInNewContext(cut('  const UNIT_MEMBERS={', '\n  };') + '\n' + cut('  const BOSS_V2_CONFIGS={', '\n  };').replace('const BOSS_V2_CONFIGS', 'CFG'), c2);

const list = [];
for (const s of ['algebra', 'statistics']) for (const t of D.subjects[s].topics) list.push({ subject: s, id: t.id, cfg: D.bossConfig(s, t.id), members: t.members });
for (const id of Object.keys(c2.CFG)) list.push({ subject: 'calculus', id, cfg: c2.CFG[id], members: c2.CFG[id].unitOf });
assert.equal(list.length, 59, '세 과목 보스는 모두 쉰아홉이다.');

const make = b => (lv, st) => b.members ? bank.mixed(b.subject, b.members, lv, st)
  : b.cfg.mechanic === 'sniper-lock' ? bank.make('calculus', 'boss_sniper', lv, st)
  : b.cfg.mechanic === 'product-blades' ? bank.make('calculus', 'boss_product', lv, st)
  : bank.make(b.subject, b.id, lv, b.cfg.mechanic === 'side-switch' ? { side: st.nextSide } : st);

let battles = 0, lucky = 0, guesses = 0;
for (const b of list) {
  if (only && b.subject !== only) continue;
  for (const lv of ['basic', 'applied', 'deep']) {
    const api = () => ({ config: b.cfg, level: () => lv, pace: bank.pace, makeBossQuestion: make(b) }), P = bank.pace[lv] * .85, name = `${b.cfg.name}(${b.id}, ${lv})`;
    const all = play(api(), q => q.correct, () => P);
    assert.ok(all.win, `${name}: 다 맞혔는데 못 이겼다. 남은 체력 ${all.hp}, 푼 문제 ${all.asked}`);
    let k = 0;
    const one = play(api(), q => ++k === 3 ? q.choices.find(c => c !== q.correct) : q.correct, () => P * .85);
    assert.ok(one.win, `${name}: 한 문제 틀렸다고 못 이긴다. 남은 체력 ${one.hp}`);
    battles += 2;
    for (let i = 0; i < GUESS; i++) { guesses++; if (play(api(), q => q.choices[Math.floor(Math.random() * 4)], () => 1).win) lucky++ }
  }
}
assert.ok(lucky / guesses < .01, `아무거나 눌러도 이긴다: ${guesses}판 가운데 ${lucky}판`);
console.log(`보스전 실전 검사 통과: ${battles}판 모두 승리, 찍기 ${guesses}판 가운데 ${lucky}판 승리`);
