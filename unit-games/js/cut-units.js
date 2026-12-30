// 「딱 잘라」 문제. 답은 언제나 칼을 놓을 자리(ans) 하나다.
import { polyTex, fracTex, piTex, at, gcd } from './kit.js';

const anti = c => [0, ...c.map((k, i) => k / (i + 1))];
const area = (c, a, b) => at(anti(c), b) - at(anti(c), a);
const nice = x => String(Math.round(x * 1e4) / 1e4);

// ∫ f(x)dx 가 정해진 넓이가 되는 위끝을 찾는다
function integral(r, lv) {
  for (;;) {
    let c, a = 0, b;
    if (lv === 0) { c = r.pick([[0, 2], [0, 4], [r.int(3, 7)], [0, 6]]); b = r.int(1, 5); }
    else if (lv === 1) { c = r.pick([[r.int(1, 4), 2], [0, 0, 3], [r.int(1, 3), 4], [0, r.pick([2, 4, 6])]]); b = c.length < 3 && !(c[0] && c[1]) && r() < .7 ? r.int(1, 5) + .5 : r.int(1, 5); }
    else { c = r.pick([[0, 2, 3], [r.int(1, 3), 0, 3], [r.int(1, 5), 2], [2 * r.int(5, 8), -2], [0, 0, 3]]); a = r.int(0, 2); b = a + r.int(1, 4); }
    const hi = Math.max(a + 5, Math.ceil(b) + r.int(1, 4)), S = area(c, a, b);
    if (S < 2 || S > 130 || S * 2 % 1 || [a, b, hi].some(x => at(c, x) < 0) || at(c, hi) <= 0) continue;
    const F = polyTex(c), P = anti(c).map(x => x);
    return { kind: 'curve', f: c, lo: a, hi, step: .1, ans: b, want: S, tex: `\\int_{${a}}^{\\sq}${c.filter(Boolean).length > 1 ? `(${F})` : F}\\,dx=${nice(S)}`, label: `y=${F}`, read: 'x',
      amount: x => area(c, a, x), work: `[${polyTexQ(P)}]_{${a}}^{${nice(b)}}=${nice(S)}` };
  }
}
// 계수가 분수일 수 있는 식
function polyTexQ(c) { let o = ''; for (let i = c.length - 1; i > 0; i--) { const k = c[i]; if (!k) continue; const s = k < 0 ? '-' : o ? '+' : '', a = Math.abs(k), q = [1, 2, 3, 4].find(d => Math.abs(a * d - Math.round(a * d)) < 1e-9), t = a === 1 ? '' : fracTex(Math.round(a * q), q); o += s + t + (i === 1 ? 'x' : `x^{${i}}`); } return o; }

// 정규분포표를 거꾸로 읽어 경계를 찾는다
export const TABLE = [[.5, .1915], [1, .3413], [1.5, .4332], [2, .4772]];
const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989422804 * Math.exp(-z * z / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
function normal(r, lv) {
  const [s, m] = r.pick([[2, r.int(4, 15) * 5], [4, r.int(6, 15) * 5], [5, r.int(6, 16) * 5], [10, r.int(5, 12) * 10], [8, r.int(8, 15) * 5]]);
  const [z, t] = r.pick(lv ? TABLE : TABLE.slice(1).filter(x => x[0] !== 1.5)), up = r() < .5, right = lv > 0 && r() < .5, sign = up ? 1 : -1;
  const p = right === up ? .5 - t : .5 + t;
  return { kind: 'bell', m, s, lo: m - 3 * s, hi: m + 3 * s, step: s / 20, ans: m + sign * z * s, want: p, right, table: true, read: 'x',
    tex: `P(X${right ? '\\ge ' : '\\le '}\\sq)=${p.toFixed(4)}`, label: `N(${m},${s}^{2})`, amount: x => right ? 1 - phi((x - m) / s) : phi((x - m) / s), digits: 4,
    work: `${m}${up ? '+' : '-'}${nice(z)}\\times ${s}=${nice(m + sign * z * s)}` };
}
// 호의 길이나 넓이로 중심각을 되짚는다. 단위는 π/12
function radian(r, lv) {
  for (;;) {
    const k = r.int(2, 21), rad = r.pick(lv ? [3, 4, 6, 8, 12] : [4, 6, 12]);
    if (k % 6 === 0 && r() < .6) continue;
    const type = lv === 0 ? r.pick(['deg', 'arc']) : lv === 1 ? r.pick(['arc', 'arc', 'area']) : r.pick(['arc', 'area', 'area']);
    const [n, d] = type === 'arc' ? [k * rad, 12] : [k * rad * rad, 24]; if (type !== 'deg' && d / gcd(n, d) > (lv > 1 ? 3 : 1)) continue;
    const base = { kind: 'round', lo: 0, hi: 2, step: 1 / 60, ans: k / 12, rad, read: 'θ', label: type === 'deg' ? '' : `r=${rad}` };
    if (type === 'deg') return { ...base, rad: 0, want: k * 15, amount: x => x * 180, unit: '°', tex: `\\t{중심각 }${k * 15}\\t{°}`, work: `${k * 15}\\times\\frac{\\pi}{180}=${piTex(k, 12)}` };
    if (type === 'arc') return { ...base, want: n / d, amount: x => x * rad, unit: 'π', tex: `\\t{호의 길이 }${piTex(n, d)}`, work: `\\theta=${piTex(n, d)}\\t{ ÷ }${rad}=${piTex(k, 12)}` };
    return { ...base, want: n / d, amount: x => x * rad * rad / 2, unit: 'π', tex: `\\t{부채꼴 넓이 }${piTex(n, d)}`, work: `\\frac{1}{2}\\times ${rad * rad}\\times\\theta=${piTex(n, d)}\\t{ 에서 }\\theta=${piTex(k, 12)}` };
  }
}
// 선분을 m : n 으로 나누는 점
function divide(r, lv) {
  for (;;) {
    const m = r.int(1, lv ? 5 : 3), n = r.int(1, lv ? 5 : 3); if (m === n || gcd(m, n) > 1) continue;
    const L = (m + n) * r.int(1, 3) / (lv > 1 && r() < .4 ? 2 : 1), A = r.int(-9, 4), B = A + L; if (L < 5 || L > 18 || B % 1) continue;
    const flip = lv > 0 && r() < .5, P = flip ? A + L * n / (m + n) : A + L * m / (m + n), x = lv > 1 && r() < .45;
    // flip 은 B 쪽부터 읽은 비, x 는 비례식을 곱으로 적은 꼴
    const t = x ? `${flip ? n : m}\\,\\overline{PB}=${flip ? m : n}\\,\\overline{AP}`.replace(/(?<!\d)1\\,/g, '') : flip ? `\\overline{BP}:\\overline{PA}=${m}:${n}` : `\\overline{AP}:\\overline{PB}=${m}:${n}`;
    const p = flip ? n : m, q = flip ? m : n;
    return { kind: 'stick', lo: A, hi: B, step: .1, ans: P, want: P, tex: t, label: '', read: 'x', amount: v => v, m: p, n: q, A, B, work: `\\frac{${p}\\times${pn(B)}+${q}\\times${pn(A)}}{${p}+${q}}=${fr(P)}` };
  }
}
const pn = v => v < 0 ? `(${v})` : v, fr = v => nice(v);

import { MORE_CUT } from './cut-more.js';
export const CUT_UNITS = [
  { id: 'definite_integral', subject: '미적분Ⅰ', title: '정적분의 계산', make: integral },
  { id: 'normal', subject: '확률과 통계', title: '정규분포', make: normal },
  { id: 'angle', subject: '대수', title: '호도법', make: radian },
  { id: 'internal', subject: '기하', title: '공간좌표와 내분점', make: divide },
  ...MORE_CUT,
];
