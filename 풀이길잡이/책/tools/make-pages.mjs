/* 책 차례(data/book.js)로 단원 쪽 껍데기와 첫 화면(index.html)의 차례를 만든다.
   실행(저장소 맨 위에서): node 풀이길잡이/책/tools/make-pages.mjs
   시험(tests/guide-book-content.test.mjs)이 디스크의 파일과 이 출력이 같은지 확인한다. */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { book, readyChapters } from '../data/book.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const bookDir = path.resolve(here, '..');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function loadChapter(id) {
  return (await import(pathToFileURL(path.join(bookDir, 'data', `${id}.js`)).href)).chapter;
}

export function shellHtml(entry, chapter) {
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(chapter.description)}">
  <title>${esc(chapter.title)} · ${esc(book.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@700;900&display=swap">
  <link rel="stylesheet" href="../../vendor/katex/katex.min.css">
  <link rel="stylesheet" href="book.css?v=5">
  <script src="../../vendor/katex/katex.min.js" defer></script>
  <script type="module" src="book.js?v=6"></script>
</head>
<body class="${esc(entry.part.cls)}" data-chapter="${esc(entry.id)}">
  <header class="book-bar">
    <button class="bar-btn" id="toc-toggle" type="button" aria-expanded="false" aria-controls="toc">목차</button>
    <nav class="crumbs" aria-label="현재 위치">
      <a href="../../" class="hide-sm">제이피매쓰랩</a><span class="sep hide-sm" aria-hidden="true">/</span>
      <a href="./">${esc(book.title)}</a><span class="sep hide-sm" aria-hidden="true">/</span>
      <span class="hide-sm">${esc(entry.part.name)}</span>
    </nav>
    <div class="bar-tools">
      <input id="lookup" type="search" placeholder="찾기: ${esc(chapter.searchHint)}…" aria-label="이 단원에서 찾기">
      <button class="bar-btn" id="print" type="button">인쇄</button>
    </div>
  </header>
  <div class="book-layout">
    <nav class="book-toc" id="toc" aria-label="단원 목차"></nav>
    <main>
      <div id="chapter"><p style="padding:60px 0;color:#6b7a73">불러오는 중…</p></div>
      <footer class="book-foot">
        <a href="./">책 처음으로</a><a href="${esc(entry.old)}">이전 판(${esc(entry.title)}) 보기</a>
        <p>공식과 '직접 해 보기'의 답은 정확한 분수 계산으로 다시 확인했습니다. 성취기준 번호는 2022 개정 수학과 교육과정(교육부 고시 제2022-33호) 기준입니다.</p>
      </footer>
    </main>
  </div>
</body>
</html>
`;
}

export function tocHtml() {
  const parts = book.parts.map(part => {
    const ready = part.chapters.filter(c => c.id).length;
    const note = ready === part.chapters.length ? '' : ready ? ` — 새판 ${ready}개 단원, 나머지는 이전 판으로 연결` : ' — 새판 준비 중, 지금은 이전 판으로 연결';
    const items = part.chapters.map(c => c.id
      ? `            <li><a class="is-new" href="${esc(c.page)}">${c.no}. ${esc(c.title)}<small>새판</small></a></li>`
      : `            <li><a href="${esc(c.old)}">${c.no}. ${esc(c.title)}<small>이전 판</small></a></li>`).join('\n');
    return `        <article class="part ${esc(part.cls)}">
          <h3>${part.no}부 ${esc(part.name)}</h3>
          <p>${esc(part.lead)}${note}</p>
          <ol>
${items}
          </ol>
        </article>`;
  }).join('\n');
  return `<div class="parts">\n${parts}\n      </div>`;
}

const START = '<!-- 차례:시작 (tools/make-pages.mjs가 만든다) -->';
const END = '<!-- 차례:끝 -->';

export function withToc(indexHtml) {
  indexHtml = indexHtml.replace(/\r\n/g, '\n');
  const a = indexHtml.indexOf(START), b = indexHtml.indexOf(END);
  if (a < 0 || b < 0) throw new Error('index.html에 차례 표시가 없다');
  return indexHtml.slice(0, a + START.length) + '\n      ' + tocHtml() + '\n      ' + indexHtml.slice(b);
}

export async function expectedFiles() {
  const files = new Map();
  for (const entry of readyChapters()) files.set(entry.page, shellHtml(entry, await loadChapter(entry.id)));
  files.set('index.html', withToc(await readFile(path.join(bookDir, 'index.html'), 'utf8')));
  return files;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [name, html] of await expectedFiles()) {
    await writeFile(path.join(bookDir, name), html);
    console.log('썼다', name);
  }
}
