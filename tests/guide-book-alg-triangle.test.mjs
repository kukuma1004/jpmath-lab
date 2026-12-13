/* 수학 풀이 지침서(책판) 대수 7단원 「사인법칙과 코사인법칙」의 성질과 연습 답을 다시 계산한다.
   삼각형은 좌표에 놓고 거리·넓이를 직접 재서 공식과 맞춰 본다. 변이 유리수로 떨어지는 답은 분수로 계산한다.
   실행: node --test tests/guide-book-alg-triangle.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261307);
const { sin, cos, sqrt, acos, PI, abs, hypot } = Math;
const close = (a, b, e = 1e-9) => abs(a - b) < e * Math.max(1, abs(b));
const dist = (P, R) => hypot(P[0] - R[0], P[1] - R[1]);
const area = (A, B, C) => abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
/* 세 점의 외심 */
function circumcenter(A, B, C) {
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const s = P => P[0] ** 2 + P[1] ** 2;
  return [(s(A) * (B[1] - C[1]) + s(B) * (C[1] - A[1]) + s(C) * (A[1] - B[1])) / d, (s(A) * (C[0] - B[0]) + s(B) * (A[0] - C[0]) + s(C) * (B[0] - A[0])) / d];
}
const angle = (P, V, R) => acos(((P[0] - V[0]) * (R[0] - V[0]) + (P[1] - V[1]) * (R[1] - V[1])) / (dist(P, V) * dist(R, V)));
function randomTriangle() {
  for (;;) {
    const A = [rint(-90, 90) / 10, rint(-90, 90) / 10], B = [rint(-90, 90) / 10, rint(-90, 90) / 10], C = [rint(-90, 90) / 10, rint(-90, 90) / 10];
    if (area(A, B, C) > 1) return { A, B, C, a: dist(B, C), b: dist(C, A), c: dist(A, B), angA: angle(B, A, C), angB: angle(A, B, C), angC: angle(A, C, B) };
  }
}
function asQ(x) {
  for (let d = 1; d <= 200; d++) { const n = Math.round(x * d); if (abs(n / d - x) < 1e-9) return show(Q(n, d)); }
  return null;
}
const triFromSides = (b, c, A) => ({ A: [0, 0], B: [c, 0], C: [b * cos(A), b * sin(A)] }); /* AB = c, AC = b, 끼인각 A */
const triFromThree = (a, b, c) => { const x = (c * c + b * b - a * a) / (2 * c); return { A: [0, 0], B: [c, 0], C: [x, sqrt(b * b - x * x)] }; };

/* ================== 성질 ================== */

test('사인법칙: a/sin A = b/sin B = c/sin C = 2R (외심까지의 거리로 확인)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const T = randomTriangle(), O = circumcenter(T.A, T.B, T.C), R = dist(O, T.A);
    assert.ok(close(T.a / sin(T.angA), 2 * R, 1e-7) && close(T.b / sin(T.angB), 2 * R, 1e-7) && close(T.c / sin(T.angC), 2 * R, 1e-7));
  }
});

test('코사인법칙과 둔각 판정', () => {
  for (let t = 0; t < TRIALS; t++) {
    const T = randomTriangle();
    assert.ok(close(T.a ** 2, T.b ** 2 + T.c ** 2 - 2 * T.b * T.c * cos(T.angA), 1e-7));
    const d = T.b ** 2 + T.c ** 2 - T.a ** 2;
    if (abs(d) > 1e-6) assert.equal(d < 0, T.angA > PI / 2);
  }
});

test('넓이: ½ab sin C = abc/4R = rs', () => {
  for (let t = 0; t < TRIALS; t++) {
    const T = randomTriangle(), S = area(T.A, T.B, T.C), R = dist(circumcenter(T.A, T.B, T.C), T.A), s = (T.a + T.b + T.c) / 2;
    assert.ok(close(0.5 * T.a * T.b * sin(T.angC), S, 1e-7) && close((T.a * T.b * T.c) / (4 * R), S, 1e-7));
    /* 내심 = (aA + bB + cC)/(a + b + c), 내심에서 변 BC 까지 거리 = r */
    const I = [0, 1].map(k => (T.a * T.A[k] + T.b * T.B[k] + T.c * T.C[k]) / (2 * s));
    const r = (2 * area(I, T.B, T.C)) / T.a;
    assert.ok(close(r * s, S, 1e-7));
  }
});

test('원에 내접하는 사각형: 마주 보는 각의 합 π, 대각선 곱 = 마주 보는 변 곱의 합', () => {
  for (let t = 0; t < TRIALS; t++) {
    const th = [0, 1, 2, 3].map(() => rint(0, 3599) / 10).sort((x, y) => x - y);
    if (new Set(th).size < 4) continue;
    const [A, B, C, D] = th.map(d => [cos((d * PI) / 180), sin((d * PI) / 180)]);
    assert.ok(close(angle(D, A, B) + angle(B, C, D), PI, 1e-7));
    assert.ok(close(dist(A, C) * dist(B, D), dist(A, B) * dist(C, D) + dist(A, D) * dist(B, C), 1e-7));
  }
});

test('각의 이등분선: 넓이를 나눈 식과 실제 길이, 120° 이면 bc/(b + c)', () => {
  for (let t = 0; t < TRIALS; t++) {
    const b = rint(1, 40) / 4, c = rint(1, 40) / 4, Aang = rint(10, 170) * (PI / 180);
    const { A, B, C } = triFromSides(b, c, Aang);
    const D = [0, 1].map(k => (b * B[k] + c * C[k]) / (b + c)); /* BD : DC = c : b */
    const l = dist(A, D);
    assert.ok(close(0.5 * b * c * sin(Aang), 0.5 * (b + c) * l * sin(Aang / 2), 1e-7));
  }
  const { A, B, C } = triFromSides(6, 3, (2 * PI) / 3), D = [0, 1].map(k => (6 * B[k] + 3 * C[k]) / 9);
  assert.ok(close(dist(A, D), 18 / 9));
});

test('지름길: 헤론의 공식', () => {
  for (let t = 0; t < TRIALS; t++) {
    const T = randomTriangle(), s = (T.a + T.b + T.c) / 2;
    assert.ok(close(sqrt(s * (s - T.a) * (s - T.b) * (s - T.c)), area(T.A, T.B, T.C), 1e-6));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-triangle');
testPractice(chapter, {
  'tri-sine-law': () => {
    const R = sqrt(25); /* πR² = 25π */
    /* 반지름 5 인 원 위에 각 A 의 사인이 3/5 인 삼각형을 실제로 만들어 BC 를 잰다 */
    const half = Math.asin(3 / 5); /* 중심각 BOC = 2A */
    const B = [R * cos(-half - PI / 2), R * sin(-half - PI / 2)], C = [R * cos(half - PI / 2), R * sin(half - PI / 2)], A = [0, R];
    assert.ok(close(sin(angle(B, A, C)), 3 / 5));
    return asQ(dist(B, C));
  },
  'tri-ratio': () => {
    const { A, B, C } = triFromThree(7, 5, 3); /* BC = 7 이 가장 긴 변이고 맞은편이 A */
    const big = Math.max(angle(B, A, C), angle(A, B, C), angle(A, C, B));
    assert.ok(close(big, (2 * PI) / 3));
    assert.equal(show(div(sub(add(Q(9), Q(25)), Q(49)), Q(30))), '-1/2');
    return String.raw`\frac{2\pi}{3}`;
  },
  'tri-cos-law': () => {
    const { B, C } = triFromSides(5, 8, PI / 3);
    return asQ(dist(B, C));
  },
  'tri-cos-angle': () => {
    const { A, B, C } = triFromThree(6, 5, 4);
    const c = cos(angle(B, A, C));
    assert.equal(asQ(c), show(div(Q(16 + 25 - 36), Q(2 * 4 * 5))));
    return asQ(c);
  },
  'tri-area': () => {
    const Cang = acos(-4 / 5);
    const P = [0, 0], X = [10, 0], Y = [6 * cos(Cang), 6 * sin(Cang)];
    return asQ(area(P, X, Y));
  },
  'tri-area-R': () => {
    const A = [0, 4], B = [-3, 0], C = [3, 0];
    assert.ok(close(dist(A, B), 5) && close(dist(A, C), 5));
    const R = dist(circumcenter(A, B, C), A);
    const S = area(A, B, C), r = S / 8;
    const ex = add(div(Q(150), Q(48)), div(Q(12), Q(8)));
    assert.equal(asQ(R + r), show(ex));
    return show(ex);
  },
  'tri-cyclic': () => {
    /* cos A 를 미지수로 두 식을 같게: 34 − 30x = 13 + 12x */
    const x = div(Q(34 - 13), Q(30 + 12));
    const bd2 = sub(Q(34), mul(Q(30), x));
    /* 그 사각형을 실제 원 위에 그려 네 변을 다시 잰다 */
    const BD = sqrt(Number(bd2.n) / Number(bd2.d)), R = BD / (2 * sin(acos(Number(x.n) / Number(x.d))));
    const central = len => 2 * Math.asin(len / (2 * R));
    const sum = [5, 2, 3, 3].map(central).reduce((s, v) => s + v, 0);
    assert.ok(close(sum, 2 * PI, 1e-9), '네 중심각의 합이 2π');
    return show(bd2);
  },
  'tri-bisector': () => {
    const { A, B, C } = triFromSides(6, 3, (2 * PI) / 3);
    const D = [0, 1].map(k => (6 * B[k] + 3 * C[k]) / 9);
    return asQ(dist(A, D));
  },
  'tri-beyond-heron': () => {
    const s = 21, sq = s * (s - 13) * (s - 14) * (s - 15), S = Math.round(sqrt(sq));
    assert.equal(S * S, sq);
    const { A, B, C } = triFromThree(13, 14, 15);
    assert.ok(close(area(A, B, C), S));
    return String(S);
  },
  'tri-beyond-ptolemy': () => {
    /* 한 변 7 인 정삼각형(PB = 3, PC = 5 에서 BC² = 9 + 25 + 15)의 외접원 위에서 P 를 찾는다 */
    const side = sqrt(9 + 25 + 15), R = side / sqrt(3);
    const pt = d => [R * cos((d * PI) / 180), R * sin((d * PI) / 180)];
    const A = pt(90), B = pt(210), C = pt(330);
    let lo = 210, hi = 330;
    for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; (dist(pt(m), B) < 3) ? (lo = m) : (hi = m); }
    const P = pt(lo);
    assert.ok(close(dist(P, C), 5, 1e-9));
    return asQ(dist(P, A));
  }
});
