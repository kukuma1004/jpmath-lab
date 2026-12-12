/* 단원 원고 불러오기와 '직접 해 보기' 검산 시험 틀.
   단원 시험 파일은 checks(검산 함수 모음)를 만들고 testPractice(chapter, checks)를 부른다. */
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const bookPath = (...p) => path.resolve('풀이길잡이/책', ...p);

export async function loadChapter(id) {
  return (await import(pathToFileURL(bookPath('data', `${id}.js`)).href)).chapter;
}

export function testPractice(chapter, checks) {
  test(`${chapter.title}: 직접 해 보기 정답이 계산과 같다`, () => {
    for (const p of chapter.properties) {
      const fn = checks[p.practice.check];
      assert.ok(fn, `${p.id}: 검산 함수(${p.practice.check}) 없음`);
      assert.equal(fn(), p.practice.value, `${p.id} 정답 불일치`);
    }
    const unused = Object.keys(checks).filter(k => !chapter.properties.some(p => p.practice.check === k));
    assert.deepEqual(unused, [], '원고에서 쓰지 않는 검산 함수');
  });
}
