/* 화면 없이 진짜 보스 엔진을 돌린다.
   가짜 화면과 가짜 시계를 물려 주고, 정해진 버릇대로 답하는 학생을 앉힌다.
   엔진 코드는 한 줄도 바꾸지 않고 그대로 읽는다. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');

function fakeNode() {
  const cls = new Set(), kids = new Map();
  const n = {
    style: { setProperty() {}, removeProperty() {} }, dataset: {}, children: [], textContent: '', disabled: false, clientWidth: 0, offsetWidth: 0,
    classList: { add: (...a) => a.forEach(x => cls.add(x)), remove: (...a) => a.forEach(x => cls.delete(x)), toggle: (x, on) => { (on === undefined ? !cls.has(x) : on) ? cls.add(x) : cls.delete(x) }, contains: x => cls.has(x) },
    append() {}, appendChild(x) { n.children.push(x); return x }, remove() {}, setAttribute() {}, removeAttribute() {}, addEventListener(t, f) { (n.on = n.on || {})[t] = f }, removeEventListener() {},
    querySelector: s => { if (!kids.has(s)) kids.set(s, fakeNode()); return kids.get(s) }, querySelectorAll: () => [], getContext: () => null
  };
  Object.defineProperty(n, 'className', { get: () => [...cls].join(' '), set: v => { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => cls.add(x)) } });
  /* 바로 아래 자식 수만 맞춰 둔다. 엔진이 넣은 뒤 차례로 채우는 칸이 있다. */
  let html = '';
  Object.defineProperty(n, 'innerHTML', { get: () => html, set: v => { html = String(v); n.children = (html.match(/<[a-z][^>]*>/g) || []).map(fakeNode) } });
  return n;
}

/* 엔진 하나를 띄운다. api 는 페이지가 넘기는 것과 같은 모양이다. */
function arena(api, src) {
  let now = 0, seq = 1; const jobs = new Map(), root = fakeNode(), listeners = {};
  const document = { hidden: false, createElement: fakeNode, addEventListener: (t, f) => { listeners[t] = f }, querySelector: s => root.querySelector(s), querySelectorAll: () => [] };
  const add = (f, t) => { jobs.set(seq, { f, t }); return seq++ };
  const window = {};
  const box = { window, document, console, performance: { now: () => now }, requestAnimationFrame: f => add(() => f(now), now + 100), cancelAnimationFrame: i => jobs.delete(i), setTimeout: (f, ms = 0) => add(f, now + ms), clearTimeout: i => jobs.delete(i), Math, Date };
  box.globalThis = box; vm.createContext(box);
  vm.runInContext(src || fs.readFileSync(path.join(ROOT, '보스전/boss-engine.js'), 'utf8'), box, { filename: 'boss-engine.js' });
  let shown = null;
  const rec = api.rec || { bossClears: 0, bossAttempts: 0, bossBestDamage: 0 };
  const engine = window.JPBossEngine.create(Object.assign({
    root, levels: [{ id: 'basic', name: '기본' }, { id: 'applied', name: '응용' }, { id: 'deep', name: '심화' }], setMath() {}, write() {},
    fillAnswers: (b, q, h) => { shown = { q, h, at: now } }, markAnswers() {}, save() {}, updateStats() {}, telemetry: null
  }, api, { rec: () => rec }));
  engine.stageHtml(); engine.mount();
  const step = () => { let k = null, t = 1 / 0; for (const [i, j] of jobs) if (j.t < t) { t = j.t; k = i } if (k === null) return false; const j = jobs.get(k); jobs.delete(k); now = Math.max(now, j.t); j.f(); return true };
  return {
    engine, rec, root, document, listeners, now: () => now, shown: () => shown, step,
    run: ms => { const end = now + ms; for (;;) { let t = 1 / 0; for (const j of jobs.values()) t = Math.min(t, j.t); if (t > end) break; step() } now = end },
    start: () => { shown = null; root.querySelector('[data-boss-start]').on.click() }
  };
}

/* 한 판. player(q) 가 고른 보기를 think(q) 초 뒤에 누른다. */
function play(api, player, think, src) {
  const A = arena(api, src); A.start(); let q = 0;
  for (let guard = 0; guard < 4000; guard++) {
    const s = A.engine.state(); if (!s.running) break;
    const w = A.shown();
    if (!w || w.done) { if (!A.step()) break; continue }
    w.done = true; q++; A.run(think(w.q, s) * 1000); if (!A.engine.state().running) break; w.h(player(w.q, s), fakeNode());
  }
  const s = A.engine.state();
  return { win: s.hp <= 0, time: s.time, limit: s.limit, hp: s.hp, damage: s.damage, asked: q, attempts: s.attempts, correct: s.correct, seconds: A.now() / 1000 };
}
module.exports = { arena, play };
