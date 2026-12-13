/* 수학 풀이 지침서(책판) 대수 5단원 「일반각·호도법과 삼각함수」의 성질과 연습 답을 다시 계산한다.
   좌표로 정해지는 값은 분수로 정확히, 각에서 나오는 값은 Math.sin·cos 로 따로 계산해 맞춰 본다.
   실행: node --test tests/guide-book-alg-trig.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Q, add, sub, mul, div, eq, show, makeRng, TRIALS } from './guide-book/exact.mjs';
import { loadChapter, testPractice } from './guide-book/chapter.mjs';

const { rint } = makeRng(20261305);
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e * Math.max(1, Math.abs(b));
const { sin, cos, tan, PI } = Math;
const deg = d => (d * PI) / 180;
/* 분수로 소수 값을 알아맞힌다(분모 200 까지) */
function asQ(x) {
  for (let d = 1; d <= 200; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return show(Q(n, d)); }
  return null;
}
/* 넓은 범위에서 g 의 근을 촘촘히 찾는다 */
function roots(g, lo, hi, n = 200000) {
  const out = [];
  let x0 = lo, g0 = g(lo);
  for (let i = 1; i <= n; i++) {
    const x1 = lo + ((hi - lo) * i) / n, g1 = g(x1);
    if (g0 * g1 < 0) { let a = x0, b = x1; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? (b = m) : (a = m); } out.push((a + b) / 2); }
    x0 = x1; g0 = g1;
  }
  return out;
}

/* ================== 성질 ================== */

test('일반각: 2π 차이 나는 각의 삼각함숫값은 같다', () => {
  for (let t = 0; t < TRIALS; t++) {
    const a = rint(-3600, 3600) / 10, n = rint(-20, 20);
    assert.ok(close(sin(deg(a + 360 * n)), sin(deg(a)), 1e-7) && close(cos(deg(a + 360 * n)), cos(deg(a)), 1e-7));
  }
});

test('동경의 대칭: x축은 합 2nπ, 원점은 차 (2n+1)π, y축은 합 (2n+1)π', () => {
  for (let t = 0; t < TRIALS; t++) {
    const b = rint(-1000, 1000) / 100, n = rint(-5, 5);
    const P = th => [cos(th), sin(th)];
    const [bx, by] = P(b);
    let [x, y] = P(2 * n * PI - b); assert.ok(close(x, bx, 1e-7) && close(y, -by, 1e-7));
    [x, y] = P(b + (2 * n + 1) * PI); assert.ok(close(x, -bx, 1e-7) && close(y, -by, 1e-7));
    [x, y] = P((2 * n + 1) * PI - b); assert.ok(close(x, -bx, 1e-7) && close(y, by, 1e-7));
  }
});

test('부채꼴: 호 rθ, 넓이 ½r²θ = 원 넓이 × θ/2π', () => {
  for (let t = 0; t < TRIALS; t++) {
    const r = rint(1, 30) / 3, th = rint(1, 600) / 100;
    assert.ok(close(0.5 * r * r * th, PI * r * r * (th / (2 * PI))));
    assert.ok(close(0.5 * r * (r * th), 0.5 * r * r * th));
  }
});

test('정의: 반지름이 달라도 (x/r, y/r) 은 같고, (cosθ, sinθ) 는 단위원 위', () => {
  for (let t = 0; t < TRIALS; t++) {
    const th = rint(-700, 700) / 100, k = rint(1, 9);
    const x = k * cos(th), y = k * sin(th);
    assert.ok(close(x / k, cos(th)) && close(y / k, sin(th)));
    assert.ok(close(cos(th) ** 2 + sin(th) ** 2, 1));
  }
});

test('부호: 사분면마다 양수인 함수가 표와 같다', () => {
  const table = { 1: '+++', 2: '+--', 3: '--+', 4: '-+-' };
  for (let q = 1; q <= 4; q++) for (let k = 1; k < 9; k++) {
    const th = (q - 1) * (PI / 2) + (k * PI) / 18;
    const s = [sin(th), cos(th), tan(th)].map(v => (v > 0 ? '+' : '-')).join('');
    assert.equal(s, table[q], `사분면 ${q}`);
  }
});

test('각의 변환: 홀수 배이면 이름이 바뀌고 부호는 원래 함수의 사분면', () => {
  for (let t = 0; t < TRIALS; t++) {
    const th = rint(1, 1500) / 1000; /* 예각 */
    assert.ok(close(sin(PI - th), sin(th)) && close(cos(PI - th), -cos(th)));
    assert.ok(close(cos(PI / 2 + th), -sin(th)) && close(sin(PI / 2 + th), cos(th)));
    assert.ok(close(sin(1.5 * PI - th), -cos(th)) && close(tan(PI + th), tan(th)));
  }
});

test('대칭식: sinθ + cosθ = k 이면 sinθcosθ = (k² − 1)/2', () => {
  for (let t = 0; t < TRIALS; t++) {
    const th = rint(-700, 700) / 100, k = sin(th) + cos(th);
    assert.ok(close(sin(th) * cos(th), (k * k - 1) / 2));
  }
});

test('지름길: sinθcosθ = tanθ/(1 + tan²θ), (sinθ ± cosθ)² = 1 ± sin2θ', () => {
  for (let t = 0; t < TRIALS; t++) {
    const th = rint(-150, 150) / 100;
    assert.ok(close(sin(th) * cos(th), tan(th) / (1 + tan(th) ** 2)));
    assert.ok(close((sin(th) - cos(th)) ** 2, 1 - sin(2 * th)));
  }
});

/* ================== 직접 해 보기 ================== */

const chapter = await loadChapter('alg-trig');
testPractice(chapter, {
  'trig-general-angle': () => {
    const a = ((-1000 % 360) + 360) % 360;
    assert.ok(close(sin(deg(a)), sin(deg(-1000)), 1e-7));
    return String.raw`${a}^\circ`;
  },
  'trig-angle-relation': () => {
    /* 0 < θ < π/2 에서 cosθ = cos5θ, sinθ = −sin5θ 인 θ 를 수치로 찾는다 */
    const xs = roots(th => sin(th) + sin(5 * th), 1e-4, PI / 2 - 1e-4).filter(th => close(cos(th), cos(5 * th), 1e-6));
    assert.equal(xs.length, 1);
    assert.ok(close(xs[0], PI / 3, 1e-9));
    return String.raw`\frac{\pi}{3}`;
  },
  'trig-sector': () => {
    let best = 0;
    for (let i = 1; i < 100000; i++) { const r = i / 10000, l = 20 - 2 * r; if (l > 0) best = Math.max(best, 0.5 * r * l); }
    assert.ok(close(best, 25, 1e-6));
    return String(Math.round(best));
  },
  'trig-definition': () => {
    const x = Q(-3), y = Q(4), r = Q(5);
    return show(add(add(div(y, r), div(x, r)), div(y, x)));
  },
  'trig-sign': () => {
    const ok = [];
    for (let q = 1; q <= 4; q++) {
      const th = (q - 1) * (PI / 2) + PI / 5;
      if (sin(th) * cos(th) < 0 && sin(th) * tan(th) > 0) ok.push(q);
    }
    assert.equal(ok.length, 1);
    return String(ok[0]);
  },
  'trig-slope': () => {
    const th = PI - Math.atan(3 / 4); /* 제2사분면, 기울기 −3/4 */
    assert.ok(close(3 * cos(th) + 4 * sin(th), 0));
    const v = sin(th) - cos(th);
    assert.equal(asQ(v), show(sub(Q(3, 5), Q(-4, 5))));
    return asQ(v);
  },
  'trig-pythag': () => {
    const ths = roots(th => sin(th) + cos(th) - 0.5, 0, 2 * PI);
    assert.equal(ths.length, 2);
    const vals = ths.map(th => asQ(sin(th) ** 3 + cos(th) ** 3));
    assert.equal(vals[0], vals[1]);
    return vals[0];
  },
  'trig-reduce': () => asQ(sin((7 * PI) / 6) + cos((-5 * PI) / 3) + tan((3 * PI) / 4)),
  'trig-complement': () => {
    let s = 0;
    for (let k = 1; k <= 89; k++) s += sin(deg(k)) ** 2;
    return asQ(s);
  },
  'trig-beyond-sec': () => {
    const th = Math.atan(2);
    const v = asQ(sin(th) * cos(th));
    /* 교과서 길: 빗변 √5 인 직각삼각형, (2/√5)(1/√5) = 2/5 */
    assert.equal(v, show(Q(2, 5)));
    return v;
  },
  'trig-beyond-double': () => {
    const ths = roots(th => sin(th) - cos(th) - 1 / 3, 0, 2 * PI);
    assert.equal(ths.length, 2);
    const vals = ths.map(th => asQ(2 * sin(th) * cos(th)));
    assert.equal(vals[0], vals[1]);
    assert.equal(vals[0], show(mul(Q(2), Q(4, 9))));
    return vals[0];
  }
});
