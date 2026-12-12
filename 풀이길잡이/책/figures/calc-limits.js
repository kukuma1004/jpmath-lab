/* 2부 미적분Ⅰ 1단원 「극한값과 극한 조건」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 좌극한 2, 우극한 3.5, 함숫값은 오른쪽 조각(꽉 찬 점) */
  oneSided() {
    const left = x => x + 1, right = x => 0.5 * x + 3;
    return plot({ x: [-1.6, 3.6], y: [-0.8, 5.6] }).axis({ y: true })
      .curve(left, 'fig-curve', -1.6, 1).curve(right, 'fig-curve', 1, 3.6)
      .vguide(1, 0, 3.5).hguide(2, 0, 1).hguide(3.5, 0, 1)
      .dot(1, 2).dot(1, 3.5, 'fig-dot-solid')
      .text(0, 2, '좌극한', { cls: 'fig-note', anchor: 'end', dx: -8, dy: 4 })
      .text(0, 3.5, '우극한 = 함숫값', { cls: 'fig-note', anchor: 'end', dx: -8, dy: 4 })
      .tick(1, I('a'))
      .svg('왼쪽 조각은 빈 점 높이 2로, 오른쪽 조각은 꽉 찬 점 높이 3.5로 다가간다. 두 값이 다르면 극한값이 없다');
  },
  /* (x²+x−6)/(x−2) 의 그래프: 직선 x+3 에서 (2,5)만 빈 점 */
  hole() {
    const f = x => x + 3;
    return plot({ x: [-3.6, 4.6], y: [-0.8, 8.2] }).axis({ y: true })
      .curve(f, 'fig-curve', -3.6, 4.6)
      .vguide(2, 0, 5).hguide(5, 0, 2)
      .dot(2, 5)
      .text(2, 5, '분모가 0인 곳은 비어 있다', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 18 })
      .tick(2, '2')
      .text(0, 5, '5', { cls: 'fig-tick-label', anchor: 'end', dx: -8, dy: 5 })
      .svg('y=(x²+x−6)/(x−2)의 그래프는 직선 y=x+3에서 점 (2, 5)만 빠진 모양이고, x→2일 때 높이 5로 다가간다');
  },
  /* (x−1)²(x+2): x=1에서 x축에 접한다 */
  touch() {
    const f = x => (x - 1) ** 2 * (x + 2);
    return plot({ x: [-2.8, 2.4], y: [-3, 6] }).axis({ y: true })
      .curve(f, 'fig-curve', -2.6, 2.3)
      .dot(1, 0, 'fig-dot-accent').dot(-2, 0)
      .tick(1, '1').tick(-2, '−2')
      .text(1.12, -1.4, '두 번 겹친 근: 접한다', { cls: 'fig-note', anchor: 'start' })
      .svg('y=(x−1)²(x+2)의 그래프는 x=1에서 x축에 접하고 x=−2에서 x축을 지난다');
  },
  /* (x²+1)/(2x²+1) → 1/2 */
  asymptote() {
    const f = x => (x * x + 1) / (2 * x * x + 1);
    return plot({ x: [-7, 7], y: [-0.25, 1.25] }).axis({ y: true })
      .hguide(0.5)
      .curve(f, 'fig-curve', -7, 7)
      .text(6.6, 0.5, '높이 1/2', { cls: 'fig-note', anchor: 'end', dy: -8 })
      .text(1.2, 0.95, `${I('y')} = (${I('x')}² + 1) / (2${I('x')}² + 1)`, { cls: 'fig-note', anchor: 'start' })
      .svg('차수가 같은 분수식은 x가 커질수록 최고차항 계수의 비 1/2 높이에 붙는다');
  },
  /* 3 − 2/x ≤ (흔들리는 함수) ≤ 3 + 2/x */
  squeeze() {
    const lo = x => 3 - 2 / x, hi = x => 3 + 2 / x, mid = x => 3 + (1.6 * Math.sin(3.2 * x)) / x;
    return plot({ x: [-0.4, 9], y: [-0.6, 6.2] }).axis({ y: true })
      .fill(hi, lo, 0.75, 9, 'fig-fill-a')
      .curve(hi, 'fig-curve-soft', 0.62, 9).curve(lo, 'fig-curve-soft', 0.62, 9)
      .curve(mid, 'fig-curve', 0.85, 9, 400)
      .hguide(3)
      .text(8.8, 3, '높이 L', { cls: 'fig-note', anchor: 'end', dy: -10 })
      .text(1.1, 5.6, `위아래 두 식이 같은 높이로 모이면 사이의 ${I('f')}도 따라간다`, { cls: 'fig-note', anchor: 'start' })
      .svg('위 식과 아래 식 사이에 끼인 함수는 두 식이 같은 높이 L로 모일 때 함께 L로 간다');
  },
  /* √(x²+6x) 는 직선 x+3 에 붙는다 */
  slant() {
    const f = x => Math.sqrt(x * x + 6 * x), line = x => x + 3, yx = x => x;
    return plot({ x: [-1.2, 9.4], y: [-1.2, 13.2] }).axis({ y: true })
      .curve(yx, 'fig-curve-soft', -1.2, 9.4)
      .curve(line, 'fig-line', -1.2, 9.4)
      .curve(f, 'fig-curve', 0, 9.4, 400)
      .text(8.6, 11.6, `${I('y')} = ${I('x')} + 3`, { cls: 'fig-note', anchor: 'end', dy: -6 })
      .text(9.2, 9.2, `${I('y')} = ${I('x')}`, { cls: 'fig-note', anchor: 'end', dy: 18 })
      .text(3.2, 6.9, `${I('y')} = √(${I('x')}² + 6${I('x')})`, { cls: 'fig-note', anchor: 'start', dx: 14, dy: 22 })
      .svg('y=√(x²+6x)의 그래프는 x가 커질수록 직선 y=x+3에 붙는다. 직선 y=x와의 높이 차는 6/2=3으로 간다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
