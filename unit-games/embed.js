// 배우기 단원의 게임 탭에 단원 게임을 넣는다. jp-motion.js 가 배우기 화면에서 부른다.
// 원래 게임은 지우지 않고 감추기만 한다. 예전 점수 기록(localStorage)도 건드리지 않는다.
import { FILES, TOPICS, GAME } from './js/map.js';

const here = new URL('.', import.meta.url), path = decodeURIComponent(location.pathname).normalize('NFC'), file = path.split('/').pop().replace(/\.html$/, ''), q = new URLSearchParams(location.search);
const PANEL = '#page-game,[data-panel="game"],section[data-page="game"],[data-lesson-panel="game"]';
const topic = () => { const s = Object.keys(TOPICS).find(s => path.includes(`/${s}/`)); if (!s || file !== '학습') return null; const id = q.get('topic') ?? q.get('id'); return TOPICS[s][id ?? Object.keys(TOPICS[s])[0]] ?? null; };
const code = FILES[file] ?? topic();
const best = () => { try { return JSON.parse(localStorage.getItem(`jp-unitgame-${code.replace('.', '-')}`))?.best ?? 0; } catch { return 0; } };

function card() {
  const [g] = code.split('.'), [name, how] = GAME[g], e = document.createElement('div'); e.className = `jp-ug k-${g}`; e.dataset.jpKineticOwn = '';
  e.innerHTML = `<div class="jp-ug-view" aria-hidden="true"></div><div class="jp-ug-bar"><div><strong>${name}</strong><span>${how}</span></div><em></em><button type="button">시작</button></div>`;
  const view = e.firstChild, go = e.querySelector('button'), mark = () => { const b = best(); e.querySelector('em').textContent = b ? `최고 ${b.toLocaleString()}` : ''; }; mark();
  let demo = null; const load = () => { if (demo) return; demo = document.createElement('iframe'); demo.tabIndex = -1; demo.title = `${name} 맛보기`; demo.src = new URL(`index.html?u=${code}&demo=1`, here); view.append(demo); };
  new IntersectionObserver(a => { const on = a.at(-1).isIntersecting; if (on) load(); demo?.contentWindow?.postMessage({ sleep: !on }, location.origin); }).observe(view);
  const start = () => open(() => { mark(); demo?.contentWindow?.postMessage({ sleep: false }, location.origin); go.focus({ preventScroll: true }); }); go.onclick = start; view.onclick = start;
  e.sleep = () => demo?.contentWindow?.postMessage({ sleep: true }, location.origin); return e;
}
// 게임은 화면 전체에 띄운다. 뒤로 가기를 눌러도 단원으로 돌아온다
let over = null;
function open(done) {
  if (over) return; document.querySelectorAll('.jp-ug').forEach(e => e.sleep?.()); const f = document.createElement('iframe'), box = document.createElement('div'), keep = document.documentElement.style.overflow; box.className = 'jp-ug-over'; box.dataset.jpKineticOwn = ''; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '단원 게임'); f.title = '단원 게임'; f.allow = 'autoplay; fullscreen'; f.src = new URL(`index.html?u=${code}`, here); box.append(f); document.body.append(box); document.documentElement.style.overflow = 'hidden'; f.onload = () => f.focus();
  history.pushState({ ...history.state, unitgame: 1 }, ''); const close = () => { if (over !== close) return; over = null; removeEventListener('popstate', close); removeEventListener('message', hear); box.remove(); document.documentElement.style.overflow = keep; done(); };
  const hear = e => { if (e.source !== f.contentWindow || e.origin !== location.origin) return; if (e.data?.unitgame === 'ready') f.focus(); if (e.data?.unitgame === 'close') { history.state?.unitgame ? history.back() : close(); } };
  over = close; addEventListener('popstate', close); addEventListener('message', hear);
}
if (code) {
  document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('embed.css?v=1', here) })); let mine = null, wait = 0;
  // 화면을 다시 그리는 과목이 있어, 탭이 새로 생기면 다시 넣는다
  const put = () => { wait = 0; const p = document.querySelector(PANEL); if (!p || mine?.parentNode === p) return; mine ??= card(); document.querySelectorAll('[data-tab="game"]').forEach(b => { if (b.textContent.includes('아레나')) b.textContent = '③ 게임'; }); document.querySelectorAll('[data-go-tab="game"]').forEach(b => { if (b.textContent.includes('아레나')) b.textContent = '게임 하기'; }); p.classList.add('jp-ug-on'); p.prepend(mine); };
  put(); new MutationObserver(() => { if (!mine?.isConnected && !wait) wait = requestAnimationFrame(put); }).observe(document.body, { childList: true, subtree: true });
}
