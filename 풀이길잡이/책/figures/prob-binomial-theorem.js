/* 3부 확률과 통계 3단원 「이항정리」 그림 */
import { plot, I } from './plot.js';

const C = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };

export const figures = {
  /* 파스칼의 삼각형 0~8행, ₃C₀ + ₄C₁ + ₅C₂ + ₆C₃ + ₇C₄ = ₈C₄ */
  pascal() {
    const p = plot({ x: [-4.6, 9.2], y: [-8.6, 0.6], h: 340 });
    const box = (x, y, cls) => p.fill(() => y + 0.38, () => y - 0.38, x - 0.4, x + 0.4, cls, 2);
    const stick = [[3, 0], [4, 1], [5, 2], [6, 3], [7, 4]];
    for (const [n, k] of stick) box(k - n / 2, -n, 'fig-fill-a');
    box(0, -8, 'fig-fill-b');
    for (let n = 0; n <= 8; n++) for (let k = 0; k <= n; k++) {
      const hot = stick.some(([a, b]) => a === n && b === k) || (n === 8 && k === 4);
      p.text(k - n / 2, -n, String(C(n, k)), { cls: hot ? 'fig-label' : 'fig-note', dy: 5 });
    }
    return p
      .text(2.6, -1.0, '위의 이웃한 두 수의 합 = 아래 수', { cls: 'fig-note', anchor: 'start' })
      .text(2.6, -2.1, '1 + 4 + 10 + 20 + 35 = 70', { cls: 'fig-label', anchor: 'start' })
      .text(2.6, -3.0, `대각선을 따라 더하면 꺾인 자리 하나`, { cls: 'fig-note', anchor: 'start' })
      .svg('파스칼의 삼각형 0행부터 8행까지. 3C0, 4C1, 5C2, 6C3, 7C4를 칠했고 그 합 70이 8C4 자리에 있다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
