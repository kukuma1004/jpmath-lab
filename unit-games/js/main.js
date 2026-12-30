import { isMuted, mute, wake, sfx, store, forget, clamp, max, min } from './kit.js';
import { Cut } from './cut.js'; 
import { Ridge } from './ridge.js'; 
import { Skewer } from './skewer.js'; import { CUT_UNITS, RIDGE_UNITS, SKEWER_UNITS } from './units.js';
import { player } from './auto.js';

const $ = s => document.querySelector(s), touch = matchMedia('(pointer:coarse)').matches;
export const GAMES = [
  { id: 'cut', name: '딱 잘라', G: Cut, units: CUT_UNITS, demo: 0, hint: touch ? '밀어서 맞추고, 떼면 썰려요' : '움직여 맞추고 누르면 썰려요 (← → 스페이스)' },
  { id: 'ridge', name: '안개 능선', G: Ridge, units: RIDGE_UNITS, demo: 0, hint: touch ? '방향이 바뀌는 자리에서 톡' : '방향이 바뀌는 자리에서 누르기 (스페이스)' },
  { id: 'skewer', name: '꼬치 한 줄', G: Skewer, units: SKEWER_UNITS, demo: 0, hint: touch ? '이어서 꿰고, 떼면 구워요' : '끌어서 꿰고, 놓으면 구워요' },
];
const key = (g, u) => `jp-unitgame-${g.id}-${u.id}`, best = (g, u) => store.get(key(g, u), { best: 0, plays: 0 });
const newSeed = () => (Math.random() * 2 ** 32) >>> 0;

// ── 첫 화면: 게임이 스스로 돌아가는 포스터 셋 ──
const demos = [];
function home() {
  $('#games').innerHTML = GAMES.map(g => `<article id="g-${g.id}" class="k-${g.id}"><button class="poster" data-g="${g.id}" data-u="${g.units[0].id}" aria-label="${g.name} 바로 하기"><canvas></canvas></button><h2>${g.name}</h2><div class="units">${g.units.map(u => `<button data-g="${g.id}" data-u="${u.id}"><small>${u.subject}</small>${u.title}<b></b></button>`).join('')}</div></article>`).join('');
  GAMES.forEach(g => { const c = $(`#g-${g.id} canvas`), d = { g, c, on: true }; demos.push(d); new IntersectionObserver(e => { d.on = e[0].isIntersecting; }).observe(c); });
  marks();
}
function marks() { document.querySelectorAll('.units button').forEach(b => { const g = GAMES.find(g => g.id === b.dataset.g), r = best(g, g.units.find(u => u.id === b.dataset.u)); b.lastElementChild.textContent = r.best ? r.best.toLocaleString() : ''; }); }
function fit(c, cap = 2) { const r = c.getBoundingClientRect(), k = min(cap, devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height); if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); return [W, H, k, true]; } return [W, H, k, false]; }
function demoStep(dt) {
  for (const d of demos) { if (!d.on) continue; const [W, H, k, ch] = fit(d.c, 1.5); if (!W) continue; if (!d.game || d.game.over || d.game.clock > 40) { d.game = new d.g.G(d.g.units[d.g.demo], 20 + Math.floor(Math.random() * 1e6)); d.game.resize(W, H); d.play = player(d.game, d.g.id, { skill: 1, slow: 1.1 }); } else if (ch) d.game.resize(W, H); quiet(() => { d.play(dt); d.game.step(dt); }); d.game.shake *= .5; const g = d.c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); d.game.draw(g); }
}
const quiet = f => { globalThis.__hush = true; try { f(); } finally { globalThis.__hush = false; } }; // 맛보기는 소리를 내지 않는다

// ── 한 판 ──
let P = null, last = 0, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('#view');
function play(g, u, seed = newSeed(), rival = null) {
  wake(); $('#home').hidden = true; $('#play').hidden = false; $('#end').hidden = true; $('#menu').hidden = true; scrollTo(0, 0); const [W, H] = fit(cv), G = new g.G(u, seed); G.resize(W, H); P = { g, u, seed, rival, G, paused: false, was: {} }; $('#what').textContent = `${u.subject} · ${u.title}`; $('#play').dataset.g = g.id; hud(true); sfx('go');
  const h = $('#hint'); h.textContent = u.hop ? `${u.hop} ${touch ? '톡' : '누르기 (스페이스)'}` : g.hint; h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); cv.focus({ preventScroll: true });
}
function hud(all) { const { G, was } = P, set = (k, v, f) => { if (all || was[k] !== v) { was[k] = v; f(v); } }; set('s', G.score, v => { $('#score').textContent = v.toLocaleString(); }); if (G.lives !== undefined) set('l', G.lives, v => { $('#gauge').className = 'lives'; $('#gauge').innerHTML = [0, 1, 2].map(i => `<i class="${i < v ? 'on' : ''}"></i>`).join(''); $('#gauge').ariaLabel = `남은 기회 ${v}`; }); else set('t', Math.ceil(G.time * 4), () => { const e = $('#gauge'); if (e.className !== 'time') { e.className = 'time'; e.innerHTML = '<i></i><b></b>'; } e.firstChild.style.transform = `scaleX(${clamp(G.time / G.full)})`; e.lastChild.textContent = Math.ceil(G.time); e.classList.toggle('hurry', G.time < 10); e.className = G.time < 10 ? 'time hurry' : 'time'; }); set('c', G.combo, v => { $('#combo').textContent = v > 1 ? `${v}연속` : ''; }); }
function finish() {
  const { g, u, G, rival } = P, r = best(g, u), fresh = G.score > r.best; store.set(key(g, u), { best: max(r.best, G.score), plays: r.plays + 1, last: G.score }); P.done = true;
  $('#end h2').textContent = rival ? (rival.score === G.score ? '비겼어요' : rival.score > G.score ? '먼저 한 사람 승' : '나중 사람 승') : fresh && r.plays ? '새 기록' : g.name; $('#final').innerHTML = rival ? `<span>${rival.score.toLocaleString()}</span><em>:</em><span>${G.score.toLocaleString()}</span>` : `<span>${G.score.toLocaleString()}</span>`;
  $('#facts').innerHTML = [...G.stats, ...(rival ? [] : [['내 최고', max(r.best, G.score).toLocaleString()]])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('#friend').hidden = !!rival; $('#end').hidden = false; $('#again').focus({ preventScroll: true });
}
function pause(on) { if (!P || P.done) return; P.paused = on; $('#menu').hidden = !on; if (on) $('#resume').focus({ preventScroll: true }); }
function frame(now) {
  if (only?.demo && now - last < 30) return void requestAnimationFrame(frame); // 맛보기는 초당 서른 장이면 충분하다
  const dt = min(.05, max(0, (now - last) / 1000)); last = now;
  if (P) { const [W, H, k, ch] = fit(cv); if (ch) P.G.resize(W, H); if (!P.paused && !P.done) { P.G.step(dt); if (calm) P.G.shake = 0; hud(); if (P.G.over) { P.wait = (P.wait ?? 0) + dt; if (P.wait > .7) finish(); } } else P.G.fx.step(dt); const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); P.G.draw(g); } else if (!document.hidden) demoStep(calm ? 0 : dt);
  requestAnimationFrame(frame);
}
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType !== 'mouse']; };
let id = null; const live = () => P && !P.paused && !P.done;
cv.addEventListener('pointerdown', e => { if (!live() || (id !== null && P.g.id !== 'ridge')) return; e.preventDefault(); if (P.G.clock > 1) $('#hint').classList.remove('on'); id = e.pointerId; try { cv.setPointerCapture(id); } catch {} P.G.down(...pos(e)); });
cv.addEventListener('pointermove', e => { if (live() && (id === e.pointerId || e.pointerType === 'mouse')) P.G.move(...pos(e)); });
addEventListener('pointerup', e => { if (id === e.pointerId) { id = null; if (live()) P.G.up(...pos(e)); } });
addEventListener('pointercancel', e => { if (id === e.pointerId) { id = null; if (P) { P.G.hold = null; P.G.drag = null; P.G.path = []; } } });
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
addEventListener('keydown', e => { if (!P) return; if (e.code === 'Escape' && !P.done) { pause(!P.paused); return; } if (!live()) return; if (/^(Arrow|Space|Enter)/.test(e.code)) { if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return; e.preventDefault(); if (P.G.clock > 1) $('#hint').classList.remove('on'); P.G.key(e.code, e.repeat); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.u) { const g = GAMES.find(g => g.id === b.dataset.g); play(g, g.units.find(u => u.id === b.dataset.u)); } if (b.id === 'again') play(P.g, P.u); if (b.id === 'friend') play(P.g, P.u, P.seed, { score: P.G.score }); if (b.id === 'leave' || b.id === 'quit') leave(); if (b.id === 'pause') { pause(true); } if (b.id === 'resume') { pause(false); cv.focus({ preventScroll: true }); } if (b.id === 'restart') play(P.g, P.u); if (b.id === 'sound') { wake(); mute(!isMuted()); snd(); cv.focus({ preventScroll: true }); } });
const snd = () => { $('#sound').ariaLabel = isMuted() ? '소리 켜기' : '소리 끄기'; $('#sound').classList.toggle('off', isMuted()); };

// ── 배우기 단원에서 부를 때: ?u=cut.tangent 는 바로 한 판, 거기에 &demo=1 이면 저 혼자 도는 맛보기 ──
const ask = new URLSearchParams(location.search), only = (() => { const [a, b] = (ask.get('u') ?? '').split('.'), g = GAMES.find(g => g.id === a), u = g?.units.find(u => u.id === b); return u && { g, u, demo: ask.has('demo') }; })();
const tell = what => { if (parent !== window) parent.postMessage({ unitgame: what }, location.origin); };
function leave() { if (only) { if (parent !== window) tell('close'); else if (history.length > 1) history.back(); else location.href = '../'; return; } P = null; $('#play').hidden = true; $('#home').hidden = false; marks(); }
function alone() { document.documentElement.classList.add('only', `k-${only.g.id}`); $('#home').innerHTML = '<canvas></canvas>'; const d = { g: { ...only.g, units: [only.u] }, c: $('#home canvas'), on: true }; demos.push(d); addEventListener('message', e => { if (e.origin === location.origin && e.source === parent && 'sleep' in (e.data ?? {})) d.on = !e.data.sleep; }); }
if (only) { $('#quit').textContent = $('#leave').textContent = '단원으로 돌아가기'; if (only.demo) alone(); else $('#home').hidden = true; } else home();
snd();
Promise.race([Promise.all(['32px KaTeX_Main', 'italic 32px KaTeX_Math', '32px KaTeX_Size1', '32px KaTeX_Size2', '32px "Black Han Sans"', '700 20px "IBM Plex Sans KR"'].map(f => document.fonts.load(f, '가1x∫').catch(() => {}))), new Promise(r => setTimeout(r, 2500))])
.then(() => { forget(); if (only && !only.demo) play(only.g, only.u); tell('ready'); requestAnimationFrame(t => { last = t; frame(t); }); });
document.fonts.ready.then(forget); globalThis.unitgame = { GAMES, play, get P() { return P; } };
