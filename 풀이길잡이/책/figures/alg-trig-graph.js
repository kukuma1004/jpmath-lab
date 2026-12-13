/* 1부 대수 6단원 「삼각함수의 그래프와 방정식」 그림 */
import { plot, I } from './plot.js';

const { sin, cos, PI } = Math;

export const figures = {
  /* y = 3 sin 2x + 2 : 최댓값 5, 최솟값 −1, 주기 π */
  sinePeriod() {
    return plot({ x: [-0.4, 2 * PI + 0.3], y: [-1.9, 6.2], dimRows: 1, h: 240 }).axis({ y: true })
      .curve(x => 3 * sin(2 * x) + 2, 'fig-curve', -0.3, 2 * PI + 0.2)
      .hguide(5).hguide(-1).hguide(2)
      .dot(PI / 4, 5, 'fig-dot-accent').dot((5 * PI) / 4, 5, 'fig-dot-accent')
      .text(2 * PI + 0.25, 5, '최댓값 5', { cls: 'fig-note', anchor: 'end', dy: -6 })
      .text(2 * PI + 0.25, -1, '최솟값 −1', { cls: 'fig-note', anchor: 'end', dy: 16 })
      .text(PI / 4, 2, '가운데 2', { cls: 'fig-note', dy: -6 })
      .dim(PI / 4, (5 * PI) / 4, '주기 π')
      .text(3.6, 5.85, `${I('y')} = 3 sin 2${I('x')} + 2`, { cls: 'fig-label', anchor: 'start' })
      .svg('y=3sin2x+2의 그래프. 최댓값 5와 최솟값 −1의 평균 2가 가운데 높이, 이웃한 꼭대기 사이 거리가 주기 π');
  },

  /* y = cos x 와 y = −1/4 : 두 해 α, β 는 x = π 에 대칭 */
  rootSum() {
    const a = Math.acos(-0.25), b = 2 * PI - a;
    return plot({ x: [-0.4, 2 * PI + 0.4], y: [-1.5, 1.5], h: 260 }).axis({ y: true })
      .curve(cos, 'fig-curve', -0.3, 2 * PI + 0.3)
      .hguide(-0.25)
      .vguide(PI, -1.4, 1.3)
      .dot(a, -0.25, 'fig-dot-accent').dot(b, -0.25, 'fig-dot-accent')
      .tick(a, 'α').tick(b, 'β').tick(PI, 'π').tick(2 * PI, '2π')
      .text(PI, 1.3, '대칭축', { cls: 'fig-note', dy: -4 })
      .text(2 * PI + 0.35, -0.25, `${I('y')} = −¼`, { cls: 'fig-note', anchor: 'end', dy: 16 })
      .svg('y=cos x와 y=−1/4의 두 교점 α, β는 x=π에 대칭이라 α+β=2π');
  },

  /* y = sin πx 와 y = x/5 : 11개의 교점 */
  sineLine() {
    return plot({ x: [-5.6, 5.6], y: [-1.35, 1.35], h: 260 }).axis({ y: true })
      .curve(x => sin(PI * x), 'fig-curve', -5.5, 5.5, 900)
      .curve(x => x / 5, 'fig-line', -5.5, 5.5)
      .hguide(1).hguide(-1)
      .tick(5, '5').tick(-5, '−5')
      .text(4.4, 1.27, `${I('y')} = ${I('x')}/5`, { cls: 'fig-label', anchor: 'end' })
      .text(-5.5, 1, '직선이 ±1을 넘으면 더 만나지 않는다', { cls: 'fig-note', anchor: 'start', dy: -6 })
      .svg('y=sin πx와 y=x/5는 x가 −5부터 5까지 사이에서만 만나고, 교점은 모두 11개');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
