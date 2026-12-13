/* 3부 확률과 통계 6단원 「독립과 곱셈정리」 그림 */
import { plot, I } from './plot.js';

const C = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };

export const figures = {
  /* 동전 6번: 앞면 h번 → 위치 3h − 6, 경우의 수 ₆Cₕ 막대 */
  walk() {
    const p = plot({ x: [-8.2, 14.2], y: [-6, 30], h: 260 });
    p.seg(-7.5, 0, 13.5, 0, 'fig-line');
    for (let h = 0; h <= 6; h++) {
      const x = 3 * h - 6, c = C(6, h), hot = h === 3;
      p.fill(() => c, () => 0, x - 0.9, x + 0.9, hot ? 'fig-fill-b' : 'fig-fill-a', 2)
        .text(x, c, String(c), { cls: hot ? 'fig-label' : 'fig-note', dy: -6 })
        .text(x, 0, String(x), { cls: 'fig-note', dy: 16 })
        .text(x, 0, `${I('h')}=${h}`, { cls: 'fig-note', dy: 32 });
    }
    return p
      .text(-7.6, 27.5, '앞면 h번 → 위치 3h − 6', { cls: 'fig-note', anchor: 'start' })
      .text(-7.6, 23.5, '위치 3: 20 ÷ 64 = 5/16', { cls: 'fig-label', anchor: 'start' })
      .svg('동전 6번을 던진 뒤 점의 위치별 경우의 수 막대. 위치 -6, -3, 0, 3, 6, 9, 12에 1, 6, 15, 20, 15, 6, 1가지. 위치 3인 막대를 칠했다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
