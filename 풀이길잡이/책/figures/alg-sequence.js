/* 1부 대수 8단원 「등차수열과 등비수열」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* aₙ = 53 − 3n : 제17항까지 양수, 그 뒤로 음수 */
  arithMax() {
    const p = plot({ x: [-0.5, 27], y: [-20, 58], h: 260 }).axis({ xName: 'n' });
    for (let n = 1; n <= 22; n++) {
      const v = 53 - 3 * n;
      p.seg(n, 0, n, v, v > 0 ? 'fig-curve' : 'fig-curve-soft').dot(n, v, v > 0 ? 'fig-dot' : 'fig-dot-accent');
    }
    return p
      .tick(17, '17').tick(1, '1')
      .text(16.6, 13, `${I('a')}₁₇ = 2`, { cls: 'fig-label', anchor: 'end' })
      .text(22.8, -6, `${I('a')}₁₈ = −1`, { cls: 'fig-label', anchor: 'start' })
      .text(6, 50, '여기까지 더하면 합이 가장 크다', { cls: 'fig-label', anchor: 'start' })
      .svg('첫째항 50, 공차 −3인 등차수열의 항을 막대로 나타냈다. 제17항까지 양수이고 제18항부터 음수라 합은 제17항까지 더할 때 가장 크다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
