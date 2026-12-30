// 먼지, 물방울, 종이 조각. 화면 위에 덧그리고 손짓은 막지 않는다
let cv, c, L = [], on = 0, last = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const at = [innerWidth / 2, innerHeight / 2]; addEventListener('pointermove', e => { at[0] = e.clientX; at[1] = e.clientY; }, true); addEventListener('pointerdown', e => { at[0] = e.clientX; at[1] = e.clientY; }, true);
const r = (a, b) => a + Math.random() * (b - a), COL = ['#ef4b3a', '#ffd55c', '#7fd0b0', '#8cc3dc', '#f4a9c0', '#fffaf0'];
function go() { if (on) return; if (!cv) { cv = document.getElementById('fx'); c = cv.getContext('2d'); } const d = Math.min(2, devicePixelRatio); cv.width = innerWidth * d; cv.height = innerHeight * d; c.scale(d, d); on = 1; last = performance.now(); requestAnimationFrame(tick); }
function tick(t) {
  const h = Math.min(.04, (t - last) / 1000); last = t; c.clearRect(0, 0, innerWidth, innerHeight);
  L = L.filter(p => (p.t += h) < p.life); for (const p of L) { const q = p.t / p.life; p.vy += p.g * h; p.vx *= 1 - p.k * h; p.vy *= 1 - p.k * h; p.x += p.vx * h; p.y += p.vy * h; p.a += p.w * h; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = p.o * (1 - q ** 2.5);
    if (p.s === 'puff') { const z = p.r * (1 + q * 1.8), g = c.createRadialGradient(0, 0, 0, 0, 0, z); g.addColorStop(0, p.c); g.addColorStop(1, 'rgba(255,250,235,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, z, 0, 7); c.fill(); }
    else if (p.s === 'ring') { c.strokeStyle = p.c; c.lineWidth = 5 * (1 - q); c.beginPath(); c.arc(0, 0, p.r * (.4 + 1.5 * (1 - (1 - q) ** 3)), 0, 7); c.stroke(); }
    else if (p.s === 'star') { const z = p.r * (1 - q * .6); c.fillStyle = p.c; c.beginPath(); for (let i = 0; i < 8; i++) { const u = i % 2 ? z * .36 : z, e = i * Math.PI / 4; c.lineTo(Math.cos(e) * u, Math.sin(e) * u); } c.fill(); }
    else if (p.s === 'drop') { c.fillStyle = p.c; c.strokeStyle = '#2b6f8c'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, p.r * (1 - q * .5), 0, 7); c.fill(); c.stroke(); }
    else { c.scale(1, Math.cos(p.t * p.f)); c.fillStyle = p.c; c.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); }
    c.restore(); }
  if (L.length) requestAnimationFrame(tick); else { on = 0; c.clearRect(0, 0, innerWidth, innerHeight); }
}
const put = p => L.push({ t: 0, vx: 0, vy: 0, g: 0, k: 0, a: 0, w: 0, o: 1, f: 8, ...p });
const many = (n, f) => { for (let i = 0; i < n; i++) put(f(r(0, 6.283))); };
export function burst(kind, x = at[0], y = at[1]) {
  if (calm) return; go(); if (L.length > 260) L.splice(0, 120);
  if (kind === 'dust') { many(9, a => ({ s: 'puff', x, y: y + 8, vx: Math.cos(a) * r(30, 110), vy: Math.sin(a) * r(10, 45), k: 5, life: r(.35, .6), r: r(7, 14), c: 'rgba(255,246,222,.75)' })); }
  if (kind === 'tap') put({ s: 'ring', x, y, r: 20, life: .3, c: '#fff6cf', o: .85 });
  if (kind === 'spark') { many(14, a => ({ s: 'star', x, y, vx: Math.cos(a) * r(60, 230), vy: Math.sin(a) * r(60, 230), k: 3, g: 120, life: r(.4, .8), r: r(4, 10), w: r(-6, 6), c: COL[r(0, 3) | 0] })); put({ s: 'ring', x, y, r: 46, life: .4, c: '#ffe27a' }); }
  if (kind === 'splash') many(16, a => ({ s: 'drop', x: x + r(-14, 14), y, vx: r(-130, 130), vy: r(-280, -90), g: 720, life: r(.45, .75), r: r(3, 7), c: '#bdf0fa' }));
  if (kind === 'party') { for (const s of [-1, 1]) many(46, () => ({ s: 'bit', x: innerWidth / 2 + s * innerWidth * .34, y: innerHeight * .8, vx: -s * r(40, 420), vy: r(-1050, -480), g: 780, k: .9, life: r(1.6, 2.8), r: r(5, 10), w: r(-6, 6), f: r(5, 13), c: COL[r(0, 6) | 0] })); }
}
