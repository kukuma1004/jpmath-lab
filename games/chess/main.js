import { shell, TAU, LIGHT, canvas, clamp, mix, rnd, calm, $ } from './shell.js';
import { K, Q, R, B, N, P, fromFen, fen, sq, legal, play, undo, status, inCheck, attackers, attacked } from './rules.js';
import { drawPiece } from './pieces.js';
import * as au from './audio.js';

const CHUNG = { field: '#24498a', field2: '#3160a6', css: { tx: '#fff4e0', ol: '#142c57', hs: '#10264d', deep: '#10264d', face: 'radial-gradient(circle at 34% 26%, #ffffff, #eaf0fb 55%, #b9c9e6)', facetx: '#1d3f7d' }, motif: (g, r) => { g.lineWidth = r * .2; g.lineCap = 'round'; for (const k of [.95, .55]) { g.beginPath(); g.arc(0, r * .4, r * k, Math.PI, 0); g.stroke(); } } };
const HONG = { field: '#a62f28', field2: '#bd463b', css: { tx: '#fff4e0', ol: '#571012', hs: '#4f0d10', deep: '#4f0d10', face: 'radial-gradient(circle at 34% 26%, #ff8a75, #d63a30 50%, #8f1a18)', facetx: '#fff4e0' }, motif: (g, r) => { g.lineWidth = r * .2; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.moveTo(0, 0); g.quadraticCurveTo(r * .75, -r * .55, 0, -r * .95); g.quadraticCurveTo(-r * .75, -r * .55, 0, 0); } g.stroke(); } };
const GOLD = '#ffcf5a', RED = '#e0392c', SPAN = 8.5, WORTH = [0, 1, 3, 3, 5, 9, 0], VS = { 1: '폰', 2: '나이트', 3: '비숍', 4: '룩', 5: '퀸', 6: '킹' };

let G = fromFen(), U = 40, board = null, spr = {}, first = 0, men = [], snaps = [], sel = null, moves = [], opts = [], drag = null, lock = false, over = false, demo = false, choose = null, last = null, end = null, trays = [], clock = [0, 0], limit = 0, jig = 0, shake = 0, facing = 0, cursor = -1;
const white = i => (i === first ? 1 : -1), sideOf = t => (t > 0 ? first : 1 - first), me = () => sideOf(G.turn);
const X = s => ((s & 7) - 3.5) * U * (first ? -1 : 1), Y = s => (3.5 - (s >> 3)) * U * (first ? -1 : 1);
const cellAt = (x, y) => { const k = first ? -1 : 1, a = Math.floor(x * k / U + 4), b = Math.floor(4 - y * k / U); return a >= 0 && a < 8 && b >= 0 && b < 8 ? b * 8 + a : -1; };
const manAt = s => men.find(m => m.s === s);

function paintBoard(V) {                                              // 조각보 판: 모시와 옥색 천을 바느질로 잇고 나무 틀에 끼웠다
  const px = V.d, m = 26, w = V.b + m * 2, cv = canvas(w * px), c = cv.getContext('2d'); c.scale(px, px); c.translate(w / 2, w / 2); const h = V.b / 2, lx = Math.cos(LIGHT + Math.PI), ly = Math.sin(LIGHT + Math.PI), box = (e, r) => { c.beginPath(); c.roundRect(-e, -e, e * 2, e * 2, r); }, T = clamp(U * .13, 4, 9);
  c.save(); c.shadowColor = 'rgba(10,6,14,.55)'; c.shadowBlur = 18 * px; c.shadowOffsetX = lx * 12 * px; c.shadowOffsetY = ly * 12 * px; c.fillStyle = '#2b1712'; box(h, U * .2); c.fill(); c.restore();
  for (let k = T; k > 0; k -= .5) { c.save(); c.translate(lx * k, ly * k); c.fillStyle = '#2b1712'; box(h, U * .2); c.fill(); c.restore(); }
  const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, '#7a4a33'); g.addColorStop(1, '#4d2a1d'); c.fillStyle = g; box(h, U * .2); c.fill(); c.strokeStyle = 'rgba(255,220,170,.4)'; c.lineWidth = 1.6; box(h - 1, U * .2); c.stroke();
  c.save(); box(U * 4, 2); c.clip(); let s = 7; const rr = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const dark = (x + y) & 1, X0 = (x - 4) * U, Y0 = (y - 4) * U, v = (rr() - .5) * 7; c.fillStyle = dark ? `hsl(${163 + v},${23 + v * .4}%,${54 + v * .35}%)` : `hsl(${41 + v * .5},58%,${87 + v * .3}%)`; c.fillRect(X0, Y0, U + .5, U + .5);
    c.strokeStyle = dark ? 'rgba(20,60,52,.09)' : 'rgba(120,80,30,.08)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < U; k += 3) { if ((x * 3 + y) % 2) { c.moveTo(X0 + k + .5, Y0); c.lineTo(X0 + k + .5, Y0 + U); } else { c.moveTo(X0, Y0 + k + .5); c.lineTo(X0 + U, Y0 + k + .5); } } c.stroke(); }
  c.lineCap = 'round'; const seam = (a, b, d, e) => { c.setLineDash([]); c.strokeStyle = 'rgba(60,40,24,.34)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }; for (let i = -3; i < 4; i++) { seam(i * U, -4 * U, i * U, 4 * U); seam(-4 * U, i * U, 4 * U, i * U); }
  const q = clamp(U * .075, 3, 6); c.setLineDash([U * .085, U * .0825]); c.lineWidth = clamp(U * .024, 1, 1.8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.strokeStyle = (x + y) & 1 ? 'rgba(236,250,240,.5)' : 'rgba(150,104,52,.42)'; c.strokeRect((x - 4) * U + q, (y - 4) * U + q, U - q * 2, U - q * 2); }
  c.setLineDash([]); c.restore(); c.strokeStyle = 'rgba(20,8,6,.6)'; c.lineWidth = 2; box(U * 4 + 1, 2); c.stroke(); return { cv, w };
}
const sprite = (t, who, mood) => spr[`${t}${who}${mood}`] ||= (() => { const w = U * 1.24, cv = canvas(w * board.px), c = cv.getContext('2d'); c.scale(board.px, board.px); c.translate(w / 2, w / 2); drawPiece(c, t, who, U * .94, mood); return { cv, w }; })();
const shadow = (() => { const s = canvas(64), g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, 'rgba(30,14,6,.6)'); r.addColorStop(.6, 'rgba(30,14,6,.28)'); r.addColorStop(1, 'rgba(30,14,6,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s; })();

// 말은 자리만 바뀌고 그림은 목표로 옮겨 간다. 무르기는 자리 기록을 되돌리는 것뿐이다
const goal = m => { if (m.s >= 0) return [X(m.s), Y(m.s), 1]; const T = trays[m.by], row = T.per, i = m.n; return [T.x + T.dx * (i % row) * T.q, T.y + T.dy * (i / row | 0) * T.q * 1.12, T.q / U * 1.02]; };
const go = (m, T = .2, hop = .22) => { const [x, y, z] = goal(m); Object.assign(m, { fx: m.x, fy: m.y, fz: m.z, gx: x, gy: y, gz: z, t: 0, T, hop }); };
const settle = m => { [m.x, m.y, m.z] = goal(m); m.t = m.T = 0; m.gx = m.x; m.gy = m.y; m.gz = m.z; m.lift = 0; };
const snap = () => men.map(m => [m.type, m.s, m.by, m.n]);
function setMen() { men = []; G.b.forEach((p, s) => { if (p) { const m = { type: Math.abs(p), who: sideOf(p), s, by: 0, n: 0, x: 0, y: 0, z: 1, t: 0, T: 0, lift: 0, hop: 0, rot: 0 }; men.push(m); settle(m); } }); snaps = []; }

const game = {
  looks: [CHUNG, HONG], seam: GOLD, glyphs: '체크!메이트먼저 두세요한판더무승부시간', tray: false,
  layout(sh) {
    const V = sh.V; U = V.b / SPAN; board = paintBoard(V); board.px = V.d * 1.15; spr = {}; const S = sh.stage.getBoundingClientRect();
    trays = [0, 1].map(i => { const r = sh.side[i].pad.getBoundingClientRect(), cx = (r.left + r.right) / 2 - S.left - V.w / 2, cy = (r.top + r.bottom) / 2 - S.top - V.h / 2, k = V.tall && !sh.S.solo && i ? -1 : 1;
      if (V.tall) { const q = Math.min((V.w / 2 - V.pad / 2 - 18) / 5.2, V.pad * .36, 34); return { x: -k * (V.w / 2 - 10 - q / 2), y: cy - k * q * 1.1, dx: k, dy: k, q, per: 5, i }; }
      const q = Math.min((V.zone - 24) / 6, 34), top = cy + V.pad / 2 + q * .9; return { x: cx - q * 2.5, y: Math.min(top, V.h / 2 - q * 3), dx: 1, dy: 1, q, per: 6, i }; });
    for (const m of men) settle(m); sh.side.forEach((s, i) => { const g = s.icon.getContext('2d'), w = s.icon.width; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2); drawPiece(g, K, i, w * .74, 'open'); }); lamp(sh);
  },
  title(sh) { fresh(sh, 0); demo = true; limit = 0; sh.side.forEach(s => { s.key.textContent = ''; s.icon.style.opacity = 1; }); script(sh); },
  begin(sh, isFirst) { fresh(sh, isFirst ? 0 : 1 - first); demo = false; limit = sh.S.solo ? 0 : TIMES[pick] * 60; clock = [limit, limit]; const who = first; sh.say(who, sh.S.solo && who ? '컴퓨터 먼저' : '먼저 두세요', '왕을 가두면 이겨요'); sh.say(1 - who, '', sh.S.solo && !who ? '컴퓨터' : '왕을 가두면 이겨요'); lamp(sh); if (sh.S.solo && who === 1) robot(sh); },
  point(sh, type, x, y, kind) {
    if (type === 'cancel') { if (drag) { const m = drag.m; drag = null; go(m, .15, 0); } return; } if (over || lock || demo || (sh.S.solo && me() === 1)) return;
    if (choose) { if (type === 'down') { const u = sh.up(me()) ? -1 : 1, k = Math.floor((x * u + U * 2.4) / (U * 1.2)); if (Math.abs(y) < U * .95 && k >= 0 && k < 4) { const m = choose.list.find(o => o.pr === [Q, R, B, N][k]); choose = null; commit(sh, m); } else { choose = null; go(manAt(sel) || men[0], .15, 0); pickUp(sh, -1); } } return; }
    const s = cellAt(x, y);
    if (type === 'hover') { const c = s >= 0 && (moves.some(m => m.a === s) || opts.some(m => m.z === s)); sh.stage.style.cursor = c ? 'pointer' : ''; return; }
    if (type === 'down') { cursor = -1; const mine = s >= 0 && G.b[s] * G.turn > 0; if (opts.some(m => m.z === s)) { tryMove(sh, s); return; } if (mine) { const again = s === sel; pickUp(sh, s); drag = { m: manAt(s), x, y, on: false, again }; au.sfx('pick', sh.pan(me())); } else if (sel !== null && s >= 0) refuse(sh, s); return; }
    if (type === 'move' && drag) { if (!drag.on && Math.hypot(x - drag.x, y - drag.y) > 7) drag.on = true; if (drag.on) { drag.cx = x; drag.cy = y; drag.over = s; sh.busy(.3); } return; }
    if (type === 'up' && drag) { const d = drag; drag = null; if (!d.on) { if (d.again) pickUp(sh, -1); return; } d.m.x = d.cx; d.m.y = d.cy - liftOf(sh) * U; if (opts.some(m => m.z === s)) tryMove(sh, s, true); else { go(d.m, .16, 0); if (s >= 0 && s !== d.m.s) refuse(sh, s, true); } }
  },
  pad(sh, i) { if (over || lock || demo || choose || i !== me() || (sh.S.solo && i)) return; jig = .5; au.sfx('tap'); sh.busy(.7); const p = sh.side[i].pad; p.classList.add('down'); sh.after(.12, () => p.classList.remove('down')); },   // 단추를 누르면 움직일 수 있는 말들이 폴짝 뛴다
  key(sh, code) { if (over || lock || demo || (sh.S.solo && me() === 1)) return false; const k = first ? -1 : 1, d = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] }[code];
    if (choose) { const n = { Digit1: Q, Digit2: R, Digit3: B, Digit4: N, Enter: Q }[code]; if (n) { const m = choose.list.find(o => o.pr === n); choose = null; commit(sh, m); return true; } return false; }
    if (d) { if (cursor < 0) cursor = sel ?? G.king[G.turn > 0 ? 0 : 1]; const x = (cursor & 7) + d[0], y = (cursor >> 3) + d[1]; if (x >= 0 && x < 8 && y >= 0 && y < 8) cursor = y * 8 + x; sh.busy(.3); return true; }
    if (code === 'Enter' || code === 'Space') { if (cursor < 0) return true; if (opts.some(m => m.z === cursor)) tryMove(sh, cursor); else if (G.b[cursor] * G.turn > 0) { pickUp(sh, cursor === sel ? -1 : cursor); au.sfx('pick'); } else if (sel !== null) refuse(sh, cursor); return true; } return false; },
  canUndo: sh => sh.S.state === 'play' && !lock && !over && snaps.length > (sh.S.solo ? 1 : 0),
  undo(sh) { if (!game.canUndo(sh)) return; choose = null; let q; for (let k = 0; k < (sh.S.solo ? 2 : 1); k++) { undo(G); q = snaps.pop(); } men.forEach((m, i) => { const o = [m.type, m.s, m.by, m.n]; [m.type, m.s, m.by, m.n] = q[i]; if (o.join() !== q[i].join()) go(m, .28, .3); }); const l = G.log.at(-1); last = l ? [l.a, l.z] : null; moves = legal(G); pickUp(sh, -1); au.sfx('undo'); sh.sayAll(); lamp(sh); if (sh.S.solo && me() === 1) robot(sh); },
  label: (sh, i, t) => { sh.side[i].key.textContent = t; sh.side[i].icon.style.opacity = t ? 0 : 1; },
  idle: () => false,
  tick(sh, dt) {
    for (const m of men) { if (m.T) { m.t += dt; const f = clamp(m.t / m.T, 0, 1), e = 1 - (1 - f) ** 2.4; m.x = mix(m.fx, m.gx, e); m.y = mix(m.fy, m.gy, e); m.z = mix(m.fz, m.gz, e); m.lift = Math.sin(f * Math.PI) * m.hop; if (f >= 1) { m.T = 0; settle(m); } sh.busy(.2); } }
    if (jig > 0) { jig -= dt; sh.busy(.2); } if (shake > 0) { shake -= dt; sh.busy(.2); } if (end) { end.t += dt; if (end.t < 5) sh.busy(.2); }
    if (limit && !over && !demo && sh.S.state === 'play') { const i = me(); const was = Math.ceil(clock[i]); clock[i] = Math.max(0, clock[i] - dt); face(sh); if (was <= 11 && Math.ceil(clock[i]) < was) au.sfx('low'); if (!clock[i]) { over = true; pickUp(sh, -1); choose = null; lamp(sh); const out = []; out[i] = ['시간 끝!', '남은 시간이 없어요']; out[1 - i] = ['이겼다!', '상대 시간이 끝났어요']; sh.finish(1 - i, out); } }
  },
  draw(sh, c) {
    const V = sh.V; c.drawImage(board.cv, -board.w / 2, -board.w / 2, board.w, board.w); const box = (s, col) => { c.fillStyle = col; c.fillRect(X(s) - U / 2, Y(s) - U / 2, U, U); }, t = me();
    if (last) for (const s of last) box(s, 'rgba(255,196,60,.5)'); const chk = !demo && inCheck(G) ? G.king[G.turn > 0 ? 0 : 1] : -1;
    if (chk >= 0) { const x = X(chk), y = Y(chk), g = c.createRadialGradient(x, y, U * .1, x, y, U * .72); g.addColorStop(0, 'rgba(235,40,30,.95)'); g.addColorStop(1, 'rgba(235,40,30,.1)'); c.fillStyle = g; c.fillRect(x - U / 2, y - U / 2, U, U); }
    if (end?.mate) mateMarks(c, clamp((end.t - .5) / .5, 0, 1));
    if (sel !== null) { box(sel, 'rgba(255,196,60,.72)'); for (const m of opts) { const x = X(m.z), y = Y(m.z), eat = m.x, hot = drag?.on && drag.over === m.z; if (hot) box(m.z, 'rgba(255,196,60,.6)'); c.beginPath(); if (eat) { c.strokeStyle = 'rgba(214,48,36,.9)'; c.lineWidth = U * .085; c.arc(x, y, U * .42, 0, TAU); c.stroke(); } else { c.fillStyle = 'rgba(28,52,46,.62)'; c.arc(x, y, U * .15, 0, TAU); c.fill(); } } }
    if (cursor >= 0) { c.strokeStyle = GOLD; c.lineWidth = Math.max(3, U * .07); c.strokeRect(X(cursor) - U / 2 + 2, Y(cursor) - U / 2 + 2, U - 4, U - 4); }
    const a = LIGHT + Math.PI, hold = drag?.on ? drag.m : null, canMove = jig > 0 ? new Set(moves.map(m => m.a)) : null, order = [...men].sort((p, q) => (p === hold) - (q === hold) || (p.T > 0) - (q.T > 0) || p.y - q.y), seen = [[], []];
    for (const m of order) {
      const up = sh.up(m.who), isSel = sel !== null && m.s === sel, picked = m.s < 0; let x = m.x, y = m.y, lift = m.lift, z = m.z; if (m === hold) { x = drag.cx; y = drag.cy; lift = liftOf(sh); z *= 1.18; } else if (isSel) { lift += .1; z *= 1.06; } if (canMove?.has(m.s)) lift += Math.abs(Math.sin(jig / .5 * Math.PI)) * .16;
      if (!picked) { const r = U * .42 * z, k = U * (.1 + lift * .5); c.globalAlpha = 1 - Math.min(.5, lift * .8); c.drawImage(shadow, x + Math.cos(a) * k - r, y + Math.sin(a) * k + Math.cos(up) * U * .16 - r * .8, r * 2, r * 1.6); c.globalAlpha = 1; } else seen[m.by].push(m);
      let mood = over && end ? (end.win === m.who ? 'joy' : end.win === undefined ? 'open' : 'sleep') : demo ? 'open' : m.who === t ? 'open' : 'sleep'; if (m.s === chk && !(end?.mate && end.t > .9)) mood = 'shock'; if (picked) mood = 'sleep';
      let tilt = 0; if (m.s === chk && shake > 0 && !calm) x += Math.sin(shake * 60) * U * .04; if (end?.mate && m.type === K && m.who !== end.win) { const f = clamp((end.t - .9) / .45, 0, 1); tilt = f * f * Math.PI * .47; } const hop = over && end && end.win === m.who && !picked && !calm ? Math.abs(Math.sin(end.t * 6 + m.s)) * .1 * clamp(1.6 - Math.abs(end.t - 1.6), 0, 1) : 0;
      c.save(); c.translate(x, y); c.rotate(up); c.translate(0, -(lift + hop) * U); if (tilt) { c.translate(0, U * .09 * tilt); c.rotate(tilt); } const w = sprite(m.type, m.who, mood).w * z; c.globalAlpha = picked ? .95 : 1; c.drawImage(sprite(m.type, m.who, mood).cv, -w / 2, -w / 2, w, w); c.restore();
    }
    const val = i => men.filter(m => m.s >= 0 && m.who === i).reduce((n, m) => n + WORTH[m.type], 0), dv = demo ? 0 : val(0) - val(1); [0, 1].forEach(i => { const d = i ? -dv : dv, T = trays[i], n = seen[i].length; if (d <= 0 || !n || !T) return; const k = n, up = sh.up(i); c.save(); c.translate(T.x + T.dx * ((k % T.per) + .1) * T.q, T.y + T.dy * (k / T.per | 0) * T.q * 1.12); c.rotate(up); c.fillStyle = GOLD; c.font = `700 ${Math.max(14, T.q * .66)}px 'IBM Plex Sans KR',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+' + d, 0, 0); c.restore(); });
    if (choose) chooser(sh, c); sh.effects();
  },
  test: { get G() { return G; }, get men() { return men; }, get sel() { return sel; }, get opts() { return opts; }, get lock() { return lock; }, get choose() { return choose; }, get first() { return first; }, get clock() { return clock; }, get end() { return end; }, xy: s => [X(s), Y(s)], move: (sh, a, z, pr) => commit(sh, legal(G).find(m => m.a === a && m.z === z && (!pr || m.pr === pr))), load(sh, f, who = 0) { fresh(sh, who, f); lamp(sh); }, U: () => U },
};
const liftOf = sh => sh.V.tall ? (sh.up(me()) ? -.1 : .1) + .45 : .2;

function fresh(sh, who, f) { first = who; G = fromFen(f); sel = null; opts = []; drag = null; lock = false; over = false; choose = null; last = null; end = null; cursor = -1; jig = shake = 0; setMen(); if (!f && !calm) men.forEach(m => { m.x = m.gx; m.y = m.gy; m.lift = 0; m.fx = m.x; m.fy = m.y; m.fz = .2; m.gz = 1; m.z = .2; m.t = -.018 * ((m.s >> 3) * 2 + (m.s & 7)); m.T = .22; m.hop = .35; }); moves = legal(G); sh.busy(1); }
function lamp(sh) { if (sh.S.state === 'result') return; const t = me(); sh.side.forEach((s, i) => { s.pad.classList.toggle('on', !over && i === t); s.pad.classList.remove('call'); }); face(sh); }
function face(sh) { sh.side.forEach((s, i) => { if (sh.S.state === 'result') return; let t = ''; if (limit) { const v = Math.ceil(clock[i]); t = `${v / 60 | 0}:${String(v % 60).padStart(2, '0')}`; } if (s.key.textContent !== t) game.label(sh, i, t); s.pad.style.setProperty('--c', limit ? (clock[i] / limit).toFixed(3) : 1); }); }
function pickUp(sh, s) { if (s < 0) { sel = null; opts = []; } else { sel = s; opts = moves.filter(m => m.a === s); } sh.busy(.4); }
function refuse(sh, s, stay) {                                        // 못 가는 칸: 왜 안 되는지 한마디
  au.sfx('nope'); const chk = inCheck(G), k = G.king[G.turn > 0 ? 0 : 1], any = G.b[sel] && pseudoHits(sel, s); if (any && (chk || sel !== k)) { sh.word(X(k), Y(k), '왕이 위험!', U * .55, '#7a1a10', '#fff4e0', U * .35); shake = .35; } else if (any) sh.word(X(s), Y(s), '잡혀요!', U * .55, '#7a1a10', '#fff4e0', U * .2); if (!stay) pickUp(sh, -1); }
const pseudoHits = (a, z) => { const g = fromFen(fen(G)), k = g.b.indexOf(K * g.turn); if (a === k) return Math.max(Math.abs((a & 7) - (z & 7)), Math.abs((a >> 3) - (z >> 3))) === 1 && g.b[z] * g.turn <= 0; g.b[k] = 0; g.king = [k, k]; const t = g.turn, keep = g.b.slice(); const ok = legalNoKing(g, a, z); g.b = keep; g.turn = t; return ok; };
function legalNoKing(g, a, z) { const free = new Int8Array(64); for (let s = 0; s < 64; s++) free[s] = g.b[s]; const p = Math.abs(g.b[a]), t = g.turn; if (free[z] * t > 0) return false; if (p === P) { const d = z - a, f = Math.abs((a & 7) - (z & 7)); return (f === 0 && !free[z] && (d === 8 * t || (d === 16 * t && !free[a + 8 * t] && (a >> 3) === (t > 0 ? 1 : 6)))) || (f === 1 && (z >> 3) - (a >> 3) === t && free[z] * t < 0); } const q = new Int8Array(64); free.forEach((v, s) => { if (v && s !== a && s !== z) q[s] = Math.sign(v) * P; }); q[a] = p * t; for (let s = 0; s < 64; s++) if (s !== a && q[s] * t > 0) q[s] = -t * 9; return attacked(q, z, t); }

function tryMove(sh, z, dropped) { const list = opts.filter(m => m.z === z); if (list.length > 1) { choose = { list, z, t: 0 }; au.sfx('pick'); sh.busy(1); return; } commit(sh, list[0], false, dropped); }
function commit(sh, mv, quiet = false, dropped = false) {
  if (!mv) return; const who = me(), m = manAt(mv.a), t = G.turn, eaten = mv.x ? manAt(mv.ep ? mv.z - 8 * t : mv.z) : null; snaps.push(snap()); sel = null; opts = []; cursor = -1; if (G.log.length > 0 && !quiet) sh.sayAll(); const land = dropped ? .07 : calm ? .05 : .2;
  if (eaten) { eaten.by = who; eaten.n = men.filter(o => o.s < 0 && o.by === who).length; const ex = X(eaten.s), ey = Y(eaten.s); eaten.s = -1; sh.after(land * .8, () => { go(eaten, .42, .9); if (!quiet) { au.sfx('take', sh.pan(who)); navigator.vibrate?.(18); } sh.crumb(ex, ey, 14, eaten.who ? ['#d63a30', '#8f1a18', GOLD] : ['#ffffff', '#c9d6ec', '#4a80cf'], U * 4, U * .07); sh.puff(ex, ey, 7, U * 2.4, U * .28); if (!quiet) sh.S.shake = .45; }); }
  m.s = mv.z; go(m, land, m.type === N ? .5 : dropped ? 0 : .16); if (mv.cs) { const [a, z] = mv.cs === 1 ? [mv.z + 1, mv.z - 1] : [mv.z - 2, mv.z + 1], r = manAt(a); r.s = z; sh.after(.12, () => go(r, .24, .4)); }
  play(G, mv); last = [mv.a, mv.z]; const st = status(G); moves = legal(G); lamp(sh); if (!quiet) lock = true;
  sh.after(land, () => { if (!quiet && !eaten) { au.sfx('slide', sh.pan(who)); navigator.vibrate?.(10); } sh.puff(X(mv.z), Y(mv.z) + Math.cos(sh.up(who)) * U * .3, 4, U * 1.4, U * .18); if (mv.pr) { m.type = mv.pr; sh.ring(X(mv.z), Y(mv.z), U * 1.1, GOLD, .5, U * .12); sh.crumb(X(mv.z), Y(mv.z), 16, [GOLD, '#fff4e0'], U * 4, U * .06); if (!quiet) au.sfx('promo'); sh.word(X(mv.z), Y(mv.z), VS[mv.pr] + '!', U * .62, '#6b4208', '#ffe08a', U * .3); } });
  if (quiet) return st; if (['mate', 'stale', 'thin', 'fifty', 'repeat'].includes(st)) { finish(sh, st, who); return st; }
  sh.after(land + .02, () => { lock = false; if (st === 'check') { const k = G.king[G.turn > 0 ? 0 : 1]; shake = .5; au.sfx('check'); sh.S.shake = .3; sh.word(X(k), Y(k), '체크!', U * .95, '#7a1a10', '#ffd45e', U * .42); } if (sh.S.solo && me() === 1) robot(sh); }); return st;
}
function finish(sh, st, who) {
  over = true; lamp(sh); const mate = st === 'mate', k = G.king[G.turn > 0 ? 0 : 1]; end = { mate, win: mate ? who : undefined, t: -.25, k };
  if (mate) { const by = -G.turn, b = new Int8Array(G.b); b[k] = 0; end.from = attackers(G.b, k, by); end.shut = []; for (let s = 0; s < 64; s++) if (s !== k && Math.max(Math.abs((s & 7) - (k & 7)), Math.abs((s >> 3) - (k >> 3))) === 1 && G.b[s] * G.turn <= 0) { const h = b[s]; b[s] = 0; if (attacked(b, s, by)) end.shut.push(s); b[s] = h; }
    sh.after(.3, () => { au.sfx('four'); sh.S.shake = .8; shake = .6; sh.word(X(k), Y(k), '체크메이트!', U * .95, '#7a1a10', '#ffd45e', U * .5); }); const out = []; out[who] = ['이겼다!', '왕이 갈 곳이 없어요']; out[1 - who] = ['아깝다!', '왕이 갈 곳이 없어요']; sh.after(2, () => sh.finish(who, out)); }
  else { const why = { stale: '둘 수 있는 수가 없어요', thin: '남은 말로는 이길 수 없어요', fifty: '50수 동안 변화가 없어요', repeat: '같은 모양이 세 번 나왔어요' }[st]; sh.after(.9, () => sh.finish(-1, [['비겼다!', why], ['비겼다!', why]])); }
}
function mateMarks(c, f) {                                            // 왕을 겨눈 길과, 막힌 둘레 칸
  c.save(); c.globalAlpha = f; c.lineCap = 'round'; for (const s of end.shut) { const x = X(s), y = Y(s), k = U * .2 * f; c.fillStyle = 'rgba(224,57,44,.34)'; c.fillRect(x - U / 2, y - U / 2, U, U); for (const [w, col] of [[.17, '#fff4e0'], [.09, RED]]) { c.strokeStyle = col; c.lineWidth = U * w; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); } }
  for (const s of end.from) { const x = X(s), y = Y(s), p = X(end.k), q = Y(end.k); for (const [w, col] of [[.26, '#fff4e0'], [.14, RED]]) { c.strokeStyle = col; c.lineWidth = U * w; c.beginPath(); c.moveTo(x, y); c.lineTo(mix(x, p, f), mix(y, q, f)); c.stroke(); } } c.restore();
}
function chooser(sh, c) { const who = me(), up = sh.up(who); c.save(); c.fillStyle = 'rgba(24,12,16,.5)'; c.fillRect(-U * 4, -U * 4, U * 8, U * 8); c.rotate(up); c.fillStyle = '#fff4e0'; c.strokeStyle = who ? '#8f1a18' : '#24498a'; c.lineWidth = Math.max(3, U * .08); c.beginPath(); c.roundRect(-U * 2.6, -U * .95, U * 5.2, U * 1.9, U * .4); c.fill(); c.stroke(); [Q, R, B, N].forEach((t, i) => { const s = sprite(t, who, 'open'), x = (i - 1.5) * U * 1.2, w = s.w * 1.12; c.drawImage(s.cv, x - w / 2, -U * .22 - w / 2, w, w); c.fillStyle = '#2a1c1a'; c.font = `700 ${clamp(U * .27, 12, 20)}px 'IBM Plex Sans KR',sans-serif`; c.textAlign = 'center'; c.fillText(VS[t], x, U * .74); }); c.restore(); }

let brain = null;
async function robot(sh) { lock = true; const g = G, n = G.log.length, t0 = performance.now(); brain ||= sh.brain(new URL('./think.js', import.meta.url), async () => { const m = await import('./think.js'); return q => m.think(q.fen, Math.min(1, q.level), q.repeats); });
  const rep = [], L = G.log; if (L.length >= 4) { const a = L.at(-2), b = L.at(-4); if (a && b && a.a === b.z && a.z === b.a) rep.push(b.a * 64 + b.z); } const m = await brain({ fen: fen(G), level: sh.S.level, repeats: rep }); sh.after(Math.max(.05, .6 - (performance.now() - t0) / 1000), () => { if (g !== G || n !== G.log.length || over) return; commit(sh, legal(G).find(o => o.a === m.a && o.z === m.z && (!m.pr || o.pr === m.pr))); }); }
function script(sh) { const g = G, list = 'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7'.split(' '); let i = 0; const next = () => { if (!demo || g !== G || sh.S.state !== 'title') return; if (i >= list.length) { const k = G.king[1]; over = true; end = { mate: true, win: 0, t: -.2, k, from: [sq('f7')], shut: [sq('e7')] }; sh.after(4, () => { if (demo && g === G) { fresh(sh, 0); demo = true; script(sh); } }); return; } const u = list[i++]; commit(sh, legal(G).find(m => m.a === sq(u.slice(0, 2)) && m.z === sq(u.slice(2))), true); lock = false; sh.after(i === list.length ? .3 : .95, next); }; sh.after(1, next); }

const TIMES = [0, 5, 10]; let pick = 0; const chip = $('#time'); chip.onclick = () => { pick = (pick + 1) % 3; chip.textContent = pick ? `둘이 둘 때 ${TIMES[pick]}분씩` : '시간 제한 없음'; au.wake(); au.sfx('tap'); };
shell(game).start();
