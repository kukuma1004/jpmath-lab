/* 1부 대수 7단원 「사인법칙과 코사인법칙」 그림
   도형 그림이라 축을 그리지 않는다. 원이 둥글게 보이도록 가로 범위 : 세로 범위 = 604 : (h − 60). */
import { plot, I } from './plot.js';

const { sin, cos, sqrt, PI } = Math;
const at = (deg, r = 1) => [r * cos((deg * PI) / 180), r * sin((deg * PI) / 180)];
const circle = (p, r = 1, cls = 'fig-curve-soft') =>
  p.curve(x => sqrt(Math.max(0, r * r - x * x)), cls, -r, r).curve(x => -sqrt(Math.max(0, r * r - x * x)), cls, -r, r);
const tri = (p, P, Q, R, cls = 'fig-curve') => p.seg(...P, ...Q, cls).seg(...Q, ...R, cls).seg(...R, ...P, cls);

export const figures = {
  /* 외접원과 지름 BA′: ∠A′ = ∠A, ∠BCA′ = 90° 라서 a = 2R sin A */
  circum() {
    const A = at(110), B = at(215), C = at(325), A2 = at(35), O = [0, 0];
    const p = plot({ x: [-3.15, 3.15], y: [-1.25, 1.25] });
    circle(p);
    tri(p, A, B, C);
    return p
      .seg(...B, ...A2, 'fig-chord').seg(...A2, ...C, 'fig-curve-b')
      .dot(...A).dot(...B).dot(...C).dot(...A2, 'fig-dot-accent').dot(...O)
      .text(...A, I('A'), { dy: -10 }).text(...B, I('B'), { anchor: 'end', dx: -8, dy: 8 })
      .text(...C, I('C'), { anchor: 'start', dx: 8, dy: 8 }).text(...A2, `${I('A')}′`, { anchor: 'start', dx: 8, dy: -4 })
      .text(...O, I('O'), { anchor: 'start', dx: 6, dy: 16, cls: 'fig-note' })
      .text(0.02, -0.72, I('a'), { cls: 'fig-label' })
      .text(-0.45, -0.05, '2' + I('R'), { cls: 'fig-note', anchor: 'end' })
      .text(1.45, 0.75, `∠${I('A')}′ = ∠${I('A')}`, { cls: 'fig-note', anchor: 'start' })
      .text(1.45, 0.4, `∠${I('BCA')}′ = 90°`, { cls: 'fig-note', anchor: 'start' })
      .text(1.45, 0.0, `${I('a')} = 2${I('R')} sin ${I('A')}`, { cls: 'fig-label', anchor: 'start' })
      .svg('외접원의 지름 BA′을 그으면 각 A′은 각 A와 같고 각 BCA′은 직각이라 a는 2R sin A');
  },

  /* AB = 3, AC = 6, ∠A = 120°, 이등분선 AD = 2 */
  bisector() {
    const a = sqrt(63), B = [0, 0], C = [a, 0], ax = 36 / (2 * a), A = [ax, sqrt(9 - ax * ax)], D = [a / 3, 0];
    const p = plot({ x: [-0.6, 8.6], y: [-0.55, 2.45], h: 260 });
    tri(p, A, B, C);
    return p
      .seg(...A, ...D, 'fig-curve-b')
      .dot(...A).dot(...B).dot(...C).dot(...D, 'fig-dot-accent')
      .text(...A, I('A'), { dy: -10 }).text(...B, I('B'), { anchor: 'end', dx: -8, dy: 6 })
      .text(...C, I('C'), { anchor: 'start', dx: 8, dy: 6 }).text(...D, I('D'), { dy: 22 })
      .text((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, '3', { anchor: 'end', dx: -8 })
      .text((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, '6', { anchor: 'start', dx: 6, dy: -6 })
      .text(A[0] - 0.12, A[1] - 0.55, '60°', { cls: 'fig-note', anchor: 'end' })
      .text(A[0] + 0.2, A[1] - 0.45, '60°', { cls: 'fig-note', anchor: 'start' })
      .text((A[0] + D[0]) / 2, (A[1] + D[1]) / 2 - 0.2, I('l'), { anchor: 'start', dx: 8 })
      .svg('삼각형 ABC에서 AB는 3, AC는 6, 각 A는 120도. 각 A의 이등분선 AD가 넓이를 둘로 나누고 길이는 2');
  },

  /* 정삼각형 ABC 의 외접원, 호 BC 위의 점 P: PA = PB + PC */
  ptolemy() {
    const A = at(90), B = at(210), C = at(330), P = at(253.57);
    const p = plot({ x: [-3.15, 3.15], y: [-1.25, 1.25] });
    circle(p);
    tri(p, A, B, C);
    return p
      .seg(...P, ...B, 'fig-curve-b').seg(...P, ...C, 'fig-curve-b').seg(...P, ...A, 'fig-chord')
      .dot(...A).dot(...B).dot(...C).dot(...P, 'fig-dot-accent')
      .text(...A, I('A'), { dy: -10 }).text(...B, I('B'), { anchor: 'end', dx: -8 })
      .text(...C, I('C'), { anchor: 'start', dx: 8 }).text(...P, I('P'), { dy: 22 })
      .text((P[0] + B[0]) / 2, (P[1] + B[1]) / 2, '3', { cls: 'fig-note', anchor: 'end', dx: -6, dy: 8 })
      .text((P[0] + C[0]) / 2, (P[1] + C[1]) / 2, '5', { cls: 'fig-note', anchor: 'start', dx: 6, dy: 8 })
      .text(1.45, 0.5, `${I('PA')} = ${I('PB')} + ${I('PC')}`, { cls: 'fig-label', anchor: 'start' })
      .text(1.45, 0.15, '= 3 + 5 = 8', { cls: 'fig-note', anchor: 'start' })
      .svg('정삼각형 ABC의 외접원에서 호 BC 위의 점 P까지 거리는 PA가 PB와 PC의 합');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
