/* 2부 미적분Ⅰ 6단원 「방정식과 부등식」 그림 */
import { plot, I } from './plot.js';

/* [a, b]에서 부호가 바뀌는 근 하나(이분법) */
const root = (f, a, b) => {
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; }
  return (a + b) / 2;
};
const cubic = x => x ** 3 - 3 * x;

export const figures = {
  /* 2x³ − 3x² − 12x: 극댓값 7, 극솟값 −20 사이의 수평선은 세 번 만난다 */
  levelLines() {
    const f = x => 2 * x ** 3 - 3 * x * x - 12 * x, k = -5, g = x => f(x) - k;
    const xs = [root(g, -2.5, -1), root(g, -1, 2), root(g, 2, 3.6)];
    const p = plot({ x: [-2.7, 3.7], y: [-25, 12] }).axis({ y: true })
      .fill(() => 7, () => -20, -2.7, 3.7, 'fig-fill-a')
      .curve(f, 'fig-curve', -2.65, 3.65)
      .hguide(7, -2.7, 3.7).hguide(-20, -2.7, 3.7)
      .curve(() => k, 'fig-line', -2.7, 3.7)
      .dot(-1, 7, 'fig-dot-accent').dot(2, -20, 'fig-dot-accent');
    xs.forEach(x => p.dot(x, k, 'fig-dot-solid'));
    return p
      .text(-1, 7, '극댓값 7', { cls: 'fig-note', anchor: 'middle', dy: -12 })
      .text(2, -20, '극솟값 −20', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 16 })
      .text(1.2, k, `${I('y')} = ${I('k')}: 세 번 만난다`, { cls: 'fig-note', anchor: 'start', dy: -8 })
      .svg('y=2x³−3x²−12x와 수평선 y=k. 극솟값 −20과 극댓값 7 사이(색칠한 띠)의 수평선은 곡선과 세 번 만난다');
  },
  /* x³ − 3x 를 [0, 2]로 자른 조각: −2 < k ≤ 0 이면 두 번 */
  intervalCount() {
    const k = -1, g = x => cubic(x) - k;
    const xs = [root(g, 0, 1), root(g, 1, 2)];
    const p = plot({ x: [-0.9, 2.6], y: [-2.8, 3.2] }).axis({ y: true })
      .fill(() => 0, () => -2, 0, 2, 'fig-fill-a')
      .curve(cubic, 'fig-curve-soft', -0.85, 2.3)
      .curve(cubic, 'fig-curve', 0, 2)
      .vguide(2, 0, 2).hguide(2, 0, 2)
      .curve(() => k, 'fig-line', 0, 2)
      .dot(0, 0, 'fig-dot-accent').dot(1, -2, 'fig-dot').dot(2, 2, 'fig-dot-accent')
      .tick(1, '1').tick(2, '2');
    xs.forEach(x => p.dot(x, k, 'fig-dot-solid'));
    return p
      .text(0, 0, '끝점 높이 0', { cls: 'fig-note', anchor: 'end', dx: -8, dy: 20 })
      .text(1, -2, '극솟값 −2', { cls: 'fig-note', anchor: 'middle', dy: 22 })
      .text(2, 2, '끝점 높이 2', { cls: 'fig-note', anchor: 'end', dx: -10, dy: -4 })
      .svg('닫힌구간 [0, 2]에서 자른 y=x³−3x. 수평선 높이 k가 −2보다 크고 0 이하이면(색칠한 띠) 두 번 만난다. 끝점 높이 0과 2도 경계다');
  },
  /* |x³ − 3x| = 2: 접하는 두 점 + 뚫는 두 점 */
  absCount() {
    const f = x => Math.abs(cubic(x));
    return plot({ x: [-2.5, 2.5], y: [-0.7, 4.2] }).axis({ y: true })
      .curve(cubic, 'fig-curve-soft', -1.75, 1.75)
      .curve(f, 'fig-curve', -2.3, 2.3, 400)
      .curve(() => 2, 'fig-line', -2.5, 2.5)
      .curve(() => 1, 'fig-chord', -2.5, 2.5)
      .dot(-2, 2, 'fig-dot-solid').dot(-1, 2, 'fig-dot-accent').dot(1, 2, 'fig-dot-accent').dot(2, 2, 'fig-dot-solid')
      .tick(-2, '−2').tick(-1, '−1').tick(1, '1').tick(2, '2')
      .text(0, 2, `${I('k')} = 2: 4개`, { cls: 'fig-note', anchor: 'middle', dy: -10 })
      .text(0, 0, `점선 높이 1: 6개`, { cls: 'fig-note', anchor: 'middle', dy: 44 })
      .svg('y=|x³−3x|는 x축 아래(점선)를 접어 올린 그래프다. 높이 2에서는 접하는 두 점과 뚫는 두 점, 모두 4개. 높이 1에서는 6개');
  },
  /* y = x³ − x 와 점 (0, 2)를 지나는 직선들: 접선 기울기 2가 경계 */
  rotatingLine() {
    const f = x => x ** 3 - x;
    return plot({ x: [-2.2, 2.5], y: [-3.6, 9] }).axis({ y: true })
      .curve(f, 'fig-curve', -1.9, 2.32)
      .curve(x => x + 2, 'fig-curve-soft', -2.2, 2.5)
      .curve(x => 3 * x + 2, 'fig-chord', -2.2, 2.4)
      .curve(x => 2 * x + 2, 'fig-line', -2.2, 2.4)
      .dot(0, 2, 'fig-dot-solid').dot(-1, 0, 'fig-dot-accent')
      .text(0, 2, '(0, 2)', { cls: 'fig-note', anchor: 'end', dx: -10, dy: -8 })
      .text(-1, 0, `${I('m')} = 2: 접한다`, { cls: 'fig-note', anchor: 'start', dx: 10, dy: 24 })
      .text(2.4, 9, `${I('m')} > 2: 세 점`, { cls: 'fig-note', anchor: 'end', dx: -40, dy: 14 })
      .text(2.45, 4.45, `${I('m')} < 2: 한 점`, { cls: 'fig-note', anchor: 'end', dy: 18 })
      .svg('곡선 y=x³−x와 점 (0, 2)를 지나는 직선. 그 점에서 그은 접선(기울기 2, x=−1에서 접함)보다 가파르면 세 점, 완만하면 한 점에서 만난다');
  },
  /* x⁴ − 4x + a: a = 3 이면 x = 1 에서 x축에 닿고, a = 1 이면 아래로 내려간다 */
  alwaysNonneg() {
    const h = a => x => x ** 4 - 4 * x + a;
    return plot({ x: [-1.6, 2.2], y: [-2.6, 8] }).axis({ y: true })
      .fill(() => 0, x => Math.min(0, h(1)(x)), 0.2, 1.6, 'fig-fill-b')
      .curve(h(1), 'fig-curve-soft', -1.3, 1.95)
      .curve(h(3), 'fig-curve', -1.4, 1.95)
      .dot(1, 0, 'fig-dot-accent').dot(1, -2, 'fig-dot')
      .text(1, 0, `${I('a')} = 3: 최솟값 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -10 })
      .text(1, -2, `${I('a')} = 1: 최솟값 −2`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 6 })
      .svg('y=x⁴−4x+a. 최솟값은 x=1에서 a−3이다. a=3이면 x축에 닿고(늘 0 이상), a=1이면 x축 아래로 내려간다(점선)');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
