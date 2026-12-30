// 떡·고명 그림. 떡 하나는 반지름 r인 말랑한 덩어리이고, 가장자리 28점이 눌렸다 돌아온다.
import { TAU } from './sim.js';
export const N = 28;
export const SKIN = [
  { body: '#ffb0c0', light: '#ffe3e8', shade: '#f07f9c', line: '#a12c50', deep: '#c62f5c', field: '#e2476d', field2: '#ea6685' },
  { body: '#a9c878', light: '#dcebb4', shade: '#7fa651', line: '#41602a', deep: '#2f7440', field: '#2c7a55', field2: '#418b67' },
];
export const makeBlob = () => ({ d: new Float32Array(N), v: new Float32Array(N), look: 0, hurt: 0, joy: 0, blink: 1 + Math.random() * 3, gone: 0 });

export function poke(b, ang, amt) {             // ang 쪽을 amt만큼 누르고 옆을 부풀린다
  for (let i = 0; i < N; i++) { const a = i / N * TAU - ang, c = Math.cos(a); b.v[i] += amt * (c > 0 ? -(c ** 3) * 9 : 0) + amt * Math.sin(a) ** 2 * 3.2; }
}
export function wobble(b, dt) {
  const n = Math.max(1, Math.ceil(dt / .009)), h = dt / n, { d, v } = b;
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < N; i++) { const L = d[(i + N - 1) % N], R = d[(i + 1) % N]; v[i] += (-420 * d[i] + 520 * (L + R - 2 * d[i]) - 11 * v[i]) * h; }
    for (let i = 0; i < N; i++) d[i] = Math.max(-.42, Math.min(.42, d[i] + v[i] * h));
  }
}
function outline(c, b, r, sx, sy, dir) {        // dir 방향으로 sx배, 그 옆으로 sy배
  const cs = Math.cos(dir), sn = Math.sin(dir), X = [], Y = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU, q = r * (1 + (b ? b.d[i] : 0)), x = Math.cos(a) * q, y = Math.sin(a) * q, u = (x * cs + y * sn) * sx, w = (-x * sn + y * cs) * sy; X.push(u * cs - w * sn); Y.push(u * sn + w * cs); }
  c.beginPath(); c.moveTo((X[N - 1] + X[0]) / 2, (Y[N - 1] + Y[0]) / 2);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; c.quadraticCurveTo(X[i], Y[i], (X[i] + X[j]) / 2, (Y[i] + Y[j]) / 2); }
  c.closePath();
}
const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

// o: {r, side, up(머리 쪽 각도), look, mood, sx, sy, dir, light(빛 오는 쪽 각도), hot, bean, soft, t}
export function drawTteok(c, b, o) {
  const s = SKIN[o.side], r = o.r, lx = Math.cos(o.light), ly = Math.sin(o.light);
  outline(c, b, r, o.sx || 1, o.sy || 1, o.dir || 0);
  const g = c.createRadialGradient(lx * r * .42, ly * r * .42, r * .1, lx * r * .12, ly * r * .12, r * 1.12);
  if (o.hot) { g.addColorStop(0, '#ffd2a8'); g.addColorStop(.5, '#ff7a45'); g.addColorStop(1, '#d92b16'); }
  else { g.addColorStop(0, s.light); g.addColorStop(.62, s.body); g.addColorStop(.97, s.shade); g.addColorStop(1, s.shade); }
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  if (o.side && !o.hot) for (let i = 0; i < 26; i++) { const a = i * 2.39996 + 4, q = r * .94 * Math.sqrt((i + .5) / 26); c.strokeStyle = `rgba(48,88,34,${.22 + (i % 4) * .09})`; c.lineWidth = r * .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(a) * q + Math.cos(i * 1.7) * r * .1, Math.sin(a) * q + Math.sin(i * 1.7) * r * .1); c.stroke(); }   // 쑥 결
  c.fillStyle = 'rgba(255,255,255,.7)';         // 떡가루
  for (let i = 0; i < 16; i++) { const a = i * 2.39996 + o.side, q = r * .93 * Math.sqrt((i + .5) / 16); if (q > r * .5) dot(c, Math.cos(a) * q, Math.sin(a) * q, r * (.018 + (i % 3) * .011)); }
  if (o.bean) { c.fillStyle = 'rgba(110,22,30,.62)'; for (let i = 0; i < 9; i++) { const a = i * 2.39996 + 1, q = r * .86 * Math.sqrt((i + 1.6) / 10); c.beginPath(); c.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * .115, r * .08, a, 0, TAU); c.fill(); } }
  c.restore();
  outline(c, b, r, o.sx || 1, o.sy || 1, o.dir || 0);
  c.strokeStyle = o.hot ? '#8f1a0c' : s.line; c.lineWidth = r * .085; c.lineJoin = 'round'; c.stroke();
  c.save(); c.rotate(o.light); c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.ellipse(r * .62, 0, r * .16, r * .4, 0, 0, TAU); c.fill(); c.restore();

  // 얼굴: 보는 쪽으로 미끄러진다. up 방향이 이마.
  c.save(); c.rotate(o.up + Math.PI / 2);
  const la = o.look - (o.up + Math.PI / 2), fx = Math.cos(la) * r * .27, fy = Math.sin(la) * r * .25 + r * .06;
  // 머리 장식
  c.save(); c.translate(-Math.cos(la) * r * .1, -r * .8 - Math.sin(la) * r * .06);
  if (o.side === 0) {
    for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU + .3); c.fillStyle = '#d3246a'; c.beginPath(); c.ellipse(r * .2, 0, r * .19, r * .145, 0, 0, TAU); c.fill(); c.strokeStyle = '#8e1547'; c.lineWidth = r * .045; c.stroke(); c.restore(); }
    c.fillStyle = '#ffe28a'; dot(c, 0, 0, r * .1);
  } else {                                      // 이마에 얹은 쑥잎 한 장
    c.translate(r * .1, r * .08); c.rotate(-.5); c.fillStyle = '#3f8a3a'; c.strokeStyle = '#235321'; c.lineWidth = r * .045; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-r * .55, r * .04);
    for (const [x, y, u, v] of [[-.42, -.2, -.22, -.3], [-.16, -.12, -.12, -.4, ], [.1, -.44, .16, -.14], [.36, -.26, .62, 0]]) c.quadraticCurveTo(r * x, r * y, r * u, r * v);
    for (const [x, y, u, v] of [[.36, .26, .16, .14], [.1, .44, -.12, .4], [-.16, .12, -.22, .3], [-.42, .2, -.55, .04]]) c.quadraticCurveTo(r * x, r * y, r * u, r * v);
    c.closePath(); c.fill(); c.stroke(); c.lineWidth = r * .04; c.beginPath(); c.moveTo(-r * .72, r * .02); c.lineTo(r * .4, 0); c.moveTo(-r * .2, 0); c.lineTo(-r * .08, -r * .2); c.moveTo(-r * .2, 0); c.lineTo(-r * .08, r * .2); c.stroke();
  }
  c.restore();
  c.translate(fx, fy);
  const E = r * .3, ink = '#3a1a1c', m = o.mood; c.strokeStyle = c.fillStyle = ink; c.lineCap = 'round'; c.lineWidth = r * .095;
  c.fillStyle = o.hot ? 'rgba(160,10,0,.35)' : 'rgba(226,58,92,.38)'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * E * 1.62, r * .2, r * .13, r * .085, 0, 0, TAU); c.fill(); }
  c.fillStyle = ink;
  for (const k of [-1, 1]) {
    const x = k * E;
    if (m === 'push') { c.beginPath(); c.moveTo(x - k * r * -.1, -r * .12); c.lineTo(x - k * r * .09, 0); c.lineTo(x - k * r * -.1, r * .1); c.stroke(); }
    else if (m === 'hurt') { c.beginPath(); c.moveTo(x - r * .1, -r * .1); c.lineTo(x + r * .1, r * .1); c.moveTo(x + r * .1, -r * .1); c.lineTo(x - r * .1, r * .1); c.stroke(); }
    else if (m === 'joy' || o.wink) { c.beginPath(); c.arc(x, r * .05, r * .13, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
    else { const big = m === 'fall' || m === 'scare' ? 1.35 : 1; if (big > 1) { c.fillStyle = '#fff'; dot(c, x, 0, r * .185); c.strokeStyle = ink; c.lineWidth = r * .05; c.stroke(); c.lineWidth = r * .095; c.fillStyle = ink; dot(c, x + Math.cos(la) * r * .04, Math.sin(la) * r * .04, r * .095); }
      else { c.beginPath(); c.ellipse(x, 0, r * .105, r * .145, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; dot(c, x + r * .03, -r * .055, r * .042); c.fillStyle = ink; } }
  }
  c.lineWidth = r * .075; c.beginPath();
  if (m === 'fall' || m === 'dash') { c.ellipse(0, r * .29, r * (m === 'fall' ? .12 : .15), r * (m === 'fall' ? .16 : .11), 0, 0, TAU); c.fillStyle = '#7d1f2c'; c.fill(); c.stroke(); }
  else if (m === 'joy') { c.arc(0, r * .16, r * .2, .12 * Math.PI, .88 * Math.PI); c.closePath(); c.fillStyle = '#7d1f2c'; c.fill(); c.stroke(); }
  else if (m === 'push') { c.moveTo(-r * .13, r * .27); c.lineTo(-r * .045, r * .22); c.lineTo(r * .045, r * .28); c.lineTo(r * .13, r * .23); c.stroke(); }
  else if (m === 'hurt' || m === 'scare') { c.arc(0, r * .34, r * .1, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  else { c.arc(0, r * .15, r * .11, .18 * Math.PI, .82 * Math.PI); c.stroke(); }
  if (o.soft >= 3 && m !== 'joy') { c.fillStyle = '#d9f3ff'; c.strokeStyle = '#4b9cc4'; c.lineWidth = r * .04; const y = -r * .25 + ((o.t * .9) % 1) * r * .3; c.beginPath(); c.moveTo(r * .62, y - r * .15); c.quadraticCurveTo(r * .74, y + r * .02, r * .62, y + r * .08); c.quadraticCurveTo(r * .5, y + r * .02, r * .62, y - r * .15); c.fill(); c.stroke(); }
  c.restore();
}

export function drawBean(c, r, light) {         // 팥
  c.save(); c.rotate(.5); const g = c.createRadialGradient(-r * .2, -r * .35, r * .1, 0, 0, r * 1.2); g.addColorStop(0, '#d9596a'); g.addColorStop(.45, '#9c1f33'); g.addColorStop(1, '#560b1a');
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * .82, 0, 0, TAU); c.fill(); c.strokeStyle = '#40060f'; c.lineWidth = r * .13; c.stroke();
  c.strokeStyle = '#fff3e4'; c.lineCap = 'round'; c.lineWidth = r * .2; c.beginPath(); c.moveTo(-r * .3, r * .28); c.lineTo(r * .34, r * .28); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * .38, -r * .36, r * .24, r * .11, -.5, 0, TAU); c.fill(); c.restore();
}
export function drawChili(c, r) {               // 고추
  c.save(); c.rotate(-.35); c.lineJoin = c.lineCap = 'round';
  c.beginPath(); c.moveTo(-r * .85, -r * .45); c.bezierCurveTo(-r * .2, -r * .95, r * .55, -r * .5, r * 1.35, r * .55); c.bezierCurveTo(r * .5, r * .3, -r * .2, r * .55, -r * .85, r * .15); c.closePath();
  const g = c.createLinearGradient(0, -r * .7, 0, r * .6); g.addColorStop(0, '#ff6a3d'); g.addColorStop(.5, '#e52a1a'); g.addColorStop(1, '#9f0f0f'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6d0808'; c.lineWidth = r * .13; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = r * .12; c.beginPath(); c.moveTo(-r * .35, -r * .42); c.quadraticCurveTo(r * .2, -r * .5, r * .55, -r * .12); c.stroke();
  c.fillStyle = '#4c9a3b'; c.strokeStyle = '#235321'; c.lineWidth = r * .11; c.beginPath(); c.ellipse(-r * .92, -r * .16, r * .24, r * .4, .15, 0, TAU); c.fill(); c.stroke(); c.lineWidth = r * .2; c.strokeStyle = '#3f8a3a'; c.beginPath(); c.moveTo(-r * 1.1, -r * .2); c.quadraticCurveTo(-r * 1.4, -r * .25, -r * 1.5, -r * .6); c.stroke(); c.restore();
}
export function drawJujube(c, r, light) {       // 대추
  const lx = Math.cos(light), ly = Math.sin(light), g = c.createRadialGradient(lx * r * .4, ly * r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, '#d9603c'); g.addColorStop(.45, '#9a2a1b'); g.addColorStop(1, '#4e100c');
  c.fillStyle = g; dot(c, 0, 0, r); c.strokeStyle = '#3c0a08'; c.lineWidth = 1.1; c.stroke(); c.lineWidth = .8; c.strokeStyle = 'rgba(50,6,4,.55)'; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.3 + .4); c.beginPath(); c.arc(r * .3, 0, r * .42, -.8, .7); c.stroke(); c.restore(); }
  c.save(); c.rotate(light); c.fillStyle = 'rgba(255,240,225,.75)'; c.beginPath(); c.ellipse(r * .55, 0, r * .1, r * .26, 0, 0, TAU); c.fill(); c.restore();
}
