/* 2부 미적분Ⅰ 4단원 「증가·감소와 극값」 그림 */
import { plot, I } from './plot.js';

const cubic = x => x ** 3 - 3 * x;

export const figures = {
  /* y = x⁴ − 4x³: x = 0 은 수평 접선이지만 극값이 아니고, x = 3 은 극소 */
  flatNotExtreme() {
    const f = x => x ** 4 - 4 * x ** 3;
    return plot({ x: [-1.4, 4.3], y: [-31, 13] }).axis({ y: true })
      .curve(f, 'fig-curve', -1.35, 4.17)
      .seg(-0.9, 0, 0.9, 0, 'fig-line').seg(2.2, -27, 3.8, -27, 'fig-line')
      .dot(0, 0, 'fig-dot-accent').dot(3, -27, 'fig-dot-accent')
      .tick(3, '3')
      .text(0, 0, `${I('f')}′ = 0, 극값 아님`, { cls: 'fig-note', anchor: 'start', dx: 14, dy: 26 })
      .text(3, -27, '극소 −27', { cls: 'fig-note', anchor: 'middle', dy: 22 })
      .svg('y=x⁴−4x³. x=0에서 접선은 수평이지만 양옆에서 모두 내려가 극값이 아니다. x=3에서는 내려가다 올라가 극소');
  },
  /* f′(x) = (x+1)²(x−2)³(x−4) 를 줄여 그린 모양과 부호 */
  signTable() {
    const fp = x => ((x + 1) ** 2 * (x - 2) ** 3 * (x - 4)) / 30;
    const p = plot({ x: [-1.9, 4.7], y: [-1.6, 2.6] }).axis({ y: true, yName: `${I('y')} = ${I('f')}′(${I('x')})` })
      .curve(fp, 'fig-curve', -1.9, 4.7, 400)
      .dot(-1, 0, 'fig-dot-accent').dot(2, 0, 'fig-dot-accent').dot(4, 0, 'fig-dot-accent')
      .tick(-1, '−1').tick(2, '2').tick(4, '4');
    for (const [x, s] of [[-1.6, '+'], [0.5, '+'], [3, '−'], [4.45, '+']]) {
      p.text(x, 0, s, { cls: 'fig-area', dy: s === '+' ? -8 : 22 });
    }
    return p
      .text(-1, 0, '2번: 그대로', { cls: 'fig-note', anchor: 'middle', dy: 44 })
      .text(2, 0, '3번: 바뀐다', { cls: 'fig-note', anchor: 'middle', dy: 44 })
      .text(4, 0, '1번: 바뀐다', { cls: 'fig-note', anchor: 'start', dx: 8, dy: 40 })
      .svg('도함수 (x+1)²(x−2)³(x−4)의 부호. 짝수 번 겹친 −1에서는 부호가 그대로이고, 홀수 번 겹친 2와 4에서 바뀐다');
  },
  /* y = f′(x) = −x² + 4x − 3: x축과 만나는 1, 3 이 f의 극값, 꼭짓점 2 는 가장 가파른 곳 */
  derivativeGraph() {
    const fp = x => -x * x + 4 * x - 3;
    return plot({ x: [-0.4, 4.4], y: [-4, 2] }).axis({ y: true, yName: `${I('y')} = ${I('f')}′(${I('x')})` })
      .curve(fp, 'fig-curve', -0.4, 4.4)
      .vguide(2, 0, 1)
      .dot(1, 0, 'fig-dot-accent').dot(3, 0, 'fig-dot-accent').dot(2, 1, 'fig-dot-solid')
      .tick(1, '1').tick(2, '2').tick(3, '3')
      .text(1, 0, `${I('f')} 극소`, { cls: 'fig-note', anchor: 'end', dx: -10, dy: -10 })
      .text(3, 0, `${I('f')} 극대`, { cls: 'fig-note', anchor: 'start', dx: 10, dy: -10 })
      .text(2, 1, `${I('f')}가 가장 가파른 곳`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: -4 })
      .svg('도함수 y=−x²+4x−3의 그래프. x축과 만나며 부호가 바뀌는 1과 3이 f의 극값이고, 꼭짓점 x=2는 f의 기울기가 가장 큰 곳이다');
  },
  /* f′(x) = 3x² − 6x + a 를 [1, 3] 에서 본다: a = −9 이면 양 끝이 모두 0 이하 */
  intervalCheck() {
    const fp = a => x => 3 * x * x - 6 * x + a;
    return plot({ x: [-1.6, 4.2], y: [-14, 9] }).axis({ y: true })
      .fill(() => 0, fp(-9), 1, 3, 'fig-fill-a')
      .curve(fp(-6), 'fig-curve-soft', -1.3, 3.85)
      .curve(fp(-9), 'fig-curve', -1.6, 4.2)
      .vguide(1, 0, -12)
      .dot(1, -12, 'fig-dot-accent').dot(3, 0, 'fig-dot-accent').dot(3, 3, 'fig-dot')
      .tick(1, '1').tick(3, '3')
      .text(1, -12, `${I('f')}′(1) = −12`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 4 })
      .text(3, 0, `${I('f')}′(3) = 0`, { cls: 'fig-note', anchor: 'start', dx: 12, dy: 16 })
      .text(3, 3, `${I('a')} = −6이면 위로 나온다`, { cls: 'fig-note', anchor: 'end', dx: -12, dy: -6 })
      .svg('도함수 3x²−6x+a는 아래로 볼록하다. 구간 [1, 3]에서 가장 높은 곳은 양 끝이라 a=−9이면 구간 전체가 x축 아래(0 포함)에 있다. 점선은 a=−6');
  },
  /* x³ − 3x 를 [−3, 2] 에서: 후보는 양 끝과 극점 */
  closedInterval() {
    return plot({ x: [-3.5, 2.7], y: [-20, 6] }).axis({ y: true })
      .curve(cubic, 'fig-curve-soft', -3.5, 2.6)
      .curve(cubic, 'fig-curve', -3, 2)
      .hguide(2, -3.3, 2.5)
      .vguide(-3, 0, -18).vguide(2, 0, 2)
      .dot(-3, -18, 'fig-dot-accent').dot(-1, 2, 'fig-dot-accent').dot(1, -2, 'fig-dot-accent').dot(2, 2, 'fig-dot-accent')
      .tick(-3, '−3').tick(2, '2')
      .text(-1, 2, '극대 2', { cls: 'fig-note', anchor: 'middle', dy: -12 })
      .text(1, -2, '극소 −2', { cls: 'fig-note', anchor: 'start', dx: 10, dy: 18 })
      .text(2, 2, '끝 2', { cls: 'fig-note', anchor: 'start', dx: 10, dy: -8 })
      .text(-3, -18, '끝 −18 (최솟값)', { cls: 'fig-note', anchor: 'start', dx: 12, dy: 4 })
      .svg('닫힌구간 [−3, 2]에서 y=x³−3x. 후보는 양 끝 −18, 2와 극값 2, −2이고 최댓값 2, 최솟값 −18. 점선은 구간 밖');
  },
  /* g(t) = [−2, t] 에서 x³ − 3x 의 최댓값: 따라가다 멈추고 다시 따라간다 */
  slidingMax() {
    const g = t => (t <= -1 ? cubic(t) : t <= 2 ? 2 : cubic(t));
    return plot({ x: [-2.5, 2.7], y: [-3, 8.4] }).axis({ y: true, xName: I('t') })
      .curve(cubic, 'fig-curve-soft', -2.3, 2.55)
      .curve(g, 'fig-curve-b', -2, 2.5, 400)
      .vguide(-1, 0, 2).vguide(2, 0, 2)
      .dot(-2, -2, 'fig-dot-solid').dot(-1, 2, 'fig-dot-accent').dot(2, 2, 'fig-dot-accent')
      .tick(-2, '−2').tick(-1, '−1').tick(2, '2')
      .text(0.5, 2, '멈춘다(극댓값 2)', { cls: 'fig-note', anchor: 'middle', dy: -12 })
      .text(2.3, cubic(2.3), '다시 따라간다', { cls: 'fig-note', anchor: 'end', dx: -12 })
      .text(-1.6, cubic(-1.6), `${I('g')}(${I('t')})`, { cls: 'fig-note', anchor: 'end', dx: -12 })
      .svg('굵은 선은 g(t), 점선은 y=x³−3x. g는 t=−1까지 f(t)를 따라 오르고, 극댓값 2에서 멈췄다가, 같은 높이의 점 t=2부터 다시 따라간다');
  },
  /* 3x⁴ − 4x³ − 12x²: 두 극솟값 −5, −32 중 작은 쪽이 최솟값 */
  quarticMin() {
    const f = x => 3 * x ** 4 - 4 * x ** 3 - 12 * x * x;
    return plot({ x: [-1.9, 3.1], y: [-36, 14] }).axis({ y: true })
      .curve(f, 'fig-curve', -1.85, 3.0)
      .hguide(-32, -1.8, 3.0)
      .vguide(2, 0, -32)
      .dot(-1, -5, 'fig-dot-accent').dot(0, 0, 'fig-dot').dot(2, -32, 'fig-dot-accent')
      .tick(2, '2')
      .text(-1, -5, `극솟값 −5 (${I('x')} = −1)`, { cls: 'fig-note', anchor: 'middle', dy: 24 })
      .text(0, 0, '극댓값 0', { cls: 'fig-note', anchor: 'start', dx: 10, dy: -10 })
      .text(2, -32, '최솟값 −32', { cls: 'fig-note', anchor: 'middle', dy: 22 })
      .svg('y=3x⁴−4x³−12x². 극솟값은 −5와 −32 두 개이고, 작은 쪽 −32가 최솟값이다. 최댓값은 없다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
