/* 1부 대수 5단원 「일반각·호도법과 삼각함수」 그림
   원이 둥글게 보이도록 가로 범위 : 세로 범위 = 그림 안쪽 가로 604 : 세로 (h − 60)로 맞춘다. */
import { plot, I } from './plot.js';

const circle = (p, r = 1, cls = 'fig-curve-soft') =>
  p.curve(x => Math.sqrt(Math.max(0, r * r - x * x)), cls, -r, r).curve(x => -Math.sqrt(Math.max(0, r * r - x * x)), cls, -r, r);

export const figures = {
  /* 단위원 위의 점 P(cosθ, sinθ), θ = 2π/3 */
  unitCircle() {
    const t = (2 * Math.PI) / 3, px = Math.cos(t), py = Math.sin(t);
    const p = plot({ x: [-2.22, 2.22], y: [-1.25, 1.25], h: 400 }).axis({ y: true });
    circle(p);
    return p
      .curve(x => Math.sqrt(Math.max(0, 0.09 - x * x)), 'fig-line', 0.3 * Math.cos(t), 0.3)
      .seg(0, 0, px, py, 'fig-curve')
      .seg(px, py, px, 0, 'fig-chord')
      .seg(px, 0, 0, 0, 'fig-curve-b')
      .dot(px, py, 'fig-dot-accent')
      .text(px, py, `${I('P')}(cos ${I('θ')}, sin ${I('θ')})`, { cls: 'fig-note', anchor: 'end', dx: -8, dy: -6 })
      .text(0.12, 0.33, I('θ'), { cls: 'fig-label', anchor: 'start' })
      .text(px, py / 2, `sin ${I('θ')} = ${I('y')}`, { cls: 'fig-note', anchor: 'end', dx: -6 })
      .text(px / 2, 0, `cos ${I('θ')} = ${I('x')}`, { cls: 'fig-note', dy: 16 })
      .text(1, 0, '1', { cls: 'fig-note', anchor: 'start', dx: 4, dy: 14 })
      .svg('단위원 위의 점 P의 좌표가 (cos θ, sin θ)이다. 그림은 θ가 120도일 때로 cos θ는 음수, sin θ는 양수');
  },

  /* 사분면마다 양수인 삼각함수 */
  quadrants() {
    const p = plot({ x: [-2.55, 2.55], y: [-1.1, 1.1], h: 320 }).axis({ y: true });
    circle(p);
    return p
      .text(1.1, 0.55, '모두 +', { cls: 'fig-label', anchor: 'start' })
      .text(-1.1, 0.55, 'sin +', { cls: 'fig-label', anchor: 'end' })
      .text(-1.1, -0.6, 'tan +', { cls: 'fig-label', anchor: 'end' })
      .text(1.1, -0.6, 'cos +', { cls: 'fig-label', anchor: 'start' })
      .text(0.5, 0.45, '1', { cls: 'fig-note' }).text(-0.5, 0.45, '2', { cls: 'fig-note' })
      .text(-0.5, -0.55, '3', { cls: 'fig-note' }).text(0.5, -0.55, '4', { cls: 'fig-note' })
      .svg('사분면마다 양수인 삼각함수: 제1사분면은 모두, 제2사분면은 sin, 제3사분면은 tan, 제4사분면은 cos');
  },

  /* θ = π/3 과 5θ = 5π/3 의 동경은 x축에 대칭 */
  relation() {
    const a = Math.PI / 3;
    const p = plot({ x: [-2.22, 2.22], y: [-1.25, 1.25], h: 400 }).axis({ y: true });
    circle(p);
    return p
      .seg(0, 0, Math.cos(a), Math.sin(a), 'fig-curve')
      .seg(0, 0, Math.cos(5 * a), Math.sin(5 * a), 'fig-curve-b')
      .seg(Math.cos(a), Math.sin(a), Math.cos(a), -Math.sin(a), 'fig-chord')
      .dot(Math.cos(a), Math.sin(a), 'fig-dot-accent').dot(Math.cos(5 * a), Math.sin(5 * a), 'fig-dot-accent')
      .text(Math.cos(a), Math.sin(a), `${I('θ')} = π/3`, { cls: 'fig-label', anchor: 'start', dx: 10, dy: -4 })
      .text(Math.cos(5 * a), Math.sin(5 * a), `5${I('θ')} = 5π/3`, { cls: 'fig-label', anchor: 'start', dx: 10, dy: 12 })
      .text(-1.1, 0.95, `${I('θ')} + 5${I('θ')} = 2π`, { cls: 'fig-note', anchor: 'end' })
      .svg('각 θ=π/3과 5θ=5π/3의 동경은 x축에 대하여 대칭이고, 두 각의 합이 2π이다');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
