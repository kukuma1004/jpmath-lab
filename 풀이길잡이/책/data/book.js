/* 책 차례. 새판이 있는 단원은 id(원고 data/<id>.js, 그림 figures/<id>.js)와 page(단원 쪽)를 가진다.
   새판이 없는 단원은 old(이전 판 위치)로만 연결한다.
   tools/make-pages.mjs 가 이 표로 단원 쪽 껍데기와 첫 화면 차례를 만든다. */

export const book = {
  title: '보이면 풀린다',
  subtitle: '수능 수학 풀이 지침서',
  parts: [
    {
      no: 1, name: '대수', cls: 'subject-algebra', lead: '지수함수와 로그함수 · 삼각함수 · 수열',
      chapters: [
        { no: 1, title: '거듭제곱근과 지수법칙', old: '../algebra.html#chapter-exponent', id: 'alg-exponent', page: '대수-지수.html' },
        { no: 2, title: '로그와 상용로그', old: '../algebra.html#chapter-logarithm', id: 'alg-log', page: '대수-로그.html' },
        { no: 3, title: '지수함수와 로그함수의 그래프', old: '../algebra.html#chapter-exp-log-graphs', id: 'alg-graph', page: '대수-지수로그그래프.html' },
        { no: 4, title: '지수·로그 방정식과 부등식', old: '../algebra.html#chapter-exp-log-graphs', id: 'alg-apply', page: '대수-지수로그활용.html' },
        { no: 5, title: '일반각·호도법과 삼각함수', old: '../algebra.html#chapter-angles', id: 'alg-trig', page: '대수-삼각함수.html' },
        { no: 6, title: '삼각함수의 그래프와 방정식', old: '../algebra.html#chapter-trig-graphs', id: 'alg-trig-graph', page: '대수-삼각그래프.html' },
        { no: 7, title: '사인법칙과 코사인법칙', old: '../algebra.html#chapter-triangle', id: 'alg-triangle', page: '대수-삼각형.html' },
        { no: 8, title: '등차수열과 등비수열', old: '../algebra.html#chapter-sequences', id: 'alg-sequence', page: '대수-등차등비.html' },
        { no: 9, title: '∑와 여러 가지 수열의 합', old: '../algebra.html#chapter-series', id: 'alg-series', page: '대수-수열의합.html' },
        { no: 10, title: '귀납적 정의와 수학적 귀납법', old: '../algebra.html#chapter-recurrence', id: 'alg-induction', page: '대수-귀납.html' }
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
        { no: 1, title: '중복순열과 같은 것이 있는 순열', old: '../probability.html#chapter-sample-space', id: 'prob-permutation', page: '확통-순열.html' },
        { no: 2, title: '중복조합과 분배', old: '../probability.html#chapter-arrangements', id: 'prob-combination', page: '확통-중복조합.html' },
        { no: 3, title: '이항정리', old: '../probability.html#chapter-distributions-count', id: 'prob-binomial-theorem', page: '확통-이항정리.html' },
        { no: 4, title: '확률의 뜻과 덧셈정리', old: '../probability.html#chapter-events', id: 'prob-probability', page: '확통-확률.html' },
        { no: 5, title: '조건부확률', old: '../probability.html#chapter-conditional', id: 'prob-conditional', page: '확통-조건부확률.html' },
        { no: 6, title: '독립과 곱셈정리', old: '../probability.html#chapter-independence', id: 'prob-independence', page: '확통-독립.html' },
        { no: 7, title: '확률분포와 기댓값', old: '../probability.html#chapter-expectations', id: 'prob-distribution', page: '확통-기댓값.html' },
        { no: 8, title: '이항분포', old: '../probability.html#chapter-binomial', id: 'prob-binomial', page: '확통-이항분포.html' },
        { no: 9, title: '정규분포', old: '../probability.html#chapter-normal', id: 'prob-normal', page: '확통-정규분포.html' },
        { no: 10, title: '표본평균·표본비율과 추정', old: '../probability.html#chapter-sampling', id: 'prob-estimation', page: '확통-추정.html' }
      ]
    }
  ]
};

/* 새판이 있는 단원만 책 순서대로 */
export const readyChapters = () =>
  book.parts.flatMap(part => part.chapters.filter(c => c.id).map(c => ({ ...c, part })));
