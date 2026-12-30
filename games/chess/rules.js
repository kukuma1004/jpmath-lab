// 체스 규칙. 화면을 모른다. 칸 번호 = 줄*8+칸 (a1=0, h8=63). 백은 +, 흑은 −. 폰1 나이트2 비숍3 룩4 퀸5 킹6
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const f = s => s & 7, r = s => s >> 3, KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], DG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ST = [[1, 0], [-1, 0], [0, 1], [0, -1]], ALL = [...DG, ...ST];
const step = (list, slide) => Array.from({ length: 64 }, (_, s) => list.map(([dx, dy]) => { const o = []; let x = f(s) + dx, y = r(s) + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { o.push(y * 8 + x); if (!slide) break; x += dx; y += dy; } return o; }).filter(o => o.length));
const TN = step(KN).map(a => a.flat()), TK = step(ALL).map(a => a.flat()), TB = step(DG, 1), TR = step(ST, 1);
export const name = s => 'abcdefgh'[f(s)] + (r(s) + 1), sq = n => (n.charCodeAt(1) - 49) * 8 + n.charCodeAt(0) - 97;
const CH = '.PNBRQK';

export function fromFen(fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') {
  const [a, t, c, e, h] = fen.split(' '), b = new Int8Array(64); let y = 7, x = 0;
  for (const k of a) { if (k === '/') { y--; x = 0; } else if (+k) x += +k; else { const p = CH.indexOf(k.toUpperCase()); b[y * 8 + x++] = k < 'a' ? p : -p; } }
  const g = { b, turn: t === 'w' ? 1 : -1, cas: (c.includes('K') ? 1 : 0) | (c.includes('Q') ? 2 : 0) | (c.includes('k') ? 4 : 0) | (c.includes('q') ? 8 : 0), ep: e && e !== '-' ? sq(e) : -1, half: +h || 0, king: [b.indexOf(6), b.indexOf(-6)], log: [], seen: [] };
  g.seen.push(key(g)); return g;
}
export function fen(g) { let o = ''; for (let y = 7; y >= 0; y--) { let n = 0; for (let x = 0; x < 8; x++) { const p = g.b[y * 8 + x]; if (!p) n++; else { if (n) o += n; n = 0; o += p > 0 ? CH[p] : CH[-p].toLowerCase(); } } if (n) o += n; if (y) o += '/'; } return `${o} ${g.turn > 0 ? 'w' : 'b'} ${['K', 'Q', 'k', 'q'].filter((_, i) => g.cas >> i & 1).join('') || '-'} ${g.ep < 0 ? '-' : name(g.ep)} ${g.half} 1`; }
// 같은 국면인지: 앙파상은 실제로 잡을 수 있을 때만 다른 국면이다
function key(g) { let e = -1; if (g.ep >= 0) for (const m of legal(g)) if (m.ep) e = g.ep; return g.b.join() + g.turn + g.cas + e; }

export function attacked(b, s, by) {                 // s 칸을 by 편이 노리나
  for (const t of TN[s]) if (b[t] === by * N) return true;
  for (const t of TK[s]) if (b[t] === by * K) return true;
  const y = r(s) - by; if (y >= 0 && y < 8) { if (f(s) > 0 && b[y * 8 + f(s) - 1] === by * P) return true; if (f(s) < 7 && b[y * 8 + f(s) + 1] === by * P) return true; }
  for (const L of TB[s]) for (const t of L) if (b[t]) { if (b[t] === by * B || b[t] === by * Q) return true; break; }
  for (const L of TR[s]) for (const t of L) if (b[t]) { if (b[t] === by * R || b[t] === by * Q) return true; break; }
  return false;
}
export function attackers(b, s, by) { const o = []; for (let t = 0; t < 64; t++) if (b[t] * by > 0) { const p = b[t]; b[t] = 0; const was = attacked(b, s, by); b[t] = p; if (was || attacked(b, s, by)) { const one = new Int8Array(b); for (let u = 0; u < 64; u++) if (u !== t && one[u] * by > 0) one[u] = -by * P; if (attacked(one, s, by)) o.push(t); } } return o; }
export const inCheck = (g, side = g.turn) => attacked(g.b, g.king[side > 0 ? 0 : 1], -side);

export function pseudo(g, capOnly = false) {
  const { b, turn: t } = g, o = [], add = (a, z, x) => o.push({ a, z, p: b[a], x: b[z], ...x });
  for (let s = 0; s < 64; s++) {
    const p = b[s] * t; if (p <= 0) continue;
    if (p === P) {
      const y = r(s) + t, up = s + 8 * t, last = y === 0 || y === 7, put = (z, x) => { if (last) for (const pr of [Q, R, B, N]) add(s, z, { ...x, pr }); else add(s, z, x); };
      if (!b[up] && (!capOnly || last)) { put(up); if (!last && r(s) === (t > 0 ? 1 : 6) && !b[up + 8 * t] && !capOnly) add(s, up + 8 * t, { two: 1 }); }
      for (const d of [-1, 1]) { const x = f(s) + d; if (x < 0 || x > 7) continue; const z = y * 8 + x; if (b[z] * t < 0) put(z); else if (z === g.ep) add(s, z, { ep: 1, x: -t }); }
    } else if (p === N || p === K) { for (const z of (p === N ? TN : TK)[s]) if (b[z] * t <= 0 && (!capOnly || b[z])) add(s, z); }
    else for (const T of p === B ? [TB] : p === R ? [TR] : [TB, TR]) for (const L of T[s]) for (const z of L) { if (b[z] * t > 0) break; if (!capOnly || b[z]) add(s, z); if (b[z]) break; }
  }
  if (!capOnly) { const k = t > 0 ? 4 : 60, bits = t > 0 ? 0 : 2;
    if (b[k] === t * K && !attacked(b, k, -t)) {
      if (g.cas >> bits & 1 && !b[k + 1] && !b[k + 2] && b[k + 3] === t * R && !attacked(b, k + 1, -t)) add(k, k + 2, { cs: 1 });
      if (g.cas >> bits + 1 & 1 && !b[k - 1] && !b[k - 2] && !b[k - 3] && b[k - 4] === t * R && !attacked(b, k - 1, -t)) add(k, k - 2, { cs: 2 });
    } }
  return o;
}
const RIGHT = new Uint8Array(64).fill(15); RIGHT[0] = 13; RIGHT[7] = 14; RIGHT[4] = 12; RIGHT[56] = 7; RIGHT[63] = 11; RIGHT[60] = 3;
export function make(g, m) {
  const { b, turn: t } = g; m.u = [g.cas, g.ep, g.half];
  b[m.a] = 0; b[m.z] = m.pr ? t * m.pr : m.p; if (m.ep) b[m.z - 8 * t] = 0;
  if (m.cs) { const [x, z] = m.cs === 1 ? [m.z + 1, m.z - 1] : [m.z - 2, m.z + 1]; b[x] = 0; b[z] = t * R; }
  if (m.p === t * K) g.king[t > 0 ? 0 : 1] = m.z;
  g.cas &= RIGHT[m.a] & RIGHT[m.z]; g.ep = m.two ? m.a + 8 * t : -1; g.half = m.x || m.p === t * P ? 0 : g.half + 1; g.turn = -t;
}
export function unmake(g, m) {
  const { b } = g, t = -g.turn; g.turn = t; [g.cas, g.ep, g.half] = m.u;
  b[m.a] = m.p; b[m.z] = m.ep ? 0 : m.x; if (m.ep) b[m.z - 8 * t] = -t;
  if (m.cs) { const [x, z] = m.cs === 1 ? [m.z + 1, m.z - 1] : [m.z - 2, m.z + 1]; b[x] = t * R; b[z] = 0; }
  if (m.p === t * K) g.king[t > 0 ? 0 : 1] = m.a;
}
export function legal(g, capOnly) { const t = g.turn; return pseudo(g, capOnly).filter(m => { make(g, m); const ok = !attacked(g.b, g.king[t > 0 ? 0 : 1], -t); unmake(g, m); return ok; }); }

export function play(g, m) { make(g, m); g.log.push(m); g.seen.push(key(g)); return m; }
export function undo(g) { const m = g.log.pop(); if (m) { g.seen.pop(); unmake(g, m); } return m; }
// 끝났나: mate 체크메이트, stale 스테일메이트, repeat 같은 국면 세 번, fifty 50수, thin 메이트할 말이 없음
export function status(g) {
  const none = !legal(g).length; if (none) return inCheck(g) ? 'mate' : 'stale';
  const n = [], cols = []; g.b.forEach((p, s) => { const a = Math.abs(p); if (p && a !== K) { n.push(a); cols.push((f(s) + r(s)) & 1); } });
  if (!n.length || (n.length === 1 && (n[0] === N || n[0] === B)) || (n.every(a => a === B) && new Set(cols).size === 1)) return 'thin';
  if (g.half >= 100) return 'fifty';
  const k = g.seen.at(-1); if (g.seen.filter(x => x === k).length >= 3) return 'repeat';
  return inCheck(g) ? 'check' : '';
}
