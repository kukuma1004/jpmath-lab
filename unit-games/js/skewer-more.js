// 「꼬치 한 줄」 나머지 단원. match 는 값이 같은 것끼리 셋 이상, 나머지는 더하거나 곱해서 주문에 맞춘다.
import { polyTex, fracTex, piTex, gcd, mul, at } from './kit.js';
import { vec } from './skewer-units.js';

const abs = Math.abs, uniq = a => [...new Set(a)], sg = v => v === 0 ? '' : v < 0 ? `-${abs(v)}` : `+${v}`, X = (e, x = 'x') => `${x}${sg(e)}`, P = e => e === 0 ? 'x' : `(${X(e)})`, K = (k, x = 'x') => k === 1 ? x : k === -1 ? `-${x}` : `${k}${x}`;
// 값 → 식 목록에서 판에 깔 값 다섯을 고른다. 식이 셋이 안 되는 값은 쓰지 않는다
const deal = (r, table, least = 3) => r.shuffle(table.map(([v, f]) => [v, uniq(f)]).filter(e => e[1].length >= least)).slice(0, 5);
const match = o => { const k = { rule: '값이 같은 것끼리', match: true, renew: true, max: 9, size: [4, 5], same: (a, b) => a === b, show: v => String(v), tile: (r, lv, c) => { const g = r.pick(c.pool.slice(0, lv ? 5 : 4)); return { v: g[0], t: r.pick(g[1]) }; }, ...o }, first = k.start; k.start = r => { let c, t = 0; do c = first(r); while (c.pool.length < 5 && t++ < 60); return c; }; return k; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const group = list => { const m = new Map(); for (const [v, t] of list) { const k = String(v); if (!m.has(k)) m.set(k, [v, []]); m.get(k)[1].push(t); } return [...m.values()]; };

const oneSide = match({ size: [3, 6],
  start(r) { const a = r.int(1, 3), s = r.pick([1, -1]), w = `|x-${a}|`; return { a, s, pool: deal(r, range(-3, 6).map(v => [v, [`${w}${sg(v)}`, `\\frac{${w}}{x-${a}}${sg(v - s)}`, X(v - a), `\\frac{x-${a}}{${w}}${sg(v - s)}`, `2x${sg(v - 2 * a)}`, ...(v === 2 * a * s ? [`\\frac{|x^{2}-${a * a}|}{x-${a}}`] : []), ...(v === a * s ? [`\\frac{x|x-${a}|}{x-${a}}`] : [])]])) }; },
  cap: c => `x\\to ${c.a}^{${c.s > 0 ? '+' : '-'}}`, word: () => '극한값이 같은 것끼리',
});
const limit = match({ size: [3, 6],
  start(r) { const a = r.pick([1, 2, 3, -1, -2]); return { a, pool: deal(r, range(-4, 8).map(v => { const f = [`x^{2}${sg(v - a * a)}`, X(v - a), `\\frac{${polyTex(mul([-a, 1], [v - a, 1]))}}{x${sg(-a)}}`, `\\frac{${polyTex(mul([-a, 1], [v - 2 * a, 2]))}}{x${sg(-a)}}`]; if (v > 0 && v % 2 === 0) { const k = v / 2; f.push(`\\frac{x${sg(-a)}}{\\sqrt{${X(k * k - a)}}-${k}}`); } return [v, f]; })) }; },
  cap: c => `x\\to ${c.a}`, word: () => '극한값이 같은 것끼리',
});
const hospital = match({ size: [3, 6],
  start(r) {
    const a = r.pick([1, 2, -1]); return { a, pool: deal(r, range(-3, 9).map(v => {
      const n = (p, l) => { const c = [...l]; c[1] += p - c.reduce((s, k, i) => s + (i ? k * i * a ** (i - 1) : 0), 0); c[0] = 0; c[0] = -at(c, a); return polyTex(c); }, D = `x${sg(-a)}`, f = [`\\frac{${n(v, [0, 0, 1])}}{${D}}`, `\\frac{${n(v, [0, 0, 0, 1])}}{${D}}`, `\\frac{${n(2 * a * v, [0, 0, r.pick([1, 3])])}}{x^{2}-${a * a}}`, `\\frac{${n(v, [0, 0, 2])}}{${D}}`]; if (a > 0) f.push(`\\frac{${n(3 * a * a * v, [0, 0, 0, 2])}}{x^{3}-${a ** 3}}`); return [v, f.filter(t => t.length < 46)]; })) };
  }, cap: c => `x\\to ${c.a}`, word: () => '극한값이 같은 것끼리',
});
const slopeAt = match({ size: [3, 6],
  start(r) { const a = r.pick([1, 2, -1, 3, -2]); return { a, pool: deal(r, range(-4, 8).map(v => { const c = () => r.int(-4, 5), f = [polyTex([c(), v - 2 * a, 1]), polyTex([c(), v + 2 * a, -1]), polyTex([c(), v, 0]), polyTex([c(), v - 4 * a, 2]), polyTex([c(), v - 2 * a, 1])]; if (abs(v - 3 * a * a) < 10) f.push(polyTex([c(), v - 3 * a * a, 0, 1])); return [v, f.filter(t => /x/.test(t))]; })) }; },
  cap: c => `f'(${c.a})`, word: () => '미분계수가 같은 것끼리',
});
const product = match({ size: [3, 6],
  start(r) { const a = r.pick([1, 2, -1]), L = []; for (const b of range(-3, 3)) for (const c of range(-4, 5)) { L.push([a * a + c + 2 * a * (a + b), `${P(b)}(x^{2}${sg(c)})`.replace('(x^{2})', 'x^{2}')]); if (b <= c) L.push([2 * a + b + c, b === c ? `${P(b)}^{2}` : c === 0 ? `x${P(b)}` : `${P(b)}${P(c)}`]); L.push([2 * (a + b) + 2 * a + c, `${P(b)}(2x${sg(c)})`.replace('(2x)', '\\cdot 2x')]); } return { a, pool: deal(r, group(L).filter(e => abs(e[0]) < 13 && e[1].length > 3).map(([v, f]) => [v, r.shuffle(f).slice(0, 7)])) }; },
  cap: c => `f'(${c.a})`, word: () => '미분계수가 같은 것끼리',
});
const derive = match({ size: [3, 6],
  start(r) { const L = []; for (const b of range(-4, 6)) { const v = `2x${sg(b)}`, c = () => r.int(-5, 6); for (let i = 0; i < 2; i++) L.push([v, polyTex([c(), b, 1])]); const p = r.int(-3, 3); if (p !== b - p && p !== b) L.push([v, `${P(p)}${P(b - p)}`]); const q = r.int(-2, 3); L.push([v, `${P(q)}^{2}${b - 2 * q ? (b - 2 * q > 0 ? '+' : '') + K(b - 2 * q) : ''}`]); L.push([v, `x${P(b)}`.replace('xx', 'x^{2}')]); }
    for (const b of [-2, 0, 1, 2]) { const v = polyTex([0, 2 * b, 3]), c = r.int(1, 5) * r.pick([1, -1]); L.push([v, polyTex([c, 0, b, 1])], [v, polyTex([-c, 0, b, 1])], [v, `x^{2}${P(b)}`.replace('x^{2}x', 'x^{3}')], [v, polyTex([0, 0, b, 1])]); }
    return { pool: deal(r, group(L)) }; }, word: () => '도함수가 같은 것끼리', rule: '도함수가 같은 것끼리',
});
const whole = match({ size: [3, 6],
  start(r) { const L = [], C = '+C', I = e => `\\int ${e}\\,dx`; for (const n of [2, 3, 4]) for (const k of [1, 2, -1]) { const v = `${K(k, `x^{${n}}`)}${C}`; L.push([v, v], [v, I(polyTex([...Array(n - 1).fill(0), k * n]))], [v, `${k * n}${I(n === 2 ? 'x' : `x^{${n - 1}}`)}`], [v, I(n === 2 ? `(${k * n}x+1)` : `${k * n}x\\cdot ${n === 3 ? 'x' : 'x^{2}'}`)].slice(0, n === 2 ? 0 : 2)); }
    for (const b of range(-3, 4)) if (b) { const v = `x^{2}${b > 0 ? '+' : ''}${K(b)}${C}`; L.push([v, v], [v, I(`(2x${sg(b)})`)], [v, `x${P(b)}${C}`], [v, `${I('2x')}${b < 0 ? '-' : '+'}${I(String(abs(b))).replace('int 1', 'int ')}`]); }
    return { pool: deal(r, group(L.filter(e => e.length))) }; }, rule: '같은 부정적분끼리', word: () => '같은 부정적분끼리',
});
// ── 기하 ──
const dot = match({
  size: [5, 6], start(r) { const [p, q] = r.pick([[2, 1], [1, -2], [3, -1], [1, 3], [2, -3], [-1, 2], [3, 2]]), L = []; for (const x of range(-4, 5)) for (const y of range(-4, 5)) if (x || y) L.push([p * x + q * y, `(${x},${y})`]); const G = group(L).filter(e => abs(e[0]) < 11), z = G.find(e => e[0] === 0); return { p, q, pool: r.shuffle([z, ...deal(r, G.filter(e => e[0] !== 0), 4).slice(0, 4)]) }; },
  cap: c => `\\vec{a}=(${c.p},${c.q})`, word: () => 'a와의 내적이 같은 것끼리',
});
const plane = match({
  size: [4, 6], start(r) {
    const ball = r() < .4, L = [], n = ball ? [r.int(-1, 2), r.int(-1, 2), r.int(-1, 1)] : r.pick([[1, 2, -1], [2, 1, 1], [1, -1, 2], [2, -1, 1], [1, 1, -2], [1, -2, 2]]);
    for (const x of range(-2, 4)) for (const y of range(-2, 4)) for (const z of range(-2, 3)) { const v = ball ? (x - n[0]) ** 2 + (y - n[1]) ** 2 + (z - n[2]) ** 2 : n[0] * x + n[1] * y + n[2] * z; if (ball ? [1, 4, 9, 2, 5].includes(v) : abs(v) < 7) L.push([v, `(${x},${y},${z})`]); }
    return { n, ball, pool: deal(r, group(L), 5) }; },
  cap: c => c.ball ? `\\t{중심 }(${c.n})` : `\\t{법선벡터 }(${c.n})`, word: c => c.ball ? '같은 구 위의 점끼리' : '같은 평면 위의 점끼리', show: (v, c) => c.ball ? `r^{2}=${v}` : `\\vec{n}\\cdot\\vec{p}=${v}`,
});
const place = { ...vec, rule: '옮겨서', tile(r, lv) { const k = lv === 0 ? 1 : r.pick(lv > 1 ? [1, 1, 2, -1, -2, .5] : [1, 1, 2, -1]), m = abs(k) === 2 ? 2 : 3; let v; do v = [r.int(-m, m), r.int(-m, m)]; while (!v[0] && !v[1]); const w = k === .5 ? v.map(x => x * 2) : v; return { v: w.map(x => x * k + 0), t: `${k === 1 ? '' : k === -1 ? '-' : k === .5 ? '\\frac{1}{2}' : k}(${w})` }; }, show: v => { const a = [(v[0] * 3 + v[1] * 5 + 40) % 5 - 2, (v[0] * 5 + v[1] * 2 + 40) % 5 - 1]; return `(${a})\\to(${a[0] + v[0]},${a[1] + v[1]})`; } };
// ── 대수 ──
const TRIG = (() => { const N = ['0', '\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{\\sqrt{3}}{2}', '1'], S = { 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 }, L = []; for (const d of [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]) for (const f of ['sin', 'cos']) { const e = f === 'sin' ? d : (450 - d) % 360, q = e % 180, ref = q > 90 ? 180 - q : q, neg = e > 180 && ref > 0, v = (neg ? '-' : '') + N[S[ref]]; L.push([v, `\\${f} ${d}°`], [v, `\\${f}${piTex(d / 15, 12)}`]); if (d < 90) L.push([(f === 'sin' ? '-' : '') + N[S[ref]], `\\${f}(-${d}°)`]); } return group(L).filter(e => e[1].length > 3); })();
const unitCircle = match({ start: r => ({ pool: deal(r, TRIG) }), show: v => v });
const term = (r, seq, k) => { const L = []; seq(L, k); return deal(r, group(L).filter(e => abs(e[0]) < 100).map(([v, f]) => [v, r.shuffle(uniq(f)).slice(0, 7)]), 4); };
const arith = match({ size: [3, 6],
  start(r) { const k = r.int(5, 10); return { k, pool: term(r, (L, k) => { for (const d of range(-4, 5)) if (d) for (const a of range(-6, 12)) { const v = a + (k - 1) * d; if (v < -9 || v > 40) continue; L.push([v, `${a},${a + d},${a + 2 * d},\\dots`]); if (abs(a - d) < 10) L.push([v, polyTex([a - d, d], 'n')], [v, polyTex([a - d, d], 'n')]); } for (const c of range(-4, 5)) L.push([2 * k - 1 + c, `S_{n}=${polyTex([0, c, 1], 'n')}`]); }, k) }; },
  cap: c => `a_{${c.k}}`, word: c => `제${c.k}항이 같은 것끼리`,
});
const geo = match({ size: [3, 6],
  start(r) { const k = r.int(3, 5); return { k, pool: term(r, (L, k) => { for (const [p, q] of [[2, 1], [3, 1], [-2, 1], [-3, 1], [1, 2], [1, 3]]) for (const a of [1, 2, 3, 4, 5, 6, 8, 9, 12, 16, 18, 24, 27, 32, 36, 48, 54, 64, 81, 96, -1, -2, -3, -4, -6]) { const s = range(0, k).map(i => a * p ** i / q ** i); if (s.slice(0, k).some(x => x % 1) || abs(s[k - 1]) > 90 || s.slice(0, 3).some(x => abs(x) > 99)) continue; L.push([s[k - 1], `${s.slice(0, 3)},\\dots`]); if (q === 1 && p > 1 && a > 0) L.push([s[k - 1], a === p ? `${p}^{n}` : `${a === 1 ? '' : `${a}\\cdot `}${p}^{n-1}`]); } }, k) }; },
  cap: c => `a_{${c.k}}`, word: c => `제${c.k}항이 같은 것끼리`,
});
const sums = match({ size: [3, 6],
  start(r) { const L = [], S = (n, e) => `\\sum_{k=1}^{${n}}${e}`; for (const n of range(2, 6)) { const s = f => range(1, n).reduce((t, k) => t + f(k), 0); for (const a of range(1, 3)) for (const b of range(-2, 3)) { L.push([s(k => a * k + b), S(n, b ? `(${polyTex([b, a], 'k')})` : K(a, 'k'))]); if (n > 2 && n < 6 && a + b > 0) L.push([s(k => a * k + b), range(1, n).map(k => a * k + b).join('+')]); } if (n < 5) { L.push([s(k => k * k), S(n, 'k^{2}')], [s(k => k * k), range(1, n).map(k => k * k).join('+')], [s(k => k * k + k), S(n, 'k(k+1)')]); L.push([s(k => 2 ** k), S(n, '2^{k}')], [s(k => 2 ** (k - 1)), S(n, '2^{k-1}')]); } for (const c of range(2, 7)) L.push([c * n, S(n, c)]); }
    return { pool: deal(r, group(L).filter(e => e[0] > 5 && e[0] < 70), 4) }; }, word: () => '합이 같은 것끼리', rule: '합이 같은 것끼리',
});
// ── 확률과 통계 ──
const F = n => n < 2 ? 1 : n * F(n - 1), Pm = (n, k) => F(n) / F(n - k), Cm = (n, k) => Pm(n, k) / F(k), low = (n, s, k) => `{}_{${n}}${s}_{${k}}`;
const permute = match({ size: [5, 6], start(r) { const L = []; for (const n of range(2, 10)) for (const k of range(1, n)) L.push([Pm(n, k), low(n, 'P', k)]); for (const n of range(2, 6)) { L.push([F(n), `${n}!`]); for (const a of range(2, n - 1)) { L.push([F(n) / F(a), `\\frac{${n}!}{${a}!}`]); if (a > 1 && n - a > 1 && a >= n - a) L.push([Cm(n, a), `\\frac{${n}!}{${a}!\\,${n - a}!}`]); } } L.push([30, '\\frac{5!}{2!\\,2!}'], [30, '\\frac{5!}{2!\\,2!}'], [60, '\\frac{6!}{3!\\,2!}'], [12, '\\frac{4!}{2!}']); for (const n of range(2, 9)) for (const k of range(2, 5)) if (n ** k < 130) L.push([n ** k, low(n, '\\Pi', k)]); for (const v of [6, 8, 12, 9, 16, 20, 24, 30, 60]) L.push([v, low(v, 'P', 1)]); return { pool: deal(r, group(L).filter(e => e[0] > 3 && e[0] < 800), 4) }; } });
const choose = match({ size: [4, 6], start(r) { const L = []; for (const n of range(2, 12)) for (const k of range(1, n - 1)) L.push([Cm(n, k), low(n, 'C', k)]); for (const n of range(3, 7)) for (const k of range(1, n - 1)) L.push([Cm(n + 1, k), `${low(n, 'C', k - 1)}+${low(n, 'C', k)}`]); for (const v of [15, 20, 21, 28, 35, 36]) L.push([v, low(v, 'C', 1)], [v, low(v, 'C', v - 1)]); L.push([20, '\\frac{6!}{3!\\,3!}'], [35, '\\frac{7!}{3!\\,4!}'], [70, '\\frac{8!}{4!\\,4!}'], [15, '\\frac{6!}{4!\\,2!}'], [56, '\\frac{8!}{5!\\,3!}']); return { pool: deal(r, group(L).filter(e => e[0] > 3), 4) }; } });
const repeat = match({ size: [3, 6], start(r) { const L = [], V = 'xyzw'; for (const n of range(2, 6)) for (const k of range(1, 6)) { const v = Cm(n + k - 1, k); if (v > 90) continue; L.push([v, low(n, 'H', k)], [v, low(n + k - 1, 'C', k)]); if (n > 1 && n < 5) L.push([v, `${V.slice(0, n).split('').join('+')}=${k}`]); } return { pool: deal(r, group(L).filter(e => e[0] > 4), 4) }; }, word: () => '개수가 같은 것끼리', rule: '개수가 같은 것끼리' });
const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]];
const given = match({ size: [3, 6], start(r) { const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]); return { p, q, pool: deal(r, r.shuffle(FR).slice(0, 7).map(([a, b]) => { const n = p * a, d = q * b, k = b * r.int(1, 3); return [fracTex(a, b), [`P(A\\cap B)=${fracTex(n, d)}`, `P(B\\mid A)=${fracTex(a, b)}`, `P(A\\cap B^{C})=${fracTex(p * (b - a), d)}`, `P(B^{C}\\mid A)=${fracTex(b - a, b)}`]]; })) }; }, cap: c => `P(A)=${fracTex(c.p, c.q)}`, word: () => 'P(B|A)가 같은 것끼리', show: v => v });
const binomial = match({ start(r) { const vr = r() < .5, L = []; for (const [a, b] of [...FR.slice(0, 9), [1, 6], [1, 10], [3, 10]]) for (const n of [...range(4, 30), 32, 36, 40, 45, 48, 50, 54, 60, 64, 72, 75, 80, 90, 100, 120, 150, 180, 200]) { const v = vr ? n * a * (b - a) / b / b : n * a / b; if (v % 1 === 0 && v > 1 && v < 40) L.push([v, `B(${n},${fracTex(a, b)})`]); } return { vr, pool: deal(r, group(L), 5) }; }, cap: c => c.vr ? 'V(X)' : 'E(X)', word: c => c.vr ? '분산이 같은 것끼리' : '평균이 같은 것끼리' });
const addP = { rule: '더해서', size: [5, 6], same: (a, b) => a === b, zero: 0, add: (a, b) => a + b, max: 5, start: () => ({}), tile(r, lv) { const v = r.pick(lv ? [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 8, 9] : [2, 2, 3, 3, 4, 4, 6, 6, 1]), t = fracTex(v, 12); return { v, t: lv > 1 && r() < .22 ? `1-${fracTex(12 - v, 12)}` : t }; }, show: v => fracTex(v, 12), good: v => v <= 12 && (v === 12 || v % 2 === 1 || v === 10 || v === 8) };
const rat = (a, b) => { const n = a[0] * b[0], d = a[1] * b[1], k = gcd(n, d); return [n / k, d / k]; };
const mulP = { rule: '곱해서', size: [5, 6], same: (a, b) => a[0] === b[0] && a[1] === b[1], zero: [1, 1], add: rat, max: 5, start: () => ({}), tile(r, lv) { const v = r.pick(lv ? FR : [[1, 2], [1, 2], [1, 3], [2, 3], [2, 3], [3, 4], [1, 4], [4, 5], [2, 5], [3, 5]]); return { v, t: lv > 1 && r() < .22 ? `1-${fracTex(v[1] - v[0], v[1])}` : fracTex(...v) }; }, show: v => fracTex(...v), good: v => v[1] <= 30 };
const u = (subject, id, title, kit) => ({ id, subject, title, kit });
export const MORE_SKEWER = [
  u('미적분Ⅰ', 'one_side', '극한', oneSide), u('미적분Ⅰ', 'limit', '함수의 극한값', limit), u('미적분Ⅰ', 'slope_at', '미분계수 계산', slopeAt), u('미적분Ⅰ', 'derive', '도함수와 미분법', derive), u('미적분Ⅰ', 'product', '곱의 미분법', product), u('미적분Ⅰ', 'hospital', '로피탈 정리', hospital), u('미적분Ⅰ', 'whole', '부정적분', whole),
  u('기하', 'place', '위치벡터와 성분', place), u('기하', 'dot', '벡터의 내적', dot), u('기하', 'plane', '평면과 구의 벡터 표현', plane),
  u('대수', 'unit_circle', '삼각함수와 단위원', unitCircle), u('대수', 'arith', '등차수열', arith), u('대수', 'geo', '등비수열', geo), u('대수', 'sums', '수열의 합', sums),
  u('확률과 통계', 'permute', '순열', permute), u('확률과 통계', 'choose', '조합', choose), u('확률과 통계', 'repeat', '중복조합', repeat), u('확률과 통계', 'add_p', '확률의 뜻과 덧셈정리', addP), u('확률과 통계', 'given', '조건부확률', given), u('확률과 통계', 'mul_p', '독립과 종속', mulP), u('확률과 통계', 'binomial', '이항분포', binomial),
];
