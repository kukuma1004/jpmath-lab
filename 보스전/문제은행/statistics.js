/* 확률과 통계 문제은행 — 10개 개념 × 기본·응용·심화.
   범위: 2022 개정 확률과 통계(순열·조합 기본형은 공통수학1 복습).
   원순열과 모비율은 이 코너의 개념 목록에 없어 넣지 않는다. */
(function () {
  'use strict';
  const { Q, tools: T } = JPBank;
  const { ri, pick, nz, shuffle, gcd, fact, C, nP, H, V, F, RT, D, DF, sg, co, tl } = T;
  const B = JPBank.banks.statistics = {};
  const Pn = (n, r) => `{}_{${n}}\\mathrm{P}_{${r}}`, Cn = (n, r) => `{}_{${n}}\\mathrm{C}_{${r}}`, Hn = (n, r) => `{}_{${n}}\\mathrm{H}_{${r}}`;
  const J = (w, a, b) => { const k = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (k ? a : b) };   // 조사

  // ── 순열 ──────────────────────────────────────────────
  B.permutation = {
    basic: [
      () => {
        const n = ri(4, 9), r = ri(2, n > 7 ? 3 : 4); if (r > n) return null;
        return Q({ kind: 'pm-npr', type: '순열', eq: Pn(n, r), ask: '값은?', c: nP(n, r), pos: 2,
          w: [[C(n, r), '조합의 값이에요. 순열은 순서를 구별해요.'], [n ** r, '한 번 쓴 것은 다시 쓰지 않아요.'], [nP(n, r + 1), `$${n}$ 부터 $${r}$개만 곱해요.`], [nP(n, r - 1), `$${n}$ 부터 $${r}$개를 곱해요.`], [nP(n - 1, r), `$${n}$ 부터 곱해요.`], [n * r, '두 수를 곱하기만 했어요.']],
          ex: `$${Array.from({ length: r }, (_, i) => n - i).join('\\times')}=${nP(n, r)}$` });
      },
      () => {
        const n = ri(4, 7), k = pick([2, 3]); if (k >= n) return null; const near = pick([1, 1, 0]), side = fact(n - k + 1) * fact(k), all = fact(n), c = near ? side : k === 2 ? all - side : fact(n - k) * nP(n - k + 1, k); if (!c) return null;
        return Q({ kind: 'pm-side', type: '이웃하는 순열', eq: `${n}\\text{명 중 }${k}\\text{명이 친구}`, ask: `$${n}$명이 한 줄로 설 때, 친구 $${k}$명이 ${near ? '모두 이웃하는' : '서로 이웃하지 않는'} 경우의 수는?`, c, pos: 2,
          w: [[fact(n - k + 1), `묶음 안에서 자리를 바꾸는 $${k}!$ 을 곱해요.`], [near ? all - side : side, near ? '이웃하지 않는 경우예요.' : '이웃하는 경우예요.'], [fact(n - k) * fact(k), `묶음까지 $${n - k + 1}$개를 줄 세워요.`], [all, '조건을 쓰지 않았어요.'], [fact(n - 1), '묶음의 수를 다시 세요.'], [all - fact(n - k + 1), '묶음 안의 순서도 곱해요.'], [fact(n - k) * C(n - k + 1, k), '끼워 넣을 때 순서도 구별해요.']],
          ex: near ? `묶음까지 $${n - k + 1}$개를 줄 세우고 안에서 $${k}!$ 로 바꿔 $${fact(n - k + 1)}\\times${fact(k)}=${c}$` : `나머지 $${n - k}$명을 세우고 사이사이 $${n - k + 1}$자리에 넣어 $${fact(n - k)}\\times${nP(n - k + 1, k)}=${c}$` });
      }],
    applied: [
      () => {
        const n = ri(2, 6), r = ri(2, 5); if (n === r || n ** r > 3200 || r ** n > 8000) return null;
        const [eq, ask] = pick([[`${n}\\text{종류의 기호}`, `서로 다른 기호 $${n}$개에서 중복을 허락하여 $${r}$개를 뽑아 한 줄로 나열하는 경우의 수는?`], [`X=\\{1,\\cdots,${r}\\},\\ Y=\\{1,\\cdots,${n}\\}`, '$X$ 에서 $Y$ 로의 함수의 개수는?'], [`${r}\\text{명},\\ ${n}\\text{곳}`, `학생 $${r}$명이 각각 동아리 $${n}$곳 중 하나를 고르는 경우의 수는?`]]);
        return Q({ kind: 'pm-rep', type: '중복순열', eq, ask, c: n ** r, pos: 2,
          w: [[r ** n, '밑과 지수가 바뀌었어요. 고르는 쪽이 몇 번 고르는지 세요.'], [nP(Math.max(n, r), Math.min(n, r)), '같은 것을 다시 골라도 돼요.'], [H(n, r), '순서가 다르면 다른 경우예요.'], [n * r, '거듭제곱으로 세요.'], [n ** (r - 1), '고르는 횟수를 다시 세요.'], [n ** (r + 1), '고르는 횟수를 다시 세요.'], [(n + 1) ** r, null], [(n - 1) ** r, null]],
          ex: `$${r}$번 고르는데 매번 $${n}$가지이므로 $${n}^{${r}}=${n ** r}$` });
      },
      () => {
        const n = ri(4, 7), r = ri(2, 4), rep = pick([1, 1, 0]), even = pick([0, 0, 1]);     // 0..n-1
        const evens = Math.ceil(n / 2); if (!rep && r > n) return null;
        const c = !even ? (rep ? (n - 1) * n ** (r - 1) : (n - 1) * nP(n - 1, r - 1)) : rep ? (n - 1) * n ** (r - 2) * evens : nP(n - 1, r - 1) + (evens - 1) * (n - 2) * nP(n - 2, r - 2);
        return Q({ kind: 'pm-digit', type: '자연수 만들기', eq: Array.from({ length: n }, (_, i) => i).join(',\\,'), ask: `이 숫자로 중복을 허락${rep ? '하여' : '하지 않고'} 만들 수 있는 $${r}$자리 ${even ? '짝수인 ' : ''}자연수의 개수는?`, c, pos: 2,
          w: [[rep ? n ** r : nP(n, r), '맨 앞자리에는 $0$ 이 올 수 없어요.'], [rep ? (n - 1) * nP(n - 1, r - 1) : (n - 1) * n ** (r - 1), rep ? '같은 숫자를 다시 써도 돼요.' : '한 번 쓴 숫자는 다시 쓸 수 없어요.'], [rep ? (n - 1) ** r : nP(n - 1, r), '$0$ 은 맨 앞자리에만 못 와요.'], [even ? c - (n - 1) : c + (n - 1), '자리마다 가능한 수를 다시 세요.'], [rep ? n ** r - (n - 1) : nP(n, r) - (n - 1), '$0$ 으로 시작하는 경우를 모두 빼요.'], [2 * c, null], [c / 2, null]].filter(z => Number.isInteger(z[0])),
          ex: even ? (rep ? `맨 앞 $${n - 1}$가지, 끝자리 짝수 $${evens}$가지로 세면 $${c}$` : `끝자리가 $0$ 인 경우와 아닌 경우로 나눠 세면 $${c}$`) : `맨 앞은 $0$ 을 뺀 $${n - 1}$가지예요. 차례로 곱하면 $${c}$` });
      }],
    deep: [
      () => {
        const g0 = shuffle(pick([[3, 2, 1], [2, 2, 1], [3, 2, 2], [2, 2, 2], [3, 1, 1], [4, 2, 1], [3, 3, 1], [4, 1, 1], [2, 1, 1], [5, 2, 1], [4, 2, 0], [3, 3, 0], [5, 2, 0], [4, 3, 0]])), n = g0[0] + g0[1] + g0[2], d = g0.reduce((s, k) => s * fact(k), 1), c = fact(n) / d, w = ['a', 'b', 'c'].map((x, i) => x.repeat(g0[i]).split('').join(',\\,')).filter(Boolean).join(',\\,'), m = Math.max(...g0);
        return Q({ kind: 'pm-same', type: '같은 것이 있는 순열', eq: w, ask: `이 $${n}$개의 문자를 한 줄로 나열하는 경우의 수는?`, c, pos: 2, int: 1,
          w: [[fact(n), '같은 문자끼리 자리를 바꿔도 같은 나열이에요.'], [fact(n) / fact(m), '같은 문자가 또 있어요.'], [fact(n) / (g0.reduce((s, k) => s * Math.max(k, 1), 1)), '개수가 아니라 개수의 계승으로 나눠요.'], [C(n, m), '남은 문자의 자리도 정해야 해요.'], [c * 2, '나누는 수를 다시 확인해요.'], [c / 2, '나누는 수를 다시 확인해요.'], [fact(n - 1) / d, null], [c * 3, null]],
          ex: `$\\dfrac{${n}!}{${g0.filter(k => k > 1).map(k => k + '!').join('\\,')}}=${c}$` });
      },
      () => {
        const a = ri(1, 3), b = ri(1, 3), p = ri(1, 4), q = ri(1, 3), X = a + p, Y = b + q, via = C(a + b, a) * C(p + q, p), all = C(X + Y, X), thru = pick([1, 1, 0]), c = thru ? via : all - via; if (c <= 1) return null;
        return Q({ kind: 'pm-path', type: '최단거리', eq: `A(0,\\,0)\\to B(${X},\\,${Y})`, ask: `바둑판 모양의 길을 따라 $A$ 에서 $B$ 까지 최단거리로 갈 때, 점 $P(${a},\\,${b})$ 를 ${thru ? '지나는' : '지나지 않는'} 경우의 수는?`, c, pos: 2,
          w: [[all, '점 $P$ 의 조건을 쓰지 않았어요.'], [thru ? all - via : via, thru ? '지나지 않는 경우예요.' : '지나는 경우예요.'], [C(a + b, a) + C(p + q, p), '이어지는 두 길은 곱해요.'], [C(a + b, a), '$A$ 에서 $P$ 까지만 셌어요.'], [C(p + q, p), '$P$ 에서 $B$ 까지만 셌어요.'], [X * Y, '갈림길마다 순서를 세요.'], [2 * c, null]],
          ex: `$A\\to P$ 는 $${C(a + b, a)}$가지, $P\\to B$ 는 $${C(p + q, p)}$가지예요.${thru ? ` 곱하면 $${via}$` : ` 전체 $${all}$ 에서 $${via}$ 을 빼요.`}` });
      },
      () => {
        const p = ri(2, 4), q = ri(1, 3), r = ri(1, 2), n = p + q + r, m = n - 2, c = fact(m) / (fact(p - 2) * fact(q) * fact(r)), w = ['a', 'b', 'c'].map((x, i) => x.repeat([p, q, r][i]).split('').join(',\\,')).join(',\\,');
        return Q({ kind: 'pm-ends', type: '같은 것이 있는 순열', eq: w, ask: `이 $${n}$개의 문자를 한 줄로 나열할 때, 양 끝에 모두 $a$ 가 오는 경우의 수는?`, c, pos: 2, int: 1,
          w: [[fact(n) / (fact(p) * fact(q) * fact(r)), '양 끝의 조건을 쓰지 않았어요.'], [fact(m), '가운데에도 같은 문자가 있어요.'], [fact(m) / (fact(q) * fact(r)), '가운데에 남은 $a$ 도 확인해요.'], [2 * c, '양 끝의 $a$ 는 서로 바꿔도 같아요.'], [fact(m + 1) / (fact(p - 1) * fact(q) * fact(r)), '한쪽 끝만 정했어요.'], [c + 1, null], [3 * c, null]],
          ex: `양 끝에 $a$ 를 놓고 가운데 $${m}$개를 나열하면 $${c}$` });
      }]
  };

  // ── 조합 ──────────────────────────────────────────────
  B.combination = {
    basic: [
      () => {
        const n = ri(5, 12), r = ri(2, Math.min(5, n - 2)); if (C(n, r) > 500) return null;
        return Q({ kind: 'cb-ncr', type: '조합', eq: Cn(n, r), ask: '값은?', c: C(n, r), pos: 2,
          w: [[nP(n, r), `순열의 값이에요. $${r}!$ 로 나눠요.`], [C(n, r - 1), `$${r}$개를 고르는 경우예요.`], [C(n, r + 1), `$${r}$개를 고르는 경우예요.`], [C(n - 1, r), `$${n}$개에서 골라요.`], [C(n + 1, r), `$${n}$개에서 골라요.`], [nP(n, r) / r, `$${r}$ 이 아니라 $${r}!$ 로 나눠요.`], [n * r, '두 수를 곱하기만 했어요.']],
          ex: `$\\dfrac{${Array.from({ length: r }, (_, i) => n - i).join('\\times')}}{${r}!}=${C(n, r)}$` });
      },
      () => {
        const n = ri(6, 15), a = ri(2, 6); if (a >= n - a) return null; const pas = pick([1, 0]), b = n - a, given = pas ? 0 : 1;
        // nCa = nCb → n = a+b
        return Q({ kind: 'cb-sym', type: '조합의 성질', eq: given ? `{}_{n}\\mathrm{C}_{${a}}={}_{n}\\mathrm{C}_{${b}}` : `${Cn(n, a)}={}_{${n}}\\mathrm{C}_{r}\\quad(r\\ne${a})`, ask: given ? `자연수 $n$ 의 값은? (단, $n\\ge${b}$)` : '$r$ 의 값은?', c: given ? n : b, pos: 2,
          w: given ? [[b - a, '두 수를 더해야 해요.'], [a * b, '곱하지 않고 더해요.'], [n + 1, '두 수의 합이 $n$ 이에요.'], [n - 1, '두 수의 합이 $n$ 이에요.'], [2 * a, null], [2 * b, null], [n + 2, null]]
            : [[b + 1, `$r=${n}-${a}$ 예요.`], [b - 1, `$r=${n}-${a}$ 예요.`], [n + a, '더하지 않고 빼요.'], [2 * a, '두 배가 아니에요.'], [a + 1, null], [b + 2, null]],
          ex: `뽑는 것과 남기는 것은 개수가 같아요. $${given ? `n=${a}+${b}=${n}` : `r=${n}-${a}=${b}`}$` });
      },
      () => {
        const m = ri(4, 8), w0 = ri(3, 7), a = ri(1, 3), b = ri(1, 3); if (a >= m || b >= w0) return null; const c = C(m, a) * C(w0, b); if (c > 900) return null;
        return Q({ kind: 'cb-two', type: '조합과 곱의 법칙', eq: `\\text{남 }${m}\\text{명},\\ \\text{여 }${w0}\\text{명}`, ask: `남학생 $${a}$명과 여학생 $${b}$명을 대표로 뽑는 경우의 수는?`, c, pos: 2,
          w: [[C(m, a) + C(w0, b), '동시에 뽑으므로 곱해요.'], [C(m + w0, a + b), '남녀를 나눠 뽑아야 해요.'], [nP(m, a) * nP(w0, b), '뽑는 순서는 구별하지 않아요.'], [C(m, b) * C(w0, a), '남녀의 수를 바꿔 뽑았어요.'], [C(m, a) * nP(w0, b), '뽑는 순서는 구별하지 않아요.'], [m * w0, null], [C(m, a) * C(w0 - 1, b), null], [C(m - 1, a) * C(w0, b), null]],
          ex: `$${Cn(m, a)}\\times${Cn(w0, b)}=${C(m, a)}\\times${C(w0, b)}=${c}$` });
      }],
    applied: [
      () => {
        const m = ri(3, 7), w0 = ri(3, 6), r = ri(2, 4), n = m + w0, all = C(n, r), no = C(m, r), both = pick([0, 0, 1]), c = both ? all - C(m, r) - C(w0, r) : all - no;
        return Q({ kind: 'cb-least', type: '적어도', eq: `\\text{남 }${m}\\text{명},\\ \\text{여 }${w0}\\text{명}`, ask: both ? `$${r}$명을 뽑을 때, 남학생과 여학생이 적어도 한 명씩 들어가는 경우의 수는?` : `$${r}$명을 뽑을 때, 여학생이 적어도 한 명 들어가는 경우의 수는?`, c, pos: 2,
          w: [[all, '조건을 쓰지 않았어요.'], [w0 * C(n - 1, r - 1), '먼저 한 명을 뽑아 두면 같은 경우를 여러 번 세요.'], [both ? all - C(m, r) : all - C(m, r) - C(w0, r), both ? '모두 여학생인 경우도 빼요.' : '모두 여학생인 경우는 조건에 맞아요.'], [all - C(w0, r), '빼야 하는 쪽을 다시 보세요.'], [w0 * C(m, r - 1), '여학생이 꼭 한 명인 경우만 셌어요.'], [no, '여학생이 없는 경우예요.'], [c + m, null], [c - m, null]],
          ex: both ? `전체 $${all}$ 에서 남학생만 $${C(m, r)}$, 여학생만 $${C(w0, r)}$ 을 빼요.` : `전체 $${all}$ 에서 남학생만 뽑는 $${no}$ 를 빼요.` });
      },
      () => {
        const n = ri(6, 11), r = ri(3, 5), inn = pick([1, 2]), out = pick([0, 1]); if (r <= inn || n - inn - out < r - inn + 1) return null; const c = C(n - inn - out, r - inn);
        return Q({ kind: 'cb-fix', type: '조건이 있는 조합', eq: `${n}\\text{명 중 }${r}\\text{명}`, ask: `대표를 뽑을 때 ${inn === 1 ? 'A는 반드시 뽑고' : 'A와 B는 반드시 뽑고'}${out ? ` ${inn === 1 ? 'B' : 'C'}는 뽑지 않는` : ' 나머지는 마음대로 뽑는'} 경우의 수는?`, c, pos: 2,
          w: [[C(n, r), '조건을 쓰지 않았어요.'], [C(n - inn - out, r), '이미 뽑은 사람만큼 뽑을 수가 줄어요.'], [C(n - inn, r - inn), out ? '뽑지 않는 사람도 후보에서 빼요.' : null], [C(n - out, r - inn), '이미 뽑은 사람은 후보에서 빼요.'], [C(n - inn - out - 1, r - inn), '후보의 수를 다시 세요.'], [C(n - inn - out + 1, r - inn), '후보의 수를 다시 세요.'], [C(n - inn - out, r - inn + 1), '남은 자리를 다시 세요.'], [nP(n - inn - out, r - inn), '뽑는 순서는 구별하지 않아요.']],
          ex: `후보 $${n - inn - out}$명에서 남은 $${r - inn}$명을 뽑으므로 $${Cn(n - inn - out, r - inn)}=${c}$` });
      }],
    deep: [
      () => {
        const n = ri(3, 7), a = pick([1, 1, 2, 3]), b = pick([-3, -2, -1, 1, 2, 3]), k = ri(1, n - 1), c = C(n, k) * a ** k * b ** (n - k); if ((a === 1 && Math.abs(b) === 1 && n < 5) || Math.abs(c) > 3000) return null;
        return Q({ kind: 'cb-binom', type: '이항정리', eq: `(${co(a, 'x')}${sg(b)})^{${n}}`, ask: `전개식에서 ${k === 1 ? '$x$' : `$x^{${k}}$`} 의 계수는?`, c,
          w: [[C(n, k), `$${co(a, 'x')}$ 와 $${b}$ 의 거듭제곱도 곱해요.`], [-c, '음수를 거듭제곱할 때 부호를 확인해요.'], [C(n, k) * a ** (n - k) * b ** k, '두 항의 지수를 바꿔 썼어요.'], [C(n, k) * a * b, '계수도 거듭제곱해요.'], [a ** k * b ** (n - k), `$${Cn(n, k)}$ 를 빠뜨렸어요.`], [C(n, k - 1) * a ** (k - 1) * b ** (n - k + 1), '차수가 하나 낮은 항이에요.'], [C(n, k + 1) * a ** (k + 1) * b ** (n - k - 1), '차수가 하나 높은 항이에요.']],
          ex: `$${Cn(n, k)}\\times${a}^{${k}}\\times${b < 0 ? `(${b})` : b}^{${n - k}}=${c}$` });
      },
      () => {
        const n = ri(4, 10), kind = pick(['all', 'even', 'no0', 'no0n']), all = 2 ** n, c = { all, even: all / 2, no0: all - 1, no0n: all - 2 }[kind];
        const eq = kind === 'even' ? pick([`${Cn(n, 0)}+${Cn(n, 2)}+${Cn(n, 4)}+\\cdots`, `${Cn(n, 1)}+${Cn(n, 3)}+${Cn(n, 5)}+\\cdots`]) : `${Cn(n, kind === 'all' ? 0 : 1)}+${Cn(n, kind === 'all' ? 1 : 2)}+\\cdots+${Cn(n, kind === 'no0n' ? n - 1 : n)}`;
        return Q({ kind: 'cb-sum', type: '이항계수의 합', eq, ask: kind === 'even' ? '한 항씩 건너뛰어 끝까지 더한 값은?' : '값은?', c, pos: 2,
          w: [[all, '더하는 첫 항과 끝 항을 확인해요.'], [all - 1, '더하는 첫 항과 끝 항을 확인해요.'], [all - 2, '더하는 첫 항과 끝 항을 확인해요.'], [all / 2, '한 항씩 건너뛰는지 확인해요.'], [2 * all, `$2^{${n}}$ 을 다시 확인해요.`], [n * n, '제곱이 아니라 거듭제곱이에요.'], [all / 2 - 1, null], [2 * n, null]],
          ex: `$(1+1)^{${n}}=${all}$ ${kind === 'all' ? '이에요.' : kind === 'even' ? '의 절반이에요.' : kind === 'no0' ? `에서 빠진 $${Cn(n, 0)}=1$ 을 빼요.` : '에서 양 끝의 $1$ 두 개를 빼요.'}` });
      },
      () => {
        const n = pick([4, 6, 8, 3, 6, 9, 5]), p = n % 3 === 0 && n !== 6 ? 2 : pick(n % 2 === 0 ? [1] : [1]), a = nz(-3, 3), j = n % (p + 1) === 0 ? n / (p + 1) : null; if (j === null) return null; const c = C(n, j) * a ** j; if (Math.abs(c) > 3000) return null;
        // (x + a/x^p)^n 의 상수항: n−j = pj
        return Q({ kind: 'cb-const', type: '이항정리', eq: `\\left(x${a < 0 ? '-' : '+'}\\dfrac{${Math.abs(a)}}{${p === 1 ? 'x' : `x^{${p}}`}}\\right)^{${n}}`, ask: '전개식에서 상수항은?', c,
          w: [[C(n, j), `$${a}$ 의 거듭제곱도 곱해요.`], [-c, '음수를 거듭제곱할 때 부호를 확인해요.'], [C(n, j - 1) * a ** (j - 1), '지수의 합이 $0$ 이 되는 항을 찾아요.'], [C(n, j + 1) * a ** (j + 1), '지수의 합이 $0$ 이 되는 항을 찾아요.'], [a ** j, `$${Cn(n, j)}$ 를 빠뜨렸어요.`], [C(n, j) * a, `$${a}$ 를 $${j}$번 곱해요.`]], sib: [2 * c, C(n, j) * 2 ** j, -C(n, j)],
          ex: `$x$ 가 지워지려면 뒤 항을 $${j}$번 골라야 해요. $${Cn(n, j)}\\times${a < 0 ? `(${a})` : a}^{${j}}=${c}$` });
      }]
  };

  // ── 중복조합 ──────────────────────────────────────────
  B.repetition = {
    basic: [
      () => {
        const n = ri(2, 7), r = ri(2, 7), c = H(n, r); if (n === r || c > 500) return null;
        return Q({ kind: 'hr-nhr', type: '중복조합', eq: Hn(n, r), ask: '값은?', c, pos: 2,
          w: [[H(r, n), '종류의 수와 고르는 수를 바꿨어요.'], [C(n + r, r), `$${n}+${r}-1$ 개에서 골라요.`], [C(n + r - 1, r + 1), `$${r}$개를 고르는 경우예요.`], [n ** r, '순서를 구별하지 않아요.'], [C(Math.max(n, r), Math.min(n, r)), '같은 것을 다시 골라도 돼요.'], [H(n, r + 1), `$${r}$개를 고르는 경우예요.`], [H(n, r - 1), `$${r}$개를 고르는 경우예요.`]],
          ex: `$${Cn(n + r - 1, r)}=${c}$` });
      },
      () => {
        const n = ri(2, 6), r = ri(3, 8), c = H(n, r); if (n === r || c > 500) return null; const [a, b] = pick([['과일', '개를 사는'], ['빵', '개를 고르는'], ['색연필', '자루를 고르는'], ['음료', '병을 고르는']]);
        return Q({ kind: 'hr-word', type: '중복조합', eq: `${n}\\text{종류에서 }${r}\\text{개}`, ask: `${J(a, '이', '가')} $${n}$종류 있을 때, 중복을 허락하여 $${r}$${b} 경우의 수는? (단, 종류마다 충분히 많고 같은 종류는 구별하지 않는다.)`, c, pos: 2,
          w: [[H(r, n), '종류의 수와 고르는 수를 바꿨어요.'], [n ** r, '고르는 순서는 구별하지 않아요.'], [r > n ? C(r, n) : C(n, r), '같은 종류를 여러 번 골라도 돼요.'], [r > n ? C(r - 1, n - 1) : H(n, r - 1), '한 개도 고르지 않는 종류가 있어도 돼요.'], [H(n, r + 1), '고르는 개수를 다시 보세요.'], [H(n + 1, r), '종류의 수를 다시 보세요.'], [n * r, null]],
          ex: `$${Hn(n, r)}=${Cn(n + r - 1, r)}=${c}$` });
      }],
    applied: [
      () => {
        const k = ri(3, 4), n = ri(k + 1, k === 3 ? 12 : 9), nat = pick([1, 0]), v = k === 3 ? 'x+y+z' : 'x+y+z+w', a = C(n - 1, k - 1), b = H(k, n), c = nat ? a : b;
        return Q({ kind: 'hr-eq', type: '방정식의 해', eq: `${v}=${n}`, ask: `방정식을 만족시키는 ${nat ? '자연수' : '음이 아닌 정수'}의 순서쌍의 개수는?`, c, pos: 2,
          w: [[nat ? b : a, nat ? '$0$ 은 자연수가 아니에요.' : '$0$ 도 들어가요.'], [H(n, k), '문자의 수와 합을 바꿨어요.'], [C(n, k), `문자마다 하나씩 먼저 주고 남은 수를 나눠요.`], [C(n - 1, k), '고르는 수를 다시 확인해요.'], [C(n + k, k - 1), '식을 다시 세워요.'], [H(k, n - 1), null], [H(k, n + 1), null], [C(n, k - 1), null], [C(n - 2, k - 1), null]],
          ex: nat ? `하나씩 먼저 주고 남은 $${n - k}$ 를 나누면 $${Hn(k, n - k)}=${c}$` : `$${n}$ 개를 $${k}$ 문자에 나눠 주므로 $${Hn(k, n)}=${c}$` });
      },
      () => {
        const m = ri(3, 6), k = ri(2, 4), inc = pick([1, 0]), hi = m, c = inc ? C(hi, k) : H(hi, k); if (inc && k >= m) return null;
        // f:{1..k}→{1..m}
        return Q({ kind: 'hr-func', type: '함수의 개수', eq: `X=\\{1,\\cdots,${k}\\},\\ Y=\\{1,\\cdots,${m}\\}`, ask: `$x_1<x_2$ 이면 $f(x_1)${inc ? '<' : '\\le '}f(x_2)$ 인 함수 $f:X\\to Y$ 의 개수는?`, c, pos: 2,
          w: [[inc ? H(m, k) : C(m, k), inc ? '함숫값이 같으면 안 돼요.' : '함숫값이 같아도 돼요.'], [m ** k, '조건을 쓰지 않았어요.'], [nP(m, k), '크기 순서가 정해져 있어요.'], [H(k, m), '고르는 쪽을 바꿨어요.'], [k ** m, '고르는 쪽을 바꿨어요.'], [H(m, k - 1), null], [H(m - 1, k), null], [C(m + 1, k), null], [C(m + k, k), null]],
          ex: `$Y$ 에서 $${k}$개를 ${inc ? '골라' : '중복을 허락해 골라'} 작은 것부터 짝지으면 되므로 $${inc ? Cn(m, k) : Hn(m, k)}=${c}$` });
      }],
    deep: [
      () => {
        const n = ri(7, 14), a = ri(1, 3), b = ri(0, 2), c0 = ri(0, 2), left = n - a - b - c0; if (left < 2 || a + b + c0 < 2) return null; const c = H(3, left);
        return Q({ kind: 'hr-low', type: '조건이 있는 해', eq: `x+y+z=${n}`, ask: `$x\\ge${a},\\ y\\ge${b},\\ z\\ge${c0}$ 인 정수 $x,\\,y,\\,z$ 의 순서쌍 $(x,\\,y,\\,z)$ 의 개수는?`, c, pos: 2,
          w: [[H(3, n), '먼저 나눠 줄 수만큼 빼야 해요.'], [H(3, left + 1), '먼저 나눠 준 수를 다시 더해 봐요.'], [H(3, left - 1), '먼저 나눠 준 수를 다시 더해 봐요.'], [C(n - 1, 2), '모두 자연수인 경우예요.'], [left > 2 ? C(left - 1, 2) : 1, '남은 수를 나눌 때는 $0$ 도 돼요.'], [H(left, 3), '문자의 수와 남은 수를 바꿨어요.'], [H(3, left + 2), null], [H(3, left - 2), null]],
          ex: `먼저 $${a + b + c0}$ 을 나눠 주고 남은 $${left}$ 를 나누면 $${Hn(3, left)}=${c}$` });
      },
      () => {
        const p = ri(3, 7), q = ri(2, 6), k = ri(2, 4), at1 = pick([1, 0]); if (at1 && p < k + 1) return null; const f = (n, need) => need ? C(n - 1, k - 1) : H(k, n), c = f(p, at1) * f(q, 0); if (c > 2500) return null;
        return Q({ kind: 'hr-gift', type: '두 종류 나눠 주기', eq: `\\text{사탕 }${p}\\text{개},\\ \\text{초콜릿 }${q}\\text{개}`, ask: `서로 다른 상자 $${k}$개에 모두 나눠 담는 경우의 수는?${at1 ? ' (단, 상자마다 사탕이 적어도 한 개 들어간다.)' : ' (단, 비어 있는 상자가 있어도 된다.)'}`, c, pos: 2,
          w: [[f(p, !at1) * f(q, 0) || 1, at1 ? '사탕은 상자마다 하나씩 먼저 넣어요.' : '비어 있어도 돼요.'], [f(p, at1) + f(q, 0), '두 종류를 이어서 나누므로 곱해요.'], [H(k, p + q), '사탕과 초콜릿은 구별돼요.'], [f(p, at1) * C(q - 1, k - 1) || 2, '초콜릿은 없어도 되는 상자가 있어요.'], [k ** p * k ** q > 9999 ? c * 2 : k ** (p + q), '같은 종류끼리는 구별하지 않아요.'], [f(p + 1, at1) * f(q, 0), null], [f(p, at1) * f(q + 1, 0), null], [f(p, at1) * f(q - 1, 0), null]],
          ex: `사탕 $${f(p, at1)}$가지, 초콜릿 $${f(q, 0)}$가지를 곱해 $${c}$` });
      },
      () => {
        const n = ri(5, 11), k = 3, even = pick([1, 0]);     // 짝수/홀수인 자연수 해
        let c = 0, all = 0; for (let x = 0; x <= n; x++) for (let y = 0; x + y <= n; y++) { all++; if ((x + y) % 1 === 0 && (even ? x % 2 === 0 : x % 2 === 1)) c++ }
        const odd = all - c;
        return Q({ kind: 'hr-par', type: '조건이 있는 해', eq: `x+y+z=${n}`, ask: `음이 아닌 정수의 순서쌍 $(x,\\,y,\\,z)$ 중 $x$ 가 ${even ? '짝수' : '홀수'}인 것의 개수는? (단, $0$ 은 짝수이다.)`, c, pos: 2,
          w: [[odd, even ? '홀수인 경우를 셌어요.' : '짝수인 경우를 셌어요.'], [all, '조건을 쓰지 않았어요.'], [c + (even ? n + 1 : n), even ? '$x$ 의 값마다 다시 세요.' : '$x$ 의 값마다 다시 세요.'], [c - (even ? n + 1 : n), even ? '$x=0$ 인 경우도 넣어요.' : '$x=1$ 인 경우도 넣어요.'], [Math.round(all / 2), '꼭 절반은 아니에요.'], [c + 1, null], [c - 2, null], [c + 2, null]],
          ex: `$x=${even ? '0,2,4' : '1,3,5'},\\cdots$ 마다 $y+z=${n}-x$ 의 해를 세어 더하면 $${c}$` });
      }]
  };

  // ── 확률 ──────────────────────────────────────────────
  B.probability = {
    basic: [
      () => {
        const s = ri(2, 12), mode = pick(['eq', 'eq', 'le', 'ge', 'diff', 'prod']); let n = 0, cond;
        const t = mode === 'diff' ? ri(0, 5) : mode === 'prod' ? pick([4, 6, 12, 8, 10, 15, 5, 3, 18, 20, 24, 30, 9]) : s; if (mode === 'le' && t > 6 || mode === 'ge' && t < 8) return null;
        for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (mode === 'eq' ? a + b === t : mode === 'le' ? a + b <= t : mode === 'ge' ? a + b >= t : mode === 'diff' ? Math.abs(a - b) === t : a * b === t) n++;
        cond = { eq: `합이 $${t}$ 일`, le: `합이 $${t}$ 이하일`, ge: `합이 $${t}$ 이상일`, diff: `차가 $${t}$ 일`, prod: `곱이 $${t}$ 일` }[mode];
        return Q({ kind: 'pr-dice', type: '확률의 뜻', eq: '\\text{주사위 두 개}', ask: `한 번 던져 나온 두 눈의 수의 ${cond} 확률은?`, c: F(n, 36), pos: 2, max: 1,
          w: [[F(n + 1, 36), '경우를 하나 더 셌어요.'], [F(n - 1, 36), '경우를 하나 빠뜨렸어요.'], [F(n, 12), '전체 경우는 $6\\times6=36$ 이에요.'], [F(Math.ceil(n / 2), 21), '두 주사위는 구별해서 세요.'], [F(n + 2, 36), '표를 그려 다시 세요.'], [F(n - 2, 36), '표를 그려 다시 세요.'], [F(1, 11), '눈의 합이 나올 가능성은 모두 같지 않아요.']],
          ex: `전체 $36$가지 중 $${n}$가지라서 $${F(n, 36).t}$` });
      },
      () => {
        const d = pick([12, 10, 20, 15, 8, 6]), a = ri(2, d - 3), b = ri(2, d - 3), i = ri(1, Math.min(a, b) - 1), u = a + b - i; if (u >= d || a === b) return null; const ask = pick(['u', 'u', 'i', 'c']);
        const [eq, q, c] = ask === 'u' ? [`P(A)=${F(a, d).t},\\ P(B)=${F(b, d).t},\\ P(A\\cap B)=${F(i, d).t}`, 'P(A\\cup B)', u] : ask === 'i' ? [`P(A)=${F(a, d).t},\\ P(B)=${F(b, d).t},\\ P(A\\cup B)=${F(u, d).t}`, 'P(A\\cap B)', i] : [`P(A)=${F(a, d).t},\\ P(B)=${F(b, d).t},\\ P(A\\cap B)=${F(i, d).t}`, 'P(A^{C}\\cap B^{C})', d - u];
        return Q({ kind: 'pr-add', type: '덧셈정리', eq, ask: `$${q}$ 의 값은?`, c: F(c, d), pos: 2, max: 1,
          w: [[F(a + b, d), '겹치는 부분을 한 번 빼요.'], [F(u, d), '묻는 사건을 다시 읽어요.'], [F(i, d), '묻는 사건을 다시 읽어요.'], [F(d - u, d), '여사건의 확률이에요.'], [F(d - i, d), '드모르간의 법칙을 다시 확인해요.'], [F(a * b, d * d), '독립이라는 말이 없어요.'], [F(c + 1, d), null], [F(c - 1, d), null]],
          ex: `$P(A\\cup B)=P(A)+P(B)-P(A\\cap B)$ 를 쓰면 $${F(c, d).t}$` });
      }],
    applied: [
      () => {
        const r = ri(3, 7), b = ri(2, 6), k = pick([2, 2, 3]), mode = pick(['least', 'same', 'diff', 'one']), n = r + b, all = C(n, k); if (k > r || (k === 3 && mode === 'diff')) return null;
        const fav = mode === 'least' ? all - C(r, k) : mode === 'same' ? C(r, k) + C(b, k) : mode === 'diff' ? r * b : b * C(r, k - 1);
        if (mode === 'one' && k === 2) return null;
        const q = { least: '파란 공이 적어도 한 개 나올', same: '모두 같은 색일', diff: '서로 다른 색일', one: '파란 공이 꼭 한 개 나올' }[mode];
        return Q({ kind: 'pr-ball', type: mode === 'least' ? '여사건' : '조합과 확률', eq: `\\text{빨강 }${r}\\text{개},\\ \\text{파랑 }${b}\\text{개}`, ask: `주머니에서 공 $${k}$개를 동시에 꺼낼 때, ${q} 확률은?`, c: F(fav, all), pos: 2, max: 1,
          w: [[F(all - fav, all), '여사건의 확률이에요.'], [mode === 'least' ? F(b * C(r, k - 1), all) : F(C(r, k), all), mode === 'least' ? '꼭 한 개인 경우만 셌어요.' : '빨간 공만 셌어요.'], [F(b, n), '공을 한 개만 꺼낸 확률이에요.'], [F(C(b, k), all), '파란 공만 셌어요.'], [F(fav, nP(n, k)), '분모와 분자의 세는 방법을 맞춰요.'], [F(fav + 1, all), null], [F(fav - 1, all), null], [F(fav + 2, all), null]],
          ex: mode === 'least' ? `$1$ 에서 모두 빨간 공일 확률 $${F(C(r, k), all).t}$ 을 빼요.` : `전체 $${all}$가지 중 $${fav}$가지예요.` });
      },
      () => {
        const n = ri(4, 7), mode = pick(['near', 'far', 'ends', 'order']), all = fact(n), near = 2 * fact(n - 1), fav = { near, far: all - near, ends: 2 * fact(n - 2), order: all / 2 }[mode], c = F(fav, all);
        return Q({ kind: 'pr-line', type: '순열과 확률', eq: `A,\\ B\\text{ 를 포함한 }${n}\\text{명}`, ask: `임의로 한 줄로 설 때, ${{ near: 'A와 B가 이웃할', far: 'A와 B가 이웃하지 않을', ends: 'A와 B가 양 끝에 설', order: 'A가 B보다 앞에 설' }[mode]} 확률은?`, c, pos: 2, max: 1,
          w: [[F(1, n), '두 사람이 자리를 바꾸는 경우를 확인해요.'], [F(2, n), '이웃할 확률이에요.'], [F(n - 2, n), '이웃하지 않을 확률이에요.'], [F(1, n * (n - 1)), '두 사람이 자리를 바꾸는 경우를 확인해요.'], [F(2, n * (n - 1)), '두 사람의 자리만 놓고 다시 세요.'], [F(1, 2), '앞뒤만 비교한 확률이에요.'], [F(n - 1, n), '묶음 안의 순서도 세요.'], [F(3, n), null]],
          ex: `전체 $${n}!$ 가지 중 $${fav}$가지라서 $${c.t}$` });
      }],
    deep: [
      () => {
        const N = pick([20, 24, 30, 36, 40, 45, 50, 60]), [a, b] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [2, 7], [4, 5], [6, 4], [3, 7]]), l = a * b / gcd(a, b), A = Math.floor(N / a), Bn = Math.floor(N / b), I = Math.floor(N / l), no = pick([1, 0]), u = A + Bn - I, c = F(no ? N - u : u, N);
        return Q({ kind: 'pr-mult', type: '덧셈정리', eq: `1,\\ 2,\\ \\cdots,\\ ${N}`, ask: `이 중 하나를 임의로 고를 때, $${a}$의 배수${no ? '도 아니고' : '이거나'} $${b}$의 배수${no ? '도 아닐' : '일'} 확률은?`, c, pos: 2, max: 1,
          w: [[F(no ? N - A - Bn : A + Bn, N), `$${l}$의 배수를 두 번 셌어요.`], [F(no ? u : N - u, N), '여사건의 확률이에요.'], [F(no ? N - I : I, N), `두 수의 공배수만 셌어요.`], [F(no ? N - A - Bn + 2 * I : A + Bn - 2 * I, N), '겹치는 수는 한 번만 빼요.'], [F(A, N), `$${a}$의 배수만 셌어요.`], [F(Bn, N), `$${b}$의 배수만 셌어요.`], [F((no ? N - u : u) + 1, N), null], [F((no ? N - u : u) - 1, N), null], [F((no ? N - u : u) + 2, N), null], [F((no ? N - u : u) - 2, N), null]],
          ex: `$${a}$의 배수 $${A}$개, $${b}$의 배수 $${Bn}$개, 겹치는 것 $${I}$개이므로 합하면 $${u}$개예요.` });
      },
      () => {
        const n = ri(5, 9), k = 3, m = ri(3, n - 1), mode = pick(['max', 'min', 'has']), all = C(n, k), fav = mode === 'max' ? C(m - 1, k - 1) : mode === 'min' ? C(n - (n - m + 1), k - 1) : C(n - 1, k - 1), t = mode === 'min' ? n - m + 1 : m; if (!fav || (mode === 'min' && n - t < 2)) return null;
        return Q({ kind: 'pr-card', type: '조합과 확률', eq: `1,\\ 2,\\ \\cdots,\\ ${n}`, ask: `숫자 카드 $${n}$장에서 $${k}$장을 동시에 뽑을 때, ${mode === 'max' ? `가장 큰 수가 $${t}$ 일` : mode === 'min' ? `가장 작은 수가 $${t}$ 일` : `$${t}$ 이 적힌 카드가 들어갈`} 확률은?`, c: F(fav, all), pos: 2, max: 1,
          w: [[F(C(m, k), all), `$${t}$ 자신은 이미 뽑혔어요.`], [F(C(m, k - 1), all), '남은 카드의 후보를 다시 세요.'], [F(C(m - 1, k), all), `$${t}$ 을 뽑고 두 장을 더 골라요.`], [F(1, n), '세 장을 뽑아요.'], [F(k, n), '크기의 조건을 빠뜨렸어요.'], [F(all - fav, all), '여사건의 확률이에요.'], [F(fav + 1, all), null], [F(fav - 1, all), null], [F(fav + 2, all), null]],
          ex: `$${t}$ 을 뽑고 나머지 두 장을 고르는 $${fav}$가지를 전체 $${all}$ 로 나눠요.` });
      }]
  };

  // ── 조건부확률 ────────────────────────────────────────
  B.conditional = {
    basic: [
      () => {
        const N = pick([20, 24, 25, 30, 40, 50]), a = ri(6, N - 6), b = ri(6, N - 6), i = ri(Math.max(1, a + b - N + 1), Math.min(a, b) - 1); if (a === b || !i) return null; const s = pick([['P(B\\mid A)', i, a], ['P(A\\mid B)', i, b], ['P(B^{C}\\mid A)', a - i, a], ['P(A^{C}\\mid B)', b - i, b]]), c = F(s[1], s[2]);
        return Q({ kind: 'cd-count', type: '조건부확률', eq: `n(S)=${N},\\ n(A)=${a},\\ n(B)=${b},\\ n(A\\cap B)=${i}`, ask: `$${s[0]}$ 의 값은?`, c, pos: 2, max: 1,
          w: [[F(i, a), '조건이 되는 사건과 묻는 사건을 다시 확인해요.'], [F(i, b), '조건이 되는 사건과 묻는 사건을 다시 확인해요.'], [F(i, N), '분모는 전체가 아니라 조건이에요.'], [F(a - i, a), '묻는 사건을 다시 읽어요.'], [F(b - i, b), '묻는 사건을 다시 읽어요.'], [F(Math.min(a, b), Math.max(a, b)), '교집합의 수를 분자에 써요.'], [F(a, N), '조건의 확률이에요.']],
          ex: `조건 안의 $${s[2]}$개 중 $${s[1]}$개라서 $${c.t}$` });
      },
      () => {
        const d = pick([10, 12, 15, 20, 24, 30]), a = ri(3, d - 2), i = ri(1, a - 1), b = ri(i + 1, d - 1); if (b === a || a + b - i > d) return null; const back = pick([1, 0]);
        // back: P(A), P(B|A) → P(A∩B)
        const c = back ? F(i, d) : F(i, a), pba = F(i, a);
        return Q({ kind: 'cd-frac', type: '조건부확률', eq: back ? `P(A)=${F(a, d).t},\\quad P(B\\mid A)=${pba.t}` : `P(A)=${F(a, d).t},\\ P(B)=${F(b, d).t},\\ P(A\\cap B)=${F(i, d).t}`, ask: `$${back ? 'P(A\\cap B)' : 'P(B\\mid A)'}$ 의 값은?`, c, pos: 2, max: 1,
          w: back ? [[F(i * d, a * a), '나누지 않고 곱해요.'], [F(a * a + i * d, d * a), '더하지 않고 곱해요.'], [F(i, d - 1), null], [F(i + 1, d), null], [F(i - 1, d), null], [F(a - i, d), '$A$ 이고 $B$ 가 아닌 확률이에요.'], [F(i, 2 * d), null]]
            : [[F(i, b), '조건은 $A$ 예요.'], [F(a * i, d * d), '곱하지 않고 나눠요.'], [F(i, d), '조건 $A$ 의 확률로 나눠요.'], [F(b, d), '$P(B)$ 를 그대로 썼어요.'], [F(a - i, a), '$B$ 가 일어나지 않을 확률이에요.'], [F(i + 1, a), null], [F(i - 1, a), null]],
          ex: back ? `$P(A)P(B\\mid A)=${F(a, d).t}\\times${pba.t}=${c.t}$` : `$\\dfrac{P(A\\cap B)}{P(A)}=${c.t}$` });
      }],
    applied: [
      () => {
        const r = ri(3, 7), w = ri(2, 6), n = r + w, mode = pick(['rr', 'wr', 'second', 'rw']), c = { rr: F(r * (r - 1), n * (n - 1)), wr: F(w * r, n * (n - 1)), rw: F(r * w, n * (n - 1)), second: F(r, n) }[mode], q = { rr: '두 번 모두 당첨 제비일', wr: '첫 번째는 꽝, 두 번째는 당첨일', rw: '첫 번째는 당첨, 두 번째는 꽝일', second: '두 번째에 당첨 제비를 뽑을' }[mode];
        return Q({ kind: 'cd-draw', type: '곱셈정리', eq: `\\text{당첨 }${r}\\text{개},\\ \\text{꽝 }${w}\\text{개}`, ask: `제비를 한 개씩 두 번 뽑을 때, ${q} 확률은? (단, 뽑은 제비는 다시 넣지 않는다.)`, c, pos: 2, max: 1,
          w: [[mode === 'rr' ? F(r * r, n * n) : mode === 'second' ? F(r - 1, n - 1) : F(r * w, n * n), mode === 'second' ? '첫 번째 결과로 나눠 더해요.' : '뽑은 제비는 다시 넣지 않아요.'], [F(r * (r - 1), n * (n - 1)), '두 번 모두 당첨인 확률이에요.'], [F(r * w, n * (n - 1)), '한 번만 당첨인 경우의 하나예요.'], [F(2 * r * w, n * (n - 1)), '순서가 정해져 있어요.'], [F(r, n - 1), '첫 번째 뽑을 때는 전체에서 뽑아요.'], [F(w * (w - 1), n * (n - 1)), '두 번 모두 꽝인 확률이에요.'], [F(r, n), '첫 번째만 생각했어요.']],
          ex: mode === 'second' ? `첫 번째가 당첨인 경우와 꽝인 경우를 더하면 다시 $${c.t}$` : `$${{ rr: F(r, n).t, wr: F(w, n).t, rw: F(r, n).t }[mode]}\\times${{ rr: F(r - 1, n - 1).t, wr: F(r, n - 1).t, rw: F(w, n - 1).t }[mode]}=${c.t}$` });
      },
      () => {
        const g = pick(['남학생', '여학생']), m = [ri(4, 15), ri(4, 15)], f = [ri(4, 15), ri(4, 15)], N = m[0] + m[1] + f[0] + f[1], row = g === '남학생' ? m : f, [x, y] = pick([['버스', 0], ['도보', 1]]), rev = pick([1, 0]), col = m[y] + f[y];
        const c = rev ? F(row[y], col) : F(row[y], row[0] + row[1]);
        return Q({ kind: 'cd-table', type: '표에서 읽기', eq: `\\begin{array}{c|cc}&\\text{버스}&\\text{도보}\\\\\\hline\\text{남}&${m[0]}&${m[1]}\\\\\\text{여}&${f[0]}&${f[1]}\\end{array}`, ask: rev ? `임의로 고른 한 명이 ${x}로 통학할 때, 그 학생이 ${g}일 확률은?` : `임의로 고른 한 명이 ${g}일 때, 그 학생이 ${x}로 통학할 확률은?`, c, pos: 2, max: 1,
          w: [[rev ? F(row[y], row[0] + row[1]) : F(row[y], col), '조건과 묻는 것이 바뀌었어요.'], [F(row[y], N), '조건에 맞는 학생만 분모로 써요.'], [rev ? F(col - row[y], col) : F(row[1 - y], row[0] + row[1]), '반대쪽을 셌어요.'], [F(col, N), '조건이 될 확률이에요.'], [F(row[0] + row[1], N), '표의 줄 전체를 썼어요.'], [rev ? F(row[1 - y], N - col) : F(col - row[y], N - row[0] - row[1]), '다른 줄을 읽었어요.']],
          ex: `${rev ? `${x} 통학생` : g} $${rev ? col : row[0] + row[1]}$명 중 $${row[y]}$명이에요.` });
      }],
    deep: [
      () => {
        const [p, q] = pick([[30, 70], [40, 60], [60, 40], [20, 80], [70, 30], [80, 20], [50, 50]]), a = ri(1, 6), b = ri(1, 6); if (a === b) return null; const A = pick([1, 0]), u = p * a, v = q * b, c = F(A ? u : v, u + v);
        return Q({ kind: 'cd-bayes', type: '원인의 확률', eq: `\\text{기계 A }${p}\\%,\\ \\text{기계 B }${q}\\%`, ask: `두 기계의 불량률은 각각 $${a}\\%$, $${b}\\%$ 이다. 임의로 고른 제품이 불량품일 때, 기계 ${A ? 'A' : 'B'}에서 나왔을 확률은?`, c, pos: 2, max: 1,
          w: [[F(A ? v : u, u + v), `기계 ${A ? 'B' : 'A'}에서 나왔을 확률이에요.`], [F(A ? a : b, a + b), '두 기계의 생산량이 달라요.'], [F(A ? p : q, 100), '불량품이라는 조건을 쓰지 않았어요.'], [F(A ? b : a, a + b), '두 기계의 생산량도 함께 봐요.'], [F(A ? p * b : q * a, p * b + q * a), '불량률을 바꿔 곱했어요.'], [F(A ? q : p, 100), '불량품이라는 조건을 쓰지 않았어요.']],
          ex: `불량품이 A에서 $${D(u / 100).t}\\%$, B에서 $${D(v / 100).t}\\%$ 나오므로 $${c.t}$` });
      },
      () => {
        const r1 = ri(1, 5), w1 = ri(1, 5), r2 = ri(1, 5), w2 = ri(1, 5), n1 = r1 + w1, n2 = r2 + w2, tot = r1 * n2 + r2 * n1; if (r1 * n2 === r2 * n1) return null; const mode = pick(['back', 'total']), c = mode === 'back' ? F(r1 * n2, tot) : F(tot, 2 * n1 * n2);
        return Q({ kind: 'cd-bag', type: mode === 'back' ? '원인의 확률' : '전체의 확률', eq: `\\text{A: 빨강 }${r1},\\ \\text{파랑 }${w1}\\qquad\\text{B: 빨강 }${r2},\\ \\text{파랑 }${w2}`, ask: mode === 'back' ? '주머니 A, B 중 하나를 임의로 골라 공을 한 개 꺼냈더니 빨간 공이었다. A에서 꺼냈을 확률은?' : '주머니 A, B 중 하나를 임의로 골라 공을 한 개 꺼낼 때, 빨간 공일 확률은?', c, pos: 2, max: 1,
          w: mode === 'back' ? [[F(r2 * n1, tot), 'B에서 꺼냈을 확률이에요.'], [F(r1, r1 + r2), '두 주머니의 공의 수가 달라요.'], [F(r1, n1), '빨간 공이라는 조건을 거꾸로 썼어요.'], [F(1, 2), '빨간 공이라는 조건을 쓰지 않았어요.'], [F(r1, 2 * n1), 'A를 고르고 빨간 공이 나올 확률이에요.'], [F(r2, r1 + r2), '두 주머니의 공의 수가 달라요.']]
            : [[F(r1 + r2, n1 + n2), '공을 한데 섞은 것이 아니에요.'], [F(tot, n1 * n2), '주머니를 고를 확률 $\\dfrac{1}{2}$ 을 곱해요.'], [F(2 * n1 * n2 - tot, 2 * n1 * n2), '파란 공일 확률이에요.'], [F(r1 * r2, n1 * n2), '두 확률을 곱하지 않고 나눠 더해요.'], [F(r1, n1), 'A만 생각했어요.'], [F(r2, n2), 'B만 생각했어요.']],
          ex: mode === 'back' ? `빨간 공이 나올 확률은 A 쪽 $${F(r1, 2 * n1).t}$, B 쪽 $${F(r2, 2 * n2).t}$ 이에요. A 쪽의 비율은 $${c.t}$` : `$\\dfrac{1}{2}\\times${F(r1, n1).t}+\\dfrac{1}{2}\\times${F(r2, n2).t}=${c.t}$` });
      }]
  };

  // ── 독립 ──────────────────────────────────────────────
  B.independence = {
    basic: [
      () => {
        const d1 = ri(2, 6), n1 = ri(1, d1 - 1), d2 = ri(2, 6), n2 = ri(1, d2 - 1); if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1) return null; const m = d1 * d2, x = n1 * d2, y = n2 * d1, i = n1 * n2, s = pick([['P(A\\cap B)', i], ['P(A\\cup B)', x + y - i], ['P(A\\cap B^{C})', x - i], ['P(A^{C}\\cap B^{C})', m - x - y + i]]), c = F(s[1], m);
        return Q({ kind: 'id-op', type: '독립사건', eq: `P(A)=${F(n1, d1).t},\\quad P(B)=${F(n2, d2).t}`, ask: `두 사건 $A,\\,B$ 가 서로 독립일 때, $${s[0]}$ 의 값은?`, c, pos: 2, max: 1,
          w: [[F(i, m), '묻는 사건을 다시 읽어요.'], [F(x + y - i, m), '묻는 사건을 다시 읽어요.'], [F(x + y, m), '겹치는 부분을 빼야 해요. 독립은 배반과 달라요.'], [F(x - i, m), '묻는 사건을 다시 읽어요.'], [F(y - i, m), '$A$ 와 $B$ 를 바꿔 계산했어요.'], [F(m - x - y + i, m), '둘 다 일어나지 않을 확률이에요.'], [F(m - i, m), '여사건을 다시 확인해요.'], [F(n1 + n2, d1 + d2), '분모끼리, 분자끼리 더하면 안 돼요.']],
          ex: `독립이면 $P(A\\cap B)=P(A)P(B)=${F(i, m).t}$, 그래서 $${s[0]}=${c.t}$` });
      },
      () => {
        const d1 = ri(2, 6), n1 = ri(1, d1 - 1), d2 = ri(2, 7), n2 = ri(1, d2 - 1); if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1) return null; const un = pick([1, 0]), m = d1 * d2, u = n1 * d2 + n2 * d1 - n1 * n2, c = F(n2, d2);
        return Q({ kind: 'id-back', type: '독립사건', eq: un ? `P(A)=${F(n1, d1).t},\\quad P(A\\cup B)=${F(u, m).t}` : `P(A)=${F(n1, d1).t},\\quad P(A\\cap B)=${F(n1 * n2, m).t}`, ask: '두 사건 $A,\\,B$ 가 서로 독립일 때, $P(B)$ 의 값은?', c, pos: 2, max: 1,
          w: [[un ? F(u - n1 * d2, m) : F(n1 * d2 - n1 * n2, m), un ? '배반사건이 아니에요. 교집합도 빼야 해요.' : '빼지 않고 나눠요.'], [un ? F(u, m) : F(n1 * n1 * n2, d1 * m), un ? '$P(A\\cup B)$ 를 그대로 썼어요.' : '곱하지 않고 나눠요.'], [F(d2 - n2, d2), '$B$ 가 일어나지 않을 확률이에요.'], [F(n2 + 1, d2), null], [F(n2 - 1, d2), null], [F(n2, d2 + 1), null], [F(n1, d1), '$P(A)$ 를 그대로 썼어요.']],
          ex: un ? `$P(B)=p$ 로 놓고 $P(A)+p-P(A)p=${F(u, m).t}$ 를 풀면 $${c.t}$` : `$P(B)=\\dfrac{P(A\\cap B)}{P(A)}=${c.t}$` });
      }],
    applied: [
      () => {
        const [a, b, what] = pick([[1, 2, '동전을 던져 앞면이'], [1, 3, '주사위를 던져 $3$의 배수가'], [1, 6, '주사위를 던져 $1$ 이'], [2, 3, '주사위를 던져 $4$ 이하가'], [1, 4, '성공할 확률이 $\\dfrac{1}{4}$ 인 시도가'], [2, 5, '성공할 확률이 $\\dfrac{2}{5}$ 인 시도가']]), n = ri(3, b > 4 ? 4 : 6), r = ri(1, n - 1), z = b - a, c = F(C(n, r) * a ** r * z ** (n - r), b ** n), verb = what.includes('시도') ? '성공할' : '나올', W = what.replace(/던져 (.*)$/, '던져 $1');
        const obj = what.includes('동전') ? ['동전을', '앞면이'] : what.includes('시도') ? ['시도를', '성공이'] : ['주사위를', what.split('던져 ')[1]];
        return Q({ kind: 'id-trial', type: '독립시행', eq: `p=${F(a, b).t},\\quad n=${n}`, ask: what.includes('시도') ? `한 번 성공할 확률이 $${F(a, b).t}$ 인 시도를 $${n}$번 할 때, $${r}$번 성공할 확률은?` : `한 개의 ${obj[0]} $${n}$번 던질 때, ${obj[1]} $${r}$번 나올 확률은?`, c, pos: 2, max: 1,
          w: [[F(a ** r * z ** (n - r), b ** n), `몇 번째에 나오는지 고르는 $${Cn(n, r)}$ 를 곱해요.`], [F(C(n, r) * a ** r, b ** r), '나머지 시행의 확률도 곱해요.'], [F(C(n, r) * a ** (n - r) * z ** r, b ** n), '횟수를 바꿔 곱했어요.'], [F(r, n), '횟수의 비율은 확률이 아니에요.'], [F(C(n, r + 1) * a ** (r + 1) * z ** (n - r - 1), b ** n), '한 번 더 나오는 경우예요.'], [F(C(n, r - 1) * a ** (r - 1) * z ** (n - r + 1), b ** n), '한 번 덜 나오는 경우예요.']],
          ex: `$${Cn(n, r)}\\left(${F(a, b).t}\\right)^{${r}}\\left(${F(z, b).t}\\right)^{${n - r}}=${c.t}$` });
      },
      () => {
        const d1 = ri(2, 6), n1 = ri(1, d1 - 1), d2 = ri(2, 6), n2 = ri(1, d2 - 1); if (gcd(n1, d1) > 1 || gcd(n2, d2) > 1 || (n1 === n2 && d1 === d2)) return null; const m = d1 * d2, i = n1 * n2, x = n1 * d2, y = n2 * d1, mode = pick(['one', 'least', 'none']), v = { one: x + y - 2 * i, least: x + y - i, none: m - x - y + i }, c = F(v[mode], m);
        return Q({ kind: 'id-two', type: '독립사건의 활용', eq: `\\text{갑 }${F(n1, d1).t},\\quad \\text{을 }${F(n2, d2).t}`, ask: `갑과 을이 문제를 맞힐 확률이다. 두 사람이 각각 풀 때, ${{ one: '한 사람만 맞힐', least: '적어도 한 사람이 맞힐', none: '두 사람 모두 틀릴' }[mode]} 확률은?`, c, pos: 2, max: 1,
          w: [[F(v.one, m), '한 사람만 맞히는 경우예요.'], [F(v.least, m), '적어도 한 사람이 맞히는 경우예요.'], [F(v.none, m), '두 사람 모두 틀리는 경우예요.'], [F(i, m), '두 사람 모두 맞히는 경우예요.'], [F(x + y, m), '겹치는 경우를 다시 확인해요.'], [F(m - i, m), '모두 맞히지는 않을 확률이에요.'], [F(x - i, m), '갑만 맞히는 경우예요.'], [F(y - i, m), '을만 맞히는 경우예요.']],
          ex: `각자의 확률을 곱해 경우마다 더하면 $${c.t}$` });
      }],
    deep: [
      () => {
        const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5]]), n = ri(3, b === 2 ? 6 : 4), z = b - a, k = pick([1, 1, 2]), miss = z ** n + (k === 2 ? n * a * z ** (n - 1) : 0), c = F(b ** n - miss, b ** n);
        return Q({ kind: 'id-least', type: '독립시행과 여사건', eq: `p=${F(a, b).t},\\quad n=${n}`, ask: `한 번 성공할 확률이 $${F(a, b).t}$ 인 시도를 $${n}$번 할 때, ${k === 1 ? '적어도 한 번' : '두 번 이상'} 성공할 확률은?`, c, pos: 2, max: 1,
          w: [[F(miss, b ** n), '여사건의 확률이에요.'], [F(a ** n, b ** n), '매번 성공할 확률이에요.'], [F(b ** n - z ** n, b ** n), '한 번만 성공하는 경우도 빼요.'], [F(n * a * z ** (n - 1), b ** n), '꼭 한 번 성공할 확률이에요.'], [F(b ** n - a ** n, b ** n), '모두 실패하는 경우를 빼요.'], [F(b ** n - miss - 1, b ** n), null], [F(b ** n - miss + 1, b ** n), null]],
          ex: k === 1 ? `모두 실패할 확률 $${F(z ** n, b ** n).t}$ 을 $1$ 에서 빼요.` : `$0$번과 $1$번 성공할 확률의 합 $${F(miss, b ** n).t}$ 을 $1$ 에서 빼요.` });
      },
      () => {
        const u = pick([1, 2, 3]), dn = pick([-2, -1]), n = ri(4, 7), k = ri(1, n - 1), pos = u * k + dn * (n - k), dice = pick([1, 0]), [a, b] = dice ? [1, 3] : [1, 2]; if (dice && n > 5) return null; const z = b - a, p = r => F(C(n, r) * a ** r * z ** (n - r), b ** n), c = p(k);
        return Q({ kind: 'id-walk', type: '독립시행과 점의 이동', eq: `P(0)\\to P(${pos})`, ask: `${dice ? '주사위를 던져 $3$의 배수가 나오면' : '동전을 던져 앞면이 나오면'} 점 $P$ 가 수직선에서 $+${u}$, 아니면 $${dn}$ 만큼 움직인다. ${dice ? '주사위' : '동전'}를 $${n}$번 던질 때, 원점에서 출발한 $P$ 가 $${pos}$ 에 있을 확률은?`.replace('동전를', '동전을'), c, pos: 2, max: 1,
          w: [[p(k + 1), '앞으로 움직인 횟수를 다시 풀어요.'], [p(k - 1), '앞으로 움직인 횟수를 다시 풀어요.'], [F(a ** k * z ** (n - k), b ** n), '몇 번째에 움직였는지 고르는 수를 곱해요.'], [F(k, n), '횟수의 비율은 확률이 아니에요.'], [F(C(n, k) * a ** (n - k) * z ** k, b ** n), '두 확률을 바꿔 곱했어요.'], [p(n), '모두 앞으로 움직인 확률이에요.'], [p(0), '모두 뒤로 움직인 확률이에요.']],
          ex: `앞으로 $x$번이면 $${u === 1 ? '' : u}x${dn === -1 ? '-' : dn}(${n}-x)=${pos}$ 에서 $x=${k}$, 확률은 $${c.t}$` });
      }]
  };

  // ── 이항분포 ──────────────────────────────────────────
  const BP = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6]];
  B.binomial = {
    basic: [
      () => {
        const [a, b] = pick(BP), k = ri(2, 12), n = b * b * k <= 200 ? b * b * k : b * k, E = a * n / b, Vn = F(a * (b - a) * n, b * b), what = pick(['E', 'V', 'E', 'V', 's']), sd = RT(a * (b - a) * n, 1, b), c = what === 'E' ? V(E) : what === 'V' ? Vn : sd;
        return Q({ kind: 'bi-ev', type: '이항분포', eq: `X\\sim B\\left(${n},\\ ${F(a, b).t}\\right)`, ask: `${{ E: '$E(X)$', V: '$V(X)$', s: '$\\sigma(X)$' }[what]} 의 값은?`, c, pos: 2,
          w: [[E, '평균이에요.'], [Vn, '분산이에요.'], [sd, '표준편차예요.'], [F((b - a) * n, b), '성공할 확률을 써요.'], [F(n, b * b), '$p$ 와 $1-p$ 를 모두 곱해요.'], [F(E + n / b, 1), null], [F(E, b), '한 번 더 나눴어요.']],
          ex: what === 'E' ? `$np=${n}\\times${F(a, b).t}=${E}$` : `$np(1-p)=${n}\\times${F(a, b).t}\\times${F(b - a, b).t}=${Vn.t}$${what === 's' ? `, 제곱근은 $${sd.t}$` : ''}` });
      },
      () => {
        const d = pick([['동전', '앞면이', 1, 2], ['주사위', '$6$ 의 약수가', 2, 3], ['주사위', '$1$ 이', 1, 6], ['주사위', '$3$ 의 배수가', 1, 3]]), k = ri(2, 15), n = 6 * k, E = d[2] * n / d[3], Vn = F(d[2] * (d[3] - d[2]) * n, d[3] ** 2), v = pick([1, 0]);
        return Q({ kind: 'bi-word', type: '이항분포', eq: `n=${n}`, ask: `${J(d[0], '을', '를')} $${n}$번 던져 ${d[1]} 나오는 횟수를 $X$ 라 할 때, $${v ? 'V' : 'E'}(X)$ 의 값은?`, c: v ? Vn : V(E), pos: 2,
          w: [[E, '평균이에요.'], [Vn, '분산이에요.'], [n - E, '나오지 않는 횟수의 평균이에요.'], [F(n, d[3] ** 2), '$p$ 와 $1-p$ 를 모두 곱해요.'], [E + k, null], [E - k, null], [n, '던진 횟수예요.']],
          ex: v ? `$${n}\\times${F(d[2], d[3]).t}\\times${F(d[3] - d[2], d[3]).t}=${Vn.t}$` : `$${n}\\times${F(d[2], d[3]).t}=${E}$` });
      }],
    applied: [
      () => {
        const [a, b] = pick(BP), k = ri(1, 9), n = b * b * k, E = a * b * k, Vv = a * (b - a) * k, ask = pick(['n', 'p']); if (n > 180) return null;
        return Q({ kind: 'bi-back', type: '평균과 분산', eq: `E(X)=${E},\\quad V(X)=${Vv}`, ask: `확률변수 $X$ 가 이항분포 $B(n,\\ p)$ 를 따를 때, $${ask}$ 의 값은?`, c: ask === 'n' ? V(n) : F(a, b), pos: 2,
          w: ask === 'n' ? [[E + Vv, '더하지 않고 비로 $p$ 부터 구해요.'], [E * Vv, '분산을 평균으로 나누면 $1-p$ 예요.'], [F(E * b, b - a), '$1-p$ 와 $p$ 를 바꿔 썼어요.'], [n + b, '평균을 $p$ 로 다시 나눠요.'], [n - b, '평균을 $p$ 로 다시 나눠요.'], [2 * n, null], [E * b, '$p$ 의 분자도 확인해요.']]
            : [[F(b - a, b), '$1-p$ 의 값이에요.'], [F(E, E + Vv), '분산을 평균으로 나눠요.'], [F(Vv, E + Vv), '분산을 평균으로 나눠요.'], [F(1, b), '분자를 다시 확인해요.'], [F(a, b + 1), null], [F(a + 1, b + 1), null], [F(b - a, b + 1), null]],
          ex: `$1-p=\\dfrac{${Vv}}{${E}}=${F(b - a, b).t}$ 이므로 $p=${F(a, b).t}$, $n=${n}$` });
      },
      () => {
        const [a, b] = pick(BP), k = ri(1, 6), n = b * b * k, E = a * b * k, Vv = a * (b - a) * k, s = pick([2, 3, 4, -2, -3]), t = nz(-9, 9), v = pick([1, 0]), c = v ? s * s * Vv : s * E + t; if (n > 160) return null;
        return Q({ kind: 'bi-lin', type: '$aX+b$ 의 평균과 분산'.replace(/\$/g, ''), eq: `X\\sim B\\left(${n},\\ ${F(a, b).t}\\right)`, ask: `$${v ? 'V' : 'E'}(${co(s, 'X')}${sg(t)})$ 의 값은?`, c,
          w: v ? [[s * Vv, `분산에는 $${s}$ 의 제곱을 곱해요.`], [s * s * Vv + t, '더한 수는 분산을 바꾸지 않아요.'], [s * Vv + t, '제곱하는 것과 더한 수를 모두 확인해요.'], [Vv, '앞에 곱한 수를 빠뜨렸어요.'], [s * s * E, '평균이 아니라 분산에 곱해요.'], [s * E + t, '평균이에요.']]
            : [[s * E, '더하는 수를 빠뜨렸어요.'], [s * E - t, '더하는 수의 부호를 다시 보세요.'], [E + t, '앞에 곱한 수를 빠뜨렸어요.'], [s * (E + t), '더하는 수에는 곱하지 않아요.'], [s * s * Vv, '분산이에요.'], [s * Vv + t, '분산이 아니라 평균을 써요.']],
          ex: v ? `$V(X)=${Vv}$ 이고 $${s < 0 ? `(${s})` : s}^{2}$ 을 곱하면 $${c}$` : `$E(X)=${E}$ 이므로 $${s}\\times${E}${sg(t)}=${c}$` });
      }],
    deep: [
      () => {
        const [a, b] = pick(BP), k = ri(1, 5), n = b * b * k, E = a * b * k, Vv = a * (b - a) * k, c = Vv + E * E; if (n > 100) return null;
        return Q({ kind: 'bi-sq', type: '제곱의 평균', eq: `X\\sim B\\left(${n},\\ ${F(a, b).t}\\right)`, ask: '$E(X^{2})$ 의 값은?', c, pos: 2,
          w: [[E * E, '$E(X^{2})$ 은 $E(X)$ 의 제곱이 아니에요.'], [Vv, '분산이에요. 평균의 제곱을 더해요.'], [E * E - Vv, '분산을 더해야 해요.'], [Vv + E, '평균을 제곱해서 더해요.'], [Vv * Vv + E * E, '분산은 이미 제곱의 단위예요.'], [E * E + E, null], [c + Vv, null]],
          ex: `$V(X)=E(X^{2})-\\{E(X)\\}^{2}$ 에서 $${Vv}+${E}^{2}=${c}$` });
      },
      () => {
        const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]]), r = ri(1, 4), n = ri(r + 3, 16), z = b - a, R = F((n - r) * a, (r + 1) * z), c = V(n);
        return Q({ kind: 'bi-ratio', type: '확률의 비', eq: `X\\sim B\\left(n,\\ ${F(a, b).t}\\right)`, ask: `$P(X=${r + 1})=${R.t === '1' ? '' : R.t + '\\,'}P(X=${r})$ 일 때, 자연수 $n$ 의 값은?`, c, pos: 2, int: 1,
          w: [[n - r, `$${r}$ 을 더해야 해요.`], [n + 1, `$\\dfrac{n-${r}}{${r + 1}}$ 을 다시 확인해요.`], [n - 1, `$\\dfrac{n-${r}}{${r + 1}}$ 을 다시 확인해요.`], [n + r, '이항할 때 부호를 확인해요.'], [F((n - r) * a * a, z * z).d === 1 ? F((n - r) * a * a, z * z).n + r : n + 2, '확률의 비를 거꾸로 썼어요.'], [n + 2, null], [n - 2, null]],
          ex: `두 확률의 비가 $\\dfrac{n-${r}}{${r + 1}}\\times${F(a, z).t}=${R.t}$ 이므로 $n=${n}$` });
      },
      () => {
        const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 6]]), n = 6 * ri(2, 10), g0 = pick([3, 5, 10, 20]), l = pick([1, 2, 4, 5]), E = a * n / b, c = g0 * E - l * (n - E); if (g0 === l) return null;
        return Q({ kind: 'bi-score', type: '점수의 기댓값', eq: `p=${F(a, b).t},\\quad n=${n}`, ask: `한 번 성공할 확률이 $${F(a, b).t}$ 인 게임에서 성공하면 $${g0}$점을 얻고 실패하면 $${l}$점을 잃는다. $${n}$번 했을 때 점수의 기댓값은?`, c,
          w: [[g0 * E, '실패해서 잃는 점수도 빼요.'], [g0 * E + l * (n - E), '실패하면 점수를 잃어요.'], [g0 * (n - E) - l * E, '성공과 실패를 바꿔 계산했어요.'], [(g0 - l) * E, '실패 횟수를 다시 세요.'], [c + g0, '성공 횟수의 평균을 다시 구해요.'], [c - g0, '성공 횟수의 평균을 다시 구해요.'], [g0 * E - l * n, '실패한 횟수만큼만 빼요.']],
          ex: `성공은 평균 $${E}$번, 실패는 $${n - E}$번이므로 $${g0}\\times${E}-${l}\\times${n - E}=${c}$` });
      }]
  };

  // ── 정규분포 ──────────────────────────────────────────
  const Z = { 0.5: .1915, 1: .3413, 1.5: .4332, 2: .4772 }, ZT = z => z.toFixed(1);
  const zt = (...a) => [...new Set(a)].sort().map(z => `P(0\\le Z\\le${ZT(z)})=${Z[z].toFixed(4)}`).join(',\\ ');
  B.normal = {
    basic: [
      () => {
        const m = ri(20, 90), s = ri(2, 15), z = pick([-3, -2.5, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 2.5, 3]), x = m + z * s; if (!Number.isInteger(x)) return null;
        return Q({ kind: 'nm-z', type: '표준화', eq: `X\\sim N(${m},\\ ${s}^{2})`, ask: `$X=${x}$ 를 표준화한 $Z$ 의 값은?`, c: D(z), sign: 1,
          w: [[-z, '평균을 빼는 순서를 확인해요.'], [x - m, '표준편차로 나눠야 해요.'], [D((x - m) / (s * s), 3), '분산이 아니라 표준편차로 나눠요.'], [z + .5, '나눗셈을 다시 확인해요.'], [z - .5, '나눗셈을 다시 확인해요.'], [D(z * 2), null]],
          ex: `$\\dfrac{${x}-${m}}{${s}}=${D(z).t}$` });
      },
      () => {
        const m = ri(20, 90), s = ri(2, 15), z = pick([-2, -1.5, -1, -.5, .5, 1, 1.5, 2, 2.5]), x = m + z * s; if (!Number.isInteger(x)) return null; const ask = pick(['x', 'm', 's']);
        const c = { x, m, s }[ask], eq = ask === 'x' ? `m=${m},\\ \\sigma=${s},\\ z=${D(z).t}` : ask === 'm' ? `x=${x},\\ \\sigma=${s},\\ z=${D(z).t}` : `m=${m},\\ x=${x},\\ z=${D(z).t}`;
        return Q({ kind: 'nm-back', type: '표준화', eq, ask: `정규분포를 따르는 $X$ 의 값 $x$ 를 표준화하면 $z$ 이다. ${{ x: '$x$', m: '평균 $m$', s: '표준편차 $\\sigma$' }[ask]} 의 값은?`, c, pos: 2,
          w: ask === 's' ? [[Math.abs(x - m), '$z$ 로 나눠야 해요.'], [s * 2, '나눗셈을 다시 확인해요.'], [s + 1, null], [s - 1, null], [D(s / 2), '나눗셈을 다시 확인해요.'], [s * s, '분산이 아니라 표준편차예요.'], [s + 2, null]]
            : [[ask === 'x' ? m - z * s : x + z * s, '$z$ 의 부호를 다시 보세요.'], [ask === 'x' ? m + z : x - z, '$z$ 에 표준편차를 곱해요.'], [ask === 'x' ? m + z * s * 2 : x - 2 * z * s, '표준편차를 두 번 곱했어요.'], [c + s, null], [c - s, null], [ask === 'x' ? m : x, '표준편차만큼 옮겨요.']],
          ex: `$z=\\dfrac{x-m}{\\sigma}$ 에서 $${{ x: 'x', m: 'm', s: '\\sigma' }[ask]}=${c}$` });
      }],
    applied: [
      () => {
        const m = ri(30, 90), s = pick([2, 4, 6, 8, 10, 12]), a = pick([.5, 1, 1.5, 2]), b = pick([.5, 1, 1.5, 2]), mode = pick(['mid', 'mid', 'right', 'left', 'side']); if (a === b && mode === 'side') return null;
        const lo = Math.min(a, b), hi = Math.max(a, b), P4 = x => DF(x, 4);
        const [q, c] = mode === 'mid' ? [`P(${m - a * s}\\le X\\le ${m + b * s})`, Z[a] + Z[b]] : mode === 'right' ? [`P(X\\ge ${m + a * s})`, .5 - Z[a]] : mode === 'left' ? [`P(X\\ge ${m - a * s})`, .5 + Z[a]] : [`P(${m + lo * s}\\le X\\le ${m + hi * s})`, Z[hi] - Z[lo]];
        const need = mode === 'mid' || mode === 'side' ? [a, b] : [a, pick([.5, 1, 1.5, 2])];
        return Q({ kind: 'nm-prob', type: '정규분포의 확률', eq: `X\\sim N(${m},\\ ${s}^{2})`, ask: `$${q}$ 의 값은? (단, $${zt(...need)}$)`, c: P4(c), pos: 2, max: 1,
          w: [[P4(Z[a]), '표의 값은 가운데부터의 넓이예요.'], [P4(mode === 'mid' ? Math.abs(Z[a] - Z[b]) : mode === 'side' ? Z[a] + Z[b] : mode === 'right' ? .5 + Z[a] : .5 - Z[a]), mode === 'mid' ? '평균의 양쪽이라 더해야 해요.' : mode === 'side' ? '평균의 한쪽이라 빼야 해요.' : '그림을 그려 어느 쪽인지 확인해요.'], [P4(1 - c), '여사건의 확률이에요.'], [P4(.5 - Z[b]), '구간을 다시 그려 봐요.'], [P4(.5 + Z[b]), '구간을 다시 그려 봐요.'], [P4(2 * Z[a]), '양쪽의 폭이 같은지 확인해요.'], [P4(1 - 2 * Z[a]), null], [P4(Z[b]), null]],
          ex: `표준화하면 ${mode === 'mid' ? `$${Z[a].toFixed(4)}+${Z[b].toFixed(4)}` : mode === 'side' ? `$${Z[hi].toFixed(4)}-${Z[lo].toFixed(4)}` : `$0.5${mode === 'right' ? '-' : '+'}${Z[a].toFixed(4)}`}=${c.toFixed(4)}$` });
      },
      () => {
        const m1 = ri(40, 80), m2 = ri(40, 80), s1 = ri(2, 12), s2 = ri(2, 12), z = pick([-1.5, -1, -.5, .5, 1, 1.5, 2]), a = m1 + z * s1, flip = pick([1, 0]), b = m2 + (flip ? -z : z) * s2; if (!Number.isInteger(a) || !Number.isInteger(b) || m1 === m2 || s1 === s2) return null;
        return Q({ kind: 'nm-eq', type: '두 분포의 비교', eq: `X\\sim N(${m1},\\ ${s1}^{2}),\\quad Y\\sim N(${m2},\\ ${s2}^{2})`, ask: `$P(X\\ge${a})=P(Y${flip ? '\\le' : '\\ge'} k)$ 일 때, 상수 $k$ 의 값은?`, c: b, pos: 2,
          w: [[m2 + (flip ? z : -z) * s2, '부등호의 방향을 다시 보세요.'], [m2 + (a - m1), '표준편차가 서로 달라요.'], [m2 - (a - m1), '표준편차와 방향을 모두 확인해요.'], [a, '두 분포의 평균이 달라요.'], [m2, '평균에서 떨어진 만큼 옮겨요.'], [b + s2, null], [b - s2, null]],
          ex: `표준화한 값이 ${flip ? '부호만 반대' : '같아야'}${flip ? '여야' : ''} 하므로 $\\dfrac{k-${m2}}{${s2}}=${D(flip ? -z : z).t}$` });
      }],
    deep: [
      () => {
        const m = ri(30, 90), s = ri(2, 12), z = pick([.5, 1, 1.5, 2]), mode = pick(['up', 'low', 'width']), P = mode === 'width' ? 2 * Z[z] : .5 - Z[z], big = pick([1, 0]); if (!Number.isInteger(z * s)) return null;
        const c = mode === 'width' ? z * s : mode === 'up' ? (big ? m + z * s : m - z * s) : (big ? m - z * s : m + z * s), prob = mode === 'width' ? P : big ? P : 1 - P;
        const q = mode === 'width' ? `P(${m}-k\\le X\\le ${m}+k)=${prob.toFixed(4)}` : `P(X${mode === 'up' ? '\\ge' : '\\le'} k)=${prob.toFixed(4)}`;
        return Q({ kind: 'nm-find', type: '확률에서 값 찾기', eq: `X\\sim N(${m},\\ ${s}^{2})`, ask: `$${q}$ 일 때, 상수 $k$ 의 값은? (단, $${zt(z)}$)`, c, pos: 2,
          w: mode === 'width' ? [[2 * z * s, '한쪽의 폭만 구해요.'], [m + z * s, '구한 것은 평균에서 떨어진 거리예요.'], [s, '표준화한 값을 곱해요.'], [z * s + s, null], [z * s - s / 2, null], [D(z * s / 2), '반으로 한 번 더 나눴어요.'], [3 * z * s, null]]
            : [[2 * m - c, '확률이 $0.5$ 보다 큰지 작은지 보고 위치를 정해요.'], [z * s, '평균을 더해야 해요.'], [c + s, '표의 값을 다시 읽어요.'], [c - s, '표의 값을 다시 읽어요.'], [m, '평균에서 떨어진 만큼 옮겨요.'], [D(m + z), '표준편차를 곱해야 해요.']],
          ex: `표준화한 값이 $${mode === 'width' ? '' : c > m ? '' : '-'}${ZT(z)}$ 이므로 $k=${c}$` });
      },
      () => {
        const [a, b, n] = pick([[1, 2, 64], [1, 2, 100], [1, 2, 144], [1, 2, 400], [1, 5, 100], [1, 5, 400], [4, 5, 100], [1, 4, 192], [3, 4, 192], [1, 3, 72], [2, 3, 72], [1, 3, 162], [1, 3, 288], [2, 3, 162], [1, 4, 48], [3, 4, 48], [1, 6, 180], [1, 2, 256], [1, 2, 36], [4, 5, 400]]), E = n * a / b, sd = Math.sqrt(E * (b - a) / b), z = pick([.5, 1, 1.5, 2]), y = pick([.5, 1, 1.5, 2]), mode = pick(['ge', 'le', 'mid']); if (![z * sd, y * sd].every(Number.isInteger)) return null;
        const x = mode === 'le' ? E - z * sd : E + z * sd, c = mode === 'mid' ? Z[y] + Z[z] : .5 - Z[z], P4 = v => DF(v, 4);
        return Q({ kind: 'nm-binom', type: '이항분포와 정규분포', eq: `X\\sim B\\left(${n},\\ ${F(a, b).t}\\right)`, ask: `$P(${mode === 'mid' ? `${E - y * sd}\\le X\\le ${x}` : `X${mode === 'ge' ? '\\ge' : '\\le'}${x}`})$ 의 값은? (단, $${zt(z, y)}$)`, c: P4(c), pos: 2, max: 1,
          w: [[P4(Z[z]), '표의 값은 가운데부터의 넓이예요.'], [P4(mode === 'mid' ? Math.abs(Z[y] - Z[z]) : .5 + Z[z]), mode === 'mid' ? '평균의 양쪽이라 더해야 해요.' : '구간이 어느 쪽인지 확인해요.'], [P4(.5 - Z[y]), '표준화한 값을 다시 구해요.'], [P4(.5 + Z[y]), '표준화한 값을 다시 구해요.'], [P4(2 * Z[z]), '양쪽의 폭이 같은지 확인해요.'], [P4(1 - c), '여사건의 확률이에요.'], [P4(Z[y]), null]],
          ex: `평균 $${E}$, 표준편차 $${sd}$ 인 정규분포로 보고 표준화하면 $${c.toFixed(4)}$` });
      }]
  };

  // ── 표본평균 ──────────────────────────────────────────
  B.sample_mean = {
    basic: [
      () => {
        const m = ri(10, 90), r = pick([2, 3, 4, 5, 6, 8, 10]), n = r * r, k = ri(1, 6), s = pick([k * r, k * r, k]), what = pick(['s', 's', 'V', 'E']), sd = F(s, r), v = F(s * s, n), c = what === 'E' ? V(m) : what === 's' ? sd : v;
        return Q({ kind: 'sm-esv', type: '표본평균의 분포', eq: `m=${m},\\quad \\sigma=${s},\\quad n=${n}`, ask: `모평균 $m$, 모표준편차 $\\sigma$ 인 모집단에서 크기 $n$ 인 표본을 임의추출할 때, 표본평균 $\\overline{X}$ 에 대하여 $${{ E: 'E(\\overline{X})', V: 'V(\\overline{X})', s: '\\sigma(\\overline{X})' }[what]}$ 의 값은?`, c, pos: 2,
          w: [[sd, '표준편차예요.'], [v, '분산이에요.'], [F(s, n), `표준편차는 $\\sqrt{${n}}$ 으로 나눠요.`], [s, '모집단의 표준편차예요.'], [F(m, r), '평균은 표본의 크기와 관계없어요.'], [s * r, '곱하지 않고 나눠요.'], [F(s * s, r), '분산은 표본의 크기로 나눠요.'], [m, '모평균이에요.']],
          ex: what === 'E' ? '표본평균의 평균은 모평균과 같아요.' : `$\\sigma(\\overline{X})=\\dfrac{${s}}{\\sqrt{${n}}}=${sd.t}$${what === 'V' ? `, 제곱하면 $${v.t}$` : ''}` });
      },
      () => {
        const r = pick([2, 3, 4, 5, 6, 8, 10]), k = ri(1, 9), ask = pick(['n', 's']), s = k * r, n = r * r, c = ask === 'n' ? n : s; if (k === 1 && ask === 's') return null;
        return Q({ kind: 'sm-back', type: '표본의 크기', eq: ask === 'n' ? `\\sigma=${s},\\quad \\sigma(\\overline{X})=${k}` : `n=${n},\\quad \\sigma(\\overline{X})=${k}`, ask: ask === 'n' ? '표본의 크기 $n$ 의 값은?' : '모표준편차 $\\sigma$ 의 값은?', c, pos: 2,
          w: ask === 'n' ? [[r, '제곱해야 표본의 크기예요.'], [s * k, '나눈 다음 제곱해요.'], [2 * r, '두 배가 아니라 제곱이에요.'], [(r + 1) ** 2, null], [(r - 1) ** 2, null], [n * k, null]]
            : [[k * n, `$\\sqrt{${n}}$ 을 곱해요.`], [F(k, r), '나누지 않고 곱해요.'], [k + r, '더하지 않고 곱해요.'], [k * (r + 1), null], [k * (r - 1), null], [k * k * n, '분산을 구했어요.']],
          ex: ask === 'n' ? `$\\sqrt{n}=\\dfrac{${s}}{${k}}=${r}$ 이므로 $n=${n}$` : `$\\sigma=${k}\\times\\sqrt{${n}}=${s}$` });
      }],
    applied: [
      () => {
        const m = ri(30, 90), r = pick([2, 3, 4, 5, 6, 10]), k = pick([1, 2, 3, 4]), s = k * r, z = pick([.5, 1, 1.5, 2]), y = pick([.5, 1, 1.5, 2]), mode = pick(['ge', 'le', 'mid', 'geL']); if (![z * k, y * k].every(Number.isInteger)) return null;
        const P4 = v => DF(v, 4), [q, c] = mode === 'ge' ? [`\\overline{X}\\ge${m + z * k}`, .5 - Z[z]] : mode === 'le' ? [`\\overline{X}\\le${m - z * k}`, .5 - Z[z]] : mode === 'geL' ? [`\\overline{X}\\ge${m - z * k}`, .5 + Z[z]] : [`${m - y * k}\\le\\overline{X}\\le${m + z * k}`, Z[y] + Z[z]];
        return Q({ kind: 'sm-prob', type: '표본평균의 확률', eq: `N(${m},\\ ${s}^{2}),\\quad n=${r * r}`, ask: `이 모집단에서 크기 $n$ 인 표본을 임의추출할 때, $P(${q})$ 의 값은? (단, $${zt(z, y)}$)`, c: P4(c), pos: 2, max: 1,
          w: [[P4(Z[z]), '표의 값은 가운데부터의 넓이예요.'], [P4(mode === 'mid' ? Math.abs(Z[y] - Z[z]) : mode === 'geL' ? .5 - Z[z] : .5 + Z[z]), '그림을 그려 구간을 확인해요.'], [P4(.5 - Z[y]), '표준편차를 $\\sqrt{n}$ 으로 나눠 표준화해요.'], [P4(.5 + Z[y]), '표준편차를 $\\sqrt{n}$ 으로 나눠 표준화해요.'], [P4(1 - c), '여사건의 확률이에요.'], [P4(2 * Z[z]), '양쪽의 폭이 같은지 확인해요.'], [P4(Z[y]), null]],
          ex: `$\\sigma(\\overline{X})=\\dfrac{${s}}{${r}}=${k}$ 로 표준화하면 $${c.toFixed(4)}$` });
      },
      () => {
        const s = ri(2, 30), k = pick([1, 2, 3, 4, 5]), t = Math.ceil(s * s / (k * k)), exact = s * s % (k * k) === 0; if (t < 3 || !exact && pick([1, 0])) return null;
        return Q({ kind: 'sm-min', type: '표본의 크기', eq: `\\sigma=${s},\\quad \\sigma(\\overline{X})\\le${k}`, ask: '표본평균의 표준편차가 조건을 만족시키도록 하는 표본의 크기 $n$ 의 최솟값은?', c: t, pos: 2, int: 1,
          w: [[Math.ceil(s / k), '제곱해야 표본의 크기예요.'], [t + 1, exact ? '등호가 있으니 이 값도 돼요.' : null], [t - 1, `$n=${t - 1}$ 이면 조건을 조금 넘어요.`], [s * k, '나눈 다음 제곱해요.'], [Math.ceil(s * s / k), `$${k}$ 도 제곱해서 나눠요.`], [(Math.ceil(s / k) + 1) ** 2, null], [2 * t, null]],
          ex: `$\\dfrac{${s}}{\\sqrt{n}}\\le${k}$ 이면 $n\\ge${F(s * s, k * k).t}$, 최솟값은 $${t}$` });
      }],
    deep: [
      () => {
        const v = pick([[0, 1, 2], [1, 2, 3], [0, 2, 4], [1, 3, 5], [2, 4, 6]]), [d, p] = pick([[4, [1, 2, 1]], [4, [2, 1, 1]], [4, [1, 1, 2]], [5, [1, 3, 1]], [6, [1, 4, 1]], [3, [1, 1, 1]], [6, [3, 2, 1]], [6, [1, 2, 3]], [8, [1, 6, 1]], [10, [2, 6, 2]]]), n = pick([2, 3, 4, 5, 6, 8, 10]);
        const E = F(v.reduce((s, x, i) => s + x * p[i], 0), d), E2 = F(v.reduce((s, x, i) => s + x * x * p[i], 0), d), vn = E2.n * E.d * E.d - E.n * E.n * E2.d, vd = E2.d * E.d * E.d, pv = F(vn, vd), what = pick(['V', 'V', 'E']), c = what === 'E' ? E : F(vn, vd * n);
        return Q({ kind: 'sm-pop', type: '모집단의 분포에서', eq: `\\begin{array}{c|ccc|c}X&${v.join('&')}&\\text{계}\\\\\\hline P(X)&${p.map(x => F(x, d).t).join('&')}&1\\end{array}`, ask: `이 모집단에서 크기 $${n}$ 인 표본을 복원추출할 때, $${what}(\\overline{X})$ 의 값은?`, c, pos: 2,
          w: [[pv, '모분산이에요. 표본의 크기로 나눠요.'], [F(vn, vd * n * n), '분산은 표본의 크기로 한 번만 나눠요.'], [F(E2.n, E2.d * n), '평균의 제곱을 빼야 해요.'], [E, '모평균이에요.'], [F(E.n, E.d * n), '평균은 표본의 크기와 관계없어요.'], [F(vn, vd * (n + 1)), null], [n > 2 ? F(vn, vd * (n - 1)) : F(vn, vd * 3), null], [E2, '제곱의 평균이에요.']],
          ex: what === 'E' ? `모평균이 $${E.t}$ 이고 표본평균의 평균도 같아요.` : `모분산 $${E2.t}-${E.d === 1 ? E.t + '^{2}' : `\\left(${E.t}\\right)^{2}`}=${pv.t}$ 을 $${n}$ 으로 나누면 $${c.t}$` });
      },
      () => {
        const m = ri(20, 90), r = pick([2, 3, 4, 5, 6, 8]), z = pick([.5, 1, 1.5, 2]), k = ri(1, 6), s = k * r, d = z * k; if (!Number.isInteger(d * 2)) return null; const P = .5 - Z[z], n = r * r;
        return Q({ kind: 'sm-findn', type: '확률에서 표본의 크기', eq: `N(${m},\\ ${s}^{2})`, ask: `이 모집단에서 크기 $n$ 인 표본을 임의추출할 때 $P(\\overline{X}\\ge${D(m + d).t})=${P.toFixed(4)}$ 이다. $n$ 의 값은? (단, $${zt(z)}$)`, c: n, pos: 2, int: 1,
          w: [[r, '제곱해야 표본의 크기예요.'], [(r + 1) ** 2, '표준화한 식을 다시 풀어요.'], [(r - 1) ** 2, '표준화한 식을 다시 풀어요.'], [2 * r, '두 배가 아니라 제곱이에요.'], [(r + 2) ** 2, null], [s * k, '식을 다시 세워요.'], [n * 4, null]],
          ex: `$\\dfrac{${D(d).t}}{${s}/\\sqrt{n}}=${ZT(z)}$ 에서 $\\sqrt{n}=${r}$, $n=${n}$` });
      }]
  };

  // ── 모평균의 추정 ─────────────────────────────────────
  const CZ = [[95, 1.96], [99, 2.58]], zc = p => `P(|Z|\\le${p[1]})=0.${p[0]}`, ci = (l, h) => ({ t: `${l}\\le m\\le ${h}`, v: null });
  B.confidence = {
    basic: [
      () => {
        const p = pick(CZ), r = pick([2, 4, 5, 6, 7, 8, 10, 20]), k = pick([.5, 1, 2, 3, 4, 5]), s = k * r; if (!Number.isInteger(s)) return null; const half = D(p[1] * k), len = pick([1, 0]), c = len ? D(2 * p[1] * k) : half;
        return Q({ kind: 'cf-err', type: '신뢰구간', eq: `\\sigma=${s},\\quad n=${r * r}`, ask: `모평균 $m$ 에 대한 신뢰도 $${p[0]}\\%$ 의 신뢰구간이 $\\overline{x}-e\\le m\\le\\overline{x}+e$ 일 때, ${len ? '신뢰구간의 길이' : '$e$ 의 값'}${len ? '는' : '은'}? (단, $${zc(p)}$)`, c, pos: 2,
          w: [[len ? half : D(2 * p[1] * k), len ? '양쪽을 더한 길이예요. 두 배를 해요.' : '한쪽의 폭만 구해요.'], [D(p[1] * s / (r * r), 4), '표준편차는 $\\sqrt{n}$ 으로 나눠요.'], [k, `$${p[1]}$ 를 곱해요.`], [D((len ? 2 : 1) * (p[0] === 95 ? 2.58 : 1.96) * k), '신뢰도에 맞는 값을 써요.'], [D(p[1] * s), '$\\sqrt{n}$ 으로 나눠야 해요.'], [D((len ? 2 : 1) * p[1] * (k + 1)), null], [D((len ? 2 : 1) * p[1] * (k + .5)), null]],
          ex: `$${len ? '2\\times' : ''}${p[1]}\\times\\dfrac{${s}}{${r}}=${c.t}$` });
      },
      () => {
        const p = pick(CZ), r = pick([4, 5, 7, 8, 10]), k = pick([1, 2, 3, 5]), s = k * r, x = ri(30, 90), z = p[1], y = p[0] === 95 ? 2.58 : 1.96, e = +(z * k).toFixed(2);
        const I = w => ({ t: `${D(x - w).t}\\le m\\le ${D(x + w).t}`, v: w });
        return Q({ kind: 'cf-int', type: '신뢰구간', eq: `\\overline{x}=${x},\\quad \\sigma=${s},\\quad n=${r * r}`, ask: `모평균 $m$ 에 대한 신뢰도 $${p[0]}\\%$ 의 신뢰구간은? (단, $${zc(p)}$)`, c: I(e), own: 1,
          w: [[I(y * k), '신뢰도에 맞는 값을 써요.'], [I(2 * e), '한쪽으로 두 배만큼 갔어요.'], [I(e / 2), '반으로 나누지 않아요.'], [I(2 * y * k), '신뢰도에 맞는 값과 폭을 모두 확인해요.'], [I(y * k / 2), '신뢰도에 맞는 값과 폭을 모두 확인해요.']],
          ex: `$${z}\\times\\dfrac{${s}}{${r}}=${e}$ 를 표본평균에서 빼고 더해요.` });
      }],
    applied: [
      () => {
        const p = pick(CZ), s = ri(1, 12) * 5, r = pick([5, 10, 15, 20, 25, 30]); if (s / r > 6 || r > 4 * s) return null; const L = D(2 * p[1] * s / r, 3), n = r * r; if (Math.abs(L.v - 2 * p[1] * s / r) > 1e-9) return null;
        return Q({ kind: 'cf-n', type: '표본의 크기', eq: `\\sigma=${s},\\quad \\text{신뢰구간의 길이 }${L.t}`, ask: `신뢰도 $${p[0]}\\%$ 로 모평균을 추정했을 때, 표본의 크기 $n$ 의 값은? (단, $${zc(p)}$)`, c: n, pos: 2,
          w: [[F(n, 4), '길이는 한쪽 폭의 두 배예요.'], [4 * n, '두 배를 두 번 했어요.'], [r, '제곱해야 표본의 크기예요.'], [(r + 5) ** 2, '식을 다시 풀어요.'], [(r - 5) ** 2, '식을 다시 풀어요.'], [2 * r, '두 배가 아니라 제곱이에요.']],
          ex: `$2\\times${p[1]}\\times\\dfrac{${s}}{\\sqrt{n}}=${L.t}$ 에서 $\\sqrt{n}=${r}$, $n=${n}$` });
      },
      () => {
        const j = pick([2, 3, 4, 5]), mode = pick(['len→n', 'n→len']), up = pick([1, 0]), n0 = pick([4, 9, 16, 25, 36, 49, 64, 100]) * (up ? 1 : 1), L0 = pick([12, 24, 30, 36, 60, 48]);
        if (mode === 'n→len') { const c = up ? F(L0, j) : V(L0 * j); if (up && L0 % j) return null; return Q({ kind: 'cf-scaleL', type: '표본의 크기와 길이', eq: `\\text{신뢰구간의 길이 }${L0}`, ask: `신뢰도는 그대로 두고 표본의 크기를 ${up ? `$${j * j}$배로 늘리면` : `$\\dfrac{1}{${j * j}}$ 로 줄이면`} 신뢰구간의 길이는?`, c, pos: 2, w: [[up ? F(L0, j * j) : L0 * j * j, '길이는 표본 크기의 제곱근에 반비례해요.'], [up ? L0 * j : F(L0, j), '표본이 커지면 길이는 줄어요.'], [up ? L0 * j * j : F(L0, j * j), '표본이 커지면 길이는 줄어요.'], [L0, '표본의 크기가 바뀌면 길이도 바뀌어요.'], [F(L0, j + 1), null], [F(L0, 2), null], [2 * L0, null]], ex: `길이는 $\\dfrac{1}{\\sqrt{n}}$ 에 비례하므로 ${up ? `$${j}$ 으로 나눠` : `$${j}$ 을 곱해`} $${c.t}$` }) }
        if (!up && n0 % (j * j)) return null; const c = up ? n0 * j * j : n0 / (j * j);
        return Q({ kind: 'cf-scaleN', type: '표본의 크기와 길이', eq: `n=${n0}`, ask: `신뢰도는 그대로 두고 신뢰구간의 길이를 ${up ? `$\\dfrac{1}{${j}}$ 로 줄이려면` : `$${j}$배로 늘리려면`} 표본의 크기는?`, c, pos: 2,
          w: [[up ? n0 * j : F(n0, j), '길이는 표본 크기의 제곱근에 반비례해요.'], [up ? F(n0, j * j) : n0 * j * j, '길이를 줄이려면 표본을 늘려요.'], [up ? F(n0, j) : n0 * j, '길이를 줄이려면 표본을 늘려요.'], [n0 + j * j, '더하지 않고 곱해요.'], [(j + 1) ** 2 * n0, null], [(j - 1) ** 2 * n0, null], [2 * n0, null]],
          ex: `길이가 ${up ? `$\\dfrac{1}{${j}}$` : `$${j}$배`}이면 $\\sqrt{n}$ 은 ${up ? `$${j}$배` : `$\\dfrac{1}{${j}}$`}, $n$ 은 ${up ? `$${j * j}$배` : `$\\dfrac{1}{${j * j}}$`}예요.` });
      }],
    deep: [
      () => {
        const p = pick(CZ), r = pick([2, 4, 5, 7, 8, 10, 20]), k = pick([.5, 1, 1.5, 2, 3, 4, 5]), s = k * r, x = ri(30, 120), e = +(p[1] * k).toFixed(2), ask = pick(['s', 'x', 'n']); if (!Number.isInteger(s)) return null;
        const c = ask === 's' ? s : ask === 'x' ? x : r * r;
        return Q({ kind: 'cf-back', type: '신뢰구간에서 거꾸로', eq: `${D(x - e).t}\\le m\\le ${D(x + e).t}`, ask: `${ask === 'n' ? `모표준편차 $${s}$ 인 모집단에서` : `크기 $${r * r}$ 인 표본으로`} 구한 신뢰도 $${p[0]}\\%$ 의 신뢰구간이다. ${{ s: '모표준편차', x: '표본평균', n: '표본의 크기' }[ask]}${ask === 'x' ? '은' : '는'}? (단, $${zc(p)}$)`, c, pos: 2,
          w: ask === 's' ? [[k, `$\\sqrt{${r * r}}$ 을 곱해야 해요.`], [2 * s, '구간의 길이는 한쪽 폭의 두 배예요.'], [k * r * r, `$\\sqrt{${r * r}}=${r}$ 을 곱해요.`], [D(s / 2), '한쪽 폭을 다시 구해요.'], [s + r, null], [s - r, null], [s + 1, null]]
            : ask === 'x' ? [[D(2 * e), '구간의 길이예요.'], [D(x + e / 2), '양 끝의 한가운데예요.'], [2 * x, '합을 $2$ 로 나눠요.'], [x + 1, null], [x - 1, null], [x + 2, null], [x - 2, null]]
              : [[r, '제곱해야 표본의 크기예요.'], [4 * r * r, '구간의 길이는 한쪽 폭의 두 배예요.'], [F(r * r, 4), '한쪽 폭을 다시 구해요.'], [(r + 1) ** 2, null], [(r - 1) ** 2, null], [2 * r, '두 배가 아니라 제곱이에요.']],
          ex: `한가운데가 $\\overline{x}=${x}$, 한쪽 폭이 $${e}=${p[1]}\\times\\dfrac{\\sigma}{\\sqrt{n}}$ 이에요. 그래서 $${c}$` });
      },
      () => {
        const p = pick(CZ), s = ri(1, 12) * 5, d = pick([1, 2, 5]), raw = p[1] * s / d, n = Math.ceil(+(raw * raw).toFixed(6)); if (raw < 3 || raw > 45) return null;
        return Q({ kind: 'cf-minn', type: '표본의 최소 크기', eq: `\\sigma=${s},\\quad |\\overline{x}-m|\\le${d}`, ask: `신뢰도 $${p[0]}\\%$ 로 추정할 때 모평균과 표본평균의 차가 조건을 만족시키도록 하는 표본의 크기 $n$ 의 최솟값은? (단, $${zc(p)}$)`, c: n, pos: 2, int: 1,
          w: [[Math.ceil(raw), '제곱해야 표본의 크기예요.'], [n - 1, '소수점 아래를 버리면 조건을 조금 넘어요.'], [Math.ceil(+(raw * raw * 4).toFixed(6)), '구간의 길이가 아니라 한쪽 폭이에요.'], [Math.ceil(raw * raw / 4), '한쪽 폭을 다시 보세요.'], [Math.ceil((s / d) ** 2), `$${p[1]}$ 를 곱해야 해요.`], [n + 1, '더 작은 표본도 돼요.'], [Math.ceil(((p[0] === 95 ? 2.58 : 1.96) * s / d) ** 2), '신뢰도에 맞는 값을 써요.']],
          ex: `$${p[1]}\\times\\dfrac{${s}}{\\sqrt{n}}\\le${d}$ 이면 $\\sqrt{n}\\ge${D(raw).t}$, $n\\ge${D(raw * raw).t}$` });
      }]
  };
})();
