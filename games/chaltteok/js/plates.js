// 접시 그림. 처음 한 번 그려 두고 판마다 꺼내 쓴다. 좌표는 규칙과 같은 단위(접시 반지름 100).
import { TAU, rng } from './sim.js';

export function edgePath(c, A, s = 1, inset = 0, rot = 0) {
  c.beginPath();
  for (let i = 0; i <= 144; i++) { const a = i / 144 * TAU, r = A.rad(a) * s - inset; c.lineTo(Math.cos(a + rot) * r, Math.sin(a + rot) * r); }
  c.closePath();
}
const ring = (c, r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); };
const petal = (c, x0, x1, w) => { c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo((x0 + x1) / 2, -w, x1, 0); c.quadraticCurveTo((x0 + x1) / 2, w, x0, 0); };
const spin = (c, n, f, off = 0) => { for (let i = 0; i < n; i++) { c.save(); c.rotate((i + off) / n * TAU); f(i); c.restore(); } };

export const LOOK = {
  soban: { side: '#240806', rim: '#a4442e', lip: 'rgba(255,190,150,.55)', ink: '#ffe9cf' },
  flower: { side: '#a9b2bd', rim: '#ffffff', lip: 'rgba(255,255,255,.95)', ink: '#22418f' },
  board: { side: '#7d4c22', rim: '#f0cd96', lip: 'rgba(255,240,205,.8)', ink: '#5d3413' },
  mill: { side: '#55534f', rim: '#c9c6be', lip: 'rgba(255,255,255,.55)', ink: '#2f2d2a' },
  oval: { side: '#6e4713', rim: '#ffe29a', lip: 'rgba(255,246,205,.9)', ink: '#4f3006' },
};

const PAINT = {
  soban(c) {                                    // 옻칠 소반에 자개
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 104);
    g.addColorStop(0, '#7a2a1c'); g.addColorStop(.62, '#5c1a12'); g.addColorStop(.86, '#48110c'); g.addColorStop(1, '#6c2418');
    c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
    c.lineWidth = 1.1; c.strokeStyle = 'rgba(255,196,150,.34)'; ring(c, 92.5); c.stroke();
    c.strokeStyle = 'rgba(20,2,0,.5)'; ring(c, 91.4); c.stroke();
    const nacre = (h, l) => `hsl(${h} 46% ${l}%)`;
    spin(c, 24, i => {                          // 자개 띠
      c.fillStyle = nacre([172, 205, 318, 48][i % 4], 80); petal(c, 74, 87, 3.6); c.fill();
      c.fillStyle = nacre([205, 318, 172, 172][i % 4], 88); petal(c, 76.5, 83, 1.5); c.fill();
    });
    spin(c, 24, i => { c.fillStyle = nacre(i % 2 ? 190 : 330, 82); c.beginPath(); c.arc(80.5, 0, 1.15, 0, TAU); c.fill(); }, .5);
    c.strokeStyle = 'rgba(226,240,235,.5)'; c.lineWidth = .7; ring(c, 71); c.stroke(); ring(c, 89.6); c.stroke();
    c.globalAlpha = .5;                         // 가운데 꽃은 떡을 가리지 않게 옅게
    spin(c, 8, i => { c.fillStyle = nacre(i % 2 ? 186 : 322, 74); petal(c, 7, 30, 7.5); c.fill(); });
    spin(c, 8, () => { c.fillStyle = nacre(60, 78); petal(c, 20, 38, 2.6); c.fill(); }, .5);
    c.globalAlpha = .75; c.fillStyle = nacre(44, 78); ring(c, 5); c.fill(); c.globalAlpha = 1;
  },
  flower(c, A) {                                // 청화백자 꽃잎 접시
    const g = c.createRadialGradient(0, 0, 20, 0, 0, 108);
    g.addColorStop(0, '#fbfaf4'); g.addColorStop(.7, '#f1f1ec'); g.addColorStop(.9, '#dfe3e6'); g.addColorStop(1, '#f7f8f8');
    c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
    const blue = a => `rgba(36,70,158,${a})`;
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = blue(.9); c.lineWidth = 1.7; edgePath(c, A, 1, 6); c.stroke();
    c.lineWidth = .7; edgePath(c, A, 1, 9.4); c.stroke();
    spin(c, 6, () => {                          // 꽃잎마다 당초
      c.strokeStyle = blue(.82); c.lineWidth = 1.2;
      for (const s of [1, -1]) { c.beginPath(); c.moveTo(58, 0); c.bezierCurveTo(66, 15 * s, 86, 22 * s, 87, 9 * s); c.bezierCurveTo(87, 2 * s, 77, 3 * s, 78.5, 9 * s); c.stroke();
        c.fillStyle = blue(.55); c.beginPath(); c.ellipse(70, 19 * s, 5.5, 2.2, .9 * s, 0, TAU); c.fill(); }
      c.fillStyle = blue(.88); petal(c, 60, 74, 3.4); c.fill();
      c.fillStyle = blue(.7); c.beginPath(); c.arc(78.5, 0, 1.5, 0, TAU); c.fill();
    });
    spin(c, 6, () => { c.strokeStyle = blue(.28); c.lineWidth = .9; c.beginPath(); c.moveTo(56, 0); c.lineTo(77, 0); c.stroke(); }, .5);
    c.strokeStyle = blue(.8); c.lineWidth = 1.2; ring(c, 52); c.stroke(); c.lineWidth = .6; ring(c, 49.5); c.stroke();
    spin(c, 16, () => { c.fillStyle = blue(.2); petal(c, 9, 32, 4.2); c.fill(); c.strokeStyle = blue(.42); c.lineWidth = .7; c.stroke(); });
    c.fillStyle = blue(.5); ring(c, 5.4); c.fill();
  },
  board(c) {                                    // 떡 치는 나무판
    const R = rng(4); c.fillStyle = '#dcae70'; c.fillRect(-140, -140, 280, 280);
    for (let y = -100; y < 100; y += 1.7) { c.strokeStyle = `rgba(${R() < .5 ? '142,88,38' : '255,226,176'},${.1 + R() * .25})`; c.lineWidth = .4 + R() * 1.2; c.beginPath();
      const k = 14 * Math.exp(-(((y + 28) / 20) ** 2)), m = 11 * Math.exp(-(((y - 44) / 15) ** 2));
      for (let x = -100; x <= 100; x += 8) c.lineTo(x, y + (y < -28 ? -k : k) * Math.exp(-(((x - 38) / 24) ** 2)) + (y < 44 ? -m : m) * Math.exp(-(((x + 48) / 18) ** 2)) + Math.sin(x * .03 + y * .05) * 1.4); c.stroke(); }
    for (const [x, y, w, h] of [[38, -28, 8, 4.6], [-48, 44, 6, 3.6]]) { c.fillStyle = 'rgba(112,62,24,.6)'; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(84,42,14,.65)'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, y, w * .55, h * .5, 0, 0, TAU); c.stroke(); }
    c.fillStyle = 'rgba(120,70,28,.16)'; c.fillRect(-140, -140, 65, 280); c.fillRect(75, -140, 65, 280);   // 양 끝 덧댄 나무
    for (const s of [-1, 1]) { c.strokeStyle = 'rgba(88,46,16,.75)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(75 * s, -120); c.lineTo(75 * s, 120); c.stroke(); c.strokeStyle = 'rgba(255,234,196,.6)'; c.lineWidth = .7; c.beginPath(); c.moveTo(75 * s + 1, -120); c.lineTo(75 * s + 1, 120); c.stroke();
      for (const y of [-50, 0, 50]) { c.fillStyle = '#8a5426'; c.beginPath(); c.arc(81.5 * s, y, 2.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,232,190,.5)'; c.beginPath(); c.arc(81.5 * s - .6, y - .7, .8, 0, TAU); c.fill(); } }
    for (let i = 0; i < 900; i++) { const a = R() * TAU, r = 68 * Math.sqrt(-Math.log(1 - R() * .95)) * .55; c.fillStyle = `rgba(255,252,242,${.2 + R() * .5})`; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * .8, .3 + R() * .9, 0, TAU); c.fill(); }
  },
  mill(c, A) {                                  // 맷돌
    const R = rng(9), g = c.createRadialGradient(0, 0, 18, 0, 0, 104); g.addColorStop(0, '#aeaba3'); g.addColorStop(.85, '#a19e96'); g.addColorStop(1, '#8a8780');
    c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
    for (let i = 0; i < 5200; i++) { const a = R() * TAU, r = 104 * Math.sqrt(R()), k = R(); c.fillStyle = k < .4 ? `rgba(52,50,47,${.18 + R() * .4})` : k < .8 ? `rgba(238,235,226,${.2 + R() * .45})` : `rgba(150,112,92,${.2 + R() * .3})`; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, .25 + R() * .75, 0, TAU); c.fill(); }
    c.lineCap = 'round';
    spin(c, 8, () => { for (let k = 0; k < 4; k++) { const y = k * 11.5, x0 = 30 + k * 7, x1 = Math.sqrt(90 ** 2 - y * y);   // 갈아 내는 홈
      c.strokeStyle = 'rgba(48,46,43,.5)'; c.lineWidth = 2.1; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x0, y + 1.7); c.lineTo(x1, y + 1.7); c.stroke(); } });
    c.strokeStyle = 'rgba(48,46,43,.45)'; c.lineWidth = 1.6; ring(c, 95); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = .7; ring(c, 96.3); c.stroke();
    const h = c.createRadialGradient(0, 0, 4, 0, 0, A.hole + 4); h.addColorStop(0, '#0e0c0b'); h.addColorStop(.7, '#1f1c1a'); h.addColorStop(.86, '#45413c'); h.addColorStop(.93, '#d5d2c9'); h.addColorStop(1, '#a5a29a');
    c.fillStyle = h; ring(c, A.hole + 4); c.fill();
  },
  oval(c, A) {                                  // 놋그릇
    const g = c.createLinearGradient(-90, -90, 90, 90);
    ['#c98f35', '#f3cf7b', '#d29c41', '#b57b28', '#e9bf64', '#c08530', '#a26a1f'].forEach((k, i, a) => g.addColorStop(i / (a.length - 1), k));
    c.fillStyle = g; c.fillRect(-140, -140, 280, 280);
    for (let s = .06; s < 1; s += .018) { edgePath(c, A, s); c.strokeStyle = `rgba(${(s * 1e3 | 0) % 2 ? '255,238,180' : '110,66,12'},.17)`; c.lineWidth = .8; c.stroke(); }
    edgePath(c, A, 1, 9); c.strokeStyle = 'rgba(94,54,8,.6)'; c.lineWidth = 1.6; c.stroke(); edgePath(c, A, 1, 7.4); c.strokeStyle = 'rgba(255,248,210,.75)'; c.lineWidth = .9; c.stroke();
    const f = Math.sqrt(122 ** 2 - 90 ** 2);    // 가장자리 점 하나에서 두 초점으로 가는 길
    c.setLineDash([3, 3.4]); c.strokeStyle = 'rgba(92,52,6,.34)'; c.lineWidth = .9;
    for (const s of [1, -1]) { const y = 78 * s; c.beginPath(); c.moveTo(-f, 0); c.lineTo(0, y); c.lineTo(f, 0); c.stroke(); }
    c.setLineDash([]);
  },
};

const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
export const HALF = 150;                        // 그려 두는 그림의 반쪽 크기(단위)

export function paintPlate(key, A, px) {
  const cv = canvas(HALF * 2 * px), c = cv.getContext('2d');
  c.scale(px, px); c.translate(HALF, HALF); PAINT[key](c, A); return cv;
}
// 남은 크기 s에 맞춰 윗면을 오려 낸다
export function cutPlate(key, A, tex, px, s) {
  const cv = canvas(tex.width), c = cv.getContext('2d');
  c.scale(px, px); c.translate(HALF, HALF); c.save(); edgePath(c, A, s); c.clip(); c.drawImage(tex, -HALF, -HALF, HALF * 2, HALF * 2);
  c.lineJoin = 'round';
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 7; edgePath(c, A, s, 1); c.stroke();
  c.strokeStyle = LOOK[key].rim; c.lineWidth = 5; edgePath(c, A, s); c.stroke();
  c.strokeStyle = LOOK[key].lip; c.lineWidth = 1.1; edgePath(c, A, s, 3); c.stroke();
  c.restore();
  if (A.hole) { c.globalCompositeOperation = 'source-over'; }
  return cv;
}
// 옆면과 상 위에 지는 그림자 (빛 반대쪽 lx, ly)
export function underPlate(key, A, px, s, lx, ly) {
  const cv = canvas(tex2(px)), c = cv.getContext('2d'); c.scale(px, px); c.translate(HALF, HALF);
  c.save(); c.shadowColor = 'rgba(20,8,10,.5)'; c.shadowBlur = 16 * px; c.shadowOffsetX = lx * 15 * px; c.shadowOffsetY = ly * 15 * px; c.fillStyle = LOOK[key].side; edgePath(c, A, s, 3); c.fill(); c.restore();
  for (let k = 6; k > 0; k -= .5) { c.save(); c.translate(lx * k, ly * k); c.fillStyle = LOOK[key].side; edgePath(c, A, s, .4); c.fill(); c.restore(); }
  return cv;
}
const tex2 = px => HALF * 2 * px;
