/* 2부 미적분Ⅰ 5단원 「다항함수의 그래프 개형」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* (x+2)²(x−1)(x−4): −2에서 닿고, 1과 4에서 뚫는다 */
  rootCross() {
    const f = x => (x + 2) ** 2 * (x - 1) * (x - 4);
    return plot({ x: [-3.2, 5.0], y: [-62, 44] }).axis({ y: true })
      .fill(() => 0, f, 1, 4, 'fig-fill-a')
      .curve(f, 'fig-curve', -3.2, 4.9, 300)
      .dot(-2, 0, 'fig-dot-accent').dot(1, 0, 'fig-dot-accent').dot(4, 0, 'fig-dot-accent')
      .tick(-2, '−2').tick(1, '1').tick(4, '4')
      .text(-2, 0, '2번: 닿는다', { cls: 'fig-note', anchor: 'middle', dy: 44 })
      .text(1, 0, '1번: 뚫는다', { cls: 'fig-note', anchor: 'end', dx: -8, dy: -10 })
      .text(4, 0, '1번: 뚫는다', { cls: 'fig-note', anchor: 'start', dx: 8, dy: 22 })
      .svg('y=(x+2)²(x−1)(x−4). 중근 −2에서는 x축에 닿았다 되돌아가고, 단근 1과 4에서는 뚫고 지나간다. 색칠한 곳이 f(x)≤0인 구간');
  },
  /* x³ − 3x² − 9x + 5: 극대 −1, 극소 3, 대칭 중심 m = 1, y절편 5, x = 0 의 기울기 −9 */
  coefficientSigns() {
    const f = x => x ** 3 - 3 * x * x - 9 * x + 5;
    return plot({ x: [-2.7, 5.0], y: [-26, 17] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.6, 4.9)
      .seg(-0.6, 5 + 5.4, 0.6, 5 - 5.4, 'fig-line')
      .vguide(1, 0, f(1)).vguide(-1, 0, 10).vguide(3, 0, -22)
      .dot(0, 5, 'fig-dot-accent').dot(1, f(1), 'fig-dot-solid').dot(-1, 10, 'fig-dot').dot(3, -22, 'fig-dot')
      .tick(-1, '−1').tick(3, '3')
      .text(0, 5, `${I('d')} = ${I('f')}(0) > 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -8 })
      .text(0, 0, `${I('c')} = ${I('f')}′(0) < 0`, { cls: 'fig-note', anchor: 'end', dx: -8, dy: 46 })
      .text(1, f(1), `${I('m')} = 1 > 0 → ${I('b')} < 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -8 })
      .svg('y=x³−3x²−9x+5. y절편 d는 양수, y축에서의 접선 기울기 c는 음수, 대칭 중심 m=1이 오른쪽에 있어 b는 음수');
  },
  /* 최고차항이 양수인 삼차함수의 세 모양 */
  cubicShapes() {
    const A = t => t ** 3 - 1.5 * t, B = t => 0.8 * t ** 3, C = t => 0.4 * t ** 3 + 0.6 * t;
    const s = 1 / Math.sqrt(2);
    return plot({ x: [-6.4, 6.4], y: [-3.4, 2.8], h: 260 })
      .curve(x => A(x + 4.2), 'fig-curve', -5.85, -2.55)
      .curve(x => B(x), 'fig-curve', -1.45, 1.45)
      .curve(x => C(x - 4.2), 'fig-curve', 2.6, 5.8)
      .dot(-4.2 - s, A(-s), 'fig-dot-accent').dot(-4.2 + s, A(s), 'fig-dot-accent').dot(0, 0, 'fig-dot')
      .text(-4.2, -3.1, `${I('D')} > 0: 극값 2개`, { cls: 'fig-note' })
      .text(0, -3.1, `${I('D')} = 0: 수평 접선 1곳`, { cls: 'fig-note' })
      .text(4.2, -3.1, `${I('D')} < 0: 수평 접선 없음`, { cls: 'fig-note' })
      .svg('최고차항이 양수인 삼차함수의 세 모양. 도함수의 판별식이 양수면 극대·극소, 0이면 수평 접선 한 곳(극값 없음), 음수면 계속 증가');
  },
  /* x³ − 6x² + 9x + 1: x = 2 에서 기울기 −3 이 가장 작다 */
  minSlope() {
    const f = x => x ** 3 - 6 * x * x + 9 * x + 1;
    const fp = x => 3 * x * x - 12 * x + 9;
    const t = (x0, m) => x => f(x0) + m * (x - x0);
    return plot({ x: [-0.6, 4.6], y: [-3.4, 8.4] }).axis({ y: true })
      .curve(f, 'fig-curve', -0.4, 4.3)
      .curve(t(1.2, fp(1.2)), 'fig-chord', 0.2, 2.3).curve(t(2.8, fp(2.8)), 'fig-chord', 1.7, 3.8)
      .curve(t(2, -3), 'fig-line', 0.3, 3.8)
      .vguide(2, 0, 3)
      .dot(2, 3, 'fig-dot-accent')
      .tick(2, '2')
      .text(2, 3, `기울기 −3 (가장 작다)`, { cls: 'fig-note', anchor: 'start', dx: 14, dy: -8 })
      .svg('y=x³−6x²+9x+1과 x=2에서의 접선 y=−3x+9. 접선의 기울기 3(x−2)²−3은 대칭 중심 x=2에서 가장 작고, 그보다 큰 기울기의 접선(점선)은 x=2에 대칭인 두 점에서 생긴다');
  },
  /* x³ + 3x² − 9x + 2: 극댓값 29, 극솟값 −3, 가운데 높이 13 */
  sumOfExtrema() {
    const f = x => x ** 3 + 3 * x * x - 9 * x + 2;
    return plot({ x: [-4.6, 2.7], y: [-9, 35] }).axis({ y: true })
      .curve(f, 'fig-curve', -4.55, 2.6)
      .seg(-3, 29, 1, -3, 'fig-chord')
      .hguide(29, -3, 1.2).hguide(-3, -4.2, 1).hguide(13, -4.2, -1)
      .vguide(-3, 0, 29).vguide(-1, 0, 13).vguide(1, 0, -3)
      .dot(-3, 29, 'fig-dot-accent').dot(1, -3, 'fig-dot-accent').dot(-1, 13, 'fig-dot-solid')
      .tick(-3, '−3').tick(-1, I('m') + ' = −1')
      .text(-3, 29, '극댓값 29', { cls: 'fig-note', anchor: 'start', dx: 12, dy: -6 })
      .text(1, -3, `극솟값 −3 (${I('x')} = 1)`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 24 })
      .text(-1, 13, `${I('f')}(${I('m')}) = 13`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -6 })
      .svg('y=x³+3x²−9x+2. 극대점 (−3, 29)과 극소점 (1, −3)은 대칭 중심 (−1, 13)에 대해 대칭이라 두 극값의 합은 2×13');
  },
  /* 최고차항이 양수인 사차함수의 모양: 극값 3개 / 평평한 점 + 극값 1개 / 극값 1개 */
  quarticShapes() {
    const A = t => 1.2 * (t ** 4 - 2 * t * t), B = t => 3 * t ** 4 - 4 * t ** 3, C = t => 0.9 * t ** 4;
    return plot({ x: [-6.6, 6.6], y: [-2.6, 2.6], h: 260 })
      .curve(x => A(x + 4.4) + 0.4, 'fig-curve', -6.0, -2.8)
      .curve(x => B(x + 0.35) - 0.2, 'fig-curve', -1.2, 1.15)
      .curve(x => C(x - 4.4) - 1.2, 'fig-curve', 3.0, 5.8)
      .dot(-5.4, -0.8, 'fig-dot-accent').dot(-4.4, 0.4, 'fig-dot-accent').dot(-3.4, -0.8, 'fig-dot-accent')
      .dot(-0.35, -0.2, 'fig-dot').dot(0.65, -1.2, 'fig-dot-accent')
      .dot(4.4, -1.2, 'fig-dot-accent')
      .text(-4.4, -2.3, '세 단근: 극값 3개', { cls: 'fig-note' })
      .text(0, -2.3, '중근 섞임: 극값 1개', { cls: 'fig-note' })
      .text(4.4, -2.3, '실근 1개: 극값 1개', { cls: 'fig-note' })
      .svg('최고차항이 양수인 사차함수의 모양. 도함수가 서로 다른 세 실근을 가지면 극소·극대·극소, 중근이 섞이면 평평한 점과 극소 하나, 실근이 하나면 극소 하나');
  },
  /* x⁴ − 2x² − 1: y축 대칭, 극소 ±1 (−2), 극대 0 (−1) */
  evenSymmetric() {
    const f = x => x ** 4 - 2 * x * x - 1;
    return plot({ x: [-2.2, 2.2], y: [-2.8, 3.2] }).axis({ y: true })
      .curve(f, 'fig-curve', -1.95, 1.95)
      .hguide(-2, -1.6, 1.6)
      .vguide(-1, 0, -2).vguide(1, 0, -2)
      .dot(-1, -2, 'fig-dot-accent').dot(1, -2, 'fig-dot-accent').dot(0, -1, 'fig-dot-solid')
      .tick(-1, '−1').tick(1, '1')
      .text(1, -2, '극솟값 −2', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 18 })
      .text(-1, -2, '거울에 비친 극솟값', { cls: 'fig-note', anchor: 'end', dx: -12, dy: 18 })
      .text(0, -1, `극댓값 ${I('f')}(0) = −1`, { cls: 'fig-note', anchor: 'start', dx: 10, dy: -12 })
      .svg('y=x⁴−2x²−1. y축 대칭이라 x=1의 극솟값 −2가 x=−1에도 생기고, f′(0)=0인 x=0에서 극댓값 −1');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
