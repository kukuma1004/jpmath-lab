/* 수학 풀이 지침서(책판) 원고 전체에 거는 공통 시험.
   - 카드마다 필요한 칸, 성취기준 코드(고시 표에 있는 것만), 교육과정 밖 용어
   - 독자가 보는 답 글(a)에 검산한 값(value)이 그대로 있는지
   - 그림 이름이 그림 모듈에 있는지, 단원마다 검산 시험 파일이 있는지
   - 단원 쪽 껍데기와 첫 화면 차례가 tools/make-pages.mjs 출력과 같은지
   실행: node --test tests/guide-book-content.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { bookPath, loadChapter } from './guide-book/chapter.mjs';

const { readyChapters } = await import(pathToFileURL(bookPath('data', 'book.js')).href);
const { standards } = await import(pathToFileURL(bookPath('data', 'standards.js')).href);
const { expectedFiles } = await import(pathToFileURL(bookPath('tools', 'make-pages.mjs')).href);

const entries = readyChapters();
const chapters = [];
for (const e of entries) {
  const figs = existsSync(bookPath('figures', `${e.id}.js`))
    ? await import(pathToFileURL(bookPath('figures', `${e.id}.js`)).href) : {};
  chapters.push({ e, c: await loadChapter(e.id), figs });
}

/* 부마다 교육과정 밖 용어와 기호. 본문 카드(성질)와 '막혔을 때 한 줄'에서만 막는다.
   '교과서 밖 지름길' 카드(p.beyond)와 '이 단원과 수능'(교육과정 변화 설명)에는 쓸 수 있다.
   1부 대수: 삼각함수 덧셈정리·배각·합성은 미적분Ⅱ, 점화식 일반항(특성방정식)은 고시가 '다루지 않는다'.
   2부 미적분Ⅰ: 이계도함수·변곡점은 미적분Ⅱ, 합성함수의 미분도 미적분Ⅰ 밖이다.
   3부 확률과 통계: 원순열·다항정리는 성취기준 밖, 베이즈 정리·분할·완전순열은 옛 교육과정이나 학원 용어다. */
const BANNED = {
  1: [/덧셈정리/, /배각/, /(?<!일)반각/, /삼각함수의 합성/, /헤론/, /톨레미|프톨레마이오스/, /특성방정식/, /\\(sec|csc|cot)\b/],
  2: [/변곡점/, /이계도함수/, /f''|f′′|f\^\{\\prime\\prime\}/, /합성함수의 미분/, /연쇄법칙/, /로피탈/],
  3: [/원순열/, /다항정리/, /베이즈/, /자연수의 분할|집합의 분할/, /완전순열|교란순열/, /카탈란/, /연속성 수정/]
};
const CODE = /\[12(?:미적Ⅰ-|대수|확통)\d\d-\d\d\]/g;

test('차례: 새판 단원마다 원고가 있고 번호·부가 차례와 같다', () => {
  assert.ok(entries.length > 0);
  for (const { e, c } of chapters) {
    assert.equal(c.id, e.id);
    assert.equal(c.no, e.no, `${e.id} 단원 번호`);
    assert.equal(c.part.no, e.part.no, `${e.id} 부 번호`);
    assert.equal(c.title, e.title, `${e.id} 제목이 차례와 다름`);
    for (const k of ['lead', 'description', 'searchHint', 'exam', 'groups', 'properties', 'quick']) assert.ok(c[k], `${e.id}: ${k} 없음`);
  }
});

test('카드: 필요한 칸, 겹치지 않는 id, 묶음', () => {
  const ids = new Set();
  for (const { e, c } of chapters) {
    assert.ok(c.properties.filter(p => !p.beyond).length >= 6, `${e.id}: 성질이 너무 적다`);
    const groups = new Set(c.groups.map(g => g.id));
    for (const p of c.properties) {
      for (const k of ['id', 'group', 'title', 'aka', 'rule', 'why', 'signals', 'trap', 'practice', 'standard']) assert.ok(p[k], `${e.id}/${p.id || p.title}: ${k} 없음`);
      assert.ok(p.key || p.keyTex, `${e.id}/${p.id}: 표제어 없음`);
      /* 옆 차례는 띄어쓰기에서만 줄을 바꾼다. 붙은 덩어리가 길면 휴대폰 화면 밖으로 밀린다 */
      for (const w of (p.key || '').split(/\s+/)) assert.ok([...w].length <= 12, `${e.id}/${p.id}: 표제어 덩어리가 길다(${w})`);
      for (const k of ['q', 'a', 'how', 'check', 'value']) assert.ok(p.practice[k], `${e.id}/${p.id}: practice.${k} 없음`);
      assert.ok(groups.has(p.group), `${e.id}/${p.id}: 없는 묶음 ${p.group}`);
      assert.ok(!ids.has(p.id), `${p.id}: 책 전체에서 id 중복`); ids.add(p.id);
    }
    for (const g of c.groups) assert.ok(c.properties.some(p => p.group === g.id), `${e.id}: 빈 묶음 ${g.id}`);
  }
});

test('성취기준: 고시 표에 있는 코드만 쓴다', () => {
  for (const { e, c } of chapters) {
    for (const p of c.properties) for (const code of [].concat(p.standard)) assert.ok(standards[code], `${e.id}/${p.id}: 표에 없는 코드 ${code}`);
    const text = JSON.stringify(c);
    for (const code of text.match(CODE) || []) assert.ok(standards[code], `${e.id}: 본문의 ${code}가 표에 없다`);
  }
});

test('교과서 밖 지름길: 따로 묶고, 출처·교과서 방법·조심을 적는다', () => {
  for (const { e, c } of chapters) {
    const beyondGroups = new Set(c.groups.filter(g => g.beyond).map(g => g.id));
    assert.equal(beyondGroups.size, 1, `${e.id}: 단원마다 지름길 묶음이 꼭 하나`);
    assert.ok(c.groups[c.groups.length - 1].beyond, `${e.id}: 지름길 묶음은 단원 맨 끝`);
    const nBeyond = c.properties.filter(p => p.beyond).length;
    assert.ok(nBeyond >= 2 && nBeyond <= 4, `${e.id}: 지름길 카드는 2~4개(지금 ${nBeyond}개)`);
    for (const p of c.properties) {
      const inBeyond = beyondGroups.has(p.group);
      assert.equal(Boolean(p.beyond), inBeyond, `${e.id}/${p.id}: 지름길 카드와 지름길 묶음이 어긋남`);
      if (!p.beyond) { assert.ok(!p.textbook, `${e.id}/${p.id}: 본문 카드에 textbook 칸`); continue; }
      assert.ok(typeof p.beyond.from === 'string' && p.beyond.from.length >= 2, `${e.id}/${p.id}: beyond.from(출처) 없음`);
      assert.ok(p.textbook && p.textbook.length >= 10, `${e.id}/${p.id}: 교과서 방법(textbook) 없음`);
    }
  }
});

test('교육과정 밖 용어는 본문 카드와 한 줄 요약에 쓰지 않는다(지름길 카드에는 쓸 수 있다)', () => {
  for (const { e, c } of chapters) {
    const text = JSON.stringify({ lead: c.lead, groups: c.groups.filter(g => !g.beyond), properties: c.properties.filter(p => !p.beyond), quick: c.quick });
    for (const re of BANNED[e.part.no] || []) assert.ok(!re.test(text), `${e.id}: ${re} 이 본문에 있다`);
  }
});

test('독자가 보는 답 글(a)에 검산한 값(value)이 그대로 적혀 있다', () => {
  const norm = s => s.replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2').replace(/[$\s]/g, '');
  for (const { e, c } of chapters) {
    for (const p of c.properties) {
      const shown = norm(p.practice.a);
      for (const part of String(p.practice.value).split(',')) {
        const esc = part.replace(/[/\\^$*+?.()|[\]{}-]/g, '\\$&');
        assert.ok(new RegExp(`(^|[^0-9/.])${esc}($|[^0-9/.])`).test(shown), `${e.id}/${p.id}: 답 글 "${p.practice.a}"에 ${part} 없음`);
      }
    }
  }
});

test('그림: 원고가 부르는 그림이 그림 모듈에 있다', () => {
  for (const { e, c, figs } of chapters) {
    for (const p of c.properties.filter(p => p.figure)) {
      assert.ok(figs.figures && figs.figures[p.figure], `${e.id}/${p.id}: 그림 ${p.figure} 없음`);
      const svg = figs.figure(p.figure);
      assert.ok(svg.length > 100 && !/NaN|undefined/.test(svg), `${e.id}/${p.id}: 그림 ${p.figure}가 비었거나 값이 깨짐`);
    }
  }
});

test('단원마다 검산 시험 파일이 있다', () => {
  for (const { e } of chapters) assert.ok(existsSync(path.resolve('tests', `guide-book-${e.id}.test.mjs`)), `tests/guide-book-${e.id}.test.mjs 없음`);
});

test('단원 쪽 껍데기와 첫 화면 차례가 make-pages 출력과 같다(바꿨으면 node 풀이길잡이/책/tools/make-pages.mjs)', async () => {
  for (const [name, html] of await expectedFiles()) {
    const file = bookPath(name);
    assert.ok(existsSync(file), `${name} 없음`);
    assert.equal(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), html, `${name}이 차례와 어긋남`);
  }
});

test('글 처리: 굵게 표시 ** 가 화면에 그대로 남지 않는다(굵게 안에 수식이 있어도)', async () => {
  const { md } = await import(pathToFileURL(bookPath('book.js')).href);
  const left = [];
  const walk = (v, where) => {
    if (typeof v === 'string') { if (v.includes('**') && md(v).includes('**')) left.push(where); return; }
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`));
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`);
  };
  for (const { e, c } of chapters) walk(c, e.id);
  assert.deepEqual(left, []);
  assert.equal(md('**가 $x$ 나**').replace(/<span[\s\S]*<\/span>/, 'X'), '<strong>가 X 나</strong>');
});

test('표제어: 결합 문자(p̂, x̄ 같은 꺾쇠·막대)는 글꼴에서 깨지니 keyTex로 쓴다', () => {
  for (const { e, c } of chapters) for (const p of c.properties)
    if (/[̀-ͯ]/.test(p.key || '')) assert.ok(p.keyTex, `${e.id}/${p.id}: keyTex 필요`);
});
