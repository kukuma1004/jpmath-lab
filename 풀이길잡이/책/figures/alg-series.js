/* 1부 대수 9단원 「∑와 여러 가지 수열의 합」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 1 + 2 + … + 5 계단 두 개 = 5 × 6 직사각형 */
  staircase() {
    const n = 5;
    const p = plot({ x: [-0.8, 17.1], y: [-0.4, 6.7] });
    for (let k = 1; k <= n; k++) {
      p.fill(() => k, () => 0, k - 1, k, 'fig-fill-a', 2);
      p.fill(() => n + 1, () => k, k - 1, k, 'fig-fill-b', 2);
    }
    for (let x = 0; x <= n; x++) p.seg(x, 0, x, n + 1, 'fig-guide');
    for (let y = 0; y <= n + 1; y++) p.seg(0, y, n, y, 'fig-guide');
    for (let k = 1; k <= n; k++) { p.seg(k - 1, k, k, k, 'fig-curve'); if (k < n) p.seg(k, k, k, k + 1, 'fig-curve'); }
    for (let k = 1; k <= n; k++) p.text(k - 0.5, k / 2, String(k), { cls: 'fig-note', dy: 4 });
    p.seg(0, 0, n, 0, 'fig-line').seg(n, 0, n, n + 1, 'fig-line').seg(n, n + 1, 0, n + 1, 'fig-line').seg(0, n + 1, 0, 0, 'fig-line');
    return p
      .text(n / 2, -0.15, `${I('n')} = 5`, { cls: 'fig-note', dy: 14 })
      .text(-0.2, (n + 1) / 2, `${I('n')} + 1`, { cls: 'fig-note', anchor: 'end' })
      .text(6.2, 4.6, '아래 계단: 1 + 2 + 3 + 4 + 5', { cls: 'fig-note', anchor: 'start' })
      .text(6.2, 3.6, '위 계단: 거꾸로 같은 합', { cls: 'fig-note', anchor: 'start' })
      .text(6.2, 2.2, `두 계단 = ${I('n')}(${I('n')} + 1) = 30`, { cls: 'fig-label', anchor: 'start' })
      .text(6.2, 1.2, `한 계단 = ${I('n')}(${I('n')} + 1) ÷ 2 = 15`, { cls: 'fig-label', anchor: 'start' })
      .svg('1부터 5까지의 합을 계단으로 그리고 같은 계단을 뒤집어 붙이면 5 곱하기 6 직사각형이 된다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
