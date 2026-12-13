/* 2부 미적분Ⅰ 10단원 「속도·가속도와 거리」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 위치 x(t) = t³ − 9t² + 24t: t = 2, 4 에서 방향이 바뀐다 */
  directionChange() {
    const x = t => t ** 3 - 9 * t * t + 24 * t;
    return plot({ x: [-0.4, 5.4], y: [-2, 26] }).axis({ y: true, xName: 't', yName: 'x' })
      .curve(x, 'fig-curve', 0, 5.2)
      .vguide(2, 0, x(2)).vguide(4, 0, x(4))
      .dot(2, x(2), 'fig-dot-accent').dot(4, x(4), 'fig-dot-accent')
      .tick(2, '2').tick(4, '4')
      .text(2, x(2), '오른쪽 → 왼쪽', { cls: 'fig-note', dy: -12 })
      .text(4, x(4), '왼쪽 → 오른쪽', { cls: 'fig-note', dy: 22 })
      .text(1, 6, `${I('v')} > 0`, { cls: 'fig-note', anchor: 'start', dx: 8 })
      .text(3, 6, `${I('v')} < 0`, { cls: 'fig-note' })
      .svg('위치 x(t)=t³−9t²+24t의 그래프. 꼭대기 t=2와 골짜기 t=4에서 속도의 부호가 바뀌어 운동 방향이 바뀐다');
  },
  /* 속도 v(t) = 3t² − 6t: [0,2] 아래 넓이 4, [2,3] 위 넓이 4 */
  distance() {
    const v = t => 3 * t * t - 6 * t;
    return plot({ x: [-0.4, 3.5], y: [-4, 10.5] }).axis({ y: true, xName: 't', yName: 'v' })
      .fill(() => 0, v, 0, 2, 'fig-fill-b').fill(v, () => 0, 2, 3, 'fig-fill-a')
      .curve(v, 'fig-curve', -0.25, 3.25)
      .vguide(3, 0, v(3))
      .tick(2, '2').tick(3, '3')
      .text(1, -1.5, '왼쪽으로 4', { cls: 'fig-note' })
      .text(2.5, 4.6, '오른쪽으로 4', { cls: 'fig-note', anchor: 'end', dx: -6 })
      .text(0.3, 8.6, `위치의 변화 4 − 4 = 0,  움직인 거리 4 + 4 = 8`, { cls: 'fig-note', anchor: 'start' })
      .svg('속도 v(t)=3t²−6t. [0, 2]에서는 t축 아래 넓이 4(왼쪽으로 4), [2, 3]에서는 위 넓이 4(오른쪽으로 4). 위치의 변화는 0, 움직인 거리는 8');
  },
  /* 0 ≤ t ≤ 3 에서 v = t² − 2t, t ≥ 3 에서 a = 2 이므로 v = 2t − 3 */
  piecewise() {
    const v = t => (t <= 3 ? t * t - 2 * t : 2 * t - 3);
    return plot({ x: [-0.4, 4.6], y: [-2, 6.2] }).axis({ y: true, xName: 't', yName: 'v' })
      .fill(() => 0, v, 0, 2, 'fig-fill-b').fill(v, () => 0, 2, 4, 'fig-fill-a')
      .curve(t => t * t - 2 * t, 'fig-curve', -0.2, 3)
      .curve(t => 2 * t - 3, 'fig-curve', 3, 4.4)
      .vguide(3, 0, 3).vguide(4, 0, 5)
      .dot(3, 3, 'fig-dot-accent')
      .tick(2, '2').tick(3, '3').tick(4, '4')
      .text(3, 3, `${I('v')}(3) = 3에서 잇는다`, { cls: 'fig-note', anchor: 'end', dx: -10, dy: -6 })
      .text(0.3, 5.1, `${I('t')} ≥ 3: ${I('a')} = 2이므로 ${I('v')} = 2${I('t')} − 3`, { cls: 'fig-note', anchor: 'start' })
      .text(1, -0.45, '4/3', { cls: 'fig-note' })
      .svg('0≤t≤3에서 v=t²−2t, t≥3에서는 가속도 2. 경계의 속도 v(3)=3에서 출발해 v=2t−3으로 잇는다. 거리는 4/3+4/3+4=20/3');
  },
  /* 위치 x(t) = t²(t − 2)²: 0 에서 출발해 1 만큼 갔다가 2 에서 돌아온다 */
  roundTrip() {
    const x = t => t * t * (t - 2) ** 2;
    return plot({ x: [-0.4, 2.6], y: [-0.25, 1.5] }).axis({ y: true, xName: 't', yName: 'x' })
      .curve(x, 'fig-curve', 0, 2.25)
      .vguide(1, 0, 1)
      .dot(0, 0, 'fig-dot-accent').dot(2, 0, 'fig-dot-accent').dot(1, 1, 'fig-dot-accent')
      .tick(1, '1').tick(2, '2')
      .text(1, 1, '가장 먼 곳 1 = 거리 2의 절반', { cls: 'fig-note', dy: -12 })
      .text(0.5, x(0.5), '갈 때 1', { cls: 'fig-note', anchor: 'end', dx: -8 })
      .text(1.5, x(1.5), '올 때 1', { cls: 'fig-note', anchor: 'start', dx: 8 })
      .svg('위치 x(t)=t²(t−2)². t=0과 t=2에서 원점에 있고 t=1에서 한 번 방향을 바꾼다. 갈 때 1, 올 때 1이라 거리는 2, 가장 먼 거리는 그 절반인 1');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
