/* 1부 대수 10단원 「귀납적 정의와 수학적 귀납법」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* a₆ = 1 에서 거꾸로: 짝수 규칙(÷2)의 앞은 2x, 홀수 규칙(×3+1)의 앞은 (x − 1)/3 */
  backTree() {
    const N = {
      a6: [5, 0, '1'], a5: [4, 0, '2'], a4: [3, 0, '4'],
      a3u: [2, 0.75, '8'], a3d: [2, -0.75, '1'],
      a2u: [1, 0.75, '16'], a2d: [1, -0.75, '2'],
      a1a: [0, 1.25, '32'], a1b: [0, 0.3, '5'], a1c: [0, -0.75, '4']
    };
    const edges = [['a1a', 'a2u', '÷2'], ['a1b', 'a2u', '×3+1'], ['a1c', 'a2d', '÷2'], ['a2u', 'a3u', '÷2'], ['a2d', 'a3d', '÷2'],
      ['a3u', 'a4', '÷2'], ['a3d', 'a4', '×3+1'], ['a4', 'a5', '÷2'], ['a5', 'a6', '÷2']];
    const p = plot({ x: [-0.7, 5.6], y: [-1.3, 1.95], h: 280 });
    for (const [a, b, s] of edges) {
      const [x1, y1] = N[a], [x2, y2] = N[b];
      p.seg(x1 + 0.12, y1, x2 - 0.12, y2, s === '÷2' ? 'fig-curve' : 'fig-curve-b');
      p.text((x1 + x2) / 2, (y1 + y2) / 2, s, { cls: 'fig-note', dy: -6 });
    }
    for (const [k, [x, y, s]] of Object.entries(N)) p.text(x, y, s, { cls: 'fig-label', dy: 6 });
    for (let i = 1; i <= 6; i++) p.text(i - 1, 1.78, `${I('a')}${'₁₂₃₄₅₆'[i - 1]}`, { cls: 'fig-label' });
    return p
      .text(-0.6, -1.22, '첫째항의 합 32 + 5 + 4 = 41', { cls: 'fig-label', anchor: 'start' })
      .svg('a6이 1이 되는 첫째항을 거꾸로 찾는 나무. 1 ← 2 ← 4 ← 8 또는 1 ← 16 또는 2 ← 32, 5, 4');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
