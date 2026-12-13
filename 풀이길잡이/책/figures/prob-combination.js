/* 3부 확률과 통계 2단원 「중복조합과 분배」 그림 */
import { Hi } from './plot.js';

export const figures = {
  /* 공 r개를 상자 n개에: 공·상자가 서로 다른지에 따라 네 가지 */
  fourWays() {
    return `<table class="fig-table"><caption>공 ${Hi('r')}개를 상자 ${Hi('n')}개에 넣기 (빈 상자 허용)</caption>
      <thead><tr><th scope="col"></th><th scope="col">서로 다른 상자</th><th scope="col">똑같은 상자</th></tr></thead>
      <tbody>
        <tr><th scope="row">서로 다른 공</th><td class="fig-table-v">${Hi('n')}<sup>${Hi('r')}</sup></td><td>묶음 크기별로 센다</td></tr>
        <tr><th scope="row">같은 공</th><td class="fig-table-v">ₙHᵣ</td><td>큰 수부터 나열한다</td></tr>
      </tbody></table>`;
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
