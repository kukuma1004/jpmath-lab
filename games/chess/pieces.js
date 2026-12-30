// 말 그림. 100칸 자로 그리고, 청은 청화백자 홍은 주칠에 금박. 차례인 쪽만 눈을 뜨고 기다리는 쪽은 존다
const TAU = Math.PI * 2, B0 = 'M-25 30 Q-29 30 -29 34 L-29 40 Q-29 44 -25 44 L25 44 Q29 44 29 40 L29 34 Q29 30 25 30Z', dot = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0Z`, oval = (y, a, b) => `M${-a} ${y} a${a} ${b} 0 1 0 ${a * 2} 0 a${a} ${b} 0 1 0 ${-a * 2} 0Z`;
const SKIRT = w => `M-22 31 C-14 24 ${-w} 18 ${-w} 8 L${w} 8 C${w} 18 14 24 22 31Z`;
const ART = {                                                        // back: 먼저 칠할 것부터 차례로, eye: [x, y, 크기]
  1: { p: [SKIRT(9), dot(0, -8, 19), oval(12, 15, 4.5), B0], eye: [7.5, -8, 3.4], deco: 'M-13 -18 Q0 -26 13 -18' },
  4: { p: ['M-21 31 C-16 18 -17 6 -18 -8 L18 -8 C17 6 16 18 21 31Z', 'M-25 -35 Q-25 -38 -22 -38 L-14 -38 Q-12 -38 -12 -36 L-12 -29 L-6 -29 L-6 -36 Q-6 -38 -4 -38 L4 -38 Q6 -38 6 -36 L6 -29 L12 -29 L12 -36 Q12 -38 14 -38 L22 -38 Q25 -38 25 -35 L25 -14 Q25 -9 20 -9 L-20 -9 Q-25 -9 -25 -14Z', B0], eye: [7.5, 6, 3.6], deco: 'M-19 -18 L19 -18 M-14 22 Q0 26 14 22' },
  2: { p: ['M-23 31 C-22 16 -8 12 -5 2 C-10 6 -15 7 -20 12 C-26 17 -34 11 -32 4 C-30 -5 -23 -9 -19 -19 C-16 -27 -11 -31 -5 -33 L-5 -42 Q-4 -45 -1 -42 L7 -33 C22 -29 30 -13 28 5 C27 16 23 22 24 31Z', B0], eye: [-10, -15, 3.8], deco: 'M9 -26 C20 -19 22 -4 18 9 M3 -18 C11 -13 13 -3 10 6' },
  3: { p: [SKIRT(9), 'M0 -38 C13 -27 21 -16 21 -5 C21 5 12 10 0 10 C-12 10 -21 5 -21 -5 C-21 -16 -13 -27 0 -38Z', dot(0, -40, 5), oval(13, 16, 4.5), B0], eye: [7.5, -2, 3.5], deco: 'M4 -23 L13 -13 M-13 -13 Q-9 -20 -5 -23' },
  5: { p: [SKIRT(11), 'M-18 10 L-31 -22 L-18 -11 L-16 -33 L-7 -14 L0 -37 L7 -14 L16 -33 L18 -11 L31 -22 L18 10Z', dot(-31, -24, 4.6), dot(-16, -35, 4.6), dot(0, -40, 5), dot(16, -35, 4.6), dot(31, -24, 4.6), oval(13, 19, 4.5), B0], eye: [7.5, -2, 3.6], deco: 'M-20 -5 Q0 -13 20 -5' },
  6: { p: [SKIRT(11), 'M-3.500 -46 L3.500 -46 L3.500 -41 L9 -41 L9 -34 L3.500 -34 L3.500 -22 L-3.500 -22 L-3.500 -34 L-9 -34 L-9 -41 L-3.500 -41Z', 'M-18 10 C-37 -4 -33 -28 -15 -26 C-7 -25 -2 -21 0 -16 C2 -21 7 -25 15 -26 C33 -28 37 -4 18 10Z', oval(13, 19, 4.5), B0], eye: [8, -5, 3.8], deco: 'M-21 -17 Q-13 -23 -6 -15 M21 -17 Q13 -23 6 -15' },
};
const TONE = [
  { fill: ['#ffffff', '#f4f7fd', '#c9d6ec'], line: '#1d3f7d', deco: '#4a80cf', eye: '#1b2f57', cheek: 'rgba(240,120,130,.5)' },
  { fill: ['#f4695a', '#d63a30', '#9c1f1c'], line: '#4f0d10', deco: '#ffcf5a', eye: '#fff4dc', cheek: 'rgba(255,205,120,.5)' },
];
export function drawPiece(c, type, who, size, mood = 'open') {        // 원점이 말 한가운데
  const A = ART[type], T = TONE[who], k = size / 100; c.save(); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
  const paths = A.p.map(d => new Path2D(d)); c.strokeStyle = T.line; c.lineWidth = 9; for (const p of paths) c.stroke(p);
  const g = c.createLinearGradient(-26, -30, 26, 44); g.addColorStop(0, T.fill[0]); g.addColorStop(.42, T.fill[1]); g.addColorStop(1, T.fill[2]);
  for (const p of paths) { c.lineWidth = 3; c.stroke(p); c.fillStyle = g; c.fill(p); }
  c.strokeStyle = T.deco; c.lineWidth = 3.4; c.stroke(new Path2D(A.deco)); c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 37); c.lineTo(22, 37); c.stroke();
  c.fillStyle = who ? 'rgba(255,240,225,.6)' : 'rgba(255,255,255,.95)'; if (type === 1) { c.beginPath(); c.ellipse(-9, -16, 4, 2.4, -.7, 0, TAU); c.fill(); }
  const [ex, ey, er] = A.eye; c.fillStyle = c.strokeStyle = T.eye; c.lineWidth = 2.8; const horse = type === 2;
  for (const x of horse ? [ex] : [-ex, ex]) { c.beginPath(); if (mood === 'sleep') { c.arc(x, ey - 1, er * .95, .1 * Math.PI, .9 * Math.PI); c.stroke(); } else if (mood === 'joy') { c.arc(x, ey + 2, er, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke(); } else if (mood === 'shock') { c.arc(x, ey, er * 1.25, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, ey, 1.3, 0, TAU); c.fill(); } else { c.ellipse(x, ey, er * .82, er * 1.2, 0, 0, TAU); c.fill(); } }
  if (horse) { c.beginPath(); c.arc(-26, 5, 1.8, 0, TAU); c.fill(); } else { c.lineWidth = 2.4; c.beginPath(); if (mood === 'shock') c.ellipse(0, ey + 6.5, 2.6, 3.2, 0, 0, TAU); else c.arc(0, ey + 3.4, 2.8, .15 * Math.PI, .85 * Math.PI); c.stroke(); c.fillStyle = T.cheek; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (ex + 5), ey + 5, 3.4, 2.2, 0, 0, TAU); c.fill(); } }
  c.restore();
}
