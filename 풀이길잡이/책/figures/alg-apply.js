/* 1부 대수 4단원 「지수·로그 방정식과 부등식」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 아래로 볼록한 y = 2ˣ 와 직선 y = x + 1 은 (0, 1), (1, 2) 두 점에서만 만난다 */
  convexTwo() {
    return plot({ x: [-2.6, 2.6], y: [-0.9, 4.6], h: 220 }).axis({ y: true })
      .curve(x => 2 ** x, 'fig-curve', -2.5, Math.log2(4.5))
      .curve(x => x + 1, 'fig-line', -1.9, 2.5)
      .fill(x => x + 1, x => 2 ** x, 0, 1, 'fig-fill-a')
      .dot(0, 1, 'fig-dot-accent').dot(1, 2, 'fig-dot-accent')
      .text(0, 1, '(0, 1)', { cls: 'fig-note', anchor: 'end', dx: -8, dy: -6 })
      .text(1, 2, '(1, 2)', { cls: 'fig-note', anchor: 'end', dx: -8, dy: -6 })
      .text(Math.log2(4.5), 4.5, `${I('y')} = 2ˣ`, { cls: 'fig-label', anchor: 'end', dx: -8 })
      .text(2.5, 3.5, `${I('y')} = ${I('x')} + 1`, { cls: 'fig-label', anchor: 'end', dy: 22 })
      .text(-2.5, 3.9, '두 점 사이에서만 곡선이 직선 아래', { cls: 'fig-note', anchor: 'start' })
      .svg('아래로 볼록한 y=2의 x제곱과 직선 y=x+1은 (0,1), (1,2) 두 점에서만 만나고, 그 사이에서만 곡선이 직선보다 아래에 있다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
