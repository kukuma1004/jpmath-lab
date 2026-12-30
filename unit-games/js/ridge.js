// 「안개 능선」 종이학은 안개 속에서 능선을 탄다. 방향이 바뀌는 자리를 계산해 두었다가 그 순간 누른다.
import { rng, clamp, lerp, ease, out, back, min, max, abs, round, floor, sin, cos, PI, TAU, math, word, rr, mix, rgba, Bits, sfx } from './kit.js';

let blob = null;
const fogBlob = () => { if (blob) return blob; blob = document.createElement('canvas'); blob.width = blob.height = 128; const g = blob.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(243,237,246,1)'); r.addColorStop(.5, 'rgba(243,237,246,.74)'); r.addColorStop(1, 'rgba(243,237,246,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return blob; };
export class Ridge {
  constructor(unit, seed) { this.unit = unit; this.hop = !!unit.hop; this.r = rng(seed); this.lives = 3; this.score = 0; this.combo = 0; this.best = 0; this.n = 0; this.hits = 0; this.taps = 0; this.over = false; this.fx = new Bits(); this.shake = 0; this.clock = 0; this.log = []; this.w = 0; this.dir = 1; this.tilt = 0; this.secs = []; this.cam = 0; this.camTo = 0; this.safe = 0; this.resize(390, 700); this.add(0, 0); this.add(); }
  resize(W, H) { this.W = W; this.H = H; const wide = W > H; this.wide = wide; this.U = clamp(W / 6.1, 54, 104); this.sx = W * (wide ? .27 : .3); this.sy = H * (wide ? .56 : .5); this.rule = H * (wide ? .84 : .765); this.amp = min(H * .2, 150); this.z = clamp(min(W / 14, H / 17), 23, 42); }
  speed(n) { return min(3, 1.12 + n * .07); }
  add() {
    const n = this.secs.length, lv = n < 2 ? 0 : n < 5 ? 1 : n < 8 ? 2 : 3, s = this.unit.make(this.r, lv, n), p = this.secs.at(-1), v = this.speed(n), lead = (n === 0 ? 6 : lv < 2 ? 4.6 : 5.4) - min(1.2, n * .06);
    s.from = p ? p.end : 0; s.gate = s.from + v * lead; s.end = s.gate + s.x1 - s.x0; s.v = v; s.n = n; s.show = s.gate; s.shown = s.gate; s.clean = true; s.events = s.events.map(e => ({ ...e, w: s.gate + e.x - s.x0 }));
    const ys = Array.from({ length: 61 }, (_, i) => s.h(lerp(s.x0, s.x1, i / 60 + (s.gap ? .003 : 0)))).sort((p, q) => p - q), a = ys[s.gap ? 9 : 0], b = ys[s.gap ? 51 : 60];
    const near = s.gap ? [a, b] : s.flat ? [s.h(s.x0), s.h(s.x1), a, b] : s.events.map(e => s.h(e.x)); const lo = min(...near), hi = max(...near), mid = (lo + hi) / 2, rg = max(hi - lo, (b - a) * .25, 1e-6); s.y = x => { const u = (s.h(x) - mid) / rg; return Math.tanh(u * .9) * 1.25; }; if (s.level !== undefined) s.yl = Math.tanh((s.level - mid) / rg * .9) * 1.25; s.base = (p ? p.base + p.y(p.x1) : 0) - s.y(s.x0); this.secs.push(s);
  }
  get cur() { return this.secs.find(s => this.w < s.end) ?? this.secs.at(-1); }
  down() { this.tap(); } move() {} up() {}
  key(c, rep) { if ((c === 'Space' || c === 'Enter' || c === 'ArrowUp' || c === 'ArrowDown') && !rep) { if (c === 'ArrowUp' && this.dir > 0 || c === 'ArrowDown' && this.dir < 0) return; this.tap(); } }
  win(s) { return min(.38, .3 * s.v); }
  tap() {
    if (this.over) return; const s = this.cur; this.ring = this.clock; if (this.hop) { this.up_ = this.clock; if (this.w < s.gate) { sfx('flip', true); return; } }
    if (this.w < s.gate) { this.dir *= -1; sfx('flip', this.dir > 0); return; }
    if (this.clock < this.safe) return; this.taps++;
    const k = this.win(s), e = s.events.filter(e => !e.done && abs(this.w - e.w) <= k).sort((a, b) => abs(this.w - a.w) - abs(this.w - b.w))[0];
    if (!e) return this.crash(s, null); if (e.kind === 'pass') return this.crash(s, e, s.trap);
    const d = abs(this.w - e.w), top = d <= min(.15, .125 * s.v); e.done = true; e.grade = top ? 2 : 1; this.dir = e.next ?? this.dir; this.combo++; this.hits++; this.best = max(this.best, this.combo); const gain = round((top ? 100 : 50) * (1 + min(this.combo - 1, 10) * .1)); this.score += gain; this.log.push({ tex: s.tex, x: e.x, d, ok: true });
    this.reveal(s, e.w, e.x); sfx('flip', this.hop || this.dir > 0); sfx('good', this.combo); this.shake = top ? 5 : 2; this.fx.say(top ? '딱!' : '좋아', this.sx, this.sy - 74, { size: top ? 52 : 34, c: top ? '#ffe04a' : '#fff', e: '#2b2350' }); this.fx.say('+' + gain, this.sx + 58, this.sy - 30, { size: 22, c: '#fff', e: '#2b2350' });
    this.fx.puff(this.sx, this.sy + 30, 18, { c: ['#ffffff', '#ffe9c4', '#ffd0b8'], v: 230, g: 120, r: 7, life: .8 });
  }
  reveal(s, w, x) { s.show = w; this.camTo = s.base + this.top(s, x); }
  top(s, x) { return s.gap ? clamp(s.y(x - .22), -.9, .9) : s.y(x); } // 끊긴 자리는 바로 앞 땅의 높이를 쓴다
  crash(s, e, why) {
    this.lives--; s.clean = false; this.combo = 0; this.safe = this.clock + .55; this.shake = 15; sfx('crash'); const m = why ?? (e ? '중근' : '아직'); this.log.push({ tex: s.tex, x: this.w - s.gate + s.x0, ok: false, why: m });
    this.fx.say(m, this.sx, this.sy - 74, { size: 42, c: '#fff', e: '#c23a2b', life: 1.2 }); this.fx.puff(this.sx, this.sy, 22, { c: ['#c23a2b', '#fff', '#ffb27a'], v: 260, g: 420, r: 6, q: true }); if (this.lives <= 0) { this.over = true; sfx('end'); }
  }
  step(dt) {
    this.clock += dt; this.fx.step(dt); this.shake *= Math.exp(-dt * 9); const s = this.cur, before = this.w; this.w += s.v * dt; this.cam += (this.camTo - this.cam) * (1 - Math.exp(-dt * 6)); this.tilt += (this.dir - this.tilt) * (1 - Math.exp(-dt * 13)); for (const q of this.secs) q.shown += (q.show - q.shown) * (1 - Math.exp(-dt * 7));
    if (!this.hop && before < s.gate && this.w >= s.gate && this.dir !== s.start) { this.dir = s.start; this.crash(s, null, s.start > 0 ? '오르막!' : '내리막!'); }
    const k = this.win(s);
    for (const e of s.events) if (!e.done && this.w > e.w + k) { e.done = true; if (e.kind === 'pass') { this.score += 100; this.hits++; this.combo++; this.best = max(this.best, this.combo); e.grade = 2; sfx('good', this.combo); this.fx.say('통과', this.sx, this.sy - 74, { size: 34, c: '#fff', e: '#2b2350' }); this.log.push({ tex: s.tex, x: e.x, ok: true, pass: true }); } else { this.dir = e.next ?? this.dir; e.grade = 0; if (this.clock > this.safe) this.crash(s, e, '놓침'); } this.reveal(s, e.w, e.x); }
    if (this.w >= s.end) { s.show = s.end; this.camTo = s.base + s.y(s.x1); this.n++; if (s.clean) { this.score += 200; sfx('clear', this.n); this.fx.say('능선 하나 +200', this.sx + 40, this.sy - 96, { size: 26, c: '#ffe04a', e: '#2b2350', life: 1.3 }); } }
    while (this.secs.at(-1).from < this.w + this.W / this.U + 2) this.add();
  }
  get stats() { return [['넘은 능선', this.n], ['가장 길게 이은 것', this.best]]; }

  px(w) { return this.sx + (w - this.w) * this.U; }
  py(h) { return this.sy + 34 - (h - this.cam) * this.amp; }
  draw(g) {
    const { W, H } = this, d = clamp((this.w / 60)), top = mix(mix('#2f2f52', '#4a5180', min(1, d * 2)), '#7fa3c4', max(0, d * 2 - 1)), low = mix(mix('#776a92', '#d8a093', min(1, d * 2)), '#f3dfc0', max(0, d * 2 - 1));
    g.save(); g.translate(sin(this.clock * 80) * this.shake, cos(this.clock * 67) * this.shake * .6);
    const sky = g.createLinearGradient(0, 0, 0, H * .8); sky.addColorStop(0, top); sky.addColorStop(1, low); g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
    const sun = [W * .74, H * lerp(.62, .3, d)]; const sg = g.createRadialGradient(...sun, 0, ...sun, H * .34); sg.addColorStop(0, 'rgba(255,240,200,.95)'); sg.addColorStop(.16, 'rgba(255,226,170,.75)'); sg.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = sg; g.fillRect(-20, -20, W + 40, H + 40);
    if (d < .6) { g.fillStyle = `rgba(255,255,255,${.7 * (1 - d / .6)})`; for (let i = 0; i < 34; i++) { const x = (i * 97.3 - this.w * 2) % (W + 20), y = (i * 53.9) % (H * .42); g.fillRect(x < 0 ? x + W + 20 : x, y, i % 4 ? 2 : 3, i % 4 ? 2 : 3); } }
    [[.12, .5, .1, .5], [.3, .62, .085, .26]].forEach(([sp, y, a, m], j) => { g.fillStyle = mix(low, j ? '#3d3a62' : '#625c86', 1 - m); g.beginPath(); g.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 14) { const u = (x + this.w * this.U * sp) / 150 + j * 9; g.lineTo(x, H * y - H * a * (sin(u) * .5 + sin(u * 2.3 + 1) * .3 + abs(sin(u * .7)) * .5)); } g.lineTo(W + 20, H); g.fill(); });
    for (const s of this.secs) if (this.px(s.end) > -60 && this.px(s.from) < W + 60) this.land(g, s, low);
    for (const s of this.secs) if (this.px(s.end) > -80 && this.px(s.from) < W + 80) this.fog(g, s);
    this.ruler(g); this.crane(g); this.card(g); this.fx.draw(g); g.restore();
  }
  // 드러난 땅: 앞 구간의 끝 높이에서 평평하게 이어지다가 능선이 된다
  land(g, s) {
    const { H } = this, P = [], y0 = this.py(s.base + s.y(s.x0)); P.push([this.px(s.from) - 1, y0], [this.px(s.gate), y0]); const to = min(s.shown, s.end); for (let w = s.gate; w < to; w += .06) { const gap = s.gap && s.events.some(e => e.kind === 'gap' && abs(w - e.w) < .13); P.push([this.px(w), gap ? H + 40 : this.py(s.base + s.y(w - s.gate + s.x0))]); } if (to > s.gate) P.push([this.px(to), this.py(s.base + s.y(to - s.gate + s.x0))]);
    const b = P.at(-1)[0]; if (b < -30) return; const gr = g.createLinearGradient(0, this.sy - 60, 0, H); gr.addColorStop(0, '#2f6b5e'); gr.addColorStop(.35, '#215049'); gr.addColorStop(1, '#17343a'); g.fillStyle = gr; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineTo(b, H + 30); g.lineTo(P[0][0], H + 30); g.fill(); g.strokeStyle = '#ffe9c4'; g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
    for (let w = Math.ceil(s.from * 2) / 2; w < to; w += .5) { const x = this.px(w), t = (w * 37.7) % 1; if (x < -20 || x > this.W + 20) continue; const y = this.py(s.base + s.y(max(s.x0, w - s.gate + s.x0))) + 14 + t * 60, z = 9 + t * 8; g.fillStyle = 'rgba(12,34,36,.55)'; g.beginPath(); g.moveTo(x, y - z * 1.6); g.lineTo(x + z * .6, y); g.lineTo(x - z * .6, y); g.fill(); }
    if (s.level !== undefined) { const y = this.py(s.base + s.yl), a = max(this.px(s.gate), -10), q = min(b, this.W + 10); if (q > a) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(a, y); g.lineTo(q, y); g.stroke(); g.setLineDash([]); } }
    for (const e of s.events) if (e.done && s.shown > e.w - .12) { const x = this.px(e.w), y = this.py(s.base + this.top(s, e.x)), k = back(clamp((s.shown - e.w + .12) / .12)); if (x < -60) continue; const good = e.grade > 0; g.save(); g.translate(x, y); g.scale(k, k);
      if (e.kind === 'max') { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -44); g.stroke(); g.fillStyle = good ? '#ff4d3d' : '#8d8aa0'; g.beginPath(); g.moveTo(1, -44); g.quadraticCurveTo(16, -50 + sin(this.clock * 7) * 3, 30, -40); g.quadraticCurveTo(15, -32 + sin(this.clock * 7 + 1) * 3, 1, -25); g.fill(); }
      else if (e.kind === 'min') { if (good) { const q = g.createRadialGradient(0, -14, 0, 0, -14, 40); q.addColorStop(0, 'rgba(255,214,110,.75)'); q.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = q; g.fillRect(-40, -54, 80, 80); } g.fillStyle = '#4b4a5e'; g.fillRect(-3, -9, 6, 9); g.fillStyle = good ? '#ffd86b' : '#8d8aa0'; rr(g, -8, -23, 16, 14, 3); g.fill(); g.fillStyle = '#4b4a5e'; g.beginPath(); g.moveTo(-13, -22); g.lineTo(13, -22); g.lineTo(0, -32); g.fill(); }
      else if (e.kind === 'gap') { g.strokeStyle = good ? '#ffd86b' : '#ff8b6b'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 4, 24, PI * 1.12, PI * 1.88); g.stroke(); }
      else if (e.kind === 'mark') { if (good) { const q = g.createRadialGradient(0, -8, 0, 0, -8, 34); q.addColorStop(0, 'rgba(255,214,110,.8)'); q.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = q; g.fillRect(-34, -42, 68, 68); } g.fillStyle = good ? '#ffd86b' : '#8d8aa0'; g.beginPath(); g.moveTo(0, -20); g.lineTo(9, -8); g.lineTo(0, 4); g.lineTo(-9, -8); g.fill(); }
      else { g.fillStyle = '#d6d0dc'; [[13, 0, 6], [10, -9, 5], [6, -17, 4]].forEach(([a, b, c]) => { g.beginPath(); g.ellipse(0, b - c, a, c, 0, 0, TAU); g.fill(); }); }
      const t = `${s.axis}=${round(e.x * 100) / 100}`, up = e.kind === 'max' ? 22 : 24; g.fillStyle = 'rgba(16,28,34,.62)'; rr(g, -36, up - 13, 72, 27, 7); g.fill(); math(g, t, 0, up + 1, 19, '#fff', { wide: 66 }); g.restore(); }
  }
  fog(g, s) {
    const { W, H } = this, a = this.px(max(s.shown, s.gate)), b = this.px(s.end); if (b < -80 || a > W + 120 || b - a < 4) return; const im = fogBlob(), t = this.clock, L = max(a, -90), R = min(b, W + 90);
    const gr = g.createLinearGradient(0, H * .2, 0, H * .8); gr.addColorStop(0, 'rgba(238,231,244,0)'); gr.addColorStop(.22, 'rgba(240,234,245,.93)'); gr.addColorStop(1, 'rgba(243,237,246,.98)'); g.fillStyle = gr; const A = a > -90 ? 34 : 0, B = b < W + 90 ? 34 : 0; g.fillRect(L + A, H * .2, max(0, R - L - A - B), H);
    for (let y = H * .27, j = 0; y < this.rule + 40; y += 46, j++) { for (const [x, q] of [[a, 1], [b, -1]]) if (x > -120 && x < W + 120) { const r = 70 + (j * 31 % 46); g.globalAlpha = .95; g.drawImage(im, x - r + sin(t * .8 + j * 1.7) * 9 + q * 30, y - r + sin(t * .6 + j) * 6, r * 2, r * 2); } }
    g.globalAlpha = .8; const v = -this.tilt * 60; for (let i = 0; i < 13; i++) { const w = floor(this.w) + i * .62 - 2 - (this.w * .3) % .62, x = this.px(s.gate + ((i * .618 * (s.end - s.gate) + s.n) % (s.end - s.gate))), y = ((i * 87 + t * (18 + v)) % (H * .7) + H * .7) % (H * .7) + H * .2, r = 52 + i * 5 % 34; if (x > a + 20 && x < b - 20) g.drawImage(im, x - r, y - r * .55, r * 2, r * 1.1); } g.globalAlpha = 1;
  }
  ruler(g) {
    const { W, H, rule: y } = this; g.fillStyle = '#23233f'; g.fillRect(-20, y, W + 40, H); g.fillStyle = '#ffe9c4'; g.fillRect(-20, y, W + 40, 3);
    for (const s of this.secs) { const a = this.px(s.gate), b = this.px(s.end); if (b < -40 || a > W + 40) continue; g.fillStyle = 'rgba(255,233,196,.13)'; g.fillRect(a, y + 3, b - a, 55); for (let i = 0; i <= (s.x1 - s.x0) * 2; i++) { const x = this.px(s.gate + i / 2), M = i % 2 === 0; if (x < -30 || x > W + 30) continue; g.fillStyle = '#ffe9c4'; g.fillRect(x - (M ? 1.5 : .75), y, M ? 3 : 1.5, M ? 17 : 10); if (M) math(g, String(s.x0 + i / 2), x, y + 37, 25, '#fff'); } g.fillStyle = '#ff8b6b'; g.fillRect(a - 2, y - 7, 4, 24); }
    const x = this.sx, s = this.cur, on = this.w >= s.gate; g.strokeStyle = on ? '#e1301e' : 'rgba(255,255,255,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, this.sy + 24); g.lineTo(x, y + 2); g.stroke(); g.fillStyle = '#e1301e'; g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x - 9, y - 11); g.lineTo(x + 9, y - 11); g.fill();
  }
  crane(g) {
    const { sx: x, clock: t } = this, ju = this.hop && this.up_ !== undefined ? clamp((t - this.up_) / .34) : 1, y = this.sy - sin(ju * PI) * 34, f = sin(t * 9) * .5 + .2, k = this.wide ? 1.25 : 1.1; if (this.ring && t - this.ring < .35) { const u = (t - this.ring) / .35; g.strokeStyle = `rgba(225,48,30,${1 - u})`; g.lineWidth = 5 * (1 - u); g.beginPath(); g.arc(x, y, 26 + 50 * out(u), 0, TAU); g.stroke(); }
    if (this.clock < this.safe && floor(t * 18) % 2) return; const gl = g.createRadialGradient(x, y, 0, x, y, 74); gl.addColorStop(0, 'rgba(255,224,140,.6)'); gl.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gl; g.fillRect(x - 74, y - 74, 148, 148);
    g.save(); g.translate(x, y + sin(t * 3) * 3); g.rotate(-this.tilt * .42); g.scale(k, k); const p = (c, ...a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) i ? g.lineTo(a[i], a[i + 1]) : g.moveTo(a[i], a[i + 1]); g.closePath(); g.fill(); };
    p('#c9382a', -4, 0, -26, -30 - f * 14, 9, -3); p('#ff7a62', -14, 6, -47, -6, -8, -5); p('#ffffff', -16, 5, 4, -9, 20, 3, 2, 14); p('#e8dcd2', -16, 5, 20, 3, 2, 14); p('#ff5a45', 14, 0, 33, -22, 27, -3, 20, 5); p('#c9382a', 33, -22, 45, -16, 31, -15); p('#ffffff', -6, 1, 5, -36 - f * 18, 13, 0); p('#f1e6de', 2, 0, 5, -36 - f * 18, 13, 0);
    g.restore(); if (this.hop) return; // 방향 화살표
    const d = this.dir, ax = x - 52, ay = y + 4; g.fillStyle = '#fff'; g.strokeStyle = '#2b2350'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax, ay - 17 * d); g.lineTo(ax - 12, ay + 3 * d); g.lineTo(ax - 5, ay + 3 * d); g.lineTo(ax - 5, ay + 15 * d); g.lineTo(ax + 5, ay + 15 * d); g.lineTo(ax + 5, ay + 3 * d); g.lineTo(ax + 12, ay + 3 * d); g.closePath(); g.stroke(); g.fill();
  }
  card(g) { const { W, H, z } = this, s = this.cur, y = H * (this.wide ? .2 : .19), k = back(clamp((this.w - s.from) / s.v / .35 + (s.n === 0 ? 1 : 0))), w = min(W - 28, 560), h = z * (s.tex.includes('int') || s.tex.includes('frac') ? 3 + (this.hop ? .7 : 0) : this.hop ? 2.7 : 2.3); g.save(); g.translate(W / 2, y); g.scale(1, k); g.fillStyle = 'rgba(20,16,44,.3)'; rr(g, -w / 2 + 3, -h / 2 + 6, w, h, 6); g.fill(); g.fillStyle = '#fffaf0'; rr(g, -w / 2, -h / 2, w, h, 6); g.fill(); math(g, s.tex, 0, this.hop ? -h * .14 : 0, z * 1.2, '#241d3d', { wide: w - 32 }); if (s.sub) math(g, s.sub, 0, h * .5 - z * .55, z * .72, '#c23a2b', { wide: w - 32 }); else if (this.hop) word(g, `${this.unit.hop} 톡`, 0, h * .5 - z * .5, z * .56, '#c23a2b'); g.restore(); }
}
