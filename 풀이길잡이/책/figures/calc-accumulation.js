/* 2부 미적분Ⅰ 9단원 「적분으로 정의된 함수」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* f(t) = t² − 4t + 3: 0부터 쌓으면 [0,1] 더하고 [1,3] 빼고 다시 더한다 */
  accumulate() {
    const f = t => t * t - 4 * t + 3;
    return plot({ x: [-0.6, 4.4], y: [-1.6, 3.6] }).axis({ y: true, xName: 't' })
      .fill(f, () => 0, 0, 1, 'fig-fill-a').fill(() => 0, f, 1, 3, 'fig-fill-b')
      .curve(f, 'fig-curve', -0.25, 4.2)
      .dot(1, 0, 'fig-dot-accent').dot(3, 0, 'fig-dot-accent')
      .text(1, 0, `${I('x')} = 1: ${I('F')} 극대`, { cls: 'fig-note', anchor: 'end', dx: -8, dy: 18 })
      .text(3, 0, `${I('x')} = 3: ${I('F')} 극소`, { cls: 'fig-note', anchor: 'start', dx: 8, dy: 18 })
      .text(0.45, 0.6, '+', { cls: 'fig-area' })
      .text(2, -0.45, '−', { cls: 'fig-area', dy: 6 })
      .text(2.2, 3.1, `${I('y')} = ${I('f')}(${I('t')})`, { cls: 'fig-note', anchor: 'start' })
      .svg('F(x)는 0부터 x까지 f(t)=t²−4t+3 아래 넓이를 부호 있게 쌓은 값. f가 +에서 −로 바뀌는 1에서 F는 극대, −에서 +로 바뀌는 3에서 극소');
  },
  /* f(t) = (t+1)²(t−2)/2: 중근 −1 은 부호 그대로, 단근 2 에서만 부호가 바뀐다 */
  oddRoots() {
    const f = t => (t + 1) ** 2 * (t - 2) / 2;
    return plot({ x: [-2.4, 3.2], y: [-3.2, 2.6] }).axis({ y: true, xName: 't' })
      .curve(f, 'fig-curve', -2.2, 2.85)
      .dot(-1, 0, 'fig-dot').dot(2, 0, 'fig-dot-accent')
      .text(-1, 0, '중근: 닿기만 함', { cls: 'fig-note', dy: -12 })
      .text(-1, 0, `${I('F')}의 극값 아님`, { cls: 'fig-note', dy: 20 })
      .text(2, 0, '단근: 부호 바뀜', { cls: 'fig-note', anchor: 'end', dx: -8, dy: -12 })
      .text(2, 0, `${I('F')}의 극값`, { cls: 'fig-note', anchor: 'start', dx: 8, dy: 18 })
      .svg('피적분함수 f(t)=(t+1)²(t−2)/2. 중근 −1에서는 x축에 닿기만 하고 부호가 그대로라 F의 극값이 아니다. 단근 2에서만 부호가 바뀌어 F는 극값을 하나 갖는다');
  },
  /* 1−h 부터 1+h 까지의 넓이 ≈ 폭 2h × 높이 f(1) */
  averageLimit() {
    const f = t => t * t + 3 * t, a = 1, h = 0.35;
    return plot({ x: [-0.3, 2.2], y: [-0.6, 7.6] }).axis({ y: true, xName: 't' })
      .fill(f, () => 0, a - h, a + h, 'fig-fill-a')
      .curve(f, 'fig-curve', -0.25, 1.9)
      .hguide(f(a), -0.3, a)
      .vguide(a, 0, f(a)).vguide(a - h, 0, f(a - h)).vguide(a + h, 0, f(a + h))
      .dot(a, f(a), 'fig-dot-accent')
      .tick(a - h, `1 − ${I('h')}`).tick(a + h, `1 + ${I('h')}`)
      .text(a, f(a), `높이 ${I('f')}(1) = 4`, { cls: 'fig-note', anchor: 'end', dx: -10, dy: -10 })
      .text(a, 1.6, `폭 2${I('h')}`, { cls: 'fig-note' })
      .svg('t=1을 가운데 두고 양쪽으로 h씩 벌린 구간의 넓이는 폭 2h에 높이 f(1)=4를 곱한 값에 가깝다. h로 나누고 h→0이면 2f(1)=8');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
