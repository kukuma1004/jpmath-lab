/* 문제은행 검산기.
   생성기가 적어 둔 답을 믿지 않는다. 화면에 보이는 식과 발문만 읽어
   (1) TeX 를 계산할 수 있는 식으로 바꾸고 (2) 정의대로, 또는 하나씩 세어 다시 푼다.
   극한은 가까이 다가가 보고, 넓이는 잘게 나눠 더하고, 경우의 수는 전부 늘어놓는다. */
'use strict';

// ── TeX → 계산 ──
function tokenize(s) {
  s = s.replace(/\\(?:left|right|displaystyle|quad|qquad|,|;)(?![a-zA-Z])/g, ' ').replace(/\\d?frac/g, '\\frac');
  const o = []; let i = 0, m;
  while (i < s.length) {
    const r = s.slice(i);
    if (m = /^\s+/.exec(r)) { i += m[0].length; continue }
    if (m = /^\d+(?:\.\d+)?/.exec(r)) { o.push({ n: +m[0] }); i += m[0].length; continue }
    if (m = /^\\[a-zA-Z]+/.exec(r)) { o.push({ c: m[0].slice(1) }); i += m[0].length; continue }
    if (m = /^\\[{}|]/.exec(r)) { o.push({ s: m[0][1] === '{' ? '(' : m[0][1] === '}' ? ')' : '|' }); i += 2; continue }
    if (/[a-zA-Z]/.test(r[0])) { o.push({ v: r[0] }); i++; continue }
    o.push({ s: r[0] }); i++;
  }
  return o;
}
// 함수 f,g,… 는 env 에 함수로 넣으면 f(x) 로 읽는다
function parse(tex) {
  const T = tokenize(tex); let p = 0, bars = 0;
  const is = s => T[p] && T[p].s === s, need = s => { if (!is(s)) throw new Error(`'${s}' 가 있어야 한다: ${tex}`); p++ };
  const group = () => { if (is('{')) { p++; const e = expr(); need('}'); return e } const t = T[p++]; if (t.n !== undefined) { const d = String(t.n); if (d.length > 1) throw new Error('한 글자 묶음이 아님: ' + tex); return () => t.n } if (t.v) return e => e[t.v]; if (t.c === 'pi') return () => Math.PI; throw new Error('묶음: ' + tex) };
  const starts = () => { const t = T[p]; return t && (t.n !== undefined || t.v || t.s === '(' || t.s === '{' || (t.s === '|' && !bars) || (t.c && !['times', 'div', 'cdot', 'le', 'ge', 'ne'].includes(t.c))) };
  function expr() {
    let sgn = 1; if (is('-')) { sgn = -1; p++ } else if (is('+')) p++;
    let a = term(); if (sgn < 0) { const b = a; a = e => -b(e) }
    while (is('+') || is('-')) { const m = is('-') ? -1 : 1; p++; const l = a, r = term(); a = e => l(e) + m * r(e) }
    return a;
  }
  function term() {
    let a = power();
    for (;;) {
      const t = T[p]; if (!t) return a;
      if (t.c === 'times' || t.c === 'cdot') { p++; const l = a, r = signed(); a = e => l(e) * r(e) }
      else if (t.c === 'div') { p++; const l = a, r = signed(); a = e => l(e) / r(e) }
      else if (starts()) { const l = a, r = power(); a = e => l(e) * r(e) }
      else return a;
    }
  }
  const signed = () => { if (is('-')) { p++; const a = power(); return e => -a(e) } return power() };
  function power() {
    let a = atom();
    while (is("'")) p++;
    while (is('^')) {
      p++;
      if (is('{') && T[p + 1] && T[p + 1].c === 'circ') { p += 3; const b = a; a = e => b(e) * Math.PI / 180; continue }
      const b = a, x = group(); a = e => b(e) ** x(e);
    }
    return a;
  }
  function fn(f) {                                                        // sin, log 의 인수: 괄호 하나 또는 이어진 곱
    let pw = null; if (is('^')) { p++; pw = group() }
    let a; if (is('(')) a = power(); else { a = power(); while (starts() && !(T[p].c && /^(sin|cos|tan|log)$/.test(T[p].c))) { const l = a, r = power(); a = e => l(e) * r(e) } }
    return e => { const v = f(a(e), e); return pw ? v ** pw(e) : v };
  }
  function atom() {
    const t = T[p++]; if (!t) throw new Error('식이 끊겼다: ' + tex);
    if (t.n !== undefined) return () => t.n;
    if (t.s === '(') { const a = expr(); need(')'); return a }
    if (t.s === '{') { const a = expr(); need('}'); return a }
    if (t.s === '|') { bars++; const a = expr(); need('|'); bars--; return e => Math.abs(a(e)) }
    if (t.v) {
      if (is('_')) { p++; const g0 = p; group(); const k = t.v + '_' + T.slice(g0, p).map(z => z.n !== undefined ? z.n : z.v || '').join(''); return e => { if (!(k in e)) throw new Error(k + ' 값 없음'); return e[k] } }
      while (is("'")) { p++; t.v += "'" }
      if (is('(')) return ((p0) => { p = p0 + 1; const a = expr(); need(')'); return e => typeof e[t.v] === 'function' ? e[t.v](a(e)) : val(e, t.v) * a(e) })(p);
      return e => val(e, t.v);
    }
    switch (t.c) {
      case 'pi': return () => Math.PI;
      case 'infty': return () => 1e9;
      case 'theta': case 'alpha': case 'beta': return e => val(e, t.c);
      case 'frac': { const a = group(), b = group(); return e => a(e) / b(e) }
      case 'sqrt': { let n = () => 2; if (is('[')) { p++; n = expr(); need(']') } const a = group(); return e => { const v = a(e), k = n(e); return k === 2 ? Math.sqrt(v) : Math.pow(v, 1 / k) } }
      case 'sin': return fn(Math.sin); case 'cos': return fn(Math.cos); case 'tan': return fn(Math.tan);
      case 'log': { let b = () => 10; if (is('_')) { p++; b = group() } return fn((x, e) => Math.log(x) / Math.log(b(e))) }
    }
    throw new Error(`읽을 수 없는 조각 ${JSON.stringify(t)}: ${tex}`);
  }
  const val = (e, k) => { if (!(k in e)) throw new Error(`${k} 값 없음: ${tex}`); return e[k] };
  const r = expr(); if (p < T.length) throw new Error(`남은 조각 ${JSON.stringify(T[p])}: ${tex}`);
  return r;
}
const ev = (tex, env = {}) => parse(tex)(env);
const F = (tex, v = 'x', env = {}) => { const f = parse(tex); return x => f(Object.assign({}, env, { [v]: x })) };

// ── 도구 ──
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const D = (f, x, h = 1e-3) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
// 가우스 구적: 7차 이하 다항식이면 정확하다
const GX = [.1834346424956498, .525532409916329, .7966664774136267, .9602898564975363], GW = [.362683783378362, .3137066458778873, .2223810344533745, .1012285362903763];
const I = (f, a, b) => { const m = (a + b) / 2, h = (b - a) / 2; return GX.reduce((s, x, i) => s + GW[i] * (f(m + h * x) + f(m - h * x)), 0) * h };
// 부호가 바뀌는 곳(뿌리)을 훑어 찾는다. 접하는 뿌리도 잡는다.
function zeros(f, a, b, step = .05) {
  const out = [], put = r => { if (!out.some(z => Math.abs(z - r) < 1e-4)) out.push(r) }, n = Math.round((b - a) / step), s0 = a - step * .37;
  for (let i = 0; i <= n + 1; i++) {
    let l = s0 + i * step, r = l + step, x = f(l), y = f(r);
    if (x * y < 0) { for (let k = 0; k < 60; k++) { const m = (l + r) / 2, z = f(m); if (x * z <= 0) r = m; else { l = m; x = z } } if (Math.abs(f((l + r) / 2)) < 1) put((l + r) / 2) }
    else { const m = l + step / 2; if (Math.abs(f(m)) < Math.max(Math.abs(x), Math.abs(y)) * .8 + 1e-9 || Math.abs(D(f, l, 1e-4)) < 40) { let L = l, R = r; if (D(f, L, 1e-4) * D(f, R, 1e-4) < 0) { const dl = D(f, L, 1e-4); for (let k = 0; k < 60; k++) { const c = (L + R) / 2; if (dl * D(f, c, 1e-4) <= 0) R = c; else L = c } if (Math.abs(f((L + R) / 2)) < 1e-6) put((L + R) / 2) } } }
  }
  return out.sort((p, q) => p - q);
}
// |f| 의 정적분: 부호가 바뀌는 곳에서 끊어 더한다
const A = (f, a, b) => { const c = [a, ...zeros(f, a, b, .02).filter(z => z > a + 1e-6 && z < b - 1e-6), b]; let s = 0; for (let i = 0; i + 1 < c.length; i++) s += Math.abs(I(f, c[i], c[i + 1])); return s };
// x→a 의 극한. 무한대는 배율을 키워 가며 본다
function lim(f, to, side = 0) {
  if (Math.abs(to) >= 1e9) { const s = Math.sign(to), a = f(s * 1e4), b = f(s * 2e4), c = 2 * b - a; return Math.abs(b) > 300 && Math.abs(b / a) > 1.5 ? Math.sign(b) * 1e9 : Math.abs(b) < 1e-2 && Math.abs(b / a) < .7 ? 0 : c }
  const h = 2e-4; const g = k => side ? 2 * f(to + side * h * k) - f(to + side * 2 * h * k) : (f(to + h * k) + f(to - h * k)) / 2;
  return side ? g(1) : (4 * g(1) - g(2)) / 3;
}
function limTex(tex, env = {}) {
  const m = /^\\lim_\{([xh])\\to\s*(-?(?:\d+|\\infty))([+-]?)\}([\s\S]*)$/.exec(tex.trim()); if (!m) throw new Error('극한이 아님: ' + tex);
  return lim(F(m[4], m[1], env), m[2] === '\\infty' ? 1e9 : m[2] === '-\\infty' ? -1e9 : +m[2], m[3] === '-' ? -1 : m[3] === '+' ? 1 : 0);
}
const side = q => q.match(/=/) ? q.slice(q.indexOf('=') + 1) : q;
const maths = s => [...String(s).matchAll(/\$([^$]+)\$/g)].map(m => m[1].replace(/\\displaystyle\s*/g, ''));
const nums = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
// 여러 줄로 나뉜 함수
const cases = tex => { const m = /\\begin\{cases\}([\s\S]*?)\\end\{cases\}/.exec(tex); return m[1].split('\\\\').map(r => { const [e, c] = r.split('&'); return [e, c.replace(/^\(|\)$/g, '')] }) };
const inCond = (c, x) => { c = c.replace(/\\le\s*/g, '<=').replace(/\\ge\s*/g, '>=').replace(/\\ne\s*/g, '!='); let m; if (m = /^(-?\d+)<=x<=(-?\d+)$/.exec(c.replace(/\s/g, ''))) return x >= +m[1] && x <= +m[2]; m = /^x(<=|>=|!=|=|<|>)(-?\d+)$/.exec(c.replace(/\s/g, '')); if (!m) throw new Error('조건: ' + c); const k = +m[2]; return m[1] === '<' ? x < k : m[1] === '>' ? x > k : m[1] === '<=' ? x <= k : m[1] === '>=' ? x >= k : m[1] === '=' ? x === k : x !== k };
const piece = (tex, env) => { const L = cases(tex).map(([e, c]) => [parse(e), c]); return x => { const r = L.find(([, c]) => inCond(c, x)); return r[0](Object.assign({ x }, env)) } };
// g(k)=0 의 해: 일차식으로 보고 두 점으로 푼다(일차인지도 확인)
const solve1 = g => { const a = g(0), b = g(1), c = g(2); if (Math.abs(c - 2 * b + a) > 1e-3 * (1 + Math.abs(a) + Math.abs(b))) throw new Error('일차가 아니다'); return -a / (b - a) };
const solve2 = (g, h) => { const [a, b, c, d, e, f] = [g(1, 0) - g(0, 0), g(0, 1) - g(0, 0), -g(0, 0), h(1, 0) - h(0, 0), h(0, 1) - h(0, 0), -h(0, 0)], t = a * e - b * d; return [(c * e - b * f) / t, (a * f - c * d) / t] };
const count = (a, b, f) => { let n = 0; for (let i = a; i <= b; i++) if (f(i)) n++; return n };
const C = (n, r) => { let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return r < 0 || r > n ? 0 : Math.round(v) };
const words = (k, n) => { let L = [[]]; for (let i = 0; i < n; i++) L = L.flatMap(w => Array.from({ length: k }, (_, j) => [...w, j])); return L };
const subsets = (n, r) => { const o = []; (function go(i, w) { if (w.length === r) return void o.push(w); for (let j = i; j < n; j++) go(j + 1, [...w, j]) })(0, []); return o };
const perms = a => { const o = [], seen = new Set(); (function go(w, r) { if (!r.length) { const k = w.join(); if (!seen.has(k)) { seen.add(k); o.push(w) } return } const u = new Set(); r.forEach((x, i) => { if (u.has(x)) return; u.add(x); go([...w, x], [...r.slice(0, i), ...r.slice(i + 1)]) }) })([], a); return o };
// 극값: f 의 도함수 부호가 바뀌는 곳
const extrema = (f, a = -12, b = 12) => zeros(x => D(f, x), a, b).map(x => ({ x, t: D(f, x - .02) > 0 && D(f, x + .02) < 0 ? 'max' : D(f, x - .02) < 0 && D(f, x + .02) > 0 ? 'min' : '' })).filter(e => e.t);
const extOf = (d, a = -12, b = 12) => zeros(d, a, b).map(x => ({ x, t: d(x - .02) > 0 && d(x + .02) < 0 ? 'max' : d(x - .02) < 0 && d(x + .02) > 0 ? 'min' : '' })).filter(e => e.t);

module.exports = { parse, ev, F, D, I, A, lim, limTex, zeros, extrema, extOf, near, maths, nums, cases, piece, side, solve1, solve2, count, C, words, subsets, perms };
