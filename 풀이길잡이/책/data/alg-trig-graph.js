/* 수학 풀이 지침서 · 1부 대수 · 6단원 「삼각함수의 그래프와 방정식」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-trig-graph.test.mjs 가 다시 계산한다.
   - 범위: [12대수02-02]. 방정식·부등식은 주어진 구간 안에서 해를 구하는 간단한 것만. */
const r = String.raw;

export const chapter = {
  id: 'alg-trig-graph',
  part: { no: 1, name: '대수' },
  no: 6,
  title: '삼각함수의 그래프와 방정식',
  description: '수능 대수 삼각함수의 그래프: 최댓값·최솟값·주기, 대칭축과 해의 합, 해의 개수, 이차식 꼴의 최대·최소, 탄젠트의 주기와 점근선, 구간 안의 부등식, 평행이동으로 겹치기, 직선과의 교점 개수, 교과서 밖 지름길을 그림과 연습 문제로 정리했습니다.',
  searchHint: '주기, 대칭축, 삼각방정식',
  lead: r`삼각함수의 그래프는 **한 주기만 그리면 끝**이다. 진폭과 주기, 가운데 높이로 틀을 잡고, 방정식은 그래프와 수평선의 교점으로 센다. 해의 합은 대칭축이, 해의 개수는 주기의 개수가 알려 준다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`삼각함수의 그래프와 성질 [12대수02-02]. 고시는 방정식·부등식을 그래프를 해석하는 과정에서 나오는 간단한 경우만, 주어진 구간 안에서 해를 구하는 것만 다루라고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`$y=a\sin bx+c$ 꼴의 최댓값·최솟값·주기로 미정계수를 정하는 문항이 앞 번호에, 구간 안 방정식의 해의 합·개수를 그래프의 대칭으로 구하는 문항이 중간 번호에 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 16번이 [12대수02-02] 삼각함수 그래프 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`방정식은 '좌변 그래프와 수평선 $y=k$의 교점'으로 바꿔 그린다. 구간의 양 끝이 열려 있는지 닫혀 있는지부터 표시한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`그래프의 대칭을 이용해 해의 합을 묻는 꼴, 절댓값·합성함수로 그래프를 접거나 늘린 뒤 교점 개수를 세는 꼴이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'shape', title: '그래프의 틀', lead: r`최댓값·최솟값·주기, 탄젠트의 점근선, 평행이동.` },
    { id: 'equation', title: '방정식과 부등식', lead: r`수평선과의 교점. 합은 대칭축으로, 개수는 주기로 센다.` },
    { id: 'range', title: '값의 범위', lead: r`$\sin x=t$로 바꾸면 범위가 $[-1,1]$인 이차함수가 된다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`삼각함수의 합성과 원점에서의 접선. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'tg-period', group: 'shape', key: '진폭 · 주기 · 가운데',
      title: 'y = a sin bx + c는 진폭 |a|, 주기 2π/|b|, 가운데 c',
      aka: ['최댓값과 최솟값', '주기', '미정계수'],
      figure: 'sinePeriod',
      rule: r`$y=a\sin(bx+p)+c$와 $y=a\cos(bx+p)+c$는 최댓값 $c+|a|$, 최솟값 $c-|a|$, 주기 $\frac{2\pi}{|b|}$이다.`,
      ruleTex: r`\begin{gathered}\text{주기}=\frac{2\pi}{|b|}\\ c=\frac{M+m}2,\qquad |a|=\frac{M-m}2\end{gathered}`,
      why: r`$\sin$의 값 $[-1,1]$을 $a$배하고 $c$만큼 올린다. $x$에 $b$를 곱하면 같은 변화가 $|b|$배 빨리 일어난다.`,
      signals: [
        r`"최댓값이 $5$, 최솟값이 $-1$, 주기가 $\pi$"`,
        r`$a$, $b$, $c$를 구해 더한다`,
        r`그래프 그림에서 높이와 간격을 읽는다`
      ],
      trap: r`$a$가 음수일 수 있다. 진폭은 $|a|$이고, '$a>0$' 같은 조건이 있어야 부호가 정해진다.`,
      practice: {
        q: r`함수 $y=a\sin bx+c$ $(a>0,\ b>0)$의 최댓값이 $5$, 최솟값이 $-1$, 주기가 $\pi$일 때 $a+b+c$의 값은?`,
        a: r`$7$`,
        how: r`$c=\frac{5-1}2=2$, $a=\frac{5+1}2=3$, $\frac{2\pi}b=\pi$에서 $b=2$.`,
        check: 'tg-period', value: '7'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-tan', group: 'shape', key: '주기 π · 점근선',
      title: '탄젠트는 주기 π, 점근선 사이마다 한 번 증가',
      aka: ['탄젠트함수의 그래프', '점근선', '주기 π/|b|'],
      rule: r`$y=\tan x$는 주기가 $\pi$이고 $x=\frac\pi2+n\pi$에서 점근선을 가진다. 최댓값·최솟값은 없다. $y=a\tan(bx+p)$는 주기 $\frac{\pi}{|b|}$이고, $bx+p=\frac\pi2+n\pi$가 점근선이다.`,
      ruleTex: r`\begin{gathered}y=a\tan bx:\ \ \text{주기}\ \frac{\pi}{|b|}\\ \text{점근선}\ \ bx=\frac\pi2+n\pi\end{gathered}`,
      why: r`$\tan x=\frac{\sin x}{\cos x}$이라 $\cos x=0$인 곳에서 정의되지 않는다. $\pi$만큼 가면 $\sin$, $\cos$가 모두 부호만 바뀌어 비는 같다.`,
      signals: [
        r`$\tan$이 들어간 함수의 주기`,
        r`"점근선의 방정식"`,
        r`치역이 실수 전체`
      ],
      trap: r`$\tan$의 주기는 $2\pi$가 아니라 $\pi$다. $y=\tan bx$의 주기를 $\frac{2\pi}b$로 쓰면 두 배로 틀린다.`,
      practice: {
        q: r`함수 $y=3\tan\frac{\pi x}{4}$의 주기를 $p$라 하자. $0<x<p$에서 이 함수의 그래프의 점근선이 직선 $x=q$일 때 $p+q$의 값은?`,
        a: r`$6$`,
        how: r`$p=\frac{\pi}{\pi/4}=4$. $\frac{\pi x}4=\frac\pi2$에서 $q=2$.`,
        check: 'tg-tan', value: '6'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-shift', group: 'shape', key: 'cos x = sin(x + π/2)',
      title: '사인과 코사인은 평행이동한 같은 곡선',
      aka: ['평행이동', '그래프 겹치기', '위상'],
      rule: r`$\cos x=\sin\left(x+\frac\pi2\right)$이므로 $y=\cos x$는 $y=\sin x$를 $x$축 방향으로 $-\frac\pi2$만큼 옮긴 것이다. 두 그래프가 겹치는 이동량은 $2\pi$를 더하고 빼서 조건에 맞는 것을 고른다.`,
      ruleTex: r`\begin{gathered}\cos x=\sin\!\left(x+\tfrac\pi2\right)\\ \sin x=\cos\!\left(x-\tfrac\pi2\right)\end{gathered}`,
      why: r`단위원 위의 점을 $\frac\pi2$ 더 돌리면 $x$좌표가 원래의 $y$좌표가 된다. 각의 변환 $\sin\left(\frac\pi2+\theta\right)=\cos\theta$를 그래프로 본 것이다.`,
      signals: [
        r`"평행이동하면 $y=2\cos x$의 그래프와 일치"`,
        r`$\sin(x+p)$와 $\cos x$가 함께 나온다`,
        r`"가장 작은 양수 $a$"`
      ],
      trap: r`이동량은 하나가 아니다. $2n\pi$를 더한 값이 모두 답이 되니 '가장 작은 양수' 같은 조건으로 고른다.`,
      practice: {
        q: r`함수 $y=2\sin\left(x+\frac\pi3\right)$의 그래프를 $x$축의 방향으로 $a$만큼 평행이동하면 함수 $y=2\cos x$의 그래프와 일치한다. 이를 만족시키는 가장 작은 양수 $a$의 값은?`,
        a: r`$\frac{11\pi}{6}$`,
        how: r`$\sin\left(x-a+\frac\pi3\right)=\sin\left(x+\frac\pi2\right)$에서 $-a+\frac\pi3=\frac\pi2+2n\pi$, $a=-\frac\pi6-2n\pi$.`,
        check: 'tg-shift', value: r`\frac{11\pi}{6}`
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-root-sum', group: 'equation', key: '대칭축 × 2',
      title: '해의 합은 대칭축으로',
      aka: ['해의 합', '대칭축', 'α + β = π'],
      figure: 'rootSum',
      rule: r`$y=\sin x$는 $x=\frac\pi2+n\pi$에, $y=\cos x$는 $x=n\pi$에 대해 대칭이다. 그래서 수평선과의 두 교점은 대칭축에서 같은 거리에 있고, 두 해의 합은 **대칭축의 두 배**다.`,
      ruleTex: r`\begin{gathered}\cos\alpha=\cos\beta=k\\ (0<\alpha<\pi<\beta<2\pi)\\ \Rightarrow\ \alpha+\beta=2\pi\end{gathered}`,
      why: r`$\cos(2\pi-x)=\cos x$라서 $\alpha$가 해이면 $2\pi-\alpha$도 해다. 그래프로 보면 $x=\pi$를 접는 선으로 좌우가 겹친다.`,
      signals: [
        r`"모든 해의 합"`,
        r`$k$의 값이 특수각으로 떨어지지 않는다($\frac13$, $-\frac14$)`,
        r`구간이 $[0,2\pi]$, $[0,4\pi)$처럼 주기의 배수`
      ],
      trap: r`해가 넷이면 대칭축이 둘이다. $0\le x<4\pi$에서 $\sin x=k\ (0<k<1)$의 해의 합은 $\pi+5\pi=6\pi$다.`,
      practice: {
        q: r`$0\le x\le2\pi$에서 방정식 $\cos x=-\frac14$의 두 해의 합은?`,
        a: r`$2\pi$`,
        how: r`두 해는 $x=\pi$에 대칭이다.`,
        check: 'tg-root-sum', value: r`2\pi`
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-root-count', group: 'equation', key: '주기마다 몇 개',
      title: '해의 개수는 한 주기의 개수 × 주기 수',
      aka: ['해의 개수', '절댓값을 씌운 삼각함수', '|sin 2x|'],
      rule: r`$\sin bx=k\ (|k|<1)$는 한 주기에 해가 두 개다. 구간 안에 주기가 몇 번 들어가는지 세서 곱하고, $\pm k$처럼 경우가 나뉘면 따로 센 뒤 더한다. 구간 끝점은 따로 확인한다.`,
      ruleTex: r`\begin{gathered}|\sin2x|=\tfrac12\\ \iff\sin2x=\tfrac12\ \text{또는}\ \sin2x=-\tfrac12\end{gathered}`,
      why: r`한 주기 안에서 $\sin$은 $-1$에서 $1$까지 한 번 올라갔다 내려온다. 그 사이의 높이는 오르막과 내리막에서 한 번씩, 두 번 지난다.`,
      signals: [
        r`$\sin2x$, $\cos3x$처럼 주기가 짧다`,
        r`$|\sin x|$, $\sin^2x$처럼 $\pm$로 갈린다`,
        r`"서로 다른 실근의 개수"`
      ],
      trap: r`$k=\pm1$이면 한 주기에 하나뿐이다(꼭대기·바닥). $k=0$이면 끝점이 해일 수 있어 구간의 등호를 본다.`,
      practice: {
        q: r`$0\le x<2\pi$에서 방정식 $|\sin2x|=\frac12$의 서로 다른 실근의 개수는?`,
        a: r`$8$`,
        how: r`$2x$는 $[0,4\pi)$로 두 주기. $\sin2x=\frac12$가 $4$개, $-\frac12$가 $4$개.`,
        check: 'tg-root-count', value: '8'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-inequality', group: 'equation', key: '그래프가 선 아래',
      title: '삼각부등식은 경계의 해를 구하고 그래프로 사이를 고른다',
      aka: ['삼각부등식', '해의 구간', 'cos x < −1/2'],
      rule: r`부등식 $\cos x<k$는 먼저 방정식 $\cos x=k$의 해로 경계를 정하고, 그래프가 수평선 $y=k$보다 **아래**인 구간을 고른다. 구간이 $[0,2\pi)$를 넘으면 주기로 늘린다.`,
      ruleTex: r`\begin{gathered}0\le x<2\pi\text{에서}\\ \cos x<-\tfrac12\iff\tfrac{2\pi}3<x<\tfrac{4\pi}3\end{gathered}`,
      why: r`$\cos$는 $[0,\pi]$에서 감소, $[\pi,2\pi]$에서 증가한다. 바닥($x=\pi$) 근처에서 $-\frac12$보다 아래에 있다.`,
      signals: [
        r`$2\cos x+1<0$, $\sin x\ge\frac{\sqrt3}2$`,
        r`해가 $\alpha<x<\beta$ 꼴이고 $\beta-\alpha$를 묻는다`,
        r`$\sin x>\cos x$처럼 두 그래프의 위아래`
      ],
      trap: r`$\sin x>\frac12$는 $\frac\pi6<x<\frac{5\pi}6$으로 한 덩어리지만, $\cos x>\frac12$는 $[0,\frac\pi3)$과 $(\frac{5\pi}3,2\pi)$ 두 덩어리다. 그래프를 그려서 덩어리 수를 센다.`,
      practice: {
        q: r`$0\le x<2\pi$에서 부등식 $2\cos x+1<0$의 해가 $\alpha<x<\beta$일 때 $\beta-\alpha$의 값은?`,
        a: r`$\frac{2\pi}{3}$`,
        how: r`$\cos x<-\frac12$에서 $\frac{2\pi}3<x<\frac{4\pi}3$.`,
        check: 'tg-inequality', value: r`\frac{2\pi}{3}`
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-line', group: 'equation', key: '직선이 ±1을 벗어나면 끝',
      title: '사인 곡선과 직선의 교점은 직선이 ±1 사이에 있는 동안만',
      aka: ['sin πx = x/5', '교점의 개수', '원점 대칭'],
      figure: 'sineLine',
      rule: r`$\sin$의 값은 $-1$과 $1$ 사이라, 직선 $y=mx$와의 교점은 $|mx|\le1$인 구간에서만 생긴다. 원점을 지나는 직선과 $y=\sin x$는 모두 원점에 대칭이므로 양수 쪽 교점 수를 두 배하고 원점을 더한다.`,
      ruleTex: r`\begin{gathered}\sin\pi x=\frac x5\ \text{의 해는}\ |x|\le5\ \text{에만}\\ 2\times5+1=11\end{gathered}`,
      why: r`양수 쪽에서 볼록한 언덕 $[0,1]$, $[2,3]$, $[4,5]$가 직선과 만난다. 첫 언덕은 원점에서 이미 만나니 한 번 더, 나머지 언덕은 두 번씩 만난다.`,
      signals: [
        r`$\sin\pi x=\frac x{5}$, $\cos x=\frac{x}{10\pi}$`,
        r`"실근의 개수"`,
        r`직선이 원점을 지난다`
      ],
      trap: r`마지막 언덕에서는 직선의 높이가 언덕 꼭대기($1$)보다 낮은지 확인한다. 낮으면 두 번, 같으면 한 번(접함), 높으면 만나지 않는다.`,
      practice: {
        q: r`방정식 $\sin\pi x=\frac{x}{5}$의 서로 다른 실근의 개수는?`,
        a: r`$11$`,
        how: r`양수 쪽 언덕 셋에서 $1+2+2=5$개, 음수 쪽 $5$개, 원점 $1$개.`,
        check: 'tg-line', value: '11'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-quadratic', group: 'range', key: 'sin x = t, −1 ≤ t ≤ 1',
      title: 'sin²과 cos이 섞이면 하나로 바꿔 범위 있는 이차함수',
      aka: ['치환', '제한된 범위의 이차함수', 'sin²x + cos x'],
      rule: r`$\sin^2x=1-\cos^2x$로 바꾸면 $\cos x=t$에 대한 이차식이 된다. $t$의 범위는 $-1\le t\le1$이니, 꼭짓점이 범위 안이면 꼭짓점과 양 끝을, 밖이면 양 끝만 비교한다.`,
      ruleTex: r`\begin{gathered}\sin^2x+\cos x+1=-t^2+t+2\\ (-1\le t\le1)\end{gathered}`,
      why: r`$\sin^2x+\cos^2x=1$로 한 종류의 함수만 남긴다. 그다음은 정의역이 정해진 이차함수의 최대·최소다.`,
      signals: [
        r`$\sin^2x$와 $\cos x$, $\cos^2x$와 $\sin x$가 섞여 있다`,
        r`"최댓값과 최솟값의 합"`,
        r`$\sin x$의 일차식이 분모에 있다`
      ],
      trap: r`꼭짓점이 $t=\frac12$처럼 범위 안이어도 최솟값은 끝점에서 나온다. 끝점 $t=\pm1$을 둘 다 넣어 본다.`,
      practice: {
        q: r`함수 $y=\sin^2x+\cos x+1$의 최댓값과 최솟값의 합은?`,
        a: r`$\frac{9}{4}$`,
        how: r`$-t^2+t+2$는 $t=\frac12$에서 최댓값 $\frac94$, $t=-1$에서 최솟값 $0$.`,
        check: 'tg-quadratic', value: '9/4'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-beyond-compose', group: 'beyond', key: '√(a² + b²)',
      beyond: { from: '미적분Ⅱ 삼각함수의 합성' },
      title: 'a sin x + b cos x의 최댓값은 √(a² + b²)',
      aka: ['삼각함수의 합성', '합성', '3sin x + 4cos x'],
      rule: r`$a\sin x+b\cos x=\sqrt{a^2+b^2}\sin(x+\alpha)$로 하나의 사인으로 합칠 수 있다. 그래서 최댓값은 $\sqrt{a^2+b^2}$, 최솟값은 $-\sqrt{a^2+b^2}$이다.`,
      ruleTex: r`|a\sin x+b\cos x|\le\sqrt{a^2+b^2}`,
      why: r`$(a,b)$를 길이 $\sqrt{a^2+b^2}$인 벡터로 보면 $\frac{a}{\sqrt{a^2+b^2}}=\cos\alpha$, $\frac b{\sqrt{a^2+b^2}}=\sin\alpha$로 놓을 수 있고, 덧셈정리로 $\sin(x+\alpha)$가 된다.`,
      signals: [
        r`$\sin x$와 $\cos x$의 일차결합`,
        r`"최댓값", "치역"`,
        r`$\sqrt3\sin x+\cos x$처럼 계수가 특수각의 비`
      ],
      trap: r`대수 시험에는 직접 나오지 않는다. 미적분Ⅱ나 도형 문항에서 답을 확인할 때 쓴다.`,
      textbook: r`단위원 위의 점 $(\cos x,\sin x)$와 직선 $4X+3Y=k$가 만날 조건으로 본다(공통수학2 원과 직선). 원점에서 직선까지 거리 $\frac{|k|}{5}\le1$이라 최댓값은 $5$다.`,
      practice: {
        q: r`함수 $y=3\sin x+4\cos x$의 최댓값은?`,
        a: r`$5$`,
        how: r`$\sqrt{9+16}$.`,
        check: 'tg-beyond-compose', value: '5'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'tg-beyond-tangent', group: 'beyond', key: '원점 접선 y = x',
      beyond: { from: '미적분Ⅱ 삼각함수의 미분' },
      title: 'y = sin x의 원점 접선은 y = x',
      aka: ['sin x < x', '원점에서의 기울기', 'sin x = kx'],
      rule: r`$y=\sin x$는 원점에서 기울기가 $1$이다. 그래서 $\sin x=kx$는 $0<k<1$이면 원점 말고도 양쪽에 해가 생기고, $k\ge1$이면 원점 하나뿐이다. $y=\sin\pi x$이면 원점 기울기가 $\pi$다.`,
      ruleTex: r`x>0\ \Rightarrow\ \sin x<x`,
      why: r`$\lim_{x\to0}\frac{\sin x}x=1$이라 원점에서 $\sin x$는 $y=x$에 붙어 있다. 위로 볼록한 첫 언덕은 그 접선보다 늘 아래에 있다.`,
      signals: [
        r`$\sin x=\frac x2$, $\sin x=kx$`,
        r`원점 근처에서 직선과 곡선이 만나는지 헷갈린다`,
        r`"원점이 아닌 교점"`
      ],
      trap: r`기울기 비교는 원점 근처에서만이다. 교점의 전체 개수는 앞 카드처럼 직선이 $\pm1$을 벗어나는 지점까지 센다.`,
      textbook: r`그래프를 그리고 몇 점을 넣는다. $x=\frac\pi2$에서 $\sin x=1>\frac\pi4$이고 $x=\pi$에서 $0<\frac\pi2$이니 그 사이에서 한 번 만난다.`,
      practice: {
        q: r`방정식 $\sin x=\frac x2$의 서로 다른 실근의 개수는?`,
        a: r`$3$`,
        how: r`$\frac12<1$이라 원점 양쪽에 하나씩, 원점까지 셋.`,
        check: 'tg-beyond-tangent', value: '3'
      },
      standard: '[12대수02-02]'
    }
  ],
  quick: [
    { title: r`최댓값·최솟값·주기`, line: r`$c$는 평균, $|a|$는 차의 절반, 주기는 $\frac{2\pi}{|b|}$.` },
    { title: r`$\tan$이 있다`, line: r`주기 $\pi$, 점근선 $\frac\pi2+n\pi$.` },
    { title: r`평행이동해 겹친다`, line: r`$\cos x=\sin\left(x+\frac\pi2\right)$, $2n\pi$까지.` },
    { title: r`해의 합`, line: r`대칭축의 두 배.` },
    { title: r`해의 개수`, line: r`한 주기에 두 개 $\times$ 주기 수, $\pm k$는 따로.` },
    { title: r`삼각부등식`, line: r`경계를 구하고 그래프로 사이를 고른다.` },
    { title: r`$\sin\pi x=mx$`, line: r`$|mx|\le1$까지만, 양쪽 두 배에 원점 하나.` },
    { title: r`$\sin^2$과 $\cos$이 섞였다`, line: r`$t$로 바꿔 $[-1,1]$의 이차함수.` }
  ]
};
