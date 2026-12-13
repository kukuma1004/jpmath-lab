/* 1부 대수 3단원 「지수함수와 로그함수의 그래프」 그림 */
import { plot, I } from './plot.js';

const log2 = Math.log2;
const L16 = x => Math.log(x) / Math.log(1 / 16);

export const figures = {
  /* y = 2ˣ 와 y = (1/2)ˣ : (0, 1)을 지나고 y축에 대칭, 점근선 y = 0 */
  expBasic() {
    return plot({ x: [-3.2, 3.2], y: [-0.8, 6.2] }).axis({ y: true })
      .curve(x => 2 ** x, 'fig-curve', -3.1, Math.log2(6))
      .curve(x => 0.5 ** x, 'fig-curve-b', -Math.log2(6), 3.1)
      .dot(0, 1, 'fig-dot-accent')
      .text(0, 1, '(0, 1)', { cls: 'fig-note', anchor: 'start', dx: 8, dy: 16 })
      .text(2.3, 4.9, `${I('y')} = 2ˣ`, { cls: 'fig-label', anchor: 'start' })
      .text(-2.3, 4.9, `${I('y')} = (½)ˣ`, { cls: 'fig-label', anchor: 'end' })
      .text(3.1, 0, '점근선 = x축', { cls: 'fig-note', anchor: 'end', dy: 18 })
      .svg('y=2의 x제곱과 y=(1/2)의 x제곱 그래프. 둘 다 (0,1)을 지나고 y축에 대칭이며 x축에 다가간다');
  },

  /* y = 2ˣ, y = log₂x, y = x : 점 (1, 2)와 (2, 1)이 대칭 */
  inverse() {
    return plot({ x: [-2.5, 5.5], y: [-2.5, 5.5], h: 330 }).axis({ y: true })
      .seg(-2.4, -2.4, 5.4, 5.4, 'fig-line')
      .curve(x => 2 ** x, 'fig-curve', -2.4, log2(5.4))
      .curve(log2, 'fig-curve-b', 2 ** -2.4, 5.4)
      .seg(1, 2, 2, 1, 'fig-chord')
      .dot(1, 2, 'fig-dot-accent').dot(2, 1, 'fig-dot-accent')
      .dot(0, 1, 'fig-dot').dot(1, 0, 'fig-dot')
      .text(1, 2, '(1, 2)', { cls: 'fig-note', anchor: 'end', dx: -8 })
      .text(2, 1, '(2, 1)', { cls: 'fig-note', anchor: 'start', dx: 8, dy: 4 })
      .text(1.9, 4.6, `${I('y')} = 2ˣ`, { cls: 'fig-label', anchor: 'end' })
      .text(5.3, 2.75, `${I('y')} = log₂${I('x')}`, { cls: 'fig-label', anchor: 'end' })
      .text(5.3, 5.0, `${I('y')} = ${I('x')}`, { cls: 'fig-note', anchor: 'end', dy: 16 })
      .svg('y=2의 x제곱과 y=log₂x는 직선 y=x에 대칭이다. 점 (1,2)와 (2,1)이 짝을 이룬다');
  },

  /* y = 2ˣ 와 y = 2^(x−3) 사이, y = 2 와 y = 6 사이의 띠: 넓이 3 × 4 */
  shiftArea() {
    const top = x => Math.min(6, 2 ** x), bottom = x => Math.max(2, 2 ** (x - 3));
    return plot({ x: [-0.6, 6.6], y: [-0.6, 7.4] }).axis({ y: true })
      .fill(top, bottom, 1, log2(6) + 3, 'fig-fill-a')
      .curve(x => 2 ** x, 'fig-curve', -0.5, log2(7.3))
      .curve(x => 2 ** (x - 3), 'fig-curve-b', -0.5, log2(7.3) + 3)
      .hguide(2).hguide(6)
      .seg(log2(4), 4, log2(4) + 3, 4, 'fig-chord')
      .text(log2(4) + 1.5, 4, '폭 3', { cls: 'fig-note', dy: -6 })
      .text(6.5, 6, `${I('y')} = 6`, { cls: 'fig-note', anchor: 'end', dy: -6 })
      .text(6.5, 2, `${I('y')} = 2`, { cls: 'fig-note', anchor: 'end', dy: 16 })
      .text(log2(7.3) - 0.1, 7.1, `${I('y')} = 2ˣ`, { cls: 'fig-label', anchor: 'end' })
      .text(3.6, 0.35, `${I('y')} = 2ˣ⁻³`, { cls: 'fig-label', anchor: 'start' })
      .svg('y=2의 x제곱과 y=2의 x−3제곱 사이, y=2와 y=6 사이의 띠. 어느 높이에서도 가로 폭이 3이라 넓이는 3×4');
  },

  /* y = (1/16)ˣ 와 y = log_{1/16}x 는 세 점에서 만난다 */
  sixteen() {
    let lo = 0.3, hi = 0.4;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (16 ** -m - m > 0) ? (lo = m) : (hi = m); }
    const c = (lo + hi) / 2;
    return plot({ x: [-0.5, 1.05], y: [-0.08, 1.05], h: 330 }).axis({ y: true })
      .seg(-0.05, -0.05, 1.02, 1.02, 'fig-line')
      .curve(x => 16 ** -x, 'fig-curve', 0, 1.02)
      .curve(L16, 'fig-curve-b', 0.065, 1.02)
      .dot(0.5, 0.25, 'fig-dot-accent').dot(0.25, 0.5, 'fig-dot-accent').dot(c, c, 'fig-dot-solid')
      .text(0.5, 0.25, '(½, ¼)', { cls: 'fig-note', anchor: 'start', dx: 9, dy: 4 })
      .text(0.25, 0.5, '(¼, ½)', { cls: 'fig-note', anchor: 'start', dx: 9, dy: -4 })
      .text(0, 0.93, `${I('y')} = (1/16)ˣ`, { cls: 'fig-label', anchor: 'end', dx: -10, dy: 5 })
      .text(0.09, 0.97, `${I('y')} = log₁/₁₆ ${I('x')}`, { cls: 'fig-label', anchor: 'start', dx: 8 })
      .text(1.0, 1.0, `${I('y')} = ${I('x')}`, { cls: 'fig-note', anchor: 'end', dy: 18 })
      .svg('밑이 1/16인 지수함수와 로그함수는 y=x 위의 한 점과 (1/2,1/4), (1/4,1/2)에서 만나 모두 세 점에서 만난다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
