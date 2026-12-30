// 「딱 잘라」 나머지 단원. 답은 언제나 칼을 놓을 자리 하나이고, 화면에 보이는 식만으로 정해진다.
import { polyTex, fracTex, at, gcd } from './kit.js';

const S = Math.sqrt, abs = Math.abs, nice = x => String(Math.round(x * 1e4) / 1e4), pn = v => v < 0 ? `(${nice(v)})` : nice(v);
const Q = o => ({ kind: 'curve', step: .1, read: 'x', label: '', amount: v => v, want: o.ans, ...o });
const ok10 = x => abs(x * 10 - Math.round(x * 10)) < 1e-9;
// 답이 늘 같은 자리에 오지 않도록 양옆 여유를 제각각 둔다
const room = (r, a, b, n) => { let lo = Math.floor(a), hi = Math.ceil(b), k = Math.max(2, n - (hi - lo)); const l = r.int(0, k); lo -= l; hi += k - l; return [lo, hi]; };
const inside = (x, lo, hi) => x > lo + .45 && x < hi - .45;
const sh = (a, x = 'x') => a === 0 ? x : `${x}${a > 0 ? '-' : '+'}${abs(a)}`, par = (a, x = 'x') => a === 0 ? x : `(${sh(a, x)})`, sq = (a, x = 'x') => `${par(a, x)}^{2}`;
const deg = n => `${n}°`, sign = v => v < 0 ? `-${abs(v)}` : `+${v}`, tail = v => v ? sign(v) : '';

// ── 미적분Ⅰ ──
function middle(r, lv) { // f(□)=k
  for (;;) {
    const c = lv === 0 ? r.pick([[r.int(-3, 6), r.int(2, 4)], [r.int(-4, 6), 0, 1]]) : lv === 1 ? r.pick([[r.int(-5, 6), r.int(1, 3), 1], [r.int(-6, 6), 0, 2], [r.int(-6, 6), r.int(2, 5)]]) : r.pick([[r.int(-8, 8), r.int(1, 3), 0, 1], [r.int(-6, 8), r.int(-4, 4), 1], [r.int(-8, 8), 0, 0, 1]]);
    const a = r.int(1, c.length > 3 ? 3 : 6) + (c.length < 4 && lv && r() < .3 ? .5 : 0), k = at(c, a), v = c.length === 3 ? Math.max(0, Math.ceil(-(c[1] || 0) / (2 * c[2]))) : 0; if (!ok10(k) || k === 0 || k * 4 % 1) continue;
    const lo = v, hi = Math.max(lo + 4, Math.ceil(a) + r.int(1, c.length > 3 ? 2 : 4)); if (!inside(a, lo, hi)) continue;
    return Q({ f: c, loose: true, lo, hi, ans: a, tex: `f(x)=${polyTex(c)}`, sub: `f(c)=${nice(k)}\\t{이 되는 }c`, read: 'c', work: `f(${nice(a)})=${nice(k)}`, lines: [[lo, k, hi, k]] });
  }
}
function tangent(r, lv) { // 접선의 x절편
  for (;;) {
    const c = lv === 0 ? r.pick([[0, 0, 1], [0, 0, 2], [r.int(1, 5), 0, 1]]) : lv === 1 ? r.pick([[r.int(1, 9), 0, 1], [r.int(1, 8), 2, 1], [0, 0, 0, 1], [r.int(3, 9), -2, 1]]) : r.pick([[r.int(1, 8), 0, 0, 1], [r.int(2, 9), 1, 1], [r.int(5, 12), -4, 1], [0, 0, 1, 1]]);
    const a = r.int(1, 5), y = at(c, a), m = c.reduce((s, k, i) => s + (i ? k * i * a ** (i - 1) : 0), 0); if (!m) continue; const x = a - y / m; if (!ok10(x) || abs(x) > 6 || y > 60) continue;
    const [lo, hi] = room(r, Math.min(a, x) - .5, Math.max(a, x) + .5, 6); if (hi - lo > 10 || !inside(x, lo, hi) || Array.from({ length: 41 }, (_, i) => at(c, lo + (hi - lo) * i / 40)).some(v => v < -1e-9)) continue;
    if (Math.max(at(c, lo), at(c, hi)) > 6 * y) continue; return Q({ f: c, plain: true, lo, hi, ans: x, tex: `y=${polyTex(c)}`, sub: `x=${a}\\t{에서 접선이 }x\\t{축과 만나는 곳}`, work: `${a}-\\frac{${y}}{${m}}=${nice(x)}`.replace(/-\\frac\{(\d+)\}\{-(\d+)\}/, '+\\frac{$1}{$2}'), lines: [[x, 0, a + (a - x) * .25, y * 1.25]] });
  }
}
function mean(r, lv) {
  for (;;) {
    if (lv && r() < .5) { // 평균변화율이 정해졌을 때 끝점
      const cub = r() < .5, p = r.int(-3, 4), c = cub ? [0, p, 0, 1] : [0, p, r.pick([1, 1, 2])], a = r.int(0, 2), b = a + r.int(1, cub ? 3 : 5), m = (at(c, b) - at(c, a)) / (b - a), hi = b + r.int(1, 4);
      if (m <= 0) continue; return Q({ f: c, loose: true, lo: a, hi, ans: b, tex: `f(x)=${polyTex(c)}`, sub: `[${a},b]\\t{의 평균변화율 }${m}`, read: 'b', work: `\\frac{f(${b})-f(${a})}{${b}-${a}}=${m}`.replace(/-0\}/, '}'), lines: [[a, at(c, a), b, at(c, b)]] });
    }
    let c, a, b, x;
    if (lv === 0 || r() < .35) { c = [r.int(-3, 3), r.int(-5, 5), r.pick([1, 1, 2, -1])]; a = r.int(-3, 2); b = a + r.int(2, 7); x = (a + b) / 2; }
    else { const s = r.int(-1, 1), k = r.int(1, 2), up = r() < .5; c = [s ? 0 : r.int(-2, 2), 3 * s * s + r.int(-3, 3), -3 * s, 1]; a = up ? s - k : s - 2 * k; b = up ? s + 2 * k : s + k; x = up ? s + k : s - k; }
    const m = (at(c, b) - at(c, a)) / (b - a), y = at(c, x), [lo, hi] = [a - r.int(0, 2), b + r.int(0, 2)], w = (b - a) * .3; if (!inside(x, a, b)) continue;
    return Q({ f: c, loose: true, lo, hi, ans: x, tex: `f(x)=${polyTex(c)}`, sub: `[${a},${b}]\\t{에서 평균값 정리의 }c`, read: 'c', work: `\\frac{f(${b})-f(${pn(a)})}{${b}-${pn(a)}}=${nice(m)}=f'(${nice(x)})`.replace(`-(${a})`, `+${-a}`).replace(`f((${a}))`, `f(${a})`), lines: [[a, at(c, a), b, at(c, b)], [x - w, y - m * w, x + w, y + m * w]] });
  }
}
function coaster(r, lv) { // 기울기 m 인 레일을 잇는 자리
  for (;;) {
    let c, x, lo; if (lv === 0) { c = [r.int(0, 4), r.int(-4, 4), r.pick([1, 1, -1])]; x = r.int(-2, 5); lo = -9; } else if (lv === 1) { c = [r.int(0, 4), r.int(-6, 6), r.pick([1, 2, -1, -2])]; x = r.int(-4, 9) / 2; lo = -9; } else { const s = r.int(0, 1); c = [r.int(0, 3), r.int(-6, 6), -3 * s, 1]; x = s + r.int(1, 3); lo = s; }
    const m = c.reduce((t, k, i) => t + (i ? k * i * x ** (i - 1) : 0), 0); if (abs(m) > 30) continue; let hi; if (lo === -9) [lo, hi] = room(r, x - 1, x + 1, 7); else hi = lo + 5; if (!inside(x, lo, hi)) continue; const y = at(c, x), w = (hi - lo) * .28, d = c.map((k, i) => k * i).slice(1);
    return Q({ f: c, loose: true, lo, hi, ans: x, tex: `y=${polyTex(c)}`, sub: `\\t{기울기 }${m}\\t{인 레일을 잇는 자리}`, work: `y'=${polyTex(d)}=${m}`, lines: [[x - w * .4, y - m * w * .4, x + w, y + m * w]] });
  }
}
function ratio(r, lv) { // (x-a)²(x-b) 의 1:2 비
  for (;;) {
    const a = r.int(-4, 5), d = r.pick(lv ? [3, 6, -3, -6, 1.5, 4.5, -4.5] : [3, 6, -3, -6]), b = a + d; if (!(abs(b * 2) % 1 === 0) || (lv < 2 && b % 1) || abs(b) > 9) continue;
    const type = lv === 0 ? 'turn' : lv === 1 ? r.pick(['turn', 'bend']) : r.pick(['turn', 'bend', 'again', 'again']), f = v => (v - a) ** 2 * (v - b), e = a + d * 2 / 3, i = a + d / 3; if (type !== 'again' && b % 1) continue;
    const ans = type === 'turn' ? e : type === 'bend' ? i : b, [lo, hi] = room(r, Math.min(a, b) - .6, Math.max(a, b) + .6, 7); if (!inside(ans, lo, hi) || hi - lo > 10) continue;
    const lim = 1.4 * abs(f(e)), top = v => Math.max(-lim, Math.min(lim, f(v))) + lim, step = (hi - lo) / 40, lines = Array.from({ length: 40 }, (_, i) => [lo + i * step, top(lo + i * step), lo + (i + 1) * step, top(lo + (i + 1) * step)]).filter(l => (l[1] || l[3]) && (l[1] < 2 * lim || l[3] < 2 * lim)), kind = 'stick', fx = `f(x)=${sq(a)}${par(b)}`;
    if (type === 'again') return Q({ kind, lo, hi, ans, tex: `\\t{삼차함수의 두 극점 }x=${nice(Math.min(a, e))},\\,${nice(Math.max(a, e))}`, sub: `x=${a}\\t{일 때와 높이가 같은 다른 곳}`, work: `${pn(e)}+\\frac{1}{2}(${nice(e)}-${pn(a)})=${nice(b)}`, lines });
    return Q({ kind, lo, hi, ans, tex: fx, sub: type === 'turn' ? `x=${a}\\t{ 말고 다른 극점}` : '\\t{변곡점의 }x\\t{좌표}', work: `${a}\\t{에서 }${b}\\t{ 쪽으로 }${type === 'turn' ? '2:1' : '1:2'}`, lines });
  }
}
const anti = c => [0, ...c.map((k, i) => k / (i + 1))], area = (c, a, b) => at(anti(c), b) - at(anti(c), a);
// c 의 근 z 를 지나면 부호가 바뀐다. |c| 를 a 부터 b 까지 적분
const covered = (c, zs, a, b) => { const P = [a, ...zs.filter(z => z > a && z < b), b]; let s = 0; for (let i = 1; i < P.length; i++) s += abs(area(c, P[i - 1], P[i])); return s; };
const asFrac = s => { for (const d of [1, 2, 3, 6]) if (abs(s * d - Math.round(s * d)) < 1e-9) return [Math.round(s * d), d]; return null; };
const split = (c, zs, b) => { const P = [0, ...zs.filter(z => z > 0 && z < b), b]; return P.slice(1).map((q, i) => { const [n, d] = asFrac(abs(area(c, P[i], q))) ?? [0, 1]; return fracTex(n, d); }).join('+'); };
function between(r, lv) {
  for (;;) {
    let c, zs = [], tex; const b = r.int(1, 5);
    if (lv === 0) { const z = r.int(1, 3), k = r.pick([1, 2, 2]); c = [-k * z, k]; zs = [z]; tex = `y=${polyTex(c)}\\t{, }x\\t{축}`; }
    else if (lv === 1 && r() < .5 || lv === 2 && r() < .4) { const z = r.int(1, 3), k = r.pick([1, 3]); c = [0, -k * z, k]; zs = [z]; tex = `y=${polyTex(c)}\\t{, }x\\t{축}`; }
    else { const z = r.int(1, 3), w = r.int(0, 2) * -1, k = r.pick([1, 1, 3]), p = r.int(-2, 2), q = r.int(0, 3), D = [k * z * w, -k * (z + w), k]; c = D; zs = [z]; const g = [q, p], f = [D[0] + q, D[1] + p, k]; tex = `y=${polyTex(f)}\\t{, }y=${polyTex(g)}`; if (!g.some(Boolean)) continue; }
    const s = covered(c, zs, 0, b), F = asFrac(s); if (!F || F[1] > 3 || s < .5 || s > 40 || lv === 2 && b <= zs[0]) continue; const hi = Math.max(4, b + r.int(1, 3));
    return Q({ top: v => abs(at(c, v)), lo: 0, hi, ans: b, want: s, amount: x => covered(c, zs, 0, x), tex, sub: `x=0\\t{부터 사이의 넓이 }${fracTex(...F)}`, work: `\\t{넓이 }${split(c, zs, b)}\\t{ → }x=${b}`.replace('→', '이면') });
  }
}
function distance(r, lv) {
  for (;;) {
    const b = r.int(1, 6); let c, zs = [], tex; if (lv === 0 && r() < .4) { c = [r.int(0, 3), 2 * r.int(1, 2)]; } else if (lv < 2) { const z = r.int(1, 4), k = 2 * r.pick([1, 1, -1, 2]); c = [-k * z, k]; zs = [z]; } else { const z = r.int(1, 3), k = r.pick([3, -3]), w = r.pick([0, 0, z + r.int(1, 2)]); c = [k * z * w, -k * (z + w), k]; zs = [z, w].filter(Boolean); }
    const s = covered(c, zs, 0, b), F = asFrac(s); if (!F || F[1] > 2 || s < 1 || s > 70 || lv && b <= Math.min(...zs)) continue; const hi = Math.max(4, b + r.int(1, 3)); if (at(c, hi) === 0) continue;
    return Q({ top: v => abs(at(c, v)), lo: 0, hi, ans: b, want: s, amount: x => covered(c, zs, 0, x), read: 't', tex: `v(t)=${polyTex(c, 't')}`, sub: `\\t{출발해서 움직인 거리 }${fracTex(...F)}`, work: `\\t{거리 }${split(c, zs, b)}\\t{이면 }t=${b}` });
  }
}
// ── 대수 ──
function expGraph(r, lv) {
  for (;;) {
    const b = r.pick(lv ? [2, 3, 4, 9] : [2, 3]), inv = lv > 0 && r() < .35 && b < 4, p = lv ? r.int(-2, 3) : 0, q = lv ? r.int(-4, 5) : r.int(0, 3), e = b > 3 ? r.int(1, 5) / 2 : r.int(1, b === 2 ? 5 : 3), x = inv ? p - e : p + e, y = b ** e + q, f = v => b ** (inv ? p - v : v - p) + q; if (b > 3 && e * 2 % 2 === 0 && r() < .7) continue;
    const lo = inv ? Math.floor(x) - r.int(1, 2) : p - r.int(0, 2), hi = inv ? p + r.int(1, 3) : Math.ceil(x) + r.int(1, 2); if (hi - lo < 4 || hi - lo > 10 || !inside(x, lo, hi)) continue;
    const top = v => Math.min(f(v), (y - q) * 2.4 + q);
    return Q({ top, loose: true, lo, hi, ans: x, tex: `y=${inv ? `(\\frac{1}{${b}})` : b}^{${sh(p)}}${tail(q)}`, sub: `\\t{높이가 }${nice(y)}\\t{인 자리}`, work: `${inv ? `(\\frac{1}{${b}})` : b}^{${sh(p)}}=${b ** e}`, lines: [[lo, y, hi, y]] });
  }
}
function logGraph(r, lv) {
  for (;;) {
    const b = r.pick(lv ? [2, 3, 4, 5] : [2, 3]), e = r.int(lv ? -1 : 1, b === 2 ? 3 : 2), p = lv ? r.int(-3, 3) : 0, q = lv ? r.int(-3, 3) : 0, half = lv && b === 4 && r() < .6 ? .5 : 0, E = e + half, x = p + b ** E; if (!ok10(x) || x > 14 || x < -2) continue; const lo = p, hi = Math.max(lo + 4, Math.ceil(x) + r.int(1, 4)); if (hi - lo > 14 || !inside(x, lo, hi)) continue; const y = E + q, f = v => Math.log(Math.max(v - p, 1e-9)) / Math.log(b) + q, low = Math.min(y, q) - 1.3;
    return Q({ top: v => Math.max(low, f(v)), loose: true, lo, hi, step: .1, ans: x, tex: `y=\\log_{${b}}${par(p)}${tail(q)}`, sub: `\\t{높이가 }${nice(y)}\\t{인 자리}`, work: `${sh(p)}=${b}^{${nice(E)}}=${nice(b ** E)}`, lines: [[lo, y, hi, y]] });
  }
}
function triangle(r, lv) {
  for (;;) {
    if (r() < (lv ? .6 : .5)) { // 코사인법칙: 두 변과 끼인각
      const b = r.int(2, 9), c = r.int(2, 9); if (b === c) continue; const o = r.pick(lv ? [['60°', 1, 2], ['120°', -1, 2], [0, 1, 4], [0, 1, 3], [0, 2, 3], [0, 3, 4], [0, -1, 4], [0, -1, 3], [0, 3, 5], [0, 1, 5], [0, -1, 5]] : [['60°', 1, 2], ['120°', -1, 2], ['90°', 0, 1], [0, 1, 3], [0, 1, 4], [0, 3, 4], [0, 2, 3]]), a2 = b * b + c * c - 2 * b * c * o[1] / o[2], a = S(a2); if (a % 1) continue; const [lo, hi] = [0, Math.max(6, a + r.int(2, 6))];
      return Q({ kind: 'stick', lo, hi, ans: a, read: 'a', tex: `b=${b},\\,c=${c},\\,${o[0] ? `A=${o[0]}` : `\\cos A=${fracTex(o[1], o[2])}`}`, sub: '\\t{변 }a\\t{의 길이}', work: `a^{2}=${b * b}+${c * c}-${2 * b * c}\\times${o[1] < 0 ? `(${fracTex(o[1], o[2])})` : fracTex(o[1], o[2])}=${a2}` });
    }
    const N = { 30: ['\\frac{1}{2}', 1, 1], 45: ['\\frac{\\sqrt{2}}{2}', 1, 2], 60: ['\\frac{\\sqrt{3}}{2}', 1, 3], 90: ['1', 2, 1], 120: ['\\frac{\\sqrt{3}}{2}', 1, 3], 135: ['\\frac{\\sqrt{2}}{2}', 1, 2], 150: ['\\frac{1}{2}', 1, 1] }; // sin = n√m / 2
    if (r() < .4 || lv === 0) { const R = r.int(2, 9), A = r.pick([30, 45, 60, 150, 135, 120]), m = N[A][2], a = R, RT = m === 1 ? 1 : m; // 2R sinA, R = k√m/m 꼴을 피하고 R=k√m 이면 a=km
      const k = r.int(2, m === 1 ? 9 : 4), len = m === 1 ? k : k * m; if (len > 12) continue; const hi = Math.max(6, len + r.int(2, 6)); return Q({ kind: 'stick', lo: 0, hi, ans: len, read: 'a', tex: `R=${k}${m === 1 ? '' : `\\sqrt{${m}}`},\\,A=${deg(A)}`, sub: '\\t{외접원의 반지름 }R\\t{일 때 변 }a', work: `a=2R\\sin A=2\\times${k}${m === 1 ? '' : `\\sqrt{${m}}`}\\times${N[A][0]}=${len}` }); }
    const [p, q] = [r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4]]), r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4]])], a = r.int(2, 9), b = a * q[0] * p[1] / q[1] / p[0]; if (!ok10(b) || b === a || b > 13 || b < 1) continue; const hi = Math.max(6, Math.ceil(b) + r.int(2, 6));
    return Q({ kind: 'stick', lo: 0, hi, ans: b, read: 'b', tex: `a=${a},\\,\\sin A=${fracTex(...p)},\\,\\sin B=${fracTex(...q)}`, sub: '\\t{변 }b\\t{의 길이}', work: `${a}\\t{ ÷ }${fracTex(...p)}\\times${fracTex(...q)}=${nice(b)}` });
  }
}
// ── 기하 ──
function parabola(r, lv) {
  for (;;) {
    const p = r.pick(lv ? [1, 2, 3, 4, 1.5, 2.5, .5, -1, -2, -3, -1.5] : [1, 2, 3, 4, 5, 1.5, 2.5]), h = lv > 1 ? r.int(-3, 3) : 0, f = v => S(Math.max(0, 4 * p * (v - h))), eq = `y^{2}=${4 * p}${par(h)}`.replace('=1(', '=(').replace('=-1(', '=-('), far = lv > 0 && p > 0 && r() < .5;
    if (far) { const d = p + r.int(1, 6), x = h + d - p, [lo, hi] = [h - r.int(0, 2), Math.ceil(x) + r.int(1, 4)]; if (!inside(x, lo, hi) || hi - lo > 12) continue; const F = h + p; return Q({ top: f, plain: true, lo, hi, ans: x, tex: eq, sub: `\\t{초점까지 거리가 }${nice(d)}\\t{인 점의 }x`, work: `x${sign(p - h) === '+0' ? '' : sign(p - h)}=${nice(d)}`, lines: [[F, 0, x, f(x)]] }); }
    const x = h + p, [lo, hi] = p > 0 ? [h - r.int(0, 2), Math.max(h + 4, Math.ceil(x) + r.int(1, 4))] : [Math.min(h - 4, Math.floor(x) - r.int(1, 4)), h + r.int(0, 2)]; if (!inside(x, lo, hi)) continue;
    return Q({ top: f, plain: true, lo, hi, ans: x, tex: eq, sub: '\\t{초점의 }x\\t{좌표}', work: `4p=${4 * p},\\,p=${nice(p)}${h ? `,\\,${h}${sign(p)}=${nice(x)}` : ''}`, lines: [[x, 0, x, f(x)]] });
  }
}
const den = (a2, h, x = 'x') => a2 === 1 ? sq(h, x) : `\\frac{${sq(h, x)}}{${a2}}`;
function ellipse(r, lv) {
  for (;;) {
    const a = r.int(2, 8), c = r.int(1, a - 1), b2 = a * a - c * c, h = lv > 1 && r() < .6 ? r.int(-2, 2) : 0, s = r.pick([1, -1]), top = v => S(Math.max(0, b2 * (1 - ((v - h) / a) ** 2))), m = r.int(0, 1), lo = h - a - m, hi = h + a + r.int(0, 1);
    if (lv && r() < .45) { const ans = h + s * a; if (h || a < 3) continue; const L = -a - r.int(1, 3), R = a + r.int(1, 3); return Q({ kind: 'stick', lo: L, hi: R, ans, tex: `F(${c},0),\\,F'(${-c},0)`, sub: `\\t{거리의 합 }${2 * a}\\t{인 타원의 ${s > 0 ? '오른쪽' : '왼쪽'} 끝}`, work: `2a=${2 * a},\\,a=${a}` }); }
    return Q({ top, plain: true, lo, hi, ans: h + s * c, tex: `${den(a * a, h)}+${den(b2, 0, 'y')}=1`, sub: `\\t{${s > 0 ? '오른쪽' : '왼쪽'} 초점의 }x\\t{좌표}`, work: `c^{2}=${a * a}-${b2}=${c * c}${h ? `,\\,x=${h}${sign(s * c)}` : `,\\,x=${s * c}`}`, lines: [[h - c, 0, h, S(b2)], [h, S(b2), h + c, 0]] });
  }
}
function hyperbola(r, lv) {
  for (;;) {
    const c = r.int(2, 8), a = r.int(1, c - 1), b2 = c * c - a * a, h = lv > 1 && r() < .5 ? r.int(-2, 2) : 0, s = r.pick([1, -1]), top = v => S(Math.max(0, b2 * (((v - h) / a) ** 2 - 1))), lo = h - c - r.int(1, 2), hi = h + c + r.int(1, 2);
    if (lv && r() < .45) { if (h || c < 3) continue; return Q({ kind: 'stick', lo, hi, ans: s * a, tex: `F(${c},0),\\,F'(${-c},0)`, sub: `\\t{거리의 차 }${2 * a}\\t{인 쌍곡선의 ${s > 0 ? '오른쪽' : '왼쪽'} 꼭짓점}`, work: `2a=${2 * a},\\,a=${a}` }); }
    return Q({ top, plain: true, lo, hi, ans: h + s * c, tex: `${den(a * a, h)}-${den(b2, 0, 'y')}=1`, sub: `\\t{${s > 0 ? '오른쪽' : '왼쪽'} 초점의 }x\\t{좌표}`, work: `c^{2}=${a * a}+${b2}=${c * c}${h ? `,\\,x=${h}${sign(s * c)}` : `,\\,x=${s * c}`}`, lines: [[h + s * c, 0, h + s * c, top(h + s * c)]] });
  }
}
function conicTangent(r, lv) {
  for (;;) {
    let x1 = r.int(1, 6), y1 = r.int(1, 6), ans, tex, top, work;
    if (r() < (lv ? .35 : .6)) { const k = y1 * y1 / x1; if (k % 1 || k > 20) continue; ans = -x1; tex = `y^{2}=${k === 1 ? '' : k}x`; top = v => S(Math.max(0, k * v)); work = `${y1}y=${k / 2 === 1 ? '' : fracTex(k, 2)}(x+${x1}),\\,x=${-x1}`; }
    else { const B = r.pick(lv ? [1, 2, 3, 4, -1, -2, -3] : [1, 2, 3]), K = x1 * x1 + B * y1 * y1; if (K <= 0) continue; ans = K / x1; tex = `x^{2}${B < 0 ? '-' : '+'}${abs(B) === 1 ? '' : abs(B)}y^{2}=${K}`; top = v => S(Math.max(0, (K - v * v) / B)); work = `${x1 === 1 ? '' : x1}x${B < 0 ? '-' : '+'}${abs(B * y1) === 1 ? '' : abs(B * y1)}y=${K},\\,x=${nice(ans)}`; }
    if (!ok10(ans) || ans > 13 || abs(ans - x1) < .5) continue; const [lo, hi] = room(r, Math.min(ans, x1) - .6, Math.max(ans, x1) + .6, 7); if (hi - lo > 14 || !inside(ans, lo, hi)) continue; const cap = y1 * 2.2, e = (x1 - ans) * .3;
    return Q({ top: v => Math.min(cap, top(v)), plain: true, lo, hi, ans, tex, sub: `(${x1},${y1})\\t{에서 접선이 }x\\t{축과 만나는 곳}`, work, lines: [[ans, 0, x1 + e, y1 * 1.3]] });
  }
}
function vectorLine(r, lv) {
  for (;;) {
    const x0 = r.int(-4, 5), y0 = r.pick([1, 2, 3, 4, 5, 6]), u = r.int(-4, 4), v = r.pick([1, 2, 3, -1, -2, -3]); if (!u || gcd(u, v) > 1) continue; let tex, ans, work;
    if (lv === 2 && r() < .5) { ans = x0 + v * y0 / u; tex = `(${u},${v})\\cdot(${sh(x0)},${sh(y0, 'y')})=0`; work = `${u}(x${tail(-x0)})${sign(-v * y0)}=0`; } // 법선벡터 (u,v)
    else { const t = -y0 / v; ans = x0 + u * t; if (lv && r() < .5) { tex = `\\frac{${sh(x0)}}{${u}}=\\frac{${sh(y0, 'y')}}{${v}}`; work = `\\frac{${sh(x0)}}{${u}}=${fracTex(-y0, v)}`; } else { tex = `(x,y)=(${x0},${y0})+t(${u},${v})`; work = `t=${fracTex(-y0, v)},\\,x=${x0}${sign(u)}\\times${t < 0 ? `(${fracTex(-y0, v)})` : fracTex(-y0, v)}`; } }
    if (!ok10(ans) || abs(ans) > 9) continue; const [lo, hi] = room(r, Math.min(ans, x0) - .6, Math.max(ans, x0) + .6, 7); if (hi - lo > 13 || !inside(ans, lo, hi)) continue;
    return Q({ kind: 'stick', lo, hi, ans, tex, sub: '\\t{직선이 }x\\t{축과 만나는 곳}', work, lines: [[ans, 0, x0, y0]] });
  }
}
const TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13]], BOX = [[1, 2, 2, 3], [2, 1, 2, 3], [2, 3, 6, 7], [3, 6, 2, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 4, 4, 6], [4, 2, 4, 6], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [6, 2, 3, 7], [4, 1, 8, 9], [6, 3, 6, 9]];
function threePerp(r, lv) {
const L = n => `\\overline{${n}}`; let ans, tex, work, rd;
  if (lv === 0 || r() < .3) { const [a, b, c] = r.pick(TRI); if (lv && r() < .6) { ans = b; rd = 'HQ'; tex = `${L('PH')}=${a},\\,${L('PQ')}=${c}`; work = `${c}^{2}-${a}^{2}=${b * b}`; } else { ans = c; rd = 'PQ'; tex = `${L('PH')}=${a},\\,${L('HQ')}=${b}`; work = `${a}^{2}+${b}^{2}=${c * c}`; } }
  else { const [a, b, c, d] = r.pick(BOX); if (r() < .4) { ans = b; rd = 'HQ'; tex = `${L('PH')}=${a},\\,${L('QR')}=${c},\\,${L('PR')}=${d}`; work = `${d}^{2}-${c}^{2}-${a}^{2}=${b * b}`; } else { ans = d; rd = 'PR'; tex = `${L('PH')}=${a},\\,${L('HQ')}=${b},\\,${L('QR')}=${c}`; work = `${a}^{2}+${b}^{2}+${c}^{2}=${d * d}`; } }
  return Q({ kind: 'stick', lo: 0, hi: Math.max(6, ans + r.int(2, 6)), ans, read: L(rd), tex, sub: `H,Q\\t{는 수선의 발${rd === 'PQ' || tex.includes('PQ') ? '' : ', }R\\t{은 }l\\t{ 위'}, }${L(rd)}\\t{의 길이}`, work });
}
function shadow(r, lv) {
  for (;;) {
    const COS = { 30: [3, '\\frac{\\sqrt{3}}{2}'], 45: [2, '\\frac{\\sqrt{2}}{2}'], 60: [1, '\\frac{1}{2}'] }, t = r(), wide = r() < .4, what = wide ? '넓이' : '길이'; let ans, L, th, tex, work;
    if (lv === 0 || t < .4) { const A = r.pick([30, 45, 60]), [m, c] = COS[A], k = r.int(2, 12); L = k * S(m); ans = k * m / 2; if (ans > 14 || ans < 1) continue; th = A * Math.PI / 180; const l = `${k}${m > 1 ? `\\sqrt{${m}}` : ''}`; tex = `\\t{${what} }${l},\\,\\theta=${A}°`; work = `${l}\\times${c}=${nice(ans)}`; }
    else { const [p, q, s] = r.pick([[3, 5, 4], [4, 5, 3], [1, 2, 0], [1, 3, 0], [2, 3, 0], [3, 4, 0], [5, 13, 12], [12, 13, 5]]), sine = lv > 1 && s && r() < .6, k = r.int(1, 4) / (q === 13 ? 2 : 1), n = sine ? s : p; L = k * q * (q < 4 ? 2 : 1); ans = L * n / q; if (!ok10(ans) || L % 1 || ans > 14) continue; th = Math.acos(n / q); tex = `\\t{${what} }${L},\\,\\${sine ? 'sin' : 'cos'}\\theta=\\frac{${p}}{${q}}`; work = `${L}\\times\\frac{${n}}{${q}}=${nice(ans)}`; }
    const hi = Math.max(5, Math.ceil(ans) + r.int(2, 5)); return Q({ kind: 'stick', lo: 0, hi, ans, tex, sub: `\\t{바닥에 비친 그림자의 ${what}}`, work, ...(wide ? {} : { lines: [[0, 0, ans, L * Math.sin(th)], [ans, L * Math.sin(th), ans, 0]] }), read: '' });
  }
}
function sphere(r, lv) {
  for (;;) {
    const a = r.int(-4, 4), b = r.int(lv ? 0 : 1, 4) * r.pick([1, -1]), c = r.int(0, lv ? 4 : 1) * r.pick([1, -1]), k = r.int(1, 5), s = r.pick([1, -1]), R2 = k * k + b * b + c * c, ans = a + s * k; if (!b && !c || (lv > 1 && !a)) continue; const [lo, hi] = room(r, a - k - .6, a + k + .6, 7); if (abs(lo) > 11 || hi > 11) continue; let tex;
    if (lv > 1 && r() < .6) { const d = a * a + b * b + c * c - R2; tex = `x^{2}+y^{2}+z^{2}${[[a, 'x'], [b, 'y'], [c, 'z']].filter(q => q[0]).map(([v, x]) => (v > 0 ? '-' : '+') + 2 * abs(v) + x).join('')}${tail(d)}=0`; } else tex = `${sq(a)}+${sq(b, 'y')}+${sq(c, 'z')}=${R2}`;
    return Q({ kind: 'stick', lo, hi, ans, tex: tex.replace(/([xyz])\^\{2\}/g, '$1^{2}'), sub: `x\\t{축과 만나는 ${s > 0 ? '오른쪽' : '왼쪽'} 점의 }x`, work: `${sq(a)}=${R2}-${b * b + c * c}=${k * k}`, lines: Array.from({ length: 24 }, (_, i) => { const p = Math.PI * i / 24, q = Math.PI * (i + 1) / 24; return [a + k * Math.cos(p), k * Math.sin(p), a + k * Math.cos(q), k * Math.sin(q)]; }) });
  }
}
// ── 확률과 통계 ──
const Z = [[.5, .1915], [1, .3413], [1.5, .4332], [2, .4772]], NS = [4, 9, 16, 25, 36, 64, 100];
const phi = z => { const t = 1 / (1 + .2316419 * abs(z)), d = .3989422804 * Math.exp(-z * z / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
const spread = r => { for (;;) { const n = r.pick(NS), q = S(n), s = r.pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]); const e = s / q; if (e * 2 % 1 === 0 && e >= .5 && e <= 5) return [n, s, e]; } };
function sampleMean(r, lv) {
  const [n, s, e] = spread(r), m = r.int(6, 20) * 5, [z, t] = r.pick(lv ? Z : [Z[1], Z[3]]), up = r() < .5, right = r() < .5, p = right === up ? .5 - t : .5 + t, ans = m + (up ? z : -z) * e;
  return Q({ kind: 'bell', m, s: e, lo: m - 3 * e, hi: m + 3 * e, step: e / 20, ans, want: p, right, table: true, digits: 4, read: '', tex: `P(\\overline{X}${right ? '\\ge ' : '\\le '}\\sq)=${p.toFixed(4)}`, sub: `\\t{모집단 }N(${m},${s}^{2})\\t{에서 }n=${n}`, amount: x => right ? 1 - phi((x - m) / e) : phi((x - m) / e), work: `${m}${up ? '+' : '-'}${nice(z)}\\times\\frac{${s}}{\\sqrt{${n}}}=${nice(ans)}` });
}
function interval(r, lv) {
  const [n, s, e] = spread(r), m = r.int(6, 20) * 5, wide = lv > 0 && r() < .5, z = wide ? 2.58 : 1.96, step = (wide ? .06 : .07) * e, K = (wide ? 52 : 40) + r.int(0, 26), K2 = (wide ? 52 : 40) + r.int(0, 26), up = r() < .5, ans = m + (up ? z : -z) * e;
  return Q({ kind: 'bell', m, s: e, lo: m - K * step, hi: m + K2 * step, step, off: true, ans, plain: true, right: up, read: '', tex: `\\overline{x}=${m},\\,\\sigma=${s},\\,n=${n}`, sub: `\\t{신뢰도 }${wide ? 99 : 95}\\t{% 신뢰구간의 ${up ? '오른쪽' : '왼쪽'} 끝}`, note: `P(|Z|\\le ${z})=${wide ? .99 : .95}`, work: `${m}${up ? '+' : '-'}${z}\\times\\frac{${s}}{\\sqrt{${n}}}=${nice(ans)}` });
}
const u = (subject, id, title, make) => ({ id, subject, title, make });
export const MORE_CUT = [
  u('미적분Ⅰ', 'middle', '사잇값 정리', middle), u('미적분Ⅰ', 'tangent', '접선의 방정식', tangent), u('미적분Ⅰ', 'mean', '평균값 정리', mean), u('미적분Ⅰ', 'coaster', '롤러코스터 설계', coaster), u('미적분Ⅰ', 'ratio', '삼차함수와 이차함수의 비율', ratio), u('미적분Ⅰ', 'between', '정적분과 넓이', between), u('미적분Ⅰ', 'distance', '속도와 이동거리', distance),
  u('대수', 'exp_graph', '지수함수의 그래프', expGraph), u('대수', 'log_graph', '로그함수와 역함수', logGraph), u('대수', 'triangle', '사인법칙과 코사인법칙', triangle),
  u('기하', 'parabola', '포물선', parabola), u('기하', 'ellipse', '타원', ellipse), u('기하', 'hyperbola', '쌍곡선', hyperbola), u('기하', 'conic_tangent', '이차곡선의 접선', conicTangent), u('기하', 'vector_line', '벡터로 나타낸 직선', vectorLine), u('기하', 'three_perp', '삼수선 정리', threePerp), u('기하', 'shadow', '정사영', shadow), u('기하', 'sphere', '구의 방정식', sphere),
  u('확률과 통계', 'sample_mean', '표본평균의 분포', sampleMean), u('확률과 통계', 'interval', '모평균의 추정', interval),
];
