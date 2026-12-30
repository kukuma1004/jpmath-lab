/* 대수 문제은행 — 12개 개념 × 기본·응용·심화.
   범위: 2022 개정 대수. 덧셈정리·점화식의 일반항은 넣지 않는다. */
(function () {
  'use strict';
  const { Q, tools: T } = JPBank;
  const { ri, pick, nz, gcd, F, PI, RT, D, V, neg, sg, co, tl, pw, par, lin, br, poly } = T;
  const B = JPBank.banks.algebra = {};

  // ── 지수 ──────────────────────────────────────────────
  B.exponent = {
    basic: [
      () => {
        const a = pick([2, 3, 5, 7]), m = ri(3, 9), n = ri(2, 7), k = ri(1, 6), c = m + n - k;
        return Q({ kind: 'exp-law', type: '지수법칙', eq: `${a}^{${m}}\\times ${a}^{${n}}\\div ${a}^{${k}}=${a}^{\\square}`, ask: '$\\square$에 알맞은 수는?', c, int: 1,
          w: [[m + n + k, '나눗셈은 지수를 빼요.'], [m * n - k, '곱셈은 지수를 곱하지 않고 더해요.'], [m - n + k, '곱셈과 나눗셈을 바꿔 계산했어요.'], [m + n, '나눗셈을 빠뜨렸어요.']], sib: [c + 1, c - 1, c + 2, c - 2],
          ex: `곱하면 지수를 더하고 나누면 빼요. $${m}+${n}-${k}=${c}$` });
      },
      () => {
        const a = pick([2, 3, 5]), m = ri(2, 6), n = ri(2, 5), k = ri(2, 9), c = m * n + k;
        return Q({ kind: 'exp-pow', type: '지수법칙', eq: `\\left(${a}^{${m}}\\right)^{${n}}\\times ${a}^{${k}}=${a}^{\\square}`, ask: '$\\square$에 알맞은 수는?', c, int: 1,
          w: [[m + n + k, '거듭제곱의 거듭제곱은 지수를 곱해요.'], [m * (n + k), '괄호 밖의 지수까지 묶어 곱했어요.'], [m * n * k, '곱셈은 지수를 더해요.'], [m * n, '뒤의 곱을 빠뜨렸어요.']], sib: [c + 1, c - 1, c + m, c - m],
          ex: `괄호는 $${m}\\times${n}=${m * n}$, 여기에 $${k}$ 만큼 더해 $${c}$ 예요.` });
      },
      () => {
        const a = pick([2, 3, 5]), lim = a === 2 ? 4 : a === 3 ? 3 : 2; let e = ri(-lim, lim); const n = ri(2, 7), m = n + e;
        const val = z => z < 0 ? F(1, a ** -z) : V(a ** z);
        return Q({ kind: 'exp-neg', type: '음의 지수', eq: `${a}^{${-n}}\\times ${a}^{${m}}`, ask: '계산한 값은?', c: val(e),
          w: [[val(-e), '음의 지수를 반대로 읽었어요.'], [neg(val(e)), '음의 지수는 음수가 아니라 역수예요.'], [val(e + 1), '지수의 합을 다시 계산해요.'], [val(e - 1), '지수의 합을 다시 계산해요.'], [neg(val(-e)), '음의 지수는 음수가 아니라 역수예요.'], [a * e, '지수를 밑에 곱했어요.']],
          ex: `지수를 더하면 $${-n}+${par(m)}=${e}$, 그래서 $${a}^{${e}}=${val(e).t}$ 예요.` });
      }],
    applied: [
      () => {
        const [b, q, p] = pick([[2, 3, 2], [2, 3, 4], [2, 4, 3], [2, 5, 3], [2, 5, 4], [2, 5, 2], [2, 4, 5], [2, 3, 5], [3, 2, 3], [3, 3, 2], [3, 4, 3], [3, 3, 4], [5, 2, 3], [5, 3, 2], [4, 2, 3], [3, 4, 2], [2, 6, 5], [6, 2, 3]].filter(z => gcd(z[1], z[2]) === 1)), N = b ** q;
        return Q({ kind: 'exp-rat', type: '유리수 지수', eq: `${N}^{\\frac{${p}}{${q}}}`, ask: '값은?', c: b ** p, pos: 2,
          w: [[F(N * p, q), '지수를 밑에 곱했어요.'], [b ** (p + 1), `$${N}=${b}^{${q}}$ 으로 고친 뒤 지수를 약분해요.`], [b ** (p - 1), `$${N}=${b}^{${q}}$ 으로 고친 뒤 지수를 약분해요.`], [b * p, '거듭제곱을 곱셈으로 계산했어요.'], [b ** q, '지수의 분자를 빠뜨렸어요.']], sib: [b ** (p + 2), p ** b],
          ex: `$${N}=${b}^{${q}}$ 이므로 $${b}^{${q}\\times\\frac{${p}}{${q}}}=${b}^{${p}}=${b ** p}$` });
      },
      () => {
        const m = ri(2, 4); let n = ri(2, 6); while (n === m) n = ri(2, 6);
        const p = ri(1, 5), q = ri(1, 5), c = F(p * n + q * m, m * n);
        const rt = (k, e) => `\\sqrt${k === 2 ? '' : `[${k}]`}{${pw('a', e)}}`;
        return Q({ kind: 'root-mul', type: '거듭제곱근', eq: `${rt(m, p)}\\times ${rt(n, q)}=a^{\\square}\\quad(a>0)`, ask: '$\\square$에 알맞은 수는?', c, pos: 2,
          w: [[F(p + q, m + n), '분모끼리, 분자끼리 더했어요.'], [F(p * q, m * n), '곱셈은 지수를 더해요.'], [F(p + q, m * n), '통분할 때 분자도 바꿔야 해요.'], [F(m * q + n * p, p * q), '근호의 지수가 분모예요.'], [F(p * m + q * n, m * n), '통분할 때 곱하는 수가 바뀌었어요.']], sib: [F(p * n + q * m + 1, m * n), F(p * n + q * m - 1, m * n)],
          ex: `$${F(p, m).t}+${F(q, n).t}=${c.t}$` });
      },
      () => {
        const b = pick([2, 3, 5]), q = pick([2, 3]), p = ri(1, b === 2 ? 4 : 2); if (gcd(p, q) > 1) return B.exponent.applied[2]();
        const N = b ** q, flip = pick([0, 1]);          // (1/N)^{-p/q} 또는 N^{-p/q}
        const g = b ** p, c = flip ? V(g) : F(1, g);
        return Q({ kind: 'exp-ratneg', type: '유리수 지수', eq: flip ? `\\left(\\dfrac{1}{${N}}\\right)^{-\\frac{${p}}{${q}}}` : `${N}^{-\\frac{${p}}{${q}}}`, ask: '값은?', c,
          w: [[flip ? F(1, g) : g, '음의 지수는 역수를 뜻해요.'], [neg(g), '음의 지수는 음수가 아니라 역수예요.'], [neg(F(1, g)), '음의 지수는 음수가 아니라 역수예요.'], [flip ? g * b : F(1, g * b), '지수를 약분할 때 하나를 더 셌어요.'], [flip ? F(1, g * b) : g * b, '역수와 지수를 함께 틀렸어요.']],
          ex: flip ? `역수의 음의 거듭제곱은 $${N}^{\\frac{${p}}{${q}}}=${b}^{${p}}=${g}$` : `$${N}^{\\frac{${p}}{${q}}}=${g}$ 의 역수라서 $${c.t}$` });
      }],
    deep: [
      () => {
        const k = ri(3, 12), plus = pick([1, 1, 0]), kk = k * k, c = plus ? kk - 2 : kk + 2, o = plus ? '+' : '-';
        return Q({ kind: 'exp-sq', type: '곱셈 공식', eq: `a^{x}${o}a^{-x}=${k}`, ask: '$a^{2x}+a^{-2x}$ 의 값은? (단, $a>0$)', c, int: 1, pos: 2,
          w: [[kk, '제곱하면 가운데 항 $2$ 가 생겨요.'], [plus ? kk + 2 : kk - 2, '가운데 항의 부호를 반대로 옮겼어요.'], [2 * k, '제곱 대신 두 배를 했어요.'], [plus ? kk - 1 : kk + 1, '가운데 항은 $2\\cdot a^{x}\\cdot a^{-x}=2$ 예요.']], sib: [(k + 1) ** 2 - 2, (k - 1) ** 2 - 2, (k + 1) ** 2 + 2, (k - 1) ** 2 + 2],
          ex: `양변을 제곱하면 $a^{2x}${o}2+a^{-2x}=${kk}$ 이므로 값은 $${c}$` });
      },
      () => {
        const a = pick([2, 3, 5]), k = ri(2, 6), n = pick([2, 3]), s = pick([1, -1]), base = a ** n, c = s > 0 ? V(k ** n) : F(1, k ** n);
        return Q({ kind: 'exp-sub', type: '치환', eq: `${a}^{x}=${k}`, ask: `$${s > 0 ? base : `\\left(\\dfrac{1}{${base}}\\right)`}^{x}$ 의 값은?`, c, pos: 2,
          w: [[s > 0 ? n * k : F(1, n * k), `$${base}^{x}=(${a}^{x})^{${n}}$ 이라 거듭제곱해야 해요.`], [s > 0 ? F(1, k ** n) : k ** n, '역수를 반대로 봤어요.'], [s > 0 ? k ** n * a : F(1, k ** n * a), '밑을 한 번 더 곱했어요.'], [s > 0 ? k ** (n + 1) : F(1, k ** (n + 1)), '지수를 하나 더 셌어요.'], [s > 0 ? base * k : F(1, base * k), '밑을 그대로 곱했어요.']], sib: [s > 0 ? k ** (n - 1) : F(1, k ** (n - 1))],
          ex: `$${base}=${a}^{${n}}$ 이므로 $${base}^{x}=${k}^{${n}}=${k ** n}$${s > 0 ? '' : `, 그 역수는 $${c.t}$`}` });
      },
      () => {
        const m = ri(2, 4), n = ri(2, 5), p = ri(1, 3), q = ri(1, 3), c = F(p * n + q, m * n);
        const rt = (k, e) => `\\sqrt${k === 2 ? '' : `[${k}]`}{${e}}`;
        return Q({ kind: 'root-nest', type: '겹친 근호', eq: `${rt(m, `${pw('a', p)}\\,${rt(n, pw('a', q))}`)}=a^{\\square}\\quad(a>0)`, ask: '$\\square$에 알맞은 수는?', c, pos: 2,
          w: [[F(p * n + q * m, m * n), '안쪽 근호에도 바깥 근호가 함께 걸려요.'], [F(p + q, m * n), '바깥에 있는 항에는 안쪽 근호가 걸리지 않아요.'], [F(p * n + q, n), '바깥 근호를 빠뜨렸어요.'], [F(p * q, m * n), '지수를 곱하지 않고 더해요.']], sib: [F(p * n + q + 1, m * n), F(p * n + q - 1, m * n)],
          ex: `안쪽은 $a^{${F(p * n + q, n).t}}$, 바깥 근호까지 씌우면 지수를 $${m}$ 으로 나눠 $${c.t}$` });
      }]
  };

  // ── 로그 ──────────────────────────────────────────────
  B.logarithm = {
    basic: [
      () => {
        const a = ri(2, 7), n = ri(1, a < 4 ? 5 : 3), s = pick([1, 1, -1]), N = a ** n, c = s * n;
        return Q({ kind: 'log-def', type: '로그의 뜻', eq: `\\log_{${a}} ${s > 0 ? N : `\\dfrac{1}{${N}}`}`, ask: '값은?', c, sign: 1,
          w: [[s * (n + 1), `$${a}$ 를 몇 번 곱했는지 다시 세요.`], [s * (n - 1), `$${a}$ 를 몇 번 곱했는지 다시 세요.`], [s * a, '밑을 답으로 썼어요.'], [F(1, s * n), '밑과 진수를 바꿔 읽었어요.']], sib: [s * (n + 2)],
          ex: `$${a}^{${c}}=${s > 0 ? N : `\\dfrac{1}{${N}}`}$ 이므로 $${c}$` });
      },
      () => {
        const plus = pick([1, 0]); let a, k, M, N;
        if (plus) { a = pick([6, 6, 10, 10, 12, 2, 3]); k = a > 5 ? pick([1, 2]) : ri(3, 5); const P = a ** k, ds = []; for (let i = 2; i < P; i++) if (P % i === 0) ds.push(i); if (!ds.length) return B.logarithm.basic[1](); M = pick(ds); N = P / M }
        else { a = ri(2, 6); k = ri(1, 3); N = ri(2, 7); M = N * a ** k }
        return Q({ kind: 'log-sum', type: '로그의 성질', eq: `\\log_{${a}} ${M}${plus ? '+' : '-'}\\log_{${a}} ${N}`, ask: '값은?', c: k,
          w: [[k + 1, '진수를 거듭제곱으로 다시 나타내요.'], [k - 1, '진수를 거듭제곱으로 다시 나타내요.'], [plus ? M + N : M - N, '로그의 합은 진수의 합이 아니에요.'], [a ** k, '진수까지만 구했어요.'], [a, '밑을 답으로 썼어요.']], sib: [k + 2, F(1, k + 1), -k],
          ex: `$\\log_{${a}} ${plus ? `(${M}\\times${N})` : `\\dfrac{${M}}{${N}}`}=\\log_{${a}} ${a ** k}=${k}$` });
      },
      () => {
        const a = pick([2, 3, 5]), m = ri(2, a === 5 ? 3 : 4); let b = ri(2, 7); while (b === a) b = ri(2, 7);
        const t = pick([1, 2]), c = b ** t;            // a^{t log_a b} = b^t
        return Q({ kind: 'log-inv', type: '로그의 성질', eq: `${a}^{${t === 1 ? '' : t}\\log_{${a}} ${b}}`, ask: '값은?', c, pos: 2, int: 1,
          w: [[a ** t, '밑이 아니라 진수가 남아요.'], [t * b, '로그 앞의 수는 진수의 지수로 올라가요.'], [a * b, '밑과 진수를 곱했어요.'], [a ** b > 999 ? b ** (t + 1) : a ** b, '로그를 지우고 진수를 지수로 썼어요.'], [b ** (3 - t), '로그 앞의 수를 다시 보세요.']], sib: [c + a, c - 1, c + 1],
          ex: `$${a}^{\\log_{${a}} ${c}}=${c}$${t === 2 ? ` 이고 $2\\log_{${a}} ${b}=\\log_{${a}} ${c}$ 예요.` : ''}` });
      }],
    applied: [
      () => {
        const a = pick([2, 3, 5]), k = ri(2, a === 2 ? 6 : 4); let b = pick([3, 5, 6, 7, 10, 11]); while (b === a) b = pick([3, 5, 6, 7, 10, 11]);
        const j = pick([1, 2]), c = F(k, j);
        return Q({ kind: 'log-chain', type: '밑의 변환', eq: `\\log_{${a ** j}} ${b}\\times\\log_{${b}} ${a ** k}`, ask: '값은?', c, pos: 2,
          w: [[F(j, k), '밑과 진수의 자리가 뒤집혔어요.'], [k * j, '밑의 지수는 분모로 내려가요.'], [k + j, '로그의 곱은 지수의 합이 아니에요.'], [k, '첫 로그의 밑을 다시 보세요.'], [a ** k, '진수를 그대로 썼어요.']], sib: [F(k + 1, j), F(k - 1, j)],
          ex: `밑을 $${b}$ 로 통일해 약분하면 $\\log_{${a ** j}} ${a ** k}=${c.t}$` });
      },
      () => {
        const a = pick([2, 3, 5]); let m = ri(2, 5), n = ri(1, 7); while (n === m) n = ri(1, 7); if (a ** m > 700 || a ** n > 2200) return B.logarithm.applied[1]();
        const c = F(n, m);
        return Q({ kind: 'log-pow', type: '밑의 변환', eq: `\\log_{${a ** m}} ${a ** n}`, ask: '값은?', c, pos: 2,
          w: [[F(m, n), '밑의 지수와 진수의 지수가 바뀌었어요.'], [m * n, '밑의 지수는 분모로 내려가요.'], [Math.abs(n - m), '지수를 빼지 않고 나눠요.'], [F(n + 1, m), `$${a}$ 의 거듭제곱을 다시 세요.`], [F(n, m + 1), `$${a}$ 의 거듭제곱을 다시 세요.`], [F(m + 1, n), '밑의 지수와 진수의 지수가 바뀌었어요.']],
          ex: `$\\log_{${a}^{${m}}} ${a}^{${n}}=${c.t}$` });
      },
      () => {
        let p = ri(1, 4), q = ri(1, 3); while (p === q) q = ri(1, 3);
        let r = p + pick([-1, 1]), s = q; if (r < 1) r = p + 1; if (r === s) r = p + 2;
        const e = (x, y) => `${co(x, 'a')}+${co(y, 'b')}`;
        return Q({ kind: 'log-ab', type: '로그의 성질', eq: `\\log 2=a,\\quad \\log 3=b`, ask: `$\\log ${2 ** p * 3 ** q}$ 을 $a,\\,b$ 로 나타내면?`, c: e(p, q), keep: 1,
          w: [[e(q, p), '$2$ 와 $3$ 의 개수를 바꿔 썼어요.'], [e(r, s), '$2$ 로 나눈 횟수를 다시 세요.'], [e(s, r), '$2$ 와 $3$ 의 개수를 다시 세요.']],
          ex: `$${2 ** p * 3 ** q}=2^{${p}}\\times3^{${q}}$ 이므로 $${e(p, q)}$` });
      }],
    deep: [
      () => {
        const b = pick([2, 3, 5, 6]), L = { 2: .301, 3: .4771, 5: .699, 6: .7781 }[b], n = ri(15, 60), x = n * L, c = Math.floor(x) + 1; if (x % 1 < .02 || x % 1 > .98) return B.logarithm.deep[0]();
        return Q({ kind: 'log-digit', type: '상용로그', eq: `\\log ${b}=${L.toFixed(4)}`, ask: `$${b}^{${n}}$ 은 몇 자리의 정수인가?`, c: `${c}자리`, keep: 0,
          w: [-3, -2, -1, 1, 2, 3].map(z => [`${c + z}자리`, z === -1 ? '정수 부분에 $1$ 을 더해야 자릿수예요.' : null]).slice(...pick([[0, 3], [1, 4], [2, 5], [3, 6]])),
          ex: `$${n}\\times${L.toFixed(4)}=${D(x).t}$ 의 정수 부분이 $${c - 1}$ 이므로 $${c}$자리예요.` });
      },
      () => {
        const a = pick([2, 3]), p = ri(2, a === 2 ? 6 : 4), q = ri(-4, 5) || 1, c = a ** p; if (p * p - 4 * q <= 0) return null;
        return Q({ kind: 'log-quad', type: '근과 계수', eq: `x^{2}-${p}x${sg(q)}=0`, ask: `두 근이 $\\log_{${a}}\\alpha,\\ \\log_{${a}}\\beta$ 일 때 $\\alpha\\beta$ 의 값은?`, c, pos: 1,
          w: [[p, '구한 것은 로그의 합이에요. 진수로 바꿔야 해요.'], [a * p, '거듭제곱을 곱셈으로 계산했어요.'], [a ** (p + 1), '두 근의 합을 다시 보세요.'], [a ** (p - 1), '두 근의 합을 다시 보세요.'], [q > 0 ? a ** q : F(1, a ** -q), '두 근의 곱을 썼어요.'], [p * p, '밑과 지수를 다시 보세요.']],
          ex: `두 근의 합이 $\\log_{${a}}\\alpha\\beta=${p}$ 이므로 $\\alpha\\beta=${a}^{${p}}=${c}$` });
      },
      () => {
        const m = ri(1, 4), n = ri(1, 4), j = pick([2, 3]);
        const e = (x, y, d) => `\\dfrac{${co(x, 'k')}+${y}}{${d}}`;
        if (m === n || gcd(gcd(m, n), j) > 1) return B.logarithm.deep[2]();
        return Q({ kind: 'log-k', type: '밑의 변환', eq: `\\log_{a} b=k`, ask: `$\\log_{a^{${j}}} ${pw('a', n)}${pw('b', m)}$ 을 $k$ 로 나타내면?`, c: e(m, n, j), keep: 1,
          w: [[e(n, m, j), '$a$ 와 $b$ 의 지수를 바꿔 썼어요.'], [`${co(m * j, 'k')}+${n * j}`, '밑의 지수는 분모로 내려가요.'], [`${co(n * j, 'k')}+${m * j}`, '밑의 지수는 분모로 내려가고, 지수의 자리도 바뀌었어요.']],
          ex: `$\\log_{a} ${pw('a', n)}${pw('b', m)}=${n}+${co(m, 'k')}$ 이고 밑이 $a^{${j}}$ 이라 $${j}$ 로 나눠요.` });
      }]
  };

  // ── 지수함수 ──────────────────────────────────────────
  B.exponential = {
    basic: [
      () => {
        const a = pick([2, 3, 5]), p = ri(-3, 3), q = ri(-5, 5), e = ri(-2, a === 2 ? 4 : 2), k = p + e;
        const val = z => z < 0 ? F(1 + q * a ** -z, a ** -z) : V(a ** z + q);
        return Q({ kind: 'expf-val', type: '함숫값', eq: `f(x)=${a}^{${lin(p)}}${sg(q)}`, ask: `$f(${k})$ 의 값은?`, c: val(e),
          w: [[val(-e), '지수의 부호를 다시 보세요.'], [val(e + 1), '지수에 넣은 값을 다시 계산해요.'], [val(e - 1), '지수에 넣은 값을 다시 계산해요.'], [e < 0 ? F(1, a ** -e) : a ** e, '뒤에 더하는 수를 빠뜨렸어요.'], [a * e + q, '거듭제곱을 곱셈으로 계산했어요.'], [e < 0 ? F(1 - q * a ** -e, a ** -e) : a ** e - q, '뒤에 더하는 수의 부호가 바뀌었어요.']],
          ex: `지수는 $${k}${sg(-p)}=${e}$, 그래서 $${a}^{${e}}${sg(q)}=${val(e).t}$` });
      },
      () => {
        const p = nz(-5, 5), q = nz(-5, 5), P = (x, y) => `(${x},\\,${y})`; if (q + 1 === 0) return B.exponential.basic[1]();
        return Q({ kind: 'expf-fix', type: '그래프의 성질', eq: `y=a^{${lin(p)}}${sg(q)}\\quad(a>0,\\ a\\ne1)`, ask: '$a$ 의 값에 관계없이 그래프가 항상 지나는 점은?', c: P(p, q + 1), keep: 1,
          w: [[P(-p, q + 1), '지수가 $0$ 이 되는 $x$ 를 찾아요.'], [P(p, q), '$a^{0}=1$ 을 더해야 해요.'], [P(-p, q), '지수가 $0$ 일 때 $a^{0}=1$ 이에요.']],
          ex: `$x=${p}$ 이면 지수가 $0$ 이라 $a^{0}=1$, $y=1${sg(q)}=${q + 1}$` });
      },
      () => {
        const p = nz(-4, 4); let q = nz(-6, 6); while (Math.abs(q) === Math.abs(p)) q = nz(-6, 6); const a = pick(['2', '3', '5', '\\left(\\dfrac{1}{2}\\right)', '\\left(\\dfrac{1}{3}\\right)']);
        return Q({ kind: 'expf-asy', type: '점근선', eq: `y=${a}^{${lin(p)}}${sg(q)}`, ask: '그래프의 점근선은?', c: `y=${q}`, keep: 1,
          w: [[`y=${-q}`, '더한 수의 부호를 그대로 읽어요.'], [`y=${p}`, '좌우로 옮긴 양은 점근선을 바꾸지 않아요.'], [`y=${-p}`, '좌우로 옮긴 양은 점근선을 바꾸지 않아요.']],
          ex: `거듭제곱 부분이 $0$ 에 한없이 가까워지므로 $y=${q}$ 예요.` });
      }],
    applied: [
      () => {
        const b = pick([2, 3]), up = pick([1, 0]), l = ri(-2, 1), r = l + ri(2, b === 2 ? 4 : 2), q = nz(-6, 6), wantMax = pick([1, 0]); if (l + r === 0 && q) return B.exponential.applied[0]();
        const val = x => { const z = up ? x : -x; return z < 0 ? F(1 + q * b ** -z, b ** -z) : V(b ** z + q) }, no = x => { const z = up ? x : -x; return z < 0 ? F(1, b ** -z) : V(b ** z) };
        const good = wantMax === up ? r : l, bad = good === r ? l : r;
        return Q({ kind: 'expf-ext', type: '최대·최소', eq: `y=${up ? b : `\\left(\\dfrac{1}{${b}}\\right)`}^{x}${sg(q)}\\quad(${l}\\le x\\le ${r})`, ask: `${wantMax ? '최댓값' : '최솟값'}은?`, c: val(good), keep: 1,
          w: [[val(bad), up ? '밑이 $1$ 보다 크면 증가해요.' : '밑이 $1$ 보다 작으면 감소해요.'], [no(good), `$${sg(q)}$ 을 빠뜨렸어요.`], [no(bad), `증가·감소 방향과 $${sg(q)}$ 을 모두 다시 보세요.`]],
          ex: `밑이 $1$ 보다 ${up ? '커서 증가' : '작아서 감소'}하므로 $x=${good}$ 에서 $${val(good).t}$` });
      },
      () => {
        const b = pick([2, 3]); const [m, n] = pick([[2, 3], [3, 2], [1, 2], [2, 1], [1, 3], [3, 1]]); const p = nz(-4, 4), q = nz(-4, 4), c = F(n * q - m * p, m - n);
        return Q({ kind: 'expf-eq', type: '지수방정식', eq: `${b ** m}^{${lin(-p)}}=${b ** n}^{${lin(-q)}}`, ask: '방정식의 해는?', c, sign: 1,
          w: [[F(q - p, m - n), '밑을 바꿀 때 지수 전체에 곱해야 해요.'], [F(n * q + m * p, m - n), '이항할 때 부호를 바꿔요.'], [F(m * q - n * p, m - n), '곱하는 수가 서로 바뀌었어요.']], sib: [c.v + 1, c.v - 1].map(z => D(z)),
          ex: `밑을 $${b}$ 로 통일하면 $${m === 1 ? '' : m}${m === 1 ? lin(-p) : `(${lin(-p)})`}=${n === 1 ? '' : n}${n === 1 ? lin(-q) : `(${lin(-q)})`}$, 그래서 $x=${c.t}$` });
      },
      () => {
        const a = pick([2, 3, 4, 5]), m = pick([-3, -2, -1, 1, 2]), n = nz(-7, 7); if (Math.abs(m) === 3 && a > 3) return B.exponential.applied[2]();
        const y = m < 0 ? V(a ** -m + n) : F(1 + n * a ** m, a ** m), o = m < 0 ? F(1 + n * a ** -m, a ** -m) : V(a ** m + n);
        return Q({ kind: 'expf-move', type: '평행이동', eq: `y=${a}^{x}`, ask: `$x$축의 방향으로 $${m}$, $y$축의 방향으로 $${n}$ 만큼 평행이동한 그래프가 $y$축과 만나는 점의 $y$좌표는?`, c: y,
          w: [[o, '$x$축 방향으로 옮기면 $x$ 대신 $x$ 에서 그 수를 뺀 것을 넣어요.'], [n + 1, '$x$축 방향의 이동을 빠뜨렸어요.'], [m < 0 ? V(a ** -m - n) : F(1 - n * a ** m, a ** m), '$y$축 방향의 이동은 그대로 더해요.'], [m < 0 ? V(a ** -m) : F(1, a ** m), '$y$축 방향의 이동을 빠뜨렸어요.'], [m < 0 ? F(1 - n * a ** -m, a ** -m) : V(a ** m - n), '두 방향의 이동을 모두 거꾸로 했어요.']],
          ex: `$y=${a}^{${lin(m)}}${sg(n)}$ 에 $x=0$ 을 넣으면 $${y.t}$` });
      }],
    deep: [
      () => {
        const b = pick([2, 3]), small = pick([1, 0]), p = nz(-5, 5), k = ri(1, 3), q = pick([-2, -1, 1, 2, 3]), gt = pick([1, 0]), v = k * q - p;
        const base = small ? `\\left(\\dfrac{1}{${b}}\\right)` : b, N = b ** k, R = small ? `\\left(\\dfrac{1}{${N}}\\right)` : N, dir = (gt === 1) !== (small === 1) ? '>' : '<', op = dir === '>' ? '<' : '>', u = k * q + p; if (v === u) return B.exponential.deep[0]();
        return Q({ kind: 'expf-ineq', type: '지수부등식', eq: `${base}^{${lin(-p)}}${gt ? '>' : '<'}${R}^{${q}}`, ask: '부등식의 해는?', c: `x${dir}${v}`, keep: 1,
          w: [[`x${op}${v}`, small ? '밑이 $1$ 보다 작으면 부등호 방향이 바뀌어요.' : '밑이 $1$ 보다 크면 부등호 방향이 그대로예요.'], [`x${dir}${u}`, '이항할 때 부호를 바꿔요.'], [`x${op}${u}`, '부등호 방향과 이항한 부호를 모두 다시 보세요.']],
          ex: `지수끼리 비교하면 $${lin(-p)}${dir}${k * q}$ 이므로 $x${dir}${v}$` });
      },
      () => {
        const a = pick([2, 3]); let m = ri(0, 3), n = ri(1, a === 2 ? 5 : 3); while (m === n) n = ri(1, a === 2 ? 5 : 3); const s = a ** m + a ** n, P = a ** (m + n), sum = pick([1, 1, 0]), c = sum ? m + n : m * n;
        return Q({ kind: 'expf-quad', type: '치환', eq: `${a * a}^{x}-${s}\\cdot ${a}^{x}+${P}=0`, ask: `두 실근의 ${sum ? '합' : '곱'}은?`, c,
          w: [[s, `$${a}^{x}=t$ 로 놓은 식의 두 근의 합이에요.`], [P, `$${a}^{x}=t$ 로 놓은 식의 두 근의 곱이에요.`], [sum ? m * n : m + n, '합과 곱을 바꿔 구했어요.'], [m + n + 1, `$t$ 의 값을 $${a}$ 의 거듭제곱으로 다시 써요.`], [Math.abs(m - n), '두 근의 차를 구했어요.']], sib: [m + n - 1, m + n + 2], pos: 1,
          ex: `$${a}^{x}=t$ 로 놓으면 $t=${a ** m},\\ ${a ** n}$ 이고 $x=${m},\\ ${n}$ 이에요.` });
      },
      () => {
        const l = pick([0, 1]), r = l + pick([1, 2]), lo = 2 ** l, hi = 2 ** r; const k = ri(lo, hi); const c0 = ri(5, 25), want = pick([0, 0, 1]);
        const f = t => t * t - 2 * k * t + c0, mn = c0 - k * k, mx = Math.max(f(lo), f(hi)), c = want ? mx : mn;
        return Q({ kind: 'expf-sqext', type: '치환과 최대·최소', eq: `y=4^{x}-${k === 1 ? '' : k + '\\cdot '}2^{x+1}+${c0}\\quad(${l}\\le x\\le ${r})`, ask: `${want ? '최댓값' : '최솟값'}은?`, c,
          w: [[want ? mn : mx, want ? '꼭짓점은 최솟값이에요.' : '구간의 끝에서 얻는 최댓값이에요.'], [Math.min(f(lo), f(hi)), '구간의 양 끝만 비교했어요.'], [c0 - 2 * k * k, '꼭짓점의 값을 다시 계산해요.'], [c0, '상수항은 $t=0$ 일 때의 값인데 $t$ 는 양수예요.'], [f(l), '$x$ 를 $t$ 에 그대로 넣었어요.'], [f(r), '$x$ 를 $t$ 에 그대로 넣었어요.']],
          ex: `$2^{x}=t$ 로 놓으면 $${lo}\\le t\\le ${hi}$ 에서 $y=${k ? `(t-${k})^{2}` : 't^{2}'}${sg(mn)}$ 이에요.` });
      }]
  };

  // ── 로그함수 ──────────────────────────────────────────
  B.log_function = {
    basic: [
      () => {
        const a = pick([2, 3, 5, 10]), p = nz(-9, 9), rev = pick([1, 0]);   // log(x−p) 또는 log(p−x)
        const base = a === 10 ? '\\log ' : `\\log_{${a}} `, inner = rev ? (p > 0 ? `(${p}-x)` : `(-x${sg(p)})`) : `(${lin(p)})`, d = rev ? '<' : '>', o = rev ? '>' : '<';
        return Q({ kind: 'logf-dom', type: '정의역', eq: `y=${base}${inner}`, ask: '정의역은?', c: `\\{x\\mid x${d}${p}\\}`, keep: 1,
          w: [[`\\{x\\mid x${d}${-p}\\}`, '이항할 때 부호를 다시 보세요.'], [`\\{x\\mid x${o}${p}\\}`, '진수가 양수가 되는 쪽을 골라요.'], [`\\{x\\mid x${o}${-p}\\}`, '진수가 양수라는 부등식을 다시 풀어요.']],
          ex: `진수는 양수라서 $${rev ? (p > 0 ? `${p}-x` : `-x${sg(p)}`) : lin(p)}>0$, 곧 $x${d}${p}$` });
      },
      () => {
        const a = ri(2, 5), n = ri(0, a < 4 ? 4 : 2), p = nz(-5, 5), q = nz(-4, 4), x = p + a ** n, c = n + q;
        return Q({ kind: 'logf-val', type: '함숫값', eq: `f(x)=\\log_{${a}}(${lin(p)})${sg(q)}`, ask: `$f(${x})$ 의 값은?`, c, sign: 1,
          w: [[n, `$${sg(q)}$ 을 빠뜨렸어요.`], [n - q, '뒤에 더하는 수의 부호가 바뀌었어요.'], [a ** n + q, '진수를 그대로 답에 썼어요.'], [n + 1 + q, `$${a}$ 의 거듭제곱을 다시 세요.`], [n - 1 + q, `$${a}$ 의 거듭제곱을 다시 세요.`]],
          ex: `$\\log_{${a}} ${a ** n}${sg(q)}=${n}${sg(q)}=${c}$` });
      },
      () => {
        const a = pick([2, 3, 5]), q = nz(-6, 6), n = ri(0, a === 2 ? 5 : 3), p = ri(-3, 3), N = a ** n + q, c = n + p;
        return Q({ kind: 'logf-inv', type: '역함수', eq: `f(x)=${a}^{${lin(p)}}${sg(q)}`, ask: `$f^{-1}(${N})$ 의 값은?`, c, sign: 1,
          w: [[n, '지수에서 옮긴 수를 다시 더해야 해요.'], [n - p, '이항할 때 부호를 바꿔요.'], [n + p + 1, `$${a}$ 의 거듭제곱을 다시 세요.`], [n + p - 1, `$${a}$ 의 거듭제곱을 다시 세요.`], [N, '$f^{-1}$ 는 $f(x)$ 의 값이 그 수가 되는 $x$ 를 찾아요.']],
          ex: `$${a}^{${lin(p)}}${sg(q)}=${N}$ 을 풀면 $${a}^{${lin(p)}}=${a ** n}$, $x=${c}$` });
      }],
    applied: [
      () => {
        const a = pick([2, 3, 5]); let p = nz(-5, 5), q = nz(-5, 5); while (Math.abs(p) === Math.abs(q)) q = nz(-5, 5);
        const g = (x, y) => `y=${a}^{${lin(x)}}${sg(y)}`;
        return Q({ kind: 'logf-invexp', type: '역함수', eq: `y=\\log_{${a}}(${lin(p)})${sg(q)}`, ask: '역함수는?', c: g(q, p), keep: 1,
          w: [[g(p, q), '두 수의 자리가 바뀌었어요.'], [g(-q, -p), '이항할 때 부호를 바꿔요.'], [g(-p, -q), '$x$ 와 $y$ 를 바꾼 뒤 다시 정리해요.']],
          ex: `$x$ 와 $y$ 를 바꾸면 $${lin(q)}=\\log_{${a}}(${lin(p, 'y')})$ 이므로 $${g(q, p)}$` });
      },
      () => {
        const [a, u, w, k] = pick([[2, 1, 4, 2], [2, 2, 4, 3], [2, 1, 8, 3], [2, 2, 8, 4], [2, 1, 2, 1], [2, 4, 8, 5], [3, 1, 3, 1], [3, 1, 9, 2], [3, 3, 9, 3], [6, 1, 6, 1], [6, 2, 3, 1], [6, 4, 9, 2], [10, 2, 5, 1], [10, 1, 10, 1], [6, 3, 12, 2]]);
        const p = ri(-6, 6), q = p - (w - u), c = p + u, z = q - u, L = a === 10 ? '\\log' : `\\log_{${a}}`;
        const T1 = r => r === 0 ? 'x' : `(${lin(r)})`;
        return Q({ kind: 'logf-eq', type: '로그방정식', eq: `${L} ${T1(p)}+${L} ${T1(q)}=${k}`, ask: '방정식의 해는?', c,
          w: [[z, '진수가 음수가 되는 근은 버려야 해요.'], [p + w, '두 진수를 바꿔 풀었어요.'], [c + z, '두 근의 합이에요. 진수 조건도 확인해요.'], [q + u, '진수가 양수인지 확인해요.'], [c + 1, '이차방정식을 다시 풀어요.'], [c - 1, '이차방정식을 다시 풀어요.']], sib: [z + 1, z - 1],
          ex: `$${T1(p)}${T1(q)}=${a}^{${k}}$ 의 두 근 $${c},\\ ${z}$ 가운데 진수가 양수인 것은 $${c}$ 뿐이에요.` });
      },
      () => {
        const b = pick([2, 3]), up = pick([1, 0]), i = ri(0, 1), j = i + ri(1, 3), p = nz(-5, 5), q = nz(-5, 5), wantMax = pick([1, 0]); if (b === 3 && j > 3) return B.log_function.applied[2]();
        const s = up ? 1 : -1, good = (wantMax === 1) === (up === 1) ? j : i, bad = good === j ? i : j, val = z => s * z + q;
        return Q({ kind: 'logf-ext', type: '최대·최소', eq: `y=\\log_{${up ? b : `\\frac{1}{${b}}`}}(${lin(p)})${sg(q)}\\quad(${p + b ** i}\\le x\\le ${p + b ** j})`, ask: `${wantMax ? '최댓값' : '최솟값'}은?`, c: val(good),
          w: [[val(bad), up ? '밑이 $1$ 보다 크면 증가해요.' : '밑이 $1$ 보다 작으면 감소해요.'], [-s * good + q, up ? '로그값의 부호를 다시 보세요.' : '밑이 분수라 로그값이 음수예요.'], [s * good, `$${sg(q)}$ 을 빠뜨렸어요.`], [s * bad - q, '방향과 더하는 수를 다시 보세요.'], [s * good - q, '뒤에 더하는 수의 부호가 바뀌었어요.'], [-s * bad + q, '증가·감소와 로그값의 부호를 다시 보세요.']],
          ex: `밑이 $1$ 보다 ${up ? '커서 증가' : '작아서 감소'}하므로 $x=${p + b ** good}$ 에서 $${val(good)}$` });
      }],
    deep: [
      () => {
        const b = pick([2, 3]), k = ri(2, b === 2 ? 5 : 3), p = nz(-7, 7), small = pick([1, 0]), eqs = pick([1, 0]), c = b ** k - (eqs ? 0 : 1);
        return Q({ kind: 'logf-ineq', type: '로그부등식', eq: `\\log_{${small ? `\\frac{1}{${b}}` : b}}(${lin(p)})${small ? (eqs ? '\\ge' : '>') : (eqs ? '\\le' : '<')} ${small ? -k : k}`, ask: '부등식을 만족시키는 정수 $x$ 의 개수는?', c, pos: 2, int: 1,
          w: [[c + (eqs ? 1 : -1), '진수 조건의 끝값을 다시 보세요.'], [c + (eqs ? -1 : 1), '등호가 있는지 다시 보세요.'], [b * k - (eqs ? 0 : 1), '거듭제곱을 곱셈으로 계산했어요.'], [k, '지수까지만 구했어요.'], [Math.abs(b ** k + p), '경계의 값을 개수로 썼어요.']], sib: [b ** (k - 1), b ** (k - 1) - 1, b ** (k + 1), b ** (k + 1) - 1],
          ex: `진수 조건과 함께 풀면 $${p}<x${eqs ? '\\le' : '<'}${p + b ** k}$, 정수는 $${c}$개예요.` });
      },
      () => {
        const [a, b] = pick([[2, 4], [2, 3], [3, 4], [2, 5], [3, 9], [3, 5], [4, 5], [2, 6]]), k = ri(1, b > 5 ? 2 : 3), c = b ** k - a ** k;
        return Q({ kind: 'logf-dist', type: '그래프와 거리', eq: `y=\\log_{${a}} x,\\quad y=\\log_{${b}} x`, ask: `직선 $y=${k}$ 가 두 그래프와 만나는 두 점 사이의 거리는?`, c, pos: 2, int: 1,
          w: [[b ** k + a ** k, '두 $x$좌표의 차를 구해요.'], [(b - a) * k, '거듭제곱을 곱셈으로 계산했어요.'], [(b - a) ** k, '밑의 차를 거듭제곱하면 안 돼요.'], [b ** k, '한 점의 $x$좌표만 구했어요.'], [b - a, '밑의 차는 거리가 아니에요.']], sib: [b ** (k + 1) - a ** (k + 1), c + a, c - a],
          ex: `$x$좌표가 $${a}^{${k}}=${a ** k}$, $${b}^{${k}}=${b ** k}$ 이므로 거리는 $${c}$` });
      },
      () => {
        const a = pick([2, 3]); let m = ri(-2, 3), n = ri(1, a === 2 ? 5 : 3); while (m === n || m + n <= 0) { m = ri(-2, 3); n = ri(1, a === 2 ? 5 : 3) } const s = m + n, c = a ** s; if (c > 300) return B.log_function.deep[2]();
        return Q({ kind: 'logf-quad', type: '치환', eq: `(\\log_{${a}} x)^{2}${tl(-s, `\\log_{${a}} x`)}${sg(m * n)}=0`, ask: '두 근의 곱은?', c, pos: 2,
          w: [[s, '로그값의 합이에요. $x$ 의 곱으로 바꿔요.'], [a * s, '거듭제곱을 곱셈으로 계산했어요.'], [m < 0 ? F(a ** n * a ** -m + 1, a ** -m) : a ** m + a ** n, '두 근의 합을 구했어요.'], [a ** Math.abs(m * n) > 999 ? a ** (s + 2) : a ** Math.abs(m * n), '로그값의 곱을 지수로 썼어요.']], sib: [a ** (s + 1), a ** (s - 1)],
          ex: `로그값의 합이 $${s}$ 이므로 두 근의 곱은 $${a}^{${s}}=${c}$` });
      }]
  };

  // ── 호도법 ────────────────────────────────────────────
  B.angle = {
    basic: [
      () => {
        const d = 15 * nz(-16, 24); if ([180, 360].includes(Math.abs(d))) return B.angle.basic[0]();
        const n = d / 15, c = PI(n, 12);
        return Q({ kind: 'rad', type: '호도법', eq: `${d}^{\\circ}`, ask: '라디안으로 나타내면?', c,
          w: [[PI(n, 6), '$180^{\\circ}$ 가 $\\pi$ 예요. $360^{\\circ}$ 로 착각하면 두 배가 돼요.'], [PI(n, 24), '$180^{\\circ}$ 가 $\\pi$ 예요. $360^{\\circ}$ 가 아니에요.'], [PI(n + 1, 12), '약분을 다시 해요.'], [PI(n - 1, 12), '약분을 다시 해요.'], [PI(n + 2, 12), '약분을 다시 해요.'], [PI(n - 2, 12), '약분을 다시 해요.']],
          ex: `$${d}\\times\\dfrac{\\pi}{180}=${c.t}$` });
      },
      () => {
        const q = pick([3, 4, 5, 6, 9, 10, 12]); let p = nz(-2 * q, 2 * q); if (gcd(p, q) > 1) return B.angle.basic[1]();
        const c = 180 * p / q, d = x => ({ t: `${x}^{\\circ}`, v: x });
        return Q({ kind: 'deg', type: '호도법', eq: PI(p, q).t, ask: '육십분법으로 나타내면?', c: d(c),
          w: [[d(2 * c), '$\\pi$ 는 $180^{\\circ}$ 예요. $360^{\\circ}$ 가 아니에요.'], [d(c / 2), '$\\pi$ 는 $180^{\\circ}$ 예요.'], [d(c + 180 / q), '나눗셈을 다시 해요.'], [d(c - 180 / q), '나눗셈을 다시 해요.'], [d(180 - c), '보각을 구했어요.'], [d(c + 30), null], [d(c - 30), null]].filter(z => Number.isInteger(z[0].v) && z[0].v),
          ex: `$${PI(p, q).t}$ 의 $\\pi$ 를 $180^{\\circ}$ 로 바꾸면 $${c}^{\\circ}$` });
      },
      () => {
        const quad = ri(1, 4), t = ri(1, 17) * 5 + (quad - 1) * 90, k = pick([-3, -2, -1, 1, 2, 3]), d = t + 360 * k, N = z => `제${z}사분면`;
        return Q({ kind: 'quad', type: '일반각', eq: `${d}^{\\circ}`, ask: '이 각은 몇 사분면의 각인가?', c: N(quad), keep: 1, w: [1, 2, 3, 4].filter(z => z !== quad).map(z => [N(z), `$360^{\\circ}$ 씩 ${k > 0 ? '빼서' : '더해서'} $0^{\\circ}$ 와 $360^{\\circ}$ 사이로 옮겨요.`]),
          ex: `$${d}^{\\circ}=360^{\\circ}\\times${par(k)}+${t}^{\\circ}$ 이고 $${t}^{\\circ}$ 는 제${quad}사분면이에요.` });
      }],
    applied: [
      () => {
        const r = ri(2, 12), q = pick([2, 3, 4, 5, 6]), p = ri(1, 2 * q - 1); if (gcd(p, q) > 1) return B.angle.applied[0]();
        const area = pick([1, 0]), l = PI(r * p, q), s = PI(r * r * p, 2 * q), c = area ? s : l;
        return Q({ kind: 'sector', type: '부채꼴', eq: `r=${r},\\quad \\theta=${PI(p, q).t}`, ask: `부채꼴의 ${area ? '넓이' : '호의 길이'}는?`, c, pos: 2,
          w: [[area ? l : s, area ? '호의 길이를 구했어요.' : '넓이를 구했어요.'], [PI(r * r * p, q), '넓이에는 $\\dfrac{1}{2}$ 이 붙고, 호의 길이는 $r$ 를 한 번만 곱해요.'], [PI(r * p, 2 * q), '호의 길이는 $r\\theta$, 넓이는 $\\dfrac{1}{2}r^{2}\\theta$ 예요.'], [PI(2 * r * p, q), '둘레가 아니라 부채꼴이에요.'], [PI(r * r * p, 4 * q), '$\\dfrac{1}{2}$ 을 두 번 곱했어요.']],
          ex: area ? `$\\dfrac{1}{2}\\times${r}^{2}\\times${PI(p, q).t}=${s.t}$` : `$${r}\\times${PI(p, q).t}=${l.t}$` });
      },
      () => {
        const t = ri(1, 35) * 10, k = pick([-3, -2, -1, 1, 2, 3, 4]), d = t + 360 * k, g = x => ({ t: `${x}^{\\circ}`, v: x }), m = z => ((z % 360) + 360) % 360; if (t % 90 === 0) return B.angle.applied[1]();
        return Q({ kind: 'coterm', type: '일반각', eq: `${d}^{\\circ}`, ask: '동경의 위치가 같은 각 $\\alpha$ 는? (단, $0^{\\circ}\\le\\alpha<360^{\\circ}$)', c: g(t), pos: 2, max: 359,
          w: [[g(m(360 - t)), '도는 방향이 반대예요.'], [g(m(t + 180)), '$180^{\\circ}$ 가 아니라 $360^{\\circ}$ 씩 옮겨요.'], [g(m(180 - t)), '$y$축에 대칭인 각이에요.'], [g(m(t + 90)), '$360^{\\circ}$ 의 배수를 다시 빼요.'], [g(m(t - 90)), '$360^{\\circ}$ 의 배수를 다시 빼요.']],
          ex: `$${d}^{\\circ}=360^{\\circ}\\times${par(k)}+${t}^{\\circ}$` });
      },
      () => {
        const r = ri(3, 12), l = ri(1, 9) * (r % 2 ? 2 : 1), s = r * l / 2, ask = pick(['r', 't']), c = ask === 'r' ? V(r) : F(l, r);
        return Q({ kind: 'sector-back', type: '부채꼴', eq: `l=${l},\\quad S=${s}`, ask: `호의 길이가 $l$, 넓이가 $S$ 인 부채꼴의 ${ask === 'r' ? '반지름의 길이' : '중심각의 크기(라디안)'}는?`, c, pos: 2,
          w: ask === 'r' ? [[F(s, l), '$S=\\dfrac{1}{2}rl$ 의 $\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [F(l, 2), '넓이를 쓰지 않았어요.'], [2 * r, '$S=\\dfrac{1}{2}rl$ 을 다시 풀어요.'], [F(s, 2 * l), '$\\dfrac{1}{2}$ 을 반대로 곱했어요.'], [r + 1, null], [r - 1, null]]
            : [[F(r, l), '반지름과 호의 길이가 뒤집혔어요.'], [F(2 * l, r), '반지름을 절반으로 구했어요.'], [F(l, 2 * r), '반지름을 두 배로 구했어요.'], [F(s, r), '넓이를 반지름으로 나눴어요.'], [F(l + 1, r), null], [F(l, r + 1), null]],
          ex: `$S=\\dfrac{1}{2}rl$ 에서 $r=${r}$${ask === 't' ? `, $\\theta=\\dfrac{l}{r}=${c.t}$` : ''}` });
      }],
    deep: [
      () => {
        const k = ri(2, 12), L = 4 * k, ask = pick(['S', 'r', 'l']), c = ask === 'S' ? k * k : ask === 'r' ? k : 2 * k;
        return Q({ kind: 'sector-max', type: '부채꼴의 최대', eq: `2r+l=${L}`, ask: `둘레의 길이가 $${L}$ 인 부채꼴의 넓이가 최대일 때, ${ask === 'S' ? '그 넓이' : ask === 'r' ? '반지름의 길이' : '호의 길이'}는?`, c, pos: 2, int: 1,
          w: [[k, ask === 'S' ? '반지름의 길이예요.' : '반지름의 길이와 호의 길이를 구별해요.'], [2 * k, '호의 길이예요.'], [k * k, '넓이예요.'], [2 * k * k, '$\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [4 * k * k, '둘레를 그대로 곱했어요.'], [3 * k, '이차함수의 꼭짓점을 다시 구해요.']], sib: [(k + 1) ** 2, (k - 1) ** 2, k + 1, k - 1],
          ex: `$S=\\dfrac{1}{2}r(${L}-2r)=-(r-${k})^{2}+${k * k}$ 이므로 $r=${k}$, $l=${2 * k}$ 일 때예요.` });
      },
      () => {
        const r = ri(2, 10), l = ri(1, 12), S2 = F(r * l, 2), c = 2 * r + l;
        return Q({ kind: 'sector-peri', type: '부채꼴', eq: `r=${r},\\quad S=${S2.t}`, ask: '반지름의 길이가 $r$, 넓이가 $S$ 인 부채꼴의 둘레의 길이는?', c, pos: 2,
          w: [[l, '호의 길이만 구했어요. 반지름 두 개를 더해요.'], [r + l, '반지름은 두 번 더해요.'], [F(4 * r + l, 2), '$S=\\dfrac{1}{2}rl$ 의 $\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [2 * r + 2 * l, '호의 길이를 두 배로 구했어요.'], [2 * r + r * l, '넓이와 호의 길이를 구별해요.']], sib: [c + 1, c - 1, c + 2],
          ex: `$S=\\dfrac{1}{2}rl$ 에서 $l=${l}$, 둘레는 $2\\times${r}+${l}=${c}$` });
      },
      () => {
        const m = pick([3, 4, 5, 6, 7, 8]), n = m + 1, k = ri(1, m - 1), lo = Math.floor(4 * k / m); if (4 * k % m === 0) return B.angle.deep[2]();
        const a = PI(lo, 2), b = PI(lo + 1, 2), inside = [...Array(m).keys()].filter(z => 4 * z / m > lo && 4 * z / m < lo + 1); if (inside.length !== 1) return B.angle.deep[2]();
        const c = PI(2 * k, m);
        return Q({ kind: 'coin', type: '동경의 일치', eq: `${a.t}<\\theta<${b.t}`, ask: `각 $\\theta$ 를 나타내는 동경과 각 $${n}\\theta$ 를 나타내는 동경이 일치할 때 $\\theta$ 는?`, c, pos: 2,
          w: [[PI(2 * k, n), `두 각의 차 $${m}\\theta$ 가 $2\\pi$ 의 배수예요.`], [PI(k, m), '한 바퀴는 $2\\pi$ 예요.'], [PI(2 * k + 1, m), '일직선이 아니라 일치하는 경우예요.'], [PI(2 * k, m + 2), '두 각의 합이 아니라 차를 봐요.'], [PI(2 * k + 2, m), '주어진 범위를 확인해요.'], [PI(2 * k - 1, m), '일직선이 아니라 일치하는 경우예요.']],
          ex: `$${n}\\theta-\\theta=2\\pi\\times${k}$ 이므로 $\\theta=${c.t}$` });
      }]
  };

  // ── 삼각함수 ──────────────────────────────────────────
  // [라디안 분자, 분모, sin(제곱근, 분자, 분모), cos]
  const ACUTE = { 30: [[1, 1, 2], [3, 1, 2], [3, 1, 3]], 45: [[2, 1, 2], [2, 1, 2], [1, 1, 1]], 60: [[3, 1, 2], [1, 1, 2], [3, 1, 1]] };
  const trigv = (fn, d) => { d = ((d % 360) + 360) % 360; const q = Math.floor(d / 90) + 1, r = q === 1 ? d : q === 2 ? 180 - d : q === 3 ? d - 180 : 360 - d, [s, c, t] = ACUTE[r], z = { sin: [s, q < 3], cos: [c, q === 1 || q === 4], tan: [t, q % 2 === 1] }[fn]; return RT(z[0][0], z[1] ? z[0][1] : -z[0][1], z[0][2]) };
  const QS = { sin: ['+', '+', '-', '-'], cos: ['+', '-', '-', '+'], tan: ['+', '-', '+', '-'] };
  const PYT = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]];
  B.trig = {
    basic: [
      () => {
        const fn = pick(['sin', 'cos', 'tan']), ref = pick(fn === 'tan' ? [30, 60] : [30, 60, 45]), q = ri(1, 4), k = pick([0, 0, 0, 1, -1]), d = (q === 1 ? ref : q === 2 ? 180 - ref : q === 3 ? 180 + ref : 360 - ref) + 360 * k;
        const c = trigv(fn, d), o = ref === 45 ? RT(pick([1, 3]), 1, 2) : fn === 'tan' ? RT(3, 1, ref === 30 ? 1 : 3) : trigv(fn, 90 - ref), rad = pick([1, 0]), pos = c.v > 0;
        const oo = Math.abs(o.v) === o.v ? o : neg(o);
        return Q({ kind: 'trig-val', type: '삼각함수의 값', eq: `\\${fn} ${rad ? (d < 0 ? `\\left(${PI(d, 180).t}\\right)` : PI(d, 180).t) : `${d < 0 ? `(${d}^{\\circ})` : `${d}^{\\circ}`}`}`, ask: '값은?', c, keep: 1,
          w: [[neg(c), `제${q}사분면에서 $\\${fn}$ 의 부호는 $${QS[fn][q - 1]}$ 예요.`], [pos ? oo : neg(oo), ref === 45 ? '$45^{\\circ}$ 의 값을 다시 떠올려요.' : '$30^{\\circ}$ 와 $60^{\\circ}$ 의 값을 바꿔 썼어요.'], [pos ? neg(oo) : oo, '기준이 되는 예각과 부호를 모두 다시 보세요.']],
          ex: `제${q}사분면이고 기준 예각이 $${ref}^{\\circ}$ 라서 $${c.t}$` });
      },
      () => {
        const [a, b, r] = pick(PYT), sx = pick([1, -1]), sy = pick([1, -1]), x = sx * a, y = sy * b, fn = pick(['sin', 'cos']);
        const s = F(y, r), co2 = F(x, r), c = fn === 'sin' ? s : co2, o = fn === 'sin' ? co2 : s;
        return Q({ kind: 'trig-pt', type: '삼각함수의 뜻', eq: `P(${x},\\,${y})`, ask: `원점 $O$ 와 점 $P$ 를 지나는 동경 $OP$ 가 나타내는 각을 $\\theta$ 라 할 때, $\\${fn}\\theta$ 의 값은?`, c, keep: 1,
          w: [[neg(c), '좌표의 부호를 그대로 써요.'], [o, fn === 'sin' ? '$x$좌표는 $\\cos$ 이에요.' : '$y$좌표는 $\\sin$ 이에요.'], [neg(o), '좌표의 자리와 부호를 모두 다시 보세요.']],
          ex: `$\\overline{OP}=${r}$ 이고 $\\${fn}\\theta=\\dfrac{${fn === 'sin' ? 'y' : 'x'}}{r}=${c.t}$` });
      },
      () => {
        const q = ri(1, 4), a = pick(['sin', 'cos', 'tan']); let b = pick(['sin', 'cos', 'tan']); while (a === b) b = pick(['sin', 'cos', 'tan']);
        const same2 = [1, 2, 3, 4].filter(z => QS[a][z - 1] === QS[a][q - 1] && QS[b][z - 1] === QS[b][q - 1]), N = z => `제${z}사분면`; if (same2.length !== 1) return B.trig.basic[2]();
        return Q({ kind: 'trig-quad', type: '부호와 사분면', eq: `\\${a}\\theta${QS[a][q - 1] === '+' ? '>' : '<'}0,\\quad \\${b}\\theta${QS[b][q - 1] === '+' ? '>' : '<'}0`, ask: '$\\theta$ 는 몇 사분면의 각인가?', c: N(q), keep: 1, w: [1, 2, 3, 4].filter(z => z !== q).map(z => [N(z), `제${z}사분면에서는 $\\sin$ 이 $${QS.sin[z - 1]}$, $\\cos$ 이 $${QS.cos[z - 1]}$, $\\tan$ 이 $${QS.tan[z - 1]}$ 예요.`]),
          ex: `두 부호를 함께 만족하는 곳은 제${q}사분면뿐이에요.` });
      }],
    applied: [
      () => {
        const [a, b, r] = pick(PYT), q = ri(1, 4), sx = q === 1 || q === 4 ? 1 : -1, sy = q < 3 ? 1 : -1, give = pick(['sin', 'cos']), ask = pick(give === 'sin' ? ['cos', 'tan'] : ['sin', 'tan']);
        const v = { sin: F(sy * b, r), cos: F(sx * a, r), tan: F(sx * sy * b, a) }, c = v[ask], alt = ask === 'tan' ? F(sx * sy * a, b) : F((c.v < 0 ? -1 : 1) * (r - (ask === 'cos' ? b : a)), r);
        return Q({ kind: 'trig-rel', type: '삼각함수 사이의 관계', eq: `\\${give}\\theta=${v[give].t}`, ask: `$\\theta$ 가 제${q}사분면의 각일 때, $\\${ask}\\theta$ 의 값은?`, c, keep: 1,
          w: [[neg(c), `제${q}사분면에서 $\\${ask}$ 의 부호를 확인해요.`], [alt, ask === 'tan' ? '$\\tan$ 의 분자는 $\\sin$ 이에요.' : '$1$ 에서 그냥 빼지 않고 제곱해서 빼요.'], [neg(alt), ask === 'tan' ? '분자와 분모, 부호를 모두 다시 보세요.' : '제곱의 합이 $1$ 이에요.']],
          ex: ask === 'tan' ? `$\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}=${c.t}$` : `$\\sin^{2}\\theta+\\cos^{2}\\theta=1$ 에서 크기는 $${F(Math.abs(c.n), c.d).t}$, 부호는 제${q}사분면이라 $${QS[ask][q - 1]}$` });
      },
      () => {
        const [a, b, r] = pick(PYT), form = pick([['\\sin(\\pi+\\theta)', 's', -1], ['\\sin(\\pi-\\theta)', 's', 1], ['\\cos(\\pi+\\theta)', 'c', -1], ['\\cos(\\pi-\\theta)', 'c', -1], ['\\sin(-\\theta)', 's', -1], ['\\cos(-\\theta)', 'c', 1], ['\\sin\\left(\\dfrac{\\pi}{2}+\\theta\\right)', 'c', 1], ['\\sin\\left(\\dfrac{\\pi}{2}-\\theta\\right)', 'c', 1], ['\\cos\\left(\\dfrac{\\pi}{2}+\\theta\\right)', 's', -1], ['\\cos\\left(\\dfrac{\\pi}{2}-\\theta\\right)', 's', 1]]);
        const s = F(b, r), k = F(a, r), c = form[1] === 's' ? s : k, o = form[1] === 's' ? k : s, A = form[2] > 0 ? c : neg(c), O = form[2] > 0 ? o : neg(o), nm = form[1] === 's' ? 'sin' : 'cos';
        return Q({ kind: 'trig-shift', type: '각의 변환', eq: `\\sin\\theta=${s.t},\\quad \\cos\\theta=${k.t}`, ask: `$${form[0]}$ 의 값은?`, c: A, keep: 1,
          w: [[neg(A), '옮긴 각이 있는 사분면에서 부호를 다시 정해요.'], [O, '$\\dfrac{\\pi}{2}$ 를 더하거나 뺄 때만 $\\sin$ 과 $\\cos$ 이 바뀌어요.'], [neg(O), '함수의 이름과 부호를 모두 다시 보세요.']],
          ex: `$${form[0]}=${form[2] < 0 ? '-' : ''}\\${nm}\\theta=${A.t}$` });
      }],
    deep: [
      () => {
        const d = ri(2, 8), n = nz(-(d + Math.floor(d * .4)), d + Math.floor(d * .4)), plus = pick([1, 0]); if (gcd(n, d) > 1 || n * n === d * d) return B.trig.deep[0]();
        const c = plus ? F(n * n - d * d, 2 * d * d) : F(d * d - n * n, 2 * d * d);
        return Q({ kind: 'trig-sc', type: '제곱해서 구하기', eq: `\\sin\\theta${plus ? '+' : '-'}\\cos\\theta=${F(n, d).t}`, ask: '$\\sin\\theta\\cos\\theta$ 의 값은?', c,
          w: [[neg(c), '제곱한 뒤 이항할 때 부호를 바꿔요.'], [plus ? F(n * n - d * d, d * d) : F(d * d - n * n, d * d), '$2\\sin\\theta\\cos\\theta$ 의 $2$ 로 나눠요.'], [neg(plus ? F(n * n - d * d, d * d) : F(d * d - n * n, d * d)), '부호와 $2$ 로 나누는 것을 모두 확인해요.'], [F(n * n, 2 * d * d), '$\\sin^{2}\\theta+\\cos^{2}\\theta=1$ 을 빼야 해요.'], [F(-n * n, 2 * d * d), '$\\sin^{2}\\theta+\\cos^{2}\\theta=1$ 을 써야 해요.'], [F(n * n + d * d, 2 * d * d), '$1$ 을 더하지 않고 빼요.']],
          ex: `양변을 제곱하면 $1${plus ? '+' : '-'}2\\sin\\theta\\cos\\theta=${F(n * n, d * d).t}$, 그래서 $${c.t}$` });
      },
      () => {
        const d = ri(2, 6), n = pick([1, -1]) * ri(1, d - 1); if (gcd(n, d) > 1) return B.trig.deep[1]();
        const P = F(n * n - d * d, 2 * d * d), c = F(2 * d * d, n * n - d * d);
        return Q({ kind: 'trig-tan', type: '식의 변형', eq: `\\sin\\theta+\\cos\\theta=${F(n, d).t}`, ask: '$\\tan\\theta+\\dfrac{1}{\\tan\\theta}$ 의 값은?', c,
          w: [[P, '$\\sin\\theta\\cos\\theta$ 의 역수까지 구해야 해요.'], [neg(c), '$\\sin\\theta\\cos\\theta$ 의 부호를 다시 보세요.'], [neg(P), '역수와 부호를 다시 보세요.'], [F(d * d, n * n - d * d), '$2$ 로 나누는 것을 확인해요.'], [F(-d * d, n * n - d * d), '부호와 $2$ 를 모두 확인해요.'], [F(n * 2 * d, n * n - d * d), '통분하면 분자는 $\\sin^{2}\\theta+\\cos^{2}\\theta=1$ 이에요.']],
          ex: `통분하면 $\\dfrac{1}{\\sin\\theta\\cos\\theta}$ 이고 $\\sin\\theta\\cos\\theta=${P.t}$ 이므로 $${c.t}$` });
      }]
  };

  // ── 삼각함수의 그래프 ─────────────────────────────────
  B.trig_graph = {
    basic: [
      () => {
        const fn = pick(['sin', 'cos', 'tan']), [n, d] = pick([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [1, 3], [2, 3], [3, 2], [1, 4], [3, 4], [4, 3]]), A = pick([1, 2, 3, 4, 5]), s = nz(-4, 4), base = fn === 'tan' ? 1 : 2;
        const c = PI(base * d, n), arg = d === 1 ? `${n}x` : F(n, d).t + 'x';
        return Q({ kind: 'tg-per', type: '주기', eq: `y=${A === 1 ? '' : A}\\${fn} ${arg}${sg(s)}`, ask: '주기는?', c, pos: 2,
          w: [[PI((3 - base) * d, n), fn === 'tan' ? '$\\tan$ 의 기본 주기는 $\\pi$ 예요.' : `$\\${fn}$ 의 기본 주기는 $2\\pi$ 예요.`], [PI(base * n, d), '$x$ 의 계수로 나눠요. 곱하지 않아요.'], [PI((3 - base) * n, d), '기본 주기와 나누는 방향을 다시 보세요.'], [PI(base), '$x$ 의 계수를 빠뜨렸어요.'], [PI(base * d, n + 1), null], [PI(base * d * A, n), '앞에 곱한 수는 주기를 바꾸지 않아요.']],
          ex: `기본 주기 $${PI(base).t}$ 를 $x$ 의 계수 $${F(n, d).t}$ 로 나누면 $${c.t}$` });
      },
      () => {
        const A = nz(-7, 7), k = nz(-9, 9), mx = pick([1, 0]), fn = pick(['sin', 'cos']), n = ri(1, 4), a = Math.abs(A), c = k + (mx ? a : -a), v = (s, t) => s * k + t * a; if (a === Math.abs(k) || a === 1 && Math.abs(k) === 1) return B.trig_graph.basic[1]();
        return Q({ kind: 'tg-ext', type: '최대·최소', eq: `y=${co(A, `\\${fn} ${n === 1 ? '' : n}x`)}${sg(k)}`, ask: `${mx ? '최댓값' : '최솟값'}은?`, c, keep: 1,
          w: [[k - (mx ? a : -a), mx ? '최솟값이에요.' : '최댓값이에요.'], [-k + (mx ? a : -a), '더하는 수의 부호를 그대로 써요.'], [-k - (mx ? a : -a), '더하는 수의 부호와 최대·최소를 모두 다시 보세요.']],
          ex: `$\\${fn}$ 은 $-1$ 부터 $1$ 까지라서 ${mx ? '최댓값' : '최솟값'}은 $${mx ? '' : '-'}${a}${sg(k)}=${c}$` });
      }],
    applied: [
      () => {
        const a = ri(1, 8), k = nz(-7, 7), M = a + k, m = k - a, ask = pick(['a', 'c']), c = ask === 'a' ? a : k;
        return Q({ kind: 'tg-coef', type: '미정계수', eq: `y=a\\sin bx+c\\quad(a>0,\\ b>0)`, ask: `최댓값이 $${M}$, 최솟값이 $${m}$ 일 때, 상수 $${ask}$ 의 값은?`, c,
          w: [[ask === 'a' ? k : a, ask === 'a' ? '가운데 높이는 $c$ 예요.' : '진폭은 $a$ 예요.'], [2 * a, '최댓값과 최솟값의 차를 $2$ 로 나눠요.'], [2 * k, '최댓값과 최솟값의 합을 $2$ 로 나눠요.'], [M, '최댓값은 $a+c$ 예요.'], [m, '최솟값은 $-a+c$ 예요.'], [-k, '부호를 다시 보세요.']], sib: [c + 1, c - 1],
          ex: `$a+c=${M}$, $-a+c=${m}$ 을 풀면 $a=${a}$, $c=${k}$` });
      },
      () => {
        const fn = pick(['sin', 'cos']), b = ri(1, 5), [t, m] = pick([['\\dfrac{1}{2}', 2], ['-\\dfrac{1}{3}', 2], ['\\dfrac{3}{4}', 2], ['1', 1], ['-1', 1], ['\\dfrac{\\sqrt{3}}{2}', 2], ['-\\dfrac{1}{2}', 2]]), c = b * m;
        const N = z => ({ t: `${z}개`, v: z });
        return Q({ kind: 'tg-count', type: '방정식의 해', eq: `\\${fn} ${b === 1 ? '' : b}x=${t}\\quad(0\\le x<2\\pi)`, ask: '서로 다른 실근의 개수는?', c: N(c), pos: 1,
          w: [[N(m), '$x$ 의 계수만큼 주기가 여러 번 반복돼요.'], [N(b), m === 2 ? '한 주기에 두 번 만나요.' : '한 주기에 한 번 만나요.'], [N(b * (3 - m)), m === 2 ? '한 주기에 두 번 만나요.' : '꼭대기나 바닥에서는 한 주기에 한 번만 만나요.'], [N(c + 1), '끝점 $2\\pi$ 는 들어가지 않아요.'], [N(c - 1), '그래프를 그려 다시 세요.'], [N(c + 2), null], [N(c + 3), null], [N(c - 2), null]],
          ex: `$0\\le x<2\\pi$ 에 주기가 $${b}$번 들어가고 한 주기에 $${m}$번 만나므로 $${c}$개예요.` });
      },
      () => {
        const fn = pick(['sin', 'cos']), n = ri(2, 6), a = ri(1, 6), k = nz(-4, 4), form = pick(['abs', 'sq']);
        // |a sin nx|+k 의 주기 π/n, 최대 a+k, 최소 k
        const what = pick(['주기', '최댓값', '최솟값']), c = what === '주기' ? PI(1, n) : what === '최댓값' ? V(a + k) : V(k), w = what === '주기'
          ? [[PI(2, n), '절댓값을 씌우면 음수 부분이 접혀 주기가 절반이 돼요.'], [PI(1, 2 * n), '주기는 절반까지만 줄어요.'], [PI(n), '$x$ 의 계수로 나눠요.'], [PI(2 * n), '$x$ 의 계수로 나눠요.'], [PI(4, n), null]]
          : [[-a + k, '절댓값은 $0$ 보다 작아지지 않아요.'], [what === '최댓값' ? k : a + k, what === '최댓값' ? '최솟값이에요.' : '최댓값이에요.'], [what === '최댓값' ? a - k : -k, '더하는 수의 부호를 그대로 써요.'], [a, '더하는 수를 빠뜨렸어요.'], [0, '더하는 수를 빠뜨렸어요.'], [2 * a + k, null]];
        return Q({ kind: 'tg-abs', type: '절댓값과 그래프', eq: `y=\\left|${co(a, `\\${fn} ${n}x`)}\\right|${sg(k)}`, ask: `${what}는?`.replace('값는', '값은'), c, w,
          ex: what === '주기' ? `아래쪽이 접혀 올라가 주기가 $${PI(2, n).t}$ 의 절반인 $${c.t}$` : `절댓값 부분은 $0$ 부터 $${a}$ 까지라서 $${c.t}$` });
      }],
    deep: [
      () => {
        const fn = pick(['sin', 'cos']), p = pick([1, -1]), q = pick([1, -1, 2, -2, 0]);
        // (2t−p)(t−q)=0
        const quad = [p * q, -2 * q - p, 2], sum = fn === 'sin' ? [p > 0 ? [1, 1] : [3, 1], q === 1 ? [1, 2] : q === -1 ? [3, 2] : q === 0 ? [1, 1] : [0, 1]] : [[2, 1], q === 1 ? [0, 1] : q === -1 ? [1, 1] : q === 0 ? [2, 1] : [0, 1]];
        const n = sum[0][0] * sum[1][1] + sum[1][0] * sum[0][1], d = sum[0][1] * sum[1][1], c = PI(n, d), tq = poly(quad, 't').replace(/t\^\{2\}/, `\\${fn}^{2}x`).replace(/t/g, `\\${fn} x`);
        return Q({ kind: 'tg-eqsum', type: '삼각방정식', eq: `${tq}=0\\quad(0\\le x<2\\pi)`, ask: '모든 실근의 합은?', c, pos: 2,
          w: [[PI(sum[0][0], sum[0][1]), Math.abs(q) === 2 ? '계산을 다시 확인해요.' : `$\\${fn} x=${q}$ 인 해도 더해요.`], [PI(2 * n + d, 2 * d), '해를 하나씩 단위원에서 다시 찾아요.'], [PI(2 * n - d, 2 * d), '해를 하나씩 단위원에서 다시 찾아요.'], [PI(n + d, d), '해를 하나씩 단위원에서 다시 찾아요.'], [PI(n - d, d), '빠뜨린 해가 있는지 봐요.'], [PI(4 * d - n, d), null], [PI(n + 2 * d, d), null]],
          ex: `$\\${fn} x=${F(p, 2).t}$ ${Math.abs(q) === 2 ? `이고, $\\${fn} x=${q}$ 는 불가능해요.` : `또는 $\\${fn} x=${q}$ 예요.`} 해를 모두 더하면 $${c.t}$` });
      },
      () => {
        // 해가 α<x<β 한 덩어리로 나오는 것만 낸다. sin x > −1/2 처럼 둘로 갈라지는 부등식은 쓰지 않는다.
        const K = [[RT(1, 1, 2), 60], [RT(2, 1, 2), 45], [RT(3, 1, 2), 30], [RT(1, -1, 2), 120], [RT(2, -1, 2), 135], [RT(3, -1, 2), 150]], mode = pick(['cos', 'cos', 'up', 'down']);
        const [k0, half] = pick(mode === 'cos' ? K : K.slice(0, 3)), k = mode === 'down' ? neg(k0) : k0, mid = mode === 'cos' ? 180 : mode === 'up' ? 90 : 270, hw = mode === 'cos' ? 180 - half : half;
        const w0 = 2 * hw, c = PI(w0, 180);
        return Q({ kind: 'tg-ineq', type: '삼각부등식', eq: `${mode === 'cos' ? '\\cos' : '\\sin'} x${mode === 'up' ? '>' : '<'}${k.t}\\quad(0\\le x<2\\pi)`, ask: '해가 $\\alpha<x<\\beta$ 일 때, $\\beta-\\alpha$ 의 값은?', c, pos: 2,
          w: [[PI(360 - w0, 180), '부등호가 가리키는 쪽을 다시 보세요.'], [PI(w0, 360), '한쪽 절반만 구했어요.'], [PI(w0 + 30, 180), '경계의 각을 다시 구해요.'], [PI(w0 - 30, 180), '경계의 각을 다시 구해요.'], [PI(w0 + 60, 180), '경계의 각을 다시 구해요.'], [PI(w0 - 60, 180), '경계의 각을 다시 구해요.']], max: 2 * Math.PI,
          ex: `경계는 $x=${PI(mid - hw, 180).t},\\ ${PI(mid + hw, 180).t}$ 이고 그 사이에서 성립하므로 차는 $${c.t}$` });
      },
      () => {
        const s = pick([1, -1]), a = s * pick([2, 4, 6]), b = ri(-5, 8), fn = pick(['sin', 'cos']), of = fn === 'sin' ? 'cos' : 'sin', mx = pick([1, 0]);
        // y = of² x + a fn x + b = −t²+at+b+1, |a|≥2 → 최대 |a|+b, 최소 −|a|+b
        const A = Math.abs(a), c = mx ? A + b : b - A;
        return Q({ kind: 'tg-quadext', type: '치환과 최대·최소', eq: `y=\\${of}^{2}x${tl(a, `\\${fn} x`)}${sg(b)}`, ask: `${mx ? '최댓값' : '최솟값'}은?`, c,
          w: [[mx ? b - A : A + b, mx ? '최솟값이에요.' : '최댓값이에요.'], [b + 1 + a * a / 4, `$\\${fn} x$ 는 $-1$ 과 $1$ 사이만 가능해요.`], [mx ? A + b + 1 : b - A + 1, `$\\${of}^{2}x=1-\\${fn}^{2}x$ 에서 $-\\${fn}^{2}x$ 도 계산해요.`], [b + 1, `$\\${fn} x=0$ 일 때의 값이에요.`], [mx ? A + b + 2 : b - A - 1, '끝점의 값을 다시 계산해요.'], [mx ? A - b : -A - b, '더하는 수의 부호를 다시 보세요.']],
          ex: `$\\${fn} x=t$ 로 놓으면 $y=-t^{2}${tl(a, 't')}${sg(b + 1)}$ 이고 $-1\\le t\\le1$ 이라 $t=${mx ? s : -s}$ 에서 $${c}$` });
      }]
  };

  // ── 사인법칙·코사인법칙 ───────────────────────────────
  B.cosine_law = {
    basic: [
      () => {
        const a = ri(2, 9), b = ri(2, 9), A = pick([60, 120, 60, 120, 90]), k = A === 60 ? -1 : A === 120 ? 1 : 0, c = a * a + b * b + k * a * b;
        return Q({ kind: 'cos-side', type: '코사인법칙', eq: `a=${a},\\quad b=${b},\\quad C=${A}^{\\circ}`, ask: '$c^{2}$ 의 값은?', c, pos: 2,
          w: [[a * a + b * b - a * b, '$\\cos C$ 의 값을 다시 보세요.'], [a * a + b * b + a * b, '$\\cos C$ 의 부호를 다시 보세요.'], [a * a + b * b, k ? '$-2ab\\cos C$ 를 빠뜨렸어요.' : '계산을 다시 확인해요.'], [(a - b) ** 2, '$\\cos C$ 를 $1$ 로 계산했어요.'], [(a + b) ** 2, '$\\cos C$ 를 $-1$ 로 계산했어요.'], [a * a + b * b - 2 * a * b * 2, null]],
          ex: `$${a}^{2}+${b}^{2}-2\\times${a}\\times${b}\\times${par(F(-k, 2))}=${c}$` });
      },
      () => {
        const A = pick([30, 45, 60, 120, 135, 150, 90]), R = ri(2, 10), s = A === 90 ? V(1) : trigv('sin', A), n = { 30: [1, 1], 150: [1, 1], 45: [2, 1], 135: [2, 1], 60: [3, 1], 120: [3, 1], 90: [1, 2] }[A], a = RT(n[0], n[1] * R), ask = pick(['R', 'a']);
        const c = ask === 'R' ? V(R) : a;
        return Q({ kind: 'sin-R', type: '사인법칙', eq: ask === 'R' ? `a=${a.t},\\quad A=${A}^{\\circ}` : `R=${R},\\quad A=${A}^{\\circ}`, ask: ask === 'R' ? '삼각형 $ABC$ 의 외접원의 반지름의 길이는?' : '외접원의 반지름의 길이가 $R$ 일 때, 변 $a$ 의 길이는?', c, pos: 2,
          w: ask === 'R' ? [[2 * R, '$\\dfrac{a}{\\sin A}$ 는 지름 $2R$ 예요.'], [F(R, 2), '$2$ 로 한 번 더 나눴어요.'], [RT(3, R), '$\\sin A$ 의 값을 다시 보세요.'], [RT(2, R), '$\\sin A$ 의 값을 다시 보세요.'], [RT(3, R, 3), '$\\sin A$ 의 값을 다시 보세요.'], [4 * R, '나눗셈의 방향을 다시 보세요.']]
            : [[RT(n[0], n[1] * R, 2), '$2R\\sin A$ 에서 $2$ 를 빠뜨렸어요.'], [RT(n[0], 2 * n[1] * R), '$2$ 를 한 번 더 곱했어요.'], [RT(n[0] === 3 ? 1 : 3, R), '$\\sin A$ 의 값을 다시 보세요.'], [RT(n[0] === 2 ? 1 : 2, R), '$\\sin A$ 의 값을 다시 보세요.'], [RT(n[0] === 3 ? 1 : 3, 2 * R), null], [2 * R, '지름의 길이예요.']],
          ex: ask === 'R' ? `$2R=\\dfrac{a}{\\sin A}=${2 * R}$ 이므로 $R=${R}$` : `$a=2R\\sin A=2\\times${R}\\times${s.t}=${a.t}$` });
      }],
    applied: [
      () => {
        const a = ri(2, 9), b = ri(2, 9), c0 = ri(Math.abs(a - b) + 1, Math.min(a + b - 1, 10)); if (a === b || b === c0 || a === c0) return B.cosine_law.applied[0]();
        const g = (x, y, z) => F(x * x + y * y - z * z, 2 * x * y), [N, c, o1, o2] = pick([['A', g(b, c0, a), g(a, c0, b), g(a, b, c0)], ['B', g(a, c0, b), g(b, c0, a), g(a, b, c0)], ['C', g(a, b, c0), g(b, c0, a), g(a, c0, b)]]), ratio = pick([1, 0]);
        return Q({ kind: 'cos-angle', type: '코사인법칙', eq: ratio ? `\\sin A:\\sin B:\\sin C=${a}:${b}:${c0}` : `a=${a},\\quad b=${b},\\quad c=${c0}`, ask: `$\\cos ${N}$ 의 값은?`, c, max: 1,
          w: [[o1, `각 $${N}$ 를 끼고 있는 두 변을 확인해요.`], [o2, `각 $${N}$ 의 맞은편 변을 확인해요.`], [neg(c), '맞은편 변의 제곱을 빼요.'], [neg(o1), '맞은편 변과 부호를 모두 확인해요.'], [neg(o2), '맞은편 변과 부호를 모두 확인해요.']],
          ex: ratio ? `$a:b:c=${a}:${b}:${c0}$ 이므로 코사인법칙을 쓰면 $${c.t}$` : `맞은편 변의 제곱을 빼고 $2$배한 두 변의 곱으로 나누면 $${c.t}$` });
      },
      () => {
        const A = pick([30, 45, 60, 120, 135, 150]), a = ri(2, 12), b = ri(2, 12), n = { 30: 1, 150: 1, 45: 2, 135: 2, 60: 3, 120: 3 }[A], c = RT(n, a * b, 4), m = n === 1 ? 3 : n === 3 ? 1 : pick([1, 3]);
        return Q({ kind: 'tri-area', type: '삼각형의 넓이', eq: `a=${a},\\quad b=${b},\\quad C=${A}^{\\circ}`, ask: '삼각형 $ABC$ 의 넓이는?', c, pos: 2,
          w: [[RT(n, a * b, 2), '$\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [RT(m, a * b, 4), '$\\sin C$ 의 값을 다시 보세요.'], [RT(m, a * b, 2), '$\\dfrac{1}{2}$ 과 $\\sin C$ 의 값을 모두 확인해요.'], [RT(2, a * b, 4), n === 2 ? null : '$\\sin C$ 의 값을 다시 보세요.'], [RT(n, a + b, 4), '두 변의 합이 아니라 곱을 써요.']],
          ex: `$\\dfrac{1}{2}\\times${a}\\times${b}\\times\\sin ${A}^{\\circ}=${c.t}$` });
      }],
    deep: [
      () => {
        const [a, b, c0, A] = pick([[3, 8, 7, 60], [5, 8, 7, 60], [8, 15, 13, 60], [7, 15, 13, 60], [5, 21, 19, 60], [16, 21, 19, 60], [3, 5, 7, 120], [7, 8, 13, 120], [5, 16, 19, 120], [6, 10, 14, 120], [6, 16, 14, 60], [10, 16, 14, 60], [9, 24, 21, 60], [15, 24, 21, 60], [9, 15, 21, 120], [16, 30, 26, 60]]), [x, y] = pick([[a, b], [b, a]]), c = RT(3, c0, 3);
        return Q({ kind: 'cos-R', type: '두 법칙 함께 쓰기', eq: `a=${x},\\quad b=${y},\\quad C=${A}^{\\circ}`, ask: '삼각형 $ABC$ 의 외접원의 반지름의 길이는?', c, pos: 2,
          w: [[RT(3, 2 * c0, 3), '지름의 길이예요.'], [c0, '변 $c$ 까지만 구했어요.'], [RT(3, c0), '$\\sin C$ 로 나눠야 해요.'], [RT(3, c0, 6), '$2$ 로 한 번 더 나눴어요.'], [RT(3, a, 3), '각 $C$ 의 맞은편 변은 $c$ 예요.'], [RT(3, b, 3), '각 $C$ 의 맞은편 변은 $c$ 예요.']],
          ex: `$c=${c0}$ 이고 $2R=\\dfrac{${c0}}{\\sin ${A}^{\\circ}}$ 이므로 $R=${c.t}$` });
      },
      () => {
        const [a, b, c0] = T.shuffle(pick([[13, 14, 15], [5, 6, 7], [4, 5, 7], [7, 8, 9], [5, 7, 8], [4, 7, 9], [5, 8, 9], [6, 7, 9], [3, 7, 8], [5, 5, 6], [10, 13, 13], [7, 15, 20], [9, 10, 17], [2, 3, 4], [3, 4, 6], [4, 5, 6]])), p = a + b + c0, sq = p * (p - 2 * a) * (p - 2 * b) * (p - 2 * c0), c = RT(sq, 1, 4);
        return Q({ kind: 'tri-3side', type: '세 변과 넓이', eq: `a=${a},\\quad b=${b},\\quad c=${c0}`, ask: '삼각형 $ABC$ 의 넓이는?', c, pos: 2,
          w: [[RT(sq, 1, 2), '$\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [RT(sq, 1, 8), '$\\dfrac{1}{2}$ 을 두 번 곱했어요.'], [F(a * b, 2), '두 변이 수직인 삼각형이 아니에요.'], [F(b * c0, 2), '두 변이 수직인 삼각형이 아니에요.'], [RT(sq, 1, a * b), '$\\sin C$ 까지만 구했어요.'], [RT(sq, 3, 8), null], [RT(sq, 1, 3), null]],
          ex: `$\\cos C=${F(a * a + b * b - c0 * c0, 2 * a * b).t}$ 에서 $\\sin C$ 를 구해 $\\dfrac{1}{2}ab\\sin C=${c.t}$` });
      },
      () => {
        const A = pick([60, 120]), z = ri(1, 4), [b, c0, a] = pick(A === 60 ? [[3, 8, 7], [5, 8, 7], [8, 15, 13], [7, 15, 13], [5, 21, 19]] : [[3, 5, 7], [7, 8, 13], [5, 16, 19]]).map(u => u * z), s = b + c0, bc = b * c0, c = RT(3, bc, 4);
        return Q({ kind: 'cos-sum', type: '두 변의 합', eq: `a=${a},\\quad A=${A}^{\\circ},\\quad b+c=${s}`, ask: '삼각형 $ABC$ 의 넓이는?', c, pos: 2,
          w: [[RT(3, bc, 2), '$\\dfrac{1}{2}$ 을 빠뜨렸어요.'], [F(bc, 4), '$\\sin A$ 의 값을 다시 보세요.'], [bc, '두 변의 곱까지만 구했어요.'], [RT(3, A === 60 ? s * s - a * a : F(s * s - a * a, 3).n, A === 60 ? 4 : 4 * F(s * s - a * a, 3).d), '$\\cos A$ 의 부호를 다시 보세요.'], [RT(3, s, 4), '두 변의 합이 아니라 곱을 써요.'], [F(bc, 2), '$\\sin A$ 를 빠뜨렸어요.']],
          ex: `$a^{2}=(b+c)^{2}-${A === 60 ? '3' : ''}bc$ 에서 $bc=${bc}$, 넓이는 $${c.t}$` });
      }]
  };

  // ── 등차수열 ──────────────────────────────────────────
  B.arithmetic = {
    basic: [
      () => {
        const a = nz(-9, 12), d = nz(-6, 7), n = ri(5, 20), c = a + (n - 1) * d;
        return Q({ kind: 'ar-term', type: '일반항', eq: `a_{1}=${a},\\quad d=${d}`, ask: `등차수열의 $a_{${n}}$ 은?`, c,
          w: [[a + n * d, `공차는 $${n}$번이 아니라 $${n - 1}$번 더해요.`], [a + (n - 2) * d, `공차를 $${n - 1}$번 더해요.`], [a - (n - 1) * d, '공차의 부호를 다시 보세요.'], [(n - 1) * d, '첫째항을 빠뜨렸어요.'], [a + (n + 1) * d, `공차를 $${n - 1}$번 더해요.`], [a - n * d, '공차의 부호와 더한 횟수를 다시 보세요.']], sib: [a + (n - 3) * d],
          ex: `$${a}+${n - 1}\\times${par(d)}=${c}$` });
      },
      () => {
        const p = ri(3, 9), q = p + ri(3, 9), d = nz(-6, 7), A = ri(-10, 20), c = A + (q - p) * d;
        return Q({ kind: 'ar-jump', type: '항 사이의 간격', eq: `a_{${p}}=${A},\\quad d=${d}`, ask: `등차수열의 $a_{${q}}$ 는?`, c,
          w: [[A + (q - 1) * d, `$a_{${p}}$ 부터 세므로 $${q - p}$번 더해요.`], [A + (q - p + 1) * d, `간격은 $${q}-${p}=${q - p}$ 예요.`], [A + (q - p - 1) * d, `간격은 $${q}-${p}=${q - p}$ 예요.`], [A - (q - p) * d, '공차의 부호를 다시 보세요.'], [A + q * d, `$a_{${p}}$ 부터 세요.`]],
          ex: `$${A}+(${q}-${p})\\times${par(d)}=${c}$` });
      },
      () => {
        const m = nz(-9, 15), d = nz(-8, 8), sh = pick([0, 1, 2]), x = sh === 0 ? m : sh === 1 ? m - d : m + d;
        const show = [m - d, m, m + d].map((v, i) => (sh === 0 && i === 1) || (sh === 1 && i === 0) || (sh === 2 && i === 2) ? 'x' : String(v)).join(',\\ ');
        return Q({ kind: 'ar-mid', type: '등차중항', eq: show, ask: '세 수가 이 순서로 등차수열을 이룰 때 $x$ 의 값은?', c: x,
          w: [[sh === 0 ? 2 * m : 2 * x - m || m + 1, sh === 0 ? '두 수의 합을 $2$ 로 나눠요.' : '공차를 한 번만 움직여요.'], [sh === 0 ? m + d : m, '이웃한 두 항의 차가 같아야 해요.'], [sh === 0 ? m - d : m + (sh === 1 ? d : -d), '이웃한 두 항의 차가 같아야 해요.'], [-x, '부호를 다시 보세요.'], [sh === 0 ? d : 2 * m - d, '공차와 항을 구별해요.'], [x + d, null], [x - d, null]],
          ex: `가운데 수의 두 배가 양 끝의 합과 같아요. $2\\times${par(m)}=${m - d}${sg(m + d) || '+0'}$` });
      }],
    applied: [
      () => {
        const a = nz(-9, 12), d = nz(-6, 6), p = ri(2, 6), q = p + ri(2, 6), r = q + ri(2, 8), T1 = n => a + (n - 1) * d, ask = pick(['d', 'r', 'a']), c = ask === 'd' ? d : ask === 'a' ? a : T1(r);
        return Q({ kind: 'ar-two', type: '두 항으로 정하기', eq: `a_{${p}}=${T1(p)},\\quad a_{${q}}=${T1(q)}`, ask: ask === 'd' ? '등차수열 $\\{a_{n}\\}$ 의 공차는?' : ask === 'a' ? '등차수열 $\\{a_{n}\\}$ 의 첫째항은?' : `등차수열 $\\{a_{n}\\}$ 에서 $a_{${r}}$ 은?`, c,
          w: ask === 'd' ? [[-d, '뒤 항에서 앞 항을 빼요.'], [(q - p) * d, `항 사이의 간격 $${q - p}$ 로 나눠야 해요.`], [F((q - p) * d, q - p + 1), `간격은 $${q}-${p}=${q - p}$ 예요.`], [F((q - p) * d, q - p - 1), `간격은 $${q}-${p}=${q - p}$ 예요.`], [d + 1, null], [d - 1, null]]
            : ask === 'a' ? [[a - d, `$a_{${p}}$ 에서 공차를 $${p - 1}$번 빼요.`], [a + d, `$a_{${p}}$ 에서 공차를 $${p - 1}$번 빼요.`], [T1(p) + (p - 1) * d, '공차를 더하지 않고 빼요.'], [a + 2 * d, '빼는 횟수를 다시 세요.'], [a - 2 * d, '빼는 횟수를 다시 세요.']]
              : [[T1(r + 1), `$a_{${q}}$ 에서 $${r - q}$번 더해요.`], [T1(r - 1), `$a_{${q}}$ 에서 $${r - q}$번 더해요.`], [T1(q) - (r - q) * d, '공차의 부호를 다시 보세요.'], [T1(r + 2), '더하는 횟수를 다시 세요.'], [T1(r - 2), '더하는 횟수를 다시 세요.'], [(r - 1) * d, '첫째항을 더해요.']],
          ex: `공차는 $\\dfrac{${T1(q)}${sg(-T1(p)) || '-0'}}{${q}-${p}}=${d}$ 이고 첫째항은 $${a}$ 예요.${ask === 'r' ? ` $a_{${r}}=${c}$` : ''}` });
      },
      () => {
        const s = pick([1, -1]), d = -s * ri(2, 7), k = ri(5, 20), r = ri(1, Math.abs(d)), a = s * ((k - 2) * Math.abs(d) + (Math.abs(d) - r));   // a_{k-1} 까지 같은 부호(또는 0)
        const T1 = n => a + (n - 1) * d; let c = 1; while (s > 0 ? T1(c) >= 0 : T1(c) <= 0) c++;
        return Q({ kind: 'ar-first', type: '부호가 바뀌는 항', eq: `a_{1}=${a},\\quad d=${d}`, ask: `등차수열에서 처음으로 ${s > 0 ? '음수' : '양수'}가 되는 항은 제몇 항인가?`, c: `제${c}항`, keep: 0,
          w: [-3, -2, -1, 1, 2, 3].map(z => [`제${c + z}항`, z === -1 ? `제${c - 1}항은 $${T1(c - 1)}$ 이에요.` : z === 1 ? `제${c}항이 이미 $${T1(c)}$ 이에요.` : null]).slice(...pick([[0, 3], [1, 4], [2, 5], [3, 6]])),
          ex: `$a_{${c - 1}}=${T1(c - 1)}$, $a_{${c}}=${T1(c)}$ 이므로 제${c}항이에요.` });
      },
      () => {
        const m = ri(4, 12), i = ri(1, 3), k = 2 * nz(-9, 12), j = pick([1, 2, 3]);
        const [eq, ask, c] = j === 1 ? [`a_{${m - i}}+a_{${m + i}}=${2 * k}`, `a_{${m}}`, k] : j === 2 ? [`a_{${m}}=${k}`, `a_{${m - i}}+a_{${m + i}}`, 2 * k] : [`a_{${m - i}}+a_{${m + i}}=${2 * k}`, `a_{${m - i}}+a_{${m}}+a_{${m + i}}`, 3 * k];
        return Q({ kind: 'ar-sym', type: '등차중항', eq, ask: `등차수열 $\\{a_{n}\\}$ 에서 $${ask}$ 의 값은?`, c, w: [[k, `$a_{${m - i}}+a_{${m + i}}=2a_{${m}}$ 이에요.`], [2 * k, `$a_{${m - i}}+a_{${m + i}}=2a_{${m}}$ 이에요.`], [3 * k, `$a_{${m - i}}+a_{${m + i}}=2a_{${m}}$ 이에요.`], [4 * k, '두 배를 한 번 더 했어요.'], [k / 2, '절반을 한 번 더 했어요.'], [6 * k, null], [3 * k / 2, null]],
          ex: `$a_{${m}}$ 은 두 항의 한가운데라서 $a_{${m - i}}+a_{${m + i}}=2a_{${m}}$, $a_{${m}}=${k}$` });
      }],
    deep: [
      () => {
        const A = nz(-3, 5), b = nz(-8, 8), n = ri(4, 12), c = A * (2 * n - 1) + b, S1 = m => A * m * m + b * m;
        return Q({ kind: 'ar-sn', type: '합과 일반항', eq: `S_{n}=${poly([0, b, A], 'n')}`, ask: `첫째항부터 제$n$항까지의 합이 $S_{n}$ 인 수열에서 $a_{${n}}$ 의 값은?`, c,
          w: [[S1(n), `$S_{${n}}$ 이에요. $S_{${n - 1}}$ 을 빼야 해요.`], [A * (2 * n + 1) + b, `$S_{${n}}-S_{${n - 1}}$ 을 계산해요.`], [2 * A * n + b, '도함수처럼 계산했어요.'], [A * (2 * n - 1) - b, '일차항의 부호를 다시 보세요.'], [A * (2 * n - 3) + b, `$S_{${n}}-S_{${n - 1}}$ 을 계산해요.`], [S1(n - 1), `$S_{${n - 1}}$ 이에요.`]],
          ex: `$S_{${n}}-S_{${n - 1}}=${S1(n)}-${par(S1(n - 1))}=${c}$` });
      },
      () => {
        const m = ri(2, 9), d = ri(1, 7), prod = m * (m * m - d * d), sq = 3 * m * m + 2 * d * d, useSq = pick([1, 0]), big = pick([1, 0]), c = big ? m + d : m - d;
        return Q({ kind: 'ar-three', type: '세 수의 조건', eq: `x+y+z=${3 * m},\\quad ${useSq ? `x^{2}+y^{2}+z^{2}=${sq}` : `xyz=${prod}`}`, ask: `등차수열을 이루는 세 수 $x,\\,y,\\,z$ 중 가장 ${big ? '큰' : '작은'} 수는?`, c,
          w: [[big ? m - d : m + d, `가장 ${big ? '작은' : '큰'} 수예요.`], [m, '가운데 수예요.'], [d, '공차까지만 구했어요.'], [big ? m + 2 * d : m - 2 * d, '세 수를 $m-d,\\,m,\\,m+d$ 로 놓아요.'], [big ? m + d + 1 : m - d - 1, '공차를 다시 구해요.'], [big ? m + d - 1 : m - d + 1, '공차를 다시 구해요.']],
          ex: `가운데 수가 $${m}$, 공차의 크기가 $${d}$ 이므로 세 수는 $${m - d},\\ ${m},\\ ${m + d}$` });
      },
      () => {
        const a = nz(-8, 10), d = nz(-5, 5), p = ri(2, 4), q = p + ri(1, 3), r = ri(6, 9), n = ri(11, 20), T1 = k => a + (k - 1) * d, c = T1(n);
        return Q({ kind: 'ar-sys', type: '연립해서 구하기', eq: `a_{${p}}+a_{${q}}=${T1(p) + T1(q)},\\quad a_{${r}}=${T1(r)}`, ask: `등차수열 $\\{a_{n}\\}$ 에서 $a_{${n}}$ 의 값은?`, c,
          w: [[T1(n + 1), `첫째항에 공차를 $${n - 1}$번 더해요.`], [T1(n - 1), `첫째항에 공차를 $${n - 1}$번 더해요.`], [a - (n - 1) * d, '공차의 부호를 다시 보세요.'], [T1(n + 2), '더하는 횟수를 다시 세요.'], [T1(n - 2), '더하는 횟수를 다시 세요.'], [(n - 1) * d, '첫째항을 더해요.']],
          ex: `연립하면 $a_{1}=${a}$, $d=${d}$ 이므로 $${a}+${n - 1}\\times${par(d)}=${c}$` });
      }]
  };

  // ── 등비수열 ──────────────────────────────────────────
  B.geometric = {
    basic: [
      () => {
        const a = nz(-4, 6), r = pick([2, 3, -2, -3, 2, 3]), n = ri(3, Math.abs(r) === 2 ? 7 : 5), c = a * r ** (n - 1);
        return Q({ kind: 'ge-term', type: '일반항', eq: `a_{1}=${a},\\quad r=${r}`, ask: `등비수열의 $a_{${n}}$ 은?`, c,
          w: [[a * r ** n, `공비는 $${n}$번이 아니라 $${n - 1}$번 곱해요.`], [a * r ** (n - 2), `공비를 $${n - 1}$번 곱해요.`], [-c, '음수를 여러 번 곱할 때 부호를 확인해요.'], [a + (n - 1) * r, '더하지 않고 곱해요.'], [a * r * (n - 1), '거듭제곱을 곱셈으로 계산했어요.'], [-a * r ** n, '부호와 곱한 횟수를 모두 확인해요.']],
          ex: `$${a}\\times${par(r)}^{${n - 1}}=${c}$` });
      },
      () => {
        const r = pick([2, 3, -2, 2, 3]), p = ri(2, 5), k = ri(2, Math.abs(r) === 2 ? 5 : 3), A = nz(-4, 7), c = A * r ** k;
        return Q({ kind: 'ge-jump', type: '항 사이의 간격', eq: `a_{${p}}=${A},\\quad r=${r}`, ask: `등비수열의 $a_{${p + k}}$ 은?`, c,
          w: [[A * r ** (k + 1), `간격은 $${p + k}-${p}=${k}$ 예요.`], [A * r ** (k - 1), `간격은 $${p + k}-${p}=${k}$ 예요.`], [-c, '음수를 여러 번 곱할 때 부호를 확인해요.'], [A + k * r, '더하지 않고 곱해요.'], [A * r * k, '거듭제곱을 곱셈으로 계산했어요.']],
          ex: `$${A}\\times${par(r)}^{${k}}=${c}$` });
      },
      () => {
        const g0 = ri(1, 5), r = pick([2, 3, 4, 5]), a = g0, b = g0 * r * r, m = g0 * r;
        return Q({ kind: 'ge-mid', type: '등비중항', eq: `${a},\\ x,\\ ${b}`, ask: '세 수가 이 순서로 등비수열을 이룰 때 양수 $x$ 의 값은?', c: m, pos: 2,
          w: [[F(a + b, 2), '등차중항을 구했어요.'], [a * b, '곱의 양의 제곱근이에요.'], [r, '공비예요.'], [m + a, '이웃한 두 항의 비가 같아야 해요.'], [m - a, '이웃한 두 항의 비가 같아야 해요.'], [2 * m, null]],
          ex: `$x^{2}=${a}\\times${b}=${a * b}$ 이므로 $x=${m}$` });
      }],
    applied: [
      () => {
        const a = nz(-3, 5), r = pick([2, 3, -2, -3]), p = ri(1, 3), k = pick([1, 3]), T1 = n => a * r ** (n - 1), q = p + k, ask = pick(['r', 't']), n = q + 1, c = ask === 'r' ? r : T1(n);
        return Q({ kind: 'ge-two', type: '두 항으로 정하기', eq: `a_{${p}}=${T1(p)},\\quad a_{${q}}=${T1(q)}`, ask: ask === 'r' ? '공비가 실수인 등비수열 $\\{a_{n}\\}$ 의 공비는?' : `공비가 실수인 등비수열 $\\{a_{n}\\}$ 에서 $a_{${n}}$ 은?`, c, sign: 1,
          w: ask === 'r' ? [[r ** k, `$r^{${k}}$ 의 값이에요.`], [F(1, r), '뒤 항을 앞 항으로 나눠요.'], [r + 1, '거듭제곱을 다시 확인해요.'], [r - 1, '거듭제곱을 다시 확인해요.'], [T1(q) - T1(p), '빼지 않고 나눠요.']]
            : [[T1(n + 1), '공비를 한 번 더 곱했어요.'], [T1(q) + (T1(q) - T1(p)), '등차수열처럼 더했어요.'], [T1(q) * r ** k, `이웃한 항이라 공비를 한 번만 곱해요.`], [2 * T1(q), null], [3 * T1(q), null]],
          ex: `$r^{${k}}=\\dfrac{${T1(q)}}{${T1(p)}}=${r ** k}$ 이므로 $r=${r}$${ask === 't' ? `, $a_{${n}}=${c}$` : ''}` });
      },
      () => {
        const a = ri(1, 6), r = pick([2, 3, -2, 2, 3, 4]), n = ri(3, Math.abs(r) === 2 ? 7 : r === 3 ? 5 : 4), S1 = m => a * (r ** m - 1) / (r - 1), c = S1(n);
        return Q({ kind: 'ge-sum', type: '등비수열의 합', eq: `a_{1}=${a},\\quad r=${r}`, ask: `첫째항부터 제$${n}$항까지의 합은?`, c,
          w: [[S1(n - 1), `항이 $${n}$개예요.`], [S1(n + 1), `항이 $${n}$개예요.`], [a * r ** (n - 1), '마지막 항만 구했어요.'], [a * (r ** n - 1), `$r-1=${r - 1}$ 로 나눠요.`], [a * r ** n, '합의 공식을 다시 확인해요.'], [c + a, '$1$ 을 빼는 것을 확인해요.']],
          ex: `$\\dfrac{${a}(${par(r)}^{${n}}-1)}{${r}-1}=${c}$` });
      },
      () => {
        const g0 = ri(2, 12), m = ri(4, 10), i = ri(1, 3), j = pick([1, 2, 3]);
        const [eq, ask, c] = j === 1 ? [`a_{${m - i}}\\,a_{${m + i}}=${g0 * g0}`, `a_{${m}}`, g0] : j === 2 ? [`a_{${m}}=${g0}`, `a_{${m - i}}\\,a_{${m + i}}`, g0 * g0] : [`a_{${m}}=${g0}`, `a_{${m - i}}\\,a_{${m}}\\,a_{${m + i}}`, g0 ** 3];
        return Q({ kind: 'ge-sym', type: '등비중항', eq, ask: `모든 항이 양수인 등비수열 $\\{a_{n}\\}$ 에서 $${ask}$ 의 값은?`, c, pos: 2,
          w: [[g0, `$a_{${m - i}}a_{${m + i}}=(a_{${m}})^{2}$ 이에요.`], [2 * g0, '더하지 않고 제곱해요.'], [3 * g0, '더하지 않고 곱해요.'], [g0 * g0, `$a_{${m - i}}a_{${m + i}}=(a_{${m}})^{2}$ 이에요.`], [g0 ** 3, '곱해진 항의 개수를 세요.'], [F(g0 * g0, 2), '절반이 아니라 제곱근이에요.'], [g0 ** 4, null]],
          ex: `$a_{${m}}$ 은 두 항의 등비중항이라 $a_{${m - i}}a_{${m + i}}=(a_{${m}})^{2}$ 이에요.` });
      }],
    deep: [
      () => {
        const A = ri(2, 12), q = pick([2, 3, 4, 2, 3]), n = pick([3, 4, 5, 6, 10]), c = A * (1 + q + q * q), s2 = A * (1 + q);
        return Q({ kind: 'ge-block', type: '묶음의 합', eq: `S_{${n}}=${A},\\quad S_{${2 * n}}=${s2}`, ask: `등비수열의 첫째항부터 제$n$항까지의 합을 $S_{n}$ 이라 할 때, $S_{${3 * n}}$ 은?`, c, pos: 2,
          w: [[2 * s2 - A, '묶음의 합은 등차가 아니라 등비로 커져요.'], [A * q * q, '셋째 묶음만 구했어요.'], [A * q * q * q, '묶음의 비를 다시 보세요.'], [s2 * q, '묶음의 합을 다시 더해요.'], [s2 + A, '셋째 묶음의 합을 다시 구해요.'], [3 * A, '묶음마다 합이 달라요.']], sib: [c + A, c - A],
          ex: `$${n}$개씩 묶은 합이 $${A},\\ ${A * q},\\ ${A * q * q}$ 로 커지므로 더하면 $${c}$` });
      },
      () => {
        const p = nz(-3, 5), r = pick([2, 3, 4]), n = ri(3, r === 2 ? 6 : 4), c = p * r ** (n - 1) * (r - 1);
        return Q({ kind: 'ge-sn', type: '합과 일반항', eq: `S_{n}=${p === 1 ? '' : p === -1 ? '-' : `${p}\\cdot`}${r}^{n}${sg(-p)}`, ask: `첫째항부터 제$n$항까지의 합이 $S_{n}$ 인 수열에서 $a_{${n}}$ 의 값은?`, c,
          w: [[p * r ** n - p, `$S_{${n}}$ 이에요. $S_{${n - 1}}$ 을 빼야 해요.`], [p * r ** n, '상수항만 지운 값이에요.'], [p * r ** n * (r - 1), `$S_{${n}}-S_{${n - 1}}$ 을 계산해요.`], [p * r ** (n - 1), `$S_{${n}}-S_{${n - 1}}$ 을 계산해요.`], [p * r ** (n - 2) * (r - 1), '항의 번호를 다시 확인해요.'], [c - p, '상수항끼리는 지워져요.']],
          ex: `$S_{${n}}-S_{${n - 1}}=${p * r ** n - p}-${par(p * r ** (n - 1) - p)}=${c}$` });
      },
      () => {
        const r = pick([2, 3]), a = ri(1, 4), k = ri(4, r === 2 ? 9 : 6), S1 = m => a * (r ** m - 1) / (r - 1), N = ri(S1(k - 1), S1(k) - 1);
        return Q({ kind: 'ge-over', type: '합의 크기 비교', eq: `a_{1}=${a},\\quad r=${r}`, ask: `등비수열의 첫째항부터 제$n$항까지의 합이 처음으로 $${N}$ 보다 커지는 $n$ 의 값은?`, c: k, keep: 1,
          w: (z => z.map(d => [k + d, d < 0 ? `$n=${k + d}$ 이면 합이 $${S1(k + d)}$ 이에요.` : `$n=${k}$ 에서 이미 합이 $${S1(k)}$ 이에요.`]))(pick([[-3, -2, -1], [-2, -1, 1], [-1, 1, 2], [1, 2, 3]])),
          ex: `$S_{${k - 1}}=${S1(k - 1)}$, $S_{${k}}=${S1(k)}$ 이므로 $n=${k}$` });
      }]
  };

  // ── 수열의 합 ─────────────────────────────────────────
  B.series = {
    basic: [
      () => {
        const a = nz(-6, 9), d = nz(-4, 6), n = ri(5, 14), S1 = m => m * (2 * a + (m - 1) * d) / 2, c = S1(n), last = a + (n - 1) * d;
        return Q({ kind: 'se-ar', type: '등차수열의 합', eq: `a_{1}=${a},\\quad d=${d}`, ask: `등차수열의 첫째항부터 제$${n}$항까지의 합은?`, c,
          w: [[S1(n - 1), `항이 $${n}$개예요.`], [S1(n + 1), `항이 $${n}$개예요.`], [n * (a + last), '$2$ 로 나눠야 해요.'], [n * (2 * a + n * d) / 2, '끝항은 공차를 한 번 덜 더해요.'], [last, '끝항만 구했어요.'], [n * (2 * a - (n - 1) * d) / 2, '공차의 부호를 다시 보세요.']],
          ex: `끝항은 $${last}$, 합은 $\\dfrac{${n}(${a}${sg(last) || '+0'})}{2}=${c}$` });
      },
      () => {
        const p = ri(1, 6), q = nz(-7, 9), n = ri(4, 12), c = p * n * (n + 1) / 2 + q * n;
        return Q({ kind: 'se-lin', type: '∑의 성질', eq: `\\sum_{k=1}^{${n}}(${poly([q, p], 'k')})`, ask: '값은?', c,
          w: [[p * n * (n + 1) / 2 + q, `상수 $${q}$ 도 $${n}$번 더해요.`], [p * n * (n - 1) / 2 + q * n, `$k$ 는 $${n}$ 까지 더해요.`], [p * n * (n + 1) + q * n, '$2$ 로 나눠야 해요.'], [p * n + q, '마지막 항만 구했어요.'], [p * n * (n + 1) / 2 - q * n, '상수항의 부호를 다시 보세요.'], [p * n * (n + 1) / 2, '상수항을 빠뜨렸어요.']],
          ex: `$${p === 1 ? '' : p + '\\times'}\\dfrac{${n}\\times${n + 1}}{2}${sg(q).replace(/(\d+)/, '$1\\times' + n)}=${c}$` });
      }],
    applied: [
      () => {
        const n = ri(3, 9), b = nz(-4, 5), s1 = n * (n + 1) / 2, s2 = n * (n + 1) * (2 * n + 1) / 6, c = s2 + b * s1;
        return Q({ kind: 'se-sq', type: '자연수의 거듭제곱의 합', eq: `\\sum_{k=1}^{${n}}k(${lin(-b, 'k')})`, ask: '값은?', c,
          w: [[s2 + b * n, `일차항도 $k$ 를 더해야 해요.`], [s1 * s1 + b * s1, '$\\sum k^{2}$ 은 $(\\sum k)^{2}$ 이 아니에요.'], [s2, '일차항을 빠뜨렸어요.'], [s2 - b * s1, '일차항의 부호를 다시 보세요.'], [n * (n - 1) * (2 * n - 1) / 6 + b * n * (n - 1) / 2, `$k=${n}$ 까지 더해요.`], [n * (n + b), '마지막 항만 구했어요.']],
          ex: `$\\sum k^{2}=${s2}$, $\\sum k=${s1}$ 이므로 $${s2}${sg(b * s1)}=${c}$` });
      },
      () => {
        const n = ri(5, 15), A = nz(-9, 15), Bv = nz(-9, 15), p = ri(2, 4), q = pick([-3, -2, -1, 1, 2, 3]), r = nz(-4, 5), c = p * A + q * Bv + r * n;
        return Q({ kind: 'se-lincomb', type: '∑의 성질', eq: `\\sum_{k=1}^{${n}}a_{k}=${A},\\quad \\sum_{k=1}^{${n}}b_{k}=${Bv}`, ask: `$\\displaystyle\\sum_{k=1}^{${n}}(${p}a_{k}${tl(q, 'b_{k}')}${sg(r)})$ 의 값은?`, c,
          w: [[p * A + q * Bv + r, `상수 $${r}$ 도 $${n}$번 더해요.`], [p * A + q * Bv - r * n, '상수항의 부호를 다시 보세요.'], [p * A - q * Bv + r * n, `$b_{k}$ 앞의 부호를 다시 보세요.`], [p * A + q * Bv, '상수항을 빠뜨렸어요.'], [A + Bv + r * n, '앞에 곱한 수를 빠뜨렸어요.'], [p * A + q * Bv + r * (n - 1), `항이 $${n}$개예요.`]],
          ex: `$${p}\\times${par(A)}${sg(q)}\\times${par(Bv)}${sg(r)}\\times${n}=${c}$` });
      },
      () => {
        const g0 = pick([1, 2, 3]), s = g0 === 1 ? 1 : pick(g0 === 2 ? [1, 3] : [1, 2]), n = ri(4, 20), end = s + g0 * n;   // 1/((g(k-1)+s)(gk+s)) 합 = n/(s·end)
        const c = F(n, s * end), t = (m) => poly([m, g0], 'k');
        return Q({ kind: 'se-tele', type: '부분분수', eq: `\\sum_{k=1}^{${n}}\\dfrac{1}{${s - g0 === 0 ? pw('k', 1) : `(${t(s - g0)})`}(${t(s)})}`, ask: '값은?', c, pos: 2, max: 1.6,
          w: [[F(g0 * n, s * end), g0 === 1 ? '남는 항을 다시 확인해요.' : `분모의 차 $${g0}$ 로 나눠야 해요.`], [F(n - 1, s * (end - g0)), `$k=${n}$ 까지 더해요.`], [F(n + 1, s * (end + g0)), `$k=${n}$ 까지 더해요.`], [F(1, end), '앞에 남는 항을 빠뜨렸어요.'], [F(n, s * (end - g0)), '마지막에 남는 분모를 확인해요.'], [F(end - g0, s * end), '남는 항을 다시 확인해요.'], [F(n, s * end + s), null], [F(n + 1, s * end), null]],
          ex: `${g0 === 1 ? '' : `$\\dfrac{1}{${g0}}$ 을 밖으로 빼고 `}이웃한 항이 지워지면 $${g0 === 1 ? '' : `\\dfrac{1}{${g0}}`}\\left(${F(1, s).t}-\\dfrac{1}{${end}}\\right)=${c.t}$` });
      }],
    deep: [
      () => {
        const u = ri(1, 4), v = u + ri(2, 6), s = u * u, n = v * v - s, c = v - u;       // Σ 1/(√(k+s−1)+√(k+s))
        if (n > 80) return B.series.deep[0]();
        const r = m => m === 0 ? '\\sqrt{k}' : `\\sqrt{k${sg(m)}}`;
        return Q({ kind: 'se-root', type: '분모의 유리화', eq: `\\sum_{k=1}^{${n}}\\dfrac{1}{${r(s - 1)}+${r(s)}}`, ask: '값은?', c, pos: 2, int: 1,
          w: [[v, '앞에 남는 항을 빼야 해요.'], [v + u, '남는 두 항의 차를 구해요.'], [c + 1, '남는 항을 다시 확인해요.'], [c - 1, '남는 항을 다시 확인해요.'], [n, '유리화한 뒤 지워지는 항을 확인해요.'], [v * v - u * u - 1 > 0 ? c + 2 : c + 3, null], [c - 2, null]],
          ex: `유리화하면 이웃한 항이 지워져 $\\sqrt{${v * v}}-\\sqrt{${s}}=${c}$` });
      },
      () => {
        const p = nz(-4, 6), m = ri(4, 9), odd = pick([1, 0]);     // S_n = n²+pn → a_k = 2k−1+p
        const T1 = k => 2 * k - 1 + p, sum = f => { let s = 0; for (let k = 1; k <= m; k++) s += T1(f(k)); return s }, c = sum(k => odd ? 2 * k - 1 : 2 * k);
        return Q({ kind: 'se-sub', type: '합에서 항 고르기', eq: `\\sum_{k=1}^{n}a_{k}=${poly([0, p, 1], 'n')}`, ask: `$\\displaystyle\\sum_{k=1}^{${m}}a_{${odd ? '2k-1' : '2k'}}$ 의 값은?`, c,
          w: [[sum(k => odd ? 2 * k : 2 * k - 1), odd ? '짝수 번째 항을 더했어요.' : '홀수 번째 항을 더했어요.'], [sum(k => k), `앞에서부터 $${m}$개를 더했어요.`], [sum(k => odd ? 2 * k - 1 : 2 * k) + 2 * m, `$a_{k}=S_{k}-S_{k-1}$ 을 다시 구해요.`], [(2 * m) ** 2 + p * 2 * m, `$${2 * m}$번째까지 모두 더했어요.`], [((2 * m) ** 2 + p * 2 * m) / 2, '전체 합의 절반이 아니에요.'], [c - 2 * m, `$a_{k}=S_{k}-S_{k-1}$ 을 다시 구해요.`]],
          ex: `$a_{k}=${poly([p - 1, 2], 'k')}$ 이므로 $a_{${odd ? '2k-1' : '2k'}}=${poly([p - 1 - (odd ? 2 : 0), 4], 'k')}$, 더하면 $${c}$` });
      },
      () => {
        const m = pick([3, 4, 5, 6]), full = ri(3, 8), r = ri(1, m - 1), n = m * full + r, per = m * (m - 1) / 2, c = full * per + r * (r + 1) / 2;
        return Q({ kind: 'se-mod', type: '되풀이되는 수열', eq: `a_{n}=(n\\text{을 }${m}\\text{으로 나눈 나머지})`, ask: `$\\displaystyle\\sum_{k=1}^{${n}}a_{k}$ 의 값은?`, c, pos: 2, int: 1,
          w: [[full * per, `나머지 $${r}$개의 항을 더 더해요.`], [(full + 1) * per, `마지막 묶음은 $${r}$개뿐이에요.`], [full * per + r, '마지막 묶음의 항을 하나씩 더해요.'], [full * m * (m + 1) / 2 + r * (r + 1) / 2, `나머지는 $0$ 부터 $${m - 1}$ 까지예요.`], [c + m, '묶음의 개수를 다시 세요.'], [c - m, '묶음의 개수를 다시 세요.'], [full * per + r * (r - 1) / 2, '마지막 묶음의 항을 하나씩 더해요.']],
          ex: `한 묶음의 합은 $${per}$, $${full}$묶음과 $${r}$개가 남아 $${full * per}+${r * (r + 1) / 2}=${c}$` });
      }]
  };

  // ── 귀납적 정의와 수학적 귀납법 ───────────────────────
  B.induction = {
    basic: [
      () => {
        const p = pick([2, 3, -1, -2]), q = nz(-5, 6), a = nz(-3, 5), k = ri(4, Math.abs(p) === 3 ? 4 : 5), seq = [0, a]; for (let i = 2; i <= k + 1; i++) seq[i] = p * seq[i - 1] + q; const c = seq[k];
        return Q({ kind: 'in-lin', type: '귀납적 정의', eq: `a_{1}=${a},\\quad a_{n+1}=${co(p, 'a_{n}')}${sg(q)}`, ask: `$a_{${k}}$ 의 값은?`, c,
          w: [[seq[k + 1], `$a_{${k + 1}}$ 까지 구했어요.`], [seq[k - 1], `$a_{${k - 1}}$ 까지만 구했어요.`], [p * seq[k - 1], `마지막에 $${sg(q)}$ 을 빠뜨렸어요.`], [p * seq[k - 1] - q, '더하는 수의 부호를 다시 보세요.'], [a * p ** (k - 1) + q, '매번 더해야 해요.'], [a + (k - 1) * q, '곱하는 것을 빠뜨렸어요.']],
          ex: `차례로 $${seq.slice(1, k + 1).join(',\\ ')}$ 이에요.` });
      },
      () => {
        const p = pick([1, 2, 3]), q = nz(-3, 4), a = nz(-4, 6), k = ri(5, 9), T1 = m => { let s = a; for (let i = 1; i < m; i++) s += p * i + q; return s }, c = T1(k);
        return Q({ kind: 'in-add', type: '귀납적 정의', eq: `a_{1}=${a},\\quad a_{n+1}=a_{n}${sg(p) === '+1' ? '+n' : `+${p}n`}${sg(q)}`, ask: `$a_{${k}}$ 의 값은?`, c,
          w: [[T1(k + 1), `$n=${k - 1}$ 까지만 넣어요.`], [T1(k - 1), `$n=${k - 1}$ 까지 넣어요.`], [c - a, '첫째항을 빠뜨렸어요.'], [a + p * (k - 1) + q, '한 번만 더했어요. 차례로 모두 더해요.'], [c - 2 * (k - 1) * q, '상수항의 부호를 다시 보세요.'], [c - (k - 2) * q, '상수항도 매번 더해요.']],
          ex: `$n=1$ 부터 $${k - 1}$ 까지 차례로 넣어 더하면 $${c}$` });
      }],
    applied: [
      () => {
        const p = ri(2, 9), q = nz(-p + 1, p), S1 = poly([0, F(p + 2 * q, 2), F(p, 2)], 'n'), nx = (x, y) => poly([y, x], 'k');
        const [y1, y2] = [p + q, q];
        return Q({ kind: 'in-step', type: '귀납법의 둘째 단계', eq: `${p + q}+${2 * p + q}+\\cdots+(${poly([q, p], 'n')})=${S1}`, ask: '$n=k$ 일 때 성립한다고 가정한 등식의 양변에 더할 식은?', c: nx(p, y1), keep: 1,
          w: (z => z.map(j => [nx(p, q + j * p), j === 0 ? '$n=k$ 일 때의 마지막 항이에요. 다음 항을 더해요.' : j === 2 ? '한 항을 건너뛰었어요.' : '$n$ 대신 $k+1$ 을 넣어요.']))(pick([[0, 2, 3], [-1, 0, 2], [-2, -1, 0], [2, 3, 4]])),
          ex: `$n=k+1$ 일 때의 마지막 항은 $${p}(k+1)${sg(q)}=${nx(p, y1)}$` });
      },
      () => {
        const p = ri(1, 9), q = ri(-9, 20); let N = 0; for (let n = 1; n < 16; n++) if (!(2 ** n > p * n + q)) N = n; const c = N + 1; if (c < 3 || c > 9) return B.induction.applied[1]();
        const ok = pick([[-3, -2, -1], [-2, -1, 1], [-1, 1, 2], [1, 2, 3]].filter(z => z.every(d => c + d > 0)));
        return Q({ kind: 'in-start', type: '귀납법의 첫 단계', eq: `2^{n}>${poly([q, p], 'n')}`, ask: '이 부등식이 $n\\ge m$ 인 모든 자연수 $n$ 에서 성립할 때, 자연수 $m$ 의 최솟값은?', c, keep: 1,
          w: ok.map(d => [c + d, d < 0 ? `$n=${N}$ 일 때 $${2 ** N}>${p * N + q}$ 은 거짓이에요.` : `$n=${c}$ 부터 이미 성립해요.`]),
          ex: `$n=${N}$ 에서는 거짓이고 $n=${c}$ 에서 $${2 ** c}>${p * c + q}$ 이 참이라 $${c}$ 부터 시작해요.` });
      },
      () => {
        const t = pick([2, 3, 4, 5, -2, -3]), seq = [V(t), F(t - 1, t), F(1, 1 - t)], n = ri(20, 2026), c = seq[(n - 1) % 3], o = seq.filter(x => x !== c);
        return Q({ kind: 'in-cycle', type: '되풀이되는 수열', eq: `a_{1}=${t},\\quad a_{n+1}=1-\\dfrac{1}{a_{n}}`, ask: `$a_{${n}}$ 의 값은?`, c,
          w: [[o[0], `$${n}$ 을 $3$ 으로 나눈 나머지를 확인해요.`], [o[1], `$${n}$ 을 $3$ 으로 나눈 나머지를 확인해요.`], [neg(c), '부호를 다시 확인해요.'], [neg(o[0]), '차례로 넣어 다시 구해요.'], [neg(o[1]), '차례로 넣어 다시 구해요.'], [F(t + 1, t), '빼기를 다시 확인해요.'], [F(1, t), null]],
          ex: `$${seq.map(x => x.t).join(',\\ ')}$ 이 되풀이되고 $${n}$ 을 $3$ 으로 나눈 나머지는 $${n % 3}$ 이에요.` });
      }],
    deep: [
      () => {
        const c0 = ri(2, 9), e = c0 * c0, late = pick([1, 0]), m = late ? 'k+1' : 'k', nx = late ? 'k+2' : 'k+1', M = late ? '(k+1)' : 'k', O = late ? 'k' : '(k+1)', o = c0 === 2 || pick([1, 0]) ? c0 + 1 : c0 - 1, f = o * o;
        // (1+cmh)(1+ch) = 1+c(m+1)h + c²m h²
        return Q({ kind: 'in-bern', type: '귀납법의 빈칸', eq: `(1+${c0}${M}h)(1+${c0}h)=1+${c0}(${nx})h+\\square\\quad(h>0)`, ask: `$(1+${c0}h)^{n}\\ge1+${c0}nh$ 를 증명하며 $n=${m}$ 에서 $n=${nx}$ 로 넘어갈 때 $\\square$에 알맞은 식은?`, c: `${e}${M}h^{2}`, keep: 1,
          w: [[`${e}${O}h^{2}`, '전개해서 남는 항만 써요.'], [`${f}${M}h^{2}`, `$${c0}\\times${c0}$ 을 다시 곱해요.`], [`${f}${O}h^{2}`, '두 항의 곱을 다시 구해요.']],
          ex: `$${c0}${M}h\\times${c0}h=${e}${M}h^{2}$ 이 남아요.` });
      },
      () => {
        const b = ri(3, 12), j = pick([1, 1, 2]), g0 = j === 2 && b < 6 ? b * b : b, p = g0 === b * b ? 2 : 1;
        return Q({ kind: 'in-div', type: '배수의 증명', eq: `${b}^{${p === 2 ? '2(k+1)' : 'k+1'}}-1=${g0}\\left(${b}^{${p === 2 ? '2k' : 'k'}}-1\\right)+\\square`, ask: `$${b}^{${p === 2 ? '2n' : 'n'}}-1$ 이 $${g0 - 1}$ 의 배수임을 증명할 때 $\\square$에 알맞은 수는?`, c: g0 - 1, pos: 1, int: 1,
          w: [[g0, `$${g0}$ 을 묶으면 $-${g0}$ 이 생기고 $-1$ 이 남아요.`], [g0 + 1, '빼는 $1$ 의 부호를 확인해요.'], [1, `괄호 안의 $-1$ 에도 $${g0}$ 이 곱해져요.`], [b - 1, '묶은 수를 다시 확인해요.'], [g0 - 2, '전개해서 다시 맞춰 봐요.'], [g0 - 3, null], [g0 + 2, null]],
          ex: `$${g0}\\times(-1)+\\square=-1$ 이므로 $\\square=${g0 - 1}$` });
      },
      () => {
        const a = ri(3, 20), o = pick([1, 3, 5, 7]), k = ri(5, 8), seq = [0, a]; for (let i = 2; i <= k + 2; i++) { const x = seq[i - 1]; seq[i] = x % 2 ? x + o : x / 2 } const c = seq[k];
        return Q({ kind: 'in-parity', type: '귀납적 정의', eq: `a_{1}=${a},\\quad a_{n+1}=\\begin{cases}\\dfrac{a_{n}}{2}&(a_{n}\\text{이 짝수})\\\\ a_{n}+${o}&(a_{n}\\text{이 홀수})\\end{cases}`, ask: `$a_{${k}}$ 의 값은?`, c, pos: 1,
          w: [[seq[k + 1], `$a_{${k + 1}}$ 까지 구했어요.`], [seq[k - 1], `$a_{${k - 1}}$ 까지만 구했어요.`], [seq[k + 2], '항의 번호를 다시 세요.'], [seq[k - 2], '항의 번호를 다시 세요.'], [c + o, '짝수와 홀수를 다시 구별해요.'], [2 * c, '짝수일 때 $2$ 로 나눠요.'], [c + 1, null]],
          ex: `차례로 $${seq.slice(1, k + 1).join(',\\ ')}$ 이에요.` });
      }]
  };
})();
