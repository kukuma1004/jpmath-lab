// 4·5·6부 퍼즐의 자료. 모두 이 게임을 위해 새로 만들었고, dev/check3.py가 답을 따로 풀어 견준다.
import * as R from './rules.js?v=2';
export * from './rules.js?v=2';
const range = n => [...Array(n).keys()];

// ---- 4부 ----
export const STACK = { env: [[365, 166, 24], [213, 204, -33], [191, 319, 9], [308, 250, -12], [309, 329, -30], [274, 408, -25], [430, 373, -12], [461, 313, 2], [429, 231, 1]].map(e => [...e, 168, 108]) };
export const KEY = { pin: [2, 4, 1, 3, 2], sum: 5, keys: [[3, 1, 4, 3, 2], [3, 2, 4, 1, 3], [2, 4, 1, 3, 2], [3, 1, 4, 2, 3], [3, 1, 2, 4, 3], [1, 3, 2, 4, 1]], rot: [180, 0, 0, 180, 180, 0], answer: 3 };
export const CAL = { first: 3, days: 30, sum: 153, answer: 17 };
export const calAt = d => [(CAL.first + d - 1) % 7, (CAL.first + d - 1) / 7 | 0];
export const calFits = d => { const [c] = calAt(d); return d - 8 >= 1 && d + 8 <= CAL.days && c > 0 && c < 6; };
export const STAMP = { n: 5, g: [10, 10, 40, 14, 20, 13, 20, 27, 20, 20, 26, 40, 10, 30, 26, 14, 20, 30, 40, 20, 10, 13, 40, 10, 10], sum: 139, take: 5, sol: [10, 11, 16, 21, 22] };
const near5 = (a, b) => Math.abs(a % 5 - b % 5) + Math.abs((a / 5 | 0) - (b / 5 | 0)) === 1;
export const joined = s => { if (!s.length) return false; const q = [s[0]], seen = new Set(q); while (q.length) { const c = q.pop(); for (const v of s) if (!seen.has(v) && near5(c, v)) seen.add(v), q.push(v); } return seen.size === s.length; };
export const stampSum = s => s.reduce((t, i) => t + STAMP.g[i], 0);
export const stampDone = s => s.length === STAMP.take && stampSum(s) === STAMP.sum && joined(s);
export const CHO = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ';
const CI = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18], VI = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20], FI = [1, 4, 7, 8, 16, 17, 19, 21, 22, 23, 24, 25, 26, 27];
export const CIPHER = { text: '바다로 간 누이', a: 5, b: 3 };
export const shift = (t, a, b) => [...t].map(c => { const k = c.charCodeAt(0) - 44032; if (k < 0) return c; const x = CI.indexOf(k / 588 | 0), y = VI.indexOf((k % 588) / 28 | 0), z = FI.indexOf(k % 28), m = (v, n) => (v % n + n) % n; return String.fromCharCode(44032 + CI[m(x + a, 14)] * 588 + VI[m(y + b, 10)] * 28 + (z < 0 ? 0 : FI[m(z + a, 14)])); }).join('');
export const CODED = shift(CIPHER.text, CIPHER.a, CIPHER.b);
export const PHOTO = { start: [2, 4, 0, 3, 1] };
export const ROPES = [{ P: [[4, 104], [143, 139], [204, 59], [143, 93], [60, 135], [177, 177], [80, 51], [34, 61], [236, 106]], m: 10 }, { P: [[4, 118], [87, 152], [136, 148], [167, 26], [59, 67], [204, 164], [93, 39], [69, 65], [236, 77]], m: 21 }, { P: [[4, 118], [87, 152], [136, 148], [167, 26], [59, 67], [204, 164], [93, 39], [69, 65], [236, 77]], m: 17 }, { P: [[4, 105], [164, 97], [107, 152], [43, 25], [77, 45], [118, 134], [50, 142], [66, 66], [236, 98]], m: 26 }];
export const ropeAnswer = 2;
export function ropeCurve(P) { const o = [], Q = [P[0], ...P, P.at(-1)]; for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, d] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]]; for (let k = 0; k < 14; k++) { const t = k / 14, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([f(0), f(1)]); } } o.push(P.at(-1)); return o; }
export function ropeCross(q) { const o = []; for (let i = 0; i < q.length - 1; i++) for (let j = i + 2; j < q.length - 1; j++) { const [a, b, c, d] = [q[i], q[i + 1], q[j], q[j + 1]], x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], D = x * v - y * u; if (!D) continue; const s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / D, t = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / D; if (s >= 0 && s < 1 && t >= 0 && t < 1) o.push({ i: i + s, j: j + t, p: [a[0] + x * s, a[1] + y * s] }); } return o; }
export const ropeSeq = r => { const c = ropeCross(ropeCurve(r.P)); return c.flatMap((k, n) => [[k.i, n, 0], [k.j, n, 1]]).sort((a, b) => a[0] - b[0]).map(([, n, w]) => [n, (r.m >> n & 1) === w ? 1 : 0]); };
export const TWIST = { start: [4, 3, 2, 5, 0, 8, 1, 6, 7] };
export const PARCEL = { type: [...'cscscc'], start: [1, 0, 3, 1, 0, 1], sol: [3, 0, 1, 1, 3, 3] };
export const parcelDone = r => R.parcelLoop(PARCEL.type, r) === 6;
export const PUSH = { w: 8, map: ['########', '###    #', '#     ##', '### #  #', '##     #', '#      #', '########'].join(''), goal: [14, 17, 19], me: 20, box: [13, 27, 35] };
export const DOM = { w: 6, h: 5, g: [...'340443430400121201322214110233'].map(Number), sol: [0, 1, 1, 2, 2, 3, 0, 4, 5, 6, 7, 3, 8, 4, 5, 6, 7, 9, 8, 10, 10, 11, 11, 9, 12, 12, 13, 13, 14, 14] };
export const domKey = ([a, b]) => [DOM.g[a], DOM.g[b]].sort().join('');
export const domDone = d => d.length === 15 && new Set(d.flat()).size === 30 && new Set(d.map(domKey)).size === 15;
export const TRACE = { w: 5, h: 4, g: '을꼭세다오불로번켜고쪽으지추래내고말비는', text: '고래는비추지말고내쪽으로불을꼭세번켜다오', sol: [9, 14, 19, 18, 13, 12, 17, 16, 15, 10, 11, 6, 5, 0, 1, 2, 7, 8, 3, 4] };
export const traceNear = (a, b) => near5(a, b);
export const traceDone = p => p.map(i => TRACE.g[i]).join('') === TRACE.text && new Set(p).size === 20 && p.every((v, i) => !i || near5(v, p[i - 1]));

// ---- 5부 ----
export const DRIFT = { n: 7, goal: 45, g: [...'1013011030131100112011220012001121312200010001001'].map(Number), from: [0, 2, 4, 6, 14, 20], answer: 4 };
export const SAME = { // 꼬리, 줄무늬, 등지느러미, 눈, 점. 여섯째와 열째만 똑같다
  fish: ['00000', '01101', '10210', '11001', '02110', '12101', '20011', '21200', '00211', '12101', '22010', '01200'].map(s => [...s].map(Number)), dir: [1, -1, 1, 1, -1, 1, -1, 1, 1, -1, 1, -1], pair: [5, 9] };
export const LASSO = { post: [[518, 351], [498, 413], [373, 520], [287, 511], [168, 473], [72, 392], [87, 288], [136, 136], [229, 87], [334, 85], [426, 101], [514, 238]], inn: [[257, 295], [412, 190], [175, 340], [335, 252], [425, 305]], out: [[412, 470], [189, 186], [228, 409], [488, 177], [248, 213], [380, 397]], start: [1, 4, 8], sol: [0, 5, 10] };
export const lassoSee = c => { const t = c.map(i => LASSO.post[i]); return { inn: LASSO.inn.map(p => R.inTri(t, p)), out: LASSO.out.map(p => R.inTri(t, p)) }; };
export const lassoDone = c => { const s = lassoSee(c); return s.inn.every(Boolean) && !s.out.some(Boolean); };
export const MAP = { fix: { 0: 0, 2: 2, 3: 2 }, sol: [0, 2, 2, 2, 0, 0, 1, 0, 2, 1, 0, 1, 1], adj: [[0, 1], [0, 11], [0, 12], [1, 5], [1, 9], [1, 10], [1, 11], [1, 12], [2, 6], [2, 10], [2, 9], [2, 7], [3, 4], [3, 11], [3, 10], [3, 6], [4, 11], [5, 8], [5, 9], [5, 12], [6, 10], [6, 7], [7, 9], [7, 8], [8, 9], [9, 10], [10, 11]], at: [[62, 163], [202, 150], [351, 295], [188, 409], [46, 414], [319, 48], [363, 407], [444, 219], [464, 56], [341, 185], [234, 293], [110, 294], [122, 45]],
  poly: [[[129, 123], [137, 210], [0, 260], [0, 57]], [[221, 53], [283, 124], [261, 212], [172, 232], [137, 210], [129, 123]], [[464, 339], [292, 359], [293, 245], [381, 237]], [[276, 470], [120, 470], [116, 374], [172, 336], [276, 377]], [[120, 470], [0, 470], [0, 313], [116, 374]], [[221, 0], [394, 0], [389, 107], [283, 124], [221, 53]], [[520, 363], [520, 470], [276, 470], [276, 377], [292, 359], [464, 339]], [[520, 146], [520, 363], [464, 339], [381, 237], [416, 133]], [[394, 0], [520, 0], [520, 146], [416, 133], [389, 107]], [[381, 237], [293, 245], [261, 212], [283, 124], [389, 107], [416, 133]], [[172, 232], [261, 212], [293, 245], [292, 359], [276, 377], [172, 336]], [[0, 313], [0, 260], [137, 210], [172, 232], [172, 336], [116, 374]], [[0, 0], [221, 0], [221, 53], [129, 123], [0, 57]]] };
export const mapClash = c => MAP.adj.filter(([a, b]) => c[a] >= 0 && c[a] === c[b]);
export const mapDone = c => c.every(v => v >= 0) && !mapClash(c).length;
export const REEF = { n: 6, rocks: 8, num: { 0: 1, 2: 1, 7: 1, 9: 2, 11: 1, 12: 1, 22: 4, 28: 3, 31: 2, 32: 3, 34: 1, 17: 2, 15: 2, 5: 0 }, rock: [3, 6, 16, 21, 23, 25, 26, 27] };
export const FERRY = { port: { 마을: [92, 470], 모래섬: [250, 300], 갈매기섬: [92, 150], 조개섬: [330, 510], 솔섬: [470, 330], 먼바위: [470, 110] }, from: '마을', to: '먼바위', start: 480, goal: 550,
  line: [['마을', '갈매기섬', [25, 55], 35], ['마을', '모래섬', [20, 50], 35], ['마을', '조개섬', [5, 35], 10], ['모래섬', '조개섬', [15, 45], 15], ['모래섬', '갈매기섬', [0, 30], 25], ['모래섬', '솔섬', [25, 55], 15], ['조개섬', '솔섬', [0, 30], 10], ['갈매기섬', '먼바위', [25, 55], 15], ['솔섬', '먼바위', [0, 30], 30]], sol: ['조개섬', '모래섬', '갈매기섬', '먼바위'] };
export const ROW = { n: 6, start: { x: 0, y: 5, d: 3 }, goal: 5, rock: [34, 8, 29, 19, 7, 2, 21], cards: [...'FFJRL'], answer: [0, 3, 2, 4, 1] };
export const POISE = { w: [3, 9, 11, 15], bag: 10, sol: [1, 2, 1, 2] }; // 1 자루 쪽, 2 맞은쪽
export const poiseTilt = s => s.reduce((t, k, i) => t + (k === 2 ? 1 : k === 1 ? -1 : 0) * POISE.w[i], -POISE.bag);
export const FENCE = { n: 5, num: { 0: 0, 3: 1, 4: 0, 6: 3, 7: 3, 8: 3, 12: 1, 13: 0, 15: 3, 16: 0, 17: 1, 19: 1, 21: 3, 24: 3 }, sol: [6, 8, 12, 14, 15, 20, 22, 23, 26, 29, 37, 38, 39, 40, 43, 47, 48, 53, 55, 56, 58, 59] };
export const SHADE = { front: [2, 3, 1, 2], side: [3, 1, 2, 2], max: 8, sol: [0, 3, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 2] };
export const shadeDone = h => { const s = R.shades(h); return s.front + '' === SHADE.front + '' && s.side + '' === SHADE.side + '' && h.reduce((a, b) => a + b) <= SHADE.max; };
export const TWIN = { w: 4, h: 6, rock: [[17, 13, 5, 12, 7, 6], [21, 5, 13, 18, 19, 9]], start: [22, 7], goal: [4, 20] };
export const twinDone = s => s + '' === TWIN.goal + '';
export const MOOR = { S: [100, 470], E: [330, 520], top: 110, right: 510, slack: 1.004 };
export const moorLen = (a, b) => { const p = [MOOR.S, [a, MOOR.top], [MOOR.right, b], MOOR.E]; return p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0); };
export const moorBest = (() => { const { S, E, top, right } = MOOR, ex = 2 * right - E[0], ey = 2 * top - E[1], k = (S[1] - top) / (S[1] - ey), a = S[0] + (ex - S[0]) * k, q = (right - S[0]) / (ex - S[0]), y = S[1] + (ey - S[1]) * q; return { a, b: 2 * top - y, len: Math.hypot(ex - S[0], ey - S[1]) }; })();
export const moorOver = (a, b) => moorLen(a, b) - moorBest.len * MOOR.slack;
export const ISLE = { n: 9, A: [5, 6], B: [1, 2], C: [6, 2], D: [3, 1], E: [2, 7], F: [7, 7], answer: [4, 3] };
const sq = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
export const isleTests = q => [sq(q, ISLE.A) === sq(q, ISLE.B), (ISLE.C[0] - q[0]) * (ISLE.D[0] - q[0]) + (ISLE.C[1] - q[1]) * (ISLE.D[1] - q[1]) === 0, sq(q, ISLE.E) < sq(q, ISLE.F)];

// ---- 6부 ----
export const KITE = { who: ['여울', '덕배', '보름', '무진', '반디'], to: [3, 0, 4, 1, 2], start: [2, 4, 0, 1, 3], line: [[[76, 424], [378, 330], [358, 225], [412, 166]], [[188, 424], [471, 378], [464, 270], [76, 166]], [[300, 424], [241, 300], [419, 262], [524, 166]], [[412, 424], [441, 358], [507, 226], [188, 166]], [[524, 424], [481, 345], [281, 287], [300, 166]]] };
export const kiteWant = KITE.to.map((_, j) => KITE.to.indexOf(j)); // 연 j를 쥔 사람 // 사람 i가 쥔 연 번호
export const PIN = { n: 7, start: [2, 13, 16, 17, 18, 23, 24, 25, 29, 31, 35, 39, 46] };
export const pinTurn = (n, i) => i % n * n + n - 1 - (i / n | 0);
export const pinFull = (() => { const s = new Set(PIN.start); for (const i of PIN.start) { let c = i; for (let k = 0; k < 3; k++) { c = pinTurn(PIN.n, c); s.add(c); } } return [...s].sort((a, b) => a - b); })();
export const HOT = { start: [3, 1, 4, 5, 2, 0], max: 5 };
export const LADDER = { n: 5, rows: 7, bars: [[2, 2], [0, 6], [2, 0], [0, 1], [3, 5]], want: [4, 1, 3, 2, 0], sol: [[3, 1], [1, 3], [2, 4]], add: 3 };
export const ladderEnd = add => range(5).map(i => R.climb(5, 7, [...LADDER.bars, ...add], i).end);
export const ladderDone = add => add.length === LADDER.add && ladderEnd(add) + '' === LADDER.want + '';
const gap = (a, b) => Math.min((a - b + 6) % 6, (b - a + 6) % 6);
export const TABLE = { who: ['은초', '덕배', '무진', '보름', '여울', '반디'], start: [0, 5, 2, 1, 4, 3], sol: [0, 1, 4, 2, 5, 3], clue: ['덕배와 무진 사이에 딱 한 사람', '여울이에서 시계 방향 바로 옆은 무진', '덕배와 반디는 마주 앉기', '반디는 은초 할머니 옆자리가 아님'], ok: [p => gap(p.indexOf(1), p.indexOf(2)) === 2, p => (p.indexOf(2) - p.indexOf(4) + 6) % 6 === 1, p => gap(p.indexOf(1), p.indexOf(5)) === 3, p => gap(p.indexOf(5), p.indexOf(0)) !== 1] };
export const LOAD = { w: [12, 17, 4, 18, 10, 16, 9, 14], sol: [1, 2, 1, 1, 2, 1, 2, 2] };
export const loadOf = (s, k) => s.reduce((t, v, i) => t + (v === k ? LOAD.w[i] : 0), 0);
export const loadDone = s => s.every(Boolean) && loadOf(s, 1) === loadOf(s, 2);
export const GUARD = { at: [[110, 90], [300, 70], [490, 90], [110, 290], [230, 220], [380, 230], [490, 300], [120, 490], [300, 420], [480, 490]], line: [[3, 7], [7, 8], [0, 4], [2, 5], [1, 4], [6, 8], [8, 9], [3, 8], [1, 5], [3, 4], [0, 3], [2, 6], [6, 9], [5, 6]], max: 5, sol: [3, 4, 5, 6, 8] };
export const guardDone = s => s.length <= GUARD.max && GUARD.line.every(([a, b]) => s.includes(a) || s.includes(b));
export const YUT = { cards: [5, 4, 3, 3, 1], cake: [4, 22], sol: [1, 0, 4, 2, 3] };
export const yutDone = c => { const r = R.yutRun(c); return r.end === 'home' && r.stops.length === 5 && YUT.cake.every(k => r.stops.includes(k)); };
export const JARS = { start: [[0, 2, 1, 2], [2, 0, 1, 1], [0, 2, 1, 0], []] };
export const RING = { ring: [[5, 9, 7, 9, 2, 8, 9, 6], [7, 5, 8, 4, 9, 1, 6, 6], [3, 8, 1, 6, 9, 9, 5, 5], [9, 2, 8, 5, 4, 6, 4, 7]], sum: 24, start: [3, 6, 5] };
export const ringSum = (t, i) => RING.ring.reduce((s, q, j) => s + q[((i - (j ? t[j - 1] : 0)) % 8 + 8) % 8], 0);
export const ringDone = t => range(8).every(i => ringSum(t, i) === RING.sum);
export const TOWER = { n: 4, sol: [1, 2, 3, 4, 2, 1, 4, 3, 3, 4, 2, 1, 4, 3, 1, 2], clue: { 1: 2, 5: 2, 6: 3, 7: 3, 13: 2 } };
export const towerDone = g => g.every(Boolean) && range(4).every(i => new Set(range(4).map(j => g[i * 4 + j])).size === 4 && new Set(range(4).map(j => g[j * 4 + i])).size === 4) && Object.entries(TOWER.clue).every(([k, v]) => R.seen(R.towerLines(4, +k).map(i => g[i])) === v);
export const FUSE = { at: [[96, 96], [504, 96], [96, 452], [504, 452], [170, 190], null, [430, 190], [176, 344], [300, 300], [424, 344], [300, 146]], line: [[0, 4, 3], [1, 6, 3], [2, 7, 5], [3, 9, 4], [8, 10, 1], [8, 9, 2], [4, 7, 2], [7, 8, 1], [7, 10, 5], [9, 10, 2], [4, 10, 5], [6, 9, 1]], pick: [4, 6, 7, 8, 9, 10], answer: 8 };
export const fuseTime = j => { const d = R.dists(11, FUSE.line, j); return [0, 1, 2, 3].map(i => d[i]); };
export const BLINK = { isle: 2, max: 24, start: 7, pod: [{ t0: 0, way: [3, 2, 2, 1, 0, 0, 0, 0, 11, 10, 9] }, { t0: 0, way: [5, 4, 3, 2, 2, 1, 0, 11, 10, 9, 8] }, { t0: 10, way: [11, 0, 1, 2, 3, 4, 5, 6, 6, 7, 8] }, { t0: 4, way: [9, 10, 11, 0, 1, 2, 3] }, { t0: 8, way: [11, 11, 0, 1, 2, 2, 2, 3, 3, 4, 5] }] };
export const blinkDone = s => s.n >= 3;
export const DRIP = { from: 'A', pipe: [{ a: 'A', b: 'B', at: 38 }, { a: 'A', b: 'C', at: 20, shut: 1 }, { a: 'B', b: 'D', at: 30 }, { a: 'B', b: 'E', at: 12, over: 60 }, { a: 'D', b: 'F', at: 24, shut: 1 }, { a: 'D', b: 'G', at: 52 }, { a: 'G', b: 'F', at: 16 }], answer: 'F' };
