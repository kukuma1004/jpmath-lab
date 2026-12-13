/* 3부 확률과 통계 7단원 「확률분포와 기댓값」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 대칭인 확률분포: 1, 2, 4, 2, 1 (÷10), 대칭축 x = 3 */
  symmetric() {
    const p = plot({ x: [-0.4, 9.6], y: [-0.11, 0.58], h: 250 });
    const pr = [1, 2, 4, 2, 1];
    p.seg(0.2, 0, 5.8, 0, 'fig-line');
    pr.forEach((w, i) => {
      const x = i + 1, y = w / 10;
      p.fill(() => y, () => 0, x - 0.32, x + 0.32, x === 3 ? 'fig-fill-b' : 'fig-fill-a', 2)
        .text(x, y, `${w}/10`, { cls: 'fig-note', dy: -6 })
        .text(x, 0, String(x), { cls: 'fig-note', dy: 16 });
    });
    p.vguide(3, 0.54);
    return p
      .text(3, 0.54, `대칭축 ${I('x')} = 3`, { cls: 'fig-label', anchor: 'end', dx: -8, dy: 6 })
      .text(6.2, 0.33, `E(${I('X')}) = 3`, { cls: 'fig-label', anchor: 'start' })
      .text(6.2, 0.24, '편차 −2, −1, 0, 1, 2', { cls: 'fig-note', anchor: 'start' })
      .text(6.2, 0.16, `V(${I('X')}) = 4·2/10 + 1·4/10`, { cls: 'fig-note', anchor: 'start' })
      .text(6.2, 0.08, '= 6/5', { cls: 'fig-label', anchor: 'start' })
      .svg('값 1부터 5까지 확률 1/10, 2/10, 4/10, 2/10, 1/10인 막대그래프. x = 3을 축으로 대칭이라 평균은 3');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
