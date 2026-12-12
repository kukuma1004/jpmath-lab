/* 2부 미적분Ⅰ 3단원 「미분계수와 접선」 그림 */
import { plot, I } from './plot.js';

/* 점 (x0, y0)를 지나는 기울기 m 직선 */
const line = (x0, y0, m) => x => y0 + m * (x - x0);

export const figures = {
  /* 할선이 접선으로 모인다: y = x²/2 + 1, a = 1 */
  secant() {
    const f = x => x * x / 2 + 1, a = 1;
    let p = plot({ x: [-0.6, 3.9], y: [-0.4, 8.4] }).axis({ y: true }).curve(f, 'fig-curve', -0.6, 3.75);
    for (const h of [2.2, 1.2, 0.5]) {
      const m = (f(a + h) - f(a)) / h;
      p = p.curve(line(a, f(a), m), 'fig-chord', -0.3, 3.6).dot(a + h, f(a + h));
    }
    return p.curve(line(a, f(a), 1), 'fig-line', -0.5, 3.6)
      .dot(a, f(a), 'fig-dot-accent')
      .tick(a, I('a'))
      .text(3.5, f(a) + 2.5, '접선', { cls: 'fig-note', anchor: 'end', dy: 22 })
      .text(1.95, 7.6, `할선: ${I('h')}가 줄면 접선에 붙는다`, { cls: 'fig-note', anchor: 'start' })
      .svg('x=a에서 오른쪽 점을 가까이 옮길수록 할선이 접선에 다가간다. 그 기울기의 극한이 f′(a)이다');
  },
  /* x³ + 5x (x < 1) 와 4x² + 2 (x ≥ 1): 값 6, 기울기 8 로 이어진다 */
  join() {
    const g = x => x ** 3 + 5 * x, h = x => 4 * x * x + 2;
    return plot({ x: [-0.3, 2.0], y: [-1.2, 16] }).axis({ y: true })
      .curve(g, 'fig-curve-soft', 1, 1.75).curve(h, 'fig-curve-soft', 0.15, 1)
      .curve(g, 'fig-curve', -0.2, 1).curve(h, 'fig-curve', 1, 1.86)
      .curve(line(1, 6, 8), 'fig-line', 0.45, 1.55)
      .vguide(1, 0, 6).dot(1, 6, 'fig-dot-accent')
      .tick(1, '1')
      .text(0.3, g(0.3), `${I('x')}³ + 5${I('x')}`, { cls: 'fig-note', anchor: 'start', dx: 10, dy: 14 })
      .text(1.62, h(1.62), `4${I('x')}² + 2`, { cls: 'fig-note', anchor: 'end', dx: -12 })
      .text(1, 6, '값 6, 기울기 8', { cls: 'fig-note', anchor: 'start', dx: 14, dy: 22 })
      .svg('두 식이 x=1에서 값 6과 기울기 8을 함께 맞춰 꺾이지 않고 이어진다. 점선은 각 식을 경계 너머로 이은 것');
  },
  /* |(x + 1)(x − 1)²|: 단근 −1 에서 꺾이고 중근 1 에서 매끄럽다 */
  corner() {
    const f = x => (x + 1) * (x - 1) ** 2;
    return plot({ x: [-1.7, 2.1], y: [-1.6, 4.4] }).axis({ y: true })
      .curve(f, 'fig-curve-soft', -1.45, -1)
      .curve(x => Math.abs(f(x)), 'fig-curve', -1.6, 2.0, 400)
      .dot(-1, 0, 'fig-dot-accent').dot(1, 0, 'fig-dot-accent')
      .tick(-1, '−1').tick(1, '1')
      .text(-1, 0, '단근: 꺾인다', { cls: 'fig-note', anchor: 'start', dx: 16, dy: 22 })
      .text(1, 0, '중근: 매끄럽다', { cls: 'fig-note', anchor: 'start', dx: 14, dy: 22 })
      .svg('y=|(x+1)(x−1)²|. 단근 x=−1에서는 접어 올린 자리가 뾰족하고, 중근 x=1에서는 매끄럽다. 점선은 접기 전의 아래쪽');
  },
  /* y = x³ 의 x = 1 접선 y = 3x − 2 는 x = −2 에서 다시 만난다 */
  tangentMeet() {
    const f = x => x ** 3;
    return plot({ x: [-2.6, 2.2], y: [-10, 7] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.15, 1.9)
      .curve(line(1, 1, 3), 'fig-line', -2.5, 2.1)
      .dot(1, 1, 'fig-dot-accent').dot(-2, -8, 'fig-dot-solid')
      .vguide(-2, 0, -8)
      .tick(1, I('t') + ' = 1').tick(-2, I('s') + ' = −2')
      .text(1, 1, '접점(중근)', { cls: 'fig-note', anchor: 'end', dx: -12, dy: -10 })
      .text(-2, -8, `2${I('t')} + ${I('s')} = 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 4 })
      .svg('y=x³과 x=1에서의 접선 y=3x−2. 곡선에서 접선을 빼면 (x−1)²(x+2)이므로 x=−2에서 다시 만난다');
  },
  /* 점 (1, −3)에서 y = x² 에 그은 두 접선: 접점 t = 3, −1 */
  fromOutside() {
    const f = x => x * x;
    return plot({ x: [-2.4, 4.2], y: [-4.2, 11] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.3, 3.3)
      .curve(line(3, 9, 6), 'fig-line', 0.4, 3.8)
      .curve(line(-1, 1, -2), 'fig-line', -2.2, 1.9)
      .dot(1, -3, 'fig-dot-solid').dot(3, 9, 'fig-dot-accent').dot(-1, 1, 'fig-dot-accent')
      .text(1, -3, '(1, −3)', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 4 })
      .text(3, 9, `${I('t')} = 3`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 14 })
      .text(-1, 1, `${I('t')} = −1`, { cls: 'fig-note', anchor: 'end', dx: -10, dy: 18 })
      .svg('점 (1, −3)에서 포물선 y=x²에 그은 두 접선. 접점의 x좌표 t는 t²−2t−3=0의 두 근 3과 −1이다');
  },
  /* y = x³, [−1, 2]: 현의 기울기 3 과 같은 접선은 c = 1 */
  meanValue() {
    const f = x => x ** 3;
    return plot({ x: [-1.7, 2.5], y: [-4.2, 9.6] }).axis({ y: true })
      .curve(f, 'fig-curve', -1.6, 2.12)
      .seg(-1, -1, 2, 8, 'fig-chord')
      .curve(line(1, 1, 3), 'fig-line', -0.4, 2.4)
      .dot(-1, -1, 'fig-dot-solid').dot(2, 8, 'fig-dot-solid').dot(1, 1, 'fig-dot-accent')
      .vguide(1, 0, 1).vguide(2, 0, 8)
      .tick(-1, '−1').tick(1, I('c') + ' = 1').tick(2, '2')
      .text(0.2, 3.3, '현: 기울기 3', { cls: 'fig-note', anchor: 'end', dx: -6 })
      .text(1, 1, '같은 기울기의 접선', { cls: 'fig-note', anchor: 'start', dx: 14, dy: 18 })
      .svg('y=x³에서 (−1, −1)과 (2, 8)을 잇는 현의 기울기는 3이고, 구간 안의 x=1에서 접선의 기울기도 3이다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
