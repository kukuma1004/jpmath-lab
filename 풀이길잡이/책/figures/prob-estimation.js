/* 3부 확률과 통계 10단원 「표본평균·표본비율과 추정」 그림 */
import { plot, I } from './plot.js';

const normal = (m, s) => x => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

export const figures = {
  /* 모집단 N(50, 8²)와 표본평균 N(50, 2²) */
  narrow() {
    const pop = normal(50, 8), bar = normal(50, 2);
    const p = plot({ x: [26, 74], y: [-0.03, 0.225], h: 250 });
    p.seg(26.5, 0, 73.5, 0, 'fig-line')
      .fill(bar, () => 0, 52, 58, 'fig-fill-b')
      .curve(pop, 'fig-curve-soft', 26.5, 73.5)
      .curve(bar, 'fig-curve', 40, 60)
      .vguide(50, bar(50))
      .vguide(52, bar(52));
    for (const x of [34, 42, 50, 52, 58, 66]) p.text(x, 0, String(x), { cls: 'fig-note', dy: 16 });
    return p
      .text(50, bar(50), `${I('X̄')} ~ ${I('N')}(50, 2²)`, { cls: 'fig-label', anchor: 'start', dx: 10, dy: 6 })
      .text(64, pop(64) + 0.012, `모집단 ${I('N')}(50, 8²)`, { cls: 'fig-note', anchor: 'start' })
      .text(55.2, 0.075, '0.1587', { cls: 'fig-note', anchor: 'start' })
      .svg('모집단 N(50, 8²)의 넓은 점선 곡선과 표본평균 N(50, 2²)의 좁은 실선 곡선. 둘 다 50이 가운데이고, 표본평균이 52 이상인 부분을 칠했다');
  },
  /* 신뢰구간: 가운데 x̄ = 60, 반폭 3.92 */
  interval() {
    const p = plot({ x: [53, 67], y: [-1.2, 1.2], h: 136 });
    p.seg(53.3, 0, 66.7, 0, 'fig-line')
      .seg(56.08, 0, 63.92, 0, 'fig-bracket')
      .seg(56.08, -0.45, 56.08, 0.45, 'fig-bracket')
      .seg(63.92, -0.45, 63.92, 0.45, 'fig-bracket')
      .dot(60, 0, 'fig-dot-solid');
    return p
      .text(60, 0, `${I('x̄')} = 60`, { cls: 'fig-label', dy: -16 })
      .text(56.08, 0, `${I('a')} = 56.08`, { cls: 'fig-note', dy: 30 })
      .text(63.92, 0, `${I('b')} = 63.92`, { cls: 'fig-note', dy: 30 })
      .text(58.04, 0, '− 3.92', { cls: 'fig-note', dy: 16 })
      .text(61.96, 0, '+ 3.92', { cls: 'fig-note', dy: 16 })
      .svg('수직선 위의 신뢰구간. 가운데 x̄ = 60에서 양쪽으로 3.92씩 펴서 a = 56.08부터 b = 63.92까지');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
