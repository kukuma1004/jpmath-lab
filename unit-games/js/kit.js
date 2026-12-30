// 세 게임이 함께 쓰는 도구: 난수, 이징, 수식 조판, 입자, 소리, 기록
export const TAU = Math.PI * 2, { PI, sin, cos, abs, min, max, sqrt, floor, round, hypot, atan2 } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; }, out = x => 1 - (1 - clamp(x)) ** 3;
export const back = x => { x = clamp(x) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
export const gcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

// 씨앗이 같으면 문제도 같다. 친구와 같은 판으로 겨룰 때 쓴다.
export function rng(seed) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = (a, b) => a + floor(r() * (b - a + 1));
  r.pick = a => a[floor(r() * a.length)];
  r.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}

// ── 수식: TeX의 작은 부분집합을 캔버스에 직접 그린다 ──
// \frac{}{} \sqrt[n]{} ^{} _{} \int_{}^{} \t{한글} \overline{} \sq(빈칸) 과 몇 가지 기호
const SYMBOL = { pi: 'π', theta: 'θ', le: '≤', ge: '≥', times: '×', cdot: '·', sim: '∼', to: '→', infty: '∞', ne: '≠', pm: '±', sigma: 'σ', cap: '∩', dots: '⋯', mid: '|', Pi: 'Π' };
const WORD = ['log', 'sin', 'cos', 'tan', 'lim'];
function parse(s) {
  let i = 0;
  const arg = () => { if (s[i] === '{') { i++; const r = row('}'); i++; return r; } if (s[i] === '\\') return [atom()]; return [{ k: 'c', v: s[i++] }]; };
  function atom() {
    const c = s[i++];
    if (c === '{') { const a = row('}'); i++; return { k: 'group', a }; }
    if (c !== '\\') return { k: 'c', v: c };
    let n = ''; while (/[a-zA-Z]/.test(s[i] || '')) n += s[i++];
    if (!n) { i++; return { k: 'sp', w: .17 }; }
    if (n === 'frac') return { k: 'frac', a: arg(), b: arg() };
    if (n === 'sqrt') { let p = null; if (s[i] === '[') { i++; p = row(']'); i++; } return { k: 'sqrt', p, a: arg() }; }
    if (n === 't') { i++; let t = ''; while (s[i] !== '}') t += s[i++]; i++; return { k: 't', v: t }; }
    if (n === 'overline' || n === 'vec') return { k: 'over', a: arg(), ar: n === 'vec' };
    if (n === 'sq') return { k: 'sq' };
    if (n === 'int') return { k: 'int' };
    if (n === 'sum') { let a = null, b = null; while (s[i] === '_' || s[i] === '^') { const w = s[i++], v = arg(); w === '_' ? a = v : b = v; } return { k: 'sum', a, b }; }
    if (n === 'quad') return { k: 'sp', w: 1 };
    if (WORD.includes(n)) return { k: 'w', v: n };
    return { k: 'c', v: SYMBOL[n] ?? n };
  }
  function row(end) {
    const o = [];
    while (i < s.length && s[i] !== end) {
      if (s[i] === ' ') { i++; continue; }
      if (s[i] === '^' || s[i] === '_') { const w = s[i++], a = arg(); let p = o.at(-1); if (!p || p.k !== 'sup') { p = { k: 'sup', base: o.pop() }; o.push(p); } p[w === '^' ? 'up' : 'dn'] = a; continue; }
      if (s[i] === "'") { i++; o.push({ k: 'sup', base: o.pop(), up: [{ k: 'c', v: '′' }], prime: 1 }); continue; }
      o.push(atom());
    }
    return o;
  }
  return row();
}
const OPS = '+=<>≤≥×·∼→≠±:∩';
const cache = new Map(); let meter = null;
const measure = (font, t) => { meter ??= document.createElement('canvas').getContext('2d'); meter.font = font; return meter.measureText(t).width; };
export const HAN = '"IBM Plex Sans KR", Pretendard, sans-serif', TITLE = '"Black Han Sans", "IBM Plex Sans KR", sans-serif';
function lay(nodes, z) {
  const parts = []; let x = 0, up = 0, dn = 0;
  const put = b => { parts.push([b, x]); x += b.w; up = max(up, b.up); dn = max(dn, b.dn); };
  const glyph = (t, f, q = z) => { const font = `${f} ${q}px ${f === 'italic' ? 'KaTeX_Math' : 'KaTeX_Main'}, "Times New Roman", serif`; return { w: measure(font, t), up: q * .72, dn: /[()gjpqy,]/.test(t) ? q * .24 : q * .02, draw: (g, x, y) => { g.font = font; g.fillText(t, x, y); } }; };
  const box = n => {
    if (n.k === 'c') {
      if (n.v === '-' || n.v === '−') { const w = z * .62; return { w, up: z * .4, dn: 0, op: 1, draw: (g, x, y) => g.fillRect(x + z * .04, y - z * .285, w - z * .08, max(1, z * .05)) }; }
      return Object.assign(glyph(n.v, /[a-zA-Zθσ]/.test(n.v) ? 'italic' : 'normal'), { op: OPS.includes(n.v) });
    }
    if (n.k === 'w') { const b = glyph(n.v, 'normal'); return { ...b, w: b.w + z * .08, draw: b.draw, base: b.w }; }
    if (n.k === 't') { const font = `700 ${z * .8}px ${HAN}`; return { w: measure(font, n.v), up: z * .68, dn: z * .16, draw: (g, x, y) => { g.font = font; g.fillText(n.v, x, y - z * .02); } }; }
    if (n.k === 'group') return lay(n.a, z);
    if (n.k === 'sp') return { w: z * n.w, up: 0, dn: 0, draw() {} };
    if (n.k === 'sq') { const w = z * .82; return { w: w + z * .1, up: z * .78, dn: z * .06, draw: (g, x, y) => { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = max(1.5, z * .08); g.setLineDash([z * .17, z * .11]); g.strokeRect(x + z * .09, y - z * .74, w - z * .08, z * .76); g.restore(); } }; }
    if (n.k === 'int') { const q = z * .98, font = `${q}px KaTeX_Size2, KaTeX_Main, serif`; return { w: z * .62, up: z * 1.2, dn: z * .66, int: 1, draw: (g, x, y) => { g.font = font; g.fillText('∫', x, y + z * .02); } }; }
    if (n.k === 'sum') { const font = `${z}px KaTeX_Size1, KaTeX_Main, serif`, w0 = measure(font, '∑'), a = n.a && lay(n.a, z * .6), b = n.b && lay(n.b, z * .6), w = max(w0, a?.w ?? 0, b?.w ?? 0), hu = z * .78, hd = z * .26; return { w: w + z * .14, up: hu + (b ? b.up + b.dn + z * .1 : 0), dn: hd + (a ? a.up + a.dn + z * .1 : 0), draw: (g, x, y) => { g.font = font; g.fillText('∑', x + (w - w0) / 2, y); b?.draw(g, x + (w - b.w) / 2, y - hu - z * .08 - b.dn); a?.draw(g, x + (w - a.w) / 2, y + hd + z * .08 + a.up); } }; }
    if (n.k === 'frac') { const q = z * .82, a = lay(n.a, q), b = lay(n.b, q), w = max(a.w, b.w) + z * .16, ax = z * .27, ga = z * .12; return { w: w + z * .1, up: ax + ga + a.dn + a.up, dn: b.up + b.dn + ga - ax, draw: (g, x, y) => { x += z * .05; a.draw(g, x + (w - a.w) / 2, y - ax - ga - a.dn); b.draw(g, x + (w - b.w) / 2, y - ax + ga + b.up); g.fillRect(x, y - ax - z * .028, w, max(1, z * .056)); } }; }
    if (n.k === 'over') { const a = lay(n.a, z); return { w: a.w, up: a.up + z * .14, dn: a.dn, draw: (g, x, y) => { a.draw(g, x, y); const h = y - a.up - z * .1, t = max(1, z * .05); g.fillRect(x, h, a.w, t); if (n.ar) { g.beginPath(); g.moveTo(x + a.w + z * .06, h + t / 2); g.lineTo(x + a.w - z * .12, h - z * .09); g.lineTo(x + a.w - z * .12, h + z * .13); g.fill(); } } }; }
    if (n.k === 'sqrt') { const a = lay(n.a, z), h = a.up + z * .14, p = n.p && lay(n.p, z * .55), l = z * .56 + (p ? max(0, p.w - z * .26) : 0); return { w: l + a.w + z * .1, up: h + z * .05, dn: a.dn, draw: (g, x, y) => { a.draw(g, x + l + z * .02, y); g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = max(1, z * .055); g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + l - z * .5, y - z * .27); g.lineTo(x + l - z * .37, y - z * .34); g.lineTo(x + l - z * .2, y + a.dn); g.lineTo(x + l - z * .02, y - h); g.lineTo(x + l + a.w + z * .06, y - h); g.stroke(); g.restore(); if (p) p.draw(g, x, y - z * .46); } }; }
    if (n.k === 'sup') { const b = n.base ? box(n.base) : { w: 0, up: z * .7, dn: 0, draw() {} }, u = n.up && lay(n.up, z * .7), d = n.dn && lay(n.dn, z * .7), bw = b.base ?? b.w, us = n.prime ? z * .3 : b.int ? z * .92 : max(z * .36, b.up - z * .28), ds = b.int ? z * .6 : z * .24, ux = b.int ? z * .08 : 0, dx = b.int ? -z * .2 : 0;
      return { w: bw + max(u ? u.w + ux : 0, d ? d.w + dx : 0) + z * .06, up: max(b.up, u ? us + u.up : 0), dn: max(b.dn, d ? ds + d.dn : 0), draw: (g, x, y) => { b.draw(g, x, y); u?.draw(g, x + bw + ux, y - us); d?.draw(g, x + bw + dx, y + ds); } }; }
  };
  nodes.forEach((n, i) => { const b = box(n), sp = b.op && i > 0 && !nodes[i - 1].opx && !(nodes[i - 1].k === 'c' && ('(' + OPS + ',').includes(nodes[i - 1].v)) ? z * .2 : 0; x += sp; put(b); if (sp) x += z * .2; });
  return { w: x, up, dn, draw: (g, X, y) => parts.forEach(([b, dx]) => b.draw(g, X + dx, y)) };
}
export const forget = () => cache.clear();
export function tex(s, size) { const k = s + '|' + size.toFixed(1); let b = cache.get(k); if (!b) { if (cache.size > 900) cache.clear(); cache.set(k, b = lay(parse(s), size)); } return b; }
// 가운데 맞춤. wide를 주면 그 폭에 들도록 줄인다
export function math(g, s, x, y, size, color, { wide = 0, al = 'c' } = {}) { let b = tex(s, size); if (wide && b.w > wide) b = tex(s, size * wide / b.w); g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; b.draw(g, al === 'c' ? x - b.w / 2 : al === 'r' ? x - b.w : x, y + (b.up - b.dn) / 2); return b; }
export function word(g, s, x, y, size, color, { al = 'center', w = 700, title = false, wide = 0 } = {}) { const f = z => title ? `${z}px ${TITLE}` : `${w} ${z}px ${HAN}`; g.font = f(size); if (wide) { const m = g.measureText(s).width; if (m > wide) g.font = f(size * wide / m); } g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); }
export const fracTex = (n, d) => { if (d < 0) { n = -n; d = -d; } const k = gcd(n, d); n /= k; d /= k; return d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${abs(n)}}{${d}}`; };
export const piTex = (n, d) => { const k = gcd(n, d); n /= k; d /= k; const t = n === 1 ? '\\pi' : `${n}\\pi`; return n === 0 ? '0' : d === 1 ? t : `\\frac{${t}}{${d}}`; };
// 계수 [a0,a1,…] → 식
export function polyTex(c, x = 'x') { let o = ''; for (let i = c.length - 1; i >= 0; i--) { const k = c[i]; if (!k) continue; const a = abs(k), b = i === 0 ? String(a) : (a === 1 ? '' : a) + (i === 1 ? x : `${x}^{${i}}`); o += o ? (k < 0 ? '-' : '+') + b : (k < 0 ? '-' : '') + b; } return o || '0'; }
export const at = (c, x) => c.reduceRight((s, k) => s * x + k, 0);
export const mul = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((p, i) => b.forEach((q, j) => { o[i + j] += p * q; })); return o; };

export const rr = (g, x, y, w, h, r) => { r = max(0, min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
export const mix = (a, b, t) => '#' + [1, 3, 5].map(i => round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(t))).toString(16).padStart(2, '0')).join('');
export const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join()},${a})`;

// ── 입자와 떠오르는 글 ──
export class Bits {
  constructor() { this.a = []; this.t = []; }
  puff(x, y, n, o = {}) { for (let i = 0; i < n && this.a.length < 260; i++) { const d = (o.dir ?? 0) + (Math.random() - .5) * (o.spread ?? TAU), v = (o.v ?? 160) * (.4 + Math.random() * .8); this.a.push({ x: x + (Math.random() - .5) * (o.w ?? 0), y: y + (Math.random() - .5) * (o.h ?? 0), vx: cos(d) * v, vy: sin(d) * v, g: o.g ?? 500, r: (o.r ?? 4) * (.5 + Math.random()), l: 1, k: 1 / ((o.life ?? .7) * (.6 + Math.random() * .8)), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c ?? '#fff', q: o.q, s: Math.random() * TAU }); } }
  say(s, x, y, o = {}) { this.t.push({ s, x, y, l: 0, life: o.life ?? .95, size: o.size ?? 30, c: o.c ?? '#fff', e: o.e, m: o.m }); }
  step(dt) { for (const p of this.a) { p.l -= dt * p.k; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.a = this.a.filter(p => p.l > 0); for (const p of this.t) p.l += dt; this.t = this.t.filter(p => p.l < p.life); }
  draw(g) {
    for (const p of this.a) { g.globalAlpha = min(1, p.l * 2); g.fillStyle = p.c; const r = p.r * (.4 + p.l * .6); if (p.q) { g.save(); g.translate(p.x, p.y); g.rotate(p.s + p.l * 6); g.fillRect(-r, -r * .5, r * 2, r); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); } }
    for (const p of this.t) { const k = back(p.l / .18), y = p.y - out(p.l / p.life) * 26; g.globalAlpha = clamp((p.life - p.l) / .25); g.save(); g.translate(p.x, y); g.scale(k, k); if (p.m) math(g, p.s, 0, 0, p.size, p.c); else { if (p.e) { g.font = `${p.size}px ${TITLE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = p.e; g.lineWidth = p.size * .26; g.strokeText(p.s, 0, 0); } word(g, p.s, 0, 0, p.size, p.c, { title: true }); } g.restore(); }
    g.globalAlpha = 1;
  }
}

// ── 소리: 파일 없이 그 자리에서 만든다 ──
let ac = null, bus = null, noise = null, muted = false;
export const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
muted = typeof localStorage !== 'undefined' && store.get('jp-unitgame-mute', false) === true;
export const isMuted = () => muted;
export function mute(m) { muted = m; store.set('jp-unitgame-mute', m); if (bus) bus.gain.setTargetAtTime(m ? 0 : .7, ac.currentTime, .02); }
export function wake(given) {
  const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (ac) { if (ac.state === 'suspended') ac.resume?.().catch(() => {}); return; } if (!C && !given) return;
  try { ac = given || new C(); const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; bus = ac.createGain(); bus.gain.value = muted ? 0 : .7; bus.connect(k); k.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; }
}
function tone(type, a, b, dur, vol, at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(max(20, b), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02); }
function hiss(type, a, b, q, dur, vol, at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
const PEN = [293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8, 1174.7];
const pluck = (i, at = 0, v = .22) => { const f = PEN[min(PEN.length - 1, i)]; tone('triangle', f * 1.01, f, .45, v, at); tone('sine', f * 2, f * 2, .2, v * .35, at); };
const FX = {
  tick() { tone('square', 1900, 1700, .02, .035); },
  chop() { hiss('bandpass', 2600, 700, .8, .07, .9); tone('sine', 190, 60, .16, .9, .012); hiss('lowpass', 900, 200, .7, .09, .6, .015); },
  good(k = 0) { pluck(2 + min(8, k), .06); pluck(4 + min(6, k), .13); },
  near() { pluck(1, .06, .16); },
  bad() { tone('sawtooth', 170, 90, .24, .2); tone('sine', 120, 60, .26, .4); },
  slide() { hiss('bandpass', 500, 1500, 1.2, .2, .22); },
  flip(up) { tone('sine', up ? 330 : 620, up ? 620 : 330, .13, .22); hiss('bandpass', up ? 700 : 1800, up ? 1900 : 700, 1.5, .13, .22); },
  clear(k = 0) { [0, 2, 3, 5].forEach((n, i) => pluck(n + min(5, k), i * .06, .18)); hiss('highpass', 1800, 5200, .6, .4, .1); },
  crash() { hiss('lowpass', 1400, 160, .8, .3, 1); tone('sine', 110, 40, .35, .9); },
  pick(n = 1) { pluck(min(10, n), 0, .15); },
  drop() { tone('sine', 420, 300, .05, .1); },
  sizzle(n = 3) { hiss('highpass', 5200, 3800, .5, .5, .3); for (let i = 0; i < n; i++) pluck(min(10, 2 + i), i * .07, .2); },
  go() { pluck(3); pluck(5, .1); pluck(7, .2); }, end() { [7, 5, 3, 0].forEach((n, i) => pluck(n, i * .13, .2)); },
};
export function sfx(n, ...a) { if (!ac || muted || globalThis.__hush) return; try { FX[n]?.(...a); } catch {} }
