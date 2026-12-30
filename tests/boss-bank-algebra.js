/* 대수 문제은행을 다시 푼다. 숫자를 돌려주면 그 값인 보기가, 함수를 돌려주면
   그 함수를 참으로 만드는 보기가 정답이어야 한다(딱 하나). */
'use strict';
const S = require('./boss-bank-solver.js');
const { ev, F, zeros, near, maths, nums, side, count } = S;
const rhs = q => side(q.equation), G = (q, i = 0) => maths(q.prompt)[i], strip = t => t.replace(/^\$|\$$/g, '');
const eqs = q => q.equation.split(/,\\quad |,\\ /);
const vars = q => { const e = {}; for (const z of eqs(q)) { const m = /^([a-zA-Z]|\\theta|a_\{\d+\}|S_\{\d+\})=(.*)$/.exec(z); if (m) e[m[1].replace(/[{}\\]/g, '')] = ev(m[2].replace(/\^\{\\circ\}/, '')) } return e };
const deg = z => z * Math.PI / 180, PI = Math.PI;
// 한 변수 식의 최대·최소를 촘촘히 훑는다(끝점 포함)
const scan = (f, a, b, n = 7200) => { let lo = 1 / 0, hi = -1 / 0; for (let i = 0; i <= n; i++) { const v = f(a + (b - a) * i / n); lo = Math.min(lo, v); hi = Math.max(hi, v) } return [lo, hi] };
const ext = (q, f, a, b) => scan(f, a, b)[/최댓값/.test(q.prompt) ? 1 : 0];
const blank = q => { const [l, r] = q.equation.replace(/\\quad\(a>0\)/, '').split('='), b = /^(\d+|a)/.exec(r)[1], base = b === 'a' ? 3 : +b; return Math.log(ev(l, { a: 3 })) / Math.log(base) };
const quadrant = t => { t = ((t % (2 * PI)) + 2 * PI) % (2 * PI); return Math.floor(t / (PI / 2)) + 1 };
const same = (v, xs, f) => t => xs.every(x => { let a; try { a = F(strip(t), v)(x) } catch (_) { return false } return near(a, f(x), 1e-6) });
const seq = (a, step, n) => { const A = [NaN, a]; for (let i = 1; i < n; i++) A.push(step(A[i], i)); return A };
// 조건을 만족하는 등차수열(첫째항·공차)을 정수에서 찾아 하나뿐인지 본다
const arith = (f, lo = -140, hi = 140) => { const r = []; for (let d = -30; d <= 30; d++) for (let a = lo; a <= hi; a++) if (f(k => a + (k - 1) * d)) r.push([a, d]); return r };
const idx = s => [...s.matchAll(/a_\{(\d+)\}/g)].map(m => +m[1]);
// 등차: a_p=…, a_p+a_q=… 꼴의 조건들을 일차식으로 풀어 a_n 을 구한다(중간항 관계만으로 정해지는 물음도 두 값으로 확인)
const arSolve = (conds, ask) => {
  const rows = conds.map(z => { const [l, r] = z.split('='), k = idx(l); return [k.length, k.reduce((s, i) => s + i - 1, 0), +r] }), w = idx(ask), t = [w.length, w.reduce((s, i) => s + i - 1, 0)];
  const pairs = rows.length === 1 ? [0, 1, 5].map(d => [(rows[0][2] - rows[0][1] * d) / rows[0][0], d]) : (() => { const [[a, b, c], [d, e, f]] = rows, D = a * e - b * d; return [[(c * e - b * f) / D, (a * f - c * d) / D]] })();
  const v = pairs.map(([a, d]) => t[0] * a + t[1] * d); if (v.some(x => !near(x, v[0]))) throw new Error('정해지지 않는다'); return { v: v[0], a: pairs[0][0], d: pairs[0][1] };
};
const sum = (a, b, f) => { let s = 0; for (let i = a; i <= b; i++) s += f(i); return s };
const sigma = tex => { const m = /^\\sum_\{k=1\}\^\{(\d+)\}([\s\S]*)$/.exec(tex.trim()); return sum(1, +m[1], F(m[2], 'k')) };
const tri = e => { const a = e.a, b = e.b, C = deg(e.C); return { a, b, c: Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C)), C } };
const cosAt = (s, w) => { const [a, b, c] = s; if (a + b <= c || b + c <= a || a + c <= b) throw new Error('삼각형이 아니다'); return { A: (b * b + c * c - a * a) / (2 * b * c), B: (a * a + c * c - b * b) / (2 * a * c), C: (a * a + b * b - c * c) / (2 * a * b) }[w] };
const roots2pi = f => zeros(f, 0, 2 * PI - .001, .01).filter(x => x > -1e-6 && x < 2 * PI - 1e-6);
const domain = q => /\(([^()]*)\\le x\\le ([^()]*)\)/.exec(q.equation).slice(1).map(z => ev(z));
const cut = q => rhs(q).split('\\quad')[0];

module.exports = {
  'exp-law': blank, 'exp-pow': blank, 'root-mul': blank, 'root-nest': blank,
  'exp-neg': q => ev(q.equation), 'exp-rat': q => ev(q.equation), 'exp-ratneg': q => ev(q.equation),
  'exp-sq': q => { const l = q.equation.split('=')[0], v = +side(q.equation); const x = zeros(z => ev(l, { a: 2, x: z }) - v, .01, 12, .01); if (!x.length) throw new Error('실수 x 가 없다'); return ev(G(q), { a: 2, x: x.at(-1) }) },
  'exp-sub': q => { const [b, v] = nums(q.equation.replace(/[{}^x]/g, ' ')); return ev(G(q), { x: Math.log(v) / Math.log(b) }) },
  'log-sum': q => ev(q.equation), 'log-inv': q => ev(q.equation), 'log-def': q => ev(q.equation), 'log-pow': q => ev(q.equation), 'log-chain': q => ev(q.equation),
  'log-ab': q => { const e = {}; for (const z of eqs(q)) { const m = /\\log(?:_\{?\d+\}?)? ?(\d+)=([ab])/.exec(z); e[m[2]] = ev(z.split('=')[0]) } const v = ev(G(q)); return t => near(ev(strip(t), e), v) },
  'log-quad': q => { const f = F(q.equation.split('=')[0]), z = zeros(f, -15, 15, .01), b = ev(/\\log_\{(\d+)\}/.exec(q.prompt)[1]); if (z.length !== 2) throw new Error('실근이 두 개가 아니다'); return b ** z[0] * b ** z[1] },
  'log-k': q => { const v = [[2, 5], [3, 7], [5, 2]].map(([a, b]) => [Math.log(b) / Math.log(a), ev(G(q), { a, b })]); return t => v.every(([k, x]) => near(ev(strip(t), { k }), x)) },
  'log-digit': q => { const [, b, L] = /\\log (\d+)=([\d.]+)/.exec(q.equation), n = +/\^\{(\d+)\}/.exec(G(q))[1], d = (BigInt(b) ** BigInt(n)).toString().length; if (Math.floor(n * L) + 1 !== d) throw new Error('주어진 값으로는 다른 답'); return t => t === `${d}자리` },
  // 지수·로그함수
  'expf-fix': q => t => { const [x, y] = nums(t); return [2, 3, .5].every(a => near(ev(cut(q), { a, x }), y)) },
  'expf-asy': q => { const f = F(cut(q)), v = Math.abs(f(60)) < Math.abs(f(-60)) ? f(60) : f(-60); return t => near(+side(strip(t)), v, 1e-6) },
  'expf-val': q => F(rhs(q))(nums(G(q))[0]),
  'expf-move': q => { const [a, b] = nums(maths(q.prompt).filter(z => /^-?\d+$/.test(z)).join(' ')); return F(rhs(q))(0 - a) + b },
  'expf-ext': q => ext(q, F(cut(q)), ...domain(q)), 'expf-sqext': q => ext(q, F(cut(q)), ...domain(q)), 'logf-ext': q => ext(q, F(cut(q)), ...domain(q)),
  'expf-eq': q => { const [l, r] = q.equation.split('='), g = x => Math.log(ev(l, { x })) - Math.log(ev(r, { x })); return S.solve1(g) },
  'expf-ineq': q => ineq(q), 'logf-dom': q => { const f = F(rhs(q)); return t => { const c = condOf(strip(t).replace(/\\\{x\\mid\s*/, '').replace(/\\\}/, '')); return sample.every(x => Number.isFinite(f(x)) === c(x)) } },
  'expf-quad': q => { const z = zeros(x => ev(q.equation.split('=')[0], { x }) / (1 + ev(q.equation.split('=')[0], { x: 0 }) ** 2 * 0 + 4 ** Math.max(x, 0)), -6, 9, .01); if (z.length !== 2) throw new Error('실근 ' + z); return /합/.test(q.prompt) ? z[0] + z[1] : z[0] * z[1] },
  'logf-inv': q => { const v = nums(G(q).replace('^{-1}', ''))[0], f = F(rhs(q)); const z = zeros(x => Math.log(Math.max(f(x) + 60, 1e-9)) - Math.log(v + 60), -8, 14, .01); return z[0] },
  'logf-val': q => F(rhs(q))(nums(G(q))[0]),
  'logf-eq': q => { const [l, r] = q.equation.split('='), o = []; for (let k = -400; k <= 400; k++) { const v = ev(l, { x: k / 2 }) - ev(r, { x: k / 2 }); if (Number.isFinite(v) && Math.abs(v) < 1e-9) o.push(k / 2) } if (o.length !== 1) throw new Error('해 ' + o); return o[0] },
  'logf-invexp': q => { const f = F(rhs(q)); return t => [-1, 0, 1.5, 3].every(y => { const x = F(side(strip(t)))(y); return near(f(x), y, 1e-6) }) },
  'logf-quad': q => { const f = u => ev(q.equation.split('=')[0], { x: Math.exp(u) }), z = zeros(f, -9, 13, .01); if (z.length !== 2) throw new Error('근 ' + z.length); return Math.exp(z[0] + z[1]) },
  'logf-ineq': q => { const m = /^(.*?)(\\le(?!ft)|\\ge|<|>)(.*)$/.exec(q.equation); return count(-200, 3000, x => { const l = ev(m[1], { x }), r = ev(m[3], { x }); return Number.isFinite(l) && (m[2] === '<' ? l < r - 1e-9 : m[2] === '>' ? l > r + 1e-9 : m[2] === '\\le' ? l <= r + 1e-9 : l >= r - 1e-9) }) },
  'logf-dist': q => { const k = +/y=(-?\d+)/.exec(G(q))[1], b = [...q.equation.matchAll(/\\log_\{(\d+)\}/g)].map(m => +m[1]); return Math.abs(b[0] ** k - b[1] ** k) },
  // 일반각과 삼각함수
  rad: q => ev(q.equation), deg: q => { const v = ev(q.equation) * 180 / PI; return t => near(+nums(t)[0], v) && /circ/.test(t) },
  quad: q => { const t = `제${quadrant(ev(q.equation))}사분면`; return c => c === t },
  coterm: q => { const v = ((nums(q.equation)[0] % 360) + 360) % 360; return t => nums(t)[0] === v },
  sector: q => { const e = vars(q); return /호의/.test(q.prompt) ? e.r * e.theta : e.r * e.r * e.theta / 2 },
  'sector-back': q => { const e = vars(q), r = 2 * e.S / e.l; return /반지름/.test(q.prompt) ? r : e.l / r }, 'sector-peri': q => { const e = vars(q), l = 2 * e.S / e.r; if (l / e.r >= 2 * PI) throw new Error('중심각이 한 바퀴를 넘는다'); return 2 * e.r + l },
  'sector-max': q => { const P = nums(q.equation).at(-1); let b = [0]; for (let r = .125; r < P / 2; r += .125) { const s = r * (P - 2 * r) / 2; if (s > b[0]) b = [s, r] } const [s, r] = b; return /그 넓이/.test(q.prompt) ? s : /호의/.test(q.prompt) ? P - 2 * r : r },
  coin: q => { const m = /^(.*)<\\theta<(.*)$/.exec(q.equation), a = ev(m[1]), b = ev(m[2]), n = maths(q.prompt).map(z => /^(\d*)\\theta$/.exec(z)).filter(Boolean).map(z => +(z[1] || 1)); const rel = /일치/.test(q.prompt) ? 0 : /일직선|반대/.test(q.prompt) ? PI : null; if (rel === null) throw new Error('관계'); return t => { const v = ev(strip(t)); if (!(v > a + 1e-9 && v < b - 1e-9)) return false; const d = (n[1] - n[0]) * v - rel; return Math.abs(Math.sin(d / 2)) < 1e-9 } },
  'trig-quad': q => t => { const k = +t[1], x = PI / 4 + (k - 1) * PI / 2; return eqs(q).every(z => { const m = /^(.*)([<>])0$/.exec(z), v = ev(m[1], { theta: x }); return m[2] === '<' ? v < 0 : v > 0 }) },
  'trig-pt': q => { const [x, y] = nums(q.equation), t = Math.atan2(y, x); return ev(maths(q.prompt).at(-1), { theta: t }) },
  'trig-val': q => ev(q.equation),
  'trig-rel': q => { const v = ev(rhs(q)), k = +/제(\d)사분면/.exec(q.prompt)[1], l = q.equation.split('=')[0], z = zeros(x => ev(l, { theta: x }) - v, (k - 1) * PI / 2 + 1e-3, k * PI / 2 - 1e-3, .001); if (z.length !== 1) throw new Error('각 ' + z); return ev(maths(q.prompt).at(-1), { theta: z[0] }) },
  'trig-shift': q => { const [s, c] = eqs(q).map(z => ev(side(z))); if (!near(s * s + c * c, 1)) throw new Error('원 위에 없다'); return ev(G(q), { theta: Math.atan2(s, c) }) },
  'trig-sc': q => theta(q), 'trig-tan': q => theta(q),
  'tg-ext': q => ext(q, F(rhs(q)), 0, 2 * PI), 'tg-per': q => period(F(rhs(q))),
  'tg-abs': q => /주기/.test(q.prompt) ? period(F(rhs(q))) : ext(q, F(rhs(q)), 0, 2 * PI),
  'tg-coef': q => { const M = nums(G(q))[0], m = nums(G(q, 1))[0]; const w = maths(q.prompt).at(-1); if (w === 'b') { const p = ev(maths(q.prompt)[2]); return 2 * PI / p } return w === 'a' ? (M - m) / 2 : (M + m) / 2 },
  'tg-count': q => { const [l, r] = q.equation.split('\\quad')[0].split('='), n = roots2pi(x => ev(l, { x }) - ev(r)).length; return t => t === `${n}개` },
  'tg-quadext': q => ext(q, F(rhs(q)), 0, 2 * PI),
  'tg-ineq': q => { const m = /^(.*?)([<>])(.*?)\\quad/.exec(q.equation), z = roots2pi(x => ev(m[1], { x }) - ev(m[3])), f = x => { const v = ev(m[1], { x }) - ev(m[3]); return m[2] === '<' ? v < 0 : v > 0 }; if (z.length !== 2 || !f((z[0] + z[1]) / 2) || f(z[0] - .01) && z[0] > .02) throw new Error('구간 ' + z); return /-/.test(maths(q.prompt).at(-1)) ? z[1] - z[0] : z[0] + z[1] },
  'tg-eqsum': q => roots2pi(x => ev(q.equation.split('=')[0], { x })).reduce((a, b) => a + b, 0),
  // 삼각형
  'sin-R': q => { const e = vars(q); return 'a' in e ? e.a / Math.sin(deg(e.A)) / 2 : 2 * e.R * Math.sin(deg(e.A)) },
  'cos-side': q => { const t = tri(vars(q)); return t.c * t.c }, 'tri-area': q => { const t = tri(vars(q)); return t.a * t.b * Math.sin(t.C) / 2 }, 'cos-R': q => { const t = tri(vars(q)); return t.c / Math.sin(t.C) / 2 },
  'cos-angle': q => { const s = /\\sin A/.test(q.equation) ? nums(q.equation) : nums(q.equation); return cosAt(s, /\\cos ([ABC])/.exec(G(q))[1]) },
  'tri-3side': q => { const s = nums(q.equation), c = cosAt(s, 'C'); return s[0] * s[1] * Math.sqrt(1 - c * c) / 2 },
  'cos-sum': q => { const e = vars(q), s = nums(q.equation).at(-1), A = deg(e.A), bc = (s * s - e.a * e.a) / (2 + 2 * Math.cos(A)); if (s * s < 4 * bc - 1e-9 || bc <= 0) throw new Error('변의 길이가 실수가 아니다'); return bc * Math.sin(A) / 2 },
  // 수열
  'ar-jump': q => { const p = idx(q.equation)[0], [, v, d] = [0, ...eqs(q).map(z => +side(z))], n = idx(G(q))[0]; return v + (n - p) * d }, 'ar-term': q => { const [a, d] = eqs(q).map(z => +side(z)); return seq(a, x => x + d, 99)[idx(q.prompt)[0]] },
  'ar-mid': q => { const s = q.equation.split(',\\ '); return S.solve1(x => { const [a, b, c] = s.map(z => z === 'x' ? x : +z); return a + c - 2 * b }) },
  'ar-two': q => { const r = arSolve(eqs(q), idx(q.prompt).length ? `a_{${idx(q.prompt)[0]}}` : 'a_{1}'); return /공차/.test(q.prompt) ? r.d : r.v },
  'ar-first': q => { const [a, d] = eqs(q).map(z => +side(z)), A = seq(a, x => x + d, 400), n = A.findIndex(x => /음수/.test(q.prompt) ? x < 0 : x > 0); return t => t === `제${n}항` },
  'ar-sym': q => arSolve([q.equation], maths(q.prompt)[1]).v, 'ar-sys': q => arSolve(eqs(q), maths(q.prompt)[1]).v,
  'ar-sn': q => { const f = F(rhs(q), 'n'), n = idx(q.prompt)[0]; return n === 1 ? f(1) : f(n) - f(n - 1) },
  'ar-three': q => { const [s, t] = eqs(q).map(z => +side(z)), m = s / 3, d = Math.sqrt(/xyz/.test(q.equation) ? m * m - t / m : (t - 3 * m * m) / 2); return /큰/.test(q.prompt) ? m + d : m - d },
  'ge-jump': q => { const p = idx(q.equation)[0], [v, r] = eqs(q).map(z => ev(side(z))), n = idx(G(q))[0]; return v * r ** (n - p) }, 'ge-term': q => { const [a, r] = eqs(q).map(z => ev(side(z))); return seq(a, x => x * r, 30)[idx(q.prompt)[0]] },
  'ge-mid': q => { const [a, b] = nums(q.equation); return Math.sqrt(a * b) }, 'ge-sum': q => { const [a, r] = eqs(q).map(z => ev(side(z))), n = nums(G(q))[0]; return sum(1, n, i => a * r ** (i - 1)) },
  'ge-sym': q => { const k = idx(q.equation), v = +rhs(q), w = idx(maths(q.prompt)[1]), o = [1, 2, 3].map(r => { const a = (v / r ** k.reduce((s, i) => s + i - 1, 0)) ** (1 / k.length); return w.reduce((p, i) => p * a * r ** (i - 1), 1) }); if (o.some(x => !near(x, o[0]))) throw new Error('정해지지 않는다'); return o[0] },
  'ge-two': q => { const [p, s] = idx(q.equation), [u, v] = eqs(q).map(z => ev(side(z))); if ((s - p) % 2 === 0) throw new Error('공비가 둘이다'); const r = Math.sign(v / u) * Math.abs(v / u) ** (1 / (s - p)), w = idx(q.prompt); return w.length ? u * r ** (w[0] - p) : r },
  'ge-sn': q => { const f = F(rhs(q), 'n'), n = idx(q.prompt)[0]; return n === 1 ? f(1) : f(n) - f(n - 1) },
  'ge-block': q => { const [n, m] = [...q.equation.matchAll(/S_\{(\d+)\}/g)].map(z => +z[1]), [a, b] = eqs(q).map(z => +side(z)), k = +/S_\{(\d+)\}/.exec(maths(q.prompt).at(-1))[1]; if (m !== 2 * n || k % n) throw new Error('구간'); return sum(0, k / n - 1, i => a * ((b - a) / a) ** i) },
  'ge-over': q => { const [a, r] = eqs(q).map(z => +side(z)), v = nums(G(q, 1))[0]; let s = 0, n = 0; while (s <= v) s += a * r ** n++; return n },
  'se-lin': q => sigma(q.equation), 'se-sq': q => sigma(q.equation), 'se-tele': q => sigma(q.equation), 'se-root': q => sigma(q.equation),
  'se-ar': q => { const [a, d] = eqs(q).map(z => +side(z)), n = nums(G(q))[0]; return sum(1, n, i => a + (i - 1) * d) },
  'se-lincomb': q => { const [a, b] = eqs(q).map(z => +side(z.replace('k=1', ''))), m = /\^\{(\d+)\}\((.*)\)$/.exec(G(q)), n = +m[1], f = (x, y) => sum(1, n, k => ev(m[2], { a_k: k === 1 ? x - 7 * (n - 1) : 7, b_k: k === n ? y + 3 * (n - 1) : -3 })); return f(a, b) },
  'se-sub': q => { const f = F(side(q.equation.replace('k=1', '')), 'n'), a = n => n === 1 ? f(1) : f(n) - f(n - 1), m = /\^\{(\d+)\}a_\{(.*)\}$/.exec(G(q)); return sum(1, +m[1], k => a(ev(m[2], { k }))) },
  'se-mod': q => { const m = nums(q.equation)[0], n = +/\^\{(\d+)\}/.exec(G(q))[1]; return sum(1, n, k => k % m) },
  // 수학적 귀납법
  'in-lin': q => rec(q), 'in-add': q => rec(q), 'in-cycle': q => rec(q),
  'in-parity': q => { const a = nums(q.equation)[1], c = +/a_\{n\}\+(\d+)/.exec(q.equation)[1]; return seq(a, x => x % 2 ? x + c : x / 2, 60)[idx(q.prompt)[0]] },
  'in-start': q => { const [l, r] = q.equation.split('>'), ok = n => ev(l, { n }) > ev(r, { n }); let m = 40; while (m > 1 && ok(m - 1)) m--; for (let n = 20; n < 40; n++) if (!ok(n)) throw new Error('끝내 성립하지 않는다'); return m },
  'in-step': q => { const [l, r] = q.equation.split('='), g = /\+\(?((?:(?!\+\(|\\cdots).)*?)\)?$/.exec(l.split('\\cdots')[1])[1], R = F(r, 'n'), T0 = F(g.replace(/^\(|\)$/g, ''), 'n'); for (const n of [1, 2, 5]) if (!near(R(n + 1) - R(n), T0(n + 1))) throw new Error('등식이 성립하지 않는다'); return same('k', [1, 2, 5, 8], k => R(k + 1) - R(k)) },
  'in-div': q => { const [l, r] = q.equation.replace('+\\square', '').split('='); const v = [1, 2, 3].map(k => ev(l, { k }) - ev(r, { k })); if (v.some(x => !near(x, v[0]))) throw new Error('상수가 아니다'); return v[0] },
  'in-bern': q => { const [l, r] = q.equation.split('\\quad')[0].replace('+\\square', '').split('='); return t => [[1, .5], [3, .2], [6, 2]].every(([k, h]) => near(ev(strip(t), { k, h }), ev(l, { k, h }) - ev(r, { k, h }))) }
};
const sample = []; for (let x = -40.25; x <= 40; x += .5) sample.push(x);
function condOf(t) { t = t.replace(/\s/g, ''); const c = { '<': (a, b) => a < b, '>': (a, b) => a > b, '\\le': (a, b) => a <= b, '\\ge': (a, b) => a >= b }; let m; if (m = /^(-?\d+)(<|\\le)x(<|\\le)(-?\d+)$/.exec(t)) return x => c[m[2]](+m[1], x) && c[m[3]](x, +m[4]); m = /^x(<|>|\\le|\\ge)(-?\d+)$/.exec(t); if (!m) throw new Error('범위 ' + t); return x => c[m[1]](x, +m[2]) }
function ineq(q) { const m = /^(.*?)(\\le(?!ft)|\\ge|<|>)(.*)$/.exec(q.equation), g = x => Math.log(ev(m[1], { x })) - Math.log(ev(m[3], { x })), up = /</.test(m[2]) || m[2] === '\\le', eq = /e$/.test(m[2]); return t => { const s = strip(t), c = condOf(s); if (eq !== /\\[lg]e/.test(s)) return false; return sample.every(x => (up ? g(x) < 0 : g(x) > 0) === c(x)) } }
function theta(q) { const [l, r] = q.equation.split('='), v = ev(r), z = zeros(x => ev(l, { theta: x }) - v, 0, 2 * PI, .001); if (!z.length) throw new Error('각이 없다'); const w = z.map(x => ev(G(q), { theta: x })); if (w.some(x => !near(x, w[0], 1e-4))) throw new Error('값이 하나로 정해지지 않는다'); return w[0] }
function period(f) { const c = new Set(); for (let d = 1; d <= 24; d++) for (let n = 1; n <= 8 * d; n++) c.add(n / d); for (const r of [...c].sort((a, b) => a - b)) if ([.123, .456, .789, 1.234, 2.345].every(x => near(f(x + r * PI), f(x), 1e-7))) return r * PI; throw new Error('주기') }
function rec(q) { const [a, r] = q.equation.split(/,\\quad /), f = n => x => ev(side(r).replace(/a_\{n\}/g, 'y'), { y: x, n }); return seq(+side(a), (x, n) => f(n)(x), 1 + idx(q.prompt)[0])[idx(q.prompt)[0]] }
