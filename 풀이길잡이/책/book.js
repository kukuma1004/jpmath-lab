/* 「보이면 풀린다」(수학 풀이 지침서 책판) 단원 화면.
   <body data-chapter="원고 이름"> 이면 ./data/원고 이름.js 를 읽어 그린다.
   render* 함수는 문자열만 만든다. 나중에 같은 원고로 인쇄본(책)을 뽑을 때 그대로 쓴다. */
import { standards } from './data/standards.js';
import { book, readyChapters } from './data/book.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function tex(src, display = false) {
  const k = globalThis.katex;
  if (!k) return `<span class="tex-fallback">${esc(src)}</span>`;
  return k.renderToString(src, { displayMode: display, throwOnError: false, strict: false, output: 'html' });
}

/* $$..$$ 따로 세운 수식, $..$ 글줄 수식, **..** 굵게.
   굵게 안에 수식이 들어 있어도 되도록 ** 를 글 전체에서 여닫는다. */
export function md(s) {
  let bold = false;
  const html = String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g).map(part => {
    if (part.startsWith('$$')) return tex(part.slice(2, -2), true);
    if (part.startsWith('$')) return tex(part.slice(1, -1));
    return esc(part).replace(/\*\*/g, () => ((bold = !bold) ? '<strong>' : '</strong>'));
  }).join('');
  return bold ? html + '</strong>' : html;
}

const plain = s => String(s).replace(/\$+/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}^_*]/g, ' ');

function renderKey(p) {
  return p.keyTex ? tex(p.keyTex) : esc(p.key);
}

/* fig: 단원 그림 모듈의 figure(id). 그림과 공식(ruleTex)은 없어도 된다.
   p.beyond 가 있으면 '교과서 밖 지름길' 카드다. beyond.from 은 출처(옛 교육과정·상위 과목·학원 지름길),
   p.textbook 은 같은 문제를 교과서 안의 방법으로 푸는 길이다. */
export function renderProperty(p, index, fig) {
  const links = (p.links || []).map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('');
  const picture = p.figure && fig ? fig(p.figure) : '';
  const stds = [].concat(p.standard).map(code => `<span class="std" title="${esc(standards[code] || '')}">${esc(code)}</span>`).join('');
  const cls = ['prop', picture && 'has-fig', p.beyond && 'is-beyond'].filter(Boolean).join(' ');
  return `
  <article class="${cls}" id="${esc(p.id)}" data-search="${esc([p.key, p.title, ...p.aka, plain(p.rule), ...p.signals.map(plain)].join(' ').toLowerCase())}">
    <header class="prop-head">
      <p class="prop-no">${p.beyond ? `지름길 ${index + 1}<span class="beyond-tag">교육과정 밖 · ${esc(p.beyond.from)}</span>` : `성질 ${index + 1}`}</p>
      <p class="prop-key">${renderKey(p)}</p>
      <h3>${md(p.title)}</h3>
      <p class="prop-aka"><span>이렇게도 불러요</span>${p.aka.map(a => `<b>${esc(a)}</b>`).join('')}</p>
    </header>
    ${picture ? `<figure class="prop-fig">${picture}</figure>` : ''}
    <div class="prop-rule">
      <p>${md(p.rule)}</p>
      ${p.ruleTex ? `<div class="prop-formula">${tex(p.ruleTex, true)}</div>` : ''}
    </div>
    <div class="prop-body">
      <section class="prop-signals">
        <h4>이럴 때 꺼낸다</h4>
        <ul>${p.signals.map(s => `<li>${md(s)}</li>`).join('')}</ul>
      </section>
      <section class="prop-why">
        <h4>왜 그럴까</h4>
        <p>${md(p.why)}</p>
      </section>
      <p class="prop-trap"><b>조심</b>${md(p.trap)}</p>
      ${p.textbook ? `<p class="prop-textbook"><b>교과서 방법으로는</b>${md(p.textbook)}</p>` : ''}
      <section class="prop-try">
        <h4>직접 해 보기</h4>
        <p>${md(p.practice.q)}</p>
        <details><summary>답 보기</summary>
          <p class="try-answer"><b>답</b> ${md(p.practice.a)}</p>
          <p>${md(p.practice.how)}</p>
        </details>
      </section>
    </div>
    <footer class="prop-foot">
      ${stds}
      ${links ? `<span class="prop-links">${links}</span>` : ''}
    </footer>
  </article>`;
}

export function renderChapter(c, fig) {
  /* 성질과 지름길은 번호를 따로 센다 */
  let n = 0, m = 0;
  const groups = c.groups.map(g => {
    const items = c.properties.filter(p => p.group === g.id);
    return `
    <section class="group${g.beyond ? ' is-beyond' : ''}" id="g-${esc(g.id)}" aria-labelledby="g-${esc(g.id)}-t">
      <h2 id="g-${esc(g.id)}-t">${md(g.title)}</h2>
      <p class="group-lead">${md(g.lead)}</p>
      ${items.map(p => renderProperty(p, p.beyond ? m++ : n++, fig)).join('')}
    </section>`;
  }).join('');

  const keymap = c.properties.map(p => `<a href="#${esc(p.id)}"${p.beyond ? ' class="is-beyond"' : ''}><span>${renderKey(p)}</span><small>${md(p.title)}</small></a>`).join('');
  const exam = c.exam.map(e => `
      <div class="exam-row${e.kind === 'forecast' ? ' is-forecast' : ''}">
        <dt>${esc(e.tag)}${e.kind === 'forecast' ? '<small>예측</small>' : ''}</dt>
        <dd>${md(e.text)}${e.links ? `<span class="exam-links">${e.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('')}</span>` : ''}${e.source ? `<cite>${esc(e.source)}</cite>` : ''}</dd>
      </div>`).join('');
  const quick = c.quick.map(q => `
      <li data-search="${esc(plain(q.title + ' ' + q.line).toLowerCase())}"><b>${md(q.title)}</b><span>${md(q.line)}</span></li>`).join('');

  const toc = c.groups.map(g => `
      <li><a href="#g-${esc(g.id)}">${md(g.title)}</a>
        <ol>${c.properties.filter(p => p.group === g.id).map(p => `<li><a href="#${esc(p.id)}"><span class="toc-key">${renderKey(p)}</span>${md(p.title)}</a></li>`).join('')}</ol>
      </li>`).join('');

  const ready = readyChapters();
  const at = ready.findIndex(r => r.id === c.id);
  const side = (r, dir) => r ? `<a class="chapter-${dir}" href="${esc(r.page)}"><small>${dir === 'prev' ? '← 앞 단원' : '다음 단원 →'}</small>${r.part.no}부 ${r.no}. ${esc(r.title)}</a>` : '<span></span>';
  const nav = at < 0 ? '' : `<nav class="chapter-nav" aria-label="앞뒤 단원">${side(ready[at - 1], 'prev')}${side(ready[at + 1], 'next')}</nav>`;

  return {
    nav,
    toc: `<p class="toc-part">${c.part.no}부 ${esc(c.part.name)} · ${c.no}단원</p>
      <a class="toc-title" href="#top">${esc(c.title)}</a>
      <ol class="toc-list"><li><a href="#exam">이 단원과 수능</a></li>${toc}<li><a href="#quick">막혔을 때 한 줄</a></li></ol>`,
    main: `
    <header class="chapter-head" id="top">
      <p class="eyebrow">${c.part.no}부 ${esc(c.part.name)} <span aria-hidden="true">·</span> ${c.no}단원</p>
      <h1>${esc(c.title)}</h1>
      <p class="chapter-lead">${md(c.lead)}</p>
      <nav class="keymap" aria-label="이 단원의 성질 한눈에">${keymap}</nav>
    </header>
    <section class="exam" id="exam" aria-labelledby="exam-t">
      <h2 id="exam-t">이 단원과 수능</h2>
      <dl>${exam}</dl>
    </section>
    <p class="search-status" id="search-status" role="status" hidden></p>
    ${groups}
    <section class="quick" id="quick" aria-labelledby="quick-t">
      <h2 id="quick-t">막혔을 때 한 줄</h2>
      <p class="group-lead">문제를 읽다 손이 멈췄을 때 떠올릴 첫 문장.</p>
      <ul>${quick}</ul>
    </section>`
  };
}

/* ---------- 화면 ---------- */
async function start() {
  const name = document.body.dataset.chapter;
  if (!name) return;
  const { chapter } = await import(`./data/${name}.js`);
  const hasFigures = chapter.properties.some(prop => prop.figure);
  const figs = hasFigures ? await import(`./figures/${name}.js`).catch(() => ({})) : {};
  const { toc, main, nav } = renderChapter(chapter, figs.figure);
  document.querySelector('#toc').innerHTML = toc;
  document.querySelector('#chapter').innerHTML = main + nav;
  document.title = `${chapter.title} · ${book.title}`;

  /* 찾기 */
  const box = document.querySelector('#lookup');
  const status = document.querySelector('#search-status');
  const items = [...document.querySelectorAll('[data-search]')];
  const sections = [...document.querySelectorAll('.group, .quick')];
  box?.addEventListener('input', () => {
    const words = box.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    for (const el of items) {
      const hit = words.every(w => el.dataset.search.includes(w));
      el.hidden = !hit; if (hit && words.length) found++;
    }
    for (const s of sections) s.hidden = words.length > 0 && !s.querySelector('[data-search]:not([hidden])');
    document.querySelector('.exam').hidden = words.length > 0;
    status.hidden = !words.length;
    status.textContent = found ? `찾은 항목 ${found}개` : `맞는 항목이 없어요. 짧게 다시 찾아 보세요. (예: ${chapter.searchHint || '접선, 넓이'})`;
  });

  /* 목차에서 지금 읽는 곳 표시 */
  const tocLinks = new Map([...document.querySelectorAll('#toc a[href^="#"]')].map(a => [a.hash.slice(1), a]));
  const watch = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      document.querySelectorAll('#toc a.is-here').forEach(a => a.classList.remove('is-here'));
      tocLinks.get(e.target.id)?.classList.add('is-here');
    }
  }, { rootMargin: '-20% 0px -70% 0px' });
  document.querySelectorAll('.prop, #exam, #quick').forEach(el => watch.observe(el));

  /* 작은 화면: 목차 열고 닫기 */
  const tocToggle = document.querySelector('#toc-toggle');
  tocToggle?.addEventListener('click', () => {
    const open = document.body.classList.toggle('toc-open');
    tocToggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('#toc').addEventListener('click', e => {
    if (e.target.closest('a')) { document.body.classList.remove('toc-open'); tocToggle?.setAttribute('aria-expanded', 'false'); }
  });

  /* 인쇄할 때는 답까지 모두 펼친다 */
  let closed = [];
  addEventListener('beforeprint', () => { closed = [...document.querySelectorAll('details:not([open])')]; closed.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => { closed.forEach(d => { d.open = false; }); });
  document.querySelector('#print')?.addEventListener('click', () => print());

  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

if (typeof document !== 'undefined') start();
