/* 제이피매쓰랩 온라인 모의고사: 손글씨 필기 (ink-v1)
   - 태블릿·PC: 지문과 문항 위에 바로 쓴다. 폰: 아래에서 올라오는 연습장에 쓴다.
   - 필기는 이 기기의 IndexedDB(jpmath-ink)에만 둔다. 답 기록(localStorage)과 따로 두어, 저장 공간이 모자라도 답은 그대로 남는다.
   - 서버, 아이디, 응시 기록 파일에는 넣지 않는다. 응시 기록이 지워지면 그 응시의 필기도 지운다.
   - 본문 스크립트의 show, draw, home, review, submit, pause, fit, boardOpen을 감싸서 붙는다. 본문은 고치지 않는다. */
(() => {
'use strict';
if (window.jpInk || typeof show !== 'function' || typeof draw !== 'function' || typeof review !== 'function') return;

const COLORS = [['#14211f', '검정'], ['#c62828', '빨강'], ['#1d4ed8', '파랑']], WIDTH = 2.3, Q = 4 /* 좌표는 1/4px 단위 정수로 저장 */, MAXY = 8000;
const small = matchMedia('(max-width:600px),(max-height:480px) and (max-width:1100px)');
const PREF = 'jp-ink-pref';
let pref = {}; try { pref = JSON.parse(localStorage.getItem(PREF)) || {} } catch { }
const keepPref = () => { try { localStorage.setItem(PREF, JSON.stringify(pref)) } catch { } };
if (!(pref.c >= 0 && pref.c < COLORS.length)) pref.c = 0;

/* ── 저장: 한 번에 하나씩 차례로. 연결이 끊기면 한 번 다시 연다 ── */
const store = (() => {
  let db = null, chain = Promise.resolve();
  const open = () => db || (db = new Promise((ok, no) => {
    const r = indexedDB.open('jpmath-ink', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('ink');
    r.onsuccess = () => { r.result.onclose = () => db = null; r.result.onversionchange = () => { r.result.close(); db = null }; ok(r.result) };
    r.onerror = () => no(r.error); r.onblocked = () => no(Error('blocked'));
  }).catch(e => { db = null; throw e }));
  const once = async (mode, fn) => {
    const t = (await open()).transaction('ink', mode);
    return new Promise((ok, no) => { let out; fn(t.objectStore('ink'), v => out = v); t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error || Error('abort')) });
  };
  const tx = (mode, fn) => { const p = chain.then(() => once(mode, fn).catch(e => { if (e?.name === 'QuotaExceededError') throw e; db = null; return once(mode, fn) })); chain = p.catch(() => { }); return p };
  const under = p => IDBKeyRange.bound(p, p + '\uffff');
  return {
    all: p => tx('readonly', (s, out) => { const o = {}; s.openCursor(under(p)).onsuccess = e => { const c = e.target.result; if (c) { o[c.key.slice(p.length)] = c.value; c.continue() } else out(o) } }),
    put: (k, make) => tx('readwrite', s => { const v = make(); v ? s.put(v, k) : s.delete(k) }),
    /* live에 없는 응시의 필기를 지운다 */
    sweep: live => tx('readwrite', s => { s.openKeyCursor().onsuccess = e => { const c = e.target.result; if (!c) return; if (!live.has(c.key.slice(0, c.key.lastIndexOf('/') + 1))) s.delete(c.key); c.continue() } })
  };
})();
const attempt = (s, e) => `${NO}/${s}/${e.start || 0}/`;

/* ── 필기 한 겹: q=문항, s=지문, p=연습장 ── */
let book = null; /* { at: 응시, L: {이름: 겹}, ready } */
let bad = false, seq = 0;
const boxOf = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]) } return [a, b, c, d] };
const layerOf = (at, id, rec) => ({ key: at + id, id, meta: rec?.m || null, S: (rec?.s || []).map(x => ({ c: x.c, w: x.w, p: x.p, b: boxOf(x.p) })), undo: [], redo: [] });
const bottom = L => L.S.reduce((m, s) => Math.max(m, s.b[3]), 0) / Q;
function openBook() {
  const at = attempt(cur, E()); if (book?.at === at) return;
  const b = book = { at, L: {}, ready: false };
  store.all(at).then(o => { for (const id in o) b.L[id] = layerOf(at, id, o[id]) }, () => { bad = true }).then(() => { b.ready = true; if (book === b && cur) mount() });
}
const layer = id => book.L[id] = book.L[id] || layerOf(book.at, id);
function keep(L) {
  if (L.wait) return; L.wait = true;
  store.put(L.key, () => { L.wait = false; return L.S.length ? { v: 1, m: L.meta, t: Date.now(), s: L.S.map(s => ({ c: s.c, w: s.w, p: s.p })) } : null })
    .then(() => { if (bad) { bad = false; paint() } }, () => { L.wait = false; bad = true; paint() });
}

/* ── 그리기 ── */
const NS = 'http://www.w3.org/2000/svg', svg = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e };
const pathOf = p => { const f = i => p[i] / Q; if (p.length < 4) return `M${f(0)} ${f(1)}h.01`; let d = `M${f(0)} ${f(1)}`; for (let i = 2; i < p.length - 2; i += 2) d += `Q${f(i)} ${f(i + 1)} ${(f(i) + f(i + 2)) / 2} ${(f(i + 1) + f(i + 3)) / 2}`; return d + `L${f(p.length - 2)} ${f(p.length - 1)}` };
const line = s => svg('path', { d: pathOf(s.p), stroke: (COLORS[s.c] || COLORS[0])[0], 'stroke-width': s.w });
/* 필기는 그림자 DOM 안에 그린다. 본문의 '바뀌면 수식 크기 다시 맞추기'가 획마다 돌지 않게 한다 */
function canvas() {
  const host = document.createElement('div'); host.className = 'ik-host'; host.setAttribute('aria-hidden', 'true');
  const r = host.attachShadow({ mode: 'open' }), s = svg('svg', { width: '100%', height: '100%', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'display:block;overflow:hidden' }), g = svg('g', {}), dot = svg('circle', { r: 10, fill: '#0001', stroke: '#65594d', 'stroke-width': 1, visibility: 'hidden' });
  s.append(g, dot); r.append(s); return { host, g, dot };
}
function redraw(S) { S.g.replaceChildren(...S.layer.S.map(s => s.el = line(s))) }

/* ── 화면에 붙이기 ── */
let on = false, erase = false, hid = false, open = false, big = false, act = null, said = '';
let list = []; /* 지금 화면의 필기 면 */
const exam = () => $('.exam'), wide = () => !small.matches, padS = () => list.find(S => S.kind === 'p');
const usable = S => S.kind === 'p' ? !wide() && open : wide();
const inkOn = S => S.kind === 'p' ? usable(S) : wide() && !hid;

function surface(kind, scroller, page, doc, anchor) {
  const fitBox = document.createElement('div'); fitBox.className = 'ik-fit'; page.replaceWith(fitBox); fitBox.append(page);
  const c = canvas(); page.append(c.host);
  const S = { kind, scroller, page, doc, anchor, fitBox, ...c, layer: null, k: 1, oy: 0, touch: new Map(), skip: new Set() };
  S.ro = new ResizeObserver(() => { if (S.page.isConnected) layout(S) }); S.ro.observe(scroller); if (doc) S.ro.observe(doc);
  bind(S); return S;
}
function wrap(kind, pane) {
  const page = document.createElement('div'); page.className = 'ik-page'; pane.classList.add('ik');
  let doc = kind === 'q' && $('.q', pane);
  if (!doc) { doc = document.createElement('div'); doc.className = 'ik-doc'; doc.append(...pane.childNodes) }
  pane.append(page); page.append(doc);
  return surface(kind, pane, page, doc, kind === 'q' ? $('.qh', doc) : null);
}
function mount() {
  const x = exam(); if (!x || !cur) return;
  openBook(); controls(x);
  const e = E(), S0 = setOf(cur, e.n), pas = $('.pas', x), qp = $('.qp', x);
  const old = list; list = [];
  if (pas && S0) list.push(old.find(S => S.kind === 's' && S.scroller === pas && S.page.isConnected) || wrap('s', pas));
  if (qp) list.push(old.find(S => S.kind === 'q' && S.page.isConnected && S.scroller === qp) || wrap('q', qp));
  const pb = $('.ik-pad', x); list.push(old.find(S => S.kind === 'p' && S.page.isConnected) || surface('p', $('.ik-scroll', pb), $('.ik-page', pb), null, null));
  old.forEach(S => { if (!list.includes(S)) S.ro.disconnect() });
  for (const S of list) { const L = layer(S.kind === 's' ? 's' + S0.from : S.kind + e.n); if (S.layer !== L || !S.drawn) { S.layer = L; S.drawn = book.ready; redraw(S); if (S.kind === 'p') S.scroller.scrollTop = 0 } }
  sync();
}
/* 처음 쓴 순간의 폭·글자 크기로 배치를 붙들고, 창이 바뀌면 글과 필기를 한 덩어리로 키우고 줄인다 */
function layout(S) {
  const L = S.layer, pw = S.scroller.clientWidth, ph = S.scroller.clientHeight, m = L?.S.length && inkOn(S) ? L.meta : null, st = S.page.style, sig = m ? [m.w, m.fs].join() : '';
  if (!L || !pw || !ph) return;
  if (sig !== S.sig) {
    S.sig = sig; S.fitBox.classList.toggle('fz', !!m); S.page.classList.toggle('ik-w', !!m && !m.nar); S.page.classList.toggle('ik-n', !!m && m.nar);
    st.width = m ? m.w + 'px' : ''; st.fontSize = m && S.kind !== 'p' ? m.fs + 'px' : ''; st.padding = m && S.kind !== 'p' ? m.pad : '';
    if (!m) { st.transform = ''; S.fitBox.style.width = S.fitBox.style.height = '' }
    if (S.kind !== 'p') _fit();
  }
  let k = 1;
  if (m) { let f = Math.min(S.kind === 'p' ? 2 : 1.25, pw / m.w); if (Math.abs(f - 1) < .004) f = 1; k = Math.max(.4, S.kind === 'p' ? f : f * D.fs / m.fs) }
  S.k = k; const T = k === 1 ? '' : `scale(${k})`; if (st.transform !== T) st.transform = T;
  const writing = S.kind === 'p' || on && wide(), h = ph / k, base = S.doc ? S.doc.offsetTop + S.doc.offsetHeight + parseFloat(getComputedStyle(S.page).paddingBottom) : 0;
  if (S.kind !== 'p') S.scroller.classList.toggle('ik-ns', base <= h + 1);
  S.oy = S.anchor ? (S.anchor.getBoundingClientRect().top - S.page.getBoundingClientRect().top) / k : 0; S.g.setAttribute('transform', `translate(0 ${S.oy})`);
  const ink = L.S.length && inkOn(S) ? bottom(L) + S.oy : 0;
  const need = Math.min(MAXY, Math.floor(Math.max(h, base + (writing && S.kind === 'q' ? h * .6 : 0), S.kind === 'p' ? h * 1.6 : 0, ink ? ink + (writing ? h * .7 : 24) : 0)));
  if (S.need !== need) { S.need = need; st.minHeight = need + 'px' }
  if (m) { S.fitBox.style.width = m.w * k + 'px'; S.fitBox.style.height = S.page.offsetHeight * k + 'px' }
}
const relayout = () => list.forEach(S => { if (S.page.isConnected) layout(S) });
function sync() {
  const x = exam(); if (!x) return; if (!wide()) on = false;
  x.classList.toggle('ik-small', !wide()); x.classList.toggle('ik-on', on); x.classList.toggle('ik-er', erase); x.classList.toggle('ik-hid', hid); x.classList.toggle('ik-open', open && !wide()); x.classList.toggle('ik-big', big); x.classList.toggle('ik-pen', !!pref.pen && navigator.maxTouchPoints > 0);
  relayout(); paint();
}

/* ── 단추 ── */
const I = {
  pen: '<path d="M4 20l1.2-4.6L16.6 4a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.800L8.600 18.800 4 20Z"/><path d="M14.500 6.200l3.300 3.300"/>', er: '<path d="M8.500 19.500 3.600 14.600a1.800 1.800 0 0 1 0-2.500l7.900-7.900a1.800 1.800 0 0 1 2.500 0l5.800 5.800a1.800 1.800 0 0 1 0 2.500l-7 7H8.500ZM8 7.800l8.200 8.200M8.500 19.500H20"/>',
  un: '<path d="M8.500 5 4 9.500 8.500 14M4 9.500h10.500a5 5 0 0 1 0 10H9"/>', re: '<path d="M15.500 5 20 9.500 15.500 14M20 9.500H9.500a5 5 0 0 0 0 10H15"/>', cl: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.9 12.500h9.200L17.500 7M10.500 10.500v5.500M13.500 10.500v5.500"/>',
  up: '<path d="M6 14.500 12 8.500l6 6"/>', dn: '<path d="M6 9.500l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', hand: '<path d="M9 12V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4.500a5 5 0 0 1-5 5h-1.200a5 5 0 0 1-4-2L5 14.800a1.500 1.500 0 0 1 2.300-1.900L9 14.500"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`, tool = (k, t, c = '') => `<button type="button" class="ik-t ${c}" data-ik="${k}" aria-label="${t}" title="${t}">${icon(k)}<span>${t}</span></button>`;
const tools = pad => COLORS.map(([c, t], i) => `<button type="button" class="ik-t ik-c" data-ik="c${i}" style="--c:${c}" aria-label="${t} 펜" title="${t} 펜"><i></i></button>`).join('') + tool('er', '지우개') + tool('un', '되돌리기') + tool('re', '다시 하기', 'ik-re') + tool('cl', '모두 지우기') + tool('hand', '손가락으로도 쓰기', 'ik-hand') + (pad ? `<span class="ik-sp"></span>${tool('up', '연습장 크게')}${tool('x', '연습장 닫기')}` : '<span class="ik-msg" role="status"></span>');
function controls(x) {
  const bot = $('.bot', x); if ($('.ik-go', bot)) return;
  bot.classList.add('ik-b');
  const go = document.createElement('button'); go.type = 'button'; go.className = 'btn ik-go'; go.innerHTML = icon('pen') + '<span></span>';
  const hide = document.createElement('button'); hide.type = 'button'; hide.className = 'btn ik-hide'; hide.hidden = true;
  $('#bd', bot).before(hide, go);
  const bar = document.createElement('div'); bar.className = 'ik-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', '필기 도구'); bar.innerHTML = tools(false); bar.hidden = true; bot.prepend(bar);
  const pad = document.createElement('section'); pad.className = 'ik-pad'; pad.setAttribute('aria-label', '연습장');
  pad.innerHTML = `<div class="ik-bar" role="toolbar" aria-label="필기 도구">${tools(true)}</div><div class="ik-msg" role="status"></div><div class="ik-scroll"><div class="ik-page"><p class="ik-hint"></p></div></div>`;
  $('.mid', x).append(pad);
  go.onclick = () => { finish(); said = ''; if (wide()) { on = !on; if (on) hid = false; erase = false } else { open = !open; erase = false } if (on || open) { getSelection()?.removeAllRanges(); $('.hl')?.remove(); if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) document.activeElement.blur() } sync() };
  hide.onclick = () => { hid = !hid; sync() };
  for (const b of [bar, pad]) b.addEventListener('click', ev => { const t = ev.target.closest('[data-ik]'); if (t) press(t.dataset.ik) });
}
function press(k) {
  finish(); said = '';
  if (k[0] === 'c' && k !== 'cl') { pref.c = +k[1]; erase = false; keepPref() }
  else if (k === 'er') erase = !erase; else if (k === 'un') step('undo', 'redo'); else if (k === 're') step('redo', 'undo'); else if (k === 'cl') clearAll();
  else if (k === 'up') big = !big; else if (k === 'x') open = false; else if (k === 'hand') { pref.finger = !fingerDraws(); keepPref() }
  sync();
}
const fingerDraws = () => pref.finger ?? !pref.pen; /* 펜을 한 번이라도 쓴 기기에서는 손가락은 밀기만 한다 */
function paint() {
  const x = exam(); if (!x || !list.length || !list[0].layer) return;
  const L = list.filter(usable).map(S => S.layer), ink = L.some(l => l.S.length), W = wide(), set = (b, p) => b.setAttribute('aria-pressed', String(!!p));
  const go = $('.ik-go', x); set(go, W ? on : open); $('span', go).textContent = W ? on ? '펜 끄기' : '펜 켜기' : '필기'; go.setAttribute('aria-label', W ? on ? '펜 끄기' : '문제 위에 쓰는 펜 켜기' : open ? '연습장 닫기' : '연습장 열기');
  $('.bot>.ik-bar', x).hidden = !(W && on); const hide = $('.ik-hide', x); hide.hidden = !(W && !on && (ink || hid)); hide.textContent = hid ? '필기 보기' : '필기 숨기기';
  $$('[data-ik]', x).forEach(b => { const k = b.dataset.ik; if (/^c\d$/.test(k)) set(b, !erase && pref.c === +k[1]); if (k === 'er') set(b, erase); if (k === 'un') b.disabled = !L.some(l => l.undo.length); if (k === 're') b.disabled = !L.some(l => l.redo.length); if (k === 'cl') b.disabled = !ink;
    if (k === 'hand') { b.hidden = !(pref.pen && navigator.maxTouchPoints > 0); set(b, fingerDraws()) } if (k === 'up') { b.innerHTML = icon(big ? 'dn' : 'up'); b.setAttribute('aria-label', big ? '연습장 작게' : '연습장 크게'); b.title = big ? '연습장 작게' : '연습장 크게' } });
  const touch = navigator.maxTouchPoints > 0, how = !touch ? '' : fingerDraws() ? '한 손가락으로 쓰고 두 손가락으로 밀어요. ' : '펜으로 쓰고 손가락으로 밀어요. ';
  const t = bad ? '필기를 저장하지 못하고 있어요. 답은 그대로 저장돼요. 창을 닫으면 필기는 사라져요.' : said || how + '펜을 끄면 답을 고를 수 있어요.';
  $$('.ik-msg', x).forEach(m => { if (m.textContent !== t) m.textContent = t; m.classList.toggle('bad', bad) });
  const p = padS(), h = $('.ik-hint', x); if (p && h) { h.hidden = !!p.layer.S.length; h.textContent = '여기에 풀어 보세요. ' + how }
}

/* ── 되돌리기 ── */
const put = (L, i, s) => L.S.splice(i, 0, s), cut = (L, s) => { const i = L.S.indexOf(s); if (i >= 0) L.S.splice(i, 1); return i };
function log(L, op) { op.n = ++seq; op.m = L.meta; L.undo.push(op); if (L.undo.length > 200) L.undo.shift(); L.redo = []; done(L, true) }
function done(L, drawn) { keep(L); const S = list.find(S => S.layer === L); if (S) { if (!drawn) redraw(S); layout(S) } paint() }
function step(from, to) {
  const L = list.filter(usable).map(S => S.layer).filter(l => l[from].length).sort((a, b) => b[from].at(-1).n - a[from].at(-1).n)[0]; if (!L) return;
  const op = L[from].pop(), back = from === 'undo';
  if (back) { (op.add || []).forEach(s => cut(L, s)); (op.del || []).slice().reverse().forEach(([i, s]) => put(L, i, s)) }
  else { (op.del || []).forEach(([, s]) => cut(L, s)); (op.add || []).forEach(s => L.S.push(s)) }
  L.meta = L.S.length ? op.m : null; op.n = ++seq; L[to].push(op); done(L);
}
function clearAll() {
  const F = list.filter(usable).filter(S => S.layer.S.length), S = F.find(S => S.kind !== 's') || F[0]; if (!S) return;
  const L = S.layer, op = { del: L.S.map(s => [0, s]) }; op.n = ++seq; op.m = L.meta; L.S = []; L.undo.push(op); L.redo = []; L.meta = null;
  said = (S.kind === 's' ? '지문 필기를 지웠어요. ' : F.length > 1 ? '문항 필기를 지웠어요. 한 번 더 누르면 지문 필기도 지워요. ' : '모두 지웠어요. ') + '되돌리기로 살릴 수 있어요.'; done(L);
}

/* ── 쓰기: 펜과 마우스는 늘 쓰고, 손가락은 설정에 따라 쓰거나 민다. 펜을 쓰는 동안 닿은 손바닥은 무시한다 ── */
let lastPen = -1e9;
const at = (S, ev) => { const r = S.host.getBoundingClientRect(), k = r.width / S.host.offsetWidth || 1; return [Math.round((ev.clientX - r.left) / k * Q), Math.round(((ev.clientY - r.top) / k - S.oy) * Q)] };
function begin(S, ev, rub) {
  const L = S.layer; finish(); S.glide = 0;
  if (!rub && !L.S.length) { /* 첫 획: 지금 배치를 기억한다 */
    const c = getComputedStyle(S.page), m = { w: S.page.getBoundingClientRect().width / S.k, fs: parseFloat(c.fontSize), pad: c.padding, nar: innerWidth <= 820, two: !!$('.work.two') };
    if (L.last && (L.last.w !== m.w || L.last.fs !== m.fs)) { L.undo = []; L.redo = [] } L.meta = L.last = m;
  }
  act = { S, id: ev.pointerId, type: ev.pointerType, rub, t: performance.now(), x: ev.clientX, y: ev.clientY, far: 0, del: [], p: [] };
  if (rub) { S.dot.setAttribute('r', 10 / S.k); S.dot.setAttribute('visibility', 'visible') }
  else { act.s = { c: pref.c, w: WIDTH, p: act.p }; act.el = svg('path', { stroke: COLORS[pref.c][0], 'stroke-width': WIDTH }); S.g.append(act.el) }
  extend(ev);
}
function extend(ev) {
  const a = act, S = a.S, L = ev.getCoalescedEvents?.() || []; a.far = Math.max(a.far, Math.hypot(ev.clientX - a.x, ev.clientY - a.y));
  for (const e of L.length ? L : [ev]) {
    const [x, y] = at(S, e), p = a.p, n = p.length;
    if (Math.abs(x) > 32000 || y > MAXY * Q) continue;
    if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) < 1.2 * Q) continue;
    if (a.rub && n) rubLine(S, p[n - 2], p[n - 1], x, y); else if (a.rub) rubLine(S, x, y, x, y);
    p.push(x, y); if (a.rub) { S.dot.setAttribute('cx', x / Q); S.dot.setAttribute('cy', y / Q + S.oy) }
  }
  if (!a.rub && !a.raf) a.raf = requestAnimationFrame(() => { a.raf = 0; if (act === a) a.el.setAttribute('d', pathOf(a.p)) });
}
const near = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy) };
function rubLine(S, x0, y0, x1, y1) {
  const R = 10 / S.k * Q, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (R * .6))), L = S.layer;
  for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n;
    for (let i = L.S.length - 1; i >= 0; i--) { const s = L.S[i], b = s.b, p = s.p; if (x < b[0] - R || x > b[2] + R || y < b[1] - R || y > b[3] + R) continue;
      let hit = p.length < 4 && Math.hypot(x - p[0], y - p[1]) < R; for (let q = 0; !hit && q + 3 < p.length; q += 2) hit = near(x, y, p[q], p[q + 1], p[q + 2], p[q + 3]) < R;
      if (hit) { L.S.splice(i, 1); s.el?.remove(); act.del.push([i, s]) } } }
}
function drop() { const a = act; if (!a) return; act = null; a.el?.remove(); a.S.dot.setAttribute('visibility', 'hidden'); if (a.del.length) { a.del.slice().reverse().forEach(([i, s]) => put(a.S.layer, i, s)); redraw(a.S) } if (!a.S.layer.S.length && !a.rub) a.S.layer.meta = null }
function finish() {
  const a = act; if (!a) return; const L = a.S.layer;
  /* 단추나 선택지를 톡 누른 것은 글씨가 아니다 */
  if (!a.rub && a.S.kind !== 'p' && a.far < 4 && performance.now() - a.t < 300 && a.S.host.isConnected) {
    a.S.host.style.pointerEvents = 'none'; const u = document.elementFromPoint(a.x, a.y); a.S.host.style.pointerEvents = '';
    if (u?.closest?.('.opts button,.opts .opt,#fl,.short,.memo textarea,.aud button,.aud label')) { drop(); said = '펜이 켜져 있어요. 답을 고르려면 펜을 꺼 주세요.'; paint(); return }
  }
  act = null; a.S.dot.setAttribute('visibility', 'hidden');
  if (a.rub) { if (a.del.length) { log(L, { del: a.del }); if (!L.S.length) { L.meta = null; layout(a.S) } } return }
  if (!a.p.length) { a.el.remove(); if (!L.S.length) L.meta = null; return }
  a.s.p = Int16Array.from(a.p); a.s.b = boxOf(a.p); a.s.el = a.el; a.el.setAttribute('d', pathOf(a.p)); L.S.push(a.s); said = ''; log(L, { add: [a.s] });
}
function bind(S) {
  const h = S.host, sc = S.scroller, mid = () => { let x = 0, y = 0; S.touch.forEach(t => { x += t.x; y += t.y }); const n = S.touch.size || 1; return [x / n, y / n] };
  const calm = () => { S.pan = null; S.glide = 0 };
  h.addEventListener('pointerdown', ev => {
    if (!book?.ready || !usable(S) || !S.layer) return;
    ev.preventDefault(); const now = performance.now();
    if (ev.pointerType === 'touch') {
      if (act?.type === 'pen' || now - lastPen < 700) { S.skip.add(ev.pointerId); return }
      S.touch.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); try { h.setPointerCapture(ev.pointerId) } catch { }
      if (fingerDraws() && S.touch.size === 1) { S.glide = 0; begin(S, ev, erase); return }
      if (act) { if (act.type === 'touch' && (now - act.t < 350 || act.far < 24)) drop(); else finish() }
      S.glide = 0; S.pan = { m: mid(), go: S.touch.size > 1, v: 0, vx: 0, t: now }; return;
    }
    if (ev.pointerType === 'mouse' && ev.button) return;
    if (ev.pointerType === 'pen') { lastPen = now; if (act?.type === 'touch') drop(); S.touch.forEach((_, id) => S.skip.add(id)); S.touch.clear(); calm(); if (!pref.pen) { pref.pen = 1; keepPref(); setTimeout(sync) } }
    if (act) return; try { h.setPointerCapture(ev.pointerId) } catch { }
    begin(S, ev, erase || !!(ev.buttons & 32));
  });
  h.addEventListener('pointermove', ev => {
    if (ev.pointerType === 'pen' && ev.buttons) lastPen = performance.now();
    if (act?.S === S && act.id === ev.pointerId) { extend(ev); return }
    const t = S.touch.get(ev.pointerId); if (!t) return; t.x = ev.clientX; t.y = ev.clientY; const P = S.pan; if (!P) return;
    const m = mid(), dx = m[0] - P.m[0], dy = m[1] - P.m[1], now = performance.now(); if (!P.go && Math.hypot(dx, dy) < 7) return;
    P.go = true; sc.scrollTop -= dy; sc.scrollLeft -= dx; const dt = Math.max(1, now - P.t); P.v = P.v * .6 + dy / dt * .4; P.m = m; P.t = now;
  });
  const up = ev => {
    if (ev.pointerType === 'pen') lastPen = performance.now(); S.skip.delete(ev.pointerId);
    const had = S.touch.delete(ev.pointerId);
    if (act?.S === S && act.id === ev.pointerId) { if (ev.type === 'pointercancel' && act.type === 'touch') drop(); else finish(); return }
    if (had && S.pan) { if (S.touch.size) { S.pan.m = mid(); return } const P = S.pan; S.pan = null; if (P.go && performance.now() - P.t < 60 && Math.abs(P.v) > .15) glide(P.v) }
  };
  const glide = v => { const me = S.glide = Math.random(); let t = performance.now(); const f = n => { if (S.glide !== me || !sc.isConnected) return; const d = Math.min(40, n - t); t = n; sc.scrollTop -= v * d; v *= Math.pow(.9965, d); if (Math.abs(v) > .02) requestAnimationFrame(f) }; requestAnimationFrame(f) };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  /* 아이패드: 글자 고르기, 돋보기, 스크리블(손글씨 입력)이 끼어들지 않게 한다 */
  for (const t of ['touchstart', 'touchmove']) h.addEventListener(t, ev => { if (ev.cancelable) ev.preventDefault() }, { passive: false });
  for (const t of ['contextmenu', 'dragstart', 'selectstart']) h.addEventListener(t, ev => ev.preventDefault());
}

/* ── 해설 화면: 내 필기 ── */
async function lookBack(s, n) {
  const e = D.s[s], art = $('.review'); if (!e || !art) return; let o; try { o = await store.all(attempt(s, e)) } catch { return }
  const a = o['q' + n], b = o['p' + n]; if (!art.isConnected || !(a || b)) return;
  const box = document.createElement('div'); box.className = 'ik-back'; box.innerHTML = '<h2>내 필기</h2>'; const after = $('.sol', art); after ? after.after(box) : art.append(box);
  const one = (rec, body, fz) => {
    const L = layerOf('', '', rec), v = document.createElement('div'), f = document.createElement('div'), p = document.createElement('div'), c = canvas(); v.className = 'ik-view'; f.className = 'ik-fit fz'; p.className = 'ik-page ' + (body ? rec.m.nar ? 'ik-n' : 'ik-w' : 'ik-paper');
    p.style.width = rec.m.w + 'px'; if (body) { p.style.fontSize = rec.m.fs + 'px'; p.style.padding = rec.m.pad; p.innerHTML = body } p.inert = true; p.append(c.host); f.append(p); v.append(f); box.append(v); c.g.replaceChildren(...L.S.map(line));
    const place = () => { const w = v.clientWidth; if (!w) return; const k = Math.min(1, w / rec.m.w), h = $('.qh', p), oy = h ? (h.getBoundingClientRect().top - p.getBoundingClientRect().top) / (p.getBoundingClientRect().width / rec.m.w) : 0; c.g.setAttribute('transform', `translate(0 ${oy})`); p.style.minHeight = bottom(L) + oy + 20 + 'px'; p.style.transform = k === 1 ? '' : `scale(${k})`; f.style.width = rec.m.w * k + 'px'; f.style.height = p.offsetHeight * k + 'px' };
    _fit(); place(); new ResizeObserver(place).observe(v); document.fonts?.ready.then(() => { _fit(); place() });
  };
  const q = qOf(s, n);
  if (a) { one(a, `<div class="q" style="${a.m.two ? '' : 'max-width:760px'}"><div class="qh"><span class="qn">${n}</span><span class="pt">${fmt(q.pts)}점</span><span class="sp"></span><span class="btn sm" style="visibility:hidden">다시 볼 문항</span></div><div class="stem">${q.body}</div>${q.short ? `<div class="short"><span>답 <b>${esc(e.a[n] || '없음')}</b></span></div>` : optsHtml(q)}</div>`); $$('.opt', box).forEach(x => x.classList.toggle('sel', +x.dataset.v === e.a[n])); $$('.opt .x', box).forEach(x => x.style.visibility = 'hidden') }
  if (b) { if (a) box.insertAdjacentHTML('beforeend', '<h2>내 연습장</h2>'); one(b) }
}

/* ── 지워진 응시의 필기 치우기: 다시 풀기, 다른 사람이 풀기, 로그아웃 뒤에 남지 않게 한다 ── */
function sweep() {
  if (!canSave) return; const live = new Set();
  const add = (k, t) => { const n = /^jpmath-mock-(\d+)$/.exec(k)?.[1]; if (!n) return; const d = JSON.parse(t); for (const s in d?.s || {}) live.add(`${n}/${s}/${d.s[s].start || 0}/`) };
  try { for (const k of Object.keys(localStorage)) if (k === 'jpmath-mock-guest') { const g = JSON.parse(localStorage.getItem(k)); for (const x in g) add(x, g[x]) } else add(k, localStorage.getItem(k)) } catch { return }
  store.sweep(live).catch(() => { });
}

/* ── 본문에 붙이기 ── */
const _show = show, _draw = draw, _home = home, _review = review, _submit = submit, _pause = pause, _fit = fit, _board = boardOpen;
show = function (n) { finish(); said = ''; _show(n); mount() };
draw = function () { finish(); book = null; _draw() };
home = function () { finish(); _home(); on = open = erase = hid = false; sweep() };
submit = function (a) { finish(); on = open = erase = hid = false; _submit(a) };
pause = function (l) { finish(); _pause(l) };
review = function (s, n, l) { _review(s, n, l); lookBack(s, n) };
fit = function () { _fit(); relayout() };
boardOpen = function (o) { finish(); _board(o); const p = $('.ik-pad'); if (p) p.inert = !!$('.board.open') };
small.addEventListener('change', () => { finish(); if (exam() && cur) sync() });
addEventListener('keydown', ev => { if (!run || !(on || open && !wide()) || $('.dim') || /INPUT|TEXTAREA/.test(ev.target.tagName) || !(ev.ctrlKey || ev.metaKey) || ev.altKey) return; const k = ev.key.toLowerCase(); if (k === 'z' || k === 'y') { ev.preventDefault(); press(k === 'y' || ev.shiftKey ? 're' : 'un') } });
window.jpInk = { version: 1 };
if (cur && exam()) mount(); else if ($('.home')) sweep();
})();
