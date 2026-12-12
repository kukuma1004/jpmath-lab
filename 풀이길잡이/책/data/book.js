/* 책 차례. 새판이 있는 단원은 id(원고 data/<id>.js, 그림 figures/<id>.js)와 page(단원 쪽)를 가진다.
   새판이 없는 단원은 old(이전 판 위치)로만 연결한다.
   tools/make-pages.mjs 가 이 표로 단원 쪽 껍데기와 첫 화면 차례를 만든다. */

export const book = {
  title: '수능 수학 풀이 지침서',
  parts: [
    {
      no: 1, name: '대수', cls: 'subject-algebra', lead: '지수함수와 로그함수 · 삼각함수 · 수열',
      chapters: [
        { no: 1, title: '지수식의 구조', old: '../algebra.html#chapter-exponent' },
        { no: 2, title: '로그식의 구조', old: '../algebra.html#chapter-logarithm' },
        { no: 3, title: '지수·로그 그래프', old: '../algebra.html#chapter-exp-log-graphs' },
        { no: 4, title: '삼각함수의 각과 부호', old: '../algebra.html#chapter-angles' },
        { no: 5, title: '삼각함수 그래프와 해 개수', old: '../algebra.html#chapter-trig-graphs' },
        { no: 6, title: '삼각형의 길이·각·넓이', old: '../algebra.html#chapter-triangle' },
        { no: 7, title: '등차·등비수열', old: '../algebra.html#chapter-sequences' },
        { no: 8, title: '수열의 합', old: '../algebra.html#chapter-series' },
        { no: 9, title: '점화식과 반복', old: '../algebra.html#chapter-recurrence' },
        { no: 10, title: '귀납과 조건 결합', old: '../algebra.html#chapter-conditions' }
      ]
    },
    {
      no: 2, name: '미적분Ⅰ', cls: 'subject-calculus', lead: '함수의 극한과 연속 · 미분 · 적분',
      chapters: [
        { no: 1, title: '극한값과 극한 조건', old: '../calculus-1.html#chapter-limits', id: 'calc-limits', page: '미적분1-극한.html' },
        { no: 2, title: '연속과 사잇값 정리', old: '../calculus-1.html#chapter-continuity', id: 'calc-continuity', page: '미적분1-연속.html' },
        { no: 3, title: '미분계수와 접선', old: '../calculus-1.html#chapter-tangent', id: 'calc-tangent', page: '미적분1-접선.html' },
        { no: 4, title: '증가·감소와 극값', old: '../calculus-1.html#chapter-turning', id: 'calc-extrema', page: '미적분1-극값.html' },
        { no: 5, title: '다항함수의 그래프 개형', old: '../calculus-1.html#chapter-degree-chain', id: 'calc-polynomial', page: '미적분1-개형.html' },
        { no: 6, title: '방정식과 부등식', old: '../calculus-1.html#chapter-roots', id: 'calc-roots', page: '미적분1-방정식.html' },
        { no: 7, title: '정적분의 성질과 넓이', old: '../calculus-1.html#chapter-areas', id: 'calc-integral', page: '미적분1-정적분.html' },
        { no: 8, title: '그래프의 비율과 넓이', old: '../calculus-1.html#chapter-ratios', id: 'calc-area-ratio', page: '미적분1-비율과넓이.html' },
        { no: 9, title: '적분으로 정의된 함수', old: '../calculus-1.html#chapter-accumulation', id: 'calc-accumulation', page: '미적분1-누적함수.html' },
        { no: 10, title: '속도·가속도와 거리', old: '../calculus-1.html#chapter-motion', id: 'calc-motion', page: '미적분1-운동.html' }
      ]
    },
    {
      no: 3, name: '확률과 통계', cls: 'subject-probability', lead: '경우의 수 · 확률 · 통계',
      chapters: [
        { no: 1, title: '표본공간과 경우 세기', old: '../probability.html#chapter-sample-space' },
        { no: 2, title: '배치·간격·조건', old: '../probability.html#chapter-arrangements' },
        { no: 3, title: '중복조합·분배·이항정리', old: '../probability.html#chapter-distributions-count' },
        { no: 4, title: '사건과 여사건', old: '../probability.html#chapter-events' },
        { no: 5, title: '조건부확률과 원인 찾기', old: '../probability.html#chapter-conditional' },
        { no: 6, title: '독립과 반복 시행', old: '../probability.html#chapter-independence' },
        { no: 7, title: '확률분포·기댓값·분산', old: '../probability.html#chapter-expectations' },
        { no: 8, title: '이항분포', old: '../probability.html#chapter-binomial' },
        { no: 9, title: '정규분포', old: '../probability.html#chapter-normal' },
        { no: 10, title: '표본평균과 추정', old: '../probability.html#chapter-sampling' }
      ]
    }
  ]
};

/* 새판이 있는 단원만 책 순서대로 */
export const readyChapters = () =>
  book.parts.flatMap(part => part.chapters.filter(c => c.id).map(c => ({ ...c, part })));
