/* 3부 확률과 통계 4단원 「확률의 뜻과 덧셈정리」 그림 */
import { Hi } from './plot.js';

export const figures = {
  /* 주사위 두 번: 눈의 합 36칸, 4의 배수인 칸을 칠함 */
  diceTable() {
    const head = [1, 2, 3, 4, 5, 6].map(b => `<th scope="col">${b}</th>`).join('');
    const rows = [1, 2, 3, 4, 5, 6].map(a => `<tr><th scope="row">${a}</th>${[1, 2, 3, 4, 5, 6].map(b => {
      const s = a + b;
      return s % 4 === 0 ? `<td class="fig-table-v">${s}</td>` : `<td>${s}</td>`;
    }).join('')}</tr>`).join('');
    return `<table class="fig-table"><caption>첫째 눈 ${Hi('a')}(세로) · 둘째 눈 ${Hi('b')}(가로)의 합, 4의 배수 9칸</caption>
      <thead><tr><th scope="col">${Hi('a')}＼${Hi('b')}</th>${head}</tr></thead>
      <tbody>${rows}</tbody></table>`;
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
