// 배우기 단원 게임: 단원 연결이 빠지지 않았는지, 문제가 늘 자리에 맞는지, 막히는 판이 없는지 본다
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { FILES, TOPICS } from '../unit-games/js/map.js';
import { CUT_UNITS, RIDGE_UNITS, SKEWER_UNITS } from '../unit-games/js/units.js';
import { rng } from '../unit-games/js/kit.js'; import { Skewer } from '../unit-games/js/skewer.js'; import { solve } from '../unit-games/js/auto.js';
const all = { cut: CUT_UNITS, ridge: RIDGE_UNITS, skewer: SKEWER_UNITS }, codes = [...Object.values(FILES), ...Object.values(TOPICS).flatMap(o => Object.values(o))];

test('59개 단원이 서로 다른 게임으로 이어진다', () => {
  assert.equal(codes.length, 59); assert.equal(new Set(codes).size, 59);
  for (const c of codes) { const [g, u] = c.split('.'); assert.ok(all[g].some(x => x.id === u), c); }
  for (const f in FILES) assert.ok(fs.existsSync(new URL(`../${f.split('_')[0]}/${f}.html`, import.meta.url)), f);
  assert.match(fs.readFileSync(new URL('../jp-motion.js', import.meta.url), 'utf8'), /unit-games\/embed\.js/);
});
test('딱 잘라: 답이 자의 눈금 위에 있고 끝에 붙지 않는다', () => {
  for (const u of CUT_UNITS) { const r = rng(41); for (let i = 0; i < 300; i++) { const q = u.make(r, i % 3), k = (q.ans - q.lo) / q.step; assert.ok(Math.abs(k - Math.round(k)) < 1e-6 && k > 0 && q.ans < q.hi + 1e-9, `${u.id} ${q.tex}`); } }
});
test('안개 능선: 누를 자리가 차례대로 있고 사이가 한 칸 가까이 떨어져 있다', () => {
  for (const u of RIDGE_UNITS) { const r = rng(43); for (let i = 0; i < 300; i++) { const s = u.make(r, i % 4, i % 9), x = s.events.map(e => e.x); assert.ok(x[0] > s.x0 && x.at(-1) < s.x1 && x.every((v, j) => !j || v - x[j - 1] > .99), `${u.id} ${s.tex}`); } }
});
test('꼬치 한 줄: 언제나 꿸 수 있는 꼬치가 있다', () => {
  for (const u of SKEWER_UNITS) for (let s = 1; s < 4; s++) { const g = new Skewer(u, s * 97); for (let n = 0; n < 15; n++) { const p = solve(g); assert.ok(p, u.id); p.forEach(q => g.touch(q)); g.serve(); assert.ok(g.fly, u.id); for (let t = 0; t < 60; t++) g.step(1 / 30); } }
});
