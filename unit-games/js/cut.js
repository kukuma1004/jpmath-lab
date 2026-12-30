// 「딱 잘라」 밀어서 자리를 맞추고, 떼면 썬다. 계산한 값이 칼이 설 자리다.
import { rng, clamp, lerp, ease, out, back, min, max, abs, round, sin, cos, PI, TAU, hypot, atan2, at, math, word, rr, mix, rgba, Bits, sfx, piTex, HAN, TITLE } from './kit.js';
import { TABLE } from './cut-units.js';

const TIME = 75, FLAVOR = [['#74404d', '#94606c', '#522a35'], ['#667a48', '#869a66', '#475731'], ['#c08552', '#d7a477', '#935f35'], ['#64507a', '#84709a', '#473759']];
export class Cut {
  constructor(unit, seed) { this.unit = unit; this.r = rng(seed); this.time = TIME; this.score = 0; this.combo = 0; this.best = 0; this.n = 0; this.hits = 0; this.over = false; this.fx = new Bits(); this.shake = 0; this.stop = 0; this.clock = 0; this.log = []; this.resize(390, 700); this.next(); }
  get full() { return TIME; }
  resize(W, H) { this.W = W; this.H = H; const wide = W > H, w = min(W - 56, wide ? 760 : 520), z = clamp(min(W / 14, H / 17), 22, 40), tick = 62 + z * 1.6, floor = H * (wide ? .76 : .69), p = this.L = { wide, w, z, x: (W - w) / 2, tick, floor, ks: clamp(H / 760, .62, 1.1), f: clamp(min(H / 700, W / 390), .9, 1.35) }; p.tall = max(24, min(H * (wide ? .32 : .25), floor - tick - z * 3.2 - 108 * p.ks)); p.cx = W / 2; p.R = max(20, min(W * .33, (H - tick - z * 1.6 - 180) / 2)); p.cy = tick + z * 1.6 + 46 + p.R + max(0, (H - tick - z * 1.6 - 180 - 2 * p.R) * .3); }
  next() { const lv = this.n < 3 ? 0 : this.n < 8 ? 1 : 2; this.q = this.unit.make(this.r, lv); this.form = null; this.skin = FLAVOR[this.r.int(0, 3)]; this.seedArt = this.r(); this.N = round((this.q.hi - this.q.lo) / this.q.step); this.k = this.q.kind === 'round' ? 0 : round(this.N * .5) + (abs(this.q.ans - this.q.lo - round(this.N * .5) * this.q.step) < this.q.step * 4 ? round(this.N * .2) : 0); if (this.q.kind === 'round') this.k = 5; this.f = this.k; this.phase = 'in'; this.t = 0; this.res = null; this.n++; sfx('slide'); }
  value(k = this.k) { return this.q.lo + k * this.q.step; }
  // ── 조작 ──
  down(x, y, touch) { if (this.phase === 'show') { if (this.t > .45) this.t = 99; return; } if (this.phase !== 'aim') return; this.hold = { x, y, t: this.clock, moved: 0, touch, past: [] }; if (!touch) this.point(x, y); }
  move(x, y, touch) {
    if (this.phase !== 'aim') return; const h = this.hold; if (!touch) return this.point(x, y); if (!h) return;
    if (this.q.kind === 'round') { h.moved += hypot(x - h.x, y - h.y); if (h.moved > 5) this.point(x, y); h.x = x; h.y = y; return; }
    // 손가락은 상대 이동. 천천히 밀면 더 잘게 움직인다
    const dx = x - h.x; h.moved += abs(dx); if (h.moved < 5) { h.x = x; return; } if (!h.on) { h.on = true; if (abs(x - this.X(this.value())) > 60) this.f = this.inv(x); } else this.f += dx * clamp(abs(dx) / 5, .4, 1) / this.L.w * this.N; h.x = x; this.settle();
  }
  up(x, y, touch) { const h = this.hold; this.hold = null; if (!h || this.phase !== 'aim') return; if (touch && h.moved < 5) { this.point(x, y); return; } if (touch) { const p = h.past.find(p => this.clock - p[0] < .09); if (p && abs(p[1] - this.k) <= 2) this.k = p[1]; } this.chop(); }
  key(c) { if (this.phase === 'show') { if (this.t > .45 && (c === 'Space' || c === 'Enter')) this.t = 99; return; } if (this.phase !== 'aim') return; const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 5, ArrowDown: -5 }[c]; if (d) { this.f = this.k + (this.q.kind === 'round' ? -d : d); this.settle(); } if (c === 'Space' || c === 'Enter') this.chop(); }
  point(x, y) { if (this.q.kind === 'round') { const a = atan2(this.L.cy - y, x - this.L.cx); this.f = ((a + TAU) % TAU) / PI / this.q.step; } else this.f = this.inv(x); this.settle(); }
  settle() { this.f = clamp(this.f, 0, this.N); const k = round(this.f); if (k !== this.k) { this.k = k; if (this.clock - (this.lastTick ?? 0) > .03) { sfx('tick'); this.lastTick = this.clock; } this.hold?.past.push([this.clock, k]); } }
  X(v) { return this.L.x + (v - this.q.lo) / (this.q.hi - this.q.lo) * this.L.w; }
  inv(x) { return (x - this.L.x) / this.L.w * this.N; }
  chop() { this.phase = 'drop'; this.t = 0; }
  judge() {
    const q = this.q, v = this.value(), miss = abs(v - q.ans), perfect = miss < q.step * .51, near = miss <= (q.hi - q.lo) * .017, quick = max(0, 1 - this.aim / 14); let gain = 0;
    if (perfect) { this.miss = 0; this.combo++; this.hits++; gain = round((100 + 60 * quick) * (1 + min(this.combo - 1, 8) * .25)); this.time = min(TIME, this.time + max(.5, 4 - this.hits * .14)); }
    else if (near) { gain = 40; }
    else { this.combo = 0; this.miss = min(4, (this.miss ?? 0) + 1); this.time -= 3 + 2 * this.miss; }
    this.best = max(this.best, this.combo); this.score += gain; this.res = { v, perfect, near, ok: perfect || near, gain, got: q.amount(v) }; this.log.push({ tex: q.tex, ans: q.ans, v, ok: perfect });
    this.shake = perfect ? 9 : 6; this.stop = perfect ? .075 : .04; sfx('chop'); perfect ? sfx('good', this.combo) : near ? sfx('near') : sfx('bad');
    const p = q.kind === 'round' ? [this.L.cx, this.L.cy] : [this.X(v), this.L.floor - 20]; this.fx.puff(...p, perfect ? 26 : 10, { c: q.kind === 'stick' ? ['#fffdf6', '#f0dfbf'] : q.kind === 'round' ? ['#f8cf6c', '#c77a22', '#86b04e'] : [this.skin[1], this.skin[0], '#fff6df'], v: perfect ? 300 : 160, dir: -PI / 2, spread: 2.4, r: 5, q: true, g: 900 });
    this.fx.say(perfect ? '딱!' : near ? '살짝' : '어긋', p[0] + (q.kind === 'round' ? 0 : clamp(this.W / 2 - p[0], -60, 60)), (q.kind === 'round' ? this.L.cy - this.L.R - 10 : this.L.floor - this.L.tall - 26), { size: perfect ? 58 : 36, c: perfect ? '#ffe04a' : '#fff', e: perfect ? '#b3261e' : '#173e45', life: 1 }); if (gain) this.fx.say('+' + gain, this.W / 2 + (q.kind === 'round' ? 96 : 0), q.kind === 'round' ? p[1] - this.L.R - 6 : this.L.tick + this.L.z * (q.table ? 4.3 : q.note ? 3.9 : q.sub ? 3 : 2.6), { size: 26, c: '#fff', e: '#173e45' });
  }
  step(dt) {
    this.clock += dt; this.fx.step(dt); this.shake *= Math.exp(-dt * 11); if (this.stop > 0) { this.stop -= dt; return; } this.t += dt;
    if (this.phase === 'in' && this.t > .38) { this.phase = 'aim'; this.t = 0; this.aim = 0; }
    else if (this.phase === 'aim') { this.aim += dt; this.time -= dt; if (this.time <= 0) this.finish(); }
    else if (this.phase === 'drop' && this.t > .085) { this.phase = 'show'; this.t = 0; this.judge(); }
    else if (this.phase === 'show' && this.t > (this.res.perfect ? .72 : this.res.near ? 1.25 : 2.5)) { if (this.time <= 0) this.finish(); else this.next(); }
  }
  finish() { if (this.over) return; this.time = 0; this.over = true; sfx('end'); }
  get stats() { return [['딱 맞춘 조각', `${this.hits} / ${this.log.length}`], ['가장 길게 이은 것', this.best]]; }

  // ── 그림 ──
  draw(g) {
    const { W, H, L, q } = this; g.save(); g.translate(sin(this.clock * 80) * this.shake, cos(this.clock * 67) * this.shake * .6);
    // 부엌 벽 타일과 나무 도마
    g.fillStyle = '#476f73'; g.fillRect(-20, -20, W + 40, H + 40); const s = max(46, W / 9); g.strokeStyle = 'rgba(255,255,255,.075)'; g.lineWidth = 2; g.beginPath(); for (let y = -20, i = 0; y < H * .5; y += s * .56, i++) { g.moveTo(-20, y); g.lineTo(W + 20, y); for (let x = -20 + (i % 2) * s / 2; x < W + 20; x += s) { g.moveTo(x, y); g.lineTo(x, y + s * .56); } } g.stroke();
    const by = q.kind === 'round' ? L.cy - L.R - 50 : L.floor - L.tall * .34; g.fillStyle = '#dcb88c'; g.fillRect(-20, by, W + 40, H); g.fillStyle = '#c59c6c'; g.fillRect(-20, by, W + 40, 7); g.strokeStyle = 'rgba(130,90,50,.16)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = by + 24 + i * (H - by) / 9; g.beginPath(); g.moveTo(-20, y); g.bezierCurveTo(W * .3, y - 9 + (i * 7 % 13), W * .6, y + 12 - (i * 5 % 11), W + 20, y - 3); g.stroke(); }
    const inn = this.phase === 'in' ? (1 - back(this.t / .38)) * (W * .9) : 0;
    g.save(); g.translate(inn, 0); q.kind === 'round' ? this.round(g) : this.slab(g); g.restore();
    this.order(g); this.fx.draw(g); g.restore();
  }
  order(g) {
    const { W, L, q } = this, z = L.z, y = L.tick, w = min(W - 32, L.wide ? 560 : 420), h = z * (q.sub ? 3.35 : q.tex.includes('int') ? 3 : 2.5), k = this.phase === 'in' ? out(this.t / .3) : 1, tilt = (this.seedArt - .5) * .03;
    g.save(); g.translate(W / 2, y - (1 - k) * 40); g.globalAlpha = k; g.rotate(tilt); g.fillStyle = 'rgba(10,40,45,.28)'; rr(g, -w / 2 + 4, -h / 2 + 7, w, h, 5); g.fill(); g.fillStyle = '#fffaf0'; rr(g, -w / 2, -h / 2, w, h, 5); g.fill(); g.fillStyle = '#e1523d'; g.beginPath(); g.arc(0, -h / 2 + 3, 7, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-2, -h / 2 + 1, 2.4, 0, TAU); g.fill();
    math(g, q.tex, 0, q.sub ? -h * .15 : 3, z * (q.sub ? 1.05 : 1.18), '#23201c', { wide: w - 34 }); if (q.sub) math(g, q.sub, 0, h * .27, z * (q.sub.includes('frac') ? .7 : .8), '#4d4740', { wide: w - 34 }); g.restore();
    if (q.note) { const nw = min(W - 40, 300), nh = z * 1.35, ny = y + h / 2 + 11; g.globalAlpha = k; g.fillStyle = 'rgba(255,250,240,.94)'; rr(g, W / 2 - nw / 2, ny, nw, nh, 5); g.fill(); math(g, q.note, W / 2, ny + nh / 2, z * .74, '#23201c', { wide: nw - 20 }); g.globalAlpha = 1; }
    if (q.table) { const tw = min(W - 40, 400), cw = tw / 5, ty = y + h / 2 + 12, th = z * 1.75; g.globalAlpha = k; g.fillStyle = 'rgba(255,250,240,.94)'; rr(g, W / 2 - tw / 2, ty, tw, th, 5); g.fill(); g.fillStyle = 'rgba(31,111,120,.13)'; g.fillRect(W / 2 - tw / 2, ty + th * .48, tw, 1.5); [['z', 'P(0\\le Z\\le z)'], ...TABLE.map(([a, b]) => [a.toFixed(1), b.toFixed(4)])].forEach(([a, b], i) => { const x = W / 2 - tw / 2 + cw * (i + .5); math(g, a, x, ty + th * .25, z * .58, '#23201c'); math(g, b, x, ty + th * .74, z * .56, '#23201c', { wide: cw - 8 }); }); g.globalAlpha = 1; }
  }
  readout(v) { const q = this.q; if (q.kind !== 'round') { let d = 0; while (d < 3 && abs(q.step * 10 ** d - round(q.step * 10 ** d)) > 1e-9) d++; return (q.read ? q.read + '=' : '') + v.toFixed(q.off ? max(d, 2) : d); } const n = round(v * 60); for (const d of [1, 2, 3, 4, 5, 6, 12]) if ((n * d) % 60 === 0) return '\\theta=' + piTex(n * d / 60, d); return '\\theta=' + v.toFixed(2) + '\\pi'; }
  // 조각의 윗면. 넓이를 재는 문제는 높이가 정확하고, 자리만 묻는 문제는 생김새만 맞춘다
  shape() {
    const { q } = this, f = q.top ?? (v => at(q.f, v)); let a = Infinity, b = -Infinity; for (let i = 0; i <= 60; i++) { const y = f(lerp(q.lo, q.hi, i / 60)); a = min(a, y); b = max(b, y); } if (!q.loose) a = 0; else { a -= (b - a) * .28 || 1; } return { f, y: v => (v - a) / (b - a || 1) };
  }
  slab(g) {
    const { q, H } = this, L = q.table || q.note || q.sub ? { ...this.L, tall: max(24, min(this.L.tall, this.L.floor - this.L.tick - this.L.z * 3.1 - 58 * this.L.ks - 88)) } : this.L, show = this.phase === 'show', cutV = show ? this.res.v : null, gap = show ? back(this.t / .3) * 15 : 0, fl = L.floor, D = L.wide ? 20 : 15, [c0, c1, c2] = this.skin; let topAt;
    const wob = show ? sin(this.t * 34) * Math.exp(-this.t * 8) * 5 : this.phase === 'in' ? 0 : sin(this.clock * 30) * Math.exp(-this.aim * 9) * 4;
    const piece = (a, b, dx, tilt) => {
      if (b - a < 1e-6) return; const f = topAt, n = 60, P = []; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n; P.push([this.X(v), fl - f(v)]); }
      g.save(); g.translate(dx, 0); g.translate(P[0][0], fl); g.rotate(tilt); g.transform(1, 0, wob * .006, 1, 0, 0); g.translate(-P[0][0], -fl);
      g.fillStyle = 'rgba(80,40,10,.25)'; g.beginPath(); g.ellipse((P[0][0] + P[n][0]) / 2 + D / 2, fl + 4, (P[n][0] - P[0][0]) / 2 + D, 9, 0, 0, TAU); g.fill();
      const poly = (pts, c) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = c; g.fill(); };
      if (q.kind === 'stick') { const y0 = P[0][1], hh = fl - y0, gr = g.createLinearGradient(0, y0, 0, fl); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(.55, '#f7ecd6'); gr.addColorStop(1, '#d9c39b'); g.fillStyle = gr; g.beginPath(); g.moveTo(P[0][0], y0); g.lineTo(P[n][0], y0); g.ellipse(P[n][0], fl - hh / 2, hh * .24, hh / 2, 0, -PI / 2, PI / 2); g.lineTo(P[0][0], fl); g.ellipse(P[0][0], fl - hh / 2, hh * .24, hh / 2, 0, PI / 2, PI * 1.5); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(P[n][0], fl - hh / 2, hh * .24, hh / 2, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(190,160,110,.5)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, P[0][0] + 6, y0 + hh * .14, max(0, P[n][0] - P[0][0] - 20), hh * .1, 4); g.fill(); g.restore(); return; }
      const back_ = P.map(p => [p[0] + D, p[1] - D * .55]); for (let i = 0; i < n; i++) { const dy = P[i + 1][1] - P[i][1]; poly([P[i], P[i + 1], [back_[i + 1][0] + .7, back_[i + 1][1]], back_[i]], dy > 0 ? mix(c1, c0, min(1, dy / 9)) : mix(c1, '#ffffff', .12)); }
      poly([P[n], [P[n][0], fl], [P[n][0] + D, fl - D * .55], back_[n]], show && b < q.hi - 1e-9 ? mix(c0, '#ffffff', .28) : c2);
      const gr = g.createLinearGradient(0, fl - L.tall, 0, fl); gr.addColorStop(0, mix(c0, '#ffffff', .1)); gr.addColorStop(1, c0); poly([...P, [P[n][0], fl], [P[0][0], fl]], gr);
      g.save(); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineTo(P[n][0], fl); g.lineTo(P[0][0], fl); g.clip(); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 26; i++) { const x = L.x + ((i * 73.7 + this.seedArt * 400) % L.w), y = fl - ((i * 41.3) % L.tall); g.beginPath(); g.ellipse(x, y, 4 + i % 4, 2.6, i, 0, TAU); g.fill(); } g.restore();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.restore();
    };
    if (q.kind === 'curve') { const m = this.form ??= this.shape(); topAt = v => max(2, m.y(m.f(v)) * L.tall); }
    else if (q.kind === 'bell') topAt = v => 5 + Math.exp(-(((v - q.m) / q.s) ** 2) / 2) * L.tall * .96; else topAt = () => L.tall * .3;
    if (show) { const mine = q.right ? 1 : -1, lift = this.res.perfect ? 1 : .4; piece(q.lo, cutV, -gap * (mine < 0 ? 1 : .3), mine < 0 ? -.03 * lift * back(this.t / .3) : 0); piece(cutV, q.hi, gap * (mine > 0 ? 1 : .3), 0); } else piece(q.lo, q.hi, 0, 0);
    // 자
    const ry = fl + 16; g.fillStyle = '#fff3d6'; rr(g, L.x - 16, ry, L.w + 32, 38, 5); g.fill(); g.fillStyle = 'rgba(120,70,20,.22)'; g.fillRect(L.x - 16, ry + 36, L.w + 32, 3);
    const span = q.hi - q.lo, big = [1, 2, 5, 10, 20].find(b => span / b <= (L.wide ? 14 : 10)), small = big / (big === 5 || big === 10 ? 5 : 2); g.strokeStyle = '#7a4a1c'; for (let v = Math.ceil(q.lo / small - 1e-9) * small; v <= q.hi + 1e-9; v += small) { const M = abs(v / big - round(v / big)) < 1e-9, x = this.X(v); g.lineWidth = M ? 2.4 : 1.2; g.beginPath(); g.moveTo(x, ry); g.lineTo(x, ry + (M ? 12 : 7)); g.stroke(); if (M) math(g, String(round(v)), x, ry + 24, 17 * min(1.25, L.f), '#4a2a0e'); }
    if (q.kind === 'stick') { if (q.A !== undefined) for (const [n, v] of [['A', q.A], ['B', q.B]]) { const x = this.X(v); math(g, `${n}(${v})`, x + (n === 'A' ? 8 : -8), fl - L.tall * .3 - 20, 23 * L.f, '#fffaf0'); } }
    else if (q.kind === 'bell' && q.label) math(g, q.label, this.X(q.m) + D / 2, fl - L.tall * .4, 22 * L.f, '#fffaf0');
    else if (q.label && q.kind === 'curve') { let u = .3; if (topAt(lerp(q.lo, q.hi, .3)) > topAt(lerp(q.lo, q.hi, .7))) u = .7; math(g, q.label, L.x + L.w * u, min(fl - topAt(lerp(q.lo, q.hi, u - .16)), fl - topAt(lerp(q.lo, q.hi, u + .16)), fl - topAt(lerp(q.lo, q.hi, u))) - 26, 22 * L.f, '#fffaf0', { wide: L.w * .56 }); }
    this.tallNow = L.tall; if (show) this.verdict(g, topAt); this.knife(g, topAt, ry, L);
  }
  verdict(g, topAt) {
    const { q, L, res, t } = this, fl = L.floor, a = out((t - .12) / .3); if (a <= 0) return;
    if (!res.perfect) { const x = this.X(q.ans); g.globalAlpha = a; g.strokeStyle = '#ffe04a'; g.lineWidth = 4; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(x, fl - topAt(q.ans) - 16); g.lineTo(x, fl + 28); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    if (q.lines) { let m = this.form; if (q.kind === 'stick') { const top = max(...q.lines.flatMap(l => [abs(l[1]), abs(l[3])]), 1); m = { y: v => v / top * .8 }; } g.save(); g.globalAlpha = a; g.strokeStyle = '#fffaf0'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const [x1, y1, x2, y2] of q.lines) { g.beginPath(); g.moveTo(this.X(x1), fl - m.y(y1) * this.tallNow); g.lineTo(this.X(x2), fl - m.y(y2) * this.tallNow); g.stroke(); } g.restore(); }
    const s = q.kind === 'stick' || q.loose || q.plain ? null : `${res.got.toFixed(q.digits ?? 1)} / ${q.want.toFixed(q.digits ?? 1)}`; this.scale(g, s, L.cx, fl + 92, a);
  }
  // 저울: 자른 조각의 실제 값 / 주문한 값. 틀렸으면 풀이 한 줄
  scale(g, s, x, y, a) { const { res, q, W } = this, z = this.L.z; g.save(); g.globalAlpha = a; g.translate(x, y + (1 - a) * 18); if (s) { g.font = `700 ${z * .86}px ${HAN}`; const w = max(150, g.measureText(s).width + 44); g.fillStyle = '#e9edec'; rr(g, -w / 2, -z * .8, w, z * 1.6, 9); g.fill(); g.fillStyle = '#17302f'; rr(g, -w / 2 + 8, -z * .8 + 7, w - 16, z * 1.6 - 14, 5); g.fill(); word(g, s, 0, 1, z * .8, res.perfect ? '#9dffb0' : res.near ? '#ffe88a' : '#ff9a86'); } if (!res.perfect) { const yy = s ? z * 1.72 : 0, b = min(W - 32, 430); g.fillStyle = '#fffaf0'; rr(g, -b / 2, yy - z * .7, b, z * 1.75, 7); g.fill(); math(g, q.work, 0, yy + z * .18, z * .84, '#23201c', { wide: b - 24 }); } g.restore(); }
  knife(g, topAt, ry, L) {
    const { q, phase, t } = this, v = phase === 'show' ? this.res.v : this.value(), x = this.X(v), fl = L.floor; let gapY = 20; const top = fl - L.tall - 22;
    let y = lerp(top, fl - topAt(v) - gapY, .35), a = 1; if (phase === 'in') a = 0; if (phase === 'drop') y = t < .035 ? y - 14 * ease(t / .035) : lerp(y - 14, fl, ((t - .035) / .05) ** 2); if (phase === 'show') { const u = clamp((t - .16) / .3); y = lerp(fl, top - 6, ease(u)); a = 1 - clamp((t - .4) / .2); } if (a <= 0) return; g.globalAlpha = a;
    if (phase === 'aim') { g.strokeStyle = '#e1301e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, ry + 14); g.stroke(); g.fillStyle = '#e1301e'; g.beginPath(); g.moveTo(x, ry - 1); g.lineTo(x - 7, ry - 12); g.lineTo(x + 7, ry - 12); g.fill(); }
    // 칼은 정면에서 본 얇은 날, 뒤로 넓은 면
    const ks = L.ks, bw = 54, bh = 58; g.save(); g.translate(x, y); g.scale(ks, ks); g.fillStyle = 'rgba(0,30,30,.2)'; g.beginPath(); g.moveTo(5, 5); g.lineTo(bw + 5, -13); g.lineTo(bw + 5, -bh - 11); g.lineTo(5, -bh + 5); g.fill(); const gr = g.createLinearGradient(0, 0, bw, -bh); gr.addColorStop(0, '#f7fbfb'); gr.addColorStop(.45, '#c4d0d2'); gr.addColorStop(1, '#8c9ea2'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(bw, -18); g.lineTo(bw, -bh - 16); g.lineTo(0, -bh); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(bw, -18); g.lineTo(bw, -24); g.lineTo(0, -7); g.fill(); g.fillStyle = '#5a2f1a'; g.save(); g.translate(bw, -bh * .72 - 9); g.rotate(-.33); rr(g, -2, -9, 46, 19, 8); g.fill(); g.fillStyle = '#d9b27a'; for (const i of [12, 27]) { g.beginPath(); g.arc(i, 0, 2.6, 0, TAU); g.fill(); } g.restore(); g.restore();
    if (phase === 'aim' || phase === 'drop') this.bubble(g, x, y - bh * ks - 26, v); g.globalAlpha = 1;
  }
  bubble(g, x, y, v) { const z = 21, s = this.readout(v), w = this.q.kind === 'round' ? 104 : 96, h = this.q.kind === 'round' ? 46 : 36; x = clamp(x, w / 2 + 8, this.W - w / 2 - 8); g.fillStyle = '#e1301e'; rr(g, x - w / 2, y - h / 2, w, h, 9); g.fill(); math(g, s, x, y, z, '#fff', { wide: w - 12 }); }
  round(g) {
    const { L, q, phase, t } = this, { cx, cy, R } = L, show = phase === 'show', v = show ? this.res.v : this.value(), A = -v * PI, gap = show ? back(t / .32) * 20 : 0;
    // 각도 접시
    g.fillStyle = 'rgba(90,45,10,.25)'; g.beginPath(); g.ellipse(cx + 4, cy + 10, R + 34, R + 34, 0, 0, TAU); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(cx, cy, R + 34, 0, TAU); g.fill(); g.strokeStyle = '#2d6f76'; for (let i = 0; i < 24; i++) { const a = -i * PI / 12, M = i % 6 === 0; g.lineWidth = M ? 3 : i % 2 ? 1 : 1.8; g.beginPath(); g.moveTo(cx + cos(a) * (R + 5), cy + sin(a) * (R + 5)); g.lineTo(cx + cos(a) * (R + (M ? 15 : 11)), cy + sin(a) * (R + (M ? 15 : 11))); g.stroke(); }
    [['0', 0], ['\\frac{\\pi}{2}', .5], ['\\pi', 1], ['\\frac{3\\pi}{2}', 1.5]].forEach(([s, a]) => math(g, s, cx + cos(a * PI) * (R + 25), cy - sin(a * PI) * (R + (a % 1 ? 26 : 25)), a % 1 ? 14 : 18, '#1d4d53'));
    const sector = (a, b, d) => { if (a - b < 1e-6) return; const m = (a + b) / 2, dx = cos(m) * d, dy = sin(m) * d; g.save(); g.translate(cx + dx, cy + dy); const pth = () => { g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 50; i++) { const u = a + (b - a) * i / 50, r = R * (1 + .014 * sin(u * 9 + 1)); g.lineTo(cos(u) * r, sin(u) * r); } g.closePath(); }; g.save(); g.translate(2, 8); pth(); g.fillStyle = '#8f5418'; g.fill(); g.restore(); pth(); const gr = g.createRadialGradient(0, 0, R * .2, 0, 0, R); gr.addColorStop(0, '#f8cf6c'); gr.addColorStop(.82, '#efb246'); gr.addColorStop(1, '#c77a22'); g.fillStyle = gr; g.fill(); g.clip(); for (let i = 0; i < 34; i++) { const u = i * 2.39996 + this.seedArt * 6, r = R * (.12 + .8 * Math.sqrt((i + .5) / 34)), x = cos(u) * r, y = sin(u) * r; g.save(); g.translate(x, y); g.rotate(u * 1.7); if (i % 5 === 0) { g.fillStyle = '#e8604a'; g.beginPath(); g.ellipse(0, 0, R * .07, R * .04, 0, 0, TAU); g.fill(); g.fillStyle = '#ffc3b0'; g.fillRect(-R * .04, -2, R * .08, 2); } else { g.fillStyle = i % 2 ? '#5f8f3a' : '#86b04e'; rr(g, -R * .12, -R * .022, R * .24, R * .044, 3); g.fill(); } g.restore(); } g.restore(); };
    if (show) { sector(A, -TAU, gap * .15); sector(0, A, gap); } else sector(0, -TAU, 0);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R, cy); g.stroke(); g.setLineDash([]); if (q.label) { g.fillStyle = 'rgba(255,250,240,.93)'; rr(g, cx + R * .3, cy + 7, 66, 28, 7); g.fill(); math(g, q.label, cx + R * .3 + 33, cy + 21, 19, '#23201c'); }
    if (show && !this.res.perfect) { const a = -q.ans * PI; g.strokeStyle = '#d8281a'; g.lineWidth = 5; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + cos(a) * (R + 14), cy + sin(a) * (R + 14)); g.stroke(); g.setLineDash([]); }
    if (phase === 'aim' || phase === 'drop' || (show && t < .3)) { g.save(); g.translate(cx, cy); g.rotate(A); const lift = phase === 'drop' ? 10 * (1 - t / .085) : phase === 'aim' ? 10 : 0; g.globalAlpha = show ? 1 - t / .3 : 1; g.fillStyle = 'rgba(80,40,0,.25)'; g.fillRect(0, lift, R + 16, 5); const gr = g.createLinearGradient(0, -13 - lift, 0, 2 - lift); gr.addColorStop(0, '#93a5a8'); gr.addColorStop(1, '#fbffff'); g.fillStyle = gr; g.beginPath(); g.moveTo(-6, 1 - lift); g.lineTo(R + 30, 1 - lift); g.lineTo(R + 30, -17 - lift); g.lineTo(6, -13 - lift); g.fill(); g.fillStyle = '#5a2f1a'; rr(g, R + 28, -19 - lift, 52, 19, 8); g.fill(); g.restore(); }
    if (phase === 'aim' || phase === 'drop') { g.strokeStyle = '#e1301e'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R * .22, 0, A, true); g.stroke(); this.bubble(g, cx, cy + R + 74, v); }
    if (show) { const u = q.unit === '°' ? '°' : 'π', f = x => String(round(x * 100) / 100); this.scale(g, `${f(this.res.got)}${u} / ${f(q.want)}${u}`, cx, cy + R + 82, out((t - .12) / .3)); }
  }
}
