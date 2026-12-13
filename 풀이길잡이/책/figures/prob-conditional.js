/* 3부 확률과 통계 5단원 「조건부확률」 그림 */
import { plot, I } from './plot.js';

export const figures = {
  /* 버스 통학 × 성별 표: 버스 줄만 남긴다 */
  table2x2() {
    return `<table class="fig-table"><caption>버스로 통학하는 학생일 때 → 버스 줄만 본다</caption>
      <thead><tr><th scope="col"></th><th scope="col">남</th><th scope="col">여</th><th scope="col">합계</th></tr></thead>
      <tbody>
        <tr><th scope="row">버스</th><td>12</td><td class="fig-table-v">9</td><td class="fig-table-v">21</td></tr>
        <tr><th scope="row">버스 아님</th><td>10</td><td>9</td><td>19</td></tr>
        <tr><th scope="row">합계</th><td>22</td><td>18</td><td>40</td></tr>
      </tbody></table>`;
  },

  /* 두 주머니 나뭇가지: 흰 공으로 끝나는 가지 끝끼리 비 */
  tree() {
    const p = plot({ x: [0, 12], y: [0, 6], h: 230 });
    const R = [0.5, 3], A = [3.6, 4.6], B = [3.6, 1.4];
    const leaves = [
      { from: A, at: [7, 5.55], name: '흰', pr: '2/5', end: '2/15', hot: true },
      { from: A, at: [7, 3.85], name: '검', pr: '3/5', end: '3/15' },
      { from: B, at: [7, 2.15], name: '흰', pr: '4/5', end: '8/15', hot: true },
      { from: B, at: [7, 0.45], name: '검', pr: '1/5', end: '2/15' }
    ];
    p.seg(...R, ...A, 'fig-line').seg(...R, ...B, 'fig-line');
    for (const l of leaves) p.seg(...l.from, ...l.at, l.hot ? 'fig-curve' : 'fig-line');
    p.text(1.9, 4.2, '1/3', { cls: 'fig-note' }).text(1.9, 1.75, '2/3', { cls: 'fig-note' })
      .text(...A, `주머니 ${I('A')}`, { cls: 'fig-label', anchor: 'end', dx: -6, dy: -10 })
      .text(...B, `주머니 ${I('B')}`, { cls: 'fig-label', anchor: 'end', dx: -6, dy: 22 })
      .dot(...R).dot(...A).dot(...B);
    for (const l of leaves) {
      const mx = (l.from[0] + l.at[0]) / 2, my = (l.from[1] + l.at[1]) / 2;
      p.text(mx, my, l.pr, { cls: 'fig-note', dy: -6 })
        .text(...l.at, `${l.name}   ${l.end}`, { cls: l.hot ? 'fig-label' : 'fig-note', anchor: 'start', dx: 8, dy: 5 });
    }
    return p
      .text(9.6, 3.0, '흰 공일 때 주머니 A', { cls: 'fig-note', anchor: 'start' })
      .text(9.6, 2.2, '2 : 8 → 1/5', { cls: 'fig-label', anchor: 'start' })
      .svg('두 주머니 나뭇가지 그림. 주머니 A로 가는 가지 1/3, B로 가는 가지 2/3. 흰 공으로 끝나는 가지 끝은 2/15와 8/15이고 그 비 2:8에서 답 1/5');
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
