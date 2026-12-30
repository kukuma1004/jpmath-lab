/* 결투 엔진(보스전/결투/duel.js)을 화면 없이 돌리는 틀. 진짜 엔진·진짜 문제은행을 쓰고 화면만 흉내 낸다. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const bad = [];   // 그림 명령에 숫자가 아닌 값이 들어간 자리
const ctx2d = () => {
  const grad = { addColorStop() { } }, num = new Set(['moveTo', 'lineTo', 'arc', 'fillRect', 'strokeRect', 'rect', 'translate', 'fillText', 'strokeText']);
  return new Proxy({ canvas: {} }, { get: (t, k) => k in t ? t[k] : /Gradient$/.test(k) ? () => grad : (...a) => { if (num.has(k)) { const n = /Text$/.test(k) ? a.slice(1, 3) : a; if (n.some(v => typeof v === 'number' && !Number.isFinite(v) || v === undefined)) bad.push([k, a]) } }, set: (t, k, v) => (t[k] = v, true) });
};
class El {
  constructor(size = [800, 400]) { this.style = { setProperty() { } }; this.dataset = {}; this.hidden = false; this.children = []; this.kids = {}; this.on = {}; this.size = size; this.text = ''; this.isConnected = true; this.offsetWidth = size[0]; this.offsetHeight = size[1]; this.scrollWidth = 10; this.clientWidth = 100; this.classList = { add() { }, remove() { }, toggle() { } }; this.firstChild = this.lastChild = { textContent: '' } }
  set textContent(v) { this.text = String(v); this.children = [] } get textContent() { return this.text + this.children.map(c => c.textContent || '').join('') }
  set innerHTML(v) { this.html = v } get innerHTML() { return this.html || '' }
  append(...n) { this.children.push(...n) } replaceWith() { } remove() { } focus() { } setAttribute() { } scrollIntoView() { } setPointerCapture() { }
  addEventListener(t, f) { (this.on[t] ||= []).push(f) } removeEventListener() { }
  attachShadow() { return this.sh = new El() } getContext() { return this.c ||= ctx2d() }
  querySelector(s) { return this.kids[s] ||= new El(s === '.field' ? [720, 300] : s === '.bossbox' ? [560, 640] : [1280, 720]) } querySelectorAll() { return [] } closest() { return null }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.size[0], height: this.size[1] } }
}
function load() {
  const doc = new El(); Object.assign(doc, { createElement: () => new El(), head: new El(), body: new El(), documentElement: new El(), currentScript: null, hidden: false, querySelector: () => null });
  const g = { Math, console, performance: { now: () => 0 }, setTimeout: () => 0, clearTimeout() { }, requestAnimationFrame: () => 0, cancelAnimationFrame() { }, addEventListener() { }, removeEventListener() { }, navigator: {}, location: { href: 'http://x/' }, URL, Image: class { }, getComputedStyle: () => ({ fontSize: '30px' }), matchMedia: () => ({ matches: false }), document: doc };
  g.window = g.globalThis = g; vm.createContext(g);
  for (const f of ['문제은행/core.js', '문제은행/algebra.js', '문제은행/statistics.js', '문제은행/calculus.js', '결투/tex.js', '결투/scenes.js', '결투/input.js', '결투/unit-tangent.js', '결투/rigs.js', '결투/duel.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, '보스전', f), 'utf8'), g, { filename: f });
  return g;
}
// 세 과목 보스 명단과, 페이지가 문제를 만드는 방식
function roster(bank) {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), box = { window: {}, Math }; vm.runInNewContext(read('subject-expansion-data.js'), box); const D = box.window.JPSubjectExpansion;
  const calc = read('미적분1/미적분1_계산스킬.js').replace(/\r\n/g, '\n'), cut = (a, b) => { const i = calc.indexOf(a), j = calc.indexOf(b, i); if (i < 0 || j < i) throw new Error('못 찾음: ' + a); return calc.slice(i, j + b.length) };
  const c = {}; vm.runInNewContext(cut('  const UNIT_MEMBERS={', 'members:UNIT_MEMBERS.final_calculus});') + '\n' + cut('  const BOSS_V2_CONFIGS={', '\n  };').replace('const BOSS_V2_CONFIGS', 'CFG'), c); const list = [];
  for (const s of ['algebra', 'statistics']) for (const t of D.subjects[s].topics) list.push({ subject: s, id: t.id, cfg: D.bossConfig(s, t.id), members: t.members });
  for (const id of Object.keys(c.CFG)) list.push({ subject: 'calculus', id, cfg: c.CFG[id], members: c.CFG[id].unitOf });
  for (const b of list) b.make = (lv, st) => b.members ? bank.mixed(b.subject, b.cfg.stages ? b.cfg.stages[st.stage].members : b.members, lv, st) : b.cfg.mechanic === 'sniper-lock' ? bank.make('calculus', 'boss_sniper', lv, st) : b.cfg.mechanic === 'product-blades' ? bank.make('calculus', 'boss_product', lv, st) : bank.make(b.subject, b.id, lv, b.cfg.mechanic === 'side-switch' ? { side: st.nextSide } : st);
  return list;
}
/* 한 판을 끝까지 싸운다. answer(Q) → {n,d} 또는 카드 번호, wait 는 문제마다 쓰는 시간의 몫, guard 는 막기를 얼마나 잘하는가 */
function fight(g, b, lv, { answer, wait = .5, guard = false, draw = false }) {
  const rec = {}, root = new El(), api = { root, config: b.cfg, skillId: b.id, skillTitle: b.id, levels: [], level: () => lv, pace: g.JPBank.pace, makeBossQuestion: b.make, rec: () => rec, save() { }, updateStats() { }, telemetry: null };
  const E = g.JPDuel.create(api); E.mount(); E.begin(); const S = E.state(), dt = 1 / 20; let asked = 0, last = null;
  for (let t = 0; t < 60000 && S.st !== 'end'; t++) {
    if (S.st === 'aim') {
      if (S.q !== last) { last = S.q; asked++ } if (S.charge >= wait) { const a = answer(S.q, asked); if (S.q.mode === 'card') E.choose(a); else if (S.q.mode === 'drag') E.setV(a.n / a.d); else { if (a.n < 0) E.press('부호'); for (const c of String(Math.abs(a.n))) E.press(c); if (a.d > 1) { E.press('분수'); for (const c of String(a.d)) E.press(c) } } E.fire(); if (S.st === 'aim') throw new Error('쏘지 못했다: ' + S.q.eq) }
    } else if (S.st === 'why') E.fire(); else if (S.st === 'incoming' && guard && S.beats.some(x => !x.done && !x.g && Math.abs(S.t - x.t) < .04)) E.guard();
    E.step(S.st === 'incoming' ? 1 / 60 : dt); if (draw && t % 4 === 0) E.draw(dt);
  }
  return { win: S.hp > 0 && S.st === 'end', hp: S.hp, asked, rec, S };
}
module.exports = { load, roster, fight, bad, ROOT };
