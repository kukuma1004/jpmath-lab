import { shell, TAU, LIGHT, canvas, clamp, mix, rnd, calm } from './shell.js?v=3';
import { SIZE, CELLS, newGame, play, undo, banned, equation } from './rules.js';
import * as au from './audio.js';

const H = 7, PAD = .72, SPAN = SIZE - 1 + PAD * 2;                  // 판의 한 변은 14칸 + 양쪽 여백
const INK = { field: '#25292f', field2: '#333941', css: { tx: '#fff4e0', ol: '#15171b', hs: '#0c0d10', deep: '#0b0c0e', face: 'radial-gradient(circle at 34% 26%, #757c87, #343940 38%, #15171b 78%)', facetx: '#fff4e0' }, motif: (g, r) => { g.lineWidth = r * .22; g.beginPath(); g.arc(0, 0, r * .62, 0, TAU); g.stroke(); } };
const PAPER = { field: '#eadcc0', field2: '#dccaa6', css: { tx: '#2a2320', ol: '#fbf3e0', hs: '#bda57c', deep: '#a8946f', face: 'radial-gradient(circle at 34% 26%, #ffffff, #f7f1e4 45%, #d9cdb6 88%)', facetx: '#2a2320' }, motif: (g, r) => { g.lineWidth = r * .2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .6, 0); g.lineTo(r * .6, 0); g.moveTo(0, -r * .6); g.lineTo(0, r * .6); g.stroke(); } };
const RED = '#d8432e';

let G = newGame(), U = 20, board = null, spr = [], black = 0, stones = new Map(), ghost = -1, ghostKind = '', lock = false, win = null, bans = [], over = false, demo = false, drag = false, tapSame = false, blink = 2;
const ask = { f: null }, X = s => (s % SIZE - H) * U, Y = s => -((s / SIZE | 0) - H) * U, sideOf = col => col === 1 ? black : 1 - black, me = () => sideOf(G.turn);
const cellAt = (x, y) => { const a = Math.round(x / U), b = Math.round(-y / U); return Math.abs(a) <= H && Math.abs(b) <= H ? (b + H) * SIZE + a + H : -1; };

function paintBoard(V) {
  const px = V.d, m = 26, w = V.b + m * 2, cv = canvas(w * px), c = cv.getContext('2d'); c.scale(px, px); c.translate(w / 2, w / 2); const h = V.b / 2, R = U * .34, lx = Math.cos(LIGHT + Math.PI), ly = Math.sin(LIGHT + Math.PI);
  const box = (o = 0) => { c.beginPath(); c.roundRect(-h + o, -h + o, V.b - o * 2, V.b - o * 2, Math.max(1, R - o)); };
  c.save(); c.shadowColor = 'rgba(15,8,4,.55)'; c.shadowBlur = 18 * px; c.shadowOffsetX = lx * 12 * px; c.shadowOffsetY = ly * 12 * px; c.fillStyle = '#6d4118'; box(); c.fill(); c.restore();
  const T = clamp(U * .22, 4, 9); for (let k = T; k > 0; k -= .5) { c.save(); c.translate(lx * k, ly * k); c.fillStyle = '#7a4a1e'; box(); c.fill(); c.restore(); }
  c.save(); box(); c.clip(); const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, '#eec27d'); g.addColorStop(.5, '#e2b069'); g.addColorStop(1, '#d6a05a'); c.fillStyle = g; c.fillRect(-h, -h, V.b, V.b);
  let s = 11; const rr = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let x = -h; x < h; x += V.b / 210) { c.strokeStyle = `rgba(${rr() < .55 ? '140,84,34' : '255,230,180'},${.06 + rr() * .17})`; c.lineWidth = V.b / 900 * (1 + rr() * 2.4); c.beginPath(); const k = rr() * 9; for (let y = -h; y <= h; y += V.b / 24) c.lineTo(x + Math.sin(y / V.b * 5 + x / V.b * 7) * V.b * .012 + Math.sin(y / V.b * 13 + k) * V.b * .0018, y); c.stroke(); }
  c.strokeStyle = 'rgba(255,240,205,.75)'; c.lineWidth = 2; box(1); c.stroke(); c.restore();
  c.strokeStyle = '#4b2c10'; c.lineCap = 'square'; const lw = clamp(U * .042, 1, 1.8); for (let i = -H; i <= H; i++) { c.lineWidth = Math.abs(i) === H ? lw * 1.7 : lw; c.beginPath(); c.moveTo(i * U, -H * U); c.lineTo(i * U, H * U); c.moveTo(-H * U, i * U); c.lineTo(H * U, i * U); c.stroke(); }
  c.fillStyle = '#4b2c10'; for (const [x, y] of [[0, 0], [4, 4], [4, -4], [-4, 4], [-4, -4]]) { c.beginPath(); c.arc(x * U, y * U, clamp(U * .115, 2.4, 5), 0, TAU); c.fill(); }
  return { cv, w };
}
function paintStone(col, px) {
  const r = U * .465, w = r * 2.3, cv = canvas(w * px), c = cv.getContext('2d'); c.scale(px, px); c.translate(w / 2, w / 2); const lx = Math.cos(LIGHT), ly = Math.sin(LIGHT), g = c.createRadialGradient(lx * r * .5, ly * r * .5, r * .05, lx * r * .15, ly * r * .15, r * 1.15);
  (col === 1 ? [[0, '#8b929d'], [.28, '#4a5059'], [.7, '#23272c'], [1, '#121417']] : [[0, '#ffffff'], [.5, '#f9f3e6'], [.86, '#e2d6bf'], [1, '#cbbb9d']]).forEach(k => g.addColorStop(...k)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.save(); c.clip(); for (let i = 0; i < 20; i++) { const a = i * 2.39996, q = r * .9 * Math.sqrt((i + .5) / 20); c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(i * 1.7); c.fillStyle = col === 1 ? `rgba(214,206,190,${.12 + (i % 3) * .1})` : `rgba(180,140,84,${.1 + (i % 3) * .07})`; c.beginPath(); c.ellipse(0, 0, r * .07, r * .035, 0, 0, TAU); c.fill(); c.restore(); } c.restore();   // 깨와 콩가루
  c.strokeStyle = col === 1 ? '#08090a' : '#8f7c5a'; c.lineWidth = r * .07; c.beginPath(); c.arc(0, 0, r * .965, 0, TAU); c.stroke(); c.save(); c.rotate(LIGHT); c.fillStyle = `rgba(255,255,255,${col === 1 ? .26 : .7})`; c.beginPath(); c.ellipse(r * .62, 0, r * .12, r * .34, 0, 0, TAU); c.fill(); c.restore(); return { cv, w };
}
const shadow = (() => { const s = canvas(64), g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 10, 32, 32, 32); r.addColorStop(0, 'rgba(40,18,4,.62)'); r.addColorStop(.62, 'rgba(40,18,4,.32)'); r.addColorStop(1, 'rgba(40,18,4,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s; })();

function face(c, col, mood, up, open = 1) {                          // 마지막에 둔 돌만 눈을 뜬다. 이기면 다섯이 함께 웃는다
  const r = U * .465, ink = col === 1 ? '#fff4e0' : '#33211d'; c.save(); c.rotate(up); c.strokeStyle = c.fillStyle = ink; c.lineCap = 'round'; c.lineWidth = r * .11;
  c.fillStyle = col === 1 ? 'rgba(255,120,120,.42)' : 'rgba(232,98,98,.42)'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * .52, r * .26, r * .14, r * .09, 0, 0, TAU); c.fill(); } c.fillStyle = ink;
  for (const k of [-1, 1]) { c.beginPath(); if (mood === 'joy') { c.arc(k * r * .31, r * .1, r * .14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.ellipse(k * r * .31, 0, r * .105, Math.max(r * .02, r * .15 * open), 0, 0, TAU); c.fill(); } }
  c.beginPath(); if (mood === 'joy') { c.arc(0, r * .24, r * .2, .1 * Math.PI, .9 * Math.PI); c.closePath(); c.fillStyle = '#b83246'; c.fill(); c.lineWidth = r * .07; c.stroke(); } else { c.lineWidth = r * .09; c.arc(0, r * .2, r * .12, .18 * Math.PI, .82 * Math.PI); c.stroke(); } c.restore();
}

const game = {
  looks: [INK, PAPER], seam: RED, glyphs: '삼!사!쌍금지놓기한판더', tray: false,
  layout(sh) { const V = sh.V; U = V.b / SPAN; board = paintBoard(V); spr = [null, paintStone(1, V.d * 1.25), paintStone(2, V.d * 1.25)]; for (const [s, q] of stones) { q.x = X(s); q.y = Y(s); } turn(sh); },
  title(sh) { black = 0; sh.setLooks([INK, PAPER]); reset(); demo = true; demoStep(sh); },
  begin(sh, first) { if (first) black = 0; else if (win) black = 1 - sideOf(win.col); else black = 1 - black;      // 진 사람이 흑으로 먼저 둔다
    reset(); demo = false; sh.setLooks(black === 0 ? [INK, PAPER] : [PAPER, INK]); const b = sh.S.solo && black === 1; sh.say(black, sh.S.solo && black ? '컴퓨터 먼저' : '먼저 두세요', '다섯 개를 나란히!'); sh.say(1 - black, '', sh.S.solo && !black ? '컴퓨터' : '다섯 개를 나란히!'); turn(sh); if (b) robot(sh); },
  point(sh, type, x, y, kind) {
    if (type === 'cancel') { drag = false; return; } if (over || lock || demo || (sh.S.solo && me() === 1)) return; const s = cellAt(x, y), free = s >= 0 && !G.b[s];
    if (kind === 'mouse') { if (type === 'down') { if (free) put(sh, s); } else if (ghost !== (free ? s : -1)) { ghost = free ? s : -1; ghostKind = 'mouse'; sh.busy(.3); } return; }
    if (type === 'down') { drag = true; tapSame = s === ghost && s >= 0; } if (!drag && type !== 'down') return;
    if ((type === 'down' || type === 'move') && free && s !== ghost) { ghost = s; ghostKind = 'touch'; tapSame = false; au.sfx('pick', sh.pan(me())); turn(sh); sh.busy(.3); }
    if (type === 'up') { drag = false; if (tapSame && ghost >= 0) put(sh, ghost); }
  },
  pad(sh, i) { if (!over && !lock && !demo && i === me() && ghost >= 0) { sh.side[i].pad.classList.add('down'); sh.after(.12, () => sh.side[i].pad.classList.remove('down')); put(sh, ghost); } },
  key(sh, code) { const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: SIZE, ArrowDown: -SIZE }[code]; if (over || lock || (sh.S.solo && me() === 1)) return false; if (m) { const s = (ghost < 0 ? G.log.at(-1) ?? CELLS >> 1 : ghost), x = s % SIZE + (Math.abs(m) === 1 ? m : 0), y = (s / SIZE | 0) + (Math.abs(m) > 1 ? Math.sign(m) : 0); if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) ghost = y * SIZE + x; ghostKind = 'key'; sh.busy(.3); return true; } if (code === 'Enter' || code === 'Space') { if (ghost >= 0 && !G.b[ghost]) put(sh, ghost); return true; } return false; },
  canUndo: sh => sh.S.state === 'play' && !lock && G.log.length > (sh.S.solo ? 1 : 0),
  undo(sh) { if (!game.canUndo(sh)) return; for (let k = 0; k < (sh.S.solo ? 2 : 1); k++) { const s = undo(G); if (s >= 0) { const q = stones.get(s); q.out = .001; q.key = -1; stones.set('x' + s + Math.random(), q); stones.delete(s); } } au.sfx('undo'); ghost = -1; sh.sayAll(); turn(sh); if (sh.S.solo && me() === 1) robot(sh); },
  label: (sh, i, t) => { sh.side[i].key.textContent = t; },
  idle(sh, now) { return G.log.length > 0 && now % 3600 < 260; },    // 쉬는 동안에는 눈 깜빡일 때만 그린다
  tick(sh, dt) { for (const [k, q] of stones) { q.t += dt; if (q.out) { q.out += dt; if (q.out > .3) stones.delete(k); } q.j *= Math.exp(-dt * 9); if (q.wake !== undefined) q.wake -= dt; } if (win) { win.t += dt; if (win.t < 6) sh.busy(.3); } blink -= dt; if (blink < -.13) blink = rnd(1.6, 3.6); },
  draw(sh, c) {
    const V = sh.V, r = U * .465; c.drawImage(board.cv, -board.w / 2, -board.w / 2, board.w, board.w); const human = !demo && !over && !lock && !(sh.S.solo && me() === 1);
    if (human && G.turn === 1) { c.strokeStyle = RED; c.lineCap = 'round'; c.lineWidth = Math.max(2.2, U * .1); for (const s of bans) { const x = X(s), y = Y(s), k = U * .2; c.beginPath(); c.moveTo(x - k, y - k); c.lineTo(x + k, y + k); c.moveTo(x + k, y - k); c.lineTo(x - k, y + k); c.stroke(); } }
    if (human && ghost >= 0 && !G.b[ghost]) { const x = X(ghost), y = Y(ghost), e = H * U; if (ghostKind !== 'mouse') { c.strokeStyle = 'rgba(216,67,46,.85)'; c.lineWidth = Math.max(1.6, U * .075); c.beginPath(); c.moveTo(-e, y); c.lineTo(e, y); c.moveTo(x, -e); c.lineTo(x, e); c.stroke(); } c.globalAlpha = .62; c.drawImage(spr[G.turn].cv, x - spr[G.turn].w / 2, y - spr[G.turn].w / 2, spr[G.turn].w, spr[G.turn].w); c.globalAlpha = 1; if (ghostKind !== 'mouse') { c.strokeStyle = RED; c.lineWidth = Math.max(2, U * .1); c.beginPath(); c.arc(x, y, r * 1.16, 0, TAU); c.stroke(); } }
    if (win && win.t > .5) axes(c, clamp((win.t - .5) / .5, 0, 1));
    const a = LIGHT + Math.PI, last = G.log.at(-1);
    const lay = q => { const f = clamp(q.t / .13, 0, 1), out = q.out ? clamp(q.out / .28, 0, 1) : 0; let lift = (1 - f) * 1.1 + out * 1.4, hop = 0; if (win && q.wake !== undefined && q.wake < 0) { const w = -q.wake; hop = w < .42 ? Math.sin(w / .42 * Math.PI) * .75 : Math.abs(Math.sin((w - .42) * 5.2)) * .16; if (calm) hop = 0; } return { f, out, lift: lift + hop }; };
    for (const q of stones.values()) { const o = lay(q), k = r * (.24 + o.lift * .8), R = r * (1.24 + o.lift * .3); c.globalAlpha = (1 - o.out) * (1 - o.lift * .3); c.drawImage(shadow, q.x + Math.cos(a) * k - R, q.y + Math.sin(a) * k - R, R * 2, R * 2); } c.globalAlpha = 1;
    if (win && win.t > .55) line(c, clamp((win.t - .55) / .5, 0, 1));
    for (const [s, q] of stones) { const o = lay(q), up = win ? sh.up(sideOf(win.col)) : sh.up(sideOf(q.col)), sq = q.t > .13 && q.t < .34 ? Math.sin((q.t - .13) / .21 * Math.PI) * .1 : 0, z = 1 + o.lift * .28; c.save(); c.translate(q.x + q.j * q.jx, q.y + q.j * q.jy); c.rotate(up); c.translate(0, -o.lift * r * .55); c.rotate(-up); c.globalAlpha = 1 - o.out; c.scale(z * (1 + sq), z * (1 - sq)); const w = spr[q.col].w; c.drawImage(spr[q.col].cv, -w / 2, -w / 2, w, w);
      if (win && q.wake !== undefined) { if (q.wake < 0) face(c, q.col, 'joy', up); } else if (s === last && !win && q.t > .1) face(c, q.col, 'calm', up, blink < 0 ? .1 : 1); c.restore(); }
    if (win && win.t > .9) tag(sh, c, clamp((win.t - .9) / .25, 0, 1)); sh.effects();
  },
  test: { get G() { return G; }, get win() { return win; }, get ghost() { return ghost; }, put: (sh, s) => put(sh, s), xy: s => [X(s), Y(s)], get black() { return black; }, get lock() { return lock; }, get bans() { return bans; } },
};

function reset() { G = newGame(); for (const [s, q] of [...stones]) if (!q.out) { q.out = .001; stones.delete(s); stones.set('r' + s + Math.random(), q); } ghost = -1; lock = false; win = null; over = false; bans = []; drag = false; }
function turn(sh) {                                                    // 누구 차례인지와 단추 글자
  if (sh.S.state === 'result') return; const t = me(); [0, 1].forEach(i => { const s = sh.side[i]; s.pad.classList.toggle('on', !over && i === t); s.pad.classList.remove('call', 'down'); const mine = i === t && !over && !(sh.S.solo && i); s.key.textContent = mine && ghost >= 0 && ghostKind === 'touch' ? '놓기' : ''; if (mine && ghost >= 0 && ghostKind === 'touch') s.pad.classList.add('call'); });
  bans = []; if (G.turn === 1 && !over && !demo && G.log.length > 3) for (let s = 0; s < CELLS; s++) if (banned(G.b, s, 1)) bans.push(s); sh.busy(.4);
}
function put(sh, s, quiet = false) {
  if (over || lock || G.b[s]) return; const col = G.turn, who = sideOf(col), r = play(G, s);
  if (!r) { au.sfx('nope'); sh.say(who, '삼삼 금지', '열린 삼이 두 개 생겨요'); sh.word(X(s), Y(s), '금지', U * .8, '#7a1a10', '#fff4e0', U * .3); return; }
  const q = { col, x: X(s), y: Y(s), t: 0, j: 0, jx: 0, jy: 0 }; stones.set(s, q); ghost = -1; if (!quiet && G.log.length > 1) sh.sayAll();
  sh.after(.12, () => { if (!quiet) { au.sfx('place', sh.pan(who)); navigator.vibrate?.(12); } sh.ring(q.x, q.y, U * 1.05, col === 1 ? 'rgba(50,28,10,.8)' : '#fff8ea', .28, U * .12); sh.puff(q.x, q.y, 5, U * 2.2, U * .22); for (const [k, o] of stones) if (o !== q && !o.out) { const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy); if (d < U * 1.6) { o.j = U * .09; o.jx = dx / d; o.jy = dy / d; } } });
  if (r.win) { over = true; win = { ...r.win, col, t: -.35, eq: equation(r.win) }; r.win.cells.forEach((k, i) => { stones.get(k).wake = .75 + i * .11; if (!quiet) sh.after(.75 + i * .11, () => au.sfx('star', i + 2)); }); turn(sh);
    if (quiet) { sh.after(4.6, () => { if (demo) { reset(); demoStep(sh); } }); return; }
    sh.S.shake = .5; sh.after(1.9, () => { const line = `${win.eq} 위에 ${win.cells.length === 5 ? '다섯' : win.cells.length} 개`, out = []; out[who] = ['이겼다!', line]; out[1 - who] = [sh.S.solo && who ? '아깝다!' : '아깝다!', line]; sh.finish(who, out); }); return; }
  if (r.full) { over = true; turn(sh); if (quiet) { reset(); demoStep(sh); } else sh.after(.8, () => sh.finish(-1, [['비겼다!', '빈자리가 없어요'], ['비겼다!', '빈자리가 없어요']])); return; }
  if (r.four || r.three) sh.after(.16, () => { if (!quiet) au.sfx(r.four ? 'four' : 'three'); sh.word(q.x, q.y, r.four ? '사!' : '삼!', U * (r.four ? 1.25 : 1), r.four ? '#8d1f12' : '#3a1a1c', r.four ? '#ffd45e' : '#fff4e0', U * .35); });
  turn(sh); if (!quiet && sh.S.solo && me() === 1) robot(sh);
}
const ready = {};
async function robot(sh) { lock = true; turn(sh); const g = G, t0 = performance.now(); ready.f ||= sh.brain(new URL('./think.js?v=3', import.meta.url), async () => { const m = await import('./think.js?v=3'); return q => m.thinkSoft(q.b, q.me, q.level); }); const s = await ready.f({ b: [...g.b], me: g.turn, level: sh.S.level }); sh.after(Math.max(.05, .55 - (performance.now() - t0) / 1000), () => { if (g !== G) return; lock = false; put(sh, s); }); }
async function demoStep(sh) { const { think } = await import('./think.js?v=3'); const g = G; const go = () => { if (!demo || g !== G || over || sh.S.state !== 'title') return; put(sh, think(g.b, g.turn, 0), true); if (!over) sh.after(.75, go); }; sh.after(.6, go); }

// 이긴 줄: 가운데를 원점으로 좌표축을 세우고 직선의 식을 붙인다
function axes(c, f) { const e = (H + .52) * U; c.save(); c.globalAlpha = f; c.strokeStyle = c.fillStyle = '#2f1a08'; c.lineWidth = Math.max(2, U * .1); c.lineCap = 'round'; for (const [dx, dy] of [[1, 0], [0, -1]]) { c.beginPath(); c.moveTo(-dx * e * f, -dy * e * f); c.lineTo(dx * e * f, dy * e * f); c.stroke(); c.save(); c.translate(dx * e * f, dy * e * f); c.rotate(Math.atan2(dy, dx)); c.beginPath(); c.moveTo(U * .2, 0); c.lineTo(-U * .3, -U * .22); c.lineTo(-U * .3, U * .22); c.closePath(); c.fill(); c.restore(); } c.restore(); }
function line(c, f) { const [dx, dy] = win.d, s0 = win.cells[0], x = s0 % SIZE - H, y = (s0 / SIZE | 0) - H, end = sgn => { let k = 0; while (Math.abs(x + dx * (k + sgn)) <= H + .4 && Math.abs(y + dy * (k + sgn)) <= H + .4) k += sgn; return [(x + dx * k) * U, -(y + dy * k) * U]; }, a = end(-1), b = end(1), m = [(X(win.cells[0]) + X(win.cells.at(-1))) / 2, (Y(win.cells[0]) + Y(win.cells.at(-1))) / 2]; c.save(); c.lineCap = 'round'; for (const [w, col] of [[.3, '#fff4e0'], [.16, RED]]) { c.strokeStyle = col; c.lineWidth = U * w; c.beginPath(); c.moveTo(mix(m[0], a[0], f), mix(m[1], a[1], f)); c.lineTo(mix(m[0], b[0], f), mix(m[1], b[1], f)); c.stroke(); } c.restore(); }
function tag(sh, c, f) { const [dx, dy] = win.d, n = win.cells.length, mx = (X(win.cells[0]) + X(win.cells[n - 1])) / 2, my = (Y(win.cells[0]) + Y(win.cells[n - 1])) / 2, L = Math.hypot(dx, dy); let nx = dy / L, ny = dx / L; const fs = clamp(U * .86, 19, 40); c.font = `700 ${fs}px 'IBM Plex Sans KR',sans-serif`; const off = Math.abs(nx) * (c.measureText(win.eq).width + fs * 1.1) / 2 + Math.abs(ny) * fs * .85 + U * .9; if (mx * nx + my * ny > 0) { nx = -nx; ny = -ny; } const lim = H * U - fs * 1.4, face2 = sh.V.tall && !sh.S.solo && sh.S.state !== 'title', px = clamp(mx + nx * off, -lim, lim), py = clamp(my + ny * off, -lim - fs * .4, lim + fs * .4), up = face2 ? sh.up(sideOf(win.col)) : 0;
  c.save(); c.translate(px, py); c.rotate(up); c.scale(.6 + .4 * f, .6 + .4 * f); c.globalAlpha = f; c.font = `700 ${fs}px 'IBM Plex Sans KR',sans-serif`; const w = c.measureText(win.eq).width + fs * 1.1; c.fillStyle = RED; c.beginPath(); c.roundRect(-w / 2, -fs * .85, w, fs * 1.7, fs * .85); c.fill(); c.strokeStyle = '#fff4e0'; c.lineWidth = Math.max(2, fs * .1); c.stroke(); c.fillStyle = '#fff4e0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(win.eq, 0, fs * .04); c.restore(); }

shell(game).start();
