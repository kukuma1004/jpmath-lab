// 캔버스로 그리는 그림들: 레인 나무, 벽화, 네온, 안내판, 핀, 공.
import * as THREE from './vendor/three.module.min.js';

export const COLOR = {
  cream: '#fbeed3', teal: '#1b8c86', deep: '#0f4f55', coral: '#f0603f', mustard: '#f7b52c', plum: '#35203f', maple: '#ecc68c',
};
const TAU = Math.PI * 2;

// 오래된 사파리에는 둥근 네모가 없다
const C2D = globalThis.CanvasRenderingContext2D?.prototype;
if (C2D && !C2D.roundRect) C2D.roundRect = function (x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };

export function rand(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const FONT = "'Bagel Fat One','Jua','Malgun Gothic',system-ui,sans-serif";

// ── 레인: 단풍나무 39쪽, 화살표와 점까지 한 장에. 세로 끝이 핀 쪽.
export function laneTexture(marks) {
  const r = rand(77);
  return canvasTexture(512, 2048, (g, W, H) => {
    const n = 39, w = W / n;
    for (let b = 0; b < n; b++) {
      let y = -r() * 500;
      while (y < H) {
        const len = 260 + r() * 620;
        const t = r();
        const head = y > H * 0.72 || y + len < H * 0.1;
        const h = 33 + t * 5, s = (head ? 58 : 64) + r() * 8, l = (head ? 75 : 71) + r() * 6.5;
        g.fillStyle = `hsl(${h} ${s}% ${l}%)`;
        g.fillRect(b * w, y, w + 1, len);
        g.fillStyle = 'rgba(110,62,20,.32)';
        g.fillRect(b * w, y, w, 1.1);
        y += len;
      }
      for (let k = 0; k < 9; k++) {
        const x = b * w + r() * w, y0 = r() * H, l = 90 + r() * 320;
        g.strokeStyle = r() < 0.72 ? `rgba(130,74,24,${0.05 + r() * 0.1})` : 'rgba(255,246,220,.26)';
        g.lineWidth = 0.5 + r() * 0.9;
        g.beginPath();
        g.moveTo(x, y0);
        g.bezierCurveTo(x + r() * 3 - 1.5, y0 + l * 0.3, x + r() * 3 - 1.5, y0 + l * 0.7, x, y0 + l);
        g.stroke();
      }
      g.fillStyle = 'rgba(110,62,20,.26)';
      g.fillRect(b * w, 0, 0.9, H);
    }
    if (!marks) return;
    // z(그림 좌표)를 세로 픽셀로: 앞 끝 0.58, 뒤 끝 -13.1
    const Y = z => H - (0.58 - z) / 13.68 * H, X = x => W / 2 + x / 1.1 * W;
    for (let i = -3; i <= 3; i++) {
      const x = X(i * 0.137), y = Y(-3.5 + Math.abs(i) * 0.24);
      g.fillStyle = i === 0 ? COLOR.coral : '#6b3a22';
      g.beginPath();
      g.moveTo(x, y - 40); g.lineTo(x + 13, y + 6); g.lineTo(x, y - 3); g.lineTo(x - 13, y + 6);
      g.fill();
    }
    g.fillStyle = '#6b3a22';
    for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) {
      g.beginPath(); g.ellipse(X(s * (0.13 + i * 0.075)), Y(-1.15), 4.6, 7, 0, 0, TAU); g.fill();
    }
  });
}

export function approachTexture() {
  const r = rand(5);
  return canvasTexture(512, 512, (g, W, H) => {
    for (let b = 0; b < 24; b++) {
      const w = W / 24;
      let y = -r() * 300;
      while (y < H) {
        const len = 120 + r() * 300;
        g.fillStyle = `hsl(${30 + r() * 5} ${50 + r() * 8}% ${62 + r() * 7}%)`;
        g.fillRect(b * w, y, w + 1, len);
        g.fillStyle = 'rgba(90,48,18,.3)';
        g.fillRect(b * w, y, w, 1);
        y += len;
      }
      g.fillStyle = 'rgba(90,48,18,.25)';
      g.fillRect(b * w, 0, 1, H);
    }
  });
}

// ── 핀 위 벽화. 가로 9, 세로 1.83 (폭 2048)
const MW = 2048, MH = 416;
function atom(g, x, y, s, a, b) { // 별 모양 장식
  g.save();
  g.translate(x, y);
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    const l = i % 2 ? s : s * 0.62;
    g.strokeStyle = a;
    g.lineWidth = s * 0.05;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l); g.stroke();
    g.fillStyle = b;
    g.beginPath(); g.arc(0, -l, s * (i % 2 ? 0.1 : 0.07), 0, TAU); g.fill();
  }
  g.restore();
}
function bigPin(g, x, y, h, body, band, tilt = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  const s = h / 100;
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-9, 0);
  g.bezierCurveTo(-13, -14, -17, -25, -16, -37);
  g.bezierCurveTo(-15, -50, -7, -58, -7, -70);
  g.bezierCurveTo(-7, -76, -10, -80, -10, -87);
  g.bezierCurveTo(-10, -103, 10, -103, 10, -87);
  g.bezierCurveTo(10, -80, 7, -76, 7, -70);
  g.bezierCurveTo(7, -58, 15, -50, 16, -37);
  g.bezierCurveTo(17, -25, 13, -14, 9, 0);
  g.closePath();
  g.fillStyle = body;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = band;
  g.fillRect(-20, -76, 40, 5);
  g.fillRect(-20, -67, 40, 5);
  g.fillStyle = 'rgba(53,32,63,.13)';
  g.beginPath(); g.ellipse(15, -40, 14, 62, 0.1, 0, TAU); g.fill();
  g.restore();
  g.restore();
}
function hills(g, base, amp, wave, phase) {
  g.beginPath();
  g.moveTo(0, MH);
  for (let x = 0; x <= MW; x += 16) {
    const y = base - amp * (0.5 + 0.5 * Math.sin(x / wave + phase)) - amp * 0.35 * Math.sin(x / (wave * 0.43) + phase * 2);
    g.lineTo(x, y);
  }
  g.lineTo(MW, MH);
  g.closePath();
}
const RAYS = 44;
export function muralTexture() {
  return canvasTexture(MW, MH, g => {
    const cx = MW / 2, cy = MH * 0.62;
    g.fillStyle = '#ffe6b4';
    g.fillRect(0, 0, MW, MH);
    for (let i = 0; i < RAYS; i++) {
      if (i % 2) continue;
      g.fillStyle = i % 4 ? '#fbc95c' : '#f9b437';
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, 1400, i / RAYS * TAU - 0.02, (i + 1) / RAYS * TAU + 0.02);
      g.fill();
    }
    g.fillStyle = COLOR.coral;
    g.beginPath(); g.arc(cx, cy, 262, 0, TAU); g.fill();
    g.fillStyle = '#ff8560';
    g.beginPath(); g.arc(cx, cy, 236, 0, TAU); g.fill();
    hills(g, 372, 128, 205, 1.1); g.fillStyle = '#4fb3a4'; g.fill();
    hills(g, 398, 104, 148, 3.6); g.fillStyle = COLOR.teal; g.fill();
    hills(g, 424, 66, 118, 0.4); g.fillStyle = COLOR.deep; g.fill();
    // 레인처럼 뻗은 길과 구르는 공
    for (const s of [-1, 1]) {
      bigPin(g, cx + s * 520, 392, 268, '#fff7e6', COLOR.coral, s * 0.09);
      bigPin(g, cx + s * 634, 402, 214, '#fff7e6', COLOR.coral, s * 0.2);
      bigPin(g, cx + s * 428, 404, 206, '#fff1d6', COLOR.coral, -s * 0.05);
      atom(g, cx + s * 772, 96, 74, COLOR.deep, COLOR.coral);
      atom(g, cx + s * 322, 74, 44, '#fff7e6', '#fff7e6');
      g.fillStyle = COLOR.plum;
      g.beginPath(); g.arc(cx + s * 886, 290, 88, 0, TAU); g.fill();
      g.fillStyle = '#5b3a69';
      g.beginPath(); g.arc(cx + s * 886 - 12, 278, 70, 0, TAU); g.fill();
      g.fillStyle = COLOR.plum;
      for (const [a, b] of [[-24, -26], [8, -34], [-4, 0]]) { g.beginPath(); g.arc(cx + s * 886 + a, 274 + b, 9.5, 0, TAU); g.fill(); }
    }
    g.fillStyle = COLOR.plum;
    g.fillRect(0, MH - 12, MW, 12);
    g.fillStyle = COLOR.cream;
    g.fillRect(0, 0, MW, 7);
  });
}
// 불이 꺼지면 켜지는 네온 줄
export function neonTexture() {
  return canvasTexture(MW, MH, g => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, MW, MH);
    const cx = MW / 2, cy = MH * 0.62;
    const glow = (c, w, path) => {
      g.strokeStyle = c;
      g.lineJoin = g.lineCap = 'round';
      for (const [k, a] of [[5, 0.1], [2.8, 0.22], [1.3, 0.75]]) { g.globalAlpha = a; g.lineWidth = w * k; path(); g.stroke(); }
      g.globalAlpha = 0.95; g.strokeStyle = '#fff'; g.lineWidth = w * 0.42; path(); g.stroke(); g.globalAlpha = 1;
    };
    for (let i = 0; i < RAYS; i++) {
      const a = (i + 0.5) / RAYS * TAU;
      if (i % 2) glow(i % 4 === 1 ? '#ff3d8b' : '#ffb52c', 5, () => { g.beginPath(); g.moveTo(cx + Math.cos(a) * 292, cy + Math.sin(a) * 292); g.lineTo(cx + Math.cos(a) * 1300, cy + Math.sin(a) * 1300); });
    }
    glow('#ff3d8b', 8, () => { g.beginPath(); g.arc(cx, cy, 266, 0, TAU); });
    g.fillStyle = '#000'; hills(g, 372, 128, 205, 1.1); g.fill();
    glow('#27e8ff', 7, () => hills(g, 372, 128, 205, 1.1));
    g.fillStyle = '#000'; hills(g, 398, 104, 148, 3.6); g.fill();
    glow('#7dff6a', 6, () => hills(g, 398, 104, 148, 3.6));
    for (const s of [-1, 1]) {
      for (const [d, y, h, t] of [[428, 404, 206, -s * 0.05], [634, 402, 214, s * 0.2], [520, 392, 268, s * 0.09]]) {
        bigPin(g, cx + s * d, y, h + 8, '#fff', '#fff', t);
        bigPin(g, cx + s * d, y - 5, h - 4, '#1a0b33', '#ff3d8b', t);
      }
      glow('#c07bff', 7, () => { g.beginPath(); g.arc(cx + s * 886, 290, 84, 0, TAU); });
    }
  });
}

// ── 가운데 안내판
export const BOARD_W = 1024, BOARD_H = 640;
export function paintBoard(g, { text, sub = '', tone = 'home', night = false }) {
  const W = BOARD_W, H = BOARD_H;
  const [bg, ink, edge] = {
    home: [COLOR.teal, COLOR.cream, COLOR.mustard],
    strike: [COLOR.mustard, '#7a1f16', '#fff3d2'],
    spare: [COLOR.coral, '#fff6e2', COLOR.mustard],
    pins: [COLOR.cream, COLOR.plum, COLOR.teal],
    gutter: ['#5b4a63', '#d9cbdc', '#8d7a95'],
  }[tone];
  g.fillStyle = COLOR.plum;
  g.fillRect(0, 0, W, H);
  g.fillStyle = night ? '#1a0b33' : bg;
  g.beginPath(); g.roundRect(20, 20, W - 40, H - 40, 70); g.fill();
  g.lineWidth = 16;
  g.strokeStyle = night ? '#ff3d8b' : edge;
  g.beginPath(); g.roundRect(48, 48, W - 96, H - 96, 48); g.stroke();
  // 테두리 전구
  for (let i = 0; i < 34; i++) {
    const p = i / 34 * 4, k = Math.floor(p), f = p - k;
    const x = k === 0 ? 70 + f * (W - 140) : k === 1 ? W - 48 : k === 2 ? W - 70 - f * (W - 140) : 48;
    const y = k === 0 ? 48 : k === 1 ? 70 + f * (H - 140) : k === 2 ? H - 48 : H - 70 - f * (H - 140);
    g.fillStyle = i % 2 ? '#fffbe8' : '#ffdf7c';
    g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = night ? '#fff' : ink;
  let size = sub ? 270 : tone === 'home' ? 440 : 250;
  g.font = `${size}px ${FONT}`;
  const max = W - 190;
  const wide = g.measureText(text).width;
  if (wide > max) size *= max / wide;
  g.font = `${size}px ${FONT}`;
  if (night) { g.shadowColor = '#27e8ff'; g.shadowBlur = 40; }
  g.fillText(text, W / 2, H / 2 + (sub ? -44 : 14));
  if (sub) { g.font = `${Math.min(108, size * 0.62)}px ${FONT}`; g.fillText(sub, W / 2, H / 2 + 158); }
  g.shadowBlur = 0;
}

// ── 옆벽
export function wallTexture() {
  return canvasTexture(1024, 512, (g, W, H) => {
    g.fillStyle = '#fbe9c8';
    g.fillRect(0, 0, W, H);
    const c = [COLOR.mustard, COLOR.coral, '#4fb3a4', COLOR.teal];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const x = 64 + i * 128, y = 76 + j * 138, k = (i + j * 3) % 4;
      g.fillStyle = c[k];
      g.beginPath(); g.moveTo(x, y - 62); g.quadraticCurveTo(x + 10, y - 10, x + 50, y); g.quadraticCurveTo(x + 10, y + 10, x, y + 62); g.quadraticCurveTo(x - 10, y + 10, x - 50, y); g.quadraticCurveTo(x - 10, y - 10, x, y - 62); g.fill();
      g.fillStyle = '#fff7e4';
      g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
    }
    g.fillStyle = '#c98b4a'; g.fillRect(0, 300, W, 12);
    g.fillStyle = COLOR.teal; g.fillRect(0, 312, W, 200);
    for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#17807a' : '#1f9790'; g.fillRect(i * 32, 312, 32, 200); g.fillStyle = 'rgba(8,54,58,.4)'; g.fillRect(i * 32, 312, 2, 200); }
    g.fillStyle = COLOR.plum; g.fillRect(0, 492, W, 20);
  });
}

// ── 핀
export function pinTexture() {
  return canvasTexture(32, 512, (g, W, H) => {
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e2231f'; g.fillRect(0, 126, W, 20); g.fillRect(0, 160, W, 20);
    g.fillStyle = '#d8cbb6'; g.fillRect(0, 494, W, 18);
  });
}
export function softDot(inner = 'rgba(30,14,20,.72)', outer = 'rgba(30,14,20,0)', hard = 0.1) {
  return canvasTexture(128, 128, g => {
    const k = g.createRadialGradient(64, 64, 64 * hard, 64, 64, 63);
    k.addColorStop(0, inner);
    k.addColorStop(1, outer);
    g.fillStyle = k;
    g.fillRect(0, 0, 128, 128);
  });
}

// ── 공. 모두 직접 그린 무늬.
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function swirl(g, W, H, dark, mid, light, turns = 1.45, seed = 0) {
  const im = g.createImageData(W, H), [a, b, c] = [dark, mid, light].map(hex);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W * TAU, v = y / H;
    const f = 11 * v + turns * Math.sin(u + 4 * v + seed) + 0.6 * Math.sin(3 * u - 5 * v + seed) + 0.25 * Math.sin(7 * u + 16 * v);
    const l = (1 + Math.sin(f)) / 2, t = ((1 + Math.cos(f * 7 + Math.sin(u))) / 2) ** 5, k = l ** 2.6 * (0.3 + 0.7 * t), o = (y * W + x) * 4;
    for (let i = 0; i < 3; i++) im.data[o + i] = lerp(lerp(a[i], b[i], 0.1 + 0.9 * l), c[i], k);
    im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
}
const PI_DIGITS = '3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196';
export const BALL_ART = {
  sea: (g, W, H) => swirl(g, W, H, '#06444f', '#12a59a', '#c8fff0'),
  cherry: (g, W, H) => swirl(g, W, H, '#7d0d1c', '#ef3b34', '#ffd9b8', 1.1, 2),
  lemon: (g, W, H) => {
    g.fillStyle = '#ffd21f'; g.fillRect(0, 0, W, H);
    const r = rand(9);
    for (let i = 0; i < 5; i++) {
      const x = (i + 0.5) * W / 5, y = H * (i % 2 ? 0.34 : 0.64), R = 40;
      g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      for (let k = 0; k < 8; k++) { g.fillStyle = '#ffb800'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R - 7, k / 8 * TAU + 0.09, (k + 1) / 8 * TAU - 0.09); g.fill(); }
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(214,150,0,.3)'; g.fillRect(r() * W, r() * H, 2, 2); }
  },
  melon: (g, W, H) => {
    g.fillStyle = '#2f9e44'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      for (let y = 0; y <= H; y += 4) g.lineTo(i * W / 9 + 12 + 6 * Math.sin(y * 0.16 + i) + 3 * Math.sin(y * 0.41 + i * 2), y);
      for (let y = H; y >= 0; y -= 4) g.lineTo(i * W / 9 + 34 + 6 * Math.sin(y * 0.15 + i * 3) + 3 * Math.sin(y * 0.37 + i), y);
      g.fillStyle = '#0d3b1e'; g.fill();
    }
  },
  basket: (g, W, H) => {
    g.fillStyle = '#e8772e'; g.fillRect(0, 0, W, H);
    const r = rand(3);
    for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,48,10,.22)' : 'rgba(255,196,140,.2)'; g.fillRect(r() * W, r() * H, 1.6, 1.6); }
    g.strokeStyle = '#2b1710'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    for (let i = 0; i < 4; i++) { const x = (i + 0.5) * W / 4; g.beginPath(); if (i % 2) { g.moveTo(x, 0); g.lineTo(x, H); } else for (let y = 0; y <= H; y += 4) g.lineTo(x + Math.sin(y / H * Math.PI) * 38, y); g.stroke(); if (!(i % 2)) { g.beginPath(); for (let y = 0; y <= H; y += 4) g.lineTo(x - Math.sin(y / H * Math.PI) * 38, y); g.stroke(); } }
  },
  moon: (g, W, H) => {
    const r = rand(21);
    g.fillStyle = '#c9cbd6'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '150,153,172' : '224,226,236'},.35)`; g.beginPath(); g.ellipse(r() * W, r() * H, 20 + r() * 50, 12 + r() * 26, r() * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.12 + r() * 0.76), R = 4 + r() ** 3 * 24; g.fillStyle = '#eceef6'; g.beginPath(); g.arc(x - 1.5, y - 1.5, R + 2, 0, TAU); g.fill(); g.fillStyle = '#9699ab'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = '#b4b7c7'; g.beginPath(); g.arc(x + R * 0.18, y + R * 0.18, R * 0.8, 0, TAU); g.fill(); }
  },
  galaxy: (g, W, H) => {
    swirl(g, W, H, '#0b0726', '#5a1f9c', '#ff7bd0', 2.1, 4);
    const r = rand(12);
    for (let i = 0; i < 340; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = r() ** 4 * 3 + 0.7; g.beginPath(); g.arc(r() * W, r() * H, s, 0, TAU); g.fill(); }
  },
  pi: (g, W, H) => {
    g.fillStyle = '#fff4dc'; g.fillRect(0, 0, W, H);
    g.font = `34px ${FONT}`; g.textBaseline = 'middle';
    const c = [COLOR.coral, COLOR.teal, COLOR.plum, '#d98c00'];
    let k = 0;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 20; x++) { g.fillStyle = c[(x + y) % 4]; g.fillText(PI_DIGITS[k++ % PI_DIGITS.length], x * W / 20 + 3, (y + 0.5) * H / 7); }
  },
  gold: (g, W, H) => swirl(g, W, H, '#9a5a05', '#ffc62e', '#fffbe0', 0.9, 1),
};
export function ballTexture(id) {
  return canvasTexture(512, 256, (BALL_ART[id] ?? BALL_ART.sea));
}
