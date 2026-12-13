/* 3부 확률과 통계 1단원 「중복순열과 같은 것이 있는 순열」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 가로 5칸 · 세로 3칸 바둑판, A(0,0) → B(5,3), P(2,1) */
  grid() {
    const p = plot({ x: [-0.8, 11.9], y: [-0.6, 3.6], h: 260 });
    for (let x = 0; x <= 5; x++) p.seg(x, 0, x, 3, 'fig-curve-soft');
    for (let y = 0; y <= 3; y++) p.seg(0, y, 5, y, 'fig-curve-soft');
    /* P 를 지나는 경로 하나 */
    p.seg(0, 0, 2, 0, 'fig-curve').seg(2, 0, 2, 1, 'fig-curve').seg(2, 1, 4, 1, 'fig-curve').seg(4, 1, 4, 3, 'fig-curve').seg(4, 3, 5, 3, 'fig-curve');
    return p
      .dot(0, 0).dot(5, 3).dot(2, 1, 'fig-dot-accent')
      .text(0, 0, I('A'), { anchor: 'end', dx: -8, dy: 16 })
      .text(5, 3, I('B'), { anchor: 'start', dx: 8, dy: -6 })
      .text(2, 1, I('P'), { anchor: 'end', dx: -6, dy: -8 })
      .text(6.2, 2.7, '→ 5개, ↑ 3개를 나열', { cls: 'fig-note', anchor: 'start' })
      .text(6.2, 2.0, `전체 8! ÷ (5! 3!) = 56`, { cls: 'fig-label', anchor: 'start' })
      .text(6.2, 1.2, `${I('P')}를 지남 3 × 10 = 30`, { cls: 'fig-label', anchor: 'start' })
      .text(6.2, 0.4, `${I('P')}를 피함 56 − 30 = 26`, { cls: 'fig-label', anchor: 'start' })
      .svg('가로 5칸 세로 3칸 바둑판에서 A에서 B까지 최단 경로. P를 지나는 길 하나를 굵게 그렸다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
