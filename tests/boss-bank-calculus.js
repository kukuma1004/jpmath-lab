/* 미적분Ⅰ 문제은행을 다시 푼다. 숫자를 돌려주면 그 값인 보기가, 함수를 돌려주면
   그 함수를 참으로 만드는 보기가 정답이어야 한다(딱 하나). */
'use strict';
const S = require('./boss-bank-solver.js');
const { ev, F, D, I, A, limTex, lim, zeros, extrema, extOf, near, maths, nums, piece, side, solve1, solve2, count } = S;
const rhs = q => side(q.equation), G = (q, i = 0) => maths(q.prompt)[i];
// "f(x)=…\quad[a,b]" 를 함수와 구간으로
const fnOf = q => F(rhs(q).split('\\quad')[0].replace(/,$/, ''), /^[a-z]_?\{?\d?\}?\(t\)|^[a-z]'?\(t\)/.test(q.equation) ? 't' : 'x');
const defs = tex => { const e = {}; for (const m of tex.matchAll(/([a-z]'?)\((-?\d+)\)=(-?\d+)/g)) e[m[1] + m[2]] = +m[3]; return e };
// 두 곡선 y=…, y=…
const two = q => q.equation.split(',\\quad ').map(z => F(side(z).split('\\quad')[0]));
const range = q => { const m = /\((-?\d+)\\le x\\le (-?\d+)/.exec(q.equation); return [+m[1], +m[2]] };
const interval = t => { t = t.replace(/\$/g, ''); let m; if (m = /^(-?\d+)\\le x\\le (-?\d+)$/.exec(t)) return x => x > +m[1] && x < +m[2]; m = /^x\\le (-?\d+) 또는 x\\ge (-?\d+)$/.exec(t); return x => x < +m[1] || x > +m[2] };
const cond = t => { const m = /^\$[mk](>|<|\\ge|\\le)(-?\d+)\$$/.exec(t), k = +m[2]; return x => m[1] === '>' ? x > k : m[1] === '<' ? x < k : m[1] === '\\ge' ? x >= k : x <= k };
const lineOf = t => F(side(t.replace(/\$/g, '')));
const isTangent = (f, a, t) => { const l = lineOf(t); return near(l(a), f(a)) && near(l(1) - l(0), D(f, a)) };
const L0 = q => limTex(q.equation);
// 바닥값이 있는 미지수 k: 극한 식의 양변을 맞춘다
const poly3 = [x => x ** 3 - 2 * x, x => 2 * x * x + x, x => x ** 3 + x * x + 1];
const METHOD = q => { const e = q.equation; return e.includes('\\infty') ? '최고차항으로 나누기' : e.includes('\\sqrt') ? '유리화' : (e.match(/dfrac/g) || []).length > 1 ? '통분' : '인수분해' };
// 접선 y절편, 접점
const icpt = (f, a) => f(a) - a * D(f, a);
// f(a)=v, f'(a)=m 인 아무 함수나 만들어 넣어 본다(답이 함수에 기대지 않는지도 함께 본다)
const anyF = (a, v, m) => [0, 1, -2].map(c => x => v + m * (x - a) + c * (x - a) ** 2 + (x - a) ** 3);
const agree = a => { if (a.some(x => !near(x, a[0], 1e-3))) throw new Error('함수를 바꾸면 답이 달라진다: ' + a); return a[0] };
const sym = (s, x) => near(s, x, 1e-3);

module.exports = {
  // 극한
  ...Object.fromEntries(['lf-1', 'lf-lead', 'lf-sq', 'lf-cube', 'lf-both', 'lr-1', 'lr-quad', 'lr-two', 'li-same', 'li-root', 'ld-1', 'ld-two', 'ld-inv', 'ld-neg', 'ld-coef', 'os-abs', 'os-quad', 'os-inv', 'os-absq'].map(k => [k, L0])),
  'li-mix': q => { const v = L0(q); return t => { const c = t === '$\\infty$' ? 1e9 : t === '$-\\infty$' ? -1e9 : ev(t.slice(1, -1)); return near(c, v, 1e-3) } },
  'lf-coef': q => coef(q), 'lr-coef': q => {
    const [, a, k, r] = /x\\to (-?\d+)\}\\dfrac\{\\sqrt\{ax\+b\}-(\d+)\}\{[^}]*\}=(.*)$/.exec(q.equation), L = ev(r); // √(pa+b)=k, p/(2k)=L
    const p = 2 * k * L, b = k * k - p * a; if (!near(limTex(q.equation.split('=')[0], { a: p, b }), L, 1e-4)) throw new Error('극한이 맞지 않는다'); return G(q) === 'a' ? p : b },
  'ld-find': q => { const [l, r] = q.equation.split(/=(?=[^=]*$)/), L = ev(r); return solve1(k => limTex(l, { k }) - L) },
  'os-piece': q => { const m = /\\to (-?\d+)([+-])/.exec(G(q)), f = piece(q.equation, {}); return lim(f, +m[1], m[2] === '-' ? -1 : 1) },
  'os-mix': q => { const [, a, l, r] = /\\to (-?\d+)-\}f\(x\)=(-?\d+),.*f\(x\)=(-?\d+)/.exec(q.equation), f = x => (x < a ? +l : +r) + (x - a); return limTex(G(q), { f }) },
  'cp-hole': q => lim(piece(q.equation, { k: 0 }), +/x=(-?\d+)/.exec(G(q, 1))[1]), 'cp-root': q => lim(piece(q.equation, { k: 0 }), +/x=(-?\d+)/.exec(G(q, 1))[1]),
  'cp-join': q => { const a = +/x=(-?\d+)/.exec(G(q, 1))[1]; return solve1(k => { const f = piece(q.equation, { k }); return f(a - 1e-9) - f(a + 1e-9) }) },
  'cp-two': q => { const m = /\((-?\d+)\\le x\\le(-?\d+)\)/.exec(q.equation).slice(1).map(Number), g = i => (a, b) => { const f = piece(q.equation, { a, b }); return f(m[i] - 1e-9) - f(m[i] + 1e-9) }; const [a, b] = solve2(g(0), g(1)); return G(q, 1) === 'a' ? a : b },
  'cp-coef': q => { const [e, c] = S.cases(q.equation)[0], p = +/(-?\d+)$/.exec(c)[1], v = ev(S.cases(q.equation)[1][0]); return coef0(e, p, v, G(q, 2)) },
  'cp-prod': q => { const f = piece(q.equation.split(',\\quad ')[0], {}), p = +/x<(-?\d+)/.exec(q.equation)[1], g = side(q.equation.split(',\\quad ')[1]); if (near(f(p - 1e-9), f(p + 1e-9))) throw new Error('f 가 연속이다'); return solve1(k => ev(g, { x: p, k })) },
  'sq-abs': q => { const [l, r] = q.equation.split('\\le '), a = +/\\to (-?\d+)/.exec(G(q, 1))[1], L = solve1(v => ev(l.slice(1, -1), { f: () => v, x: a })); if (Math.abs(ev(r, { x: a })) > 1e-9) throw new Error('오른쪽이 0 으로 가지 않는다'); return limTex(G(q, 1), { f: () => L }) },
  'sq-two': q => sq(q, 1), 'sq-xf': q => { const a = +/\\to (-?\d+)/.exec(G(q, 1))[1]; return sq(q, 1) / a },
  'sq-inf': q => { const [l, m, r] = q.equation.split('\\quad')[0].split('\\le '), k = m.replace('f(x)', ''), a = lim(x => ev(l, { x }) / ev(k, { x }), 1e9), b = lim(x => ev(r, { x }) / ev(k, { x }), 1e9); if (!near(a, b, 1e-3)) throw new Error('양 끝이 다르다'); return (a + b) / 2 },
  'sq-ratio': q => { const [l, , r] = q.equation.split('\\le '), e = G(q, 1), v = [l, r].map(z => limTex(e.replace('\\to0', '\\to 0'), { f: F(z) })); if (!near(v[0], v[1], 1e-3)) throw new Error('양 끝이 다르다'); return v[0] },
  'sq-cond': q => { const [l, , r] = q.equation.split('\\quad')[0].split('\\le '), g = k => lim(x => ev(l, { x, k }) - ev(r, { x, k }), 1e9), k = solve1(g); return /k/.test(maths(q.prompt).at(-1)) ? k : lim(x => ev(l, { x, k }), 1e9) },
  'lh-m': q => t => t === METHOD(q),
  'lh-mv': q => { const v = L0(q); return t => { const [m, x] = t.split(' → '); return m === METHOD(q) && near(ev(x.slice(1, -1)), v, 1e-3) } }, 'lh-deep': q => module.exports['lh-mv'](q),
  // 미분
  'dd-h': q => { const f = F(side(G(q))); return limTex(q.equation.replace('\\to0', '\\to 0'), { f }) },
  'dd-k': q => dd(q), 'dd-x2': q => dd(q), 'dd-sym': q => dd(q), 'dd-mix': q => dd(q),
  ...Object.fromEntries(['dp-2', 'dp-n', 'dp-3', 'pr-lin', 'pr-quad', 'pr-dbl'].map(k => [k, q => D(fnOf(q), nums(G(q))[0])])),
  'dp-x': q => { const f = fnOf(q), v = nums(side(G(q)))[0]; return solve1(a => D(f, a) - v) },
  'dp-coef': q => { const [a, v] = nums(G(q)); return solve1(k => D(F(rhs(q), 'x', { a: k }), a) - v) },
  'dp-two': q => { const d = defs(G(q)), t = nums(G(q))[0], f = (a, b) => F(rhs(q), 'x', { a, b }), r = solve2((a, b) => f(a, b)(t) - d['f' + t], (a, b) => D(f(a, b), t) - d["f'" + t]); return r[G(q, 1) === 'a' ? 0 : 1] },
  'pr-tab': q => { const e = defs(q.equation), a = nums(q.equation)[0]; return agree(anyF(a, e['f' + a], e["f'" + a]).map(f => D(x => f(x) * anyF(a, e['g' + a], e["g'" + a])[1](x), a))) },
  'pr-xf': q => { const e = defs(q.equation), a = nums(q.equation)[0]; return agree(anyF(a, e['f' + a], e["f'" + a]).map(f => D(F(side(G(q)), 'x', { f }), a))) },
  'tl-eq': q => t => isTangent(fnOf(q), nums(G(q))[0], t), 'tl-int': q => icpt(fnOf(q), nums(G(q))[0]), 'tl-3': q => icpt(fnOf(q), nums(G(q))[0]),
  'tl-slope': q => { const f = fnOf(q), g = G(q); if (/^y/.test(g)) { const l = F(side(g), 'x', { k: 0 }), m = l(1) - l(0), a = solve1(x => D(f, x) - m); return f(a) - m * a } return solve1(x => D(f, x) - nums(g)[0]) },
  'tl-again': q => { const f = fnOf(q), a = nums(G(q))[0], m = D(f, a), r = zeros(x => f(x) - f(a) - m * (x - a), -20, 20).filter(x => Math.abs(x - a) > 1e-3); if (r.length !== 1) throw new Error('다시 만나는 점 ' + r); return r[0] },
  'tl-out': q => { const f = fnOf(q), [px, py] = nums(G(q)), r = zeros(t => f(t) + D(f, t) * (px - t) - py, -15, 15); if (r.length !== 2) throw new Error('접선이 두 개가 아니다'); const m = r.map(t => D(f, t)); return /기울기의 합/.test(q.prompt) ? m[0] + m[1] : /기울기의 곱/.test(q.prompt) ? m[0] * m[1] : r[0] * r[1] },
  ...Object.fromEntries(['basic', 'applied', 'deep'].flatMap(l => [['sn-1' + l, q => F(side(q.equation.split(',')[0]))(nums(q.equation.split('x=')[1])[0])], ['sn-2' + l, q => D(F(side(q.equation.split(',')[0])), nums(q.equation.split('x=')[1])[0])], ['sn-3' + l, q => { const [a, y, , m] = nums(q.equation); return t => { const f = lineOf(t); return near(f(a), y) && near(f(1) - f(0), m) } }], ['bl-l' + l, q => bl(q, 0)], ['bl-r' + l, q => bl(q, 1)]])),
  // 도함수와 그래프
  'mi-d': q => mono(F(rhs(q)), q), 'mi-f': q => { const f = fnOf(q); return mono(x => D(f, x), q) },
  'mi-coef': q => { const [a, b] = nums(G(q, 1)), r = solve2((u, v) => D(F(rhs(q), 'x', { a: u, b: v }), a), (u, v) => D(F(rhs(q), 'x', { a: u, b: v }), b)), d = x => D(F(rhs(q), 'x', { a: r[0], b: r[1] }), x); if ((d((a + b) / 2) > 0) !== /증가할/.test(q.prompt)) throw new Error('증가·감소가 반대'); return r[/ \$a\$/.test(q.prompt) ? 0 : 1] },
  'mi-cnt': q => count(-60, 60, a => { const f = F(rhs(q), 'x', { a }), s = /증가/.test(q.prompt) ? 1 : -1; const x = solve1(z => D(z2 => D(f, z2, .01), z, .01)); return s * D(f, x) >= -1e-6 }),
  'mi-cond': q => t => { const c = cond(t), s = /증가/.test(q.prompt) ? 1 : -1; for (let k = -140; k <= 140; k += .5) { const f = F(rhs(q), 'x', { k }), x = solve1(z => D(z2 => D(f, z2, .01), z, .01)); if ((s * D(f, x) >= -1e-6) !== c(k)) return false } return true },
  'ex-x': q => one(extOf(F(rhs(q))), /극대/.test(q.prompt) ? 'max' : 'min'), 'ex-dbl': q => { const e = extOf(F(rhs(q))); if (e.length !== 1) throw new Error('극값 ' + e.length); return e[0].x },
  'ex-val': q => { const f = fnOf(q); return f(one(extrema(f), /극댓값/.test(q.prompt) ? 'max' : 'min')) },
  'ex-coef': q => { const [p, r] = [nums(G(q, 1))[0], nums(G(q, 2))[0]], d = (a, b) => F(rhs(q), 'x', { a, b, c: 0 }), s = solve2((a, b) => D(d(a, b), p), (a, b) => D(d(a, b), r)); return ev(G(q, 3), { a: s[0], b: s[1] }) },
  'ex-two': q => { const p = nums(G(q, 1))[0], v = nums(G(q, 2))[0], f = (a, b) => F(rhs(q), 'x', { a, b }), s = solve2((a, b) => D(f(a, b), p), (a, b) => f(a, b)(p) - v); if (!extrema(f(s[0], s[1])).some(e => near(e.x, p, 1e-4))) throw new Error('극값이 아니다'); return s[G(q, 3) === 'a' ? 0 : 1] },
  'cu-m': q => t => { const c = cond(t), both = /모두/.test(q.prompt); for (const m of [-5, -2, -.5, 0, .5, 2, 5]) if ((extrema(F(rhs(q), 'x', { m }), -8, 8).length === 2) !== (both ? c(m) : !c(m))) return false; return true },
  'cu-gap': q => { const f = fnOf(q), a = f(one(extrema(f), 'max')), b = f(one(extrema(f), 'min')); return /차는/.test(q.prompt) ? a - b : a + b },
  'cu-cnt': q => { const N = nums(G(q, 1))[0]; return count(1, N, a => { const f = F(rhs(q), 'x', { a }), x = solve1(z => D(z2 => D(f, z2, .01), z, .01)); return D(f, x) < -1e-6 }) },
  'cu-other': q => { const p = nums(G(q, 1))[0], b = solve1(z => D(F(rhs(q), 'x', { b: z }), p)); if (/상수/.test(q.prompt)) return b; const e = extrema(F(rhs(q), 'x', { b })).filter(z => !near(z.x, p, 1e-3)); if (e.length !== 1) throw new Error('다른 극점 ' + e.length); return e[0].x },
  'qs-cnt': q => { const e = extOf(F(rhs(q))), n = /극대가/.test(q.prompt) ? e.filter(z => z.t === 'max').length : /극소가/.test(q.prompt) ? e.filter(z => z.t === 'min').length : e.length; return t => t === `${n}개` },
  'qs-val': q => { const f = fnOf(q), w = /극댓값/.test(q.prompt) ? 'max' : 'min', v = extrema(f).filter(e => e.t === w).map(e => f(e.x)); if (!v.length || v.some(z => !near(z, v[0], 1e-6))) throw new Error('극값이 여럿'); return v[0] },
  'qs-mid': q => one(extOf(F(rhs(q))), /극대/.test(q.prompt) ? 'max' : 'min'),
  'qs-cond': q => count(1, 60, k => extOf(F(rhs(q), 'x', { k }), -12, 12).some(e => e.t === 'max')),
  'qs-min': q => { const f = fnOf(q), v = extrema(f).map(e => f(e.x)); return /최솟값/.test(q.prompt) ? Math.min(...v) : Math.max(...v) },
  'rr-cnt': q => { const [l, r] = q.equation.split('='), n = zeros(F(`${l}-(${r})`), -12, 12).length; return t => t === `${n}개` },
  'rr-int': q => { const f = F(q.equation.split('=')[0]), e = extrema(f), a = e.map(z => f(z.x)); return count(-500, 500, k => k > Math.min(...a) + 1e-6 && k < Math.max(...a) - 1e-6) },
  'rr-sum': q => { const f = F(q.equation.split('=')[0]); return extrema(f).reduce((s, e) => s + f(e.x), 0) },
  'rr-sign': q => sign3(q), 'rr-sign2': q => sign3(q),
  'rr-ineq': q => { const f = F(q.equation.split('\\ge')[0], 'x', { k: 0 }); let m = 1 / 0; for (let x = 0; x <= 12; x += 1 / 64) m = Math.min(m, f(x)); return -m },
  'mv-avg': q => { const f = fnOf(q), a = nums(G(q, 1))[0], b = nums(G(q, 2))[0]; return (f(b) - f(a)) / (b - a) },
  'mv-2': q => mv(q), 'mv-3': q => mv(q), 'mv-rolle': q => { const [a, b] = nums(/\[(.*)\]/.exec(q.equation)[1]), f = fnOf(q); if (!near(f(a), f(b))) throw new Error('양 끝 값이 다르다'); return mv(q) },
  'mv-bound': q => { const [a, v] = nums(q.equation), M = nums(q.equation).at(-1), b = nums(G(q, 1))[0]; if ((/\\le/.test(q.equation)) !== /최댓값/.test(q.prompt)) throw new Error('최대·최소가 반대'); return v + M * (b - a) },
  'mv-end': q => { const f = fnOf(q), a = nums(G(q))[0], c = nums(G(q, 1))[0]; const r = zeros(k => f(k) - f(a) - D(f, c) * (k - a), a + .01, a + 30).filter(k => k > a + 1e-3); if (r.length !== 1 || !(c > a && c < r[0])) throw new Error('구간 ' + r); return r[0] },
  'mr-va': q => { const f = fnOf(q), t = nums(maths(q.prompt).at(-1))[0]; return /가속도는/.test(q.prompt) ? D(z => D(f, z, .01), t, .01) : D(f, t) },
  'mr-turn': q => { const f = fnOf(q), z = extrema(f, .001, 15).map(e => e.x); if (z.length !== 2) throw new Error('방향 전환 ' + z.length); return /가속도/.test(q.prompt) ? D(x => D(f, x, .01), z[0], .01) : z[/처음으로/.test(q.prompt) ? 0 : 1] },
  'mr-up': q => { const f = fnOf(q), t = one(extrema(f, 0, 12), 'max'); return /속도/.test(q.prompt) ? D(f, nums(q.prompt.match(/\$(\d+)\$초 후의/)[1])[0]) : /시각/.test(q.prompt) ? t : f(t) },
  'mr-two': q => { const [a, b] = q.equation.split(',\\quad ').map(z => F(side(z), 't')), t = solve1(x => D(a, x) - D(b, x)); if (t <= 0) throw new Error('시각이 음수'); return /시각/.test(q.prompt) ? t : Math.abs(a(t) - b(t)) },
  'mr-a0': q => { const f = fnOf(q), t = solve1(x => D(z => D(f, z, .01), x, .01)); if (t < 0) throw new Error('시각이 음수'); return D(f, t) },
  'ht-x': q => { const e = zeros(x => D(fnOf(q), x), -12, 12); if (e.length !== 2) throw new Error('접점 ' + e.length); return /합/.test(q.prompt) ? e[0] + e[1] : e[0] * e[1] },
  'ht-y': q => { const f = fnOf(q); return f(solve1(x => D(f, x))) },
  'ht-cnt': q => { const f = fnOf(q), z = zeros(x => D(f, x), -8, 8), n = /접점의 개수/.test(q.prompt) ? z.length : new Set(z.map(x => f(x).toFixed(4))).size; return t => t === `${n}개` },
  'ht-cond': q => { const none = /하나도 없/.test(q.prompt), N = none ? nums(G(q))[0] : 80; return count(1, N, k => { const f = F(rhs(q), 'x', { k }), x = solve1(z => D(z2 => D(f, z2, .01), z, .01)), m = D(f, x); return none ? m > 1e-6 : m < -1e-6 }) },
  'ht-gap': q => { const f = fnOf(q), y = zeros(x => D(f, x), -8, 8).map(f); if (y.length !== 2) throw new Error('접선 ' + y.length); return /거리/.test(q.prompt) ? Math.abs(y[0] - y[1]) : y[0] + y[1] },
  // 적분
  'ad-1': q => { const f = F(/\\int\((.*)\)\\,dx/.exec(q.equation)[1]); return t => { if (!/\+C\$$/.test(t)) return false; const g = F(t.slice(1, -3)); return [-1.3, .4, 2.1].every(x => near(D(g, x), f(x), 1e-5)) } },
  'ad-sum': q => I(F(/\\int\((.*)\)\\,dx/.exec(q.equation)[1]), 0, 1),
  'ad-prod': q => I(F(side(q.equation.split(',')[0])), 0, nums(G(q))[0]),
  'ad-back': q => D(F(side(q.equation).replace(/\+C$/, '')), nums(G(q))[0]),
  'ad-xf': q => { const x = nums(G(q, 1))[0]; return D(F(side(q.equation).replace(/\+C$/, '')), x) / x },
  'ad-ddx': q => { const f = F(/\\dfrac\{d\}\{dx\}\((.*?)\)\\right/.exec(q.equation)[1]), v = nums(q.equation).at(-1), t = nums(G(q))[0]; return v + I(x => D(f, x), 0, t) },
  'ia-1': q => ia(q), 'ia-2': q => ia(q), 'ia-slope': q => { const f = F(q.equation.split(')=').at(-1)), [a, v] = nums(G(q, 1)), t = nums(G(q, 2))[0]; return v + I(f, a, t) },
  'ia-ext': q => { const d = F(rhs(q)), e = extOf(d), v = nums(G(q, 1))[0], M = /의 극댓값/.test(q.prompt), a = one(e, M ? 'max' : 'min'), b = one(e, M ? 'min' : 'max'); return v + I(d, a, b) },
  'di-1': q => di(q.equation), 'di-2': q => di(q.equation), 'is-1': q => di(q.equation),
  'di-split': q => { const s = [...q.equation.matchAll(/_\{(-?\d+)\}\^\{(-?\d+)\}f\(x\)\\,dx=(-?\d+)/g)].map(m => m.slice(1).map(Number)), [, a, b] = /_\{(-?\d+)\}\^\{(-?\d+)\}/.exec(G(q)).map(Number), P = [...new Set(s.flatMap(z => [z[0], z[1]]))]; const v = {}; v[P[0]] = 0; for (let k = 0; k < 4; k++) for (const [x, y, w] of s) { if (x in v) v[y] = v[x] + w; else if (y in v) v[x] = v[y] - w } return v[b] - v[a] },
  'di-abs': q => { const [, a, b, e] = /_\{(-?\d+)\}\^\{(-?\d+)\}\|(.*)\|\\,dx/.exec(q.equation); return A(F(e), +a, +b) },
  'di-coef': q => dik(q), 'is-coef': q => dik(q),
  'is-ev': q => iss(q, 0), 'is-od': q => iss(q, 1),
  'is-mix': q => { const od = /=-f/.test(q.equation), s = [...q.equation.matchAll(/_\{(-?\d+)\}\^\{(-?\d+)\}f\(x\)\\,dx=(-?\d+)/g)].map(m => m.slice(1).map(Number)), a = s[0][1], b = s[1][1], w = /_\{(-?\d+)\}\^\{(-?\d+)\}/.exec(G(q)); if (+w[1] !== -a || +w[2] !== b) throw new Error('구간'); const h = x => { const z = Math.abs(x), v = z < a ? s[0][2] / a : s[1][2] / (b - a); return x < 0 && od ? -v : v }; return I(h, -a, 0) + I(h, 0, a) + I(h, a, b) },
  'aa-1': q => { const f = F(rhs(q)), z = zeros(f, -12, 12); if (z.length !== 2) throw new Error('교점 ' + z.length); return A(f, z[0], z[1]) },
  'aa-line': q => A(two(q)[0], ...range(q)), 'aa-par': q => { const [a, b] = range(q), f = two(q)[0]; if (Math.abs(f(a)) > 1e-9) throw new Error('왼쪽 끝이 x축 위가 아니다'); return A(f, a, b) },
  'aa-cub': q => enclosed(F(rhs(q)), 3), 'ab-1': q => { const [f, g] = two(q); return enclosed(x => f(x) - g(x), 2) }, 'ab-2': q => { const [f, g] = two(q); return enclosed(x => f(x) - g(x), 2) }, 'ab-3': q => { const [f, g] = two(q); return enclosed(x => f(x) - g(x), 3) },
  'aa-eq': q => { const e = side(q.equation).split('\\quad')[0], n = +/\\le x\\le (\d+)/.exec(q.equation)[1], k = solve1(z => I(F(e, 'x', { k: z }), 0, n)), f = F(e, 'x', { k }), r = zeros(f, 0, n).filter(x => x > 0); if (r.length !== 1 || !near(A(f, 0, r[0]), A(f, r[0], n), 1e-4)) throw new Error('넓이가 다르다'); return k },
  'ab-tan': q => { const f = F(rhs(q)), a = nums(G(q))[0], b = nums(G(q, 1))[0], m = D(f, a); return Math.abs(I(x => f(x) - f(a) - m * (x - a), a, b)) },
  'dv-1': q => dv(q), 'dv-2': q => dv(q),
  'dv-graph': q => { const [a, b] = [...q.equation.matchAll(/dt=(\\dfrac\{\d+\}\{\d+\}|-?\d+|-\\dfrac\{\d+\}\{\d+\})/g)].map(m => ev(m[1])); return /움직인/.test(q.prompt) ? Math.abs(a) + Math.abs(b) : a + b },
  'dv-pos': q => { const [v, x0] = [F(side(q.equation.split(',')[0]), 't'), nums(q.equation).at(-1)], pos = t => x0 + I(v, 0, t), k = one2(zeros(v, 0, 20)); if (/방향/.test(q.prompt)) return pos(k); if (/돌아오는/.test(q.prompt)) return one2(zeros(t => pos(t) - x0, .05, 25)); return pos(nums(G(q))[0]) },
  'ft-1': q => D(x => intF(q)(x), nums(G(q))[0]),
  'ft-eq': q => { const a = +/_\{(-?\d+)\}/.exec(q.equation)[1], e = side(q.equation); if (/상수/.test(q.prompt)) return solve1(k => ev(e, { x: a, k })); if (Math.abs(ev(e, { x: a })) > 1e-9) throw new Error('아래끝에서 0 이 아니다'); return D(F(e), nums(G(q, 1))[0]) },
  'ft-lim': q => { const f = F(side(G(q))), e = q.equation; let m; if (m = /\\int_\{(-?\d+)-h\}/.exec(e)) return lim(h => I(f, +m[1] - h, +m[1] + h) / h, 0); m = /\\to (-?\d+)\}\\dfrac\{1\}\{(.*?)\}\\int/.exec(e); const d = F(m[2]); return lim(x => I(f, +m[1], x) / d(x), +m[1]) },
  'ft-ext': q => { const g = intF(q), e = extrema(g); return g(one(e, /극댓값/.test(q.prompt) ? 'max' : 'min')) },
  'ft-self': q => { const [e, a] = /=(.*)\+\\int_\{0\}\^\{(\d+)\}/.exec(q.equation).slice(1), f = F(e), k = solve1(z => z - I(x => f(x) + z, 0, +a)); return /int/.test(G(q)) ? k : f(nums(G(q))[0]) + k }
};
function coef0(e, p, v, ask) { const [, num] = /\\dfrac\{(.*)\}\{[^{}]*\}$/.exec(e), r = solve2((a, b) => ev(num, { x: p, a, b }), (a, b) => D(F(num, 'x', { a, b }), p) - v); return ev(ask, { a: r[0], b: r[1] }) }
function coef(q) { const [, p, e, r] = /x\\to (-?\d+)\}(\\dfrac.*)=(-?\d+)$/.exec(q.equation); return coef0(e, +p, +r, G(q)) }
function sq(q, i) { const [l, , r] = q.equation.split('\\le '), a = +/\\to (-?\d+)/.exec(G(q, i))[1], x = F(l)(a), y = F(r)(a); if (!near(x, y)) throw new Error('양 끝이 다르다'); for (let t = -9; t <= 9; t += .25) if (F(l)(t) > F(r)(t) + 1e-9) throw new Error('부등식이 성립하지 않는다'); return x }
function dd(q) { const e = defs(q.equation), a = nums(q.equation)[0], g = G(q).replace('\\to0', '\\to 0'); return agree(anyF(a, 'f' + a in e ? e['f' + a] : 3, e["f'" + a]).map(f => limTex(g, { f }))) }
function bl(q, r) { const t = nums(G(q))[0]; if (/w'/.test(q.equation)) { const n = nums(q.equation); return n[1] - n[4] } const [u, v] = q.equation.split(',\\quad ').map(z => F(side(z))); return r ? u(t) * D(v, t) : D(u, t) * v(t) }
function mono(d, q) { const s = /증가/.test(q.prompt) ? 1 : -1; return t => { const c = interval(t); for (let x = -9.75; x <= 9.75; x += .5) if ((s * d(x) > 0) !== c(x)) return false; return true } }
function one(e, t) { const r = e.filter(z => z.t === t); if (r.length !== 1) throw new Error(`${t} 가 ${r.length}개`); return r[0].x }
function one2(z) { if (z.length !== 1) throw new Error('하나가 아니다 ' + z); return z[0] }
function sign3(q) { const f = F(q.equation.split('=')[0]), e = extrema(f), hi = Math.max(...e.map(z => f(z.x))), lo = Math.min(...e.map(z => f(z.x))), neg = /세 음/.test(q.prompt) ? 3 : /세 양/.test(q.prompt) ? 0 : /두 음/.test(q.prompt) ? 2 : 1; return count(Math.ceil(lo - 1), Math.floor(hi + 1), k => { if (!k) return false; const z = zeros(x => f(x) - k, -14, 14); return z.length === 3 && z.filter(x => x < 0).length === neg }) }
function mv(q) { const [a, b] = nums(/\[(.*)\]/.exec(q.equation)[1]), f = fnOf(q), m = (f(b) - f(a)) / (b - a), z = zeros(x => D(f, x) - m, a, b).filter(x => x > a + 1e-4 && x < b - 1e-4); return one2(z) }
function ia(q) { const [l, r] = q.equation.split(',\\quad '), n = nums(r); return n[1] + I(F(side(l)), n[0], nums(G(q))[0]) }
function di(e) { const [, a, b, f] = /_\{(-?\d+)\}\^\{(-?\d+)\}(.*)\\,dx/.exec(e); return I(F(f), +a, +b) }
function dik(q) { const [, a, b, f, r] = /_\{(-?\d+)\}\^\{(-?\d+)\}(.*)\\,dx=(.*)$/.exec(q.equation), v = ev(r); return solve1(k => I(F(f, 'x', { k }), +a, +b) - v) }
function iss(q, odd) { const [, a, v] = /_\{0\}\^\{(\d+)\}f\(x\)\\,dx=(-?\d+)/.exec(q.equation).map(Number), h = x => (v / a + 3 * (x * x - a * a / 3)), f = odd ? x => x < 0 ? -h(-x) : h(x) : h, e = /\\\{(.*)\\\}/.exec(G(q))[1], g = F(e, 'x', { f }); return I(g, -a, 0) + I(g, 0, a) }
function enclosed(f, n) { const z = zeros(f, -14, 14); if (z.length !== n) throw new Error('교점 ' + z.length); return A(f, z[0], z[n - 1]) }
function dv(q) { const v = F(rhs(q), 't'), T = nums(maths(q.prompt).at(-1))[0]; return /움직인 거리/.test(q.prompt) ? A(v, 0, T) : zeros(v, 0, T, .02).filter(z => z > 1e-6 && z < T - 1e-6).reduce(([s, p], z) => [s + I(v, p, z), z], [0, 0]).reduce((s, p) => s + I(v, p, T)) }
function intF(q) { const [, a, e] = /\\int_\{(-?\d+)\}\^\{x\}\((.*)\)\\,dt/.exec(q.equation), f = F(e, 't'); return x => I(f, +a, x) }
