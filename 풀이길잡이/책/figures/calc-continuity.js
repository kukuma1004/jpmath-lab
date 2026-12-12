/* 2부 미적분Ⅰ 2단원 「연속과 사잇값 정리」 그림 */
import { plot, I } from './plot.js';

/* [a, b]에서 f(x)=0 의 근을 부호 변화와 이분법으로 찾는다(그림 위치용) */
function zeros(f, a, b, n = 600) {
  const out = [];
  for (let i = 0; i < n; i++) {
    let lo = a + ((b - a) * i) / n, hi = a + ((b - a) * (i + 1)) / n;
    if (f(lo) === 0) { out.push(lo); continue; }
    if (f(lo) * f(hi) > 0) continue;
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
    out.push((lo + hi) / 2);
  }
  return out;
}

export const figures = {
  /* x²+x+1 에서 (1, 3)이 비고 함숫값은 다른 높이 */
  removable() {
    const f = x => x * x + x + 1;
    return plot({ x: [-2.3, 2.1], y: [-0.7, 6.4] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.3, 1.8)
      .vguide(1, 0, 3).hguide(3, 0, 1)
      .dot(1, 3).dot(1, 1.2, 'fig-dot-solid')
      .text(1, 3, '극한값', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 18 })
      .text(1, 1.2, `함숫값 ${I('f')}(1)`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 5 })
      .tick(1, '1')
      .text(0, 3, '3', { cls: 'fig-tick-label', anchor: 'end', dx: -8, dy: 5 })
      .svg('곡선이 x=1에서 높이 3으로 다가가는데 함숫값은 다른 높이에 있다. 함숫값을 3으로 옮기면 이어진다');
  },
  /* f: |x|<1 이면 −1, 아니면 1 (끊어짐) · 곱 |x²−1| (이어짐) */
  productFill() {
    const prod = x => Math.abs(x * x - 1);
    return plot({ x: [-2.3, 2.3], y: [-1.7, 4.4], h: 250 }).axis({ y: true })
      .seg(-2.3, 1, -1, 1, 'fig-curve-b').seg(-1, -1, 1, -1, 'fig-curve-b').seg(1, 1, 2.3, 1, 'fig-curve-b')
      .curve(prod, 'fig-curve', -2.3, 2.3, 400)
      .dot(-1, 1, 'fig-dot-solid').dot(-1, -1).dot(1, -1).dot(1, 1, 'fig-dot-solid')
      .dot(-1, 0, 'fig-dot-accent').dot(1, 0, 'fig-dot-accent')
      .text(-2.2, 1, `${I('f')} : 끊어진다`, { cls: 'fig-note', anchor: 'start', dy: -10 })
      .text(1.55, 3.4, `${I('f')}${I('g')} = |${I('x')}² − 1| : 이어진다`, { cls: 'fig-note', anchor: 'end', dx: -6 })
      .tick(-1, '−1').tick(1, '1')
      .svg('f는 x=−1, 1에서 높이 1과 −1 사이를 뛰어 끊어지지만, 그 자리에서 0이 되는 g를 곱한 |x²−1|은 이어진다');
  },
  /* [−1, 3]에서 끊어진 함수: 최댓값이 없다 */
  noMax() {
    return plot({ x: [-1.6, 3.6], y: [-1.7, 2.9] }).axis({ y: true })
      .hguide(2, 0, 1)
      .seg(-1, 0, 1, 2, 'fig-curve').seg(1, -1, 3, 1, 'fig-curve')
      .dot(-1, 0, 'fig-dot-solid').dot(1, 2).dot(1, -1, 'fig-dot-solid').dot(3, 1, 'fig-dot-solid')
      .text(1, 2, '닿지 못하는 높이 2', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 4 })
      .text(1, -1, `최솟값 ${I('f')}(1) = −1`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 5 })
      .tick(1, '1').tick(3, '3').tick(-1, '−1')
      .svg('닫힌구간 [−1, 3]이지만 x=1에서 끊어진 함수. 높이 2에 한없이 다가가지만 닿지 않아 최댓값이 없다');
  },
  /* f(a) < 0 < f(b) 이면 사이에 근: 여기서는 셋 */
  ivt() {
    const f = x => 0.6 * (x - 1) * (x - 2) * (x - 3);
    const a = 0.4, b = 3.6;
    let p = plot({ x: [-0.2, 4.2], y: [-2, 2] }).axis()
      .curve(f, 'fig-curve', a, b)
      .vguide(a, 0, f(a)).vguide(b, 0, f(b))
      .dot(a, f(a), 'fig-dot-solid').dot(b, f(b), 'fig-dot-solid');
    for (const z of zeros(f, a, b)) p = p.dot(z, 0, 'fig-dot-accent');
    return p.tick(a, I('a')).tick(b, I('b'))
      .text(a, f(a), `${I('f')}(${I('a')}) < 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 6 })
      .text(b, f(b), `${I('f')}(${I('b')}) > 0`, { cls: 'fig-note', anchor: 'end', dx: -12, dy: 6 })
      .svg('f(a)는 음수, f(b)는 양수이므로 그 사이에서 곡선이 x축을 지난다. 이 그림처럼 세 번 지날 수도 있다');
  },
  /* x³ − 3x + 1: 정수에서 부호를 보고 칸마다 근 하나 */
  windows() {
    const f = x => x ** 3 - 3 * x + 1;
    let p = plot({ x: [-2.6, 2.6], y: [-3.6, 5.4] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.2, 2.2);
    for (const n of [-2, -1, 0, 1, 2]) {
      const v = f(n), below = v < 0;
      p = p.vguide(n, 0, v).dot(n, v, 'fig-dot-solid')
        /* 눈금 글자는 점과 반대쪽에 */
        .text(n, 0, n < 0 ? `−${-n}` : `${n}`, { cls: 'fig-tick-label', anchor: 'middle', dx: n === 0 ? -10 : 0, dy: below ? -9 : 21 })
        .text(n, v, below ? '−' : '+', { cls: 'fig-area', anchor: 'start', dx: 9, dy: below ? 14 : -6 });
    }
    for (const z of zeros(f, -2.2, 2.2)) p = p.dot(z, 0, 'fig-dot-accent');
    return p.svg('y=x³−3x+1의 정수에서의 부호는 −, +, +, −, +. 부호가 바뀌는 세 칸에 근이 하나씩 있다');
  },
  /* x³ − 3x 와 직선 y = t: 높이에 따라 교점 개수가 바뀐다 */
  countLines() {
    const f = x => x ** 3 - 3 * x;
    let p = plot({ x: [-2.3, 3.7], y: [-3.3, 3.6] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.12, 2.12);
    const rows = [[2.6, 'fig-chord', '1개'], [2, 'fig-line', '2개'], [1, 'fig-chord', '3개']];
    for (const [t, cls, label] of rows) {
      p = p.seg(-2.3, t, 2.35, t, cls).text(2.45, t, `${I('t')} = ${t}: ${label}`, { cls: 'fig-note', anchor: 'start', dy: 4 });
      for (const z of zeros(x => f(x) - t, -2.3, 2.3)) p = p.dot(z, t, t === 2 ? 'fig-dot-accent' : 'fig-dot');
    }
    /* y = 2 는 x = −1 에서 닿는다(부호 변화가 없어 따로 찍는다) */
    return p.dot(-1, 2, 'fig-dot-accent')
      .svg('곡선 y=x³−3x와 직선 y=t. t=1이면 3개, 곡선에 닿는 t=2이면 2개, t=2.6이면 1개와 만난다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
