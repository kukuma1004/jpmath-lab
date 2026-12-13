/* 3부 확률과 통계 8단원 「이항분포」 그림 */
import { plot, I } from './plot.js';

const C = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };

export const figures = {
  /* B(10, 0.3) 막대, 평균 np = 3 */
  bars() {
    const n = 10, p = 0.3;
    const pr = Array.from({ length: n + 1 }, (_, k) => C(n, k) * p ** k * (1 - p) ** (n - k));
    const g = plot({ x: [-0.8, 14.6], y: [-0.06, 0.33], h: 240 });
    g.seg(-0.5, 0, 10.5, 0, 'fig-line');
    pr.forEach((v, k) => {
      g.fill(() => v, () => 0, k - 0.34, k + 0.34, k === 3 ? 'fig-fill-b' : 'fig-fill-a', 2)
        .text(k, 0, String(k), { cls: 'fig-note', dy: 16 });
    });
    g.vguide(3, 0.3);
    return g
      .text(3, 0.3, `${I('np')} = 3`, { cls: 'fig-label', anchor: 'start', dx: 8, dy: 6 })
      .text(10.9, 0.24, `${I('B')}(10, 0.3)`, { cls: 'fig-label', anchor: 'start' })
      .text(10.9, 0.18, `평균 ${I('np')} = 3`, { cls: 'fig-note', anchor: 'start' })
      .text(10.9, 0.13, `분산 ${I('npq')} = 2.1`, { cls: 'fig-note', anchor: 'start' })
      .svg('이항분포 B(10, 0.3)의 막대그래프. x = 3에서 가장 높고 평균 np = 3에 세로 점선');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
