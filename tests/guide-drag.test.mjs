/* 「보이면 풀린다」 끌어서 푸는 판(풀이길잡이/보이면)
   - 단원 30개가 모두 열리고, 문제와 답이 글로 정리한 책의 교육과정 안 카드와 하나씩 짝인지
   - 그림이 처음부터 끝까지 오류 없이 그려지고 손잡이가 그림 안에 있는지
   실행: node --test tests/guide-drag.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const at = p => pathToFileURL(path.resolve(p)).href;
const { BOOK, READY } = await import(at('풀이길잡이/보이면/book.js'));
const { kit } = await import(at('풀이길잡이/보이면/kit.js'));
await import(at('풀이길잡이/보이면/theme.js'));
const units = BOOK.flatMap(b => b[3]);
const dataId = id => id === 'calc-ratio' ? 'calc-area-ratio' : id;
// 새 화면은 묻는 값만 적는다(책은 'a=3', '16자리'처럼 적기도 한다). 괄호와 띄어쓰기를 지우고 책의 답 안에 있는지 본다
const plain = s => s.replace(/\\[td]frac/g, '\\frac').replace(/\\left|\\right|\\[,! ]|[${}\s]/g, '');
// 같은 값을 다르게 적은 셋
const SAME = { 'tg-shift': '\\frac11\\pi6', 'tg-inequality': '\\frac2\\pi3', 'tri-ratio': '\\frac2\\pi3' };
const context = () => new Proxy({ measureText: s => ({ width: String(s).length * 9 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
  { get: (o, k) => k in o ? o[k] : typeof k === 'string' && !(k in o) ? () => {} : undefined, set: (o, k, v) => (o[k] = v, true) });

test('단원 30개가 모두 새 화면으로 열린다', () => {
  assert.equal(units.length, 30);
  assert.deepEqual(units.filter(u => !READY.has(u[0])).map(u => u[0]), []);
});

let total = 0;
for (const [id] of units) test(`${id}: 답과 그림`, async () => {
  const { default: scenes, ideas } = await import(at(`풀이길잡이/보이면/units/${id}.js`));
  const { chapter } = await import(at(`풀이길잡이/책/data/${dataId(id)}.js`));
  const cards = chapter.properties.filter(p => !p.beyond);
  assert.equal(scenes.length, cards.length);
  for (const s of scenes) {
    if (id !== 'calc-ratio') {
      const card = cards.find(p => p.id === s.id);
      assert.ok(card, `${s.id}: 책에 없는 문제`);
      assert.ok(plain(card.practice.a).includes(SAME[s.id] ?? plain(s.a)), `${s.id}: 답이 책과 다르다 (${s.a} / ${card.practice.a})`);
    }
    assert.ok(ideas.some(d => d[0] === s.idea), `${s.id}: 발상 이름이 없다`);
    for (const [w, h] of [[390, 330], [850, 712]]) {
      const K = kit(context(), w, h, 't0');
      for (let i = 0; i <= 12; i++) {
        const p = i / 12, [x, y] = s.at(K, p);
        assert.ok(x > 4 && x < w - 4 && y > 4 && y < h - 4, `${s.id}: 손잡이가 그림 밖 (${w}, ${p.toFixed(2)}: ${x.toFixed()}, ${y.toFixed()})`);
        s.draw(K, p, i === 12 ? 1 : 0);
      }
    }
  }
  total += scenes.length;
});

test('모두 238문제', () => assert.equal(total, 238));
