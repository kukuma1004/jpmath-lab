import { ARENAS, ARENA_KEYS, RULE, DT, TAU, newRound, step, edge, outside, reach, dashSpeed, bot, soft } from './sim.js';
import { edgePath, paintPlate, cutPlate, underPlate, HALF, LOOK } from './plates.js';
import { SKIN, makeBlob, poke, wobble, drawTteok, drawBean, drawChili, drawJujube } from './tteok.js';
import * as au from './audio.js';

const $ = s => document.querySelector(s), stage = $('#stage'), view = $('#view'), ground = $('#ground');
const c = view.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);

// ── 화면 크기 ──
const V = { w: 0, h: 0, d: 1, tall: true, u: 1, rot: 0, cap: 2 };
function layout() {
  V.w = stage.clientWidth; V.h = stage.clientHeight; V.d = Math.min(V.cap, devicePixelRatio || 1); V.tall = V.h > V.w * 1.02;
  const minZone = V.tall ? clamp(V.h * .2, 132, 200) : 150;
  V.u = V.tall ? Math.min((V.w - 14) / 222, (V.h - 2 * minZone) / 256) : Math.min((V.h - 18) / 222, (V.w - 2 * minZone) / 256);
  V.u = Math.max(V.u, .8); V.rot = V.tall ? -Math.PI / 2 : 0;
  const span = V.tall ? Math.max(170, V.w - 212) : 0;
  const zone = V.tall ? V.h / 2 - 122 * V.u : V.w / 2 - 122 * V.u, pad = clamp(V.tall ? Math.min(zone * .56, V.w * .34) : Math.min(zone * .56, V.h * .3), 78, 190);
  for (const [k, v] of Object.entries({ span: (span || zone - 14) + 'px', zone: zone + 'px', pad: pad + 'px', gap: clamp(zone * .06, 8, 20) + 'px', plate: 122 * V.u + 'px', card: (V.tall ? 156 : 178) * V.u + 'px',
    h1: (V.tall ? Math.min(V.w * .235, zone * .62) : Math.min(zone * .62, V.h * .34)) + 'px' })) stage.style.setProperty('--' + k, v);
  stage.classList.toggle('tall', V.tall); stage.classList.toggle('wide', !V.tall);
  for (const cv of [view, ground]) { cv.width = V.w * V.d; cv.height = V.h * V.d; }
  V.px = Math.min(V.u * V.d, 5); tex.clear(); paintGround(); if (G) dress(); if (S.state === 'result') drawReplay();
}

// 두 사람의 색이 만나는 바닥. 가운데 물결은 원점 대칭(사인 곡선)이라 두 쪽 모양이 같다.
function paintGround() {
  const g = ground.getContext('2d'); g.setTransform(V.d, 0, 0, V.d, 0, 0); const L = Math.hypot(V.w, V.h), A = 13, W = 150;
  g.fillStyle = SKIN[1].field; g.fillRect(0, 0, V.w, V.h);
  g.translate(V.w / 2, V.h / 2); g.rotate(V.rot);
  const wave = () => { g.beginPath(); for (let y = -L; y <= L; y += 6) g.lineTo(A * Math.sin(y / W * TAU), y); };
  const leaf = r => { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .75, r, 0); g.quadraticCurveTo(0, r * .75, -r, 0); g.fill(); };
  const flower = r => { for (let k = 0; k < 5; k++) { g.save(); g.rotate(k / 5 * TAU); g.beginPath(); g.ellipse(r * .55, 0, r * .46, r * .34, 0, 0, TAU); g.fill(); g.restore(); } };
  const scatter = (sgn, col, f) => { g.fillStyle = col; const q = clamp(V.u * 34, 54, 110); for (let i = 0; i * q < L; i++) for (let j = -Math.ceil(L / q); j * q < L; j++) { g.save(); g.translate(sgn * (i + .5 + (j & 1) * .5) * q, j * q * .87); g.rotate(sgn > 0 ? i * 1.9 + j * 2.6 : i * 1.1 + j * .8); f(q * .2); g.restore(); } };
  scatter(1, SKIN[1].field2, leaf);
  g.save(); wave(); g.lineTo(-L, L); g.lineTo(-L, -L); g.closePath(); g.fillStyle = SKIN[0].field; g.fill(); g.clip(); scatter(-1, SKIN[0].field2, flower); g.restore();
  wave(); g.strokeStyle = '#fff4e0'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke();
}

// ── 접시 준비 ──
const tex = new Map(); let G = null, plate = null;
const LIGHT = -Math.PI * .66;                                     // 화면 기준 왼쪽 위에서 오는 빛
const lit = () => LIGHT - V.rot;
function build(sc) { const l = lit() + Math.PI, t = tex.get(G.key); return { key: G.key, sc, px: V.px, rot: V.rot, top: cutPlate(G.key, G.A, t, V.px, sc), under: underPlate(G.key, G.A, V.px, sc, Math.cos(l), Math.sin(l)) }; }
function dress() {
  if (!tex.has(G.key)) tex.set(G.key, paintPlate(G.key, G.A, V.px));
  const n = plate?.next, use = n && n.key === G.key && n.sc === G.scale && n.px === V.px && n.rot === V.rot ? n : build(G.scale); plate = { ...use, tex: tex.get(G.key), cracks: null };
}

// ── 진행 ──
const S = { state: 'title', solo: false, score: [0, 0], tally: [0, 0], round: 0, order: [], t: 0, slow: 1, stop: 0, shake: 0, kick: [0, 0], ready: [false, false], last: null, paused: false };
let blobs = [makeBlob(), makeBlob()], parts = [], shards = [], smears = [], floats = [], ai = null, demo = null, acc = 0, seed = (Math.random() * 1e9) | 0;
const down = [false, false], pointers = new Map();
const side = [0, 1].map(i => { const el = $('#side' + i); el.innerHTML = '<div class="pad"><div class="txt"><p class="say"></p><p class="sub"></p></div><b>꾹</b></div><div class="skewer"><i></i><i></i><i></i></div>'; return { el, say: el.querySelector('.say'), sub: el.querySelector('.sub'), pad: el.querySelector('.pad'), key: el.querySelector('.pad b'), dots: [...el.querySelectorAll('.skewer i')] }; });
const say = (i, big = '', sub = '') => { const s = side[i]; if (s.say.textContent !== big) { s.say.textContent = big; s.say.classList.remove('pop'); if (big) { void s.say.offsetWidth; s.say.classList.add('pop'); } } if (s.sub.textContent !== sub) s.sub.textContent = sub; };
const sayAll = (a, b) => { say(0, a, b); say(1, a, b); };
const state = s => { S.state = s; S.t = 0; stage.dataset.state = s; };
const panOf = i => V.tall ? 0 : i ? .45 : -.45;
let keyboard = matchMedia('(hover: hover) and (pointer: fine)').matches;
function labels() { for (const i of [0, 1]) side[i].key.textContent = S.solo && i ? '떡' : keyboard && !V.tall ? 'AL'[i] : '꾹'; stage.classList.toggle('face', V.tall && !S.solo); }
function score() { for (const i of [0, 1]) side[i].dots.forEach((d, k) => d.classList.toggle('on', k < S.score[i])); }

function fresh(key) { G = newRound(key, seed = (seed * 1103515245 + 12345) >>> 0); acc = 0; parts = []; shards = []; smears = []; floats = []; S.slow = 1; S.stop = 0; blobs = [makeBlob(), makeBlob()]; blobs.forEach((b, i) => { b.look = G.p[i].ang; }); dress(); au.chargeOff(0); au.chargeOff(1); }

function title() { S.solo = false; S.score = [0, 0]; score(); S.tally = [0, 0]; au.music(false); demo = [bot(.75, Math.random), bot(.75, Math.random)]; ai = null; fresh('soban'); labels(); sayAll(); state('title'); }
function begin(solo) {                                             // 연습 겸 준비: 각자 한 번 눌렀다 떼 본다
  S.solo = solo; demo = null; ai = solo ? bot(.3, Math.random) : null; S.score = [0, 0]; score(); S.round = 0; S.ready = [false, solo]; labels(); fresh('soban'); state('ready');
  const how = keyboard && !V.tall ? i => `${'AL'[i]} 키를 누르면 버티고, 떼면 돌진!` : () => '누르면 버티고, 떼면 돌진!';
  say(0, '', how(0)); say(1, '', solo ? '컴퓨터' : how(1));
  document.activeElement?.blur();
}
function nextRound() {
  if (!S.round) { S.order = ['soban', ...ARENA_KEYS.filter(k => k !== 'soban').map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1])]; }
  const key = S.order[S.round % S.order.length]; S.round++; fresh(key); state('intro'); sayAll(G.A.name, G.A.eq); au.music(true); au.hurry(1); au.sfx('count');
}
function finish() {
  const w = S.score[0] > S.score[1] ? 0 : 1; S.tally[w]++; S.last = { ko: S.ko, w }; state('result'); au.music(false); au.sfx('win'); drawReplay();
  const again = S.solo ? '꾹 누르면 한 판 더' : '둘 다 꾹 누르면 한 판 더', k = S.ko, s = k && k.s;
  const why = s ? (s.deg < 4 ? '정면으로 쾅! 힘 100%' : `${Math.round(s.deg)}° 빗맞아 힘 ${Math.round(s.cos * 100)}%`) : '마지막은 헛디딤';
  S.lines = [w, 1 - w].map((i, lost) => [i, lost ? '아깝다!' : '이겼다!', S.tally[0] + S.tally[1] > 1 ? `지금까지 ${S.tally[i]} : ${S.tally[1 - i]}` : why, again]);
  for (const [i, a, b] of S.lines) say(i, a, b);
  S.ready = [false, S.solo];
}

// ── 조작 ──
function hit(i, on) {
  if (S.solo) { if (i !== 0) i = 0; }
  if (on) au.wake();
  if (S.paused || S.state === 'title') return;
  if (S.state === 'result') { if (on && S.t > 1.3 && !S.ready[i]) { S.ready[i] = true; side[i].pad.classList.add('down'); side[i].pad.style.setProperty('--c', 1); au.sfx('ready', panOf(i)); say(i, side[i].say.textContent, '준비 끝, 한 판 더!'); if (S.ready[0] && S.ready[1]) { S.score = [0, 0]; score(); S.round = 0; setTimeout(() => S.state === 'result' && nextRound(), 450); } } return; }
  down[i] = on;
}
const sideAt = e => { const r = stage.getBoundingClientRect(); return V.tall ? (e.clientY - r.top > r.height / 2 ? 0 : 1) : (e.clientX - r.left < r.width / 2 ? 0 : 1); };
const release = id => { const i = pointers.get(id); if (i === undefined) return; pointers.delete(id); if (![...pointers.values()].includes(i)) hit(i, false); };
stage.addEventListener('pointerdown', e => { if (e.target.closest('button, a, dialog')) return; e.preventDefault(); if (e.pointerType === 'touch') { if (keyboard) { keyboard = false; labels(); } } const i = S.solo ? 0 : sideAt(e); pointers.set(e.pointerId, i); hit(i, true); });
addEventListener('pointerup', e => release(e.pointerId)); addEventListener('pointercancel', e => release(e.pointerId));
for (const n of ['touchstart', 'touchmove', 'gesturestart']) stage.addEventListener(n, e => { if (!e.target.closest?.('button, a, dialog')) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
const LEFT = /^(Key[QWERTASDFGZXCVB]|Digit[1-5]|Tab)$/, RIGHT = /^(Key[YUIOPHJKLNM]|Digit[6-90]|Semicolon|Quote|Comma|Period|Slash|Bracket.*|Enter|Arrow.*|Numpad.*)$/;
const keyDown = new Set();
function keySide(code) { return S.solo && (LEFT.test(code) || RIGHT.test(code) || code === 'Space') ? 0 : LEFT.test(code) ? 0 : RIGHT.test(code) ? 1 : -1; }
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (!S.paused && S.state !== 'title') { e.preventDefault(); pause(true); } return; }
  if (S.paused || S.state === 'title' || e.ctrlKey || e.metaKey || e.altKey) return; const i = keySide(e.code); if (i < 0) return; e.preventDefault(); if (e.repeat || keyDown.has(e.code)) return;
  if (!keyboard) { keyboard = true; labels(); } keyDown.add(e.code); hit(i, true); });
addEventListener('keyup', e => { if (!keyDown.delete(e.code)) return; const i = keySide(e.code); if (i >= 0 && ![...keyDown].some(k => keySide(k) === i)) hit(i, false); });
const letGo = () => { pointers.clear(); keyDown.clear(); down[0] = down[1] = false; };

const menu = $('#menu');
function pause(on) { if (on === S.paused || S.state === 'title') return; S.paused = on; letGo(); au.chargeOff(0); au.chargeOff(1); if (on) { au.music(false); menu.showModal(); } else { menu.close(); if (['intro', 'play', 'ko'].includes(S.state)) au.music(true); last = 0; } }
menu.addEventListener('cancel', e => { e.preventDefault(); pause(false); });
$('#pause').onclick = () => pause(true); $('#resume').onclick = () => pause(false);
$('#restart').onclick = () => { const s = S.solo; pause(false); begin(s); }; $('#quit').onclick = () => { pause(false); title(); };
$('#two').onclick = () => { au.wake(); au.sfx('go'); begin(false); }; $('#solo').onclick = () => { au.wake(); au.sfx('go'); begin(true); };
document.addEventListener('visibilitychange', () => { if (document.hidden && S.state !== 'title' && S.state !== 'result') pause(true); }); addEventListener('blur', letGo);
const soundIcon = () => { const m = au.isMuted(); $('#sound').setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기'); $('#sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400"/>'}</svg>`; };
$('#sound').onclick = () => { au.wake(); au.setMuted(!au.isMuted()); soundIcon(); };

// ── 효과 ──
const puff = (x, y, n, col, sp, size, dir = null, wide = TAU) => { for (let i = 0; i < n; i++) { const a = dir === null ? rnd(0, TAU) : dir + rnd(-wide / 2, wide / 2), v = rnd(.25, 1) * sp; parts.push({ k: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(.5, 1) * size, t: 0, T: rnd(.35, .75), col }); } };
const crumb = (x, y, n, cols, sp, dir, wide) => { for (let i = 0; i < n; i++) { const a = dir + rnd(-wide / 2, wide / 2), v = rnd(.3, 1) * sp; parts.push({ k: 'crumb', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(.7, 1.7), t: 0, T: rnd(.4, .9), col: cols[i % cols.length] }); } };
const wave = (x, y, r, col, T = .32) => parts.push({ k: 'wave', x, y, r, t: 0, T, col });
const word = (x, y, text, i, size = 15) => floats.push({ x, y, text, i, t: 0, size });
const FLOUR = 1, flour = (() => { const s = document.createElement('canvas'); s.width = s.height = 48; const g = s.getContext('2d'), r = g.createRadialGradient(24, 24, 2, 24, 24, 24); r.addColorStop(0, 'rgba(255,250,238,.95)'); r.addColorStop(.45, 'rgba(255,248,232,.6)'); r.addColorStop(1, 'rgba(255,246,228,0)'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); return s; })();

function onEvent(e) {
  const quiet = S.state === 'title', p = e.i !== undefined ? G.p[e.i] : null, b = p && blobs[e.i], snd = (...a) => { if (!quiet) au.sfx(...a); };
  switch (e.k) {
    case 'press': if (!quiet) au.chargeOn(e.i, panOf(e.i)); break;
    case 'dash': au.chargeOff(e.i); snd('dash', e.c, panOf(e.i)); poke(b, e.ang + Math.PI, .9 + e.c * 1.6); puff(e.x - Math.cos(e.ang) * 10, e.y - Math.sin(e.ang) * 10, 5 + e.c * 9 | 0, FLOUR, 60 + 70 * e.c, 6, e.ang + Math.PI, 1.5); b.dash = .3; b.fire = e.hot;
      if (S.state === 'ready' && !S.ready[e.i]) { S.ready[e.i] = true; snd('ready', panOf(e.i)); say(e.i, '준비 끝!', '상대를 기다려요'); if (S.ready[0] && S.ready[1]) { S.go = S.t + 2; sayAll('접시 밖으로!', '상대를 밀어내면 떡 하나'); } } break;
    case 'hit': { const a = Math.atan2(e.ny, e.nx), w = e.pow; snd('hit', w); poke(blobs[0], a, 1 + w * 5.5); poke(blobs[1], a + Math.PI, 1 + w * 5.5); G.p[0].hold || (blobs[0].hurt = .12 + w * .35); G.p[1].hold || (blobs[1].hurt = .12 + w * .35);
      wave(e.x, e.y, 14 + w * 34, '#fff'); puff(e.x, e.y, 5 + w * 16 | 0, FLOUR, 70 + w * 170, 7); for (const s of [1, -1]) crumb(e.x, e.y, 3 + w * 9 | 0, ['#fff4e0', '#ffd45e', '#f6c98a'], 130 + w * 190, a + s * Math.PI / 2, 1.1);
      if (!calm) { S.stop = Math.max(S.stop, w > .25 ? .03 + w * .085 : 0); S.shake = Math.max(S.shake, w * 1); S.kick = [Math.cos(a) * w * 5, Math.sin(a) * w * 5]; } if (!quiet && w > .3) navigator.vibrate?.(12 + w * 28 | 0); if (w > .8 && !quiet) word(e.x, e.y, '찰싹!', -1, 13 + w * 5); break; }
    case 'peg': snd('peg', e.pow); poke(b, Math.atan2(-e.ny, -e.nx), 1.5 + e.pow * 3); b.hurt = .2; wave(e.x, e.y, 16, '#ffd9a0'); crumb(e.x, e.y, 8, ['#9a2a1b', '#ffd45e'], 150, Math.atan2(e.ny, e.nx), 1.6); break;
    case 'pegfall': shards.push({ jujube: true, x: e.x, y: e.y, vx: 0, vy: 0, w: rnd(-3, 3), t: 0 }); break;
    case 'warn': { snd('warn'); const l = []; for (let k = 0; k < 16; k++) { const a0 = (k + rnd(.2, .8)) / 16 * TAU, pts = []; for (let f = 0; f <= 5; f++) { const s = mix(e.to, G.scale, f / 5), a = a0 + rnd(-.05, .05); pts.push([a, s]); } l.push(pts); } plate.cracks = { l, to: e.to }; { const g = G, pl = plate; setTimeout(() => { if (G === g && plate === pl) pl.next = build(e.to); }, 250); }   // 깨질 때 멈칫하지 않게 미리 그려 둔다
      au.hurry(1.18 + G.cut * .14); break; }
    case 'crack': { snd('crack'); if (!calm) S.shake = Math.max(S.shake, .8); const old = plate.tex, cuts = plate.cracks?.l.map(q => q[0][0]) || [], n = cuts.length || 16, l = lit() + Math.PI;
      for (let k = 0; k < n; k++) { const a0 = cuts[k] ?? k / n * TAU, a1 = (cuts[(k + 1) % n] ?? 0) + (k === n - 1 ? TAU : 0), m = (a0 + a1) / 2; shards.push({ a0, a1, s0: e.to, s1: e.from, tex: old, rot: G.rot, x: 0, y: 0, vx: Math.cos(m) * rnd(24, 60), vy: Math.sin(m) * rnd(24, 60), w: rnd(-.7, .7), t: -rnd(0, .12), m }); }
      for (let k = 0; k < 30; k++) { const a = rnd(0, TAU), r = G.A.rad(a) * e.to; puff(Math.cos(a + G.rot) * r, Math.sin(a + G.rot) * r, 1, FLOUR, 60, 6); }
      G.scale = e.to; dress(); break; }
    case 'item': snd('item'); for (const it of G.items) wave(it.x, it.y, 18, '#fff'); break;
    case 'pick': snd(e.kind, panOf(e.i)); wave(e.x, e.y, 30, e.kind === 'bean' ? '#ffb3bd' : '#ff9a5c'); poke(b, rnd(0, TAU), 2.5); if (!quiet) word(p.x, p.y, e.kind === 'bean' ? '묵직!' : '매콤!', e.i); break;
    case 'fall': snd('fall', panOf(e.i)); au.chargeOff(e.i); b.splat = false; if (!quiet && !calm && S.state === 'play') S.slow = .32; break;
  }
}

// ── 한 걸음 ──
function tick(real) {
  if (S.stop > 0) { S.stop -= real; real *= .04; }
  S.t += real; S.slow = mix(S.slow, 1, 1 - Math.exp(-real * 2.6)); const dt = real * S.slow;
  const run = S.state !== 'intro' || S.t > 1.25;
  if (run) { acc = Math.min(acc + dt, .1); while (acc >= DT) { acc -= DT;
    const d = S.state === 'title' ? [demo[0](G, 0), demo[1](G, 1)] : S.state === 'play' || S.state === 'ready' ? [down[0], ai && S.state === 'play' ? ai(G, 1) : S.solo ? false : down[1]] : [false, false];
    step(G, d); for (const e of G.ev) onEvent(e); G.ev.length = 0;
    for (const q of G.p) { q.trail.push(q.x, q.y); if (q.trail.length > 40) q.trail.splice(0, 2); if (!q.alive && !blobs[q.i].splat && q.fallT > .42) land(q); } } }
  if (S.state === 'intro' && S.t > 1.25) { state('play'); sayAll('시작!'); au.sfx('go'); }
  else if (S.state === 'play') { if (S.t > .8 && side[0].say.textContent === '시작!') sayAll(); if (G.over) { S.ko = G.ko; state('ko'); au.chargeOff(0); au.chargeOff(1); if (G.loser < 0) sayAll('비겼다!', '점수 없이 한 번 더'); else { const w = 1 - G.loser; S.score[w]++; blobs[w].joy = 9; } } }
  else if (S.state === 'ko') { if (S.t > .75 && !S.told && G.loser >= 0) { S.told = true; score(); au.sfx('point'); const w = 1 - G.loser; say(w, G.ko.cause === 'hit' ? '밀어냈다!' : '버텼다!', ''); say(1 - w, G.ko.cause === 'hit' ? '으악!' : '헛디뎠다!', ''); } if (S.t > (G.loser < 0 ? 1.5 : 2.1)) { S.told = false; if (Math.max(...S.score) >= RULE.win) finish(); else { if (G.loser < 0) S.round--; if (S.solo) ai = bot(clamp(.3 + S.score[0] * .16 + S.tally[0] * .1, .2, .85), Math.random); nextRound(); } } }
  else if (S.state === 'ready') { if (S.go && S.t > S.go) { S.go = 0; nextRound(); } else if (G.over && S.t > 0 && G.t - G.overT > .9) { const r = S.t; fresh('soban'); S.t = r; } }
  else if (S.state === 'title' && G.over && G.t - G.overT > 1.4) fresh('soban');
  else if (S.state === 'result' && S.t > 1.3 && S.lines) { for (const [i, a, , z] of S.lines) if (!S.ready[i]) { if (S.solo && i) continue; if (S.t > 3) say(i, a, z); } if (S.t > 3) S.lines = null; }
  for (const i of [0, 1]) { const q = G.p[i], b = blobs[i], pd = side[i].pad, ch = q.hold ? q.charge : 0; wobble(b, Math.min(dt, .03)); b.hurt -= dt; b.joy -= dt; b.dash = (b.dash || 0) - dt; b.blink -= dt; if (b.blink < -.12) b.blink = rnd(1.5, 4);
    let da = (q.ang - b.look) % TAU; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; b.look += da * (1 - Math.exp(-dt * 14));
    if (S.state !== 'result') { pd.classList.toggle('down', !!(q.hold || (down[i] && S.state !== 'intro'))); pd.classList.toggle('full', ch >= 1); if (pd.c !== ch) { pd.c = ch; pd.style.setProperty('--c', ch.toFixed(3)); } } }
  for (const p of parts) { p.t += dt; const f = Math.exp(-dt * (p.k === 'puff' ? 5 : 3.2)); if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= f; p.vy *= f; } } if (parts.length) parts = parts.filter(p => p.t < p.T);
  for (const s of shards) { s.t += dt; if (s.t > 0) { s.x += s.vx * dt; s.y += s.vy * dt; } } if (shards.length) shards = shards.filter(s => s.t < .8);
  for (const f of floats) f.t += dt; if (floats.length) floats = floats.filter(f => f.t < .9);
  S.shake *= Math.exp(-real * 9); S.kick = S.kick.map(k => k * Math.exp(-real * 14));
}
function land(q) { const b = blobs[q.i], d = 1; b.splat = true; if (S.state !== 'title') au.sfx('splat', panOf(q.i)); smears.push({ x: q.x, y: q.y, i: q.i, a: Math.atan2(q.vy, q.vx), s: rnd(0, 9) }); puff(q.x, q.y, 16, FLOUR, 120, 8); q.vx = q.vy = 0; for (let k = 0; k < 4; k++) poke(b, rnd(0, TAU), 2.6); if (!calm) S.shake = Math.max(S.shake, .5); }

// ── 그리기 ──
const blobShadow = (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 8, 32, 32, 32); r.addColorStop(0, 'rgba(25,6,8,.62)'); r.addColorStop(.6, 'rgba(25,6,8,.34)'); r.addColorStop(1, 'rgba(25,6,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s; })();
const shade = (x, y, r, lift = 0) => { const a = lit() + Math.PI, k = r * (.2 + lift); c.drawImage(blobShadow, x + Math.cos(a) * k - r * 1.3, y + Math.sin(a) * k - r * 1.3, r * 2.6, r * 2.6); };
const upOf = i => (V.tall && !S.solo && S.state !== 'title' && i ? Math.PI / 2 : -Math.PI / 2) - V.rot;    // 마주 앉으면 자기 떡이 바로 보인다

function drawPlayer(q) {
  const b = blobs[q.i], sp = Math.hypot(q.vx, q.vy), l = lit(); let r = q.r, sx = 1, sy = 1, dir = 0, x = q.x, y = q.y;
  if (!q.alive) { const f = clamp(q.fallT / .42, 0, 1); r *= mix(1, .74, f * f); }
  if (q.hold) { dir = q.ang; sx = 1 - .15 * q.charge; sy = 1 + .1 * q.charge; if (q.charge >= 1) { x += rnd(-.5, .5); y += rnd(-.5, .5); } }
  else if (sp > 20 && q.alive) { dir = Math.atan2(q.vy, q.vx); sx = 1 + Math.min(.2, sp * .0006); sy = 1 / sx; }
  const left = sp > 10 ? reach(sp) : 0, danger = q.alive && !q.hold && (outside(G, q.x + (sp ? q.vx / sp * left : 0), q.y + (sp ? q.vy / sp * left : 0)) || Math.hypot(q.x, q.y) > edge(G, q.x, q.y) * .9);
  const mood = !q.alive ? 'fall' : b.joy > 0 ? 'joy' : q.hold ? 'push' : b.hurt > 0 ? 'hurt' : danger ? 'scare' : b.dash > 0 ? 'dash' : 'calm';
  c.save(); c.translate(x, y); if (mood === 'joy' && !calm) { const j = Math.abs(Math.sin(S.t * 9)); sy *= 1 + .06 * j; const k = j * 3.5, u = upOf(q.i); c.translate(Math.cos(u) * k, Math.sin(u) * k); }
  drawTteok(c, b, { r, side: q.i, up: upOf(q.i), look: b.look, mood, sx, sy, dir, light: l, hot: q.hot, bean: q.big > 0 && (q.big > 1.2 || (q.big * 8 | 0) % 2), soft: q.soft, t: S.t, wink: mood === 'calm' && b.blink < 0 });
  c.restore();
}
function drawAim(q) {
  if (!q.alive || G.over && S.state !== 'title') return; const s = SKIN[q.i], ca = Math.cos(q.ang), sa = Math.sin(q.ang);
  c.save(); c.translate(q.x, q.y);
  if (q.hold) {                                                    // 화살표 = 방향과 크기. 점선 끝이 멈출 자리
    const L = reach(dashSpeed(q.charge, q.hot)), ex = q.x + ca * L, ey = q.y + sa * L, off = outside(G, ex, ey), col = off ? '#ffd45e' : '#fff';
    c.lineCap = 'round'; for (const [w, k] of [[4.4, s.line], [2.3, col]]) { c.strokeStyle = k; c.lineWidth = w; c.setLineDash([.01, 6.2]); c.beginPath(); c.moveTo(ca * (q.r + 5), sa * (q.r + 5)); c.lineTo(ca * Math.max(q.r + 5, L - 2), sa * Math.max(q.r + 5, L - 2)); c.stroke(); } c.setLineDash([]);
    c.save(); c.translate(ca * L, sa * L); for (const [w, k] of [[3.4, s.line], [1.5, col]]) { c.strokeStyle = k; c.lineWidth = w; if (off) { c.beginPath(); c.moveTo(-5, -5); c.lineTo(5, 5); c.moveTo(5, -5); c.lineTo(-5, 5); c.stroke(); } else { c.setLineDash([5, 4]); c.beginPath(); c.arc(0, 0, q.r * .8, 0, TAU); c.stroke(); c.setLineDash([]); } } c.restore();
    const R = q.r + 4.2; c.lineWidth = 3.8; c.strokeStyle = 'rgba(40,10,14,.45)'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); const late = (q.holdT - RULE.charge) / (RULE.holdMax - RULE.charge);
    c.lineWidth = 2.4; c.strokeStyle = q.charge < 1 ? '#fff4e0' : (late * 14 | 0) % 2 ? '#ff5a3c' : '#ffd45e'; c.beginPath(); c.arc(0, 0, R, q.ang - Math.PI * q.charge, q.ang + Math.PI * q.charge); c.stroke();
  }
  c.rotate(q.ang); c.translate(q.r + (q.hold ? 8 + q.charge * 3 : 6 + Math.sin(S.t * 7) * .5), 0); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-1.5, -6.6); c.lineTo(9, 0); c.lineTo(-1.5, 6.6); c.lineTo(.6, 0); c.closePath();
  c.strokeStyle = s.line; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.2; c.stroke(); c.fillStyle = q.cool > 0 ? '#d8c3b0' : s.deep; c.fill();
  c.restore();
}
function drawShard(s) {
  const f = clamp(s.t / .8, 0, 1); c.save(); c.globalAlpha = 1 - f ** 3;
  if (s.jujube) { c.translate(s.x, s.y); c.scale(1 - f * .4, 1 - f * .4); drawJujube(c, G.A.pegR, lit()); c.restore(); return; }
  c.rotate(s.rot); const A = ARENAS[G.key], rm = A.rad(s.m) * (s.s0 + s.s1) / 2, mx = Math.cos(s.m) * rm, my = Math.sin(s.m) * rm, z = 1 - f * .34;
  c.translate(mx + s.x, my + s.y); c.rotate(s.w * f); c.scale(z, z); c.translate(-mx, -my);
  c.beginPath(); for (let k = 0; k <= 10; k++) { const a = mix(s.a0, s.a1, k / 10), r = A.rad(a) * s.s1; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let k = 10; k >= 0; k--) { const a = mix(s.a0, s.a1, k / 10), r = A.rad(a) * s.s0; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
  c.save(); c.clip(); c.drawImage(s.tex, -HALF, -HALF, HALF * 2, HALF * 2); c.fillStyle = `rgba(20,6,8,${f * .5})`; c.fillRect(-HALF, -HALF, HALF * 2, HALF * 2); c.restore(); c.strokeStyle = LOOK[G.key].side; c.lineWidth = 1.4; c.stroke(); c.restore();
}
function smear(m) { c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.fillStyle = SKIN[m.i].shade; c.globalAlpha = .5; c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, r = 15 + 3.2 * Math.sin(a * 5 + m.s) + 2 * Math.sin(a * 8 + m.s * 2); c.lineTo(Math.cos(a) * r * 1.12, Math.sin(a) * r); } c.fill(); c.restore(); }

function draw() {
  const k = V.u * V.d; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height);
  const j = S.shake * 4.5; c.setTransform(k, 0, 0, k, V.w * V.d / 2 + rnd(-j, j) * V.d, V.h * V.d / 2 + rnd(-j, j) * V.d); c.rotate(V.rot); c.translate(S.kick[0], S.kick[1]);
  for (const m of smears) smear(m);
  const [a, b] = G.p, inPit = q => !q.alive && G.A.hole && Math.hypot(q.x, q.y) < G.A.hole + 14;
  c.save(); if (G.A.turn) c.rotate(0); c.drawImage(plate.under, -HALF, -HALF, HALF * 2, HALF * 2); c.restore();
  for (const s of shards) if (s.t >= 0) drawShard(s);
  for (const q of G.p) if (!q.alive && !inPit(q)) { shade(q.x, q.y, q.r * .8, .1); drawPlayer(q); }     // 상 위에 떨어진 떡은 접시 아래에
  c.save(); c.rotate(G.rot); c.drawImage(plate.top, -HALF, -HALF, HALF * 2, HALF * 2);
  for (const s of shards) if (!s.jujube && s.t < 0) { const t = s.t; s.t = 0; const r = s.rot; s.rot = 0; drawShard(s); s.t = t; s.rot = r; }
  if (G.warn && plate.cracks) { const w = plate.cracks, on = .5 + .5 * Math.sin(G.warn * 26); c.save(); edgePath(c, G.A, G.scale); const N = 144; for (let i = N; i >= 0; i--) { const t = i / N * TAU, r = G.A.rad(t) * w.to; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.fillStyle = `rgba(214,38,30,${.16 + .34 * on})`; c.fill('evenodd');
    c.lineJoin = c.lineCap = 'round'; const gr = clamp(G.warn * 1.4, 0, 1); for (const [lw, col] of [[2.2, 'rgba(28,8,6,.85)'], [.7, 'rgba(255,240,220,.8)']]) { c.strokeStyle = col; c.lineWidth = lw; for (const pts of w.l) { c.beginPath(); pts.forEach(([t, s], i) => { if (i / 5 <= 1 && (1 - i / 5) <= gr + .01) { const r = G.A.rad(t) * s; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } }); c.stroke(); } edgePath(c, G.A, w.to); c.globalAlpha = gr; c.stroke(); c.globalAlpha = 1; } c.restore(); }
  c.restore();
  for (const q of G.p) if (inPit(q)) { c.save(); c.beginPath(); c.arc(0, 0, G.A.hole + 1, 0, TAU); c.clip(); c.globalAlpha = 1 - clamp((q.fallT - .2) / .4, 0, 1); const f = 1 - clamp(q.fallT / .7, 0, .6); const r = q.r; q.r *= f; drawPlayer(q); q.r = r; c.restore(); }
  for (const it of G.items) { const n = clamp(it.t / .35, 0, 1), e = 1 + (1 - n) * 1.6, end = RULE.itemLife - it.t; if (end < 1.5 && (it.t * 9 | 0) % 2) continue; c.save(); shade(it.x, it.y, 8, .15 + (1 - n)); c.translate(it.x, it.y); c.globalAlpha = n; const bob = 1 + Math.sin(it.t * 5) * .05; c.scale(e * bob, e * bob); c.fillStyle = 'rgba(255,244,224,.92)'; c.strokeStyle = 'rgba(58,26,28,.55)'; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.fill(); c.stroke(); c.rotate(upOf(0) + Math.PI / 2); it.kind === 'bean' ? drawBean(c, 6.6, lit()) : drawChili(c, 5.8); c.restore(); }
  for (const m of G.pegs) if (m.on) { shade(m.x, m.y, G.A.pegR * 1.05); c.save(); c.translate(m.x, m.y); const z = 1 + Math.sin(m.hit * 30) * m.hit * .7; c.scale(z, z); drawJujube(c, G.A.pegR, lit()); c.restore(); }
  for (const q of G.p) if (q.alive) { shade(q.x, q.y, q.r * 1.02); const sp = Math.hypot(q.vx, q.vy); if (sp > 130 && q.trail.length > 12) { c.lineCap = 'round'; for (let n = 0; n < q.trail.length - 4; n += 2) { const f = n / q.trail.length; c.strokeStyle = blobs[q.i].fire ? '#ff7a45' : SKIN[q.i].light; c.globalAlpha = f * .42 * clamp((sp - 130) / 100, 0, 1); c.lineWidth = q.r * 1.5 * f; c.beginPath(); c.moveTo(q.trail[n], q.trail[n + 1]); c.lineTo(q.trail[n + 2], q.trail[n + 3]); c.stroke(); } c.globalAlpha = 1; } }
  if (S.state !== 'intro' || S.t > .35) for (const q of G.p) drawAim(q);
  for (const q of G.p) if (q.alive) drawPlayer(q);
  for (const p of parts) { const f = p.t / p.T; if (p.k === 'puff') { const R = p.r * (.9 + f * 1.5); c.globalAlpha = .8 * (1 - f); c.drawImage(flour, p.x - R, p.y - R, R * 2, R * 2); c.globalAlpha = 1; } else if (p.k === 'crumb') { c.globalAlpha = 1 - f ** 2; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.globalAlpha = 1; } else { c.globalAlpha = 1 - f; c.strokeStyle = p.col; c.lineWidth = 4.5 * (1 - f) + .4; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - (1 - f) ** 3), 0, TAU); c.stroke(); c.globalAlpha = 1; } }
  for (const f of floats) for (const v of f.i < 0 && V.tall && !S.solo ? [0, 1] : [Math.max(0, f.i)]) { const u = upOf(v), e = f.t < .12 ? f.t / .12 * 1.25 : 1.25 - .25 * clamp((f.t - .12) / .1, 0, 1), o = (f.i < 0 ? 20 : 27) + f.t * 9; c.save(); c.translate(f.x + Math.cos(u) * o, f.y + Math.sin(u) * o); c.rotate(u + Math.PI / 2); c.scale(e, e); c.globalAlpha = clamp((.9 - f.t) * 4, 0, 1); c.font = `400 ${f.size}px 'Gasoek One','IBM Plex Sans KR',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = f.i < 0 ? '#3a1a1c' : SKIN[f.i].line; c.lineWidth = f.size * .26; c.strokeText(f.text, 0, 0); c.fillStyle = '#fff4e0'; c.fillText(f.text, 0, 0); c.restore(); }
}

// 결정타 그림: 돌진 화살표, 닿은 순간, 두 중심을 잇는 선과 그 사이 각
function drawReplay() {
  const cv = $('#replay'), D = V.d, W = $('#card').clientWidth || 178 * V.u; cv.width = cv.height = W * D; const r = cv.getContext('2d'), z = W * D / 200, ko = S.last?.ko; r.scale(z, z); r.translate(100, 100);
  r.fillStyle = '#fff4e0'; r.beginPath(); r.arc(0, 0, 98, 0, TAU); r.fill(); r.strokeStyle = '#3a1a1c'; r.lineWidth = 1.6; r.beginPath(); r.arc(0, 0, 94.5, 0, TAU); r.stroke();
  if (!ko) return; r.beginPath(); r.arc(0, 0, 93, 0, TAU); r.clip(); r.rotate(V.rot); const A = ARENAS[ko.key], far = Math.max(A.rad(0) * ko.scale, 100 * ko.scale, Math.hypot(...ko.out) + 26, ...(ko.s ? [Math.hypot(ko.s.hx, ko.s.hy) + 16, ko.s.from ? Math.hypot(ko.s.from.x, ko.s.from.y) + 16 : 0] : [])), q = Math.min(1.05, 88 / far); r.scale(q, q); const ink = '#3a1a1c';
  r.save(); edgePath(r, A, ko.scale, 0, ko.rot); r.fillStyle = '#f3dfbd'; r.fill(); r.strokeStyle = ink; r.lineWidth = 2; r.stroke(); if (A.hole) { r.beginPath(); r.arc(0, 0, A.hole, 0, TAU); r.fillStyle = '#fff4e0'; r.fill(); r.stroke(); } r.restore();
  const L = 1 - S.last.w, W0 = S.last.w, face = (i, x, y, mood, al = 1, look = 0) => { r.save(); r.globalAlpha = al; r.translate(x, y); drawTteok(r, null, { r: 15, side: i, up: upOf(i), look, mood, light: lit(), t: 0 }); r.restore(); };
  const arrow = (x0, y0, x1, y1, col, w = 5) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 11; r.strokeStyle = r.fillStyle = col; r.lineWidth = w; r.lineCap = 'round'; r.lineJoin = 'round'; r.beginPath(); r.moveTo(x0, y0); r.lineTo(x1 - Math.cos(a) * h, y1 - Math.sin(a) * h); r.stroke(); r.save(); r.translate(x1, y1); r.rotate(a); r.beginPath(); r.moveTo(0, 0); r.lineTo(-h * 1.25, -h * .72); r.lineTo(-h * 1.25, h * .72); r.closePath(); r.fill(); r.stroke(); r.restore(); };
  const [ox, oy] = ko.out;
  if (ko.s) { const s = ko.s, av = Math.atan2(s.hv[1], s.hv[0]), an = Math.atan2(s.n[1], s.n[0]), f = s.from || { x: s.hx - Math.cos(av) * 50, y: s.hy - Math.sin(av) * 50 };
    face(W0, f.x, f.y, 'push', .4, av); { const dx = s.hx - f.x, dy = s.hy - f.y, m = Math.hypot(dx, dy); if (m > 34) arrow(f.x, f.y, s.hx - dx / m * 18, s.hy - dy / m * 18, SKIN[W0].deep); }
    const l = Math.hypot(ox - s.vx, oy - s.vy) || 1; arrow(s.vx, s.vy, ox + (ox - s.vx) / l * 22, oy + (oy - s.vy) / l * 22, SKIN[L].deep);
    face(W0, s.hx, s.hy, 'dash', 1, av); face(L, s.vx, s.vy, 'hurt', 1, an + Math.PI);
    if (s.deg >= 4) { r.setLineDash([4, 4]); r.strokeStyle = ink; r.lineWidth = 2; for (const t of [av, an]) { r.beginPath(); r.moveTo(s.hx, s.hy); r.lineTo(s.hx + Math.cos(t) * 62, s.hy + Math.sin(t) * 62); r.stroke(); } r.setLineDash([]);
      let d = an - av; d = Math.atan2(Math.sin(d), Math.cos(d)); r.beginPath(); r.arc(s.hx, s.hy, 44, av, av + d, d < 0); r.lineWidth = 3; r.stroke();
      const m = av + d / 2; for (const v of V.tall && !S.solo ? [0, 1] : [0]) { const u = upOf(v), side = V.tall && !S.solo ? (v ? -1 : 1) : 0; r.save(); const mx = s.hx + Math.cos(m) * 74, my = s.hy + Math.sin(m) * 74, lim = Math.min(1, (82 / q - 22) / Math.hypot(mx, my)); r.translate(mx * lim - Math.cos(u) * 10 * Math.abs(side), my * lim - Math.sin(u) * 10 * Math.abs(side)); r.rotate(u + Math.PI / 2); r.font = "700 17px 'IBM Plex Sans KR',sans-serif"; r.textAlign = 'center'; r.textBaseline = 'middle'; r.lineJoin = 'round'; r.strokeStyle = '#fff4e0'; r.lineWidth = 6; r.strokeText(Math.round(s.deg) + '°', 0, 0); r.fillStyle = ink; r.fillText(Math.round(s.deg) + '°', 0, 0); r.restore(); } }
  } else { const f = ko.dash; if (f) { face(L, f.x, f.y, 'push', .4, f.ang); arrow(f.x, f.y, ox, oy, SKIN[L].deep); } face(L, ox, oy, 'fall'); }
}

// ── 돌리기 ──
let last = 0, slowT = 0, slowN = 0;
function frame(now) { const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
  if (dt && !S.paused && !document.hidden) { slowT += dt; if (++slowN >= 90) { if (slowT / slowN > .023 && V.d > 1) { V.cap = Math.max(1, V.d - .5); layout(); } slowT = slowN = 0; } }   // 느린 기기에서는 해상도를 낮춰 부드러움을 지킨다
  if (!S.paused && !S.manual) { tick(dt); draw(); } requestAnimationFrame(frame); }
new ResizeObserver(layout).observe(stage);
document.fonts?.load("20px 'Gasoek One'", '찰싹!묵직매콤').catch(() => {});
soundIcon(); G = null; layout(); title(); requestAnimationFrame(frame);
if (/[?&]test/.test(location.search)) window.T = { S, get G() { return G; }, V, tick, draw, begin, nextRound, fresh, finish, state, hit, down, get blobs() { return blobs; } };
