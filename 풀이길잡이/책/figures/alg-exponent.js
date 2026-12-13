/* 1부 대수 1단원 「거듭제곱근과 지수법칙」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* y = x² (짝수)와 y = x³ (홀수)를 수평선 y = 2, y = −1.5 와 비교 */
  rootCount() {
    const a = 2, b = -1.5;
    return plot({ x: [-2.3, 2.3], y: [-3, 3.4] }).axis({ y: true })
      .curve(x => x * x, 'fig-curve', -1.9, 1.9)
      .curve(x => x ** 3, 'fig-curve-b', -1.5, 1.5)
      .hguide(a).hguide(b)
      .dot(-Math.SQRT2, a, 'fig-dot-accent').dot(Math.SQRT2, a, 'fig-dot-accent')
      .dot(Math.cbrt(a), a, 'fig-dot-solid').dot(Math.cbrt(b), b, 'fig-dot-solid')
      .text(-2.2, a, `${I('y')} = ${I('a')} > 0`, { cls: 'fig-note', anchor: 'start', dy: -8 })
      .text(-2.2, b, `${I('y')} = ${I('a')} < 0`, { cls: 'fig-note', anchor: 'start', dy: 18 })
      .text(-1.8, 3.0, `${I('y')} = ${I('x')}²`, { cls: 'fig-note', anchor: 'end', dx: -8 })
      .text(-1.3, -2.6, `${I('y')} = ${I('x')}³: 어느 높이든 한 점`, { cls: 'fig-note', anchor: 'start', dx: 6 })
      .svg('y=x²와 y=x³을 수평선과 비교한 그림. 양수 높이에서 y=x²는 두 점, y=x³는 한 점에서 만나고, 음수 높이에서는 y=x³만 한 점에서 만난다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
