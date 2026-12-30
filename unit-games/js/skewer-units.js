// 「꼬치 한 줄」 재료(타일)와 주문. 값은 모두 정수나 정수쌍으로 들고 있어 비교가 정확하다.
import { gcd, fracTex } from './kit.js';

// 지수: 값 v 는 지수의 6배(1/2, 1/3 을 정수로)
const expo = {
  rule: '곱해서', same: (a, b) => a === b, zero: 0, add: (a, b) => a + b, max: 5,
  start(r) { return { b: r.pick([2, 2, 3]) }; },
  tile(r, lv, c) {
    const b = c.b, k = r.pick(lv === 0 ? [6, 6, 12, 12, 18, 24, -6, -12] : lv === 1 ? [6, 12, 18, 24, -6, -12, -18, 0, 3, 9] : [6, 12, 18, -6, -12, 3, 9, -3, 2, 4, 15]), e = k / 6, forms = [];
    if (k % 6 === 0) { forms.push(`${b}^{${e}}`); if (e >= 0 && b ** e <= 81) forms.push(String(b ** e), String(b ** e)); if (e < 0 && b ** -e <= 27) forms.push(`\\frac{1}{${b ** -e}}`); }
    if (k === 3) forms.push(`\\sqrt{${b}}`, `${b}^{\\frac{1}{2}}`); if (k === 9) forms.push(`${b}\\sqrt{${b}}`, `${b}^{\\frac{3}{2}}`); if (k === -3) forms.push(`\\frac{1}{\\sqrt{${b}}}`, `${b}^{-\\frac{1}{2}}`); if (k === 15) forms.push(`${b ** 2}\\sqrt{${b}}`); if (k === 2) forms.push(`\\sqrt[3]{${b}}`, `${b}^{\\frac{1}{3}}`); if (k === 4) forms.push(`\\sqrt[3]{${b * b}}`, `${b}^{\\frac{2}{3}}`);
    return { v: k, t: r.pick(e === 1 || e === 0 ? forms.filter(f => !/\^\{[01]\}/.test(f) || e === 0) : forms) };
  },
  show(v, c) { return v % 6 ? `${c.b}^{${fracTex(v, 6)}}` : `${c.b}^{${v / 6}}`; },
  good: v => v % 6 === 0 && v >= -12 && v <= 42 && v !== 0,
};
// 로그: 진수 2^p·3^q. 밑 6 으로 두면 섞였을 때만 정수로 떨어진다
const loga = {
  rule: '더해서', same: (a, b) => a[0] === b[0] && a[1] === b[1], zero: [0, 0], add: (a, b) => [a[0] + b[0], a[1] + b[1]], max: 5,
  start() { return {}; },
  tile(r, lv) {
    const L = lv === 0 ? [[1, 0], [0, 1], [2, 0], [0, 2], [2, 1], [1, 2], [1, 0], [0, 1]] : [[1, 0], [0, 1], [2, 0], [0, 2], [3, 0], [2, 1], [1, 2], [-1, 0], [0, -1], [1, -1], [-1, 1], [1, 1]], v = r.pick(L), n = 2 ** max0(v[0]) * 3 ** max0(v[1]), d = 2 ** max0(-v[0]) * 3 ** max0(-v[1]);
    const f = [`\\log_{6}${d > 1 ? fracTex(n, d) : n}`]; if (v[0] === 1 && v[1] === 1) f[0] = '1'; if (lv > 1 && v[0] === 2 && !v[1]) f.push('2\\log_{6}2'); if (lv > 1 && !v[0] && v[1] === 2) f.push('2\\log_{6}3'); if (lv > 1 && n === 1) f.push(`-\\log_{6}${d}`);
    return { v, t: r.pick(f) };
  },
  show(v) { if (v[0] === v[1]) return String(v[0]); const n = 2 ** max0(v[0]) * 3 ** max0(v[1]), d = 2 ** max0(-v[0]) * 3 ** max0(-v[1]); return `\\log_{6}${d > 1 ? fracTex(n, d) : n}`; },
  good: v => v[0] === v[1] && v[0] >= 1 && v[0] <= 4 || (v[0] >= 0 && v[1] >= 0 && v[0] + v[1] >= 2 && 2 ** v[0] * 3 ** v[1] <= 108 && (v[0] + v[1]) % 2 === 1),
};
const max0 = x => Math.max(0, x);
// 벡터: 성분끼리 더한다
export const vec = {
  rule: '더해서', same: (a, b) => a[0] === b[0] && a[1] === b[1], zero: [0, 0], add: (a, b) => [a[0] + b[0], a[1] + b[1]], max: 5, arrows: true,
  start() { return {}; },
  tile(r, lv) { const m = lv ? 4 : 3; let v; do v = [r.int(-m, m), r.int(-m, m)]; while (!v[0] && !v[1]); return { v, t: `(${v[0]},${v[1]})` }; },
  show: v => `(${v[0]},${v[1]})`, good: v => (v[0] || v[1]) && Math.abs(v[0]) < 8 && Math.abs(v[1]) < 8,
};
export const BASE_SKEWER = [
  { id: 'exponent', subject: '대수', title: '지수의 확장과 법칙', kit: expo },
  { id: 'logarithm', subject: '대수', title: '로그의 뜻과 성질', kit: loga },
  { id: 'vector', subject: '기하', title: '벡터와 연산', kit: vec },
];
