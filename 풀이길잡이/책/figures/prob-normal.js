/* 3부 확률과 통계 9단원 「정규분포」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* N(50, 4²)에서 X ≥ 56 → Z ≥ 1.5 */
  standardize() {
    const m = 50, s = 4;
    const f = x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
    const p = plot({ x: [35, 70], y: [-0.03, 0.115], h: 250 });
    p.seg(35.5, 0, 65, 0, 'fig-line')
      .fill(f, () => 0, 56, 65, 'fig-fill-b')
      .fill(f, () => 0, 50, 56, 'fig-fill-a')
      .curve(f, 'fig-curve', 35.5, 65)
      .vguide(50, f(50))
      .vguide(56, f(56));
    for (const [x, z] of [[42, '−2'], [46, '−1'], [50, '0'], [56, '1.5']]) {
      p.text(x, 0, String(x), { cls: 'fig-note', dy: 16 }).text(x, 0, z, { cls: 'fig-note', dy: 32 });
    }
    return p
      .text(35.6, 0, I('x'), { cls: 'fig-note', anchor: 'start', dy: 16 })
      .text(35.6, 0, I('z'), { cls: 'fig-note', anchor: 'start', dy: 32 })
      .text(53, 0.05, '0.4332', { cls: 'fig-note' })
      .text(60.5, 0.035, '0.5 − 0.4332', { cls: 'fig-note', anchor: 'start' })
      .text(60.5, 0.018, '= 0.0668', { cls: 'fig-label', anchor: 'start' })
      .text(50, f(50), `${I('m')} = 50`, { cls: 'fig-label', anchor: 'end', dx: -8, dy: -4 })
      .svg('정규분포 N(50, 4²)의 곡선. 50부터 56까지 넓이 0.4332, 56보다 오른쪽 넓이 0.0668을 칠했다. 아래에 x와 표준화한 z를 함께 적었다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
