/* 지침서 시험용 정확한 계산 도구: BigInt 분수와 유리수 계수 다항식.
   다항식은 계수 배열(0차부터). 공식·연습 답을 기억이 아니라 계산으로 확인하려고 쓴다. */
/* ---------- 정확한 분수 ---------- */
export const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('0으로 나눔');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
export const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
export const div = (a, b) => Q(a.n * b.d, a.d * b.n);
export const eq = (a, b) => a.n === b.n && a.d === b.d;
export const neg = a => Q(-a.n, a.d);
export const qpow = (a, k) => { let r = Q(1); for (let i = 0; i < k; i++) r = mul(r, a); return r; };
export const qabs = a => (a.n < 0n ? neg(a) : a);
export const show = a => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);
export const fact = k => { let r = 1n; for (let i = 2n; i <= BigInt(k); i++) r *= i; return r; };

/* ---------- 다항식: 계수 배열, 0차부터 ---------- */
export const P = (...cs) => cs.map(c => (typeof c === 'object' ? c : Q(c)));
export const trim = p => { const r = p.slice(); while (r.length > 1 && r[r.length - 1].n === 0n) r.pop(); return r; };
export function padd(p, q) {
  const r = [];
  for (let i = 0; i < Math.max(p.length, q.length); i++) r.push(add(p[i] || Q(0), q[i] || Q(0)));
  return trim(r);
}
export const pscale = (p, c) => trim(p.map(x => mul(x, c)));
export const psub = (p, q) => padd(p, pscale(q, Q(-1)));
export function pmul(p, q) {
  const r = Array.from({ length: p.length + q.length - 1 }, () => Q(0));
  p.forEach((a, i) => q.forEach((b, j) => { r[i + j] = add(r[i + j], mul(a, b)); }));
  return trim(r);
}
export const ppow = (p, k) => { let r = P(1); for (let i = 0; i < k; i++) r = pmul(r, p); return r; };
export const lin = r => P(neg(r), 1); /* x - r */
export function pval(p, x) { let r = Q(0); for (let i = p.length - 1; i >= 0; i--) r = add(mul(r, x), p[i]); return r; }
export const pder = p => trim(p.slice(1).map((c, i) => mul(c, Q(i + 1))).concat(p.length === 1 ? [Q(0)] : []));
export function pint(p, a, b) { /* ∫_a^b p(x) dx */
  const F = [Q(0), ...p.map((c, i) => div(c, Q(i + 1)))];
  return sub(pval(F, b), pval(F, a));
}
export const peq = (p, q) => { const r = psub(p, q); return r.length === 1 && r[0].n === 0n; };

/* ---------- 극한용: (x-a)로 나누기 ---------- */
/* p(a)=0일 때 p(x)=(x-a)q(x)의 몫 q */
export function pdivRoot(p, a) {
  const n = p.length - 1; const q = new Array(Math.max(n, 1)).fill(null);
  let carry = Q(0);
  for (let i = n; i >= 1; i--) { carry = add(mul(carry, a), p[i]); q[i - 1] = carry; }
  const rem = add(mul(carry, a), p[0]);
  if (rem.n !== 0n) throw new Error('나누어떨어지지 않음');
  return trim(q.map(c => c || Q(0)));
}
/* x→a 에서 p(x)/q(x)의 극한. 공통인수 (x-a)를 지운 뒤 분모가 0이 아니면 값, 0이면 'diverge' */
export function limitAt(p, q, a) {
  let num = p, den = q;
  while (pval(den, a).n === 0n && pval(num, a).n === 0n && den.length > 1) { num = pdivRoot(num, a); den = pdivRoot(den, a); }
  if (pval(den, a).n === 0n) return 'diverge';
  return div(pval(num, a), pval(den, a));
}
/* x→∞ 에서 p(x)/q(x)의 극한: 차수 비교 */
export function limitInf(p, q) {
  const dp = trim(p).length - 1, dq = trim(q).length - 1;
  if (dp < dq) return Q(0);
  if (dp > dq) return 'diverge';
  return div(trim(p)[dp], trim(q)[dq]);
}
/* 근에서 다항식: k(x-r1)(x-r2)… */
export const fromRoots = (k, ...rs) => rs.reduce((acc, r) => pmul(acc, lin(r)), P(k));

/* ---------- 임의 계수(시드 고정) ---------- */
export function makeRng(seed = 20261212) {
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const rint = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const rq = (lo = -9, hi = 9) => Q(rint(lo, hi), rint(1, 6));
  const rqNonzero = () => { let q; do q = rq(); while (q.n === 0n); return q; };
  /* α < β 인 두 유리수 */
  const pair = () => { const a = rq(); return [a, add(a, Q(rint(1, 12), rint(1, 4)))]; };
  return { rnd, rint, rq, rqNonzero, pair };
}
export const TRIALS = 60;

/* ---------- 실근 세기: 나눗셈과 스투름 열 ---------- */
export const isZero = p => p.length === 1 && p[0].n === 0n;
const sgn = a => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
/* p = d·q + r, deg r < deg d */
export function pdivmod(p, d) {
  d = trim(d); if (isZero(d)) throw new Error('0으로 나눔');
  const dn = d.length - 1; let r = trim(p);
  const q = Array.from({ length: Math.max(r.length - dn, 1) }, () => Q(0));
  while (!isZero(r) && r.length - 1 >= dn) {
    const k = r.length - 1 - dn, c = div(r[r.length - 1], d[dn]);
    q[k] = c;
    r = psub(r, pmul(Array.from({ length: k + 1 }, (_, i) => (i === k ? c : Q(0))), d));
  }
  return [trim(q), r];
}
function sturmChain(p) {
  const chain = [trim(p), pder(p)];
  while (chain[chain.length - 1].length > 1) {
    const r = pdivmod(chain[chain.length - 2], chain[chain.length - 1])[1];
    if (isZero(r)) break;
    chain.push(pscale(r, Q(-1)));
  }
  return chain;
}
function changesAt(chain, x) {
  const s = chain.map(p => {
    const lead = sgn(p[p.length - 1]);
    if (x === Infinity) return lead;
    if (x === -Infinity) return (p.length - 1) % 2 ? -lead : lead;
    return sgn(pval(p, x));
  }).filter(v => v !== 0);
  return s.slice(1).filter((v, i) => v !== s[i]).length;
}
/* (a, b] 안의 서로 다른 실근 개수(겹근도 하나로). a 는 근이 아니어야 한다. a, b 는 Q 또는 ±Infinity */
export function countRoots(p, a = -Infinity, b = Infinity) {
  if (a !== -Infinity && pval(p, a).n === 0n) throw new Error('왼쪽 끝이 근');
  const chain = sturmChain(p);
  return changesAt(chain, a) - changesAt(chain, b);
}
/* 열린구간 (a, b) 안의 서로 다른 실근 개수 */
export function countRootsOpen(p, a, b) {
  let q = trim(p);
  while (q.length > 1 && pval(q, a).n === 0n) q = pdivRoot(q, a);
  return countRoots(q, a, b) - (pval(q, b).n === 0n ? 1 : 0);
}

/* ---------- 합성·최대공약수·유리근 ---------- */
/* p(q(x)) */
export function pcomp(p, q) { let r = P(0); for (let i = p.length - 1; i >= 0; i--) r = padd(pmul(r, q), [p[i]]); return r; }
/* 최고차항 계수 1인 최대공약수 */
export function pgcd(a, b) {
  a = trim(a); b = trim(b);
  while (!isZero(b)) [a, b] = [b, pdivmod(a, b)[1]];
  return pscale(a, div(Q(1), a[a.length - 1]));
}
/* 분자 |n| ≤ maxN, 분모 ≤ maxD 인 유리근(작은 것부터) */
export function ratRoots(p, maxN = 60, maxD = 12) {
  const seen = new Map();
  for (let d = 1; d <= maxD; d++) for (let n = -maxN * d; n <= maxN * d; n++) {
    const x = Q(n, d); const key = show(x);
    if (!seen.has(key) && pval(p, x).n === 0n) seen.set(key, x);
  }
  return [...seen.values()].sort((a, b) => (sub(a, b).n < 0n ? -1 : 1));
}
