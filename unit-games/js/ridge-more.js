// 「안개 능선」 나머지 단원
import { polyTex, at, mul } from './kit.js';
import { section, distinct, factored, spread, anti, root } from './ridge-units.js';

const pol = (p, rs) => polyTex(spread(p, rs)), pick2 = (r, a, b) => { let rs; do rs = distinct(r, 2, a, b); while ((rs[0] + rs[1]) % 2); return rs; };
const cubicOf = (r, sgn, rs, k = 3) => { const c = anti(spread(k * sgn, rs)); c[0] = r.int(-3, 5); return c; };
function grow(r, lv, n) { // 증가와 감소
  const s = r() < .5 ? 1 : -1;
  if (lv === 0) { if (r() < .5) { const a = r.int(-2, 3), c = [r.int(-3, 5), -2 * a * s, s]; return section(2 * s, [a], `f(x)=${polyTex(c)}`, { wide: 1 }); } const rs = distinct(r, 2, -3, 3); return section(s, rs, `f'(x)=${factored(s, rs, 'x')}`); }
  if (n === 3 || lv === 3 && r() < .3) { const a = r.int(-2, 3); return section(3 * s, [a, a], `f(x)=${polyTex(cubicOf(r, s, [a, a]))}`, { wide: 1 }); }
  if (lv === 1) { if (r() < .5) { const rs = distinct(r, 2, -4, 4); return section(s, rs, `f'(x)=${pol(s, rs)}`); } const rs = pick2(r, -3, 3); return section(3 * s, rs, `f(x)=${polyTex(cubicOf(r, s, rs))}`); }
  if (r() < .5) { const [a, b] = distinct(r, 2, -3, 3), rs = r() < .5 ? [a, a, b] : [a, b, b]; return section(s, rs, `f'(x)=${factored(s, rs, 'x')}`); }
  const rs = pick2(r, -4, 4); return section(3 * s, rs, `f(x)=${polyTex(cubicOf(r, s, rs))}`);
}
function cubic(r, lv, n) {
  const s = lv ? r.pick([1, -1]) : 1;
  if (n === 3 || lv === 3 && r() < .3) { const a = r.int(-2, 3); return section(3 * s, [a, a], `y=${polyTex(cubicOf(r, s, [a, a]))}`, { wide: 1 }); }
  if (lv === 0) { const a = r.int(-2, 2) * 2 || 2, rs = r() < .5 ? [Math.min(0, a), Math.max(0, a)] : [-Math.abs(a) / 2, Math.abs(a) / 2]; return section(3, rs, `y=${polyTex(cubicOf(r, 1, rs))}`); }
  if (lv > 1 && r() < .35) { const a = r.int(-3, 2), b = a + 3 * r.pick([1, 1, 2]) , rs = [a, (a + 2 * b) / 3].sort((x, y) => x - y); return section(3 * s, rs, `y=${s < 0 ? '-' : ''}${a === 0 ? 'x' : root(a, 'x')}^{2}${root(b, 'x')}`); }
  const rs = pick2(r, -4, 4); return section(3 * s, rs, `y=${polyTex(cubicOf(r, s, rs))}`);
}
function quartic(r, lv, n) {
  const s = lv ? r.pick([1, 1, -1]) : 1;
  if (n === 3 || lv >= 2 && r() < .35) { const a = r.pick([-2, -1, 1, 2, 3, -3]), rs = [0, 0, a], c = anti(spread(12 * s, rs)); c[0] = r.int(-2, 4); return section(12 * s, rs, `y=${polyTex(c)}`); }
  let rs; if (lv === 0 || r() < .4) { const a = r.int(1, 3); rs = [-a, 0, a]; } else do rs = distinct(r, 3, -3, 3); while ((rs[0] + rs[1] + rs[2]) % 3 || rs.includes(0) && rs[0] === -rs[2] || anti(spread(4, rs)).some(k => Math.abs(k * 1 - Math.round(k)) > 1e-9 || Math.abs(k) > 60));
  const c = anti(spread(4 * s, rs)); c[0] = r.int(-2, 4); if (c.some(k => Math.abs(k - Math.round(k)) > 1e-9)) return quartic(r, lv, n); return section(4 * s, rs, `y=${polyTex(c.map(Math.round))}`);
}
// ── 방향이 없는 규칙(hop): 정한 자리에서만 누른다 ──
const area = (tex, xs, h, o) => { const x = xs.map(e => e.x), x0 = Math.floor(Math.min(...x) - 1), x1 = Math.ceil(Math.max(...x) + 1); return { tex, x0, x1, events: xs.sort((a, b) => a.x - b.x), start: 0, h, axis: 'x', ...o }; };
function continuity(r, lv, n) { // 분모가 0 이면 끊긴다. 분자만 0 인 곳은 그냥 지난다
  for (;;) {
    const k = lv === 0 ? r.int(1, 2) : 2, bad = distinct(r, k, -4, 4), up = []; let top = 1, tex;
    const free = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter(x => !bad.includes(x)), kind = lv === 0 ? r.pick(['one', 'num']) : lv === 1 ? r.pick(['num', 'cut', 'num']) : r.pick(['cut', 'num', 'quad', 'sq']);
    if (kind === 'num') up.push(r.pick(free)); if (kind === 'cut') up.push(r.pick(bad)); if (kind === 'quad') up.push(r.pick(bad), r.pick(free)); if (kind === 'sq') { const c = r.int(1, 4); const a = r.pick(free); up.push(a); void c; }
    const d = spread(1, bad), u = up.length ? spread(1, up) : [top = r.int(1, 3)], hidden = lv > 0 || k === 1; tex = `f(x)=\\frac{${polyTex(u)}}{${hidden ? polyTex(d) : factored(1, bad, 'x')}}`; if (lv > 1 && kind === 'sq') tex = `f(x)=\\frac{${polyTex(u)}}{${polyTex(d)}}`;
    const ev = [...bad.map(x => ({ x, kind: 'gap' })), ...up.filter(x => !bad.includes(x)).map(x => ({ x, kind: 'pass' }))]; if (Math.max(...ev.map(e => e.x)) - Math.min(...ev.map(e => e.x)) > 6) continue;
    const live = up.filter(x => !bad.includes(x)), den = bad.filter(x => !up.includes(x)), f = x => at(live.length ? spread(1, live) : [top], x) / (at(den.length ? spread(1, den) : [1], x) || 1e-9);
    return area(tex, ev, f, { gap: true, flat: true, trap: '값이 0일 뿐' });
  }
}
function smooth(r, lv) { // 꺾인 자리
  for (;;) {
    const a = r.int(-3, 3), b = r.int(-3, 3); if (a === b) continue; const ab = (x, q) => `|${q ?? (x === 0 ? 'x' : `x${x > 0 ? '-' : '+'}${Math.abs(x)}`)}|`, A = Math.abs, lo = Math.min(a, b), hi = Math.max(a, b), t = r();
    if (lv === 0) { if (t < .5) return area(`f(x)=${ab(a)}${r.pick(['', '+1', '-2'])}`, [{ x: a, kind: 'mark' }], x => A(x - a)); return area(`f(x)=${ab(lo)}+${ab(hi)}`, [lo, hi].map(x => ({ x, kind: 'mark' })), x => A(x - a) + A(x - b)); }
    if (lv === 1 || t < .25) { if (r() < .5) return area(`f(x)=${ab(0, pol(1, [lo, hi]))}`, [lo, hi].map(x => ({ x, kind: 'mark' })), x => A((x - a) * (x - b)));
      return area(`f(x)=${root(a, 'x')}${ab(b)}`, [{ x: a, kind: 'pass' }, { x: b, kind: 'mark' }], x => (x - a) * A(x - b), { trap: '매끈해요' }); }
    if (t < .5) return area(`f(x)=${root(a, 'x')}${ab(a)}+${ab(b)}`, [{ x: a, kind: 'pass' }, { x: b, kind: 'mark' }], x => (x - a) * A(x - a) + A(x - b), { trap: '매끈해요' });
    if (t < .75) return area(`f(x)=${ab(0, `${a === 0 ? 'x' : root(a, 'x')}^{2}${root(b, 'x')}`)}`, [{ x: a, kind: 'pass' }, { x: b, kind: 'mark' }], x => A((x - a) ** 2 * (x - b)), { trap: '매끈해요' });
    const c = r.int(-3, 3); if (c === a || c === b) continue; return area(`f(x)=${a === 0 ? 'x' : root(a, 'x')}|${root(b, 'x')}${root(c, 'x')}|`, [{ x: a, kind: 'pass' }, { x: b, kind: 'mark' }, { x: c, kind: 'mark' }], x => (x - a) * A((x - b) * (x - c)), { trap: '매끈해요' });
  }
}
function highest(r, lv) { // 닫힌구간에서 가장 높은 곳
  for (;;) {
    let c, crit; if (lv < 2 || r() < .3) { const s = r.pick([1, -1, -1]), m = r.int(-2, 4); c = [r.int(-3, 5), -2 * m * s, s]; crit = [m]; } else { const s = r.pick([1, -1]), rs = pick2(r, -2, 4); c = cubicOf(r, s, rs); crit = rs; }
    const a = r.int(-3, 1), b = a + r.int(3, lv < 2 ? 5 : 6), xs = [...new Set([a, ...crit.filter(x => x > a && x < b), b])], v = xs.map(x => at(c, x)), M = Math.max(...v); if (v.filter(y => y === M).length > 1) continue; const m = Math.min(...v), low = m - (M - m) * .35;
    return area(`f(x)=${polyTex(c)}`, xs.map((x, i) => ({ x, kind: v[i] === M ? 'max' : 'pass' })), x => x < a - 1e-9 || x > b + 1e-9 ? low : at(c, x), { trap: '최대 아님', flat: true, sub: `${a}\\le x\\le${b}\\t{에서 최댓값이 되는 자리에서 톡}` });
  }
}
function roots(r, lv) { // f(x)=k 의 실근
  for (;;) {
    let rs, s = 1; if (lv === 0) rs = distinct(r, 2, -3, 4); else if (lv === 1) { rs = r() < .5 ? [-1, 0, 1].map(x => x * r.int(1, 1)) : distinct(r, 3, -3, 3); if (r() < .4) { const a = r.int(1, 2) * r.pick([1, -1]); rs = [a, a, -2 * a]; } } else rs = r() < .45 ? (a => [-a[1], -a[0], a[0], a[1]])(distinct(r, 2, 1, 3)) : r() < .5 ? (a => [a, a, -2 * a])(r.pick([1, -1, 2, -2])) : distinct(r, 3, -4, 4);
    const c = spread(s, rs); if (c.some(k => Math.abs(k) > 40) || !c.slice(1, -1).some(Boolean)) continue; const k = lv && r() < .7 ? -c[0] : 0, left = [...c]; if (k) left[0] = 0; else if (r() < .3 && c[0] === 0) void 0; if (Math.max(...rs) - Math.min(...rs) > 6) continue; const f = x => at(left, x);
    return area(`${polyTex(left)}=${k}`, [...new Set(rs)].map(x => ({ x, kind: 'mark' })), f, { level: k, flat: true });
  }
}
const u = (subject, id, title, make, hop) => ({ id, subject, title, make, hop });
export const MORE_RIDGE = [
  u('미적분Ⅰ', 'continuity', '연속', continuity, '끊긴 자리에서'), u('미적분Ⅰ', 'highest', '최대·최소 정리', highest, '최댓값이 되는 자리에서'), u('미적분Ⅰ', 'smooth', '미분가능성', smooth, '미분할 수 없는 자리에서'), u('미적분Ⅰ', 'grow', '함수의 증가와 감소', grow), u('미적분Ⅰ', 'cubic', '삼차함수의 그래프', cubic), u('미적분Ⅰ', 'quartic', '사차함수의 그래프', quartic), u('미적분Ⅰ', 'roots', '방정식의 실근의 개수', roots, '실근이 있는 자리에서'),
];
