/* 확률과 통계 문제은행을 다시 푼다. 경우의 수는 되도록 공식을 쓰지 않고 모두 늘어놓아 센다. */
'use strict';
const S = require('./boss-bank-solver.js');
const { ev, near, maths, nums, side, count, C, words, subsets, perms } = S;
const G = (q, i = 0) => maths(q.prompt)[i], strip = t => t.replace(/^\$|\$$/g, '');
const eqs = q => q.equation.split(/,\\quad |,\\ |,\\quad\s*/);
const vars = q => { const e = {}; for (const z of eqs(q)) { const m = /^(.+?)=(.*)$/.exec(z.trim()); if (m) e[m[1].replace(/\\overline\{(\w)\}/g, '$1bar').replace(/\\/g, '')] = ev(m[2]) } return e };
const fact = n => n < 2 ? 1 : n * fact(n - 1);
const frac = /\\dfrac\{\d+\}\{\d+\}|\d+(?:\.\d+)?/g;
const cntText = q => nums(q.equation.replace(/\\text/g, ' ')).map(Math.abs);
// 정규분포표: 문제의 단서에 적힌 값만 쓴다
const table = q => { const T = { 0: 0 }; for (const m of q.prompt.matchAll(/P\(0\\le Z\\le([\d.]+)\)=([\d.]+)/g)) T[+m[1]] = +m[2]; for (const z in T) { const real = phi(+z) - .5; if (Math.abs(real - T[z]) > 6e-4) throw new Error('표의 값이 실제와 다르다 ' + z) } return T };
const phi = z => { const n = 4000, h = z / n; let s = 0; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-((i * h) ** 2) / 2); return .5 + s * h / 3 / Math.sqrt(2 * Math.PI) };
const tail = (T, z) => { const k = Object.keys(T).find(t => near(+t, Math.abs(z), 1e-9)); if (k === undefined) throw new Error('표에 없는 z ' + z); return z >= 0 ? T[k] : -T[k] };    // P(0≤Z≤z), 음수는 부호를 붙인다
function prob(T, expr, m, s) {                                          // P(a≤X≤b), P(X≥a), P(X≤b)
  const X = '(?:\\\\overline\\{X\\})|X'; let r;
  if (r = new RegExp(`P\\((-?[\\d.]+)\\s*\\\\le\\s*(?:${X})\\s*\\\\le\\s*(-?[\\d.]+)\\)`).exec(expr)) return tail(T, (+r[2] - m) / s) - tail(T, (+r[1] - m) / s);
  if (r = new RegExp(`P\\((?:${X})\\s*\\\\ge\\s*(-?[\\d.]+)\\)`).exec(expr)) return .5 - tail(T, (+r[1] - m) / s);
  if (r = new RegExp(`P\\((?:${X})\\s*\\\\le\\s*(-?[\\d.]+)\\)`).exec(expr)) return .5 + tail(T, (+r[1] - m) / s);
  throw new Error('확률식 ' + expr);
}
const normal = t => { const m = /N\((-?\d+),\\ (\d+)\^\{2\}\)/.exec(t); return [+m[1], +m[2]] };
const binom = t => { const m = /B\\left\((n|\d+),\\ (.*?)\\right\)/.exec(t); return [m[1] === 'n' ? null : +m[1], ev(m[2])] };
const pmf = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k);
const zOf = (T, p) => { const k = Object.keys(T).find(z => near(T[z], p, 1e-9)); if (k === undefined) throw new Error('표에 없는 확률 ' + p); return +k };
const conf = q => { const m = /P\(\|Z\|\\le([\d.]+)\)=([\d.]+)/.exec(q.prompt); if (Math.abs(2 * phi(+m[1]) - 1 - m[2]) > 6e-4) throw new Error('신뢰도와 표가 다르다'); return +m[1] };
const near1 = (a, b) => near(a, b, 1e-6);
const dice = [1, 2, 3, 4, 5, 6], two = dice.flatMap(a => dice.map(b => [a, b]));
const die = (s, m) => { if (/동전/.test(s)) return 1 / 2; const k = +m; return /이하/.test(s) ? dice.filter(d => d <= k).length / 6 : /이상/.test(s) ? dice.filter(d => d >= k).length / 6 : /배수/.test(s) ? dice.filter(d => d % k === 0).length / 6 : /약수/.test(s) ? dice.filter(d => k % d === 0).length / 6 : /짝수/.test(s) || /홀수/.test(s) ? 1 / 2 : /의 눈|눈이|^\$\d\$$/.test(s) ? 1 / 6 : NaN };
const setP = (e, t) => {                                                 // 네 칸(A∩B, A만, B만, 둘 다 아님)의 확률에서 사건의 확률
  const cell = [[1, 1], [1, 0], [0, 1], [0, 0]], f = s => { s = s.trim(); if (/\\cup/.test(s)) { const [x, y] = s.split('\\cup').map(f); return c => x(c) || y(c) } if (/\\cap/.test(s)) { const [x, y] = s.split('\\cap').map(f); return c => x(c) && y(c) } const i = s[0] === 'A' ? 0 : 1, n = /\^\{C\}/.test(s); return c => n ? !c[i] : !!c[i] }, P = s => cell.reduce((a, c, i) => a + (f(s)(c) ? e[i] : 0), 0);
  const [x, y] = t.split('\\mid'); return y === undefined ? P(x) : cell.reduce((a, c, i) => a + (f(x)(c) && f(y)(c) ? e[i] : 0), 0) / P(y);
};
const inP = s => /P\((.*)\)/.exec(s)[1];
const cells = (a, b, ab) => { const r = [ab, a - ab, b - ab, 1 - a - b + ab]; if (r.some(x => x < -1e-9)) throw new Error('확률이 음수'); return r };
const letters = q => q.equation.split(/,\\,/).map(z => z.trim());

module.exports = {
  'pm-npr': q => { const [n, r] = nums(q.equation); return words(n, r).filter(w => new Set(w).size === r).length }, 'cb-ncr': q => { const [n, r] = nums(q.equation); return subsets(n, r).length }, 'hr-nhr': q => { const [n, r] = nums(q.equation); return words(n, r).filter(w => w.every((x, i) => !i || x >= w[i - 1])).length },
  'pm-side': q => { const [n, k] = cntText(q), a = Array.from({ length: n }, (_, i) => i); let c = 0; const L = n <= 7 ? perms(a) : null; if (!L) throw new Error('너무 크다'); for (const w of L) { const p = a.filter(i => i < k).map(i => w.indexOf(i)).sort((x, y) => x - y), adj = p.every((x, i) => !i || x === p[i - 1] + 1), sep = p.every((x, i) => !i || x > p[i - 1] + 1); if (/모두 이웃하는|서로 이웃하는|이웃하는/.test(q.prompt) ? adj : /서로 이웃하지 않는|이웃하지 않는/.test(q.prompt) ? sep : 0) c++ } return c },
  'pm-digit': q => { const D = letters(q).map(Number), r = nums(maths(q.prompt)[0])[0]; return words(D.length, r).map(w => w.map(i => D[i])).filter(w => w[0] !== 0 && (!/허락하지 않고/.test(q.prompt) || new Set(w).size === r) && (!/짝수/.test(q.prompt) || w[r - 1] % 2 === 0) && (!/홀수/.test(q.prompt) || w[r - 1] % 2 === 1)).length },
  'pm-rep': q => { const m = maths(q.prompt); if (/함수/.test(q.prompt)) { const [, a, , b] = nums(q.equation.replace(/cdots/g, ' ')); return words(b, a).length } if (/고르는/.test(q.prompt)) return words(+m[1], +m[0]).length; return words(+m[0], +m[1]).length },
  'pm-same': q => perms(letters(q)).length, 'pm-ends': q => { const L = perms(letters(q)); if (/양 끝에 모두/.test(q.prompt)) { const a = maths(q.prompt)[1]; return L.filter(w => w[0] === a && w.at(-1) === a).length } throw new Error('조건') },
  'pm-path': q => { const [, , a, b] = nums(q.equation), [c, d] = nums(maths(q.prompt).at(-1)); const L = perms([...'x'.repeat(a), ...'y'.repeat(b)]), hit = L.filter(w => { let x = 0, y = 0, h = false; for (const s of w) { s === 'x' ? x++ : y++; if (x === c && y === d) h = true } return h }).length; return /지나지 않는/.test(q.prompt) ? L.length - hit : hit },
  'cb-two': q => { const [a, b] = cntText(q), [x, y] = maths(q.prompt).map(Number); return /남학생 .*여학생/.test(q.prompt) ? subsets(a, x).length * subsets(b, y).length : NaN },
  'cb-sym': q => { const n = nums(q.equation); if (/자연수/.test(q.prompt)) { const lo = Math.max(n[0], n[1]), ok = []; for (let k = lo; k < 60; k++) if (C(k, n[0]) === C(k, n[1])) ok.push(k); if (ok.length !== 1) throw new Error('n 이 ' + ok); return ok[0] } const ok = []; for (let r = 0; r <= n[0]; r++) if (r !== n[1] && C(n[0], r) === C(n[0], n[1])) ok.push(r); if (ok.length !== 1) throw new Error('r 이 ' + ok); return ok[0] },
  'cb-least': q => { const [a, b] = cntText(q), r = +maths(q.prompt)[0]; return subsets(a + b, r).filter(s => { const f = s.filter(i => i >= a).length; return /한 명씩/.test(q.prompt) ? f > 0 && f < r : /여학생이 적어도/.test(q.prompt) ? f > 0 : /남학생이 적어도/.test(q.prompt) ? f < r : NaN }).length },
  'cb-fix': q => { const [n, r] = cntText(q), p = q.prompt; return subsets(n, r).filter(s => { const h = i => s.includes(i); if (/A와 B는 반드시 뽑고 C는 뽑지 않는/.test(p)) return h(0) && h(1) && !h(2); if (/A는 반드시 뽑고 B는 뽑지 않는/.test(p)) return h(0) && !h(1); if (/A와 B는 반드시 뽑고/.test(p)) return h(0) && h(1); if (/A는 반드시 뽑고/.test(p)) return h(0); if (/A와 B를? ?.*모두 뽑지/.test(p)) return !h(0) && !h(1); if (/A는 뽑지 않/.test(p)) return !h(0); throw new Error('조건 ' + p) }).length },
  'cb-sum': q => { const T = [...q.equation.matchAll(/([+-]?)\{\}_\{(\d+)\}\\mathrm\{C\}_\{(\d+)\}/g)].map(m => [m[1] === '-' ? -1 : 1, +m[2], +m[3]]), n = T[0][1], st = T[1][2] - T[0][2], end = /\\cdots$/.test(q.equation) ? n : T.at(-1)[2], alt = T[1][0] < 0; let s = 0; for (let k = T[0][2], i = 0; k <= end; k += st, i++) s += (alt && i % 2 ? -1 : 1) * C(n, k); return s },
  'cb-const': q => { const m = /^\\left\((.*?)([+-])(.*)\\right\)\^\{(\d+)\}$/.exec(q.equation); return coefOf(x => ev(`${m[1]}${m[2]}${m[3]}`, { x }), +m[4], 0) },
  'cb-binom': q => { const m = /^\((.*)\)\^\{(\d+)\}$/.exec(q.equation), t = maths(q.prompt)[0], k = t === 'x' ? 1 : nums(t)[0]; return coefOf(x => ev(m[1], { x }), +m[2], k) },
  'hr-word': q => { const [n, r] = cntText(q), v = maths(q.prompt).map(Number); if (v[0] !== n || v[1] !== r) throw new Error('발문과 식이 다르다'); return multi(n, r).length },
  'hr-func': q => { const [, a, , b] = nums(q.equation.replace(/cdots/g, ' ')), st = /f\(x_1\)<f/.test(q.prompt), ge = /f\(x_1\)(>|\\ge)/.test(q.prompt); return words(b, a).filter(w => w.every((x, i) => !i || (ge ? (/\\ge f/.test(q.prompt) ? x <= w[i - 1] : x < w[i - 1]) : st ? x > w[i - 1] : x >= w[i - 1]))).length },
  'hr-eq': q => { const n = q.equation.split('=')[0].split('+').length, s = nums(q.equation).at(-1); return multi(n, s).filter(w => /음이 아닌/.test(q.prompt) || w.every(x => x > 0)).length },
  'hr-low': q => { const s = nums(q.equation).at(-1), L = [...q.prompt.matchAll(/([xyz])\\ge(-?\d+)/g)].map(m => +m[2]), lo = L.length === 3 ? L : (() => { throw new Error('조건') })(); let c = 0; for (let x = lo[0]; x <= s + 9; x++) for (let y = lo[1]; y <= s + 9; y++) if (s - x - y >= lo[2]) c++; return c },
  'hr-par': q => { const s = nums(q.equation).at(-1); return multi(3, s).filter(w => /홀수인 것/.test(q.prompt) ? w[0] % 2 === 1 : w[0] % 2 === 0).length },
  'hr-gift': q => { const [a, b] = cntText(q), n = +maths(q.prompt)[0], A = multi(n, a), B = multi(n, b), p = q.prompt; let c = 0; for (const x of A) for (const y of B) { if (/사탕이 적어도 한 개/.test(p) && x.some(z => !z)) continue; if (/초콜릿이 적어도 한 개/.test(p) && y.some(z => !z)) continue; if (/빈 상자가 없|비어 있는 상자가 없/.test(p) && x.some((z, i) => !z && !y[i])) continue; c++ } return c },
  // 확률
  'pr-dice': q => { const k = +maths(q.prompt).at(-1), p = q.prompt, w = /합/.test(p) ? (a, b) => a + b : /차/.test(p) ? (a, b) => Math.abs(a - b) : (a, b) => a * b; return two.filter(([a, b]) => { const v = w(a, b); return /이상/.test(p) ? v >= k : /이하/.test(p) ? v <= k : /배수/.test(p) ? v % k === 0 : v === k }).length / 36 },
  'pr-add': q => { const e = {}; for (const m of q.equation.matchAll(/P\(([^)]*)\)=(\\dfrac\{\d+\}\{\d+\})/g)) e[m[1]] = ev(m[2]); const a = e.A, b = e.B, ab = 'A\\cap B' in e ? e['A\\cap B'] : a + b - e['A\\cup B']; return setP(cells(a, b, ab), inP(G(q))) },
  'pr-ball': q => { const [a, b] = cntText(q), r = +maths(q.prompt)[0], L = subsets(a + b, r).map(s => s.filter(i => i < a).length), p = q.prompt, f = /같은 색/.test(p) ? x => x === 0 || x === r : /다른 색/.test(p) ? x => x === 1 && r === 2 : /파란 공이 적어도/.test(p) ? x => x < r : /빨간 공이 적어도/.test(p) ? x => x > 0 : /모두 빨간/.test(p) ? x => x === r : /모두 파란/.test(p) ? x => x === 0 : /파란 공이 꼭 한 개/.test(p) ? x => x === r - 1 : /빨간 공이 꼭 한 개/.test(p) ? x => x === 1 : null; return L.filter(f).length / L.length },
  'pr-line': q => { const n = cntText(q)[0], L = perms(Array.from({ length: n }, (_, i) => i)), p = q.prompt; return L.filter(w => { const a = w.indexOf(0), b = w.indexOf(1); return /앞에/.test(p) ? a < b : /양 끝/.test(p) ? Math.abs(a - b) === n - 1 : /이웃하지/.test(p) ? Math.abs(a - b) > 1 : /이웃/.test(p) ? Math.abs(a - b) === 1 : NaN }).length / L.length },
  'pr-card': q => { const [n, r, k] = maths(q.prompt).map(Number), L = subsets(n, r).map(s => s.map(x => x + 1)), p = q.prompt; return L.filter(s => /가장 큰/.test(p) ? s.at(-1) === k : /가장 작은/.test(p) ? s[0] === k : /들어갈/.test(p) ? s.includes(k) : NaN).length / L.length },
  'pr-mult': q => { const n = nums(q.equation).at(-1), [a, b] = maths(q.prompt).map(Number), p = q.prompt; return count(1, n, x => { const u = x % a === 0, v = x % b === 0; return /도 아니고/.test(p) ? !u && !v : /이거나/.test(p) ? u || v : /이고|이면서/.test(p) ? u && v : NaN }) / n },
  'cd-frac': q => { const e = {}; for (const m of q.equation.matchAll(/P\(([^)]*)\)=(\\dfrac\{\d+\}\{\d+\})/g)) e[m[1]] = ev(m[2]); if ('B\\mid A' in e) return e.A * e['B\\mid A']; return setP(cells(e.A, e.B, e['A\\cap B']), inP(G(q))) },
  'cd-count': q => { const [s, a, b, ab] = nums(q.equation); return setP(cells(a / s, b / s, ab / s), inP(G(q))) },
  'cd-draw': q => { const [a, b] = cntText(q), n = a + b; let t = 0, c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; t++; const x = i < a, y = j < a, p = q.prompt; if (/첫 번째는 당첨, 두 번째는 꽝/.test(p) ? x && !y : /첫 번째는 꽝, 두 번째는 당첨/.test(p) ? !x && y : /두 번째에 당첨/.test(p) ? y : /두 번 모두 당첨/.test(p) ? x && y : (() => { throw new Error('조건 ' + p) })()) c++ } return c / t },
  'cd-table': q => { const n = nums(q.equation), T = { 남: { 버스: n[0], 도보: n[1] }, 여: { 버스: n[2], 도보: n[3] } }, m = /한 명이 (.+?)(?:로 통학할|학생일) 때, 그 학생이 (.+?)(?:로 통학할|학생일) 확률/.exec(q.prompt), is = (k, r, c) => k === r || k === c; let u = 0, v = 0; for (const r in T) for (const c in T[r]) if (is(m[1], r, c)) { v += T[r][c]; if (is(m[2], r, c)) u += T[r][c] } return u / v },
  'cd-bayes': q => { const [a, b] = cntText(q), [x, y] = nums(maths(q.prompt).slice(0, 2).join(' ')), A = a * x, B = b * y; if (a + b !== 100) throw new Error('비율'); return (/기계 B에서/.test(q.prompt) ? B : A) / (A + B) },
  'cd-bag': q => { const [a, b, c, d] = cntText(q), A = a / (a + b) / 2, B = c / (c + d) / 2; return /A에서/.test(q.prompt) ? A / (A + B) : /B에서/.test(q.prompt) ? B / (A + B) : A + B },
  'id-op': q => { const [a, b] = [...q.equation.matchAll(/\\dfrac\{\d+\}\{\d+\}/g)].map(m => ev(m[0])); return setP(cells(a, b, a * b), inP(G(q, 1))) },
  'id-back': q => { const e = {}; for (const m of q.equation.matchAll(/P\(([^)]*)\)=(\\dfrac\{\d+\}\{\d+\})/g)) e[m[1]] = ev(m[2]); const b = 'A\\cup B' in e ? S.solve1(b => e.A + b - e.A * b - e['A\\cup B']) : e['A\\cap B'] / e.A; if (b <= 0 || b >= 1) throw new Error('확률 범위'); return b },
  'id-trial': q => { const [p, n] = eqs(q).map(z => ev(side(z))), m = maths(q.prompt), s = q.prompt; if (/성공할 확률이/.test(s)) { if (!near1(ev(m[0]), p) || +m[1] !== n) throw new Error('발문과 식이 다르다'); return pmf(n, p, nums(m.at(-1))[0]) } const d = /번 던질 때, (.*?)[이가] \$\d+\$번/.exec(s)[1], w = die(/동전/.test(s) ? '동전' : d, nums(d)[0]); if (!near1(w, p)) throw new Error(`적힌 p 와 다르다 ${w}`); return pmf(n, p, nums(m.at(-1))[0]) },
  'id-two': q => { const [a, b] = [...q.equation.matchAll(/\\dfrac\{\d+\}\{\d+\}/g)].map(m => ev(m[0])), p = q.prompt; return /모두 틀릴/.test(p) ? (1 - a) * (1 - b) : /적어도 한/.test(p) ? 1 - (1 - a) * (1 - b) : /한 사람만/.test(p) ? a * (1 - b) + b * (1 - a) : /모두 맞/.test(p) ? a * b : NaN },
  'id-least': q => { const [p, n] = eqs(q).map(z => ev(side(z))), s = q.prompt; let c = 0; for (let k = 0; k <= n; k++) if (/적어도 한 번/.test(s) ? k > 0 : /두 번 이상/.test(s) ? k > 1 : /한 번 이하/.test(s) ? k < 2 : NaN) c += pmf(n, p, k); return c },
  'id-walk': q => { const s = q.prompt, m = maths(s), coin = /^동전/.test(s), p = coin ? .5 : die('배수', m[0]), st = [...s.matchAll(/\$([+-]\d+)\$/g)].map(z => +z[1]), n = +/\$(\d+)\$번 던질/.exec(s)[1], t = +m.at(-1); let c = 0; for (let k = 0; k <= n; k++) if (st[0] * k + st[1] * (n - k) === t) c += pmf(n, p, k); return c },
  // 분포
  'bi-ev': q => { const [n, p] = binom(q.equation), w = G(q); return /^E/.test(w) ? n * p : /^V/.test(w) ? mom(n, p).v : Math.sqrt(mom(n, p).v) },
  'bi-word': q => { const s = q.prompt, n = nums(q.equation)[0], d = /번 던져 (.*?)[이가] 나오는/.exec(s)[1], p = die(/^동전/.test(s) ? '동전' : d, nums(d)[0]), M = mom(n, p), w = maths(s).at(-1); return /^E/.test(w) ? M.m : /^V/.test(w) ? M.v : Math.sqrt(M.v) },
  'bi-back': q => { const [m, v] = eqs(q).map(z => ev(side(z))), p = 1 - v / m, n = m / p; if (Math.abs(n - Math.round(n)) > 1e-9) throw new Error('n 이 정수가 아니다'); return maths(q.prompt).at(-1) === 'n' ? n : p },
  'bi-lin': q => { const [n, p] = binom(q.equation), M = mom(n, p), m = /^(E|V|\\sigma)\((.*)\)$/.exec(maths(q.prompt)[0]), f = S.F(m[2], 'X'), a = f(1) - f(0); return m[1] === 'E' ? f(M.m) : m[1] === 'V' ? a * a * M.v : Math.abs(a) * Math.sqrt(M.v) },
  'bi-ratio': q => { const [, p] = binom(q.equation), m = /P\(X=(\d+)\)=(.*?)(?:\\,)?P\(X=(\d+)\)/.exec(G(q)), r = m[2] ? ev(m[2]) : 1, ok = []; for (let n = +m[1]; n < 80; n++) if (Math.abs(pmf(n, p, +m[1]) / (r * pmf(n, p, +m[3])) - 1) < 1e-9) ok.push(n); if (ok.length !== 1) throw new Error('n 이 ' + ok); return ok[0] },
  'bi-sq': q => { const [n, p] = binom(q.equation); return mom(n, p).s }, 'bi-score': q => { const s = maths(q.prompt), p = ev(s[0]), [w, l, n] = s.slice(1).map(Number); return n * (p * w - (1 - p) * l) },
  'nm-z': q => { const [m, s] = normal(q.equation); return (nums(G(q))[0] - m) / s },
  'nm-back': q => { const e = vars(q), w = maths(q.prompt).at(-1).replace('\\', ''); return w === 'm' ? e.x - e.z * e.sigma : w === 'x' ? e.m + e.z * e.sigma : (e.x - e.m) / e.z },
  'nm-eq': q => { const [x, y] = q.equation.split(',\\quad ').map(normal), m = /P\(X(\\ge|\\le)(-?\d+)\)=P\(Y(\\ge|\\le) ?k\)/.exec(G(q)), z = (+m[2] - x[0]) / x[1]; return y[0] + (m[1] === m[3] ? z : -z) * y[1] },
  'nm-prob': q => prob(table(q), G(q), ...normal(q.equation)),
  'nm-find': q => { const T = table(q), [m, s] = normal(q.equation), g = G(q), p = +/=([\d.]+)$/.exec(g)[1]; if (/-k/.test(g)) return zOf(T, p / 2) * s; const up = /X\\ge k/.test(g), z = p >= .5 ? zOf(T, +(p - .5).toFixed(4)) : -zOf(T, +(.5 - p).toFixed(4)); return m + (up ? -z : z) * s },
  'nm-binom': q => { const [n, p] = binom(q.equation), M = mom(n, p); if (n * p < 5 || n * (1 - p) < 5) throw new Error('정규근사 조건'); return prob(table(q), G(q), M.m, Math.sqrt(M.v)) },
  'sm-back': q => { const e = {}; for (const z of eqs(q)) e[/overline/.test(z) ? 's' : /sigma/.test(z) ? 'S' : 'n'] = ev(side(z)); return 'n' in e ? e.s * Math.sqrt(e.n) : (e.S / e.s) ** 2 },
  'sm-esv': q => { const e = vars(q), w = maths(q.prompt).at(-1); return /^E/.test(w) ? e.m : /^V/.test(w) ? e.sigma ** 2 / e.n : e.sigma / Math.sqrt(e.n) },
  'sm-min': q => { const [s, t] = nums(q.equation); let n = 1; while (s / Math.sqrt(n) > t + 1e-12) n++; return n },
  'sm-prob': q => { const [m, s] = normal(q.equation), n = +/n=(\d+)/.exec(q.equation)[1]; return prob(table(q), maths(q.prompt)[1], m, s / Math.sqrt(n)) },
  'sm-findn': q => { const T = table(q), [m, s] = normal(q.equation), g = /P\(\\overline\{X\}(\\ge|\\le)(-?[\d.]+)\)=([\d.]+)/.exec(q.prompt), d = +g[2] - m, p = +g[3]; if ((g[1] === '\\ge') !== d > 0 || p >= .5) throw new Error('방향'); return (zOf(T, +(.5 - p).toFixed(4)) * s / Math.abs(d)) ** 2 },
  'sm-pop': q => { const t = q.equation.replace(/^[\s\S]*?X&/, ''), xs = t.split('&\\text')[0].split('&').map(Number), ps = [...q.equation.matchAll(/\\dfrac\{\d+\}\{\d+\}/g)].map(m => ev(m[0])); if (!near1(ps.reduce((a, b) => a + b, 0), 1) || xs.length !== ps.length) throw new Error('분포표'); const m = xs.reduce((s, x, i) => s + x * ps[i], 0), v = xs.reduce((s, x, i) => s + x * x * ps[i], 0) - m * m, n = +maths(q.prompt)[0], w = maths(q.prompt).at(-1); return /^E/.test(w) ? m : /^V/.test(w) ? v / n : Math.sqrt(v / n) },
  'cf-err': q => { const e = vars(q), h = conf(q) * e.sigma / Math.sqrt(e.n); return /길이/.test(q.prompt) ? 2 * h : h },
  'cf-int': q => { const [x, s, n] = nums(q.equation), h = conf(q) * s / Math.sqrt(n); return t => { const [a, b] = nums(strip(t)); return near1(a, x - h) && near1(b, x + h) } },
  'cf-n': q => { const [s, L] = nums(q.equation); return (2 * conf(q) * s / L) ** 2 },
  'cf-scaleL': q => { const L = nums(q.equation)[0], k = ev(maths(q.prompt)[0]); return L / Math.sqrt(k) }, 'cf-scaleN': q => { const n = nums(q.equation)[0], k = ev(maths(q.prompt)[0]); return n / (k * k) },
  'cf-back': q => { const [a, b] = nums(q.equation), h = (b - a) / 2, z = conf(q), v = maths(q.prompt).map(Number).filter(Number.isFinite); return /표본평균은/.test(q.prompt) ? (a + b) / 2 : /표본의 크기는/.test(q.prompt) ? (z * v[0] / h) ** 2 : h * Math.sqrt(v[0]) / z },
  'cf-minn': q => { const [s, e] = nums(q.equation), z = conf(q); let n = 1; while (z * s / Math.sqrt(n) > e + 1e-12) n++; return n }
};
function multi(n, r) { if (n === 1) return [[r]]; const o = []; for (let i = 0; i <= r; i++) for (const w of multi(n - 1, r - i)) o.push([i, ...w]); return o }
function mom(n, p) { let m = 0, s = 0; const L = Math.log; let lf = [0]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + L(i); for (let k = 0; k <= n; k++) { const w = Math.exp(lf[n] - lf[k] - lf[n - k] + k * L(p) + (n - k) * L(1 - p)); m += k * w; s += k * k * w } return { m, v: s - m * m, s } }
// (…)^n 전개식에서 x^k 의 계수: 단위원 위의 값을 평균 낸다(복소수 대신 정수 점 보간을 피한다)
function coefOf(f, n, k) {                                                // f = p x^i + q x^j 를 값으로 알아낸 뒤 항을 하나씩 곱한다
  const T = []; let rest = [2, 3].map(f);
  for (const [i, j] of [[1, 0], [1, -1], [2, -1], [1, -2], [2, 0], [2, -2], [3, -1], [2, 1], [3, 0]]) { const D = 2 ** i * 3 ** j - 3 ** i * 2 ** j, p = (rest[0] * 3 ** j - rest[1] * 2 ** j) / D, q = (2 ** i * rest[1] - 3 ** i * rest[0]) / D; if ([5, 7].every(x => near1(p * x ** i + q * x ** j, f(x)))) { T.push([p, i], [q, j]); break } }
  if (!T.length) throw new Error('두 항이 아니다');
  let M = new Map([[0, 1]]); for (let t = 0; t < n; t++) { const N = new Map(); for (const [e, c] of M) for (const [p, i] of T) N.set(e + i, (N.get(e + i) || 0) + c * p); M = N } return M.get(k) || 0;
}
