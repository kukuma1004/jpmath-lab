/* 대수 검산 도구.
   - 양의 유리수의 유리수 거듭제곱을 '소수 → 지수(분수)' 표로 정확히 다룬다: 2^(7/3)·3^(-1) 같은 수.
   - a + b√d 꼴의 수(이차 무리수)를 분수로 정확히 계산한다.
   - 큰 정수의 n제곱근(정수 부분)을 구한다.
   지수·로그 원고의 답을 소수 근삿값이 아니라 정확한 값으로 확인하려고 쓴다. */
import { Q, add, sub, mul, div, eq, neg } from './exact.mjs';

const q = x => (typeof x === 'object' ? x : Q(x));

/* ---------- 소인수분해 ---------- */
export function factor(n) {
  n = BigInt(n); if (n < 1n) throw new Error('자연수만');
  const m = new Map();
  for (let p = 2n; p * p <= n; p++) while (n % p === 0n) { m.set(p, (m.get(p) || 0n) + 1n); n /= p; }
  if (n > 1n) m.set(n, (m.get(n) || 0n) + 1n);
  return m;
}

/* ---------- 소수 지수 표: Map(소수 → 분수 지수) ---------- */
const clean = m => { for (const [p, e] of [...m]) if (e.n === 0n) m.delete(p); return m; };
export function R(x) {
  x = q(x);
  if (x.n <= 0n) throw new Error('양수만 지수 표로 바꾼다');
  const m = new Map();
  for (const [p, e] of factor(x.n)) m.set(p, add(m.get(p) || Q(0), Q(e)));
  for (const [p, e] of factor(x.d)) m.set(p, sub(m.get(p) || Q(0), Q(e)));
  return clean(m);
}
export function rmul(a, b) { const m = new Map(a); for (const [p, e] of b) m.set(p, add(m.get(p) || Q(0), e)); return clean(m); }
export function rpow(a, r) { r = q(r); const m = new Map(); for (const [p, e] of a) m.set(p, mul(e, r)); return clean(m); }
export const rdiv = (a, b) => rmul(a, rpow(b, -1));
export const rroot = (a, n) => rpow(a, Q(1, n));
export const req = (a, b) => rdiv(a, b).size === 0;
/* 유리수이면 분수, 아니면 null */
export function rtoQ(a) {
  let num = 1n, den = 1n;
  for (const [p, e] of a) {
    if (e.d !== 1n) return null;
    if (e.n > 0n) num *= p ** e.n; else den *= p ** (-e.n);
  }
  return Q(num, den);
}
/* 소수 p의 지수 */
export const rexp = (a, p) => a.get(BigInt(p)) || Q(0);
/* log_b a 가 유리수이면 그 값, 아니면 null (a, b는 지수 표) */
export function rlog(a, b) {
  if (b.size === 0) return null;
  const [p, e] = [...b][0];
  const t = div(rexp(a, p), e);
  return req(rpow(b, t), a) ? t : null;
}

/* ---------- a + b√d ---------- */
export const S = (a, b, d) => ({ a: q(a), b: q(b), d: BigInt(d) });
const same = (x, y) => { if (x.d !== y.d) throw new Error('√d가 다르다'); };
export const sadd = (x, y) => (same(x, y), S(add(x.a, y.a), add(x.b, y.b), x.d));
export const ssub = (x, y) => (same(x, y), S(sub(x.a, y.a), sub(x.b, y.b), x.d));
export const smul = (x, y) => (same(x, y), S(add(mul(x.a, y.a), mul(mul(x.b, y.b), Q(x.d))), add(mul(x.a, y.b), mul(x.b, y.a)), x.d));
export function sinv(x) {
  const n = sub(mul(x.a, x.a), mul(mul(x.b, x.b), Q(x.d)));
  return S(div(x.a, n), div(neg(x.b), n), x.d);
}
export const sdiv = (x, y) => smul(x, sinv(y));
export function spow(x, k) {
  let r = S(1, 0, x.d), base = k < 0 ? sinv(x) : x;
  for (let i = 0; i < Math.abs(k); i++) r = smul(r, base);
  return r;
}
export const seq = (x, y) => x.d === y.d && eq(x.a, y.a) && eq(x.b, y.b);
/* 유리수이면 분수, 아니면 null */
export const stoQ = x => (x.b.n === 0n ? x.a : null);
export const sval = x => Number(x.a.n) / Number(x.a.d) + (Number(x.b.n) / Number(x.b.d)) * Math.sqrt(Number(x.d));

/* ---------- 정수 n제곱근 ---------- */
/* x ≥ 0 의 n제곱근 정수 부분 */
export function iroot(x, n) {
  x = BigInt(x); n = BigInt(n);
  if (x < 0n) throw new Error('음수');
  if (x < 2n) return x;
  let lo = 0n, hi = 1n;
  while (hi ** n <= x) hi *= 2n;
  while (hi - lo > 1n) { const mid = (lo + hi) / 2n; if (mid ** n <= x) lo = mid; else hi = mid; }
  return lo;
}
/* 정수 x의 실수 n제곱근이 정수이면 그 값(홀수 n은 음수도), 아니면 null */
export function exactRoot(x, n) {
  x = BigInt(x); n = BigInt(n);
  if (x < 0n) { if (n % 2n === 0n) return null; const r = exactRoot(-x, n); return r === null ? null : -r; }
  const r = iroot(x, n);
  return r ** n === x ? r : null;
}
