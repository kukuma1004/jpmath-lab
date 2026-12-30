import { shell, TAU, LIGHT, canvas, clamp, mix, rnd, calm } from './shell.js';
import { N, D, newGame, step, want } from './rules.js';
import { brain } from './think.js';
import * as au from './audio.js';

const SKY = { field: '#1f7fb4', field2: '#3793c6', css: { ring: '#fff4e0', tx: '#fff4e0', ol: '#0d466a', hs: '#0d466a', deep: '#0d466a', face: 'radial-gradient(circle at 34% 26%, #e2f6ff, #8ed6f8 48%, #3f9fd0)', facetx: '#0b3a59' }, motif: (g, r) => { g.lineWidth = r * .2; g.lineCap = 'round'; g.strokeRect(-r * .6, -r * .6, r * 1.2, r * 1.2); } };
const CORAL = { field: '#dc5f34', field2: '#ea7a50', css: { ring: '#fff4e0', tx: '#fff4e0', ol: '#7d2a0f', hs: '#7d2a0f', deep: '#7d2a0f', face: 'radial-gradient(circle at 34% 26%, #ffe6d6, #ffa87c 48%, #e06c3c)', facetx: '#6a210a' }, motif: (g, r) => { g.lineWidth = r * .2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -r * .8); g.lineTo(r * .8, r * .6); g.lineTo(-r * .8, r * .6); g.closePath(); g.stroke(); } };
const CHALK = ['#8fdcff', '#ffa27a'], PALE = ['#e4f7ff', '#ffe4d6'], TIME = 60, DT = 1 / 8.5, SPAN = N + 1.7, touch = matchMedia('(pointer: coarse)').matches;

let G = newGame(), U = 14, board = null, layer = null, tex = [], grain = null, acc = 0, left = TIME, go = false, over = false, demo = false, bots = [null, null], was = [], flash = [], holds = new Map(), keys = new Map(), end = null, num = [25, 25], step0 = 0;
const X = x => (x - (N - 1) / 2) * U, Y = y => ((N - 1) / 2 - y) * U;

function paintBoard(V) {                                              // 나무 틀 칠판에 옅은 모눈
  const px = V.d, m = 26, w = V.b + m * 2, cv = canvas(w * px), c = cv.getContext('2d'); c.scale(px, px); c.translate(w / 2, w / 2); const h = V.b / 2, e = N * U / 2, lx = Math.cos(LIGHT + Math.PI), ly = Math.sin(LIGHT + Math.PI), box = (q, r) => { c.beginPath(); c.roundRect(-q, -q, q * 2, q * 2, r); }, T = 7;
  c.save(); c.shadowColor = 'rgba(8,10,16,.5)'; c.shadowBlur = 18 * px; c.shadowOffsetX = lx * 12 * px; c.shadowOffsetY = ly * 12 * px; c.fillStyle = '#6b431c'; box(h, 10); c.fill(); c.restore(); for (let k = T; k > 0; k -= .5) { c.save(); c.translate(lx * k, ly * k); c.fillStyle = '#6b431c'; box(h, 10); c.fill(); c.restore(); }
  const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, '#d79f5c'); g.addColorStop(1, '#a8713a'); c.fillStyle = g; box(h, 10); c.fill(); c.strokeStyle = 'rgba(255,236,196,.7)'; c.lineWidth = 1.6; box(h - 1, 9); c.stroke();
  const k = c.createRadialGradient(-e * .3, -e * .4, 0, 0, 0, e * 1.6); k.addColorStop(0, '#34695a'); k.addColorStop(1, '#234b40'); c.fillStyle = k; box(e, 4); c.fill(); c.save(); box(e, 4); c.clip();
  let s = 9; const rr = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { c.save(); c.translate((rr() - .5) * e * 2, (rr() - .5) * e * 2); c.rotate(rr() * 3); c.fillStyle = `rgba(226,240,228,${.012 + rr() * .022})`; c.beginPath(); c.ellipse(0, 0, e * (.2 + rr() * .4), e * (.05 + rr() * .1), 0, 0, TAU); c.fill(); c.restore(); }   // 지우개 자국
  c.strokeStyle = 'rgba(230,244,232,.13)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= N; i++) { c.moveTo(-e + i * U, -e); c.lineTo(-e + i * U, e); c.moveTo(-e, -e + i * U); c.lineTo(e, -e + i * U); } c.stroke(); c.restore(); c.strokeStyle = 'rgba(20,14,6,.55)'; c.lineWidth = 2; box(e + 1, 4); c.stroke(); return { cv, w };
}
function paintTex(V) {                                                // 분필로 빗금 친 면과 거친 결
  const w = N * U; tex = CHALK.map((col, i) => { const cv = canvas(w * V.d), c = cv.getContext('2d'); c.scale(V.d, V.d); c.globalAlpha = .84; c.fillStyle = i ? '#e2734a' : '#3f9fd0'; c.fillRect(0, 0, w, w); c.globalAlpha = .5; c.strokeStyle = PALE[i]; c.lineWidth = U * .2; const q = U * .62; for (let k = -w; k < w * 2; k += q) { c.beginPath(); if (i) { c.moveTo(k, 0); c.lineTo(k + w, w); } else { c.moveTo(k, w); c.lineTo(k + w, 0); } c.stroke(); } return cv; });
  const n = 220, g = canvas(n), x = g.getContext('2d'); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${rnd(.15, .6)})`; x.fillRect(rnd(0, n), rnd(0, n), rnd(.5, 2), rnd(.5, 1.6)); } grain = g; layer = canvas(w * V.d); paintLand(V);
}
function paintLand(V) {
  const c = layer.getContext('2d'), w = N * U, d = V.d; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, layer.width, layer.height); c.scale(d, d);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = G.own[y * N + x]; if (!o) continue; let n = 1; while (x + n < N && G.own[y * N + x + n] === o) n++; const a = x * U, b = (N - 1 - y) * U; c.drawImage(tex[o - 1], a * d, b * d, n * U * d, U * d, a, b, n * U, U); x += n - 1; }
  c.lineCap = 'round'; for (const o of [1, 2]) { c.strokeStyle = PALE[o - 1]; c.lineWidth = clamp(U * .2, 2.4, 5); c.beginPath(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (G.own[y * N + x] === o) { const a = x * U, b = (N - 1 - y) * U, at = (u, v) => u >= 0 && v >= 0 && u < N && v < N && G.own[v * N + u] === o, i = c.lineWidth / 2; if (!at(x - 1, y)) { c.moveTo(a + i, b + (at(x, y + 1) ? 0 : i)); c.lineTo(a + i, b + U - (at(x, y - 1) ? 0 : i)); } if (!at(x + 1, y)) { c.moveTo(a + U - i, b + (at(x, y + 1) ? 0 : i)); c.lineTo(a + U - i, b + U - (at(x, y - 1) ? 0 : i)); } if (!at(x, y + 1)) { c.moveTo(a + (at(x - 1, y) ? 0 : i), b + i); c.lineTo(a + U - (at(x + 1, y) ? 0 : i), b + i); } if (!at(x, y - 1)) { c.moveTo(a + (at(x - 1, y) ? 0 : i), b + U - i); c.lineTo(a + U - (at(x + 1, y) ? 0 : i), b + U - i); } } c.stroke(); }
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'source-over';
}
function stick(c, i, up, mood, z = 1) {                               // 몽당분필
  const r = Math.max(U * .98, 11) * z; c.save(); c.rotate(up); c.lineJoin = c.lineCap = 'round'; const body = () => { c.beginPath(); c.roundRect(-r * .68, -r * 1.02, r * 1.36, r * 2, r * .42); }; body(); c.strokeStyle = i ? '#7d2a0f' : '#0d466a'; c.lineWidth = r * .3; c.stroke(); const g = c.createLinearGradient(-r * .7, 0, r * .7, 0); g.addColorStop(0, PALE[i]); g.addColorStop(.35, '#ffffff'); g.addColorStop(.5, CHALK[i]); g.addColorStop(1, i ? '#ea7d4c' : '#57b3e2'); c.fillStyle = g; c.fill();
  c.fillStyle = PALE[i]; c.beginPath(); c.ellipse(0, -r * .8, r * .5, r * .16, 0, 0, TAU); c.fill(); c.fillStyle = c.strokeStyle = '#22252b'; c.lineWidth = r * .12; for (const k of [-1, 1]) { c.beginPath(); if (mood === 'joy') { c.arc(k * r * .28, 0, r * .16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else if (mood === 'dizzy') { const q = r * .13; c.moveTo(k * r * .3 - q, -q); c.lineTo(k * r * .3 + q, q); c.moveTo(k * r * .3 + q, -q); c.lineTo(k * r * .3 - q, q); c.stroke(); } else { c.ellipse(k * r * .28, -r * .08, r * .11, r * .19, 0, 0, TAU); c.fill(); } }
  c.beginPath(); c.arc(0, r * .24, r * .13, .1 * Math.PI, .9 * Math.PI); c.stroke(); c.restore();
}

const game = {
  looks: [SKY, CORAL], seam: '#fff4e0', glyphs: '땅따먹기준비시작!끊겼다한판더0123456789+칸', free: true,
  layout(sh) { const V = sh.V; U = V.b / SPAN; board = paintBoard(V); paintTex(V); lamp(sh); },
  title(sh) { fresh(sh); demo = true; go = true; bots = [brain(0, 1), brain(1, 1)]; sh.side.forEach(s => { s.key.textContent = ''; }); },
  begin(sh) { fresh(sh); demo = false; bots = [null, sh.S.solo ? brain(1, sh.S.level) : null]; const how = i => sh.S.solo && i ? '컴퓨터' : touch ? '이쪽을 손가락으로 밀어요' : sh.S.solo ? '화살표 키로 움직여요' : i ? '화살표 키로 움직여요' : 'W A S D 키로 움직여요'; [0, 1].forEach(i => sh.say(i, '준비', how(i))); lamp(sh); const g = G; sh.after(1.7, () => { if (g !== G) return; go = true; [0, 1].forEach(i => sh.say(i, '시작!', sh.S.solo && i ? '컴퓨터' : '둘러싸고 돌아와요')); au.sfx('go'); sh.after(2.2, () => { if (g === G && !over) sh.sayAll(); }); }); },
  point(sh, type, x, y, kind, id) {
    if (type === 'cancel' || type === 'up') { holds.delete(id); return; } if (type === 'hover' || over || demo) return; if (type === 'down') { holds.set(id, { i: sh.S.solo ? 0 : sh.V.tall ? (y > 0 ? 0 : 1) : (x < 0 ? 0 : 1), x, y }); return; }
    const h = holds.get(id); if (!h) return; const dx = x - h.x, dy = y - h.y, a = Math.abs(dx), b = Math.abs(dy), R = 13; if (Math.max(a, b) < R) return; steer(h.i, a > b ? (dx > 0 ? 0 : 2) : (dy < 0 ? 1 : 3)); const L = Math.hypot(dx, dy); h.x = x - dx / L * R * .5; h.y = y - dy / L * R * .5;
  },
  key(sh, code) { const w = { KeyD: [0, 0], KeyW: [0, 1], KeyA: [0, 2], KeyS: [0, 3], ArrowRight: [1, 0], ArrowUp: [1, 1], ArrowLeft: [1, 2], ArrowDown: [1, 3] }[code]; if (!w) return false; steer(sh.S.solo ? 0 : w[0], w[1]); return true; },
  pad() {}, label: (sh, i, t) => { sh.side[i].key.style.fontSize = ''; sh.side[i].key.textContent = t; }, idle: () => false,
  tick(sh, dt) {
    if (end) { end.t += dt; sh.busy(.2); if (end.t < 1.5) { const f = clamp(end.t / 1.3, 0, 1); [0, 1].forEach(i => { num[i] = Math.round(G.n[i] * f); }); if ((end.k -= dt) < 0 && f < 1) { end.k = .09; au.sfx('star', Math.min(7, f * 8 | 0)); } lamp(sh); } }
    for (const f of flash) f.t += dt; flash = flash.filter(f => f.t < .6); if (!go || over) { if (flash.length) sh.busy(.2); return; } sh.busy(.5); acc += dt;
    while (acc >= DT) { acc -= DT; was = G.p.map(p => [p.x, p.y]); [0, 1].forEach(i => { if (bots[i]) want(G, i, bots[i](G)); }); happen(sh, step(G)); }
    if (demo) { if (G.t > 420) { const b = bots; fresh(sh); demo = go = true; bots = b.map((_, i) => brain(i, 1)); } return; }
    const L = Math.ceil(left); left = Math.max(0, left - dt); if (left <= 10 && Math.ceil(left) < L) au.sfx('low'); sh.side.forEach(s => s.pad.style.setProperty('--c', (left / TIME).toFixed(3))); if (Math.floor(left) === 9 && L === 10 && !step0) { step0 = 1; sh.word(0, 0, '10초!', sh.V.b * .13, '#7a1a10', '#ffd45e', 0); } if (!left) stop(sh);
  },
  draw(sh, c) {
    const w = N * U, f = clamp(acc / DT, 0, 1); c.drawImage(board.cv, -board.w / 2, -board.w / 2, board.w, board.w); c.drawImage(layer, -w / 2, -w / 2, w, w);
    for (const q of flash) { c.globalAlpha = (1 - q.t / .6) * .85; c.fillStyle = '#ffffff'; for (const s of q.got) { const x = s % N, y = s / N | 0, d = Math.max(Math.abs(x - q.x), Math.abs(y - q.y)); if (q.t * 60 > d) c.fillRect(X(x) - U / 2, Y(y) - U / 2, U + .4, U + .4); } c.globalAlpha = 1; }
    G.p.forEach((p, i) => { const hx = X([4, N - 5][i]), hy = Y([4, N - 5][i]), r = U * 1.05; c.save(); c.translate(hx, hy); c.strokeStyle = PALE[i]; c.lineWidth = clamp(U * .16, 2, 4); c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + sh.up(i) + k * Math.PI / 5, q = k & 1 ? r * .45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = i ? '#dc5f34' : '#1f7fb4'; c.fill(); c.stroke(); c.restore(); });
    const at = i => { const p = G.p[i], o = was[i] || [p.x, p.y], far = Math.abs(o[0] - p.x) + Math.abs(o[1] - p.y) > 1; return far || !go || over ? [p.x, p.y] : [mix(o[0], p.x, f), mix(o[1], p.y, f)]; };
    c.lineCap = c.lineJoin = 'round'; G.p.forEach((p, i) => { if (!p.out.length) return; const [hx, hy] = at(i), a = p.out[0], b = p.out[1] || [p.x, p.y]; const line = () => { c.beginPath(); p.out.slice(0, -1).forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.lineTo(X(hx), Y(hy)); }; c.strokeStyle = i ? 'rgba(255,162,122,.4)' : 'rgba(143,220,255,.4)'; c.lineWidth = U * .98; line(); c.stroke(); c.strokeStyle = PALE[i]; c.lineWidth = U * .36; line(); c.stroke(); });
    G.p.forEach((p, i) => { const [hx, hy] = at(i), k = p.wait > 0 && go && !over, up = sh.up(i), bob = calm || over ? 0 : Math.sin(G.t * .9 + f + i) * .07; c.save(); c.translate(X(hx), Y(hy)); c.fillStyle = 'rgba(8,20,16,.4)'; c.beginPath(); c.ellipse(U * .25, U * .45, U * .95, U * .8, 0, 0, TAU); c.fill(); if (k && (G.t & 1)) c.globalAlpha = .55; const win = end && end.win === i && end.t > 1.5; if (win && !calm) c.translate(0, (up ? 1 : -1) * Math.abs(Math.sin(end.t * 6)) * U * .6); c.rotate(bob); stick(c, i, up, win ? 'joy' : k || (end && end.win === 1 - i && end.t > 1.5) ? 'dizzy' : '', 1.1); c.restore(); });
    sh.effects();
  },
  test: { get G() { return G; }, get left() { return left; }, set left(v) { left = v; }, get go() { return go; }, get end() { return end; }, get num() { return num; }, bots(a, b) { bots = [a === null ? null : brain(0, a), b === null ? null : brain(1, b)]; }, xy: (x, y) => [X(x), Y(y)] },
};
const steer = (i, d) => { if (go && !over) want(G, i, d); };
function fresh(sh) { G = newGame(); acc = 0; left = TIME; go = over = false; was = []; flash = []; holds.clear(); end = null; num = [25, 25]; step0 = 0; if (layer) paintLand(sh.V); sh.side.forEach(s => s.pad.style.setProperty('--c', 1)); sh.busy(1); }
function lamp(sh) { if (sh.S.state === 'result' && !(end && end.t < 1.6)) return; sh.side.forEach((s, i) => { s.pad.classList.add('on'); s.pad.classList.remove('call'); s.key.style.fontSize = num[i] > 99 ? '1.32em' : '1.6em'; const t = demo ? '' : String(num[i]); if (s.key.textContent !== t) s.key.textContent = t; }); }
function happen(sh, ev) {
  G.p.forEach((p, i) => { if (p.out.length && !calm && G.t % 2 === i) sh.crumb(X(p.x), Y(p.y), 1, [PALE[i]], U * 2, U * .13); });
  for (const e of ev) {
    if (e.type === 'claim') { if (e.got.length) { paintLand(sh.V); flash.push({ got: e.got, x: G.p[e.i].x, y: G.p[e.i].y, t: 0 }); num = [...G.n]; lamp(sh); const mid = e.got.reduce((a, s) => [a[0] + s % N, a[1] + (s / N | 0)], [0, 0]).map(v => v / e.got.length); if (e.got.length > 7) sh.word(X(mid[0]), Y(mid[1]), `+${e.got.length}`, clamp(U * (1.3 + e.got.length / 45), 18, U * 4), e.i ? '#7d2a0f' : '#0d466a', PALE[e.i], 0); if (!demo) { au.sfx(e.got.length > 40 ? 'promo' : e.got.length > 7 ? 'four' : 'place', sh.pan(e.i)); if (e.got.length > 40) sh.S.shake = .4; navigator.vibrate?.(e.got.length > 40 ? 25 : 10); } } }
    else { for (const s of e.lost) sh.crumb(X(s % N), Y(s / N | 0), 2, [PALE[e.i], CHALK[e.i]], U * 5, U * .18); sh.puff(X(e.at[0]), Y(e.at[1]), 9, U * 7, U * 1.1); sh.word(X(e.at[0]), Y(e.at[1]), '끊겼다!', clamp(U * 1.7, 22, 46), '#7a1a10', '#ffd45e', U); was[e.i] = [G.p[e.i].x, G.p[e.i].y]; if (!demo) { au.sfx('take', sh.pan(e.i)); sh.S.shake = .7; navigator.vibrate?.(35); } }
  }
}
function stop(sh) { over = true; holds.clear(); const n = G.n, all = N * N, win = n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; end = { t: 0, k: 0, win }; num = [0, 0]; sh.sayAll('그만!'); au.sfx('check'); lamp(sh); sh.after(1.75, () => { sh.side.forEach(s => s.pad.style.setProperty('--c', 1)); const line = i => `넓이 ${n[i]}칸 · ${(n[i] / all * 100).toFixed(1)}%`; sh.finish(win, [0, 1].map(i => [win < 0 ? '비겼다!' : i === win ? '이겼다!' : '아깝다!', line(i)])); }); }

shell(game).start();
