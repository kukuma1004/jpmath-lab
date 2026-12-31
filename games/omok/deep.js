// 어려움 상대. 네 방향의 모양을 표로 외워 두고, 사와 삼으로 몰아붙이는 수순을 공격과 수비 양쪽에서 끝까지 읽는다.
import { SIZE, CELLS } from './rules.js';

const W = SIZE + 8, N = W * W, D = [1, W, W + 1, W - 1], WIN = 1e6, WON = WIN - 1000;
const at = s => ((s / SIZE | 0) + 4) * W + s % SIZE + 4, back = p => ((p / W | 0) - 4) * SIZE + p % W - 4;
const ON = new Int32Array(CELLS); for (let s = 0; s < CELLS; s++) ON[s] = at(s);

// 한 줄에서 가운데(4번)에 내 돌을 놓았을 때의 모양. 11 다섯, 10 양쪽 사, 9 한쪽 사, 8·7 열린 삼, 6 막힌 삼, 5·4 열린 둘, 3 막힌 둘, 2·1 하나
const five = L => { let n = 0; for (const v of L) { n = v === 1 ? n + 1 : 0; if (n > 4) return true; } return false; };
const memo = new Map();
function shape(L) {
  const k = L.join(''); let v = memo.get(k); if (v !== undefined) return v;
  if (five(L)) v = 11; else {
    const next = [], cnt = new Int32Array(12); let straight = 0;
    for (let i = 0; i < 9; i++) if (!L[i]) { L[i] = 1; let q = shape(L); if (q === 10) { let run = false; for (let j = 0; j < 4; j++) if (!L[j] && L[j + 1] === 1 && L[j + 2] === 1 && L[j + 3] === 1 && L[j + 4] === 1 && !L[j + 5]) run = true; if (run) straight++; } cnt[q]++; next.push(q); L[i] = 0; }
    v = cnt[11] > 1 ? 10 : cnt[11] ? 9 : straight > 1 ? 8 : straight ? 7 : cnt[10] + cnt[9] ? 6 : cnt[8] + cnt[7] > 2 ? 5 : cnt[8] + cnt[7] ? 4 : cnt[6] ? 3 : cnt[5] + cnt[4] ? 2 : cnt[3] ? 1 : 0;
  }
  memo.set(k, v); return v;
}
const TAB = [null, new Uint8Array(65536), new Uint8Array(65536)];
for (let k = 0; k < 65536; k++) for (const c of [1, 2]) { const L = [0, 0, 0, 0, 1, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) { const v = k >> i * 2 & 3; L[i < 4 ? i : i + 1] = v === 0 ? 0 : v === c ? 1 : 2; } TAB[c][k] = shape(L); }
memo.clear();

// 네 방향을 합친 모양. BAN은 흑의 삼삼.
const T5 = 11, T4O = 10, T43 = 9, T4P = 8, T4 = 7, T33 = 6, T3P = 5, T3 = 4, T2 = 3, T1 = 2, T0 = 1, BAN = 12;
const TY = [null, new Uint8Array(65536), new Uint8Array(65536)], ORD = new Int16Array(65536);
const VM = [null, new Int16Array(65536), new Int16Array(65536)], VW = [null, new Int16Array(65536), new Int16Array(65536)];
const OW = [0, 1, 4, 4, 14, 18, 16, 44, 52, 40, 0, 0];
// 서로 만 판쯤 두게 해서 얻은 모양값. 앞 줄은 내 차례일 때, 뒤 줄은 상대 차례일 때
const WM = '0 4 -1 5 3 1 6 13 16 25 0 0 0 -3 3 -1 -2 -4 31 18 30 0 0 -8 3 1 -7 9 22 18 37 -1 -1 2 10 4 2 23 28 40 1 1 8 8 8 73 72 112 1 1 12 19 74 77 113 4 4 24 78 83 119 10 10 184 183 338 29 29 180 335 27 27 84 42 42 0 0 0 -1 -2 -10 4 -4 2 25 22 38 0 0 -5 0 -6 -5 0 22 22 37 -1 -1 -3 5 1 7 25 23 45 1 1 5 1 13 72 70 116 0 0 7 15 76 70 120 4 4 26 86 83 128 10 10 183 182 336 29 29 180 334 27 27 84 42 42 0 0 0 -4 -3 -6 -4 -6 24 15 40 -1 -1 -2 -2 3 6 27 17 35 1 1 6 6 16 74 73 112 0 0 0 26 78 79 120 3 3 32 85 85 126 10 10 183 182 337 29 29 180 334 27 27 84 42 42 -1 -1 -1 1 -4 3 11 28 22 47 3 3 5 13 16 77 74 117 2 2 13 19 79 78 123 5 5 27 88 86 125 11 11 185 183 338 30 30 182 336 29 29 86 43 43 1 1 1 8 12 18 77 75 119 1 1 19 22 84 80 123 4 4 29 87 85 128 11 11 184 183 336 30 30 181 335 28 28 85 43 43 1 1 1 23 26 86 86 126 7 7 32 91 89 134 14 14 187 186 340 33 33 184 338 31 31 88 46 46 4 4 4 37 97 97 137 20 20 194 192 346 39 39 190 344 38 38 94 52 52 10 10 10 213 211 365 58 58 209 363 57 57 113 71 71 29 29 29 208 361 55 55 112 70 70 27 27 27 126 84 84 42 42 42 0 0 0 0 2 -2 2 3 6 10 25 22 43 -1 -1 -3 -3 -9 1 5 24 19 39 -1 -1 2 1 6 13 26 19 45 1 1 5 9 14 74 71 115 0 0 12 25 74 72 119 3 3 23 84 83 124 10 10 183 182 336 29 29 180 334 27 27 84 42 42 0 0 0 -3 -2 -6 -5 -1 27 16 44 -1 -1 1 -4 7 2 31 23 49 1 1 4 -2 14 72 73 118 0 0 9 19 73 82 121 3 3 30 85 82 128 9 9 183 180 336 28 28 180 334 27 27 84 41 41 -1 -1 -1 2 0 1 10 29 25 44 2 2 12 9 19 79 74 119 2 2 16 13 77 81 123 5 5 22 86 86 128 11 11 185 183 337 30 30 181 335 29 29 85 43 43 1 1 1 8 9 16 77 75 118 1 1 21 21 79 80 122 4 4 28 87 85 128 11 11 184 182 336 30 30 181 334 28 28 85 43 43 0 0 0 26 28 83 86 126 7 7 34 90 90 132 14 14 187 185 340 33 33 184 338 31 31 88 46 46 4 4 4 36 96 94 137 20 20 193 192 345 39 39 190 344 37 37 94 52 52 10 10 10 212 211 364 58 58 209 363 56 56 113 71 71 29 29 29 208 361 55 55 112 69 69 27 27 27 126 84 84 42 42 42 0 0 0 0 -3 -2 -2 -10 10 29 14 47 -2 -2 1 0 0 11 34 27 57 0 0 0 2 17 78 75 120 0 0 5 20 83 98 126 3 3 27 82 86 128 9 9 183 180 336 28 28 179 333 26 26 83 41 41 -1 -1 -1 4 4 2 9 23 25 46 2 2 6 8 24 73 75 118 1 1 10 21 80 82 121 4 4 26 88 82 128 11 11 184 182 337 30 30 181 335 28 28 85 43 43 1 1 1 7 6 19 76 75 118 1 1 7 19 78 79 124 4 4 27 87 85 127 10 10 183 182 336 29 29 180 334 28 28 84 42 42 0 0 0 5 23 83 91 126 7 7 33 89 89 132 13 13 187 185 339 32 32 183 337 31 31 87 45 45 3 3 3 36 95 94 137 20 20 193 192 345 39 39 190 343 37 37 94 52 52 10 10 10 212 210 364 58 58 209 362 56 56 113 71 71 29 29 29 207 361 54 54 111 69 69 27 27 27 126 84 84 42 42 42 -1 -1 -1 -1 5 1 5 14 28 27 47 4 4 9 17 25 77 77 119 3 3 18 20 82 77 124 6 6 29 88 87 129 13 13 186 185 338 32 32 183 336 30 30 87 45 45 3 3 3 7 12 19 78 76 120 3 3 14 26 82 81 123 6 6 30 87 86 129 12 12 185 184 337 31 31 182 336 29 29 86 44 44 2 2 2 23 25 85 85 126 9 9 31 91 88 134 15 15 188 187 341 34 34 185 339 32 32 89 47 47 5 5 5 36 98 96 138 21 21 195 193 347 40 40 192 345 39 39 96 54 54 11 11 11 214 212 365 59 59 211 364 58 58 115 73 73 30 30 30 209 363 56 56 113 71 71 29 29 29 128 86 86 43 43 43 1 1 1 1 8 11 17 78 76 119 2 2 14 22 80 79 122 5 5 27 87 85 128 11 11 185 183 337 30 30 181 335 29 29 86 43 43 1 1 1 17 24 83 82 125 8 8 30 90 89 131 14 14 188 186 339 33 33 185 338 32 32 89 46 46 4 4 4 36 96 95 138 21 21 194 193 346 40 40 191 345 38 38 95 53 53 11 11 11 213 212 365 59 59 210 364 57 57 114 72 72 30 30 30 208 362 56 56 112 70 70 28 28 28 127 85 85 43 43 43 1 1 1 1 24 27 87 86 128 11 11 34 94 92 135 17 17 191 189 343 36 36 188 341 35 35 92 50 50 7 7 7 40 100 98 141 24 24 197 196 349 43 43 194 348 41 41 98 56 56 14 14 14 216 215 368 62 62 213 367 60 60 117 75 75 33 33 33 211 365 59 59 115 73 73 31 31 31 130 88 88 46 46 46 4 4 4 4 46 106 104 147 30 30 204 202 356 49 49 200 354 48 48 105 62 62 20 20 20 223 221 375 68 68 219 373 67 67 124 81 81 39 39 39 218 371 65 65 122 80 80 38 38 38 137 94 94 52 52 52 10 10 10 10 242 240 394 87 87 238 392 86 86 142 100 100 58 58 58 237 390 84 84 141 99 99 57 57 57 156 113 113 71 71 71 29 29 29 29 235 389 82 82 139 97 97 55 55 55 154 112 112 70 70 70 27 27 27 27 169 126 126 84 84 84 42 42 42 42 0 0 0 0 0', WW = '0 3 -1 7 3 1 6 -1 6 12 0 0 3 -3 3 4 -2 2 8 4 13 -1 -1 -2 5 3 -4 13 8 4 20 0 0 -1 9 12 1 10 11 21 1 1 8 4 8 17 17 73 0 0 5 11 18 20 73 0 0 21 21 27 78 6 6 23 21 133 9 9 21 131 8 8 55 27 27 0 0 0 -4 -1 -10 4 0 3 9 6 21 -1 -1 -3 -4 -2 -3 5 4 7 17 -1 -1 1 8 4 12 13 8 23 1 1 3 5 10 20 17 77 0 0 2 14 26 18 74 -1 -1 17 25 24 85 6 6 23 21 132 8 8 20 131 7 7 54 27 27 -1 -1 -1 -1 0 -4 -4 1 9 6 21 -1 -1 3 5 3 1 14 13 20 1 1 5 -5 11 19 21 74 0 0 -6 16 27 19 76 0 0 20 24 28 83 6 6 21 23 132 8 8 20 132 7 7 54 27 27 0 0 0 7 4 6 8 13 13 30 3 3 9 12 12 21 22 80 2 2 6 14 26 22 79 1 1 22 30 28 85 8 8 25 23 133 10 10 22 133 9 9 56 29 29 1 1 1 7 6 12 22 21 79 1 1 8 10 22 19 78 0 0 23 28 26 86 7 7 23 22 133 9 9 21 133 8 8 55 28 28 0 0 0 5 13 23 21 80 0 0 19 27 29 86 6 6 22 22 133 9 9 20 132 8 8 55 27 27 0 0 0 23 34 33 91 13 13 29 27 139 15 15 27 138 14 14 61 34 34 6 6 6 31 30 142 17 17 29 141 16 16 63 36 36 9 9 9 28 139 15 15 62 35 35 8 8 8 82 55 55 27 27 27 0 0 0 0 -8 -3 -8 -2 -13 8 8 5 21 -2 -2 -2 -5 -1 1 4 8 6 21 -2 -2 -3 -1 6 3 9 6 23 0 0 3 8 9 21 18 78 -1 -1 12 22 21 19 74 -1 -1 16 28 24 80 5 5 21 20 132 8 8 18 130 6 6 54 26 26 -1 -1 -1 -2 0 -5 -6 3 8 9 25 -1 -1 -1 2 5 4 14 5 26 0 0 2 4 13 20 18 81 -1 -1 4 18 24 28 80 -1 -1 14 29 25 85 5 5 22 20 134 8 8 20 132 7 7 54 26 26 -1 -1 -1 1 3 -7 8 15 8 24 2 2 9 5 15 25 23 81 1 1 1 12 25 21 81 1 1 19 31 27 88 7 7 24 21 134 10 10 21 133 8 8 56 28 28 1 1 1 5 7 10 21 21 80 0 0 5 11 22 17 79 0 0 19 29 27 85 6 6 23 21 133 9 9 20 132 7 7 55 27 27 0 0 0 2 11 23 20 78 -1 -1 17 23 26 86 6 6 22 21 132 8 8 19 132 7 7 54 27 27 -1 -1 -1 25 34 32 91 12 12 28 27 139 15 15 26 138 13 13 61 33 33 6 6 6 30 29 141 17 17 28 140 16 16 63 36 36 8 8 8 27 139 15 15 62 34 34 7 7 7 82 54 54 27 27 27 -1 -1 -1 -1 -4 0 -4 -13 6 17 13 29 -1 -1 0 2 -5 6 15 21 36 1 1 -3 1 11 23 25 85 0 0 2 13 32 45 83 -1 -1 13 28 29 86 6 6 24 19 137 8 8 18 133 7 7 54 26 26 -1 -1 -1 3 4 -1 14 13 14 28 2 2 3 7 17 20 21 79 1 1 -2 13 19 22 80 1 1 12 27 25 86 7 7 23 22 134 10 10 21 133 9 9 56 28 28 1 1 1 2 2 16 21 20 80 0 0 5 11 20 20 81 0 0 15 26 27 86 6 6 22 21 133 9 9 20 131 8 8 55 27 27 0 0 0 7 5 21 15 78 -1 -1 16 27 24 87 6 6 21 21 133 8 8 20 132 7 7 54 27 27 0 0 0 24 33 33 91 12 12 28 28 139 15 15 26 138 14 14 61 33 33 6 6 6 31 30 141 17 17 28 140 16 16 63 36 36 8 8 8 27 139 15 15 62 35 35 7 7 7 82 54 54 27 27 27 0 0 0 0 5 3 1 14 16 14 28 4 4 8 12 18 24 23 81 3 3 5 14 22 20 81 3 3 19 32 31 87 9 9 25 25 136 12 12 23 134 11 11 58 30 30 3 3 3 7 6 13 24 22 81 2 2 3 16 21 23 83 2 2 21 29 28 87 8 8 25 23 135 11 11 22 134 10 10 57 29 29 2 2 2 4 13 23 21 80 1 1 19 29 27 86 8 8 24 23 135 10 10 22 134 9 9 56 29 29 1 1 1 24 36 34 93 14 14 30 30 141 17 17 28 140 15 15 63 35 35 8 8 8 33 32 143 19 19 30 142 18 18 65 38 38 10 10 10 29 141 17 17 64 36 36 9 9 9 84 56 56 29 29 29 1 1 1 1 6 5 12 23 22 80 1 1 5 12 22 22 79 1 1 18 29 28 86 7 7 23 22 134 10 10 21 133 8 8 56 28 28 1 1 1 4 13 21 21 79 0 0 17 29 27 85 7 7 23 21 134 9 9 21 132 8 8 55 28 28 0 0 0 24 35 33 92 13 13 29 28 140 16 16 27 139 14 14 62 34 34 7 7 7 31 30 142 18 18 29 141 17 17 64 37 37 9 9 9 28 140 16 16 63 35 35 8 8 8 83 55 55 28 28 28 0 0 0 0 1 9 20 20 78 0 0 17 29 27 85 6 6 22 22 133 9 9 20 132 8 8 55 27 27 0 0 0 24 34 33 91 13 13 29 28 139 15 15 27 138 14 14 61 34 34 6 6 6 31 30 142 17 17 29 141 16 16 63 36 36 9 9 9 28 139 15 15 62 35 35 8 8 8 82 55 55 27 27 27 0 0 0 0 30 41 40 98 19 19 35 34 146 22 22 33 145 20 20 68 40 40 13 13 13 38 36 148 24 24 35 147 23 23 70 43 43 15 15 15 34 146 22 22 69 41 41 14 14 14 89 61 61 34 34 34 6 6 6 6 40 39 150 26 26 38 149 25 25 72 45 45 17 17 17 36 148 24 24 71 44 44 16 16 16 91 63 63 36 36 36 9 9 9 9 35 147 23 23 70 43 43 15 15 15 90 62 62 35 35 35 8 8 8 8 109 82 82 55 55 55 27 27 27 27 0 0 0 0 0';
{ const id = new Map(), wm = WM.split(' '), ww = WW.split(' ');
  for (let k = 0; k < 65536; k++) { const a = [k & 15, k >> 4 & 15, k >> 8 & 15, k >> 12].sort((x, y) => x - y); if (a[3] > 11) continue; const q = a.join(); if (!id.has(q)) id.set(q, id.size); const i = id.get(q), n = new Int32Array(12); for (const v of a) n[v]++; const th = n[7] + n[8], fo = n[9], lo = n[4] + n[5] + n[6];
    const t = n[11] ? T5 : n[10] || fo > 1 ? T4O : fo && th ? T43 : fo ? (lo ? T4P : T4) : th > 1 ? T33 : th ? (lo ? T3P : T3) : lo > 1 ? T2 : a[3] ? T1 : T0, ban = !n[11] && th > 1;
    TY[1][k] = ban ? BAN : t; TY[2][k] = t; VM[2][k] = +wm[i]; VW[2][k] = +ww[i]; if (!ban) { VM[1][k] = +wm[i]; VW[1][k] = +ww[i]; } ORD[k] = OW[a[0]] + OW[a[1]] + OW[a[2]] + OW[a[3]] + [0, 0, 0, 14, 0, 26, 70, 0, 20, 200, 400, 900][t]; } }

const Z1 = new Int32Array(3 * N), Z2 = new Int32Array(3 * N); { let s = 88172645; const r = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return s | 0; }; for (let i = 0; i < 3 * N; i++) { Z1[i] = r(); Z2[i] = r(); } }
const cell = new Uint8Array(N), KEY = new Uint16Array(4 * N), CODE = [null, new Uint16Array(N), new Uint16Array(N)], TP = [null, new Uint8Array(N), new Uint8Array(N)], CNT = [null, new Int32Array(16), new Int32Array(16)];
const C1 = CODE[1], C2 = CODE[2], P1 = TP[1], P2 = TP[2], K1 = CNT[1], K2 = CNT[2], TA1 = TAB[1], TA2 = TAB[2], TY1 = TY[1], TY2 = TY[2], VM1 = VM[1], VM2 = VM[2], VW1 = VW[1], VW2 = VW[2];
let m1 = 0, w1 = 0, m2 = 0, w2 = 0, h1 = 0, h2 = 0, stones = 0;
const SHL = new Int32Array(9), DK = new Int32Array(36); for (let k = -4; k <= 4; k++) { SHL[k + 4] = k ? (k > 0 ? 4 - k : 3 - k) * 2 : 0; for (let d = 0; d < 4; d++) DK[d * 9 + k + 4] = D[d] * k; }   // 이웃 t에서 본 놓은 돌의 자리

function flip(p, c) {                                                  // 돌을 놓거나 들어낸 뒤 둘레의 모양을 고친다
  for (let d = 0; d < 4; d++) { const kd = d * N, nd = d * 4, mask = ~(15 << nd);
    for (let k = 0; k < 9; k++) { if (k === 4) continue; const t = p + DK[d * 9 + k], key = KEY[kd + t] ^= c << SHL[k]; if (cell[t]) continue;
      const a = C1[t], na = a & mask | TA1[key] << nd; if (a !== na) { C1[t] = na; m1 += VM1[na] - VM1[a]; w1 += VW1[na] - VW1[a]; const u = P1[t], v = TY1[na]; if (u !== v) { K1[u]--; K1[v]++; P1[t] = v; } }
      const b = C2[t], nb = b & mask | TA2[key] << nd; if (b !== nb) { C2[t] = nb; m2 += VM2[nb] - VM2[b]; w2 += VW2[nb] - VW2[b]; const u = P2[t], v = TY2[nb]; if (u !== v) { K2[u]--; K2[v]++; P2[t] = v; } } } }
}
function put(p, c) { const a = C1[p], b = C2[p]; m1 -= VM1[a]; w1 -= VW1[a]; m2 -= VM2[b]; w2 -= VW2[b]; K1[P1[p]]--; K2[P2[p]]--; P1[p] = P2[p] = 0; cell[p] = c; h1 ^= Z1[c * N + p]; h2 ^= Z2[c * N + p]; stones++; flip(p, c); }
function lift(p, c) { cell[p] = 0; h1 ^= Z1[c * N + p]; h2 ^= Z2[c * N + p]; stones--; flip(p, c); fresh(p); }
function fresh(p) { let a = 0, b = 0; for (let d = 0; d < 4; d++) { const key = KEY[d * N + p]; a |= TA1[key] << d * 4; b |= TA2[key] << d * 4; } C1[p] = a; C2[p] = b; m1 += VM1[a]; w1 += VW1[a]; m2 += VM2[b]; w2 += VW2[b]; K1[P1[p] = TY1[a]]++; K2[P2[p] = TY2[b]]++; }
export function setup(b) {
  cell.fill(3); KEY.fill(0); C1.fill(0); C2.fill(0); P1.fill(0); P2.fill(0); K1.fill(0); K2.fill(0); m1 = w1 = m2 = w2 = h1 = h2 = stones = 0; for (const p of ON) cell[p] = 0;
  for (const p of ON) for (let d = 0; d < 4; d++) { let key = 0; for (let k = 1; k <= 4; k++) { if (cell[p - D[d] * k] === 3) key |= 3 << (4 - k) * 2; if (cell[p + D[d] * k] === 3) key |= 3 << (3 + k) * 2; } KEY[d * N + p] = key; }
  for (const p of ON) fresh(p); for (let s = 0; s < CELLS; s++) if (b[s]) put(ON[s], b[s]);
}

// 외워 둔 자리
const TB = 19, TM = (1 << TB) - 1, tk = new Int32Array(1 << TB), tv = new Int32Array(1 << TB), td = new Int32Array(1 << TB);   // td: 수(10) 깊이(8) 종류(2)
const VB = 17, VMK = (1 << VB) - 1, vk = new Int32Array(1 << VB), vd = new Int32Array(1 << VB);
const hist = [null, new Int32Array(N), new Int32Array(N)], kill = new Int32Array(256), OUT = {};
let nodes = 0, end = 0, cap = 0, vleft = 0, sharp = true, salt = 0;
const pulse = () => { if ((++nodes & 511) === 0 && now() > end || nodes > cap) throw OUT; }, now = () => performance.now();

const find = (c, t, from = 0) => { const P = TP[c]; for (let i = from; i < CELLS; i++) if (P[ON[i]] === t) return i; return -1; };
// 사만 이어서 이기는 수순. 이기면 첫 수, 아니면 0. 상대에게 다섯 자리가 없을 때 부른다(있으면 막으면서 사가 되는 수만)
const vb = Array.from({ length: 64 }, () => new Int32Array(CELLS));
let vlen = 0;
function vcf(c, dep) {
  const K = CNT[c], o = 3 - c, KO = CNT[o]; if (K[T5]) { vlen = 1; return ON[find(c, T5)]; }
  let only = 0; if (KO[T5]) { if (KO[T5] > 1) return 0; only = ON[find(o, T5)]; } else if (K[T4O]) { vlen = 3; return ON[find(c, T4O)]; }
  if (!(K[T43] + K[T4P] + K[T4] + (only ? K[T4O] : 0)) || dep > 30 || vleft <= 0) return 0;
  const hi = (h1 ^ c * 0x5bd1e995) & VMK; if (vk[hi] === (h2 ^ c) && vd[hi] >= 30 - dep) return 0;
  const P = TP[c], C = CODE[c], M = vb[dep]; let n = 0;
  if (only) { const t = P[only]; if (t >= T4 && t <= T4O) M[n++] = only; }
  else for (const q of [T43, T4P, T4]) if (K[q]) for (let i = 0; i < CELLS; i++) if (P[ON[i]] === q) M[n++] = ON[i];
  for (let i = 0; i < n; i++) { const p = M[i]; vleft--; pulse(); put(p, c); let ok = 0;
    try { if (!KO[T5]) { if (K[T5] > 1) { ok = 1; vlen = 2; } else { let e = 0; for (let d = 0; d < 4 && !e; d++) for (let k = 0; k < 9; k++) { const t = p + DK[d * 9 + k]; if (!cell[t] && P[t] === T5) { e = t; break; } } if (e) { if (o === 1 && P1[e] === BAN) { ok = 1; vlen = 2; } else { put(e, o); try { ok = vcf(c, dep + 1); } finally { lift(e, o); } vlen += 1; } } } } } finally { lift(p, c); }
    if (ok) { vlen++; return p; } if (vleft <= 0) return 0; }
  vk[hi] = h2 ^ c; vd[hi] = 30 - dep; return 0;
}
const still = c => c === 1 ? m1 - w2 : m2 - w1;

const mb = Array.from({ length: 128 }, () => new Int32Array(CELLS)), sb = Array.from({ length: 128 }, () => new Int32Array(CELLS));
function guards(c, M) {                                                // 상대가 다음에 양쪽 사를 만들려 할 때 막는 자리와 내 사
  const o = 3 - c, P = TP[o], C = CODE[o], mine = TP[c]; let n = 0; mark++;
  const add = p => { if (seen[p] !== mark && !cell[p] && !(c === 1 && P1[p] === BAN)) { seen[p] = mark; M[n++] = p; } };
  for (let i = 0; i < CELLS; i++) { const p = ON[i]; if (P[p] === T4O) { const q = C[p]; add(p); for (let d = 0; d < 4; d++) if ((q >> d * 4 & 15) >= 9) for (let k = 0; k < 9; k++) { const t = p + DK[d * 9 + k]; if (!cell[t] && (C[t] >> d * 4 & 15) >= 9) add(t); } } if (mine[p] >= T4 && mine[p] <= T43) add(p); }
  return n;
}
const seen = new Int32Array(N); let mark = 0;

function ab(c, d, al, be, ply) {
  pulse(); const o = 3 - c, K = CNT[c], KO = CNT[o], win = WIN - ply; if (K[T5]) return win - 1; if (stones >= CELLS) return 0;
  if (KO[T5]) { if (KO[T5] > 1) return 2 - win; const e = ON[find(o, T5)]; if (c === 1 && P1[e] === BAN) return 2 - win; if (ply > 100) return still(c); put(e, c); try { return -ab(o, d, -be, -al, ply + 1); } finally { lift(e, c); } }
  if (K[T4O]) return win - 3; if (win - 5 <= al) return win - 5;
  const i0 = (h1 ^ c * 0x5bd1e995) & TM, kk = h2 ^ c ^ salt; let tm = 0;
  if (tk[i0] === kk) { const x = td[i0], b = x >> 18 & 3; tm = x & 1023; let v = tv[i0]; if (v > WON) v -= ply; else if (v < -WON) v += ply; if ((x >> 10 & 255) - 20 >= d || Math.abs(v) > WON && (b === 0 || v > 0 && b === 1 || v < 0 && b === 2)) { if (b === 0 || b === 1 && v >= be || b === 2 && v <= al) return v; } }
  const guard = KO[T4O] > 0;
  if (sharp && K[T43] + K[T4P] + K[T4]) { vleft = d > 2 ? 400 : d > 0 ? 160 : 60; const p = vcf(c, 0); if (p) { const v = win - vlen; store(i0, kk, v, p, 60, 1, ply); return v; } }
  if (d <= 0 && (!guard || d < -5) || ply > 110) return still(c);
  const M = mb[ply], S = sb[ply]; let n = 0; const Co = CODE[c], Cx = CODE[o], H = hist[c], ka = kill[ply * 2], kb = kill[ply * 2 + 1];
  if (guard) { n = guards(c, M); if (!n) return 4 - win; for (let i = 0; i < n; i++) { const p = M[i]; S[i] = p === tm ? 1e9 : (ORD[Co[p]] * 5 + ORD[Cx[p]] * 4) * 8 + Math.min(H[p], 1500); } }
  else { for (let i = 0; i < CELLS; i++) { const p = ON[i]; if (cell[p] || c === 1 && P1[p] === BAN) continue; const v = ORD[Co[p]] * 5 + ORD[Cx[p]] * 4; if (v < 24 && p !== tm) continue; M[n] = p; S[n++] = p === tm ? 1e9 : v * 8 + Math.min(H[p], 1500) + (p === ka ? 700 : p === kb ? 500 : 0); } if (!n) return still(c); }
  const wide = guard ? n : Math.min(n, d > 6 ? 26 : d > 3 ? 20 : 14); let best = -WIN, bp = 0; const al0 = al;
  for (let i = 0; i < wide; i++) {
    let j = i; for (let k = i + 1; k < n; k++) if (S[k] > S[j]) j = k; const p = M[j]; M[j] = M[i]; S[j] = S[i]; M[i] = p;
    const type = TP[c][p], hot = type >= T33 || type === T3 || type === T3P, nd = guard && n < 7 ? d - (d > 0 ? .5 : 1) : d - 1; let v; put(p, c);
    try {
      if (!i) v = -ab(o, nd, -be, -al, ply + 1);
      else { const r = !guard && !hot && d >= 2 && i > 2 ? (i > 9 && d > 4 ? 2 : 1) : 0; v = -ab(o, nd - r, -al - 1, -al, ply + 1); if (r && v > al) v = -ab(o, nd, -al - 1, -al, ply + 1); if (v > al && v < be) v = -ab(o, nd, -be, -al, ply + 1); }
    } finally { lift(p, c); }
    if (v > best) { best = v; bp = p; } if (v > al) al = v;
    if (al >= be) { if (H[p] < 1e6) H[p] += Math.max(1, d * d | 0); if (kill[ply * 2] !== p) { kill[ply * 2 + 1] = kill[ply * 2]; kill[ply * 2] = p; } break; }
  }
  store(i0, kk, best, bp, d, best >= be ? 1 : best <= al0 ? 2 : 0, ply); return best;
}
function store(i, k, v, p, d, b, ply) { if (v > WON) v += ply; else if (v < -WON) v -= ply; tk[i] = k; tv[i] = v; td[i] = p | Math.max(0, Math.min(255, Math.floor(d) + 20)) << 10 | b << 18; }

const beside = p => { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const v = cell[p + y * W + x]; if (v === 1 || v === 2) return true; } return false; };      // 놓인 돌에서 두 칸 안
// 한 수를 생각하는 일감. run(ms)를 여러 번 나누어 불러도 외워 둔 자리 덕분에 이어서 읽는다
export function thinker(board, me, { ms = 1800, max = 1e9, depth = 40, slack = 0, loose = 0, read = true, rand = Math.random } = {}) {
  setup(board); const o = 3 - me, info = { depth: 0, score: 0, nodes: 0, why: '' }; let list = null, best = -1, d = 1, spent = 0, done = false, order = [];
  sharp = read; salt = read ? 0 : 0x3c6ef372; hist[1].fill(0); hist[2].fill(0); kill.fill(0);
  const finish = (p, why, sc = 0) => { done = true; best = p; info.why = why; info.score = sc; };
  if (!stones) finish(at(CELLS >> 1), 'first');
  else if (CNT[me][T5]) finish(ON[find(me, T5)], 'five', WIN);
  else if (CNT[o][T5]) { let e = ON[find(o, T5)]; if (me === 1 && P1[e] === BAN) e = -1; if (e >= 0) finish(e, 'block'); }
  else if (CNT[me][T4O]) finish(ON[find(me, T4O)], 'open4', WIN);
  if (!done) { const Co = CODE[me], Cx = CODE[o], M = new Int32Array(CELLS); let n = 0; if (CNT[o][T4O] && !CNT[o][T5]) n = guards(me, M); if (!n) for (const p of ON) if (!cell[p] && !(me === 1 && P1[p] === BAN)) M[n++] = p;
    list = Array.from(M.subarray(0, n), p => ({ p, v: ORD[Co[p]] * 5 + ORD[Cx[p]] * 4 + rand() * 4 })).sort((x, y) => y.v - x.v); if (!list.length) finish(-1, 'none'); else { const near = list.filter(m => beside(m.p)); if (near.length) list = near; list.length = Math.min(list.length, 40); best = list[0].p; if (list.length === 1) finish(best, 'only'); } }
  let early = Math.max(slack, stones < 8 ? 10 : 0), i = 0, al = -WIN, cur = [], bs = -1, tried = false;
  return { info, get best() { return best < 0 ? -1 : back(best); }, get done() { return done; },
    run(slice) { if (done) return true; const t0 = now(); end = t0 + Math.min(slice, ms - spent); nodes = 0; cap = max - info.nodes; 
      try {
        if (!tried && read) { vleft = 60000; const p = vcf(me, 0); tried = true; if (p) finish(p, 'vcf', WIN - vlen); }
        for (; !done && d <= depth; d++) {
          for (; i < list.length; i++) { const m = list[i]; put(m.p, me); let v; try { if (!i) v = -ab(o, d - 1, -WIN, WIN, 1); else { const a = al - early; v = -ab(o, d - 1 - (i > 8 && d > 4 ? 1 : 0), -a - 1, -a, 1); if (v > a) v = -ab(o, d - 1, -WIN, -a, 1); } } finally { lift(m.p, me); }
            cur.push({ p: m.p, v }); if (v > al) { al = v; bs = m.p; if (i || v > info.score - 30) best = bs; } }
          info.depth = d; info.score = al; let pick = bs; if (early && !loose && Math.abs(al) < WON) { const ok = cur.filter(m => m.v >= al - early); pick = ok[rand() * ok.length | 0].p; } else if (loose && Math.abs(al) < WON) { let z = 0, q = 0; const e = cur.map(m => (z += q = Math.exp((m.v - al) / loose), q)); let r = rand() * z; pick = cur[Math.max(0, e.findIndex(x => (r -= x) <= 0))].p; } best = pick; const rank = new Map(cur.map((m, k) => [m.p, m.v - k * 1e-3])); list.sort((x, y) => rank.get(y.p) - rank.get(x.p)); const w = list.findIndex(m => m.p === bs); list.unshift(...list.splice(w, 1)); i = 0; cur = [];
          if (Math.abs(al) > WON) { if (al > 0) done = true; else { const live = list.filter(m => rank.get(m.p) > -WON); if (!live.length) done = true; } } al = -WIN;
          if (spent + now() - t0 > ms * .6) done = true;
        }
        done = true;
      } catch (e) { if (e !== OUT) throw e; }
      info.nodes += nodes; spent += now() - t0; if (spent >= ms - 1 || info.nodes >= max) done = true; return done; } };
}
// 한 번에 끝까지 생각하기. 화면을 그리는 쪽에서 직접 부를 때는 조각조각 나누어 생각한다
export function deep(board, me, opt) { const t = thinker(board, me, opt); while (!t.run(1e9)); return t.best; }
export async function deepSoft(board, me, opt) { const t = thinker(board, me, opt); while (!t.run(24)) await new Promise(r => setTimeout(r, 4)); return t.best; }
