/* 보스를 진짜 결투 엔진으로 끝까지 싸워 본다(화면 없이). 문제만 검산해서는 전투 고장이 안 보인다.
     다 아는 학생   모두 맞힌다. 주어진 시간의 85%를 쓰고 막기는 한 번도 못 한다 → 반드시 이긴다
     아는 학생      한 문제 틀리고 막지도 못한다 → 반드시 이긴다
     찍는 학생      그 단원에서 나왔던 답을 외워 쏘고, 모든 반격을 완벽하게 막는다 → 거의 이기지 못한다
   인자로 과목을 고를 수 있다: node tests/boss-arena.test.js algebra */
'use strict';
const assert = require('node:assert/strict'), { load, roster, fight, bad } = require('./boss-duel-dom.js'), g = load(), only = process.argv[2], N = Number(process.env.JP_ARENA_N || 5);
const list = roster(g.JPBank); assert.equal(list.length, 62, '세 과목 보스는 모두 예순둘이다(최종 보스 셋 포함).');
const right = Q => Q.mode === 'card' ? Q.cards.findIndex(Q.cardOk) : { n: Q.frac[0], d: Q.frac[1] };
const wrong = Q => Q.mode === 'card' ? Q.cards.findIndex(c => !Q.cardOk(c)) : Q.mode === 'drag' ? { n: Q.answer + Q.step > Q.max ? Q.answer - Q.step : Q.answer + Q.step, d: 1 } : { n: Q.frac[0] + Q.frac[1], d: Q.frac[1] };
let sure = 0, lucky = 0, tries = 0;
for (const b of list) {
  if (only && b.subject !== only) continue; const seen = {};
  for (const lv of ['basic', 'applied', 'deep']) {
    const name = `${b.cfg.name}(${b.id}, ${lv})`, need = b.cfg.stages ? 16 : b.cfg.unitOf ? 12 : 8;
    const all = fight(g, b, lv, { answer: Q => { if (Q.frac) (seen[Q.kind] ||= []).push(Q.frac); return right(Q) }, wait: .85, draw: lv === 'applied' });
    assert.ok(all.win, `${name}: 다 맞혔는데 못 이겼다. 체력 ${all.hp}`); assert.equal(all.asked, need, `${name}: 이기는 데 필요한 문제 수`);
    if (b.cfg.stages) { // 관문마다 그 대단원 문제만, 마지막은 전 범위
      const from = []; fight(g, Object.assign({}, b, { make: (l, st) => { const q = b.make(l, st); from.push([st.stage, q.from]); return q } }), lv, { answer: right, wait: .1 });
      for (const [s, id] of from) assert.ok(b.cfg.stages[s].members.includes(id), `${name}: ${s + 1}관문에 다른 단원 문제가 나온다: ${id}`); assert.equal(new Set(from.map(x => x[0])).size, 4, `${name}: 관문 넷을 모두 거쳐야 한다.`);
      assert.deepEqual([...new Set(b.cfg.stages.slice(0, 3).flatMap(s => s.members))].sort(), [...b.cfg.stages[3].members].sort(), `${name}: 마지막 관문이 전 범위가 아니다.`);
    }
    assert.equal(all.rec.bossClears, 1, `${name}: 격파 기록이 남지 않는다.`); assert.equal(all.rec.bossAttempts, 1);
    assert.ok(fight(g, b, lv, { answer: (Q, k) => k === 3 ? wrong(Q) : right(Q), wait: .6 }).win, `${name}: 한 문제 틀렸다고 못 이긴다.`); sure += 2;
    for (let i = 0; i < N; i++) {
      tries++; const r = fight(g, b, lv, { guard: true, wait: 0, answer: Q => {
        if (Q.mode === 'card') return Math.floor(Math.random() * 4); const L = (seen[Q.kind] || [[1, 1]]).filter(f => Q.mode !== 'drag' || f[0] >= Q.min && f[0] <= Q.max), f = L.length ? L[Math.floor(Math.random() * L.length)] : [Q.start ?? 1, 1]; return { n: f[0], d: f[1] };
      } }); if (r.win) lucky++;
    }
  }
}
assert.equal(bad.length, 0, '그림에 숫자가 아닌 값이 들어간다: ' + JSON.stringify(bad.slice(0, 3)));
assert.ok(lucky / tries < .08, `찍어도 이긴다: ${tries}판 가운데 ${lucky}판`);
console.log(`결투 실전 검사 통과: ${sure}판 모두 승리, 외워 찍기 ${tries}판 가운데 ${lucky}판 승리`);
