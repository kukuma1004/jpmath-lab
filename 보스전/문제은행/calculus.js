/* 미적분Ⅰ 문제은행 — 28개 스킬 × 기본·응용·심화.
   boss_sniper(접선의 저격수)와 boss_product(쌍날 곱셈귀)는 문제가 이어지는
   두 보스 전용이다. 범위: 2022 개정 미적분Ⅰ(이계도함수·합성함수 미분 없음). */
(function () {
  'use strict';
  const { Q, tools: T } = JPBank;
  const { ri, pick, nz, shuffle, gcd, V, F, RT, D, neg, sg, co, tl, pw, par, lin, br, poly, at, der, roots, anti, integ } = T;
  const B = JPBank.banks.calculus = {};
  const LIM = a => `\\lim_{x\\to ${a}}`, fr = (a, b) => `\\dfrac{${a}}{${b}}`, isq = Number.isInteger;
  const cnt = z => ({ t: `${z}개`, v: z }), tm = z => ({ t: `t=${z}`, v: z });
  const other = (a, lo, hi, ...no) => { let b = nz(lo, hi); for (let i = 0; i < 60 && (b === a || no.includes(b)); i++) b = nz(lo, hi); return b };
  // 겹치지 않고 절댓값도 다른 두 수
  const twoRoots = (n = 5) => { const a = nz(-n, n); let b = nz(-n, n); while (Math.abs(a) === Math.abs(b)) b = nz(-n, n); return [Math.min(a, b), Math.max(a, b)] };

  // ══ 극한·연속 ══
  B.limit_factor = {
    basic: [() => {
      const a = nz(-6, 6), b = other(a, -7, 7), c = a - b; if (!c) return null;
      return Q({ kind: 'lf-1', type: '0/0 인수분해', eq: `${LIM(a)}${fr(poly(roots(1, [a, b])), lin(a))}`, ask: '극한값은?', c, sign: 1,
        w: [[-c, `약분하고 남은 $${lin(b)}$ 에 $x=${a}$ 를 넣어요.`], [a + b, '남은 일차식의 부호를 다시 보세요.'], [-a - b, '일차항의 계수를 그대로 썼어요.'], [a * b, '상수항을 그대로 썼어요.'], [-b, '약분한 뒤 $x$ 의 값을 넣어요.']],
        ex: `분자는 $${br(a)}${br(b)}$. 약분하고 $x=${a}$ 를 넣으면 $${c}$` });
    }],
    applied: [
      () => {
        const p = pick([2, 3, -1, -2, -3]), a = nz(-4, 4), b = other(a, -5, 5), c = p * (a - b);
        return Q({ kind: 'lf-lead', type: '0/0 인수분해', eq: `${LIM(a)}${fr(poly(roots(p, [a, b])), lin(a))}`, ask: '극한값은?', c, sign: 1,
          w: [[a - b, `최고차항의 계수 $${p}$ 를 빠뜨렸어요.`], [p * (a + b), '남은 일차식의 부호를 다시 보세요.'], [p + a - b, '최고차항의 계수는 곱해요.'], [p * a - b, '계수를 괄호 전체에 곱해요.']],
          ex: `분자는 $${co(p, '')}${br(a)}${br(b)}$. 약분하면 $${co(p, '') === '' ? '' : p === -1 ? '-' : p}${br(b)}$ 가 남아 $${c}$` });
      },
      () => {
        const a = nz(-5, 5), b = other(a, -6, 6, -a), c = F(a - b, 2 * a);
        return Q({ kind: 'lf-sq', type: '0/0 인수분해', eq: `${LIM(a)}${fr(poly(roots(1, [a, b])), `x^{2}-${a * a}`)}`, ask: '극한값은?', c,
          w: [[F(a + b, 2 * a), '남은 일차식의 부호를 다시 보세요.'], [F(b - a, 2 * a), '분자와 분모의 부호를 다시 보세요.'], [a - b, `분모에 남은 $${lin(-a)}$ 도 계산해요.`], [F(2 * a, a - b), '분자와 분모가 뒤집혔어요.'], [F(a - b, a), '분모에 $x$ 의 값을 다시 넣어요.'], [F(-b, a), '약분한 뒤 $x$ 의 값을 넣어요.']],
          ex: `약분하면 $${fr(lin(b), lin(-a))}$ 이고 $x=${a}$ 를 넣으면 $${c.t}$` });
      },
      () => {
        const a = nz(-4, 4), n = 3, up = pick([1, 1, 0]), c = up ? V(3 * a * a) : F(1, 3 * a * a), cube = `x^{3}${sg(-(a ** 3))}`;
        return Q({ kind: 'lf-cube', type: '0/0 인수분해', eq: `${LIM(a)}${up ? fr(cube, lin(a)) : fr(lin(a), cube)}`, ask: '극한값은?', c,
          w: up ? [[a * a, '$x^{2}+ax+a^{2}$ 꼴이 남아 세 항을 모두 더해요.'], [a ** 3, '상수항을 그대로 썼어요.'], [3 * a, '제곱을 빠뜨렸어요.'], [-3 * a * a, '제곱은 양수예요.'], [2 * a * a, '남은 항을 모두 더해요.'], [4 * a * a, null]]
            : [[F(1, a * a), '분모에 남은 세 항을 모두 더해요.'], [3 * a * a, '분자와 분모가 뒤집혔어요.'], [F(-1, 3 * a * a), '제곱은 양수예요.'], [F(1, 3 * a), '제곱을 빠뜨렸어요.'], [F(1, 2 * a * a), '남은 항을 모두 더해요.'], [F(1, 4 * a * a), null]],
          ex: `$${cube}=${br(a)}(${poly([a * a, a, 1])})$ 이므로 $${c.t}$` });
      }],
    deep: [
      () => {
        const a = nz(-4, 4), b = other(a, -5, 5), d = other(a, -5, 5, b), c = F(a - b, a - d); if (c.v === 1) return null;
        return Q({ kind: 'lf-both', type: '분모도 인수분해', eq: `${LIM(a)}${fr(poly(roots(1, [a, b])), poly(roots(1, [a, d])))}`, ask: '극한값은?', c,
          w: [[F(a - d, a - b), '분자와 분모가 뒤집혔어요.'], [F(a + b, a + d || 1), '남은 일차식의 부호를 다시 보세요.'], [F(b, d), '상수항끼리 나눴어요.'], [F(a + b, a - d), '분자의 부호를 다시 보세요.'], [F(a - b, a + d || 1), '분모의 부호를 다시 보세요.'], [neg(c), '부호를 다시 보세요.'], [1, '최고차항만 비교했어요. $x$ 가 한없이 커지는 극한이 아니에요.']],
          ex: `$${br(a)}$ 를 약분하면 $${fr(lin(b), lin(d))}$ 이고 $x=${a}$ 를 넣어 $${c.t}$` });
      },
      () => {
        const a = nz(-4, 4), L = nz(-7, 7), b = a - L, p = -(a + b), q = a * b, ask = pick(['a', 'b']), c = ask === 'a' ? p : q; if (!b || !p) return null;
        return Q({ kind: 'lf-coef', type: '미정계수', eq: `${LIM(a)}${fr('x^{2}+ax+b', lin(a))}=${L}`, ask: `상수 $${ask}$ 의 값은?`, c, sign: 1,
          w: [[ask === 'a' ? q : p, `$a$ 와 $b$ 를 바꿔 구했어요.`], [-c, '전개할 때 부호를 다시 보세요.'], [ask === 'a' ? L - a : -a * a, '분자가 $0$ 이 되는 조건부터 써요.'], [ask === 'a' ? a + b + 1 : a * b + a, '전개를 다시 확인해요.'], [L, '극한값을 그대로 썼어요.'], [ask === 'a' ? L - 2 * a + 1 : a * (a + L), '남은 일차식의 부호를 다시 보세요.']],
          ex: `분자는 $${br(a)}${br(b)}$ 이어야 $${a}-${par(b)}=${L}$ 이 돼요. 전개하면 $a=${p}$, $b=${q}$` });
      }]
  };

  const rootq = (k, m) => `\\sqrt{${poly([m, k])}}`;
  B.limit_rationalize = {
    basic: [() => {
      const q = ri(1, 7), a = nz(-4, 6), k = pick([1, 1, 2, 3, 4, -1, -2]), m = q * q - k * a, up = pick([1, 1, 0]), c = up ? F(k, 2 * q) : F(2 * q, k);
      return Q({ kind: 'lr-1', type: '유리화', eq: `${LIM(a)}${up ? fr(`${rootq(k, m)}-${q}`, lin(a)) : fr(lin(a), `${rootq(k, m)}-${q}`)}`, ask: '극한값은?', c,
        w: [[up ? F(1, 2 * q) : 2 * q, `근호 안 $x$ 의 계수 $${k}$ 도 남아요.`], [up ? F(k, q) : F(q, k), `켤레식에 $x=${a}$ 를 넣으면 $${q}+${q}$ 예요.`], [up ? F(2 * q, k) : F(k, 2 * q), '분자와 분모가 뒤집혔어요.'], [neg(c), '켤레식을 곱한 뒤 부호를 확인해요.'], [up ? F(k, q * q) : F(q * q, k), '켤레식은 더하는 식이에요.'], [up ? F(k, 2 * q + 1) : F(2 * q + 1, k), null], [up ? F(k, 2 * q + 2) : F(2 * q + 2, k), null]],
        ex: `켤레식을 곱하면 $${up ? fr(k, `${rootq(k, m)}+${q}`) : k === 1 ? `${rootq(k, m)}+${q}` : fr(`${rootq(k, m)}+${q}`, k)}$ 이 남아 $${c.t}$` });
    }],
    applied: [
      () => {
        const q = ri(1, 6), a = nz(-4, 4), k = pick([1, 2, 3, -1, -2]), m = q * q - k * a, b = other(a, -5, 5), up = pick([1, 0]), d = a - b, c = up ? F(k, 2 * q * d) : F(2 * q * d, k);
        const quad = poly(roots(1, [a, b]));
        return Q({ kind: 'lr-quad', type: '유리화와 인수분해', eq: `${LIM(a)}${up ? fr(`${rootq(k, m)}-${q}`, quad) : fr(quad, `${rootq(k, m)}-${q}`)}`, ask: '극한값은?', c, sign: 1,
          w: [[up ? F(k, 2 * q) : F(2 * q, k), '이차식에서 약분하고 남은 인수도 계산해요.'], [up ? F(k, q * d) : F(q * d, k), `켤레식에 $x=${a}$ 를 넣으면 $${2 * q}$ 예요.`], [up ? F(1, 2 * q * d) : 2 * q * d, `근호 안 $x$ 의 계수도 남아요.`], [up ? F(d * k, 2 * q) : F(2 * q, k * d), '남은 인수의 자리를 다시 보세요.'], [up ? F(k, 2 * q * (a + b) || 7) : F(2 * q * (a + b), k), '남은 인수의 부호를 다시 보세요.']],
          ex: `켤레식과 인수분해로 $${br(a)}$ 를 지우면 $${c.t}$` });
      }],
    deep: [
      () => {
        const q = ri(1, 6), a = nz(-3, 5), k = ri(-3, 4), j = ri(-3, 4); if (k === j || !k || !j) return null; const m = q * q - k * a, n = q * q - j * a, s = pick([1, 1, 2, 3]), c = F(k - j, 2 * q * s);
        return Q({ kind: 'lr-two', type: '두 근호의 차', eq: `${LIM(a)}${fr(`${rootq(k, m)}-${rootq(j, n)}`, s === 1 ? lin(a) : poly([-s * a, s]))}`, ask: '극한값은?', c, sign: 1,
          w: [[F(k + j, 2 * q * s), '근호 안의 식을 빼야 해요.'], [F(k - j, q * s), `켤레식에 $x=${a}$ 를 넣으면 $${2 * q}$ 예요.`], [F(k, 2 * q * s), '뒤 근호의 $x$ 도 함께 빼요.'], [F(2 * q * s, k - j), '분자와 분모가 뒤집혔어요.'], [F(k - j, 2 * q), s > 1 ? `분모의 $${s}$ 를 빠뜨렸어요.` : null], [F(1, 2 * q * s), '분자에 남는 계수를 확인해요.'], [F(k - j + 1, 2 * q * s), null]],
          ex: `켤레식을 곱하면 분자는 $${co(k - j, br(a))}$, 분모의 두 근호는 각각 $${q}$ 로 가서 $${c.t}$` });
      },
      () => {
        const q = ri(2, 6), a = nz(-4, 5), L0 = F(1, 2 * q), k = pick([1, 2, 3, 4, -1, -2]), L = F(k, 2 * q), ask = pick(['a', 'b']), c = ask === 'a' ? k : q * q - k * a; if (!c) return null;
        return Q({ kind: 'lr-coef', type: '미정계수', eq: `${LIM(a)}${fr(`\\sqrt{ax+b}-${q}`, lin(a))}=${L.t}`, ask: `상수 $${ask}$ 의 값은?`, c,
          w: ask === 'a' ? [[F(k, 2), '켤레식의 값은 $2$배예요.'], [2 * k, '켤레식의 값을 두 번 곱했어요.'], [-k, '부호를 다시 보세요.'], [q * q - k * a, '$b$ 의 값이에요.'], [k + 1, null], [k - 1, null]]
            : [[q * q, `$${co(a, 'a')}$ 를 빼야 해요.`], [q * q + k * a, '이항할 때 부호를 바꿔요.'], [q - k * a, `$${q}$ 를 제곱해야 해요.`], [k, '$a$ 의 값이에요.'], [c + 1, null], [c - 1, null], [-c, '부호를 다시 보세요.']],
          ex: `$${co(a, 'a')}+b=${q * q}$ 이고 극한값은 $${fr('a', 2 * q)}$ 이므로 $a=${k}$, $b=${q * q - k * a}$` });
      }]
  };

  const INF = '\\infty', NINF = '-\\infty';
  B.limit_infinity_ratio = {
    basic: [() => {
      const A = nz(-7, 9), Bv = nz(-6, 8), n = pick([1, 2, 2, 3]), c = F(A, Bv), r = () => ri(-7, 7), num = [r(), r(), r(), r()].slice(0, n).concat(A), den = [nz(-7, 7), r(), r(), r()].slice(0, n).concat(Bv);
      return Q({ kind: 'li-same', type: '∞/∞', eq: `${LIM(INF)}${fr(poly(num), poly(den))}`, ask: '극한값은?', c,
        w: [[F(Bv, A), '분자와 분모가 뒤집혔어요.'], [num[0] ? F(num[0], den[0]) : F(A + 1, Bv), '상수항이 아니라 최고차항을 비교해요.'], [neg(c), '계수의 부호를 다시 보세요.'], [A, '분모의 계수로 나눠요.'], [F(A + (num[n - 1] || 1), Bv + (den[n - 1] || 1) || 1), '계수를 모두 더하지 않아요.'], [n > 1 && den[n - 1] ? F(num[n - 1] || 1, den[n - 1]) : F(A - 1, Bv), '최고차항의 계수를 비교해요.'], [0, '차수가 같으면 $0$ 이 아니에요.']],
        ex: `차수가 같으므로 최고차항의 계수의 비 $${c.t}$` });
    }],
    applied: [() => {
      const mode = pick(['same', 'zero', 'inf', 'ninf']), A = nz(-6, 8), Bv = nz(-6, 6) , lo = () => ri(-6, 6), s = Math.sign(A) === Math.sign(Bv), b = mode === 'inf' ? (s ? Bv : -Bv) : mode === 'ninf' ? (s ? -Bv : Bv) : Bv, hi = pick([2, 3]);
      const num = [lo(), lo(), lo(), lo()].slice(0, mode === 'zero' ? hi - 1 : hi).concat(A), den = [nz(-6, 6), lo(), lo(), lo()].slice(0, mode === 'inf' || mode === 'ninf' ? hi - 1 : hi).concat(b);
      const all = { same: F(A, b).t, zero: '0', inf: INF, ninf: NINF }, why = { same: '차수가 다르면 계수의 비로 답할 수 없어요.', zero: '분모의 차수가 더 높을 때만 $0$ 이에요.', inf: '최고차항의 차수와 부호를 확인해요.', ninf: '최고차항의 차수와 부호를 확인해요.' };
      return Q({ kind: 'li-mix', type: '차수 비교', eq: `${LIM(INF)}${fr(poly(num), poly(den))}`, ask: '극한은?', c: all[mode], keep: 1, w: Object.keys(all).filter(z => z !== mode).map(z => [all[z], why[z]]),
        ex: mode === 'same' ? `차수가 같아서 계수의 비 $${all.same}$` : mode === 'zero' ? '분모의 차수가 더 높아서 $0$ 으로 가요.' : `분자의 차수가 더 높고 최고차항의 부호를 보면 $${all[mode]}$ 예요.` });
    }],
    deep: [() => {
      const r = ri(1, 5), C0 = nz(-6, 6), Bv = pick([1, 2, 3, 4, 5]), k = ri(-7, 7), m = nz(-6, 6), minus = pick([1, 1, 0]), t = minus ? C0 - r : C0 + r, c = F(t, Bv), p = pick([1, 0]);
      const root = `\\sqrt{${poly([k ? 0 : nz(1, 6), k, r * r])}}`;
      return Q({ kind: 'li-root', type: '근호와 음의 무한대', eq: `${LIM(minus ? NINF : INF)}${fr(p ? `${root}${tl(C0, 'x')}` : `${co(C0, 'x')}+${root}`, poly([m, Bv]))}`, ask: '극한값은?', c,
        w: [[F(minus ? C0 + r : C0 - r, Bv), minus ? '$x<0$ 이면 $\\sqrt{x^{2}}=-x$ 예요.' : '$x>0$ 이면 $\\sqrt{x^{2}}=x$ 예요.'], [F(minus ? C0 - r * r : C0 + r * r, Bv), '근호 안의 계수는 제곱근을 써요.'], [neg(c), '분자와 분모의 부호를 다시 보세요.'], [F(C0, Bv), '근호가 있는 항도 $x$ 와 같은 빠르기로 커져요.'], [F(minus ? r : -r, Bv), '근호 밖의 항도 함께 봐요.'], [F(-C0 - r, Bv), '분모도 $x$ 로 나눠 부호를 맞춰요.'], [F(t + 1, Bv), null]],
        ex: `$x\\to${minus ? NINF : INF}$ 이면 근호는 $${co(minus ? -r : r, 'x')}$ 처럼 움직여서 $${c.t}$` });
    }]
  };

  B.limit_infinity_diff = {
    basic: [
      () => {
        const k = nz(-12, 12), m = ri(-6, 6), c = F(k, 2);
        return Q({ kind: 'ld-1', type: '∞−∞', eq: `${LIM(INF)}\\left(\\sqrt{${poly([m, k, 1])}}-x\\right)`, ask: '극한값은?', c, sign: 1,
          w: [[k, '분모는 $x+x$ 라서 $2$ 로 나눠요.'], [0, '$\\infty-\\infty$ 는 $0$ 이 아니에요.'], [F(k, 4), '$2$ 로 한 번만 나눠요.'], [m, '상수항은 결과에 남지 않아요.'], [F(k + m, 2), '상수항은 결과에 남지 않아요.'], [F(k + 1, 2), null], [F(k - 1, 2), null]],
          ex: `유리화하면 분자는 $${poly([m, k])}$, 분모는 $2x$ 처럼 커져서 $${c.t}$` });
      }],
    applied: [
      () => {
        const k = nz(-9, 9), m = other(k, -9, 9), p = ri(-5, 5), q = ri(-5, 5), c = F(k - m, 2);
        return Q({ kind: 'ld-two', type: '두 근호의 차', eq: `${LIM(INF)}\\left(\\sqrt{${poly([p, k, 1])}}-\\sqrt{${poly([q, m, 1])}}\\right)`, ask: '극한값은?', c, sign: 1,
          w: [[k - m, '분모는 $x+x$ 라서 $2$ 로 나눠요.'], [F(k + m, 2), '근호 안의 식을 빼야 해요.'], [F(k, 2), '뒤 근호의 일차항도 빼요.'], [0, '$\\infty-\\infty$ 는 $0$ 이 아니에요.'], [F(p - q, 2), '상수항이 아니라 일차항이 남아요.'], [F(k - m + 1, 2), null], [F(k - m - 1, 2), null]],
          ex: `유리화하면 분자의 일차항은 $${co(k - m, 'x')}$, 분모는 $2x$ 처럼 커져서 $${c.t}$` });
      },
      () => {
        const k = nz(-9, 9), s = pick([1, 2, 3, 4]), c = F(2 * s, k);
        return Q({ kind: 'ld-inv', type: '∞−∞ 가 분모에', eq: `${LIM(INF)}${fr(s, `\\sqrt{${poly([0, k, 1])}}-x`)}`, ask: '극한값은?', c, sign: 1,
          w: [[F(k, 2 * s), '분자와 분모가 뒤집혔어요.'], [F(s, k), '분모의 극한은 일차항 계수의 절반이에요.'], [F(k * s, 2), '나누지 않고 곱했어요.'], [0, '분모는 한없이 커지지 않아요.'], [F(4 * s, k), '$2$ 를 두 번 곱했어요.'], [F(2 * s + 1, k), null]],
          ex: `분모의 극한이 $${F(k, 2).t}$ 이므로 $${c.t}$` });
      }],
    deep: [
      () => {
        const k = nz(-10, 10), m = ri(-9, 9), c = F(-k, 2);
        return Q({ kind: 'ld-neg', type: '음의 무한대', eq: `${LIM(NINF)}\\left(\\sqrt{${poly([m, k, 1])}}+x\\right)`, ask: '극한값은?', c, sign: 1,
          w: [[F(k, 2), '$x<0$ 이면 $\\sqrt{x^{2}}=-x$ 예요.'], [-k, '분모는 $-x-x$ 라서 $2$ 로 나눠요.'], [0, '$\\infty-\\infty$ 는 $0$ 이 아니에요.'], [m, '상수항은 결과에 남지 않아요.'], [F(m - k, 2), '상수항은 결과에 남지 않아요.'], [F(-k + 1, 2), null], [F(-k - 1, 2), null]],
          ex: `$x=-t$ 로 바꾸면 $\\sqrt{${poly([m, -k, 1], 't')}}-t$ 이고 극한값은 $${c.t}$` });
      },
      () => {
        const a = ri(2, 5), k = nz(-12, 12), m = ri(-5, 5), ask = pick(['v', 'k']), c0 = F(k, 2 * a);
        if (ask === 'v') return Q({ kind: 'ld-coef', type: '∞−∞', eq: `${LIM(INF)}\\left(\\sqrt{${poly([m, k, a * a])}}-${a}x\\right)`, ask: '극한값은?', c: c0, sign: 1,
          w: [[F(k, 2), `분모는 $${a}x+${a}x$ 처럼 커져요.`], [F(k, a), `분모는 $${a}x+${a}x$ 처럼 커져요.`], [F(k, 2 * a * a), '근호 안의 계수는 제곱근을 써요.'], [0, '$\\infty-\\infty$ 는 $0$ 이 아니에요.'], [k, '분모로 나눠야 해요.'], [F(k + 1, 2 * a), null], [F(k - 1, 2 * a), null]],
          ex: `유리화하면 분자는 $${co(k, 'x')}$, 분모는 $${2 * a}x$ 처럼 커져서 $${c0.t}$` });
        return Q({ kind: 'ld-find', type: '미정계수', eq: `${LIM(INF)}\\left(\\sqrt{${a * a}x^{2}+kx${sg(m)}}-${a}x\\right)=${c0.t}`, ask: '상수 $k$ 의 값은?', c: k, sign: 1,
          w: [[F(k, a), `극한값은 $${fr('k', 2 * a)}$ 예요.`], [F(k, 2), `극한값은 $${fr('k', 2 * a)}$ 예요.`], [F(k, 2 * a), '극한값을 그대로 썼어요.'], [2 * k, `극한값은 $${fr('k', 2 * a)}$ 예요.`], [k + a, null], [k - a, null]],
          ex: `유리화하면 극한값이 $${fr('k', 2 * a)}$ 이므로 $k=${2 * a}\\times${par(c0)}=${k}$` });
      }]
  };

  const side = s => s && s.nextSide ? s.nextSide : s && s.side ? s.side : pick(['left', 'right']);
  B.limit_one_sided = {
    basic: [
      s => {
        const sd = side(s), a = ri(-4, 4), L = nz(-8, 9), R = other(L, -8, 9), m1 = nz(-3, 3), m2 = nz(-3, 3), l = L - m1 * a, r = R - m2 * a, c = sd === 'left' ? L : R, o = sd === 'left' ? R : L, eqL = pick([1, 0]);
        return Q({ kind: 'os-piece', type: '좌극한·우극한', eq: `f(x)=\\begin{cases}${poly([l, m1])}&(x${eqL ? '\\le' : '<'} ${a})\\\\${poly([r, m2])}&(x${eqL ? '>' : '\\ge'} ${a})\\end{cases}`, ask: `$\\displaystyle\\lim_{x\\to ${a}${sd === 'left' ? '-' : '+'}}f(x)$ 의 값은?`, c, x: { side: sd },
          w: [[o, `$${sd === 'left' ? '-' : '+'}$ 는 $${a}$ 보다 ${sd === 'left' ? '작은' : '큰'} 쪽에서 다가간다는 뜻이에요.`], [-c, '계산한 부호를 다시 보세요.'], [sd === 'left' ? l : r, `$x=${a}$ 를 식에 넣어요.`], [sd === 'left' ? r : l, '다가가는 쪽과 대입을 모두 확인해요.'], [-o, '다가가는 쪽과 부호를 모두 확인해요.'], [L + R, '두 극한을 더하지 않아요.']],
          ex: `${sd === 'left' ? '왼쪽' : '오른쪽'}의 식 $${sd === 'left' ? poly([l, m1]) : poly([r, m2])}$ 에 $x=${a}$ 를 넣으면 $${c}$` });
      },
      s => {
        const sd = side(s), a = ri(-5, 5), k = nz(-6, 6), m = nz(-7, 7), e = sd === 'left' ? -1 : 1, c = m + e * k; if (Math.abs(k) === Math.abs(m)) return null;
        return Q({ kind: 'os-abs', type: '절댓값과 부호', eq: `\\lim_{x\\to ${a}${e < 0 ? '-' : '+'}}\\left(${fr(co(k, `|${lin(a)}|`), lin(a))}${sg(m)}\\right)`, ask: '극한값은?', c, keep: 1, x: { side: sd },
          w: [[m - e * k, e < 0 ? '왼쪽에서는 절댓값 안이 음수예요.' : '오른쪽에서는 절댓값 안이 양수예요.'], [-m + e * k, '더하는 수의 부호를 그대로 써요.'], [-m - e * k, '절댓값 안의 부호와 더하는 수를 모두 확인해요.']],
          ex: `$x$ 가 $${a}$ 의 ${e < 0 ? '왼쪽' : '오른쪽'}이면 $${fr(`|${lin(a)}|`, lin(a))}=${e}$ 이므로 $${e * k}${sg(m)}=${c}$` });
      }],
    applied: [
      s => {
        const sd = side(s), a = nz(-5, 5), b = other(a, -6, 6), e = sd === 'left' ? -1 : 1, c = e * (a - b); if (Math.abs(a) === Math.abs(b)) return null;
        return Q({ kind: 'os-quad', type: '이차식과 절댓값', eq: `\\lim_{x\\to ${a}${e < 0 ? '-' : '+'}}${fr(poly(roots(1, [a, b])), `|${lin(a)}|`)}`, ask: '극한값은?', c, keep: 1, x: { side: sd },
          w: [[-c, e < 0 ? `왼쪽에서는 $|${lin(a)}|=-(${lin(a)})$ 예요.` : `오른쪽에서는 $|${lin(a)}|=${lin(a)}$ 예요.`], [e * (a + b), '남은 일차식의 부호를 다시 보세요.'], [-e * (a + b), '절댓값의 부호와 남은 일차식을 모두 확인해요.']],
          ex: `약분하면 $${e < 0 ? '-' : ''}${e < 0 ? `(${lin(b)})` : lin(b)}$ 가 남아 $${c}$` });
      },
      s => {
        const sd = side(s), a = nz(-5, 5), e = sd === 'left' ? -1 : 1, k = pick([1, 2, 3, 4]), c = F(e * k, 2 * a);
        return Q({ kind: 'os-inv', type: '절댓값과 인수분해', eq: `\\lim_{x\\to ${a}${e < 0 ? '-' : '+'}}${fr(co(k, `|${lin(a)}|`), `x^{2}-${a * a}`)}`, ask: '극한값은?', c, sign: 1, x: { side: sd },
          w: [[F(-e * k, 2 * a), '다가가는 쪽에서 절댓값 안의 부호를 정해요.'], [F(e * k, a), `남은 $${lin(-a)}$ 에 $x=${a}$ 를 넣으면 $${2 * a}$ 예요.`], [e * k, '분모에 남은 인수도 계산해요.'], [F(2 * a * e, k), '분자와 분모가 뒤집혔어요.'], [0, '분자와 분모가 함께 $0$ 으로 가요.'], [F(e * k, a * a), '분모를 인수분해해요.']],
          ex: `절댓값을 풀어 약분하면 $${fr(e * k, lin(-a))}$ 이 남아 $${c.t}$` });
      }],
    deep: [
      s => {
        const sd = side(s), a = ri(1, 4), L = nz(-6, 6), R = other(L, -6, 6), b = nz(-4, 4), e = sd === 'left' ? -1 : 1, g = x => x + b;
        // f(x)g(-x)?  f(x)·|x−a|/(x−a)+b
        const v = sd === 'left' ? L : R, c = e * v + b, o = sd === 'left' ? R : L;
        return Q({ kind: 'os-mix', type: '좌극한·우극한의 결합', eq: `\\lim_{x\\to ${a}-}f(x)=${L},\\quad \\lim_{x\\to ${a}+}f(x)=${R}`, ask: `$\\displaystyle\\lim_{x\\to ${a}${e < 0 ? '-' : '+'}}\\left\\{\\dfrac{|x-${a}|}{x-${a}}f(x)${sg(b)}\\right\\}$ 의 값은?`, c, x: { side: sd },
          w: [[-e * v + b, '절댓값 안의 부호를 다시 정해요.'], [e * o + b, `$f(x)$ 의 ${sd === 'left' ? '좌극한' : '우극한'}을 써요.`], [-e * o + b, '두 부분 모두 같은 쪽의 극한을 써요.'], [e * v - b, '더하는 수의 부호를 다시 보세요.'], [e * v, '더하는 수를 빠뜨렸어요.'], [v, '절댓값이 있는 부분도 계산해요.']],
          ex: `${sd === 'left' ? '왼쪽' : '오른쪽'}에서는 앞의 분수가 $${e}$, $f(x)$ 가 $${v}$ 로 가서 $${e * v}${sg(b)}=${c}$` });
      },
      s => {
        const sd = side(s), a = nz(-4, 4), b = other(a, -5, 5), e = sd === 'left' ? -1 : 1, up = Math.sign(a - b) * e, c = up * Math.sign(1) * Math.abs(a - b) * 1, val = e * Math.abs(a - b); if (Math.abs(a) === Math.abs(b)) return null;
        // |(x−a)(x−b)|/(x−a) → e·|a−b|
        return Q({ kind: 'os-absq', type: '절댓값과 이차식', eq: `\\lim_{x\\to ${a}${e < 0 ? '-' : '+'}}${fr(`|${poly(roots(1, [a, b]))}|`, lin(a))}`, ask: '극한값은?', c: val, sign: 1, keep: 0, x: { side: sd },
          w: [[-val, '다가가는 쪽에서 분수의 부호를 정해요.'], [Math.abs(a + b), '남은 일차식의 부호를 다시 보세요.'], [-Math.abs(a + b), '남은 일차식과 분수의 부호를 다시 보세요.'], [a * b, '상수항을 그대로 썼어요.'], [e, `남은 $|${lin(b)}|$ 도 계산해요.`]],
          ex: `$${fr(`|${lin(a)}|`, lin(a))}$ 는 $${e}$ 로, $|${lin(b)}|$ 는 $${Math.abs(a - b)}$ 로 가서 $${val}$` });
      }]
  };

  B.continuity_parameter = {
    basic: [
      () => {
        const a = nz(-5, 6), b = other(a, -7, 7), c = a - b;
        return Q({ kind: 'cp-hole', type: '연속 조건', eq: `f(x)=\\begin{cases}${fr(poly(roots(1, [a, b])), lin(a))}&(x\\ne${a})\\\\k&(x=${a})\\end{cases}`, ask: `$f(x)$ 가 $x=${a}$ 에서 연속일 때, 상수 $k$ 의 값은?`, c, sign: 1,
          w: [[a + b, '남은 일차식의 부호를 다시 보세요.'], [-c, `$${lin(b)}$ 에 $x=${a}$ 를 넣어요.`], [0, '분모가 $0$ 이라고 값이 $0$ 은 아니에요.'], [a * b, '상수항을 그대로 썼어요.'], [a, '극한값을 구해야 해요.'], [-b, '약분한 뒤 $x$ 의 값을 넣어요.']],
          ex: `$x\\ne${a}$ 에서 $f(x)=${lin(b)}$ 이므로 극한값 $${c}$ 와 같아야 해요.` });
      },
      () => {
        const a = nz(-4, 5), m = nz(-4, 4), n = nz(-4, 4), q = nz(-7, 7), v = m * a * a + q, c = v - n * a;
        return Q({ kind: 'cp-join', type: '연속 조건', eq: `f(x)=\\begin{cases}${poly([q, 0, m])}&(x<${a})\\\\${co(n, 'x')}+k&(x\\ge${a})\\end{cases}`, ask: `$f(x)$ 가 $x=${a}$ 에서 연속일 때, 상수 $k$ 의 값은?`, c, sign: 1,
          w: [[v, `$${co(n, 'x')}$ 에도 $x=${a}$ 를 넣어 빼요.`], [v + n * a, '이항할 때 부호를 바꿔요.'], [m * a + q - n * a, '$x$ 를 제곱해서 넣어요.'], [q, '상수항만 비교하면 안 돼요.'], [-m * a * a + q - n * a, '제곱의 부호를 다시 보세요.'], [c + 1, null], [c - 1, null]],
          ex: `$x=${a}$ 에서 두 식의 값이 같아야 하므로 $${v}=${n * a}+k$, $k=${c}$` });
      }],
    applied: [
      () => {
        const q = ri(1, 5), k = pick([1, 2, 3, 4, -1, -2]), a = nz(-3, 5), m = q * q - k * a, c = F(k, 2 * q);
        return Q({ kind: 'cp-root', type: '연속과 유리화', eq: `f(x)=\\begin{cases}${fr(`${rootq(k, m)}-${q}`, lin(a))}&(x\\ne${a})\\\\k&(x=${a})\\end{cases}`, ask: `$f(x)$ 가 $x=${a}$ 에서 연속일 때, 상수 $k$ 의 값은?`, c, sign: 1,
          w: [[F(k, q), `켤레식에 $x=${a}$ 를 넣으면 $${2 * q}$ 예요.`], [F(1, 2 * q), '근호 안 $x$ 의 계수도 남아요.'], [F(2 * q, k), '분자와 분모가 뒤집혔어요.'], [0, '분자만 보고 답했어요.'], [F(k, 2 * q + 1), null], [F(k + 1, 2 * q), null], [q, '근호의 값이에요.']],
          ex: `유리화한 극한값 $${c.t}$ 가 $f(${a})$ 와 같아야 해요.` });
      },
      () => {
        const a = nz(-4, 4), b = other(a, -5, 5), v = nz(-6, 7), w0 = other(v, -6, 7), m = F(w0 - v, b - a); if (m.d !== 1 || Math.abs(m.n) > 6 || !m.n) return null; const lo = Math.min(a, b), hi = Math.max(a, b), fl = a < b ? v : w0, fh = a < b ? w0 : v, c0 = v - m.n * a, ask = pick(['a', 'b']), c = ask === 'a' ? m.n : c0; if (!c0) return null;
        const s = nz(-2, 2), t = nz(-2, 2);
        return Q({ kind: 'cp-two', type: '두 점에서의 연속', eq: `f(x)=\\begin{cases}${poly([fl - s * lo, s])}&(x<${lo})\\\\ax+b&(${lo}\\le x\\le${hi})\\\\${poly([fh - t * hi, t])}&(x>${hi})\\end{cases}`, ask: `$f(x)$ 가 모든 실수에서 연속일 때, 상수 $${ask}$ 의 값은?`, c, sign: 1,
          w: [[ask === 'a' ? c0 : m.n, '$a$ 와 $b$ 를 바꿔 구했어요.'], [ask === 'a' ? fh - fl : v, ask === 'a' ? '두 점의 $x$좌표의 차로 나눠요.' : '한 점의 함숫값이에요.'], [ask === 'a' ? F(hi - lo, fh - fl) : v + m.n * a, '계산을 다시 확인해요.'], [c + 1, null], [c - 1, null], [ask === 'a' ? fl + fh : w0, '이어지는 두 값을 다시 구해요.']],
          ex: `직선 $y=ax+b$ 가 $(${lo},\\ ${fl})$ 과 $(${hi},\\ ${fh})$ 를 지나면 되므로 $a=${m.n}$, $b=${c0}$` });
      }],
    deep: [
      () => {
        const p = nz(-4, 5), L = nz(-7, 7), r = p - L, a = -(p + r), b = p * r, ask = pick(['a', 'b', 's']), c = ask === 'a' ? a : ask === 'b' ? b : a + b; if (!a || !b || !c) return null;
        return Q({ kind: 'cp-coef', type: '미정계수', eq: `f(x)=\\begin{cases}${fr('x^{2}+ax+b', lin(p))}&(x\\ne${p})\\\\${L}&(x=${p})\\end{cases}`, ask: `$f(x)$ 가 $x=${p}$ 에서 연속일 때, $${ask === 's' ? 'a+b' : ask}$ 의 값은?`, c, sign: 1,
          w: [[a, '$a$ 의 값이에요.'], [b, '$b$ 의 값이에요.'], [a + b, '$a+b$ 의 값이에요.'], [L - p, '분자가 $0$ 이 되는 조건부터 써요.'], [p * (p + L), '남은 일차식의 부호를 다시 보세요.'], [-(p + p + L), '남은 일차식의 부호를 다시 보세요.'], [L, '함숫값을 그대로 썼어요.']],
          ex: `분자는 $${br(p)}${br(r)}$ 이어야 하므로 $a=${a}$, $b=${b}$` });
      },
      () => {
        const p = nz(-4, 4), L = nz(-5, 5), R = other(L, -5, 5), m = nz(-3, 3), q = nz(-3, 3), k0 = nz(-9, 9), t = pick([1, 2]);
        // g(x)=x²+kx+c 가 p 에서 0
        const cst = k0 * p, c = F(-(p * p + cst), p); if (c.d !== 1 || !c.n) return null;
        return Q({ kind: 'cp-prod', type: '곱의 연속', eq: `f(x)=\\begin{cases}${poly([L - m * p, m])}&(x<${p})\\\\${poly([R - q * p, q])}&(x\\ge${p})\\end{cases},\\quad g(x)=x^{2}+kx${sg(cst)}`, ask: '$f(x)g(x)$ 가 모든 실수에서 연속일 때, 상수 $k$ 의 값은?', c, sign: 1,
          w: [[-c.n, '이항할 때 부호를 바꿔요.'], [F(p * p - cst, p), '상수항의 부호를 다시 보세요.'], [-(p + cst), '$x$ 를 제곱해서 넣어요.'], [-(p * p + cst), `$${p}$ 으로 나눠요.`], [p, `$x=${p}$ 는 끊어진 자리예요.`], [c.n + p, null], [c.n - p, null]],
          ex: `$f$ 가 $x=${p}$ 에서 끊어져 있으므로 $g(${p})=0$ 이면 돼요. $${p * p}${tl(p, 'k')}${sg(cst)}=0$ 에서 $k=${c.n}$` });
      }]
  };

  B.squeeze_limit = {
    basic: [
      () => {
        const L = nz(-8, 9), A = ri(2, 6), n = pick([2, 3, 4]), p = ri(-3, 3), base = br(p), con = nz(-5, 5), form = pick([1, 2]), c = form === 1 ? L : L * 1 + con;
        // |f(x)−L| ≤ A(x−p)²  ;  묻는 것: f 또는 f+con
        return Q({ kind: 'sq-abs', type: '극한의 대소 관계', eq: `|f(x)${sg(-L)}|\\le ${A}${pw(base, n === 3 ? 2 : n)}`, ask: `모든 실수 $x$ 에서 성립할 때, $\\displaystyle\\lim_{x\\to ${p}}${form === 1 ? 'f(x)' : `\\{f(x)${sg(con)}\\}`}$ 의 값은?`, c, sign: 1,
          w: [[form === 1 ? -L : -L + con, '절댓값 안이 $0$ 이 되는 값을 찾아요.'], [form === 1 ? 0 : L, form === 1 ? '오른쪽 식이 $0$ 으로 갈 뿐이에요.' : '더하는 수를 빠뜨렸어요.'], [c + A, '오른쪽 식은 $0$ 으로 가요.'], [form === 1 ? A : L - con, '계수는 극한값에 남지 않아요.'], [c + p, null], [c - A, '오른쪽 식은 $0$ 으로 가요.']],
          ex: `$x\\to${p}$ 이면 오른쪽이 $0$ 으로 가므로 $f(x)\\to${L}$${form === 2 ? `, 구하는 값은 $${c}$` : ''}` });
      },
      () => {
        const p = ri(-3, 3), m = nz(-4, 4), L = nz(-8, 9), a = [L - m * p, m], b = roots(1, [p, p]).map((k, i) => k + (a[i] || 0));
        return Q({ kind: 'sq-two', type: '두 함수 사이', eq: `${poly(a)}\\le f(x)\\le ${poly(b)}`, ask: `모든 실수 $x$ 에서 성립할 때, $\\displaystyle\\lim_{x\\to ${p}}f(x)$ 의 값은?`, c: L, sign: 1,
          w: [[L - m * p, `상수항이 아니라 $x=${p}$ 를 넣은 값이에요.`], [b[0], `상수항이 아니라 $x=${p}$ 를 넣은 값이에요.`], [m, '일차항의 계수는 극한값이 아니에요.'], [-m * p + a[0] || L + 2, `$x=${p}$ 의 부호를 확인해요.`], [L + m, null], [L - m, null]],
          ex: `$x=${p}$ 를 넣으면 양쪽이 모두 $${L}$ 이 돼요.` });
      }],
    applied: [
      () => {
        const A = nz(-6, 8), Bv = pick([1, 2, 3, 4]), k = ri(1, 5), m = ri(1, 6), c = F(A, Bv);
        return Q({ kind: 'sq-inf', type: '무한대에서 끼우기', eq: `${poly([-m, -k, A])}\\le ${co(Bv, 'x^{2}')}f(x)\\le ${poly([m, k, A])}\\quad(x>0)`, ask: '$\\displaystyle\\lim_{x\\to\\infty}f(x)$ 의 값은?', c,
          w: [[A, `$${co(Bv, 'x^{2}')}$ 으로 양쪽을 나눠요.`], [F(Bv, A), '분자와 분모가 뒤집혔어요.'], [F(k, Bv), '일차항은 $0$ 으로 가요.'], [0, '최고차항의 차수가 같아요.'], [F(A + k, Bv), '일차항은 $0$ 으로 가요.'], [F(A - k, Bv), '일차항은 $0$ 으로 가요.'], [neg(c), '부호를 다시 보세요.']],
          ex: `$${co(Bv, 'x^{2}')}$ 으로 나누면 양쪽이 모두 $${c.t}$ 로 가요.` });
      },
      () => {
        const p = nz(-3, 4), v = nz(-7, 8), m = nz(-3, 3), q = nz(-3, 3), A = ri(1, 4);
        // (x−p)(m x + ..) ≤ ... : x f(x) 꼴
        const lo = roots(1, [p, p]).map(k => -A * k), base = [v * p - m * p * 0, 0, 0]; const L = p * v;
        const a = poly(lo.map((k, i) => k + [L - m * p, m][i] * 1 || k + ([L - m * p, m][i] || 0))), b = poly(roots(1, [p, p]).map((k, i) => A * k + ([L - m * p, m][i] || 0)));
        return Q({ kind: 'sq-xf', type: '식을 정리해 끼우기', eq: `${a}\\le x f(x)\\le ${b}`, ask: `모든 실수 $x$ 에서 성립할 때, $\\displaystyle\\lim_{x\\to ${p}}f(x)$ 의 값은?`, c: v, sign: 1,
          w: [[L, `$xf(x)$ 의 극한이에요. $${p}$ 으로 나눠요.`], [L * p, '곱하지 않고 나눠요.'], [L - m * p, `$x=${p}$ 를 넣은 값을 써요.`], [m, '일차항의 계수는 극한값이 아니에요.'], [v + m, null], [v - m, null]],
          ex: `$x=${p}$ 를 넣으면 양쪽이 모두 $${L}$ 이고, $${p}$ 으로 나누면 $${v}$` });
      }],
    deep: [
      () => {
        const A = nz(-6, 6), C0 = nz(-6, 6), s = ri(1, 4), t = other(s, 1, 5), u = ri(1, 5), k = F(C0 - A, s - t); if (k.d !== 1 || !k.n) return null; const lim = s * k.n + A, ask = pick(['k', 'L']), c = ask === 'k' ? k.n : lim;
        return Q({ kind: 'sq-cond', type: '역조건', eq: `${co(s, 'k')}${sg(A)}-${fr(u, 'x')}\\le f(x)\\le ${co(t, 'k')}${sg(C0)}+${fr(u, 'x')}\\quad(x>0)`, ask: ask === 'k' ? '양 끝의 극한이 같아서 $\\displaystyle\\lim_{x\\to\\infty}f(x)$ 가 정해질 때, 상수 $k$ 의 값은?' : '양 끝의 극한이 같을 때, $\\displaystyle\\lim_{x\\to\\infty}f(x)$ 의 값은?', c, sign: 1,
          w: [[ask === 'k' ? lim : k.n, ask === 'k' ? '그때의 극한값이에요.' : '$k$ 의 값이에요.'], [ask === 'k' ? -k.n : -s * k.n + A, '이항할 때 부호를 바꿔요.'], [F(A + C0, s + t), '이항할 때 부호를 바꿔요.'], [ask === 'k' ? C0 - A : t * k.n - C0, '계수로 나누는 것을 확인해요.'], [c + 1, null], [c - 1, null]],
          ex: `$${co(s, 'k')}${sg(A)}=${co(t, 'k')}${sg(C0)}$ 에서 $k=${k.n}$, 그때 극한값은 $${lim}$` });
      },
      () => {
        const m = nz(-4, 4), a = nz(-5, 6), A = ri(1, 4), p = ri(1, 3), q = pick([1, 2, 3]);
        // ax − A x² ≤ f(x) ≤ ax + A x²  → lim x→0 f(px)/(qx) = ap/q
        const c = F(a * p, q);
        return Q({ kind: 'sq-ratio', type: '나누어 끼우기', eq: `${poly([0, a, -A])}\\le f(x)\\le ${poly([0, a, A])}`, ask: `모든 실수 $x$ 에서 성립할 때, $\\displaystyle\\lim_{x\\to0}${fr(`f(${co(p, 'x')})`, co(q, 'x'))}$ 의 값은?`, c, sign: 1,
          w: [[a, p !== q ? '괄호 안과 분모의 계수도 확인해요.' : null], [0, '$x$ 로 나누면 일차항의 계수가 남아요.'], [F(a * q, p), '두 계수의 자리가 바뀌었어요.'], [a * p * q, '분모의 계수로 나눠요.'], [F(a, q), `괄호 안의 $${p}$ 도 곱해요.`], [F((a + A) * p, q), '이차항은 $0$ 으로 가요.'], [F((a - A) * p, q), '이차항은 $0$ 으로 가요.']],
          ex: `$${fr('f(x)', 'x')}\\to${a}$ 이므로 $${p}$ 을 곱하고 $${q}$ 로 나눠 $${c.t}$` });
      }]
  };

  /* 정석 변형 고르기 — '로피탈 정리'는 금단의 미분술사가 내미는 미끼다.
     어느 변형이든 값의 꼴(분수·정수)과 크기가 비슷하게 나오도록 짜서,
     값만 보고 변형을 맞히거나 변형만 보고 값을 맞힐 수 없게 한다. */
  const METHOD = ['인수분해', '유리화', '통분', '최고차항으로 나누기'], bait = '로피탈 정리', isGa = m => m === '통분' ? '이' : '가', isYe = m => m === '통분' ? '이에요' : '예요';
  const flip = (up, n, d) => up ? F(n, d) : F(d, n);
  const limitOf = kind => {
    const up = pick([1, 0]);
    if (kind === '인수분해') {
      const a = nz(-4, 4), b = other(a, -5, 5), d = other(a, -5, 5, b), A = poly(roots(1, [a, b])), Bt = poly(roots(1, [a, d])), v = F(a - b, a - d);
      return [`${LIM(a)}${fr(A, Bt)}`, v, F(a - d, a - b), `$${br(a)}$ 를 인수로 꺼내 약분해요.`];
    }
    if (kind === '유리화') {
      const q = ri(1, 6), a = nz(-4, 5), k = nz(-5, 5), m = q * q - k * a, A = `${rootq(k, m)}-${q}`;
      return [`${LIM(a)}${up ? fr(A, lin(a)) : fr(lin(a), A)}`, flip(up, k, 2 * q), flip(!up, k, 2 * q), `켤레식 $${rootq(k, m)}+${q}$ 를 곱해요.`];
    }
    if (kind === '통분') {
      const a = nz(-4, 4), k = nz(-6, 6), f = F(k, a), g = `${k < 0 ? '-' : ''}${fr(Math.abs(k), 'x')}${f.v < 0 ? '+' + neg(f).t : '-' + f.t}`;
      return [`${LIM(a)}${up ? `\\dfrac{1}{${lin(a)}}\\left(${g}\\right)` : fr(lin(a), g)}`, flip(up, -k, a * a), flip(!up, -k, a * a), `${up ? '괄호 안' : '분모'}을 통분하면 약분할 인수가 나와요.`.replace('분모을', '분모를')];
    }
    const A = nz(-6, 6), Bv = nz(-6, 6);
    return [`${LIM(INF)}${fr(poly([ri(-5, 5), nz(-5, 5), A]), poly([nz(-5, 5), ri(-3, 3), Bv]))}`, F(A, Bv), F(Bv, A), '가장 높은 차수로 나눠 계수의 비를 봐요.'];
  };
  // 변형 → 값 네 칸. 가끔 한 칸을 미끼로 바꾸는데, 어느 오답 칸이든 똑같이 바뀐다.
  const pairQ = (o, m, n, v, u) => {
    if (Math.abs(v.v - u.v) < 1e-9) return null;
    const t = (a, b) => `${a} → $${b.t}$`, w = [[t(m, u), '첫 변형은 맞아요. 값을 다시 계산해요.'], [t(n, v), `값은 맞지만 첫 변형은 ${m}${isYe(m)}.`], [t(n, u), '첫 변형과 값을 모두 다시 보세요.']];
    if (pick([1, 0, 0])) w[ri(0, 2)] = [t(bait, pick([u, v])), '교육과정 밖의 지름길이에요. 정석 변형을 골라요.'];
    return Q({ type: '변형과 값', ask: '교육과정 안의 첫 변형과 극한값을 바르게 짝지은 것은?', c: t(m, v), keep: 1, w, x: { sealMethod: m }, ...o });
  };
  const flipSign = (v, u) => pick([1, 1, 0]) && Math.abs(Math.abs(v.v) - 1) > 1e-9 ? u : neg(v);
  B.lhopital = {
    basic: [() => {
      const m = pick(METHOD), [eq, v, , why] = limitOf(m), w = shuffle(METHOD.filter(z => z !== m)).map(z => [z, `이 식에는 ${m}${isGa(m)} 맞아요. ${why}`]); if (pick([1, 0, 0])) w[0] = [bait, '교육과정 밖의 지름길이에요. 정석 변형을 골라요.'];
      return Q({ kind: 'lh-m', type: '정석 변형', eq, ask: '교육과정 안에서 이 극한을 구할 때 가장 먼저 할 일은?', c: m, keep: 1, w, ex: why + ` 극한값은 $${v.t}$`, x: { sealMethod: m } });
    }],
    applied: [() => {
      const m = pick(METHOD), [eq, v, u, why] = limitOf(m);
      return pairQ({ kind: 'lh-mv', eq, ex: why + ` 극한값은 $${v.t}$` }, m, pick(METHOD.filter(z => z !== m)), v, flipSign(v, u));
    }],
    deep: [() => {
      const m = pick(METHOD.slice(0, 3)), n = pick(METHOD.slice(0, 3).filter(z => z !== m)), up = pick([1, 0]), a = nz(-3, 3); let top, bot, v, why;
      if (m === '인수분해') {
        const k = pick([1, 2, -1, -2]), b = nz(-5, 5), f = [0, b, 0, k]; f[0] = -at(f, a); const d = at(der(f), a); if (!d) return null;
        top = poly(f); bot = `x^{2}-${a * a}`; v = flip(up, d, 2 * a); why = `두 식을 $${br(a)}$ 로 묶어 약분하고 $x=${a}$ 를 넣어요.`;
      } else if (m === '유리화') {
        const q = ri(1, 5), k = nz(-6, 6), c = other(a, -4, 4), m0 = q * q - k * a; top = `${rootq(k, m0)}-${q}`; bot = poly(roots(1, [a, c])); v = flip(up, k, 2 * q * (a - c)); why = `켤레식을 곱해 $${br(a)}$ 를 약분해요.`;
      } else {
        const b = nz(-4, 4), s = a + b, k = nz(-9, 9); if (!s) return null; const f = F(k, s); top = `${k < 0 ? '-' : ''}${fr(Math.abs(k), lin(-b))}${f.v < 0 ? '+' + neg(f).t : '-' + f.t}`; bot = lin(a); v = flip(up, -k, s * s); why = `통분하면 분자에 $${co(-k, br(a))}$ 가 생겨 약분돼요.`;
      }
      return pairQ({ kind: 'lh-deep', eq: `${LIM(a)}${up ? (m === '통분' ? `\\dfrac{1}{${bot}}\\left(${top}\\right)` : fr(top, bot)) : fr(bot, top)}`, ex: why + ` 극한값은 $${v.t}$` }, m, n, v, flipSign(v, F(v.d, v.n)));
    }]
  };

  // ══ 미분 ══
  const dq = (a, k = '') => `f(${a}${k}h)`;
  B.derivative_definition = {
    basic: [
      () => {
        const a = nz(-4, 4), b = nz(-7, 7), p = pick([1, 1, 2, 3, -1]), form = pick([1, 2]), c = 2 * p * a + b, fa = p * a * a + b * a;
        return Q({ kind: 'dd-h', type: '미분계수의 정의', eq: form === 1 ? `\\lim_{h\\to0}${fr(`f(${a}+h)-f(${a})`, 'h')}` : `${LIM(a)}${fr(`f(x)-f(${a})`, lin(a))}`, ask: `$f(x)=${poly([0, b, p])}$ 일 때, 극한값은?`, c, sign: 1,
          w: [[fa, `$f(${a})$ 의 값이에요.`], [p * a + b, '$x^{2}$ 을 미분하면 $2x$ 예요.'], [2 * p * a, '일차항의 계수도 남아요.'], [2 * p * a - b, '일차항의 부호를 다시 보세요.'], [-2 * p * a + b, `$x=${a}$ 의 부호를 확인해요.`], [2 * a + b, p !== 1 ? '이차항의 계수를 빠뜨렸어요.' : null]],
          ex: `$f'(${a})$ 의 뜻이에요. $f'(x)=${poly([b, 2 * p])}$ 이므로 $${c}$` });
      }],
    applied: [
      () => {
        const a = nz(-4, 4), m = nz(-6, 7), p = pick([2, 3, 4, 5, -1, -2, -3]), q = pick([1, 1, 2, 3, 4]), c = F(p * m, q);
        return Q({ kind: 'dd-k', type: '배율이 붙은 차분몫', eq: `f'(${a})=${m}`, ask: `$\\displaystyle\\lim_{h\\to0}${fr(`f(${a}${p === -1 ? '-' : p < 0 ? p : '+' + p}h)-f(${a})`, co(q, 'h'))}$ 의 값은?`, c, sign: 1,
          w: [[m, '늘어난 $h$ 와 분모를 맞춰야 해요.'], [F(m, q), `분자의 $${co(p, 'h')}$ 도 확인해요.`], [p * m * q, '분모의 계수로 나눠요.'], [F(m * q, p), '두 계수의 자리가 바뀌었어요.'], [F(-p * m, q), '$h$ 앞의 부호를 확인해요.'], [p * m, q > 1 ? `분모의 $${q}$ 로 나눠요.` : null], [m + p, '더하지 않고 곱해요.']],
          ex: `분모를 $${co(p, 'h')}$ 로 맞추면 $${q === 1 ? p : F(p, q).t}\\times f'(${a})=${c.t}$` });
      },
      () => {
        const a = nz(-4, 4), m = nz(-8, 8), form = pick([1, 2]), c = form === 1 ? F(m, 2 * a) : V(2 * a * m);
        return Q({ kind: 'dd-x2', type: '분모를 바꿔 쓰기', eq: `f'(${a})=${m}`, ask: `$\\displaystyle${LIM(a)}${form === 1 ? fr(`f(x)-f(${a})`, `x^{2}-${a * a}`) : `\\dfrac{(x^{2}-${a * a})}{x-${par(a).replace(/[()]/g, '')}}`}$`.replace('PLACE', '') + (form === 1 ? ' 의 값은?' : ''), c, ...(form === 1 ? {} : {}), sign: 1,
          w: [[m, `남은 $${lin(-a)}$ 도 계산해요.`], [F(m, a), `남은 $${lin(-a)}$ 은 $${2 * a}$ 로 가요.`], [2 * a * m, '곱하지 않고 나눠요.'], [F(2 * a, m), '분자와 분모가 뒤집혔어요.'], [F(m, a * a), '분모를 인수분해해요.'], [F(m + 1, 2 * a), null]],
          ex: `분모는 $${br(a)}(${lin(-a)})$ 이므로 $${fr(m, 2 * a)}=${c.t}$` });
      }],
    deep: [
      () => {
        const a = nz(-4, 4), m = nz(-6, 6), p = ri(1, 5), q = ri(1, 5), r = pick([1, 2, 3]), minus = pick([1, 1, 0]); if (!minus && p === q) return null; const c = F((minus ? p + q : p - q) * m, r), g = (s, k) => `f(${a}${s}${k === 1 ? '' : k}h)`;
        return Q({ kind: 'dd-sym', type: '양쪽에서 다가가기', eq: `f'(${a})=${m}`, ask: `$\\displaystyle\\lim_{h\\to0}${fr(`${g('+', p)}-${g(minus ? '-' : '+', q)}`, co(r, 'h'))}$ 의 값은?`, c, sign: 1,
          w: [[F((minus ? p - q : p + q) * m, r), minus ? '뒤의 $h$ 는 부호가 반대라서 더해져요.' : '뒤의 항은 빼요.'], [F(p * m, r), '뒤의 항에서도 미분계수가 나와요.'], [(minus ? p + q : p - q) * m, r > 1 ? `분모의 $${r}$ 로 나눠요.` : null], [m, '$h$ 앞의 계수를 확인해요.'], [F(2 * m, r), '$h$ 앞의 계수를 확인해요.'], [0, `$f(${a})$ 를 빼고 더해 나눠 봐요.`], [F(p * q * m, r), '두 계수를 곱하지 않아요.']],
          ex: `$f(${a})$ 를 빼고 더하면 $${fr(`${p}${minus ? '+' : '-'}${q}`, r)}\\times f'(${a})=${c.t}$`.replace(/\\dfrac\{([^}]*)\}\{1\}/, '($1)') });
      },
      () => {
        const a = nz(-4, 4), v = nz(-7, 7), m = nz(-5, 5), form = pick([1, 2]), c = form === 1 ? v - a * m : a * m - v; if (!c) return null;
        return Q({ kind: 'dd-mix', type: '식을 나누어 정의 쓰기', eq: `f(${a})=${v},\\quad f'(${a})=${m}`, ask: `$\\displaystyle${LIM(a)}${fr(form === 1 ? `x f(${a})${a < 0 ? '+' : '-'}${co(Math.abs(a), 'f(x)')}` : `${co(a, 'f(x)')}-x f(${a})`, lin(a))}$ 의 값은?`, c, sign: 1,
          w: [[v + a * m, '둘째 부분의 부호를 다시 보세요.'], [-c, '빼는 순서를 다시 보세요.'], [v - m, `$f'(${a})$ 앞에 $${a}$ 가 곱해져요.`], [a * v - m, '두 값의 자리가 바뀌었어요.'], [a * m, '$x$ 도 함께 변해요.'], [v, '$f(x)$ 도 함께 변해요.']],
          ex: `$${co(a, `f(${a})`)}$ 를 빼고 더해 나누면 $${form === 1 ? `f(${a})${tl(-a, `f'(${a})`)}` : `${co(a, `f'(${a})`)}-f(${a})`}=${c}$` });
      }]
  };
  // dd-x2 의 둘째 꼴은 쓰지 않는다: 늘 첫째 꼴(f(x)−f(a))/(x²−a²) 만 낸다
  B.derivative_definition.applied[1] = () => {
    const a = nz(-4, 4), m = nz(-8, 8), up = pick([1, 1, 0]), c = up ? F(m, 2 * a) : F(2 * a, m);
    return Q({ kind: 'dd-x2', type: '분모를 바꿔 쓰기', eq: `f'(${a})=${m}`, ask: `$\\displaystyle${LIM(a)}${up ? fr(`f(x)-f(${a})`, `x^{2}-${a * a}`) : fr(`x^{2}-${a * a}`, `f(x)-f(${a})`)}$ 의 값은?`, c, sign: 1,
      w: [[up ? m : F(1, m), `남은 $${lin(-a)}$ 도 계산해요.`], [up ? F(m, a) : F(a, m), `남은 $${lin(-a)}$ 은 $${2 * a}$ 로 가요.`], [2 * a * m, '곱하지 않고 나눠요.'], [up ? F(2 * a, m) : F(m, 2 * a), '분자와 분모가 뒤집혔어요.'], [up ? F(m, a * a) : F(a * a, m), '이차식을 인수분해해요.'], [up ? F(m + 1, 2 * a) : F(2 * a + 1, m), null]],
      ex: `$x^{2}-${a * a}=${br(a)}(${lin(-a)})$ 이므로 $${c.t}$` });
  };

  B.differentiate_polynomial = {
    basic: [
      () => {
        const c = [nz(-9, 9), nz(-6, 6), nz(-4, 5)], t = nz(-4, 4), d = der(c), v = at(d, t);
        return Q({ kind: 'dp-2', type: '다항함수의 미분', eq: `f(x)=${poly(c)}`, ask: `$f'(${t})$ 의 값은?`, c: v, sign: 1,
          w: [[at(c, t), `$f(${t})$ 의 값이에요.`], [c[2] * t + c[1], '지수를 계수에 곱해야 해요.'], [v + c[0], '상수항을 미분하면 $0$ 이에요.'], [2 * c[2] * t, '일차항을 미분하면 계수가 남아요.'], [-2 * c[2] * t + c[1], `$x=${t}$ 의 부호를 확인해요.`]],
          ex: `$f'(x)=${poly(d)}$ 이므로 $${v}$` });
      },
      () => {
        const A = nz(-5, 6), n = ri(3, 5), t = pick([1, -1, 1, -1, 2]), m = nz(-7, 7); if (n > 4 && t === 2) return null; const c = Array(n + 1).fill(0); c[n] = A; c[1] = m; const v = at(der(c), t);
        return Q({ kind: 'dp-n', type: '다항함수의 미분', eq: `f(x)=${poly(c)}`, ask: `$f'(${t})$ 의 값은?`, c: v, sign: 1,
          w: [[at(c, t), `$f(${t})$ 의 값이에요.`], [A * t ** (n - 1) + m, `지수 $${n}$ 을 계수에 곱해야 해요.`], [A * n * t ** n + m, '지수를 하나 내려야 해요.'], [A * n * t ** (n - 1), '일차항을 미분하면 계수가 남아요.'], [-A * n * t ** (n - 1) + m, '음수의 거듭제곱을 다시 확인해요.'], [A * (n - 1) * t ** (n - 1) + m, '내리기 전의 지수를 곱해요.']],
          ex: `$f'(x)=${poly(der(c))}$ 이므로 $${v}$` });
      }],
    applied: [
      () => {
        const c = [nz(-9, 9), nz(-6, 6), nz(-4, 4), pick([1, 2, 3, -1, -2])], t = nz(-3, 3), d = der(c), v = at(d, t);
        return Q({ kind: 'dp-3', type: '여러 항의 미분', eq: `f(x)=${poly(c)}`, ask: `$f'(${t})$ 의 값은?`, c: v, sign: 1,
          w: [[at(c, t), `$f(${t})$ 의 값이에요.`], [v + c[0], '상수항을 미분하면 $0$ 이에요.'], [c[3] * t * t + c[2] * t + c[1], '지수를 계수에 곱해야 해요.'], [3 * c[3] * t * t - 2 * c[2] * t + c[1], '일차항의 부호를 다시 보세요.'], [3 * c[3] * t * t + 2 * c[2] * t, '일차항을 미분하면 계수가 남아요.'], [at(d, -t), `$x=${t}$ 의 부호를 확인해요.`]],
          ex: `$f'(x)=${poly(d)}$ 이므로 $${v}$` });
      },
      () => {
        const c = [nz(-6, 6), nz(-6, 6), nz(-4, 5)], d = der(c), v = pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]), t = F(at([0, 1], v) * 2 * c[2], 1), val = 2 * c[2] * v + c[1];
        return Q({ kind: 'dp-x', type: '접선의 기울기로 거꾸로', eq: `f(x)=${poly(c)}`, ask: `$f'(a)=${val}$ 일 때, 상수 $a$ 의 값은?`, c: v, sign: 1,
          w: [[F(val, 2 * c[2]), '일차항의 계수를 먼저 옮겨요.'], [F(val - c[1], c[2]), '이차항을 미분하면 $2$ 가 곱해져요.'], [F(val + c[1], 2 * c[2]), '이항할 때 부호를 바꿔요.'], [val - c[1], '계수로 나눠야 해요.'], [v + 1, null], [v - 1, null]],
          ex: `$${co(2 * c[2], 'a')}${sg(c[1])}=${val}$ 을 풀면 $a=${v}$` });
      }],
    deep: [
      () => {
        const t = nz(-3, 3), b = nz(-6, 6), a = nz(-6, 6), v = 3 * t * t + 2 * a * t + b;
        return Q({ kind: 'dp-coef', type: '계수 되묻기', eq: `f(x)=x^{3}+ax^{2}${tl(b, 'x')}`, ask: `$f'(${t})=${v}$ 일 때, 상수 $a$ 의 값은?`, c: a, sign: 1,
          w: [[2 * a, '이차항을 미분하면 $2a$ 가 돼요.'], [F(v - t ** 3 - b * t, t * t), `$f(${t})$ 로 계산했어요.`], [F(v - t * t - b, 2 * t), '삼차항을 미분하면 $3$ 이 곱해져요.'], [F(v - 3 * t * t + b, 2 * t), '이항할 때 부호를 바꿔요.'], [F(v - 3 * t * t - b, t), '이차항을 미분하면 $2a$ 가 돼요.'], [a + 1, null], [a - 1, null]],
          ex: `$f'(x)=3x^{2}+2ax${sg(b)}$ 에서 $${3 * t * t}${tl(2 * t, 'a')}${sg(b)}=${v}$, $a=${a}$` });
      },
      () => {
        const t = nz(-2, 2), a = nz(-5, 5), b = nz(-6, 6), p = pick([1, 1, 2]), v = p * t ** 3 + a * t * 1 + b, m = 3 * p * t * t + a, ask = pick(['a', 'b']), c = ask === 'a' ? a : b;
        return Q({ kind: 'dp-two', type: '함숫값과 미분계수', eq: `f(x)=${co(p, 'x^{3}')}+ax+b`, ask: `$f(${t})=${v},\\ f'(${t})=${m}$ 일 때, 상수 $${ask}$ 의 값은?`, c, sign: 1,
          w: [[ask === 'a' ? b : a, '$a$ 와 $b$ 를 바꿔 구했어요.'], [ask === 'a' ? m - p * t * t : v - p * t ** 3 + a * t, ask === 'a' ? '삼차항을 미분하면 $3$ 이 곱해져요.' : '이항할 때 부호를 바꿔요.'], [ask === 'a' ? m : v, '삼차항의 값을 빼야 해요.'], [ask === 'a' ? m + 3 * p * t * t : v - a * t, '삼차항의 값을 빼야 해요.'], [c + 1, null], [c - 1, null]],
          ex: `$f'(${t})=${3 * p * t * t}+a=${m}$ 에서 $a=${a}$, 이어서 $b=${b}$` });
      }]
  };

  B.product_rule = {
    basic: [() => {
      const p = pick([1, 1, 2, 3, -1]), r = pick([1, 1, 2, 3, -2]), a = nz(-6, 6), b = nz(-6, 6), t = nz(-3, 3), u = p * t + a, v = r * t + b, c = p * v + u * r;
      return Q({ kind: 'pr-lin', type: '곱의 미분법', eq: `f(x)=(${poly([a, p])})(${poly([b, r])})`, ask: `$f'(${t})$ 의 값은?`, c, sign: 1,
        w: [[p * r, '두 도함수를 곱하면 안 돼요.'], [u * v, `$f(${t})$ 의 값이에요.`], [p * v - u * r, '두 항을 더해요.'], [p * v, '뒤를 미분한 항도 더해요.'], [u * r, '앞을 미분한 항도 더해요.'], [p * u + r * v, '앞을 미분하면 뒤는 그대로 둬요.']],
        ex: `앞을 미분한 $${p}\\times${par(v)}$ 와 뒤를 미분한 $${par(u)}\\times${par(r)}$ 를 더해 $${c}$` });
    }],
    applied: [
      () => {
        const p = pick([1, 2, 3, -1, -2]), a = nz(-5, 5), s = ri(-3, 3), b = nz(-6, 6), t = nz(-3, 3), u = p * t + a, v = t * t + s * t + b, dv = 2 * t + s, c = p * v + u * dv;
        return Q({ kind: 'pr-quad', type: '곱의 미분법', eq: `f(x)=(${poly([a, p])})(${poly([b, s, 1])})`, ask: `$f'(${t})$ 의 값은?`, c, sign: 1,
          w: [[p * dv, '두 도함수를 곱하면 안 돼요.'], [u * v, `$f(${t})$ 의 값이에요.`], [p * v - u * dv, '두 항을 더해요.'], [p * v, '뒤를 미분한 항도 더해요.'], [u * dv, '앞을 미분한 항도 더해요.'], [p * v + u * (t + s), '$x^{2}$ 을 미분하면 $2x$ 예요.']],
          ex: `$${p}\\times${par(v)}+${par(u)}\\times${par(dv)}=${c}$` });
      },
      () => {
        const a = ri(-3, 4), f = nz(-5, 6), df = nz(-5, 6), g = nz(-5, 6), dg = nz(-5, 6), c = df * g + f * dg;
        return Q({ kind: 'pr-tab', type: '곱의 미분법', eq: `f(${a})=${f},\\ f'(${a})=${df},\\ g(${a})=${g},\\ g'(${a})=${dg}`, ask: `$h(x)=f(x)g(x)$ 일 때, $h'(${a})$ 의 값은?`, c, sign: 1,
          w: [[df * dg, '두 도함수를 곱하면 안 돼요.'], [f * g, `$h(${a})$ 의 값이에요.`], [df * g - f * dg, '두 항을 더해요.'], [df * f + g * dg, '하나만 미분하고 나머지는 그대로 둬요.'], [df + dg, '합의 미분이 아니에요.'], [df * g, '뒤를 미분한 항도 더해요.']],
          ex: `$${df}\\times${par(g)}+${par(f)}\\times${par(dg)}=${c}$` });
      }],
    deep: [
      () => {
        const a = nz(-4, 4), b = other(a, -5, 5), t = pick([b, b, a + 1, a - 1, b + 1]); if (!t || t === a) return null; const u = t - a, v = t - b, c = 2 * u * v + u * u;
        return Q({ kind: 'pr-dbl', type: '중근이 있는 곱', eq: `f(x)=${br(a)}^{2}${br(b)}`, ask: `$f'(${t})$ 의 값은?`, c, sign: 1,
          w: [[2 * u, '두 항으로 나눠 미분해요.'], [u * u * v || u, `$f(${t})$ 의 값이에요.`], [2 * u * v, '뒤를 미분한 항도 더해요.'], [u * v + u * u, '제곱을 미분하면 $2$ 가 곱해져요.'], [2 * u * v - u * u, '두 항을 더해요.'], [-u * u, '제곱은 음수가 아니에요.'], [u, null]],
          ex: `$2${br(a)}${br(b)}+${br(a)}^{2}$ 에 $x=${t}$ 를 넣으면 $${c}$` });
      },
      () => {
        const t = nz(-3, 3), f = nz(-5, 6), df = nz(-5, 6), k = pick([2, 2, 3]), q = nz(-4, 4), u = t ** k + q, c = k * t ** (k - 1) * f + u * df; if (Math.abs(u) > 30) return null;
        return Q({ kind: 'pr-xf', type: '곱의 미분법', eq: `f(${t})=${f},\\quad f'(${t})=${df}`, ask: `$g(x)=(x^{${k}}${sg(q)})f(x)$ 일 때, $g'(${t})$ 의 값은?`, c, sign: 1,
          w: [[k * t ** (k - 1) * df, '두 도함수를 곱하면 안 돼요.'], [u * f, `$g(${t})$ 의 값이에요.`], [u * df, '앞을 미분한 항도 더해요.'], [k * t ** (k - 1) * f, '뒤를 미분한 항도 더해요.'], [k * t ** (k - 1) * f - u * df, '두 항을 더해요.'], [u * f + k * t ** (k - 1) * df, '미분한 것끼리 짝이 맞지 않아요.']],
          ex: `$${k * t ** (k - 1)}\\times${par(f)}+${par(u)}\\times${par(df)}=${c}$` });
      }]
  };

  const line = (m, k) => `y=${m === 0 ? k : co(m, 'x') + sg(k)}`;
  B.tangent_equation = {
    basic: [
      () => {
        const a = nz(-4, 4), b = ri(-5, 5), q = ri(-6, 6), p = pick([1, 1, 2, -1]), c = [q, b, p], y = at(c, a), m = at(der(c), a), k = y - m * a, k2 = pick([y, y + m * a]); if (!m || !k || k2 === k || !k2) return null; const m2 = pick([-m, m + p * a, m - p * a].filter(z => z && z !== m)); if (!m2) return null;
        return Q({ kind: 'tl-eq', type: '접선의 방정식', eq: `f(x)=${poly(c)}`, ask: `곡선 위의 점 $(${a},\\,f(${a}))$ 에서의 접선의 방정식은?`, c: line(m, k), keep: 1,
          w: [[line(m, k2), k2 === y ? '접점의 $y$좌표를 그대로 썼어요. $y$절편을 구해요.' : '이항할 때 부호를 바꿔요.'], [line(m2, k), `기울기 $f'(${a})$ 를 다시 구해요.`], [line(m2, k2), '기울기와 $y$절편을 모두 다시 구해요.']],
          ex: `접점 $(${a},\\ ${y})$, 기울기 $${m}$ 이므로 $${line(m, k)}$` });
      },
      () => {
        const a = nz(-4, 5), b = ri(-6, 6), q = nz(-7, 7), c = [q, b, 1], m = at(der(c), a), k = at(c, a) - m * a;
        return Q({ kind: 'tl-int', type: '접선의 y절편', eq: `f(x)=${poly(c)}`, ask: `곡선 위의 점 $(${a},\\,f(${a}))$ 에서의 접선의 $y$절편은?`, c: k, sign: 1,
          w: [[at(c, a), '접점의 $y$좌표예요.'], [m, '접선의 기울기예요.'], [at(c, a) + m * a, '이항할 때 부호를 바꿔요.'], [q, '곡선의 $y$절편이에요.'], [q + a * a, '접선의 식을 다시 정리해요.'], [at(c, a) - m, `기울기에 $${a}$ 를 곱해서 빼요.`]],
          ex: `$y=${m}(${lin(a)})${sg(at(c, a))}$ 에 $x=0$ 을 넣으면 $${k}$`.replace(/=(-?\d+)\(x\)/, '=$1x') });
      }],
    applied: [
      () => {
        const a = nz(-3, 3), b = nz(-6, 6), q = nz(-7, 7), s = ri(-3, 3), c = [q, b, s, 1], m = at(der(c), a), k = at(c, a) - m * a;
        return Q({ kind: 'tl-3', type: '삼차함수의 접선', eq: `f(x)=${poly(c)}`, ask: `곡선 위의 점 $(${a},\\,f(${a}))$ 에서의 접선의 $y$절편은?`, c: k, sign: 1,
          w: [[at(c, a), '접점의 $y$좌표예요.'], [m, '접선의 기울기예요.'], [at(c, a) + m * a, '이항할 때 부호를 바꿔요.'], [q, '곡선의 $y$절편이에요.'], [at(c, a) - m, `기울기에 $${a}$ 를 곱해서 빼요.`], [q + 2 * a ** 3 + s * a * a, '접선의 식을 다시 정리해요.']],
          ex: `접점 $(${a},\\ ${at(c, a)})$, 기울기 $${m}$ 이므로 $y$절편은 $${k}$` });
      },
      () => {
        const x0 = nz(-4, 5), p = pick([1, 1, 2, -1, -2]), b = nz(-7, 7), q = nz(-6, 6), c = [q, b, p], m = 2 * p * x0 + b, ask = pick(['x', 'k']), k = at(c, x0) - m * x0, v = ask === 'x' ? x0 : k;
        return Q({ kind: 'tl-slope', type: '기울기로 접선 찾기', eq: `f(x)=${poly(c)}`, ask: ask === 'x' ? `기울기가 $${m}$ 인 접선의 접점의 $x$좌표는?` : `직선 $${co(m, 'x') === '0x' ? 'y=k' : `y=${co(m, 'x')}+k`}$ 가 곡선에 접할 때, 상수 $k$ 의 값은?`, c: v, sign: 1,
          w: ask === 'x' ? [[F(m, 2 * p), '일차항의 계수를 먼저 옮겨요.'], [F(m - b, p), '이차항을 미분하면 $2$ 가 곱해져요.'], [F(m + b, 2 * p), '이항할 때 부호를 바꿔요.'], [m, '기울기를 그대로 썼어요.'], [x0 + 1, null], [x0 - 1, null]]
            : [[at(c, x0), '접점의 $y$좌표예요.'], [x0, '접점의 $x$좌표예요.'], [q, '곡선의 $y$절편이에요.'], [q + p * x0 * x0, '접선의 식을 다시 정리해요.'], [at(c, x0) + m * x0, '이항할 때 부호를 바꿔요.'], [k + 1, null], [k - 1, null]],
          ex: `$${poly([b, 2 * p])}=${m}$ 에서 접점의 $x$좌표는 $${x0}$${ask === 'k' ? `, 접점 $(${x0},\\ ${at(c, x0)})$ 를 지나므로 $k=${k}$` : ''}` });
      }],
    deep: [
      () => {
        const a = nz(-4, 4), s = ri(-3, 4), b = ri(-6, 6), q = ri(-5, 5), c = [q, b, s, 1], v = -2 * a - s; if (v === a) return null;
        return Q({ kind: 'tl-again', type: '접선이 다시 만나는 점', eq: `f(x)=${poly(c)}`, ask: `곡선 위의 점 $(${a},\\,f(${a}))$ 에서의 접선이 이 곡선과 다시 만나는 점의 $x$좌표는?`, c: v, sign: 1,
          w: [[-2 * a, s ? '이차항이 있으면 근의 합이 $0$ 이 아니에요.' : null], [-2 * a + s, '근의 합의 부호를 다시 보세요.'], [-a, '접점은 중근이라 두 번 세요.'], [-a - s, '접점은 중근이라 두 번 세요.'], [2 * a, '근의 합의 부호를 다시 보세요.'], [v + 1, null], [v - 1, null]],
          ex: `접점은 중근이므로 세 근의 합 $${a}+${par(a)}+x=${-s}$ 에서 $x=${v}$` });
      },
      () => {
        const u = nz(-4, 4), v = other(u, -4, 5), q = ri(-5, 5), sum = u + v; if (sum % 2) return null; const px = sum / 2, py = u * v + q, ask = pick(['sum', 'prod', 'x']), m1 = 2 * u, m2 = 2 * v, c = ask === 'sum' ? m1 + m2 : ask === 'prod' ? m1 * m2 : u * v;
        return Q({ kind: 'tl-out', type: '곡선 밖의 점에서 그은 접선', eq: `y=x^{2}${sg(q)}`, ask: `점 $(${px},\\ ${py})$ 에서 이 곡선에 그은 두 접선의 ${ask === 'sum' ? '기울기의 합' : ask === 'prod' ? '기울기의 곱' : '접점의 $x$좌표의 곱'}은?`, c, sign: 1,
          w: [[m1 + m2, '두 기울기의 합이에요.'], [m1 * m2, '두 기울기의 곱이에요.'], [u + v, '접점의 $x$좌표의 합이에요.'], [u * v, '접점의 $x$좌표의 곱이에요.'], [2 * u * v, '기울기마다 $2$ 가 곱해져요.'], [2 * px, '접점의 식을 다시 세워요.'], [py - q, null]],
          ex: `접점의 $x$좌표를 $t$ 라 하면 $${poly(roots(1, [u, v]), 't')}=0$, $t=${u},\\ ${v}$ 이고 기울기는 $${m1},\\ ${m2}$` });
      }]
  };
  // 접선의 저격수: 같은 곡선으로 접점 → 기울기 → 접선
  const sniper = level => s => {
    let t = s.sniperLock > 0 && s.sniperTarget && s.sniperTarget.level === level ? s.sniperTarget : null;
    while (!t) { const c = level === 'deep' ? [nz(-7, 7), nz(-5, 5), nz(-3, 3), pick([1, 2, -1])] : level === 'applied' ? [nz(-7, 7), nz(-5, 5), 0, 1] : [nz(-6, 6), nz(-5, 5), pick([1, 1, 2, -1])], a = level === 'basic' ? nz(-4, 4) : nz(-3, 3), y = at(c, a), m = at(der(c), a), k = y - m * a; if (m && k && y && y !== m && m !== a && Math.abs(m) < 60) t = { c, a, y, m, k, level } }
    s.sniperTarget = t; const { c, a, y, m, k } = t, d = der(c), step = s.sniperLock || 0, base = { eq: `f(x)=${poly(c)},\\quad x=${a}`, sign: 1 };
    if (step === 0) return Q({ ...base, kind: 'sn-1' + level, type: '조준 1 · 접점', ask: `접점의 $y$좌표 $f(${a})$ 의 값은?`, c: y, x: { sniperStep: '접점', chain: 1 }, w: [[m, '접선의 기울기예요.'], [y - c[0], '상수항도 더해요.'], [at(c, -a), `$x=${a}$ 의 부호를 확인해요.`], [y - 2 * c[0], '상수항의 부호를 다시 보세요.'], [y + a, '계산을 다시 확인해요.']], ex: `$f(${a})=${y}$` });
    if (step === 1) return Q({ ...base, kind: 'sn-2' + level, type: '조준 2 · 기울기', ask: `접선의 기울기 $f'(${a})$ 의 값은?`, c: m, x: { sniperStep: '기울기', chain: 1 }, w: [[y, '접점의 $y$좌표예요.'], [m - c[1], '일차항을 미분하면 계수가 남아요.'], [at(d, -a), `$x=${a}$ 의 부호를 확인해요.`], [m + c[0], '상수항을 미분하면 $0$ 이에요.'], [m + a, '계산을 다시 확인해요.']], ex: `$f'(x)=${poly(d)}$ 이므로 $${m}$` });
    const k2 = pick([y, y + m * a]) === k ? k + 1 : pick([y, y + m * a].filter(z => z !== k && z)), m2 = pick([-m, m + a].filter(z => z && z !== m));
    return Q({ kind: 'sn-3' + level, type: '발사 · 접선', eq: `(${a},\\ ${y}),\\quad f'(${a})=${m}`, ask: '두 값을 합친 접선의 방정식은?', c: line(m, k), keep: 1, x: { sniperStep: '발사', chain: 1 }, w: [[line(m, k2), '접점을 넣어 $y$절편을 다시 구해요.'], [line(m2, k), '기울기를 다시 확인해요.'], [line(m2, k2), '기울기와 $y$절편을 모두 다시 확인해요.']], ex: `$${y}=${m}\\times${par(a)}+k$ 에서 $k=${k}$, $${line(m, k)}$` });
  };
  B.boss_sniper = { basic: [sniper('basic')], applied: [sniper('applied')], deep: [sniper('deep')] };
  // 쌍날 곱셈귀: u′v 다음에 uv′
  const blades = level => s => {
    const right = s.nextBlade === 'right'; let P = right && s.productPair && s.productPair.level === level ? s.productPair : null;
    while (!P) { const u = level === 'basic' ? [nz(-6, 6), pick([1, 1, 2, 3])] : level === 'applied' ? [nz(-5, 5), pick([2, 3, -2, 1])] : [nz(-5, 5), nz(-3, 3), 1], v = level === 'basic' ? [nz(-6, 6), pick([1, 2, 3, -1])] : level === 'applied' ? [nz(-5, 5), ri(-2, 2), 1] : [nz(-5, 5), nz(-3, 3), 0, 1], t = nz(-3, 3), l = at(der(u), t) * at(v, t), r = at(u, t) * at(der(v), t); if (l !== r && l && r) P = { u, v, t, l, r, level } }
    if (!right) s.productPair = P; const { u, v, t, l, r } = P, du = at(der(u), t), dv = at(der(v), t), U = at(u, t), W = at(v, t), hide = level === 'deep' && right, c = right ? r : l;
    return Q({ kind: 'bl-' + (right ? 'r' : 'l') + level, type: right ? '금빛 오른날' : '청록 왼날', eq: hide ? `w=uv,\\quad w'(${t})=${l + r},\\quad u'(${t})v(${t})=${l}` : `u=${poly(u)},\\quad v=${poly(v)}`, ask: `$x=${t}$ 에서 ${right ? '$uv\'$' : '$u\'v$'} 의 값은?`, c, sign: 1, x: { blade: right ? 'right' : 'left', chain: 1 },
      w: [[right ? l : r, right ? '왼날 $u\'v$ 의 값이에요.' : '오른날 $uv\'$ 의 값이에요.'], [l + r, '두 날을 합한 값이에요.'], [du * dv, '둘 다 미분하면 안 돼요.'], [U * W, '미분하지 않고 곱했어요.'], [hide ? 2 * l + r : right ? U + dv : du + W, hide ? '더하지 않고 빼요.' : '더하지 않고 곱해요.']],
      ex: hide ? `$w'=u'v+uv'$ 이므로 $${l + r}-${par(l)}=${r}$` : right ? `$u=${U}$, $v'=${dv}$ 이므로 $${r}$` : `$u'=${du}$, $v=${W}$ 이므로 $${l}$` });
  };
  B.boss_product = { basic: [blades('basic')], applied: [blades('applied')], deep: [blades('deep')] };

  // ══ 도함수·그래프 ══
  const inn = (a, b) => `${a}\\le x\\le ${b}`, out = (a, b) => `$x\\le ${a}$ 또는 $x\\ge ${b}$`;
  const monoQ = (kind, eq, a, b, up, inc, ex) => { const isOut = (up > 0) === (inc > 0), c = isOut ? out(a, b) : inn(a, b); return Q({ kind, type: '증가·감소', eq, ask: `$f(x)$ 가 ${inc ? '증가' : '감소'}하는 구간은?`, c, keep: 1, w: [[isOut ? inn(a, b) : out(a, b), `${inc ? '감소' : '증가'}하는 구간이에요.`], [isOut ? out(-b, -a) : inn(-b, -a), `$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요.`], [isOut ? inn(-b, -a) : out(-b, -a), '근의 부호와 증가·감소를 모두 다시 보세요.']], ex }) };
  B.monotonic_interval = {
    basic: [() => { const [a, b] = twoRoots(6), p = pick([1, -1]) * ri(1, 3), inc = pick([1, 0]); return monoQ('mi-d', `f'(x)=${co(p, '') === '' ? '' : p === -1 ? '-' : p}${br(a)}${br(b)}`, a, b, p, inc, `$f'(x)$ 가 ${inc ? '양수' : '음수'}인 곳은 두 근의 ${(p > 0) === (inc > 0) ? '바깥' : '사이'}예요.`) }],
    applied: [
      () => { const [a, b] = twoRoots(5), p = pick([1, -1, 2, -2]), odd = (a + b) % 2, k = odd ? 6 * p : 3 * p, d = roots(k, [a, b]), f = [ri(-5, 5)].concat(d.map((v, i) => v / (i + 1))), inc = pick([1, 0]); return monoQ('mi-f', `f(x)=${poly(f)}`, a, b, k, inc, `$f'(x)=${k}${br(a)}${br(b)}$ 의 부호를 보면 돼요.`) },
      () => {
        const [a, b] = twoRoots(5), p = pick([1, -1]) * 3, s = p * -(a + b), q = p * a * b, ask = pick(['a', 'b']); if ((a + b) % 2) return null;
        const f2 = s / 2, c = ask === 'a' ? f2 : q;
        return Q({ kind: 'mi-coef', type: '구간에서 계수 찾기', eq: `f(x)=${p === 3 ? '' : '-'}x^{3}+ax^{2}+bx`, ask: `$f(x)$ 가 $${a}\\le x\\le ${b}$ 에서만 ${p > 0 ? '감소' : '증가'}할 때, 상수 $${ask}$ 의 값은?`, c, sign: 1,
          w: [[ask === 'a' ? q : f2, '$a$ 와 $b$ 를 바꿔 구했어요.'], [ask === 'a' ? s : q / 3, ask === 'a' ? '이차항을 미분하면 $2a$ 가 돼요.' : '최고차항의 계수를 곱해요.'], [-c, '근과 계수의 관계에서 부호를 확인해요.'], [ask === 'a' ? f2 + 1 : q + 3, null], [ask === 'a' ? f2 - 1 : q - 3, null]],
          ex: `$f'(x)=${p}${br(a)}${br(b)}$ 를 전개해 비교하면 $a=${f2}$, $b=${q}$` });
      }],
    deep: [
      () => {
        const m = pick([1, -1]), b = ri(1, 27), n = Math.floor(Math.sqrt(3 * b) + 1e-9), c = 2 * n + 1;
        return Q({ kind: 'mi-cnt', type: '항상 증가·감소할 조건', eq: `f(x)=${m > 0 ? '' : '-'}x^{3}+ax^{2}${tl(m * b, 'x')}`, ask: `$f(x)$ 가 모든 실수에서 ${m > 0 ? '증가' : '감소'}하도록 하는 정수 $a$ 의 개수는?`, c, pos: 2, int: 1,
          w: [[2 * n, '$a=0$ 도 세요.'], [2 * n - 1, '등호가 되는 경우도 들어가요.'], [n + 1, '음수인 $a$ 도 세요.'], [n, '음수인 $a$ 와 $0$ 도 세요.'], [2 * Math.floor(Math.sqrt(b) + 1e-9) + 1, "$f'(x)$ 의 최고차항의 계수가 $3$ 이에요."], [2 * n + 3, '판별식을 다시 풀어요.'], [2 * Math.floor(Math.sqrt(12 * b)) + 1, '판별식에서 $a$ 는 $2a$ 로 들어가요.']],
          ex: `판별식 $a^{2}-${3 * b}\\le0$ 을 만족하는 정수는 $${-n}$ 부터 $${n}$ 까지 $${c}$개예요.` });
      },
      () => {
        const a = pick([3, 6, 9]) * pick([1, -1]), m = pick([1, -1]), e = nz(-40, 40), T3 = a * a / 3 * m, v = T3 - e, dir = m > 0 ? '\\ge' : '\\le', op = m > 0 ? '\\le' : '\\ge', w0 = pick([-T3 - e, T3 + e, T3 * 3 - e]); if (w0 === v || !v || !w0) return null;
        return Q({ kind: 'mi-cond', type: '항상 증가·감소할 조건', eq: `f(x)=${m > 0 ? '' : '-'}x^{3}${tl(a, 'x^{2}')}+(k${sg(e)})x`, ask: `$f(x)$ 가 모든 실수에서 ${m > 0 ? '증가' : '감소'}하도록 하는 상수 $k$ 의 값의 범위는?`, c: `k${dir}${v}`, keep: 1,
          w: [[`k${op}${v}`, '판별식의 부등호를 다시 보세요.'], [`k${dir}${w0}`, '판별식의 계산을 다시 확인해요.'], [`k${op}${w0}`, '부등호와 계산을 모두 다시 확인해요.']],
          ex: `$f'(x)=${poly([0, 2 * a, 3 * m])}+k${sg(e)}$ 의 부호가 바뀌지 않아야 하므로 $k${sg(e)}${dir}${T3}$, $k${dir}${v}$` });
      }]
  };

  B.extrema_sign = {
    basic: [
      () => {
        const [a, b] = twoRoots(6), p = pick([1, -1]) * ri(1, 3), mx = pick([1, 0]), c = (p > 0) === (mx > 0) ? a : b, o = c === a ? b : a;
        return Q({ kind: 'ex-x', type: '극대·극소', eq: `f'(x)=${p === 1 ? '' : p === -1 ? '-' : p}${br(a)}${br(b)}`, ask: `$f(x)$ 가 ${mx ? '극대' : '극소'}가 되는 $x$ 의 값은?`, c, keep: 1,
          w: [[o, `$x=${o}$ 에서는 ${mx ? '극소' : '극대'}예요.`], [-c, "$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요."], [-o, '근의 부호와 극대·극소를 모두 다시 보세요.']],
          ex: `$x=${c}$ 의 좌우에서 $f'(x)$ 가 ${mx ? '양수에서 음수로' : '음수에서 양수로'} 바뀌어요.` });
      },
      () => {
        const [a, b] = twoRoots(6), p = pick([1, -1]) * ri(1, 2), sw = pick([1, 0]), d = sw ? a : b, s = sw ? b : a;     // (x−d)²(x−s): 극값은 s 뿐
        return Q({ kind: 'ex-dbl', type: '극값이 아닌 점', eq: `f'(x)=${p === 1 ? '' : p === -1 ? '-' : p}${br(d)}^{2}${br(s)}`, ask: '$f(x)$ 가 극값을 갖는 $x$ 의 값은?', c: s, keep: 1,
          w: [[d, "이 점의 좌우에서는 $f'(x)$ 의 부호가 바뀌지 않아요."], [-s, "$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요."], [-d, '근의 부호와 중근을 모두 확인해요.']],
          ex: `$x=${d}$ 은 중근이라 부호가 바뀌지 않고, $x=${s}$ 에서만 바뀌어요.` });
      }],
    applied: [
      () => {
        const [a, b] = twoRoots(3), p = pick([1, -1]), k = (a + b) % 2 ? 6 * p : 3 * p, d = roots(k, [a, b]), q = nz(-9, 9), f = [q].concat(d.map((v, i) => v / (i + 1))), mx = pick([1, 0]), xa = (k > 0) === (mx > 0) ? a : b, xb = xa === a ? b : a, c = at(f, xa);
        return Q({ kind: 'ex-val', type: '극댓값·극솟값', eq: `f(x)=${poly(f)}`, ask: `${mx ? '극댓값' : '극솟값'}은?`, c,
          w: [[at(f, xb), `${mx ? '극솟값' : '극댓값'}이에요.`], [xa, `${mx ? '극대' : '극소'}가 되는 $x$ 의 값이에요.`], [c - q, '상수항도 더해요.'], [c - 2 * q, '상수항의 부호를 다시 보세요.'], [at(f, -xa), '$x$ 의 부호를 확인해요.'], [xb, '함숫값을 구해야 해요.'], [q, "$f'(x)=0$ 인 $x$ 를 넣어요."]],
          ex: `$f'(x)=${k}${br(a)}${br(b)}$ 이고 $x=${xa}$ 에서 ${mx ? '극대' : '극소'}예요. $f(${xa})=${c}$` });
      }],
    deep: [
      () => {
        const [a, b] = twoRoots(5); if ((a + b) % 2) return null; const s = -3 * (a + b) / 2, q = 3 * a * b, ask = pick(['a', 'b', 's']), c = ask === 'a' ? s : ask === 'b' ? q : s + q; if (!c) return null;
        return Q({ kind: 'ex-coef', type: '극값의 위치로 계수 찾기', eq: 'f(x)=x^{3}+ax^{2}+bx+c', ask: `$f(x)$ 가 $x=${a}$ 와 $x=${b}$ 에서 극값을 가질 때, $${ask === 's' ? 'a+b' : ask}$ 의 값은?`, c, sign: 1,
          w: [[s, '$a$ 의 값이에요.'], [q, '$b$ 의 값이에요.'], [s + q, '$a+b$ 의 값이에요.'], [ask === 'a' ? 2 * s : q / 3, ask === 'a' ? '이차항을 미분하면 $2a$ 가 돼요.' : "$f'(x)$ 의 최고차항의 계수가 $3$ 이에요."], [-s, '근과 계수의 관계에서 부호를 확인해요.'], [a + b, '두 근의 합이에요.'], [c + 3, null]],
          ex: `$f'(x)=3${br(a)}${br(b)}$ 를 전개해 비교하면 $a=${s}$, $b=${q}$` });
      },
      () => {
        const p = nz(-3, 3), v = nz(-9, 9), k = nz(-5, 5), m = pick([1, 1, 2, -1]);
        // f=mx³+ax+b 가 x=p 에서 극값 v
        const a = -3 * m * p * p, b = v - m * p ** 3 - a * p, ask = pick(['a', 'b']), c = ask === 'a' ? a : b; if (!b) return null;
        return Q({ kind: 'ex-two', type: '극값으로 계수 찾기', eq: `f(x)=${co(m, 'x^{3}')}+ax+b`, ask: `$f(x)$ 가 $x=${p}$ 에서 극값 $${v}$ 를 가질 때, 상수 $${ask}$ 의 값은?`, c, sign: 1,
          w: [[ask === 'a' ? b : a, '$a$ 와 $b$ 를 바꿔 구했어요.'], [ask === 'a' ? -m * p * p : v, ask === 'a' ? '삼차항을 미분하면 $3$ 이 곱해져요.' : `$x=${p}$ 를 넣은 나머지 항도 계산해요.`], [-c, '이항할 때 부호를 확인해요.'], [ask === 'a' ? 3 * m * p : v - m * p ** 3 + a * p, '계산을 다시 확인해요.'], [ask === 'a' ? a + v : v - m * p ** 3, '두 조건을 나눠서 써요.'], [c + 2, null], [c - 2, null]],
          ex: `$f'(${p})=0$ 에서 $a=${a}$, $f(${p})=${v}$ 에서 $b=${b}$` });
      }]
  };

  B.cubic_extrema = {
    basic: [() => {
      const p = pick([1, -1]), s = pick([3, 6, 12]), mn = pick([1, -1]), both = pick([1, 0]), q = nz(-9, 9), lead = pick([1, 2, 3]);
      // f = p(lead·x³) + mn·s·m x + q , f' = 3p·lead x² + mn s m : 두 근 ⇔ p·mn·m < 0
      const pos = p * mn < 0, ans = both ? (pos ? 'm>0' : 'm<0') : (pos ? 'm\\le0' : 'm\\ge0');
      return Q({ kind: 'cu-m', type: '극값을 가질 조건', eq: `f(x)=${co(p * lead, 'x^{3}')}${mn > 0 ? '+' : '-'}${s}mx${sg(q)}`, ask: `$f(x)$ 가 ${both ? '극댓값과 극솟값을 모두 갖도록' : '극값을 갖지 않도록'} 하는 상수 $m$ 의 값의 범위는?`, c: ans, keep: 1,
        w: ['m>0', 'm<0', 'm\\ge0', 'm\\le0'].filter(z => z !== ans).map(z => [z, z.includes('e0') === !both ? "$f'(x)=0$ 의 근이 생기는 부호를 다시 보세요." : both ? "$m=0$ 이면 $f'(x)=0$ 이 중근이라 극값이 없어요." : "$m=0$ 일 때도 극값이 없어요."]),
        ex: `$f'(x)=${co(3 * p * lead, 'x^{2}')}${mn > 0 ? '+' : '-'}${s}m$ 이 서로 다른 두 실근을 ${both ? '가져야' : '갖지 않아야'} 해요. 그래서 $${ans}$` });
    }],
    applied: [() => {
      const [a, b] = twoRoots(4), k = ((a + b) % 2 ? 6 : 3) * pick([1, 1, 2, 3, 4]) * pick([1, -1]), d = roots(k, [a, b]), q = nz(-9, 9), f = [q].concat(d.map((v, i) => v / (i + 1))), g = b - a, c = Math.abs(k) * g ** 3 / 6, sum = at(f, a) + at(f, b), ask = pick(['d', 's']); if (c > 300) return null;
      return Q({ kind: 'cu-gap', type: ask === 'd' ? '극값의 차' : '극값의 합', eq: `f(x)=${poly(f)}`, ask: `극댓값과 극솟값의 ${ask === 'd' ? '차' : '합'}${ask === 'd' ? '는' : '은'}?`, c: ask === 'd' ? c : sum, ...(ask === 'd' ? { pos: 2 } : {}),
        w: ask === 'd' ? [[Math.abs(sum), '두 극값을 빼야 해요.'], [Math.max(at(f, a), at(f, b)), '극댓값이에요.'], [F(c, 2), '두 극값을 다시 계산해요.'], [2 * c, '두 극값을 다시 계산해요.'], [g, '$x$좌표의 차예요.'], [Math.abs(k) * g * g / 2, '두 극값을 다시 계산해요.'], [F(c, 3), '두 극값을 다시 계산해요.']]
          : [[c, '두 극값의 차예요.'], [at(f, a), '한 극값만 구했어요.'], [at(f, b), '한 극값만 구했어요.'], [sum - 2 * q, '상수항은 두 번 더해요.'], [sum - q, '상수항은 두 번 더해요.'], [a + b, '$x$좌표의 합이에요.']],
        ex: `$x=${a},\\ ${b}$ 에서 극값 $${at(f, a)},\\ ${at(f, b)}$ 를 가져요. ${ask === 'd' ? '차' : '합'}는 $${ask === 'd' ? c : sum}$`.replace('합는', '합은') });
    }],
    deep: [
      () => {
        const b = ri(1, 40), n = Math.floor(Math.sqrt(3 * b) + 1e-9), N = pick([10, 12, 15, 20]), ex = 3 * b === n * n, c = N - n; if (c < 2 || n < 1) return null;
        return Q({ kind: 'cu-cnt', type: '극값을 가질 조건', eq: `f(x)=x^{3}+ax^{2}+${b === 1 ? '' : b}x`, ask: `$f(x)$ 가 극값을 갖도록 하는 $${N}$ 이하의 자연수 $a$ 의 개수는?`, c, pos: 2, int: 1,
          w: [[c + 1, ex ? '판별식이 $0$ 이면 극값이 없어요.' : '경계의 값을 다시 확인해요.'], [c - 1, '경계의 값을 다시 확인해요.'], [n, '극값을 갖지 않는 개수예요.'], [N - Math.floor(Math.sqrt(b)), "$f'(x)$ 의 최고차항의 계수가 $3$ 이에요."], [N, '조건을 쓰지 않았어요.'], [n + 1, '가장 작은 $a$ 의 값이에요.'], [c + 2, null], [c - 2, null]],
          ex: `판별식 $a^{2}-${3 * b}>0$ 이어야 하므로 $a\\ge${n + 1}$, 모두 $${c}$개예요.` });
      },
      () => {
        const p = nz(-4, 4), a = nz(-6, 6), b = -3 * p * p - 2 * a * p, o = F(-2 * a - 3 * p, 3), ask = pick(['b', 'o']); if (!b || Math.abs(o.v - p) < 1e-9) return null; const c = ask === 'b' ? V(b) : o;
        return Q({ kind: 'cu-other', type: '계수와 다른 극점', eq: `f(x)=x^{3}${tl(a, 'x^{2}')}+bx`, ask: ask === 'b' ? `$f(x)$ 가 $x=${p}$ 에서 극값을 가질 때, 상수 $b$ 의 값은?` : `$f(x)$ 가 $x=${p}$ 에서 극값을 가질 때, 극값을 갖는 다른 $x$ 의 값은?`, c, sign: 1,
          w: ask === 'b' ? [[-p * p - a * p, '미분하지 않고 넣었어요.'], [-3 * p * p - a * p, '이차항을 미분하면 $2$ 가 곱해져요.'], [3 * p * p - 2 * a * p, '이항할 때 부호를 바꿔요.'], [-3 * p * p + 2 * a * p, `$x=${p}$ 의 부호를 확인해요.`], [b + p, null], [b - p, null]]
            : [[-p, '두 극점이 원점에 대칭인 것은 아니에요.'], [F(-a - 3 * p, 3), '이차항을 미분하면 $2$ 가 곱해져요.'], [F(2 * a - 3 * p, 3), '두 근의 합의 부호를 확인해요.'], [F(-2 * a, 3), '한 근을 빼야 해요.'], [F(-2 * a + 3 * p, 3), '한 근을 빼야 해요.'], [F(-2 * a - 3 * p + 1, 3), null]],
          ex: ask === 'b' ? `$f'(${p})=${3 * p * p}${sg(2 * a * p)}+b=0$ 에서 $b=${b}$` : `$f'(x)=3x^{2}${tl(2 * a, 'x')}+b$ 의 두 근의 합이 $${F(-2 * a, 3).t}$ 이므로 다른 근은 $${o.t}$` });
      }]
  };

  B.quartic_shape = {
    basic: [() => {
      const want = ri(0, 3), P = pick([1, -1]), R = shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3).sort((x, y) => x - y), K = p => p === 1 ? '' : p === -1 ? '-' : p, k = ri(1, 4);
      // 꼴: 세 근 / 중근 하나 / 한 근
      const shapes = [];
      shapes.push([`${K(P * k)}${br(R[0])}${br(R[1])}${br(R[2])}`, { e: 3, mx: P > 0 ? 1 : 2, mn: P > 0 ? 2 : 1 }], [`${K(P * k)}${br(R[0])}^{2}${br(R[1])}`, { e: 1, mx: P > 0 ? 0 : 1, mn: P > 0 ? 1 : 0 }], [`${K(P * k)}${br(R[0])}(x^{2}+${ri(1, 5)})`, { e: 1, mx: P > 0 ? 0 : 1, mn: P > 0 ? 1 : 0 }], [`${K(P * k)}${br(R[2])}^{3}`, { e: 1, mx: P > 0 ? 0 : 1, mn: P > 0 ? 1 : 0 }]);
      const all = []; shapes.forEach(([t, n]) => [['e', '극값을 갖는'], ['mx', '극대가 되는'], ['mn', '극소가 되는']].forEach(([key, nm]) => { if (n[key] === want) all.push([t, nm, n]) })); if (!all.length) return null; const [t, nm, n] = pick(all);
      return Q({ kind: 'qs-cnt', type: '사차함수의 극값', eq: `f'(x)=${t}`, ask: `사차함수 $f(x)$ 가 ${nm} $x$ 의 개수는?`, c: cnt(want), keep: 1, w: [0, 1, 2, 3].filter(z => z !== want).map(z => [cnt(z), "$f'(x)$ 의 부호가 바뀌는 곳만 세요."]),
        ex: `$f'(x)$ 의 부호가 바뀌는 곳은 $${n.e}$군데, 그중 극대 $${n.mx}$개, 극소 $${n.mn}$개예요.` });
    }],
    applied: [
      () => {
        const a = ri(1, 3), p = pick([1, -1, 1, 2]), q = nz(-9, 9), f = [q, 0, -2 * p * a * a, 0, p], v = at(f, a), mx = pick([1, 0]), c = (p > 0) === (mx > 0) ? q : v; if (Math.abs(v) > 200) return null;
        return Q({ kind: 'qs-val', type: '사차함수의 극값', eq: `f(x)=${poly(f)}`, ask: `${mx ? '극댓값' : '극솟값'}은?`, c,
          w: [[c === q ? v : q, `${mx ? '극솟값' : '극댓값'}이에요.`], [v - q, '상수항도 더해요.'], [-q, '상수항의 부호를 다시 보세요.'], [q + p * a ** 4, '이차항도 계산해요.'], [a, '함숫값을 구해야 해요.'], [q - 2 * p * a ** 4, '사차항도 계산해요.'], [-v, '부호를 다시 보세요.']],
          ex: `$f'(x)=${co(4 * p, 'x')}(x+${a})(x-${a})$ 이고 $f(0)=${q}$, $f(\\pm${a})=${v}$ 예요.` });
      },
      () => {
        const R = shuffle([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y), P = pick([1, -1]), K = P > 0 ? '4' : '-4', what = pick(['mid', 'side']), i = pick([0, 2]);
        const c = R[1], isMax = P > 0;     // 가운데가 유일한 극대(P>0) 또는 극소(P<0)
        return Q({ kind: 'qs-mid', type: '세 임계점의 배열', eq: `f'(x)=${K}${shuffle(R).map(r => br(r)).join('')}`, ask: `사차함수 $f(x)$ 가 ${isMax ? '극대' : '극소'}가 되는 $x$ 의 값은?`, c, own: 1,
          w: [[R[0], `$x=${R[0]}$ 에서는 ${isMax ? '극소' : '극대'}예요.`], [R[2], `$x=${R[2]}$ 에서는 ${isMax ? '극소' : '극대'}예요.`], [-R[1], "$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요."], [-R[0], "$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요."], [-R[2], "$f'(x)=0$ 인 $x$ 의 부호를 다시 보세요."]],
          ex: `근 $${R.join(',\\ ')}$ 에서 부호가 ${P > 0 ? '$-,\\ +,\\ -,\\ +$' : '$+,\\ -,\\ +,\\ -$'} 로 바뀌어 가운데가 ${isMax ? '극대' : '극소'}예요.` });
      }],
    deep: [() => {
      const p = ri(3, 9), neg0 = pick([1, 0]), n = Math.floor((p * p - 1) / 4), c = n; if (c < 2) return null;
      return Q({ kind: 'qs-cond', type: '극대·극소의 조건', eq: `f'(x)=${pick([1, 2, 3, 4]) * 4}x(x^{2}${neg0 ? '-' : '+'}${p}x+k)`, ask: '사차함수 $f(x)$ 가 극댓값을 갖도록 하는 자연수 $k$ 의 개수는?', c, pos: 2, int: 1,
        w: [[n + 1, p % 2 === 0 ? '판별식이 $0$ 이면 중근이라 부호가 바뀌지 않아요.' : '판별식을 다시 풀어요.'], [n - 1, '경계의 값을 다시 확인해요.'], [p * p - 1, '판별식에서 $4k$ 를 써요.'], [Math.floor(p * p / 2), '판별식에서 $4k$ 를 써요.'], [p, '판별식을 써서 범위를 구해요.'], [n + 2, null], [n - 2, null]],
        ex: `이차식이 $0$ 이 아닌 서로 다른 두 실근을 가져야 해요. $${p * p}-4k>0$ 인 자연수는 $${c}$개예요.` });
    }, () => {
      const [a, b] = twoRoots(4), p = pick([1, -1]); if (!a || !b) return null; const d = roots(12, [0, a, b]).map(z => z * p), f = [0].concat(d.map((v, i) => v / (i + 1))); f[0] = nz(-9, 9); const xs = [0, a, b].sort((x, y) => x - y), ys = xs.map(x => at(f, x)), c = p > 0 ? Math.min(ys[0], ys[2]) : Math.max(ys[0], ys[2]), o = p > 0 ? Math.max(ys[0], ys[2]) : Math.min(ys[0], ys[2]); if (Math.max(...ys.map(Math.abs)) > 900 || c === o) return null;
      return Q({ kind: 'qs-min', type: '사차함수의 최대·최소', eq: `f(x)=${poly(f)}`, ask: `${p > 0 ? '최솟값' : '최댓값'}은?`, c,
        w: [[o, `두 ${p > 0 ? '극솟값' : '극댓값'} 중 더 ${p > 0 ? '작은' : '큰'} 쪽이에요.`], [ys[1], `가운데 임계점에서는 ${p > 0 ? '극대' : '극소'}예요.`], [f[0], '상수항만 봤어요.'], [c - f[0], '상수항도 더해요.'], [c - 2 * f[0], '상수항의 부호를 다시 보세요.'], [xs[0], '함숫값을 구해야 해요.']],
        ex: `$x=${xs.join(',\\ ')}$ 에서 함숫값이 $${ys.join(',\\ ')}$ 이므로 $${c}$` });
    }]
  };

  const cubicOf = (q = 0) => { const a = ri(-4, 3), b = a + ri(1, 4), k = ((a + b) % 2 ? 6 : 3) * pick([1, 1, 2, 3, 4]), d = roots(k, [a, b]), f = [q].concat(d.map((v, i) => v / (i + 1))); return { a, b, k, f, hi: at(f, a), lo: at(f, b) } };
  B.real_roots = {
    basic: [() => {
      const want = ri(0, 4), a = ri(1, 3), quart = want === 0 || want === 4 || (want > 1 && pick([1, 0])); let f, k;
      if (quart) { const p = pick([1, -1]), v = -(a ** 4) * p; f = [0, 0, -2 * a * a * p, 0, p]; k = { 0: v - p * ri(1, 9), 2: pick([v, p * ri(1, 30)]), 3: 0, 4: a === 1 ? null : v + p * ri(1, a ** 4 - 1) }[want]; if (k === undefined || k === null) return null }
      else { const h = 2 * a ** 3; f = [0, -3 * a * a, 0, 1]; k = { 1: pick([1, -1]) * (h + ri(1, 20)), 2: pick([h, -h]), 3: ri(-h + 1, h - 1) }[want] }
      const ys = quart ? `극값이 $0$ 과 $${-(a ** 4) * f[4]}$` : `극값이 $${2 * a ** 3}$ 과 $${-2 * a ** 3}$`;
      return Q({ kind: 'rr-cnt', type: '실근의 개수', eq: `${poly(f)}=${k}`, ask: '서로 다른 실근의 개수는?', c: cnt(want), own: 1, w: [0, 1, 2, 3, 4].filter(z => z !== want).map(z => [cnt(z), `${ys} 이에요. 수평선 $y=${k}$ 의 높이와 비교해요.`]),
        ex: `${ys} 인 그래프와 직선 $y=${k}$ 의 교점을 세면 $${want}$개예요.` });
    }],
    applied: [
      () => {
        const { a, b, f, hi, lo } = cubicOf(nz(-9, 9)), want = pick(['int3', 'sum2']); const n = hi - lo - 1, c = want === 'int3' ? n : hi + lo; if (n < 3 || n > 200 || Math.abs(hi) + Math.abs(lo) > 400) return null;
        return Q({ kind: want === 'int3' ? 'rr-int' : 'rr-sum', type: '근의 개수와 상수', eq: `${poly(f)}=k`, ask: want === 'int3' ? '서로 다른 세 실근을 갖도록 하는 정수 $k$ 의 개수는?' : '서로 다른 실근이 $2$개가 되도록 하는 모든 상수 $k$ 의 값의 합은?', c, ...(want === 'int3' ? { pos: 2, int: 1 } : {}),
          w: want === 'int3' ? [[n + 1, '두 극값의 차가 아니라 사이의 정수를 세요.'], [n + 2, '극값과 같으면 근이 두 개예요.'], [n - 1, '사이의 정수를 다시 세요.'], [Math.abs(hi) + 1 === n ? n + 3 : Math.abs(hi), '한 극값만 봤어요.'], [Math.abs(lo) === n ? n + 4 : Math.abs(lo), '한 극값만 봤어요.'], [Math.abs(hi + lo), '두 극값의 차를 봐야 해요.']]
            : [[hi - lo, '두 극값의 차예요.'], [hi, '접하는 높이는 두 곳이에요.'], [lo, '접하는 높이는 두 곳이에요.'], [2 * hi, '접하는 높이는 서로 달라요.'], [2 * lo, '접하는 높이는 서로 달라요.'], [a + b, '극점의 $x$좌표의 합이에요.'], [-(hi + lo), '부호를 다시 보세요.'], [hi + lo - 2 * f[0], '상수항도 함께 봐요.']],
          ex: `극댓값 $${hi}$, 극솟값 $${lo}$ 이에요. ${want === 'int3' ? `그 사이의 정수는 $${n}$개예요.` : `두 높이에서 접하므로 합은 $${c}$`}` });
      }],
    deep: [
      () => {
        const { a, b, f, hi, lo } = cubicOf(), mode = pick(['pp', 'nn']); if (!a || !b) return null;
        // f(0)=0 이므로 k 의 부호가 y축 왼쪽·오른쪽 근의 개수를 정한다
        if (a > 0 === b > 0) { const pos = a > 0, L = pos ? Math.max(lo, 0) : lo, U = pos ? hi : Math.min(hi, 0), n = U - L - 1; if (n < 2 || n > 120) return null;
          return Q({ kind: 'rr-sign', type: '근의 부호와 상수', eq: `${poly(f)}=k`, ask: `서로 다른 세 ${pos ? '양' : '음'}의 실근을 갖도록 하는 정수 $k$ 의 개수는?`, c: n, pos: 2, int: 1,
            w: [[hi - lo - 1, `근이 모두 ${pos ? '양수' : '음수'}여야 해요. $f(0)=0$ 도 봐요.`], [n + 1, '경계의 값은 빼요.'], [n + 2, '경계의 값은 빼요.'], [n - 1, '사이의 정수를 다시 세요.'], [Math.abs(L) || n + 3, '범위의 한쪽만 봤어요.'], [n + 4, null], [n - 2, null]],
            ex: `그래프가 원점을 지나므로 $${L}<k<${U}$ 이어야 하고 정수는 $${n}$개예요.` }) }
        const n1 = hi - 1, n2 = -lo - 1, pos2 = mode === 'pp', c = pos2 ? n2 : n1; if (c < 2 || c > 120) return null;      // 양의 근 둘: lo<k<0, 음의 근 둘: 0<k<hi
        return Q({ kind: 'rr-sign2', type: '근의 부호와 상수', eq: `${poly(f)}=k`, ask: `${pos2 ? '서로 다른 두 양의 실근과 한 음의 실근' : '서로 다른 두 음의 실근과 한 양의 실근'}을 갖도록 하는 정수 $k$ 의 개수는?`, c, pos: 2, int: 1,
          w: [[pos2 ? n1 : n2, '$y$축의 어느 쪽에 근이 두 개인지 확인해요.'], [hi - lo - 1, '근의 부호 조건도 써요.'], [c + 1, '경계의 값은 빼요.'], [c + 2, '경계의 값은 빼요.'], [c - 1, '사이의 정수를 다시 세요.'], [c + 3, null], [c - 2, null]],
          ex: `$f(0)=0$ 이고 극댓값 $${hi}$, 극솟값 $${lo}$ 이므로 $${pos2 ? `${lo}<k<0` : `0<k<${hi}`}$ 의 정수는 $${c}$개예요.` });
      },
      () => {
        // m x³ − 3mp²x + k + e ≥ 0 (x ≥ 0) → k ≥ 2mp³ − e
        const p = ri(1, 4), m = pick([1, 2, 3, 4]), e = nz(-12, 12), T3 = 2 * m * p ** 3, c = T3 - e; if (c > 150 || !c) return null;
        return Q({ kind: 'rr-ineq', type: '부등식과 최솟값', eq: `${co(m, 'x^{3}')}-${3 * m * p * p}x+k${sg(e)}\\ge0`, ask: '$x\\ge0$ 인 모든 실수 $x$ 에서 성립하도록 하는 상수 $k$ 의 최솟값은?', c,
          w: [[T3 + e, '상수항을 옮길 때 부호를 바꿔요.'], [T3, '상수항도 함께 봐요.'], [-T3 - e, '왼쪽의 최솟값이 $0$ 이상이어야 해요.'], [T3 / 2 - e, '일차항의 값을 다시 계산해요.'], [p, '최소가 되는 $x$ 의 값이에요.'], [-e, '$x=0$ 에서만 확인했어요.'], [T3 * 2 - e, '두 극값의 차를 썼어요.']],
          ex: `$x=${p}$ 에서 최솟값 $k${sg(-c)}$ 를 가지므로 $k\\ge${c}$` });
      }]
  };

  B.mean_value = {
    basic: [
      () => {
        const a = ri(-5, 4), b = a + ri(2, 8), A = pick([1, 2, 3, -1, -2]), m = nz(-7, 7), q = ri(-5, 5), c = F(a + b, 2);
        return Q({ kind: 'mv-2', type: '평균값 정리', eq: `f(x)=${poly([q, m, A])}\\quad[${a},\\,${b}]`, ask: '이 구간에서 평균값 정리를 만족시키는 상수 $c$ 의 값은?', c,
          w: [[a + b, '두 끝의 합을 $2$ 로 나눠요.'], [F(b - a, 2), '두 끝의 합을 $2$ 로 나눠요.'], [A * (a + b) + m, '평균변화율이에요.'], [b - a, '구간의 길이예요.'], [F(-m, 2 * A), "$f'(c)=0$ 인 값이에요."], [F(a + b + 1, 2), null], [F(a + b - 1, 2), null]].filter(z => { const v = V(z[0]).v; return true }),
          ex: `평균변화율 $${A * (a + b) + m}$ 과 $f'(c)=${poly([m, 2 * A], 'c')}$ 이 같으므로 $c=${c.t}$` });
      },
      () => {
        const a = ri(-4, 3), b = a + ri(1, 5), f = [ri(-5, 5), nz(-6, 6), nz(-3, 3), pick([0, 0, 1, -1])], c = F(at(f, b) - at(f, a), b - a);
        return Q({ kind: 'mv-avg', type: '평균변화율', eq: `f(x)=${poly(f)}`, ask: `$x$ 의 값이 $${a}$ 에서 $${b}$ 까지 변할 때의 평균변화율은?`, c,
          w: [[at(f, b) - at(f, a), `$x$ 의 변화량 $${b - a}$ 로 나눠요.`], [F(at(f, b) + at(f, a), b - a), '함숫값의 차를 구해요.'], [neg(c), '빼는 순서를 확인해요.'], [at(der(f), a), `$f'(${a})$ 의 값이에요.`], [at(der(f), b), `$f'(${b})$ 의 값이에요.`], [F(at(f, b) - at(f, a), b + a || 7), '$x$ 의 차로 나눠요.']],
          ex: `$${fr(`${at(f, b)}-${par(at(f, a))}`, `${b}-${par(a)}`)}=${c.t}$` });
      }],
    applied: [
      () => {
        const a = nz(-4, 3), b = a + ri(1, 5) * 2, A = pick([1, 2, -1, -3]), f = roots(A, [a, b]).map((v, i) => i ? v : v + nz(-6, 6)), c = (a + b) / 2;
        return Q({ kind: 'mv-rolle', type: '롤의 정리', eq: `f(x)=${poly(f)}\\quad[${a},\\,${b}]`, ask: '이 구간에서 롤의 정리를 만족시키는 상수 $c$ 의 값은?', c, sign: 1,
          w: [[a + b, '두 끝의 합을 $2$ 로 나눠요.'], [f[0], '상수항이에요.'], [(b - a) / 2, '두 끝의 한가운데를 구해요.'], [F(-f[1], A), "$f'(x)$ 의 최고차항의 계수를 다시 보세요."], [c + 1, null], [c - 1, null]],
          ex: `$f(${a})=f(${b})$ 이고 $f'(c)=${poly(der(f), 'c')}=0$ 에서 $c=${c}$` });
      },
      () => {
        const k = ri(1, 4), m = nz(-9, 9), q = ri(-5, 5), s = pick([1, -1]), a = s > 0 ? -k : -2 * k, b = s > 0 ? 2 * k : k, c = s * k, p = pick([1, 1, 2, -1]);
        // x³ 의 평균변화율 a²+ab+b² = 3k² → 3c²=3k²
        return Q({ kind: 'mv-3', type: '삼차함수의 평균값 정리', eq: `f(x)=${poly([q, m, 0, p])}\\quad[${a},\\,${b}]`, ask: '이 구간에서 평균값 정리를 만족시키는 상수 $c$ 의 값은?', c, sign: 1,
          w: [[-c, '열린구간 안에 있어야 해요.'], [F(a + b, 2), '한가운데가 되는 것은 이차함수일 때예요.'], [3 * k * k, '$c^{2}$ 을 구한 다음 제곱근을 구해요.'], [k * k, '제곱근을 구해야 해요.'], [a + b, '도함수의 식을 세워 풀어요.'], [c + s, null], [2 * c, '구간의 끝이에요.']],
          ex: `평균변화율과 $f'(c)$ 를 비교하면 $c^{2}=${k * k}$, 구간 안의 값은 $${c}$` });
      }],
    deep: [
      () => {
        const a = ri(-3, 4), n = ri(2, 6), b = a + n, M = nz(-4, 6), v = nz(-8, 9), mx = pick([1, 0]), c = v + M * n;
        return Q({ kind: 'mv-bound', type: '평균값 정리와 부등식', eq: `f(${a})=${v},\\quad f'(x)${mx ? '\\le' : '\\ge'}${M}`, ask: `모든 실수에서 미분가능한 함수 $f(x)$ 에 대하여 $f(${b})$ 의 ${mx ? '최댓값' : '최솟값'}은?`, c, sign: 1,
          w: [[M * n, `$f(${a})$ 의 값을 더해요.`], [v + M, `구간의 길이 $${n}$ 을 곱해요.`], [v - M * n, '더하는 부호를 확인해요.'], [v + M * b, `$${b}-${par(a)}=${n}$ 을 곱해요.`], [v + n, '기울기를 곱해요.'], [c + M, null], [c - M, null]],
          ex: `$${fr(`f(${b})-${par(v)}`, n)}${mx ? '\\le' : '\\ge'}${M}$ 이므로 $f(${b})${mx ? '\\le' : '\\ge'}${c}$` });
      },
      () => {
        const c1 = nz(-4, 5), a = ri(-6, 5), b = 2 * c1 - a; if (b <= a) return null; const A = pick([1, 2, -1]), m = nz(-6, 6);
        return Q({ kind: 'mv-end', type: '구간을 거꾸로 찾기', eq: `f(x)=${poly([0, m, A])}`, ask: `닫힌구간 $[${a},\\,k]$ 에서 평균값 정리를 만족시키는 상수가 $${c1}$ 일 때, $k$ 의 값은?`, c: b, sign: 1,
          w: [[2 * c1 + a, '이항할 때 부호를 바꿔요.'], [c1 - a, '한가운데가 되려면 두 배를 해요.'], [c1, '구간의 끝을 구해야 해요.'], [2 * c1, `$${a}$ 를 빼야 해요.`], [b + 1, null], [b - 1, null]],
          ex: `이차함수에서는 $c$ 가 구간의 한가운데라서 $${fr(`${a}+k`, 2)}=${c1}$, $k=${b}$` });
      }]
  };

  B.motion_rate = {
    basic: [() => {
      const s = [0, nz(-9, 9), nz(-6, 6), pick([1, 1, 2, -1])], t = ri(1, 5), v = der(s), a = der(v), what = pick(['v', 'a']), c = at(what === 'v' ? v : a, t);
      return Q({ kind: 'mr-va', type: '속도와 가속도', eq: `x(t)=${poly(s, 't')}`, ask: `점 P의 시각 $t$ 에서의 위치가 $x(t)$ 일 때, $t=${t}$ 에서의 ${what === 'v' ? '속도' : '가속도'}는?`, c, sign: 1,
        w: [[at(what === 'v' ? a : v, t), what === 'v' ? '가속도예요. 한 번만 미분해요.' : '속도예요. 한 번 더 미분해요.'], [at(s, t), '위치예요.'], [c - (what === 'v' ? s[1] : 2 * s[2]), '미분한 뒤 남는 상수를 더해요.'], [what === 'v' ? s[3] * t * t + s[2] * t + s[1] : 3 * s[3] * t + 2 * s[2], '지수를 계수에 곱해요.'], [what === 'v' ? 3 * s[3] * t * t - 2 * s[2] * t + s[1] : 6 * s[3] * t - 2 * s[2], '항의 부호를 다시 보세요.']],
        ex: `$v(t)=${poly(v, 't')}$${what === 'a' ? `, $a(t)=${poly(a, 't')}$` : ''} 이므로 $${c}$` });
    }],
    applied: [
      () => {
        const [a, b] = [ri(1, 4), ri(5, 8)], p = pick([1, -1]), k = (a + b) % 2 ? 6 : 3, v = roots(k * p, [a, b]), s = [0].concat(v.map((z, i) => z / (i + 1))), ask = pick(['n1', 'n2', 'acc']), c = ask === 'n1' ? a : ask === 'n2' ? b : at(der(v), a);
        return Q({ kind: 'mr-turn', type: '운동 방향', eq: `x(t)=${poly(s, 't')}`, ask: ask === 'acc' ? '점 P가 출발한 뒤 처음으로 운동 방향을 바꿀 때의 가속도는?' : `점 P가 출발한 뒤 ${ask === 'n1' ? '처음으로' : '두 번째로'} 운동 방향을 바꾸는 시각 $t$ 는?`, c,
          w: ask === 'acc' ? [[at(der(v), b), '두 번째로 방향을 바꿀 때의 값이에요.'], [0, '속도가 $0$ 이라고 가속도가 $0$ 은 아니에요.'], [a, '시각이에요.'], [at(s, a), '위치예요.'], [k * p * (a + b), '도함수를 다시 구해요.']]
            : [[ask === 'n1' ? b : a, ask === 'n1' ? '두 번째 시각이에요.' : '첫 번째 시각이에요.'], [F(a + b, 2), '속도가 가장 크거나 작은 시각이에요.'], [a + b, '속도가 $0$ 인 시각을 구해요.'], [a * b, '속도가 $0$ 인 시각을 구해요.'], [b - a, '속도가 $0$ 인 시각을 구해요.'], [c + 1, null], [c - 1, null]], ...(ask === 'acc' ? {} : { pos: 2 }),
          ex: `$v(t)=${k * p}${br(a, 't')}${br(b, 't')}$ 이므로 $t=${a},\\ ${b}$ 에서 방향이 바뀌어요.${ask === 'acc' ? ` 그때 가속도는 $${c}$` : ''}` });
      },
      () => {
        const g = 5, u = ri(2, 8) * 10, h0 = pick([0, 0, 5, 10, 15, 20, 25, 35]), t = u / 10, H = h0 + u * t - g * t * t, ask = pick(['H', 't', 'v']), t1 = ri(1, 9), c = ask === 'H' ? H : ask === 't' ? t : u - 10 * t1; if (ask === 'v' && t1 === t) return null;
        return Q({ kind: 'mr-up', type: '던져 올린 물체', eq: `h(t)=${poly([h0, u, -5], 't')}`, ask: ask === 'H' ? '똑바로 위로 던진 물체의 $t$초 후 높이가 $h(t)$ m일 때, 가장 높이 올라갔을 때의 높이(m)는?' : ask === 't' ? '똑바로 위로 던진 물체의 $t$초 후 높이가 $h(t)$ m일 때, 가장 높이 올라가는 시각(초)은?' : `똑바로 위로 던진 물체의 $t$초 후 높이가 $h(t)$ m일 때, $${t1}$초 후의 속도(m/s)는?`, c,
          w: ask === 'H' ? [[H - h0 || H + u, h0 ? '처음 높이도 더해요.' : '식에 시각을 다시 넣어요.'], [t, '시각이에요.'], [u, '처음 속도예요.'], [h0 + u * t, '아래로 당겨지는 부분을 빼요.'], [2 * (H - h0) + h0, '식에 시각을 다시 넣어요.'], [H + 5, null], [H - 5, null]]
            : ask === 't' ? [[2 * t, '속도가 $0$ 이 되는 시각을 구해요.'], [t + 1, null], [t - 1, null], [u, '처음 속도예요.'], [F(t, 2), '이차항을 미분하면 $10t$ 예요.'], [t + 2, null]] : [[u - 5 * t1, '이차항을 미분하면 $10t$ 예요.'], [h0 + u * t1 - 5 * t1 * t1, '높이예요.'], [-c, '속도의 부호를 확인해요.'], [u + 10 * t1, '속도는 점점 줄어요.'], [-10, '가속도예요.'], [c + 10, null], [c - 10, null]],
          ex: ask === 'v' ? `$h'(t)=${poly([u, -10], 't')}$ 이므로 $${c}$` : `$h'(t)=${poly([u, -10], 't')}=0$ 에서 $t=${t}$${ask === 'H' ? `, $h(${t})=${H}$` : ''}` });
      }],
    deep: [
      () => {
        const p = ri(1, 3), q = ri(1, 3), t = ri(1, 7), b = nz(-8, 9), d = b + 2 * (p - (p === q ? p + 1 : q)) * t, Q2 = p === q ? p + 1 : q, x1 = [0, b, p], x2 = [0, d, Q2], ask = pick(['t', 'd']), dist = Math.abs(at(x1, t) - at(x2, t)), c = ask === 't' ? t : dist; if (!d) return null;
        return Q({ kind: 'mr-two', type: '두 점의 운동', eq: `x_{1}(t)=${poly(x1, 't')},\\quad x_{2}(t)=${poly(x2, 't')}`, ask: ask === 't' ? '두 점 P, Q의 속도가 같아지는 시각 $t$ 는?' : '두 점 P, Q의 속도가 같아지는 순간, 두 점 사이의 거리는?', c, pos: 2,
          w: ask === 't' ? [[2 * t, '두 점이 다시 만나는 시각이에요.'], [F(t, 2), '이차항을 미분하면 $2$ 가 곱해져요.'], [dist, '두 점 사이의 거리예요.'], [t + 1, null], [t - 1, null], [t + 2, null]] : [[t, '시각이에요.'], [Math.abs(at(der(x1), t)), '그때의 속도예요.'], [2 * dist, '두 위치를 다시 구해요.'], [Math.abs(d - b), '처음 속도의 차예요.'], [dist + t, null], [Math.abs(at(x1, t)), '점 P의 위치예요.'], [Math.abs(at(x2, t)), '점 Q의 위치예요.']],
          ex: `$${poly(der(x1), 't')}=${poly(der(x2), 't')}$ 에서 $t=${t}$${ask === 'd' ? `, 그때 두 위치는 $${at(x1, t)},\\ ${at(x2, t)}$` : ''}` });
      },
      () => {
        const a = ri(1, 5), s3 = pick([1, 1, 2]), k = 3 * s3 * a * a, x = [0, 0, 0, s3], m = ri(1, 9);
        // x(t)=t³−kt²+… 가속도가 0 인 순간의 속도
        const p = ri(1, 5), b = nz(-9, 12), s = [0, b, -3 * p * s3, s3], v = der(s), c = at(v, p);
        return Q({ kind: 'mr-a0', type: '가속도가 0인 순간', eq: `x(t)=${poly(s, 't')}`, ask: '점 P의 가속도가 $0$ 인 순간의 속도는?', c, sign: 1,
          w: [[p, '시각이에요.'], [at(s, p), '그때의 위치예요.'], [b, '처음 속도예요.'], [b - 6 * p * p * s3, '속도의 식에 시각을 다시 넣어요.'], [b + 3 * p * p * s3, '부호를 다시 보세요.'], [at(v, 2 * p) === c ? c + 3 : at(v, 2 * p), '가속도가 $0$ 인 시각을 다시 구해요.'], [0, '가속도가 $0$ 이라고 속도가 $0$ 은 아니에요.']],
          ex: `$a(t)=${poly(der(v), 't')}=0$ 에서 $t=${p}$, $v(${p})=${c}$` });
      }]
  };

  B.horizontal_tangent = {
    basic: [
      () => {
        const [a, b] = twoRoots(5), k = (a + b) % 2 ? 6 : 3, d = roots(k, [a, b]), f = [nz(-9, 9)].concat(d.map((v, i) => v / (i + 1))), ask = pick(['s', 'p']), c = ask === 's' ? a + b : a * b;
        return Q({ kind: 'ht-x', type: '수평접선', eq: `f(x)=${poly(f)}`, ask: `접선이 $x$축에 평행한 두 접점의 $x$좌표의 ${ask === 's' ? '합' : '곱'}은?`, c, sign: 1,
          w: [[ask === 's' ? a * b : a + b, ask === 's' ? '두 근의 곱이에요.' : '두 근의 합이에요.'], [ask === 's' ? -f[2] : f[1], '도함수의 최고차항의 계수로 나눠요.'], [F(ask === 's' ? -f[2] : f[1], k / 3), '이차항을 미분한 계수를 써요.'], [b - a, '두 근의 차예요.'], [c + 1, null], [c - 1, null]],
          ex: `$f'(x)=${k}${br(a)}${br(b)}=0$ 에서 $x=${a},\\ ${b}$` });
      },
      () => {
        const a = nz(-5, 5), p = pick([1, -1, 2, -2, 3]), q = nz(-9, 9), f = [q, -2 * p * a, p], c = at(f, a);
        return Q({ kind: 'ht-y', type: '수평접선', eq: `f(x)=${poly(f)}`, ask: '이 곡선에 접하고 $x$축에 평행한 직선이 $y=k$ 일 때, 상수 $k$ 의 값은?', c, sign: 1,
          w: [[a, '접점의 $x$좌표예요.'], [q, '$y$절편이에요.'], [q + p * a * a, '꼭짓점의 값을 다시 계산해요.'], [q - 2 * p * a * a, '이차항도 계산해요.'], [at(f, -a), `$x=${a}$ 의 부호를 확인해요.`], [c + 1, null], [c - 1, null]],
          ex: `$f'(x)=${poly(der(f))}=0$ 에서 $x=${a}$, $f(${a})=${c}$` });
      }],
    applied: [() => {
      const want = ri(0, 3), a = ri(1, 4), q = ri(-9, 9), s = pick([1, -1]); let f, ask, why;
      const opts = [];
      // 수평접선(직선)의 개수와 접점의 개수
      if (want === 0) opts.push([[q, ri(1, 9), ri(-1, 1), 1], '수평접선의 개수']);
      if (want === 1) opts.push([[q, 3 * a * a, 3 * a * s, 1], '수평접선의 개수'], [[q, 0, a, 0, 1], '수평접선의 개수']);
      if (want === 2) opts.push([[q, -3 * a * a, 0, 1], '수평접선의 개수'], [[q, 0, -2 * a * a, 0, 1], '수평접선의 개수']);
      if (want === 3) opts.push([[q, 0, -2 * a * a * s, 0, s], '접선의 기울기가 $0$ 인 접점의 개수']);
      [f, ask] = pick(opts); f = f.map((v, i) => i && f.length === 4 && s < 0 && want !== 1 && want !== 0 ? -v : v);
      const even = f.length === 5;
      return Q({ kind: 'ht-cnt', type: '수평접선의 개수', eq: `f(x)=${poly(f)}`, ask: `${ask}는?`, c: cnt(want), keep: 1, w: [0, 1, 2, 3].filter(z => z !== want).map(z => [cnt(z), even && want === 2 ? '접점은 세 개지만 높이가 같은 두 점은 한 직선에 접해요.' : even && want === 3 ? '직선이 아니라 접점을 세요.' : "$f'(x)=0$ 의 서로 다른 실근을 세요."]),
        ex: `$f'(x)=${poly(der(f))}=0$ 의 실근을 보면 ${want === 2 && even ? '접점은 $3$개, 그중 두 점의 높이가 같아 직선은 $2$개예요.' : `$${want}$개예요.`}` });
    }],
    deep: [
      () => {
        const a = ri(2, 12), n = Math.floor((a * a - 1) / 3), non = pick([1, 0]), N = pick([20, 30, 40, 50]), t = Math.floor(a * a / 3), c = non ? N - t : n; if (c < 2 || c > 48) return null;
        // f=x³+ax²+kx: D/4=a²−3k
        const sgn = pick([1, -1]);
        return Q({ kind: 'ht-cond', type: '수평접선의 조건', eq: `f(x)=x^{3}${tl(sgn * a, 'x^{2}')}+kx`, ask: non ? `수평접선이 하나도 없도록 하는 $${N}$ 이하의 자연수 $k$ 의 개수는?` : '수평접선이 두 개가 되도록 하는 자연수 $k$ 의 개수는?', c, pos: 2, int: 1,
          w: [[c + 1, '판별식이 $0$ 일 때를 다시 확인해요.'], [c - 1, '판별식이 $0$ 일 때를 다시 확인해요.'], [non ? t : N > n ? t + 2 : n + 2, '조건에 맞는 쪽을 다시 보세요.'], [non ? N - Math.floor(a * a / 12) : Math.floor((a * a - 1) / 12) || n + 3, '이차항을 미분하면 $2$ 가 곱해져요.'], [non ? Math.max(N - a * a, 1) : a * a - 1, "$f'(x)$ 의 최고차항의 계수가 $3$ 이에요."], [c + 2, null], [c - 2, null]],
          ex: `$f'(x)=3x^{2}${tl(2 * sgn * a, 'x')}+k$ 의 판별식 $${a * a}-3k${non ? '<' : '>'}0$ 을 만족하는 $k$ 는 $${c}$개예요.` });
      },
      () => {
        const [a, b] = twoRoots(3), k = ((a + b) % 2 ? 6 : 3) * pick([1, 1, 2, 3, 4]), d = roots(k, [a, b]), q = nz(-9, 9), f = [q].concat(d.map((v, i) => v / (i + 1))), y1 = at(f, a), y2 = at(f, b), ask = pick(['d', 's']), c = ask === 'd' ? y1 - y2 : y1 + y2; if (c === 0 || Math.abs(c) > 300) return null;
        return Q({ kind: 'ht-gap', type: '두 수평접선', eq: `f(x)=${poly(f)}`, ask: ask === 'd' ? '이 곡선의 두 수평접선 사이의 거리는?' : '이 곡선의 두 수평접선이 $y=\\alpha,\\ y=\\beta$ 일 때, $\\alpha+\\beta$ 의 값은?', c, ...(ask === 'd' ? { pos: 2 } : {}),
          w: ask === 'd' ? [[b - a, '접점의 $x$좌표의 차예요.'], [Math.abs(y1 + y2), '두 높이의 차를 구해요.'], [Math.abs(y1), '한 접선의 높이만 구했어요.'], [Math.abs(y2), '한 접선의 높이만 구했어요.'], [2 * c, '두 높이를 다시 계산해요.'], [F(c, 2), '두 높이를 다시 계산해요.']] : [[a + b, '접점의 $x$좌표의 합이에요.'], [y1 - y2, '두 높이의 차예요.'], [c - 2 * q, '상수항은 두 번 더해요.'], [c - q, '상수항은 두 번 더해요.'], [y1, '한 접선의 높이만 구했어요.'], [y2, '한 접선의 높이만 구했어요.']],
          ex: `$x=${a},\\ ${b}$ 에서 높이가 $${y1},\\ ${y2}$ 이므로 $${c}$` });
      }]
  };

  // ══ 적분 ══
  B.antiderivative = {
    basic: [
      () => {
        const n = ri(1, 4), k = nz(-5, 6), A = k * (n + 1), m = nz(-7, 7), t = pick([1, 1, 2]), G = (x, y) => `${co(x, `x^{${n + 1}}`)}${tl(y, 'x')}+C`, k2 = pick([A, k + 1, k - 1, 2 * k].filter(z => z && z !== k)), m2 = -m;
        return Q({ kind: 'ad-1', type: '부정적분', eq: `\\int(${poly([m].concat(Array(n - 1).fill(0), [A]))})\\,dx`, ask: '부정적분은?', c: G(k, m), keep: 1,
          w: [[G(k2, m), `$${A}$ 를 새 지수 $${n + 1}$ 로 나눠요.`], [G(k, m2), '상수를 적분한 항의 부호를 다시 보세요.'], [G(k2, m2), '두 항을 모두 다시 확인해요.']],
          ex: `지수를 $${n + 1}$ 로 올리고 $${n + 1}$ 로 나누면 $${G(k, m)}$` });
      },
      () => {
        const a = 3 * nz(-3, 3), b = 2 * nz(-5, 5), c0 = nz(-7, 7), c = a / 3 + b / 2 + c0;
        return Q({ kind: 'ad-sum', type: '부정적분의 계수', eq: `\\int(${poly([c0, b, a])})\\,dx=px^{3}+qx^{2}+rx+C`, ask: '$p+q+r$ 의 값은?', c, sign: 1,
          w: [[a + b + c0, '새 지수로 나눠야 해요.'], [2 * a + b, '적분이 아니라 미분했어요.'], [a / 3 + b / 2, '상수항도 적분하면 일차항이 돼요.'], [D(a / 2 + b + c0), '올린 다음의 지수로 나눠요.'], [a / 3 - b / 2 + c0, '일차항의 부호를 다시 보세요.'], [a / 3 + b + c0, '일차항도 $2$ 로 나눠요.']],
          ex: `$${poly([0, c0, b / 2, a / 3])}+C$ 이므로 $${c}$` });
      }],
    applied: [
      () => {
        const a = nz(-3, 3), b = nz(-5, 5), p = nz(-3, 3), G = (x, y, z) => `${poly([0, z, y, x])}+C`;
        // ∫(ax+b)(cx+d)
        const u = [nz(-5, 5), pick([1, 3])], v = [nz(-5, 5), pick([1, 2, 3])], f = [u[0] * v[0], u[0] * v[1] + u[1] * v[0], u[1] * v[1]]; if (f[2] % 3 || f[1] % 2 || !f[1]) return null; const t = pick([1, -1, 2]), F1 = [0, f[0], f[1] / 2, f[2] / 3], c = at(F1, t);
        return Q({ kind: 'ad-prod', type: '전개한 뒤 적분', eq: `F'(x)=(${poly(u)})(${poly(v)}),\\quad F(0)=0`, ask: `$F(${t})$ 의 값은?`, c, sign: 1,
          w: [[at(f, t), '적분하지 않고 넣었어요.'], [at([0, u[0], u[1] / 2], t) * at([0, v[0], v[1] / 2], t), '두 식을 따로 적분해 곱하면 안 돼요.'], [f[2] * t ** 3 + f[1] * t * t + f[0] * t, '새 지수로 나눠야 해요.'], [c - f[0] * t, '상수항도 적분하면 일차항이 돼요.'], [F1[3] * t ** 3 - F1[2] * t * t + F1[1] * t, '일차항의 부호를 다시 보세요.'], [at(der(f), t), '적분이 아니라 미분했어요.']],
          ex: `전개하면 $${poly(f)}$, 적분하면 $${poly(F1)}$ 이므로 $${c}$` });
      },
      () => {
        const c = [nz(-6, 6), nz(-5, 5), nz(-4, 4), pick([1, 2, -1])], t = nz(-3, 3), f = der(c), v = at(f, t);
        return Q({ kind: 'ad-back', type: '적분과 미분의 관계', eq: `\\int f(x)\\,dx=${poly([0].concat(c.slice(1)))}+C`, ask: `$f(${t})$ 의 값은?`, c: v, sign: 1,
          w: [[at([0].concat(c.slice(1)), t), '오른쪽을 미분한 것이 $f(x)$ 예요.'], [at(der(f), t), '두 번 미분했어요.'], [v - c[1], '일차항을 미분하면 계수가 남아요.'], [c[3] * t * t + c[2] * t + c[1], '지수를 계수에 곱해요.'], [at(f, -t), `$x=${t}$ 의 부호를 확인해요.`]],
          ex: `양변을 미분하면 $f(x)=${poly(f)}$ 이므로 $${v}$` });
      }],
    deep: [
      () => {
        const a = nz(-4, 4), b = nz(-5, 5), p = pick([1, 2, -1]), t = nz(-3, 3), g = [b, a, p];
        // ∫ x f(x) dx = 다항식 + C → f(t)
        const P = [0, 0, nz(-5, 5), nz(-4, 4), pick([1, -1, 2])], xf = der(P), f = xf.slice(1), v = at(f, t);
        return Q({ kind: 'ad-xf', type: '적분과 미분의 관계', eq: `\\int x f(x)\\,dx=${poly(P)}+C`, ask: `다항함수 $f(x)$ 에 대하여 $f(${t})$ 의 값은?`, c: v, sign: 1,
          w: [[at(xf, t), '$x$ 로 나눠야 해요.'], [at(P, t), '양변을 미분해요.'], [at(der(xf), t), '한 번만 미분하고 $x$ 로 나눠요.'], [P[4] * t * t + P[3] * t + P[2], '지수를 계수에 곱해요.'], [at(f, -t), `$x=${t}$ 의 부호를 확인해요.`]],
          ex: `양변을 미분하면 $xf(x)=${poly(xf)}$, 그래서 $f(x)=${poly(f)}$ 이고 $${v}$` });
      },
      () => {
        const f = [nz(-7, 7), nz(-6, 6), nz(-4, 4)], v0 = nz(-9, 9), t = nz(-3, 3), c = at(f, t) - f[0] + v0;
        return Q({ kind: 'ad-ddx', type: '미분한 뒤 적분', eq: `F(x)=\\int\\left\\{\\dfrac{d}{dx}(${poly(f)})\\right\\}dx,\\quad F(0)=${v0}`, ask: `$F(${t})$ 의 값은?`, c, sign: 1,
          w: [[at(f, t), '적분상수가 달라질 수 있어요.'], [c - v0, '적분상수를 더해요.'], [at(der(f), t), '미분까지만 했어요.'], [at(f, t) + v0, '상수항은 $F(0)$ 의 값으로 바뀌어요.'], [c - 2 * v0, '적분상수의 부호를 다시 보세요.'], [at(f, -t) - f[0] + v0, `$x=${t}$ 의 부호를 확인해요.`]],
          ex: `$F(x)=${poly([0].concat(f.slice(1)))}+C$ 이고 $C=${v0}$ 이므로 $${c}$` });
      }]
  };

  B.initial_antiderivative = {
    basic: [() => {
      const A = 2 * nz(-5, 5), m = nz(-6, 6), s = pick([0, 0, 1, -1]), t = pick([1, 2, 3, -1, -2]), v = nz(-9, 9); if (s === t) return null; const G = x => A / 2 * x * x + m * x, C0 = v - G(s), c = G(t) + C0;
      return Q({ kind: 'ia-1', type: '적분상수 정하기', eq: `F'(x)=${poly([m, A])},\\quad F(${s})=${v}`, ask: `$F(${t})$ 의 값은?`, c, sign: 1,
        w: [[G(t), '적분상수를 더해요.'], [A * t * t + m * t + C0, '새 지수로 나눠야 해요.'], [G(t) - C0, '적분상수의 부호를 다시 보세요.'], [A * t + m, "$F'(x)$ 에 넣었어요."], [G(t) + v, s ? '주어진 값이 그대로 적분상수는 아니에요.' : null], [A / 2 * t * t + C0, '상수항도 적분하면 일차항이 돼요.']],
        ex: `$F(x)=${poly([0, m, A / 2])}+C$, $C=${C0}$ 이므로 $${c}$` });
    }],
    applied: [() => {
      const d = [nz(-6, 6), 2 * nz(-4, 4), 3 * pick([1, 2, -1])], s = pick([0, 1, -1]), t = other(s, -3, 3), v = nz(-9, 9), G = [0, d[0], d[1] / 2, d[2] / 3], C0 = v - at(G, s), c = at(G, t) + C0;
      return Q({ kind: 'ia-2', type: '적분상수 정하기', eq: `f'(x)=${poly(d)},\\quad f(${s})=${v}`, ask: `$f(${t})$ 의 값은?`, c, sign: 1,
        w: [[at(G, t), '적분상수를 더해요.'], [at(G, t) - C0, '적분상수의 부호를 다시 보세요.'], [at(d, t), "$f'(x)$ 에 넣었어요."], [d[2] * t ** 3 + d[1] * t * t + d[0] * t + v, '새 지수로 나눠야 해요.'], [at(G, t) + v, s ? '주어진 값이 그대로 적분상수는 아니에요.' : null], [at(G, -t) + C0, `$x=${t}$ 의 부호를 확인해요.`]],
        ex: `$f(x)=${poly(G)}+C$, $C=${C0}$ 이므로 $${c}$` });
    }],
    deep: [
      () => {
        const p = nz(-2, 2), q = pick([-1, 1]) * 1, v = nz(-9, 9), k = 3 * pick([1, -1]) * (pick([1, 2])), a = p, b = p + pick([2, -2, 4]), f0 = roots(k, [a, b]); if (f0[1] % 2) return null; const G = [0, f0[0], f0[1] / 2, f0[2] / 3], mx = pick([1, 0]), lo = Math.min(a, b), hi = Math.max(a, b), xM = k > 0 ? lo : hi, xm = k > 0 ? hi : lo, C0 = v - at(G, mx ? xM : xm), c = at(G, mx ? xm : xM) + C0;
        return Q({ kind: 'ia-ext', type: '극값으로 적분상수 정하기', eq: `f'(x)=${poly(f0)}`, ask: `$f(x)$ 의 ${mx ? '극댓값' : '극솟값'}이 $${v}$ 일 때, ${mx ? '극솟값' : '극댓값'}은?`, c,
          w: [[-c, '부호를 다시 보세요.'], [at(G, mx ? xm : xM), '적분상수를 더해요.'], [mx ? v + (v - c) : v - (c - v), `${mx ? '극솟값' : '극댓값'}이 더 ${mx ? '작아요' : '커요'}.`], [mx ? xm : xM, '함숫값을 구해야 해요.'], [c - v, `주어진 극값에 더해요.`], [c + 2, null], [c - 2, null]],
          ex: `$x=${mx ? xM : xm}$ 에서 $${v}$ 이므로 $C=${C0}$, $f(${mx ? xm : xM})=${c}$` });
      },
      () => {
        const m = nz(-4, 4), a = nz(-3, 3), v = nz(-9, 9), t = other(a, -3, 4), d = [m, 2 * nz(-3, 3)], G = [0, d[0], d[1] / 2], C0 = v - at(G, a), c = at(G, t) + C0;
        return Q({ kind: 'ia-slope', type: '접선의 기울기로 함수 찾기', eq: `(\\text{점 }(x,\\,f(x))\\text{ 에서의 접선의 기울기})=${poly(d)}`, ask: `곡선 $y=f(x)$ 가 점 $(${a},\\ ${v})$ 를 지날 때, $f(${t})$ 의 값은?`, c, sign: 1,
          w: [[at(G, t), '적분상수를 더해요.'], [at(d, t), '접선의 기울기예요.'], [at(G, t) + v, '주어진 값이 그대로 적분상수는 아니에요.'], [at(G, t) - C0, '적분상수의 부호를 다시 보세요.'], [d[1] * t * t + d[0] * t + C0, '새 지수로 나눠야 해요.'], [v + at(d, a) * (t - a), '접선의 식에 넣었어요.']],
          ex: `$f(x)=${poly(G)}+C$ 이고 $C=${C0}$ 이므로 $${c}$` });
      }]
  };

  const INT = (a, b, f) => `\\int_{${a}}^{${b}}${f}\\,dx`;
  const intW = (f, a, b) => { const G = x => integ(f, 0, x), g = (x, y, s) => F(x.n * y.d + s * y.n * x.d, x.d * y.d); return [[G(b), '아래끝을 넣은 값을 빼야 해요.'], [g(G(b), G(a), 1), '아래끝의 값은 더하지 않고 빼요.'], [integ(f, b, a), '위끝에서 아래끝을 빼요.'], [at(f, b) - at(f, a), '적분하지 않고 넣었어요.'], [f.reduce((s, k, i) => s + k * (b ** (i + 1) - a ** (i + 1)), 0), '새 지수로 나눠야 해요.'], [(b - a) * at(f, b), '끝의 값에 길이를 곱했어요.']] };
  B.definite_integral = {
    basic: [() => {
      const f = [nz(-7, 7), 2 * nz(-4, 4)], a = ri(-3, 3), b = a + ri(1, 5), c = integ(f, a, b);
      return Q({ kind: 'di-1', type: '정적분', eq: INT(a, b, `(${poly(f)})`), ask: '값은?', c, w: intW(f, a, b), ex: `$\\left[${poly([0, f[0], f[1] / 2])}\\right]_{${a}}^{${b}}=${c.t}$` });
    }],
    applied: [
      () => {
        const f = [nz(-6, 6), 2 * nz(-3, 3), 3 * pick([1, 2, -1])], a = ri(-2, 2), b = a + ri(1, 4), c = integ(f, a, b);
        return Q({ kind: 'di-2', type: '정적분', eq: INT(a, b, `(${poly(f)})`), ask: '값은?', c, w: intW(f, a, b), ex: `$\\left[${poly([0, f[0], f[1] / 2, f[2] / 3])}\\right]_{${a}}^{${b}}=${c.t}$` });
      },
      () => {
        const a = ri(-3, 1), b = a + ri(1, 4), d = b + ri(1, 4), x = nz(-9, 9), y = nz(-9, 9), mode = pick([1, 2, 3]);
        const [eq, ask, c] = mode === 1 ? [`${INT(a, b, 'f(x)')}=${x},\\quad ${INT(b, d, 'f(x)')}=${y}`, INT(a, d, 'f(x)'), x + y] : mode === 2 ? [`${INT(a, d, 'f(x)')}=${x},\\quad ${INT(b, d, 'f(x)')}=${y}`, INT(a, b, 'f(x)'), x - y] : [`${INT(a, d, 'f(x)')}=${x},\\quad ${INT(a, b, 'f(x)')}=${y}`, INT(d, b, 'f(x)'), y - x];
        return Q({ kind: 'di-split', type: '구간의 나눔', eq, ask: `$\\displaystyle ${ask}$ 의 값은?`, c, sign: 1, w: [[x + y, '구간이 이어지는 방향을 그려 봐요.'], [x - y, '구간이 이어지는 방향을 그려 봐요.'], [y - x, '위끝과 아래끝이 바뀌면 부호가 바뀌어요.'], [-(x + y), '부호를 다시 보세요.'], [x * y, '곱하지 않아요.']], ex: `구간을 이어 보면 $${c}$` });
      }],
    deep: [
      () => {
        const a = -ri(0, 3), b = ri(1, 4), k = ri(a + 1, b - 1) || 0, m = pick([1, 2, 3, 4]); if (k <= a || k >= b) return null;      // ∫|m(x−k)|
        const c = F(m * ((k - a) ** 2 + (b - k) ** 2), 2);
        return Q({ kind: 'di-abs', type: '절댓값이 있는 정적분', eq: INT(a, b, `|${poly([-m * k, m])}|`), ask: '값은?', c, pos: 2,
          w: [[F(m * Math.abs((b - k) ** 2 - (k - a) ** 2), 2), '절댓값 안이 음수인 구간은 부호를 바꿔 적분해요.'], [m * ((k - a) ** 2 + (b - k) ** 2), '삼각형의 넓이에는 $\\dfrac{1}{2}$ 이 붙어요.'], [F(m * (b - k) ** 2, 2), `$x<${k}$ 인 부분도 더해요.`], [F(m * (k - a) ** 2, 2), `$x>${k}$ 인 부분도 더해요.`], [F(m * (b - a) ** 2, 2), '두 구간을 나눠서 계산해요.'], [F(c.n + 1, c.d), null], [F(c.n + 2, c.d), null]],
          ex: `$x=${k}$ 에서 나누면 $${F(m * (k - a) ** 2, 2).t}+${F(m * (b - k) ** 2, 2).t}=${c.t}$` });
      },
      () => {
        const a = pick([1, 2, 3]), k = 2 * nz(-4, 4), p = 3 * pick([1, 2, -1]), b = nz(-6, 6), v = integ([b, k, p], 0, a);
        return Q({ kind: 'di-coef', type: '정적분으로 계수 찾기', eq: `${INT(0, a, `(${poly([0, 0, p])}+kx${sg(b)})`)}=${v.t}`, ask: '상수 $k$ 의 값은?', c: k, sign: 1,
          w: [[F(k, 2), '일차항을 적분하면 $\\dfrac{k}{2}x^{2}$ 이에요.'], [2 * k, '일차항을 적분하면 $\\dfrac{k}{2}x^{2}$ 이에요.'], [F(v.n - p / 3 * a ** 3 * v.d + b * a * v.d, v.d * a * a), '이항할 때 부호를 확인해요.'], [F((v.v - p * a ** 3 - b * a) * 2, a * a), '이차항도 $3$ 으로 나눠요.'], [k + 1, null], [k - 1, null]],
          ex: `$${p / 3 * a ** 3}+${F(a * a, 2).t === '1' ? '' : F(a * a, 2).t}k${sg(b * a)}=${v.t}$ 을 풀면 $k=${k}$` });
      }]
  };

  B.integral_symmetry = {
    basic: [() => {
      const a = ri(1, 4), f = [nz(-6, 6), nz(-8, 8), 3 * nz(-2, 2), nz(-5, 5)]; if (a > 3 && Math.abs(f[2]) > 3) return null; const c = integ([f[0], 0, f[2]], -a, a), half = integ([f[0], 0, f[2]], 0, a);
      return Q({ kind: 'is-1', type: '홀함수와 짝함수', eq: INT(-a, a, `(${poly(f)})`), ask: '값은?', c, sign: 1,
        w: [[half, '짝수 차수의 항은 절반의 두 배예요.'], [0, '홀수 차수의 항만 $0$ 이 돼요.'], [integ(f, 0, a), '구간이 $0$ 부터가 아니에요.'], [integ([f[0]], -a, a), '이차항도 남아요.'], [integ([0, 0, f[2]], -a, a), '상수항도 남아요.'], [integ([0, f[1], 0, f[3]], 0, a), '남는 항을 반대로 골랐어요.']],
        ex: `홀수 차수의 항은 지워지고 $2\\displaystyle\\int_{0}^{${a}}(${poly([f[0], 0, f[2]])})\\,dx=${c.t}$` });
    }],
    applied: [() => {
      const a = ri(1, 5), E = nz(-9, 9), O = nz(-9, 9), even = pick([1, 0]), p = nz(-4, 5), q = nz(-4, 5), k = nz(-3, 3);
      const mode = pick([1, 2]);
      if (mode === 1) { const c = 2 * p * E + 2 * a * k; return Q({ kind: 'is-ev', type: '짝함수의 정적분', eq: `f(-x)=f(x),\\quad ${INT(0, a, 'f(x)')}=${E}`, ask: `$\\displaystyle ${INT(-a, a, `\\{${co(p, 'f(x)')}${tl(q, 'x^{3}')}${sg(k)}\\}`)}$ 의 값은?`, c, sign: 1, w: [[p * E + a * k, '짝함수는 절반의 두 배예요.'], [2 * p * E, '상수도 적분해요.'], [2 * p * E + a * k, `상수의 적분은 $${k}\\times${2 * a}$ 예요.`], [2 * a * k, '짝함수의 정적분은 $0$ 이 아니에요.'], [2 * p * E - 2 * a * k, '상수의 부호를 다시 보세요.'], [2 * p * E + k, '상수에도 구간의 길이를 곱해요.']], ex: `$x^{3}$ 은 지워지고 $2\\times${par(p)}\\times${par(E)}${sg(k)}\\times${2 * a}=${c}$` }) }
      const c = 2 * a * k + (q ? 0 : 0) + 2 * q * a ** 3 / 1; const f2 = 3 * q;
      return Q({ kind: 'is-od', type: '홀함수의 정적분', eq: `f(-x)=-f(x),\\quad ${INT(0, a, 'f(x)')}=${O}`, ask: `$\\displaystyle ${INT(-a, a, `\\{${co(p, 'f(x)')}${tl(f2, 'x^{2}')}${sg(k)}\\}`)}$ 의 값은?`, c, sign: 1, w: [[2 * p * O + c, '홀함수의 정적분은 $0$ 이에요.'], [c / 2, '짝함수는 절반의 두 배예요.'], [p * O + c, '홀함수의 정적분은 $0$ 이에요.'], [c - 2 * a * k, '상수도 적분해요.'], [2 * a * k, '이차항도 적분해요.'], [c - 4 * a * k || c + 2, '상수의 부호를 다시 보세요.']], ex: `$f(x)$ 는 지워지고 $2\\displaystyle\\int_{0}^{${a}}(${poly([k, 0, f2])})\\,dx=${c}$` });
    }],
    deep: [
      () => {
        const a = ri(1, 4), E = nz(-7, 8), T0 = nz(-7, 8), mode = pick(['ev', 'od']), b = a + ri(1, 4);
        // f 짝/홀, ∫0^a=E, ∫a^b = T0 → ∫_{-a}^{b}
        const c = mode === 'ev' ? 2 * E + T0 : T0;
        return Q({ kind: 'is-mix', type: '대칭과 구간의 나눔', eq: `f(-x)=${mode === 'ev' ? '' : '-'}f(x),\\ ${INT(0, a, 'f(x)')}=${E},\\ ${INT(a, b, 'f(x)')}=${T0}`, ask: `$\\displaystyle ${INT(-a, b, 'f(x)')}$ 의 값은?`, c, sign: 1,
          w: [[E + T0, mode === 'ev' ? `$-${a}$ 부터 $0$ 까지도 더해요.` : '왼쪽과 오른쪽이 서로 지워져요.'], [mode === 'ev' ? T0 : 2 * E + T0, mode === 'ev' ? '홀함수일 때의 값이에요.' : '짝함수일 때의 값이에요.'], [2 * E, '남은 구간도 더해요.'], [2 * E - T0, '남은 구간은 더해요.'], [2 * (E + T0), '구간이 대칭이 아니에요.'], [-E + T0, '구간을 그려 다시 더해요.']],
          ex: `$-${a}$ 부터 $${a}$ 까지는 $${mode === 'ev' ? 2 * E : 0}$, 나머지는 $${T0}$ 이라 $${c}$` });
      },
      () => {
        const a = ri(1, 3), k = nz(-5, 5), p = 3 * nz(-3, 3), v = 2 * a * k + 2 * (p / 3) * a ** 3, ask = pick(['k', 'p']);
        return Q({ kind: 'is-coef', type: '대칭으로 계수 찾기', eq: `${INT(-a, a, `(x^{3}+${ask === 'p' ? 'kx^{2}' : `${co(p, 'x^{2}')}`}${tl(nz(-6, 6), 'x')}${ask === 'k' ? '+k' : sg(k)})`)}=${v}`.replace('+-', '-'), ask: '상수 $k$ 의 값은?', c: ask === 'k' ? k : p, sign: 1,
          w: ask === 'k' ? [[2 * k, '남은 항에는 두 배가 붙어요.'], [F(v, 2 * a), '이차항의 적분값을 빼요.'], [F(v - p / 3 * a ** 3, a), '이차항에도 두 배가 붙어요.'], [k + a, null], [k - a, null], [F(v + 2 * (p / 3) * a ** 3, 2 * a), '이항할 때 부호를 바꿔요.']]
            : [[p / 3, '이차항을 적분하면 $3$ 으로 나눠요.'], [2 * p, '남은 항에는 두 배가 붙어요.'], [F(3 * v, 2 * a ** 3), '상수항의 적분값을 빼요.'], [p + 3, null], [p - 3, null], [F(3 * (v + 2 * a * k), 2 * a ** 3), '이항할 때 부호를 바꿔요.']],
          ex: `홀수 차수의 항은 지워지고 $2\\left(${ask === 'k' ? `${p / 3 * a ** 3}+${co(a, 'k')}` : `${F(a ** 3, 3).t === '1' ? '' : F(a ** 3, 3).t}k${sg(a * k)}`}\\right)=${v}$ 에서 $k=${ask === 'k' ? k : p}$` });
      }]
  };

  // [lo,hi] 에서 |f| 의 정적분. rs 는 부호가 바뀌는 점
  const absint = (f, lo, hi, rs) => { const p = [lo, ...rs.filter(r => r > lo && r < hi).sort((x, y) => x - y), hi], parts = []; for (let i = 0; i + 1 < p.length; i++) { const z = integ(f, p[i], p[i + 1]); parts.push(z.v < 0 ? F(-z.n, z.d) : z) } return { parts, sum: parts.reduce((s, z) => F(s.n * z.d + z.n * s.d, s.d * z.d), F(0)) } };
  const half = z => F(z.n, 2 * z.d), dbl = z => F(2 * z.n, z.d), absF = z => F(Math.abs(z.n), z.d);
  B.area_axis = {
    basic: [() => {
      const a = ri(-4, 3), b = a + ri(1, 5), k = pick([1, 2, 3, -1, -2, -3]), f = roots(k, [a, b]), c = absF(integ(f, a, b)), g = b - a;
      return Q({ kind: 'aa-1', type: '곡선과 x축 사이의 넓이', eq: `y=${poly(f)}`, ask: '이 곡선과 $x$축으로 둘러싸인 부분의 넓이는?', c, pos: 2,
        w: [[F(Math.abs(k) * g ** 3, 3), '적분 계산을 다시 확인해요.'], [F(Math.abs(k) * g ** 3, 2), '삼각형이 아니에요. 적분해서 구해요.'], [F(Math.abs(k) * g * g, 6), '두 교점 사이의 거리를 세제곱해요.'], [F(g ** 3, 6), Math.abs(k) > 1 ? '이차항의 계수도 곱해요.' : null], [F(Math.abs(k) * g ** 3, 4), '적분 계산을 다시 확인해요.'], [Math.abs(k) * g, '적분해서 구해요.'], [F(Math.abs(k) * g ** 3, 12), null]],
        ex: `$x=${a}$ 부터 $${b}$ 까지 적분하고 크기를 구하면 $${c.t}$` });
    }],
    applied: [() => {
      const r = ri(-2, 3), a = r - ri(1, 4), b = r + ri(1, 4), m = pick([1, 2, 3, 4, -1, -2]), f = [-m * r, m], A = absint(f, a, b, [r]), S = integ(f, a, b);
      return Q({ kind: 'aa-line', type: '부호가 바뀌는 넓이', eq: `y=${poly(f)}\\quad(${a}\\le x\\le ${b})`, ask: '이 직선과 $x$축 및 두 직선 $x=' + a + ',\\ x=' + b + '$ 로 둘러싸인 부분의 넓이는?', c: A.sum, pos: 2,
        w: [[absF(S), `$x=${r}$ 에서 부호가 바뀌어요. 나눠서 더해요.`], [dbl(A.sum), '삼각형의 넓이에는 $\\dfrac{1}{2}$ 이 붙어요.'], [A.parts[0], `$x>${r}$ 인 부분도 더해요.`], [A.parts[1], `$x<${r}$ 인 부분도 더해요.`], [F(Math.abs(m) * (b - a) ** 2, 2), '두 구간을 나눠서 계산해요.'], [half(A.sum), '두 부분을 더해요.'], [F(A.sum.n + 1, A.sum.d), null]],
        ex: `$x=${r}$ 에서 나누면 $${A.parts.map(z => z.t).join('+')}=${A.sum.t}$` });
    }, () => {
      const x0 = ri(-3, 2), p = x0 + ri(1, 3), hi = p + ri(1, 2), k = pick([3, 3, 6, 1, 2]), f = roots(k * pick([1, -1]), [x0, p]), A = absint(f, x0, hi, [p]), S = integ(f, x0, hi); if (A.sum.v > 90) return null;
      return Q({ kind: 'aa-par', type: '부호가 바뀌는 넓이', eq: `y=${poly(f)}\\quad(${x0}\\le x\\le ${hi})`, ask: `이 곡선과 $x$축 및 직선 $x=${hi}$ 로 둘러싸인 부분의 넓이의 합은?`, c: A.sum, pos: 2,
        w: [[absF(S), `$x=${p}$ 에서 부호가 바뀌어요. 나눠서 더해요.`], [A.parts[0], `$x>${p}$ 인 부분도 더해요.`], [A.parts[1], `$x<${p}$ 인 부분도 더해요.`], [half(A.sum), '두 부분을 더해요.'], [dbl(A.sum), '두 부분을 한 번씩만 더해요.'], [F(A.sum.n + 1, A.sum.d), null], [F(A.sum.n - 1, A.sum.d), null]],
        ex: `$x=${p}$ 에서 나누면 $${A.parts.map(z => z.t).join('+')}=${A.sum.t}$` });
    }],
    deep: [() => {
      const [a, b] = twoRoots(3); if (!a || !b) return null; const k = pick([1, 2, 3, -1]), xs = [0, a, b].sort((x, y) => x - y), f = roots(k, xs), A = absint(f, xs[0], xs[2], xs), S = integ(f, xs[0], xs[2]); if (A.sum.d > 12) return null;
      return Q({ kind: 'aa-cub', type: '삼차곡선과 x축', eq: `y=${co(k, 'x')}${br(a)}${br(b)}`, ask: '이 곡선과 $x$축으로 둘러싸인 부분의 넓이의 합은?', c: A.sum, pos: 2,
        w: [[absF(S), '두 부분의 부호가 달라요. 크기를 더해요.'], [A.parts[0], '다른 한 부분도 더해요.'], [A.parts[1], '다른 한 부분도 더해요.'], [dbl(A.parts[0]), '두 부분의 넓이가 같지 않아요.'], [dbl(A.parts[1]), '두 부분의 넓이가 같지 않아요.'], [half(A.sum), '두 부분을 더해요.'], [F(A.sum.n + A.sum.d, A.sum.d), null]],
        ex: `$x=${xs[1]}$ 에서 나누면 $${A.parts.map(z => z.t).join('+')}=${A.sum.t}$` });
    }, () => {
      const m = ri(1, 6), n = ri(1, 6), M = m * n * n, c = F(M, 3); if (M > 80) return null;      // ∫0^n (m x²−k) = 0 → k = m n²/3
      return Q({ kind: 'aa-eq', type: '넓이가 같은 조건', eq: `y=${co(m, 'x^{2}')}-k\\quad(0\\le x\\le ${n},\\ 0<k<${M})`, ask: `곡선과 $x$축, $y$축으로 둘러싸인 부분의 넓이와 곡선과 $x$축, 직선 $x=${n}$ 으로 둘러싸인 부분의 넓이가 같을 때, 상수 $k$ 의 값은?`, c, pos: 2,
        w: [[F(M, 2), '적분하면 지수 $3$ 으로 나눠요.'], [F(M, 4), '가운데에서 나뉜다고 생각했어요.'], [F(n * n, 3), m > 1 ? '이차항의 계수도 곱해요.' : null], [F(m * n, 3), '$k$ 로 풀 때 한 번 더 나누지 않아요.'], [F(2 * M, 3), '정적분이 $0$ 이라는 식을 다시 풀어요.'], [F(M, 6), null], [F(M * n, 3), `양변을 $${n}$ 으로 나눠요.`]],
        ex: `두 넓이가 같으면 정적분이 $0$ 이에요. $${F(M * n, 3).t}-${co(n, 'k')}=0$ 에서 $k=${c.t}$` });
    }]
  };

  B.area_between = {
    basic: [() => {
      const [a, b] = (z => [z, z + ri(1, 5)])(ri(-4, 2)), s = a + b, p = a * b, k = pick([1, 1, 2, 3]), m = nz(-4, 5), q = ri(-4, 4), par0 = [k * p + q, m - k * s, k], ln = [q, m], g = b - a, c = F(k * g ** 3, 6); if (!par0[1]) par0[1] = 0;
      return Q({ kind: 'ab-1', type: '곡선과 직선 사이의 넓이', eq: `y=${poly(par0)},\\quad y=${poly(ln)}`, ask: '곡선과 직선으로 둘러싸인 부분의 넓이는?', c, pos: 2,
        w: [[F(k * g ** 3, 3), '적분 계산을 다시 확인해요.'], [F(k * g ** 3, 2), '적분 계산을 다시 확인해요.'], [F(k * g * g, 2), '두 교점 사이의 거리를 다시 보세요.'], [F(k * g * g, 6), '두 교점 사이의 거리를 세제곱해요.'], [F(k * Math.abs(b ** 3 - a ** 3), 3), '두 식의 차를 적분해요.'], [F(k * g ** 3, 12), null], [k * g, null]],
        ex: `교점은 $x=${a},\\ ${b}$ 이고 두 식의 차를 적분하면 $${c.t}$` });
    }],
    applied: [() => {
      const [a, b] = (z => [z, z + ri(1, 4)])(ri(-3, 2)), k = pick([1, 2, 3, 4]), u = ri(1, 3), v = u + k, w0 = nz(-4, 4), q = ri(-5, 5), f = [q, w0, u], d = roots(k, [a, b]), g0 = f.map((z, i) => z - d[i]);      // g=f−d : x² 계수 u−k
      const g = b - a, c = F(k * g ** 3, 6); if (!g0[2]) return null;
      return Q({ kind: 'ab-2', type: '두 곡선 사이의 넓이', eq: `y=${poly(f)},\\quad y=${poly(g0)}`, ask: '두 곡선으로 둘러싸인 부분의 넓이는?', c, pos: 2,
        w: [[F(k * g ** 3, 3), '적분 계산을 다시 확인해요.'], [F(g ** 3, 6), k > 1 ? '이차항의 계수의 차도 곱해요.' : null], [F(Math.abs(u) * g ** 3, 6), '두 이차항의 계수의 차를 써요.'], [F(k * g * g, 6), '두 교점 사이의 거리를 세제곱해요.'], [F(k * g ** 3, 2), '적분 계산을 다시 확인해요.'], [F(k * g ** 3, 12), null], [k * g, null]],
        ex: `교점은 $x=${a},\\ ${b}$, 두 식의 차는 $${k === 1 ? '' : k}${br(a)}${br(b)}$ 이라 넓이는 $${c.t}$` });
    }],
    deep: [() => {
      const x0 = ri(-4, 1), k = pick([1, 1, 2, 3, 4, 6]) * pick([1, -1]), xs = [x0, x0 + ri(1, 3)]; xs.push(xs[1] + ri(1, 3)); const d = roots(k, xs), m = nz(-4, 5), f = d.slice(), g0 = [0, m]; f[1] += m; const A = absint(d, xs[0], xs[2], xs), S = integ(d, xs[0], xs[2]); if (A.sum.d > 12) return null;
      return Q({ kind: 'ab-3', type: '위아래가 바뀌는 넓이', eq: `y=${poly(f)},\\quad y=${poly(g0)}`, ask: '곡선과 직선으로 둘러싸인 부분의 넓이의 합은?', c: A.sum, pos: 2,
        w: [[absF(S), '위아래가 바뀌는 곳에서 나눠 더해요.'], [A.parts[0], '다른 한 부분도 더해요.'], [A.parts[1], '다른 한 부분도 더해요.'], [dbl(A.parts[0]), '두 부분의 넓이가 같지 않아요.'], [dbl(A.parts[1]), '두 부분의 넓이가 같지 않아요.'], [half(A.sum), '두 부분을 더해요.'], [F(A.sum.n + A.sum.d, A.sum.d), null]],
        ex: `교점 $x=${xs.join(',\\ ')}$ 에서 나누면 $${A.parts.map(z => z.t).join('+')}=${A.sum.t}$` });
    }, () => {
      const a = nz(-3, 3), p = pick([1, 2, 3]), q = ri(-4, 4), g = ri(1, 4);      // 접선과 포물선, 직선 x=a+g : p g³/3
      const s = pick([1, -1]), f = [q, ri(-3, 3), p], c = F(p * g ** 3, 3), x1 = a + s * g;
      return Q({ kind: 'ab-tan', type: '접선과 넓이', eq: `y=${poly(f)}`, ask: `이 곡선과 곡선 위의 $x=${a}$ 인 점에서의 접선 및 직선 $x=${x1}$ 로 둘러싸인 부분의 넓이는?`, c, pos: 2,
        w: [[F(p * g ** 3, 6), '접점은 한 곳뿐이라 다시 적분해요.'], [F(p * g ** 3, 2), '적분 계산을 다시 확인해요.'], [p * g * g, '적분하면 $3$ 으로 나눠요.'], [F(p * g * g, 3), '거리를 세제곱해요.'], [p * g ** 3, '적분하면 $3$ 으로 나눠요.'], [F(p * g ** 3 * 2, 3), null], [F(p * g ** 3, 4), null]],
        ex: `두 식의 차는 $${p === 1 ? '' : p}${br(a)}^{2}$ 이고 $x=${a}$ 와 $${x1}$ 사이를 적분하면 $${c.t}$` });
    }]
  };

  B.distance_velocity = {
    basic: [() => {
      const k = ri(1, 6), m = pick([1, 2, 3, 4]) * pick([1, -1]), T0 = ri(1, 9), v = [-m * k, m], A = absint(v, 0, T0, [k]), S = integ(v, 0, T0), dist = pick([1, 0]); if (T0 === k && !dist) return null; const c = dist ? A.sum : S;
      return Q({ kind: 'dv-1', type: dist ? '움직인 거리' : '위치의 변화량', eq: `v(t)=${poly(v, 't')}`, ask: `수직선 위를 움직이는 점 P의 속도가 $v(t)$ 일 때, $t=0$ 부터 $t=${T0}$ 까지 점 P${dist ? '가 움직인 거리' : '의 위치의 변화량'}${dist ? '는' : '은'}?`, c, ...(dist ? { pos: 2 } : {}),
        w: [[dist ? S : A.sum, dist ? '위치의 변화량이에요. 되돌아온 길도 더해요.' : '움직인 거리예요. 되돌아오면 줄어들어요.'], [neg(S), '부호를 다시 확인해요.'], [at(v, T0), `$t=${T0}$ 에서의 속도예요.`], [dbl(A.sum), '적분 계산을 다시 확인해요.'], [half(A.sum), '적분 계산을 다시 확인해요.'], [F(c.n + 1, c.d), null], [F(c.n - 1, c.d), null], [dbl(S), '적분 계산을 다시 확인해요.']],
        ex: dist ? `$t=${k}$ 에서 방향이 바뀌는지 보고 크기를 더하면 $${c.t}$` : `$\\displaystyle\\int_{0}^{${T0}}(${poly(v, 't')})\\,dt=${c.t}$` });
    }],
    applied: [() => {
      const a = ri(1, 3), b = a + ri(1, 3), k = pick([3, -3]), v = roots(k, [a, b]), T0 = pick([b, b, a, b + 1]), A = absint(v, 0, T0, [a, b]), S = integ(v, 0, T0), dist = pick([1, 1, 0]), c = dist ? A.sum : S; if (!dist && !S.n) return null;
      return Q({ kind: 'dv-2', type: dist ? '움직인 거리' : '위치의 변화량', eq: `v(t)=${poly(v, 't')}`, ask: `수직선 위를 움직이는 점 P의 속도가 $v(t)$ 일 때, $t=0$ 부터 $t=${T0}$ 까지 점 P${dist ? '가 움직인 거리는?' : '의 위치의 변화량은?'}`, c, ...(dist ? { pos: 2 } : {}),
        w: [[dist ? absF(S) : A.sum, dist ? '되돌아온 길도 더해요.' : '움직인 거리예요.'], [A.parts[0], '구간을 끝까지 더해요.'], [Math.abs(at(v, T0)) || 3 * a, '속도의 값이에요.'], [half(A.sum), '적분 계산을 다시 확인해요.'], [dbl(A.sum), '적분 계산을 다시 확인해요.'], [neg(S), '부호를 다시 확인해요.'], [F(c.n + c.d, c.d), null], [F(c.n - c.d, c.d), null]],
        ex: `방향이 바뀌는 시각은 $t=${a},\\ ${b}$ 예요. ${dist ? `구간마다 $${A.parts.map(z => z.t).join(',\\ ')}$ 를 더해` : '그대로 적분해'} $${c.t}$` });
    }],
    deep: [
      () => {
        const k = ri(1, 4), m = pick([1, 2, 3]), x0 = nz(-9, 9), v = [-2 * m * k, 2 * m], ask = pick(['turn', 'back', 'pos']), T0 = ri(k + 1, 2 * k + 3), pt = t => x0 + integ(v, 0, t).v, c = ask === 'turn' ? pt(k) : ask === 'back' ? 2 * k : pt(T0);
        return Q({ kind: 'dv-pos', type: '속도에서 위치로', eq: `v(t)=${poly(v, 't')},\\quad x(0)=${x0}`, ask: ask === 'turn' ? '점 P가 운동 방향을 바꾸는 순간의 위치는?' : ask === 'back' ? '점 P가 처음 위치로 다시 돌아오는 시각 $t$ 는?' : `$t=${T0}$ 에서 점 P의 위치는?`, c,
          w: ask === 'back' ? [[k, '방향을 바꾸는 시각이에요.'], [4 * k, '위치의 변화량이 $0$ 이 되는 시각이에요.'], [Math.abs(x0), '처음 위치예요.'], [2 * k + 1, null], [2 * k - 1, null], [k * k, '적분한 식을 다시 풀어요.'], [3 * k, null]] : [[c - x0, '처음 위치를 더해요.'], [c - 2 * x0, '처음 위치의 부호를 다시 보세요.'], [x0 + absint(v, 0, ask === 'turn' ? k : T0, [k]).sum.v, '위치의 변화량에는 부호가 있어요.'], [ask === 'turn' ? k : at(v, T0), ask === 'turn' ? '시각이에요.' : '속도예요.'], [x0, '처음 위치예요.'], [c + 1, null], [c - 1, null]], ...(ask === 'back' ? { pos: 2 } : {}),
          ex: `$x(t)=${poly([x0, v[0], m], 't')}$ 이고 $t=${k}$ 에서 방향이 바뀌어요. 답은 $${c}$` });
      },
      () => {
        const a = ri(1, 5), b = ri(1, 5), h = pick([2, 3, 4, 5, 6]), h2 = pick([1, 2, 3, 4, 6]), T0 = a + b;      // 꺾은선 v: 0→a 는 h, a→T 는 −h2 (계단이 아닌 삼각형)
        const S1 = F(a * h, 2), S2 = F(b * h2, 2), dist = pick([1, 0]), c = dist ? F(a * h + b * h2, 2) : F(a * h - b * h2, 2); if (!c.n) return null;
        return Q({ kind: 'dv-graph', type: '그래프의 넓이로 읽기', eq: `\\int_{0}^{${a}}v(t)\\,dt=${S1.t},\\quad \\int_{${a}}^{${T0}}v(t)\\,dt=${neg(S2).t}`, ask: `$0\\le t\\le${a}$ 에서 $v(t)\\ge0$, $${a}\\le t\\le${T0}$ 에서 $v(t)\\le0$ 이다. $t=0$ 부터 $t=${T0}$ 까지 점 P${dist ? '가 움직인 거리는?' : '의 위치의 변화량은?'}`, c,
          w: [[dist ? F(a * h - b * h2, 2) : F(a * h + b * h2, 2), dist ? '되돌아온 길도 더해요.' : '움직인 거리예요.'], [F(b * h2 - a * h, 2), '부호를 다시 확인해요.'], [S1, '뒤의 구간도 봐요.'], [S2, '앞의 구간도 봐요.'], [F(-a * h - b * h2, 2), '거리는 음수가 아니에요.'], [F(c.n + c.d, c.d), null], [F(c.n - c.d, c.d), null]],
          ex: dist ? `크기를 더해 $${S1.t}+${S2.t}=${c.t}$` : `그대로 더해 $${S1.t}-${S2.t}=${c.t}$` });
      }]
  };

  B.fundamental_theorem = {
    basic: [() => {
      const f = [nz(-7, 7), nz(-5, 5), nz(-3, 3)], a = ri(-3, 3), t = nz(-4, 4), c = at(f, t); if (a === t) return null;
      return Q({ kind: 'ft-1', type: '정적분으로 정의된 함수', eq: `F(x)=\\int_{${a}}^{x}(${poly(f, 't')})\\,dt`, ask: `$F'(${t})$ 의 값은?`, c, sign: 1,
        w: [[at(der(f), t), '적분한 것을 미분하면 원래 식이에요. 한 번 더 미분하지 않아요.'], [at(f, t) - at(f, a), '아래끝을 넣은 값은 빼지 않아요.'], [at(f, -t), `$x=${t}$ 의 부호를 확인해요.`], [at(f, a), '아래끝이 아니라 물어본 값을 넣어요.'], [c - f[0], '상수항도 더해요.'], [integ(f, a, t), `$F(${t})$ 의 값이에요.`]],
        ex: `$F'(x)=${poly(f)}$ 이므로 $${c}$` });
    }],
    applied: [
      () => {
        const a = nz(-4, 4), p = pick([1, 2, 3, -1]), b = nz(-6, 6), G = [0, b, p], k = -at(G, a), t = pick([a, nz(-3, 3), nz(-3, 3)]), f = der(G), ask = pick(['f', 'f', 'k']), c = ask === 'f' ? at(f, t) : k; if (!k) return null;
        return Q({ kind: 'ft-eq', type: '양변을 미분하기', eq: `\\int_{${a}}^{x}f(t)\\,dt=${poly(G)}${ask === 'k' ? '+k' : sg(k)}`, ask: ask === 'f' ? `모든 실수 $x$ 에서 성립할 때, $f(${t})$ 의 값은?` : '모든 실수 $x$ 에서 성립할 때, 상수 $k$ 의 값은?', c, sign: 1,
          w: ask === 'f' ? [[at(G, t) + k, '양변을 미분해요.'], [p * t + b, '이차항을 미분하면 $2$ 가 곱해져요.'], [2 * p * t, '일차항을 미분하면 계수가 남아요.'], [at(f, -t), `$x=${t}$ 의 부호를 확인해요.`], [at(G, t), '양변을 미분해요.']] : [[-k, `$x=${a}$ 를 넣으면 왼쪽이 $0$ 이에요. 부호를 확인해요.`], [0, `아래끝이 $0$ 이 아니라 $${a}$ 예요.`], [a, '아래끝을 그대로 썼어요.'], [-(p * a + b), `$x=${a}$ 를 식 전체에 넣어요.`], [k + a, null], [k - a, null]],
          ex: ask === 'f' ? `양변을 미분하면 $f(x)=${poly(f)}$ 이므로 $${c}$` : `$x=${a}$ 를 넣으면 $0=${at(G, a)}+k$, $k=${k}$` });
      },
      () => {
        const f = [nz(-7, 7), nz(-5, 5), nz(-3, 3)], a = nz(-4, 4), form = pick([1, 2, 3]), v = at(f, a), c = form === 1 ? V(v) : form === 2 ? F(v, 2 * a) : V(2 * v);
        const eq = form === 3 ? `\\lim_{h\\to0}\\dfrac{1}{h}\\int_{${a}-h}^{${a}+h}f(t)\\,dt` : `${LIM(a)}\\dfrac{1}{${form === 1 ? lin(a) : `x^{2}-${a * a}`}}\\int_{${a}}^{x}f(t)\\,dt`;
        return Q({ kind: 'ft-lim', type: '정적분과 미분계수', eq, ask: `$f(x)=${poly(f)}$ 일 때, 극한값은?`, c, sign: 1,
          w: [[v, form === 2 ? `분모에 남은 $${lin(-a)}$ 도 계산해요.` : form === 3 ? '양쪽에서 다가가 두 배가 돼요.' : null], [at(der(f), a), `$f'(${a})$ 가 아니라 $f(${a})$ 예요.`], [0, '분모도 함께 $0$ 으로 가요.'], [2 * v, form !== 3 ? '두 배가 되는 꼴이 아니에요.' : null], [F(v, a), '분모를 다시 확인해요.'], [at(f, -a), `$x=${a}$ 의 부호를 확인해요.`], [integ(f, 0, a), '적분값이 아니라 함숫값이 남아요.']],
          ex: `미분계수의 정의로 보면 $${form === 1 ? `f(${a})` : form === 2 ? `\\dfrac{f(${a})}{${2 * a}}` : `2f(${a})`}=${c.t}$` });
      }],
    deep: [
      () => {
        const a = pick([1, 2, 1, 3]), p = 3 * pick([1, 2, -1]), q = 2 * nz(-3, 3), I0 = integ([0, q, p], 0, a); if (a === 1) return null; const k = F(I0.n, I0.d * (1 - a)), t = nz(-2, 2), m = pick([1, 1]);
        // f(x)=px²+qx+∫0^a f → k = I0 + a k → k = I0/(1−a)
        const ask = pick(['k', 'f']), c = ask === 'k' ? k : F(k.n + (p * t * t + q * t) * k.d, k.d);
        return Q({ kind: 'ft-self', type: '정적분이 든 함수', eq: `f(x)=${poly([0, q, p])}+\\int_{0}^{${a}}f(t)\\,dt`, ask: ask === 'k' ? `$\\displaystyle\\int_{0}^{${a}}f(t)\\,dt$ 의 값은?` : `$f(${t})$ 의 값은?`, c, sign: 1,
          w: [[ask === 'k' ? I0 : F(I0.n + (p * t * t + q * t) * I0.d, I0.d), `$f(t)$ 안의 상수도 함께 적분해요.`], [ask === 'k' ? F(I0.n, I0.d * (1 + a)) : F(k.n * -1 + (p * t * t + q * t) * k.d, k.d), '이항할 때 부호를 바꿔요.'], [ask === 'k' ? F(I0.n, I0.d * a) : p * t * t + q * t, ask === 'k' ? '식을 다시 세워 풀어요.' : '정적분의 값도 더해요.'], [neg(c), '부호를 다시 확인해요.'], [F(c.n + c.d, c.d), null], [F(c.n - c.d, c.d), null], [ask === 'k' ? F(k.n * 2, k.d) : k, ask === 'k' ? null : '정적분의 값이에요.']],
          ex: `정적분을 $k$ 로 놓으면 $k=${I0.t}+${a}k$ 이므로 $k=${k.t}$${ask === 'f' ? `, $f(${t})=${c.t}$` : ''}` });
      },
      () => {
        const [a, b] = twoRoots(4), p = pick([1, -1]) * 3, f = roots(p, [a, b]); if (f[1] % 2) return null; const G = [0, f[0], f[1] / 2, f[2] / 3], mx = pick([1, 0]), x0 = (p > 0) === (mx > 0) ? a : b, s = ri(-2, 2), c = at(G, x0) - at(G, s), o = at(G, x0 === a ? b : a) - at(G, s); if (!c || c === o || Math.abs(c) > 200) return null;
        return Q({ kind: 'ft-ext', type: '정적분으로 정의된 함수의 극값', eq: `F(x)=\\int_{${s}}^{x}(${poly(f, 't')})\\,dt`, ask: `$F(x)$ 의 ${mx ? '극댓값' : '극솟값'}은?`, c,
          w: [[o, `${mx ? '극솟값' : '극댓값'}이에요.`], [x0, '함숫값을 구해야 해요.'], [at(G, x0), s ? '아래끝을 넣은 값을 빼요.' : null], [at(G, x0) + at(G, s), '아래끝을 넣은 값을 빼요.'], [-c, '적분의 순서를 확인해요.'], [f[0], "$F'(x)=0$ 인 $x$ 를 찾아 넣어요."], [c + 3, null], [c - 3, null]],
          ex: `$F'(x)=${p}${br(a)}${br(b)}$ 이고 $x=${x0}$ 에서 ${mx ? '극대' : '극소'}예요. $F(${x0})=${c}$` });
      }]
  };
})();
