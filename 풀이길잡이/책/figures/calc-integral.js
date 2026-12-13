/* 2부 미적분Ⅰ 7단원 「정적분의 성질과 넓이」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* f(x) = 2x³ − x² + x + C: 도함수가 같은 곡선들, 점 (1, 3)을 지나는 것은 C = 1 */
  antiderivative() {
    const F = C => x => 2 * x ** 3 - x * x + x + C;
    const p = plot({ x: [-1.3, 1.7], y: [-5, 8] }).axis({ y: true });
    for (const C of [-3, -1, 3, 5]) p.curve(F(C), 'fig-curve-soft', -1.3, 1.7);
    return p.curve(F(1), 'fig-curve', -1.3, 1.7)
      .dot(1, 3, 'fig-dot-accent')
      .text(1.65, -4.4, `점 (1, 3)을 지나는 것은 ${I('C')} = 1 하나`, { cls: 'fig-note', anchor: 'end' })
      .text(1.65, -3.5, `${I('C')}가 다르면 위아래로만 옮겨진다`, { cls: 'fig-note', anchor: 'end' })
      .svg('f′(x)=6x²−2x+1을 만족시키는 곡선들은 모양이 같고 높이만 다르다(점선). 점 (1, 3)을 지나는 것은 C=1 하나');
  },
  /* y = x³: [−1.4, 1.4]에서 위아래 넓이가 같아 지워진다 */
  symmetric() {
    const f = x => x ** 3;
    return plot({ x: [-1.8, 1.8], y: [-3.2, 3.2] }).axis({ y: true })
      .fill(f, () => 0, 0, 1.4, 'fig-fill-a').fill(() => 0, f, -1.4, 0, 'fig-fill-b')
      .curve(f, 'fig-curve', -1.5, 1.5)
      .vguide(-1.4, 0, f(-1.4)).vguide(1.4, 0, f(1.4))
      .tick(-1.4, `−${I('a')}`).tick(1.4, I('a'))
      .text(0.95, 0.35, '+', { cls: 'fig-area' })
      .text(-0.95, -0.35, '−', { cls: 'fig-area', dy: 12 })
      .text(-1.7, 2.4, '홀수 차: 같은 크기로 지워진다', { cls: 'fig-note', anchor: 'start' })
      .svg('y=x³을 −a부터 a까지 적분하면 오른쪽 위 넓이와 왼쪽 아래 넓이가 같아 0이 된다');
  },
  /* x³ − 3x² + 2x + 5 를 [0, 2]에서: 대칭 중심 (1, 5) 위아래가 지워져 2 × 5 */
  cubicCenter() {
    const f = x => x ** 3 - 3 * x * x + 2 * x + 5;
    return plot({ x: [-0.5, 2.6], y: [-0.8, 7.2] }).axis({ y: true })
      .fill(() => 5, () => 0, 0, 2, 'fig-fill-a')
      .fill(f, () => 5, 0, 1, 'fig-fill-b').fill(() => 5, f, 1, 2, 'fig-fill-b')
      .curve(f, 'fig-curve', -0.4, 2.45)
      .hguide(5, -0.5, 2.6).vguide(2, 0, 5)
      .dot(1, 5, 'fig-dot-accent')
      .tick(1, I('m') + ' = 1').tick(2, '2')
      .text(1, 5, `(${I('m')}, ${I('f')}(${I('m')})) = (1, 5)`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -12 })
      .text(1, 2.5, '넓이 2 × 5', { cls: 'fig-note' })
      .svg('y=x³−3x²+2x+5를 [0, 2]에서 적분. 대칭 중심 (1, 5)를 기준으로 위로 나온 조각과 아래로 들어간 조각이 같아, 정적분은 직사각형 2×5와 같다');
  },
  /* |x² − 2x| 를 [0, 3]에서: 아래 조각을 접어 올린다 */
  absIntegral() {
    const f = x => x * x - 2 * x;
    return plot({ x: [-0.5, 3.4], y: [-1.4, 3.6] }).axis({ y: true })
      .fill(x => Math.abs(f(x)), () => 0, 0, 3, 'fig-fill-a')
      .curve(f, 'fig-curve-soft', 0, 2)
      .curve(x => Math.abs(f(x)), 'fig-curve', -0.4, 3.25, 300)
      .vguide(3, 0, 3)
      .tick(2, '2').tick(3, '3')
      .text(1, 1, '접어 올린 조각 4/3', { cls: 'fig-note', dy: 20 })
      .text(2.6, 0.5, '4/3', { cls: 'fig-note' })
      .svg('y=|x²−2x|. 점선은 x축 아래에 있던 원래 조각이다. [0, 2]의 접어 올린 조각 4/3과 [2, 3]의 조각 4/3을 더해 8/3');
  },
  /* y = x³ 과 y = x 사이: 교점 −1, 0, 1 에서 위아래가 바뀐다 */
  areaBetween() {
    const f = x => x ** 3, g = x => x;
    return plot({ x: [-1.6, 1.6], y: [-1.7, 1.7] }).axis({ y: true })
      .fill(f, g, -1, 0, 'fig-fill-a').fill(g, f, 0, 1, 'fig-fill-a')
      .curve(f, 'fig-curve', -1.2, 1.2)
      .curve(g, 'fig-line', -1.6, 1.6)
      .dot(-1, -1, 'fig-dot-accent').dot(0, 0, 'fig-dot-accent').dot(1, 1, 'fig-dot-accent')
      .tick(-1, '−1').tick(1, '1')
      .text(1.2, f(1.2), `${I('y')} = ${I('x')}³`, { cls: 'fig-note', anchor: 'end', dx: -10 })
      .text(1.5, 1.5, `${I('y')} = ${I('x')}`, { cls: 'fig-note', anchor: 'end', dy: 16 })
      .text(-0.42, -1.1, `[−1, 0]: ${I('x')}³이 위`, { cls: 'fig-note' })
      .text(0.42, 1.1, `[0, 1]: ${I('x')}가 위`, { cls: 'fig-note' })
      .svg('y=x³과 y=x는 x=−1, 0, 1에서 만난다. [−1, 0]에서는 x³이 위, [0, 1]에서는 x가 위라서 교점 0에서 나눈다');
  },
  /* y = x² − 2x: [0, 2] 아래 넓이와 [2, 3] 위 넓이가 같다 ⇔ ∫₀³ = 0 */
  equalAreas() {
    const f = x => x * x - 2 * x;
    return plot({ x: [-0.6, 3.6], y: [-1.6, 3.8] }).axis({ y: true })
      .fill(() => 0, f, 0, 2, 'fig-fill-b').fill(f, () => 0, 2, 3, 'fig-fill-a')
      .curve(f, 'fig-curve', -0.5, 3.35)
      .vguide(3, 0, 3)
      .tick(2, '2').tick(3, I('k') + ' = 3')
      .text(1, -0.4, `${I('S')}₁`, { cls: 'fig-area' })
      .text(2.7, 0.9, `${I('S')}₂`, { cls: 'fig-area' })
      .text(0.2, 3.2, `${I('S')}₁ = ${I('S')}₂ ⇔ ∫₀ᵏ (${I('x')}² − 2${I('x')}) ${I('dx')} = 0`, { cls: 'fig-note', anchor: 'start' })
      .svg('y=x²−2x에서 [0, 2]의 x축 아래 넓이 S₁과 [2, k]의 위 넓이 S₂가 같으면 0부터 k까지의 정적분이 0이다. k=3');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
