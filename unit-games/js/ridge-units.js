// 「안개 능선」 문제. 답은 방향을 바꿀 자리(events)다. 부호가 그대로인 자리는 kind:'pass'.
import { polyTex, at, mul, piTex, min } from './kit.js';

export const root = (a, x) => a === 0 ? x : `(${x}${a > 0 ? '-' : '+'}${Math.abs(a)})`;
export const factored = (p, rs, x) => { const m = new Map(); rs.forEach(r => m.set(r, (m.get(r) ?? 0) + 1)); const ks = [...m].sort((a, b) => (a[0] !== 0) - (b[0] !== 0)); return (p === 1 ? '' : p === -1 ? '-' : p) + ks.map(([a, n]) => root(a, x) + (n > 1 ? `^{${n}}` : '')).join(''); };
export const spread = (p, rs) => rs.reduce((c, a) => mul(c, [-a, 1]), [p]);
export const anti = c => [0, ...c.map((k, i) => k / (i + 1))];

// f′ 의 근 rs(중복 포함)와 최고차항 계수 p → 한 구간
export function section(p, rs, tex, o = {}) {
  const d = spread(p, rs), F = anti(d), u = [...new Set(rs)].sort((a, b) => a - b), eps = 1e-4;
  const events = u.map(x => { const l = Math.sign(at(d, x - eps)), r = Math.sign(at(d, x + eps)); return { x, kind: l === r ? 'pass' : l > 0 ? 'max' : 'min', next: r }; });
  const x0 = o.x0 ?? Math.floor(u[0] - (o.wide ? 2 : 1)), x1 = Math.ceil(u.at(-1) + (o.wide ? 2 : 1));
  return { tex, x0, x1, events, start: Math.sign(at(d, x0 + eps)), h: x => at(F, x), axis: o.axis ?? 'x' };
}
export const distinct = (r, n, a, b, gap = 1) => { for (;;) { const s = Array.from({ length: n }, () => r.int(a, b)).sort((x, y) => x - y); if (s.every((x, i) => !i || x - s[i - 1] > gap - 1e-9)) return s; } };

function slope(r, lv, n) {
  const sgn = r() < .5 ? 1 : -1;
  if (lv === 0) { const rs = distinct(r, 2, -3, 3); return section(sgn, rs, `f'(x)=${factored(sgn, rs, 'x')}`); }
  if (n === 3 || (lv === 3 && r() < .4)) { const [a, b] = distinct(r, 2, -3, 3), rs = r() < .5 ? [a, a, b] : [a, b, b]; return section(sgn, rs, `f'(x)=${factored(sgn, rs, 'x')}`); }
  if (lv === 1) { const rs = distinct(r, 2, -4, 4); if (rs[0] === -rs[1] && r() < .5) return slope(r, lv, n); return section(sgn, rs, `f'(x)=${polyTex(spread(sgn, rs))}`); }
  const t = r();
  if (t < .5) { let rs; do rs = distinct(r, 2, -3, 3); while ((rs[0] + rs[1]) % 2); const p = 3 * sgn; return section(p, rs, `f(x)=${polyTex(anti(spread(p, rs)))}`); }
  if (t < .75) { const rs = distinct(r, 3, -3, 4); return section(sgn, rs, `f'(x)=${factored(sgn, rs, 'x')}`); }
  if (r() < .5) { const a = r.int(1, 2), rs = [-a, 0, a]; return section(4 * sgn, rs, `f(x)=${polyTex(anti(spread(4 * sgn, rs)))}`); }
  const a = r.pick([-2, -1, 1, 2]), rs = [0, 0, a]; return section(12 * sgn, rs, `f(x)=${polyTex(anti(spread(12 * sgn, rs)))}`);
}
function motion(r, lv, n) {
  const sgn = r() < .5 ? 1 : -1, o = { axis: 't', x0: 0 };
  if (n === 3 || (lv === 3 && r() < .35)) { const [a, b] = distinct(r, 2, 1, 6), rs = r() < .5 ? [a, a, b] : [a, b, b]; return section(sgn, rs, `v(t)=${factored(sgn, rs, 't')}`, o); }
  if (lv === 0) { const rs = distinct(r, 2, 1, 6); return section(sgn, rs, `v(t)=${factored(sgn, rs, 't')}`, o); }
  if (lv === 1) { const rs = distinct(r, 2, 1, 6); return section(sgn, rs, `v(t)=${polyTex(spread(sgn, rs), 't')}`, o); }
  let rs; do rs = distinct(r, 2, 1, 6); while ((rs[0] + rs[1]) % 2); return section(3 * sgn, rs, `s(t)=${polyTex(anti(spread(3 * sgn, rs)), 't')}`, o);
}
function accumulate(r, lv, n) {
  const sgn = r() < .5 ? 1 : -1, wrap = (e, b) => `F(x)=\\int_{${b}}^{x}${e}\\,dt`, b = lv ? r.pick([0, 1, -1, 2]) : 0;
  if (n === 3 || (lv === 3 && r() < .4)) { const [a, c] = distinct(r, 2, -3, 3), rs = r() < .5 ? [a, a, c] : [a, c, c]; return section(sgn, rs, wrap(factored(sgn, rs, 't'), b)); }
  if (lv < 1) { const rs = distinct(r, 2, -3, 3); return section(sgn, rs, wrap(factored(sgn, rs, 't'), b)); }
  if (lv > 1 && r() < .4) { const rs = distinct(r, 3, -3, 4); return section(sgn, rs, wrap(factored(sgn, rs, 't'), b)); }
  const rs = distinct(r, 2, -4, 4); return section(sgn, rs, wrap(`(${polyTex(spread(sgn, rs), 't')})`, b));
}
// 꼭대기와 골짜기 사이는 언제나 반 주기
function wave(r, lv) {
  for (;;) {
    const P = r.pick(lv === 0 ? [4, 8] : lv === 1 ? [4, 6, 8, 12] : [3, 4, 5, 6, 8, 10]), fn = r.pick(['sin', 'cos']), A = r.int(1, 4) * (r() < .35 + lv * .1 ? -1 : 1), D = lv ? r.int(-3, 3) : 0, c = lv >= 2 && r() < .6 ? r.int(1, 2) : 0;
    const w = 2 * Math.PI / P, f = x => A * Math[fn](w * (x - c)) + D, q = P / 4, ex = []; for (let k = -4; k < 14; k++) { const x = c + (fn === 'sin' ? q : 0) + k * P / 2; if (x > 1e-9) ex.push(x); }
    if (ex[0] < .7) continue; const ev = ex.slice(0, P > 8 ? 2 : P > 5 ? 3 : 4).map(x => ({ x, kind: f(x) > D ? 'max' : 'min', next: f(x) > D ? -1 : 1 }));
    const in_ = (n, d) => { const t = piTex(n, d), arg = c ? `(x-${c})` : 'x'; return t.includes('frac') ? `${t}${arg}` : `${t} ${arg}`; };
    const co = A === 1 ? '' : A === -1 ? '-' : A;
    return { tex: `y=${co}\\${fn} ${in_(2, P)}${D ? (D > 0 ? '+' : '') + D : ''}`, x0: 0, x1: Math.floor((ev.at(-1).x + min(1.5, P / 2 - .25)) * 2) / 2, events: ev, start: Math.sign(f(.02) - f(0)), h: f, axis: 'x' };
  }
}
export const BASE_RIDGE = [
  { id: 'extreme', subject: '미적분Ⅰ', title: '극대와 극소', make: slope, up: '증가', down: '감소' },
  { id: 'motion', subject: '미적분Ⅰ', title: '속도와 가속도', make: motion },
  { id: 'integral_function', subject: '미적분Ⅰ', title: '정적분으로 정의된 함수', make: accumulate },
  { id: 'trig_graph', subject: '대수', title: '삼각함수의 그래프', make: wave },
];
