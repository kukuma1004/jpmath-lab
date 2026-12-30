import algebra from '../../learn-motion/algebra.js';
import calculus from '../../learn-motion/calculus.js';
import statistics from '../../learn-motion/statistics.js';
/* 서른 단원. [단원, 지금 책의 파일, 단원 이름, 묻는 말, 그림] 묻는 말은 지금 원고에 있는 문제에서 골랐다 */
export const BOOK=[
 ['대수','algebra',algebra,[
  ['alg-exponent','대수-지수','거듭제곱근과 지수법칙',String.raw`$\sqrt2,\ \sqrt[3]3,\ \sqrt[6]6$ 중 제일 큰 수는?`,0],
  ['alg-log','대수-로그','로그와 상용로그',String.raw`$2^{50}$ 은 몇 자리 수일까?`,1],
  ['alg-graph','대수-지수로그그래프','지수·로그함수의 그래프',String.raw`$y=2^x$ 과 $y=2^{x-3}$ 사이, 적분 없이 넓이를?`,2],
  ['alg-apply','대수-지수로그활용','지수·로그 방정식',String.raw`$4^x-10\cdot2^x+16=0$, 두 근의 합만 구한다면?`,3],
  ['alg-trig','대수-삼각함수','호도법과 삼각함수','둘레가 20인 부채꼴, 언제 제일 넓을까?',4],
  ['alg-trig-graph','대수-삼각그래프','삼각함수의 그래프',String.raw`$\sin\pi x=\frac x5$ 의 근은 몇 개?`,6],
  ['alg-triangle','대수-삼각형','사인법칙과 코사인법칙','세 변이 4, 5, 6. 가장 큰 각의 코사인은?',7],
  ['alg-sequence','대수-등차등비','등차수열과 등비수열','50, 47, 44, … 몇 개까지 더해야 가장 클까?',8],
  ['alg-series','대수-수열의합','여러 가지 수열의 합',String.raw`$-1^2+2^2-3^2+\cdots+20^2$ 을 암산으로?`,10],
  ['alg-induction','대수-귀납','귀납적 정의','6에서 시작. 짝수면 반, 홀수면 +5. 100번째 수는?',11]]],
 ['미적분Ⅰ','calculus',calculus,[
  ['calc-limits','미적분1-극한','극한값과 극한 조건',String.raw`$\dfrac{x^2+ax+b}{x-2}\to5$. $a$와 $b$가 정해진다고?`,1],
  ['calc-continuity','미적분1-연속','연속과 사잇값 정리','끊어진 함수에 무엇을 곱하면 이어질까?',3],
  ['calc-tangent','미적분1-접선','미분계수와 접선',String.raw`$y=x^2$ 밖의 점 $(1,-3)$. 접선은 몇 개?`,10],
  ['calc-extrema','미적분1-극값','증가·감소와 극값',String.raw`$f'(a)=0$ 인데 극값이 아니라면?`,13],
  ['calc-polynomial','미적분1-개형','다항함수의 그래프','극댓값과 극솟값의 합을 한 번만 대입해서?',14],
  ['calc-roots','미적분1-방정식','방정식과 부등식',String.raw`$2x^3-3x^2-12x=k$, 근이 셋인 정수 $k$는?`,17],
  ['calc-integral','미적분1-정적분','정적분과 넓이',String.raw`$-1$부터 $1$까지. 다섯 항 중 둘은 왜 사라질까?`,23],
  ['calc-ratio','미적분1-비율과넓이','그래프의 비율과 넓이','기운 직선과 포물선 사이. 눕히면 보인다',16],
  ['calc-accumulation','미적분1-누적함수','적분으로 정의된 함수',String.raw`$\int_0^x|t^2-1|\,dt$ 는 언제 줄어들까?`,22],
  ['calc-motion','미적분1-운동','속도와 거리','돌아왔는데 움직인 거리는 8이라고?',24]]],
 ['확률과 통계','statistics',statistics,[
  ['prob-permutation','확통-순열','중복순열과 순열','같은 글자가 섞이면 줄 세우기는 몇 가지?',0],
  ['prob-combination','확통-중복조합','중복조합과 분배','같은 공 5개, 다른 상자 3개. 몇 가지?',2],
  ['prob-binomial-theorem','확통-이항정리','이항정리',String.raw`$11^{11}$ 을 100으로 나눈 나머지는?`,1],
  ['prob-probability','확통-확률','확률의 덧셈정리','두 번 센 것은 어떻게 할까?',3],
  ['prob-conditional','확통-조건부확률','조건부확률','6이 적어도 한 번 나왔다. 합이 10 이상일 확률은?',4],
  ['prob-independence','확통-독립','독립과 곱셈정리','서로 영향이 없다는 건 그림에서 어떻게 보일까?',5],
  ['prob-distribution','확통-기댓값','확률분포와 기댓값','주사위 두 번, 큰 눈의 평균은?',8],
  ['prob-binomial','확통-이항분포','이항분포',String.raw`30번 중에 몇 번 나올 때가 제일 흔할까? $p=\frac14$`,6],
  ['prob-normal','확통-정규분포','정규분포','퍼져도 변하지 않는 넓이가 있다. 몇 %?',7],
  ['prob-estimation','확통-추정','표본과 추정','신뢰구간을 반으로 줄이려면 몇 배를 뽑아야 할까?',9]]]];
// 새로 만든 단원
export const READY=new Set(['alg-apply','alg-exponent','alg-graph','alg-induction','alg-log','alg-sequence','alg-series','alg-triangle','alg-trig-graph','alg-trig','calc-accumulation','calc-continuity','calc-extrema','calc-integral','calc-limits','calc-motion','calc-polynomial','calc-ratio','calc-roots','calc-tangent','prob-binomial-theorem','prob-binomial','prob-combination','prob-conditional','prob-distribution','prob-estimation','prob-independence','prob-normal','prob-permutation','prob-probability']);
