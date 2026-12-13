/* 수학 풀이 지침서 · 1부 대수 · 5단원 「일반각·호도법과 삼각함수」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-trig.test.mjs 가 다시 계산한다.
   - 범위: [12대수02-01], [12대수02-02]. 삼각함수의 성질은 그래프에 필요한 정도로만(덧셈정리·배각 없음). */
const r = String.raw;

export const chapter = {
  id: 'alg-trig',
  part: { no: 1, name: '대수' },
  no: 5,
  title: '일반각·호도법과 삼각함수',
  description: '수능 대수 일반각과 호도법, 삼각함수의 뜻: 동경의 위치와 대칭, 부채꼴의 호와 넓이, 원 위의 점으로 정의한 삼각함수, 사분면의 부호, sin²+cos²=1과 대칭식, 각의 변환, 여각 짝짓기, 기울기와 탄젠트, 교과서 밖 지름길을 그림과 연습 문제로 정리했습니다.',
  searchHint: '호도법, 동경, 삼각함수',
  lead: r`삼각함수는 **원 위를 도는 점의 좌표**다. 반지름 $r$인 원 위의 점 $(x,y)$에 대해 $\cos\theta=\frac xr$, $\sin\theta=\frac yr$이니, 부호는 사분면이, 크기는 기준각이 정한다. 각이 아무리 커도 $2\pi$씩 덜어 내면 한 바퀴 안으로 돌아온다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`일반각과 호도법 [12대수02-01], 삼각함수의 뜻과 그래프 [12대수02-02]. 고시는 삼각함수를 중학교 삼각비와 이어 이해하게 하고, 성질은 그래프에 필요한 정도로 간단히 다루라고 적었다. 덧셈정리와 배각 공식은 없다.`
    },
    {
      tag: '지금까지',
      text: r`$\sin\theta+\cos\theta$의 값을 주고 대칭식을 묻거나, 사분면 조건으로 부호를 정해 값을 구하는 계산형이 앞 번호대에 나왔다. 부채꼴의 호와 넓이는 도형 문항 속 한 단계로 자주 쓰인다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 7번이 [12대수02-01] 일반각·호도법 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`각을 받으면 먼저 $2\pi$를 덜어 한 바퀴 안으로 옮기고, 동경이 있는 사분면과 기준각을 적는다. 값은 기준각으로, 부호는 사분면으로 따로 정한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`2028 예시처럼 일반각·호도법 자체를 묻는 문항이 앞 번호에 자리 잡을 것으로 보인다. 두 동경의 대칭 조건으로 각을 구하는 꼴을 익혀 둔다.`
    }
  ],
  groups: [
    { id: 'angle', title: '일반각과 호도법', lead: r`동경은 $2\pi$마다 같은 자리로 돌아온다. 호도법은 '반지름 몇 개 길이의 호'로 각을 잰다.` },
    { id: 'value', title: '삼각함수의 뜻과 부호', lead: r`원 위의 점의 좌표를 반지름으로 나눈 값. 부호는 사분면에서 나온다.` },
    { id: 'relation', title: '삼각함수 사이의 관계', lead: r`$\sin^2\theta+\cos^2\theta=1$, 각의 변환, 여각 짝짓기.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`미적분Ⅱ의 $\sec$ 관계식과 배각 공식을 빌리면 두 줄 계산이 한 줄이 된다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'trig-general-angle', group: 'angle', key: 'θ = α + 2nπ',
      title: '일반각은 한 바퀴씩 덜어 낸다',
      aka: ['일반각', '동경', '시초선'],
      rule: r`시초선에서 돌아간 동경이 나타내는 각은 $\alpha+360^\circ\times n$ ($n$은 정수) 꼴로 모두 같은 동경이다. 음의 각은 시계 방향이다. 큰 각이나 음의 각은 $360^\circ$($=2\pi$)를 더하거나 빼서 $0^\circ\le\alpha<360^\circ$로 옮긴다.`,
      ruleTex: r`\theta=\alpha+360^\circ\times n=\alpha+2n\pi`,
      why: r`동경은 한 바퀴 돌면 처음 자리로 돌아온다. 삼각함수는 동경 위의 점으로 정해지니 $2\pi$ 차이 나는 각의 삼각함숫값은 모두 같다.`,
      signals: [
        r`$1500^\circ$, $-1000^\circ$, $\frac{25}{6}\pi$처럼 한 바퀴를 넘는 각`,
        r`"동경이 존재하는 사분면"`,
        r`음의 각`
      ],
      trap: r`$-1000^\circ$는 $-1000^\circ+360^\circ\times3=80^\circ$다. 음의 각은 양수가 될 때까지 $360^\circ$를 **더한다**.`,
      practice: {
        q: r`$-1000^\circ$를 나타내는 동경과 일치하는 동경이 나타내는 각 $\alpha$ $(0^\circ\le\alpha<360^\circ)$의 크기는?`,
        a: r`$80^\circ$`,
        how: r`$-1000^\circ+1080^\circ$.`,
        check: 'trig-general-angle', value: r`80^\circ`
      },
      standard: '[12대수02-01]'
    },
    {
      id: 'trig-angle-relation', group: 'angle', key: '차 · 합이 2nπ',
      title: '두 동경의 위치 관계는 각의 합과 차로',
      aka: ['동경의 대칭', '일치·대칭 조건', 'θ와 5θ'],
      figure: 'relation',
      rule: r`두 각 $\alpha$, $\beta$의 동경이 **일치**하면 $\alpha-\beta=2n\pi$, **$x$축 대칭**이면 $\alpha+\beta=2n\pi$, **원점 대칭**이면 $\alpha-\beta=(2n+1)\pi$, **$y$축 대칭**이면 $\alpha+\beta=(2n+1)\pi$다.`,
      ruleTex: r`\begin{array}{rl}\text{일치}&\alpha-\beta=2n\pi\\ x\text{축 대칭}&\alpha+\beta=2n\pi\\ \text{원점 대칭}&\alpha-\beta=(2n+1)\pi\\ y\text{축 대칭}&\alpha+\beta=(2n+1)\pi\end{array}`,
      why: r`$x$축 대칭은 각의 부호를 바꾼 것($-\beta$)과 같은 동경이고, 원점 대칭은 반 바퀴($\pi$) 더 돈 것이다. $y$축 대칭은 둘을 합친 $\pi-\beta$다.`,
      signals: [
        r`"각 $\theta$를 나타내는 동경과 각 $5\theta$를 나타내는 동경이 ~에 대하여 대칭"`,
        r`$\theta$의 범위가 주어지고 $\theta$를 구한다`,
        r`"일치한다", "일직선 위에 있다"`
      ],
      trap: r`'일직선 위'는 일치와 원점 대칭을 모두 포함한다. $\alpha-\beta=n\pi$로 한꺼번에 놓는다.`,
      practice: {
        q: r`$0<\theta<\frac{\pi}{2}$일 때, 각 $\theta$를 나타내는 동경과 각 $5\theta$를 나타내는 동경이 $x$축에 대하여 대칭이다. $\theta$의 값은?`,
        a: r`$\frac{\pi}{3}$`,
        how: r`$6\theta=2n\pi$에서 $\theta=\frac{n\pi}3$. 범위 안은 $n=1$.`,
        check: 'trig-angle-relation', value: r`\frac{\pi}{3}`
      },
      standard: '[12대수02-01]'
    },
    {
      id: 'trig-sector', group: 'angle', key: 'l = rθ, S = ½rl',
      title: '호도법이면 호와 넓이가 곱셈 하나',
      aka: ['호도법', '라디안', '부채꼴의 넓이'],
      rule: r`$180^\circ=\pi$ 라디안이다. 호도법으로 잰 중심각 $\theta$이면 부채꼴의 호의 길이는 $l=r\theta$, 넓이는 $S=\frac12r^2\theta=\frac12rl$이다.`,
      ruleTex: r`l=r\theta,\qquad S=\frac12r^2\theta=\frac12rl`,
      why: r`$1$라디안은 호의 길이가 반지름과 같아지는 중심각이다. 그래서 호는 반지름의 $\theta$배이고, 넓이는 원 넓이 $\pi r^2$의 $\frac{\theta}{2\pi}$배다.`,
      signals: [
        r`부채꼴의 둘레나 넓이가 주어진다`,
        r`"넓이의 최댓값", "반지름의 길이"`,
        r`각이 도($^\circ$)로 주어지고 호의 길이를 묻는다`
      ],
      trap: r`$l=r\theta$는 호도법일 때만이다. $60^\circ$는 $\frac\pi3$로 바꿔 넣는다.`,
      practice: {
        q: r`둘레의 길이가 $20$인 부채꼴의 넓이의 최댓값은?`,
        a: r`$25$`,
        how: r`$2r+l=20$이면 $S=\frac12r(20-2r)=r(10-r)$, $r=5$일 때 $25$.`,
        check: 'trig-sector', value: '25'
      },
      standard: '[12대수02-01]'
    },
    {
      id: 'trig-definition', group: 'value', key: '(x, y) ÷ r',
      title: '삼각함수는 원 위 점의 좌표를 반지름으로 나눈 값',
      aka: ['삼각함수의 정의', '동경 위의 점', '단위원'],
      figure: 'unitCircle',
      rule: r`각 $\theta$의 동경과 원점이 중심인 반지름 $r$의 원이 만나는 점을 $P(x,y)$라 하면 세 삼각함수는 아래와 같다($\tan$은 $x\ne0$일 때). 단위원($r=1$)에서는 점의 좌표가 곧 $(\cos\theta,\sin\theta)$다.`,
      ruleTex: r`\sin\theta=\frac yr,\quad\cos\theta=\frac xr,\quad\tan\theta=\frac yx`,
      why: r`중학교 삼각비를 원 위의 점으로 옮겨, 둔각·음의 각에서도 뜻을 갖게 한 것이다. 반지름이 달라도 닮음이라 비는 같다.`,
      signals: [
        r`동경이 지나는 점 $P(-3,4)$가 주어진다`,
        r`원 위의 점의 좌표를 각으로 나타낸다`,
        r`둔각이나 음의 각의 삼각함숫값`
      ],
      trap: r`$x$, $y$는 부호를 가진 좌표다. $P(-3,4)$이면 $\cos\theta=-\frac35$이지 $\frac35$가 아니다.`,
      practice: {
        q: r`원점 $O$와 점 $P(-3,4)$에 대하여 동경 $OP$가 나타내는 각을 $\theta$라 할 때 $\sin\theta+\cos\theta+\tan\theta$의 값은?`,
        a: r`$-\frac{17}{15}$`,
        how: r`$r=5$이므로 $\frac45-\frac35-\frac43$.`,
        check: 'trig-definition', value: '-17/15'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-sign', group: 'value', key: '모두 · sin · tan · cos',
      title: '부호는 사분면이 정한다',
      aka: ['사분면의 부호', '올·사·탄·코', '양수인 삼각함수'],
      figure: 'quadrants',
      rule: r`제1사분면은 모두 양수, 제2사분면은 $\sin$만, 제3사분면은 $\tan$만, 제4사분면은 $\cos$만 양수다. 조건 두 개를 주면 사분면이 하나로 정해진다.`,
      ruleTex: r`\begin{array}{c|cccc}&\text{1}&\text{2}&\text{3}&\text{4}\\\hline\sin&+&+&-&-\\\cos&+&-&-&+\\\tan&+&-&+&-\end{array}`,
      why: r`$\sin$은 $y$좌표, $\cos$는 $x$좌표의 부호를 따른다. $\tan=\frac yx$는 두 부호가 같을 때 양수다.`,
      signals: [
        r`"$\sin\theta\cos\theta<0$", "$\frac{\tan\theta}{\cos\theta}>0$"`,
        r`$\sqrt{\sin^2\theta}=|\sin\theta|$를 풀어야 한다`,
        r`값의 크기는 같고 부호만 다른 보기`
      ],
      trap: r`조건 하나는 사분면을 둘로만 줄인다. 두 조건의 **공통** 사분면을 고른다.`,
      practice: {
        q: r`$\sin\theta\cos\theta<0$이고 $\sin\theta\tan\theta>0$일 때, 각 $\theta$를 나타내는 동경은 제몇 사분면에 있는가?`,
        a: r`제$4$사분면`,
        how: r`첫 조건은 제2·4사분면, 둘째 조건($\sin$, $\tan$ 부호가 같음)은 제1·4사분면.`,
        check: 'trig-sign', value: '4'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-slope', group: 'value', key: 'tanθ = 기울기',
      title: '탄젠트는 동경의 기울기',
      aka: ['기울기와 탄젠트', '직선 위의 동경', 'y = mx'],
      rule: r`동경이 직선 $y=mx$ 위에 있으면 $\tan\theta=m$이다. 사분면이 정해지면 직선 위의 점 하나(예: $x=\pm4$)를 골라 $\sin$, $\cos$를 바로 구한다.`,
      ruleTex: r`\tan\theta=\frac yx=m`,
      why: r`동경 위의 점 $(x,y)$는 직선 위에 있으니 $\frac yx$가 기울기다. 같은 직선에는 방향이 반대인 동경이 둘 있어 사분면으로 하나를 고른다.`,
      signals: [
        r`"동경이 직선 $3x+4y=0$ 위에 있다"`,
        r`$\tan\theta$의 값과 사분면이 주어진다`,
        r`직선이 $x$축과 이루는 각`
      ],
      trap: r`$\tan\theta=-\frac34$인 동경은 제2사분면과 제4사분면에 하나씩 있다. 사분면 조건이 없으면 답이 둘이다.`,
      practice: {
        q: r`각 $\theta$를 나타내는 동경이 제2사분면에 있고 직선 $3x+4y=0$ 위에 있을 때 $\sin\theta-\cos\theta$의 값은?`,
        a: r`$\frac{7}{5}$`,
        how: r`점 $(-4,3)$, $r=5$이므로 $\frac35-\left(-\frac45\right)$.`,
        check: 'trig-slope', value: '7/5'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-pythag', group: 'relation', key: 'sin² + cos² = 1',
      title: 'sinθ + cosθ가 주어지면 제곱해서 곱을 꺼낸다',
      aka: ['삼각함수 사이의 관계', '대칭식', 'sinθcosθ'],
      rule: r`$\sin^2\theta+\cos^2\theta=1$, $\tan\theta=\frac{\sin\theta}{\cos\theta}$이다. $\sin\theta+\cos\theta=k$이면 제곱해서 $\sin\theta\cos\theta=\frac{k^2-1}2$, 그다음은 곱셈 공식으로 모든 대칭식을 만든다.`,
      ruleTex: r`\begin{gathered}\sin^2\theta+\cos^2\theta=1\\ (\sin\theta+\cos\theta)^2=1+2\sin\theta\cos\theta\end{gathered}`,
      why: r`단위원 위의 점 $(\cos\theta,\sin\theta)$가 $x^2+y^2=1$을 만족한다. 피타고라스 정리를 좌표로 쓴 것이다.`,
      signals: [
        r`$\sin\theta+\cos\theta$나 $\sin\theta-\cos\theta$의 값`,
        r`$\sin^3\theta+\cos^3\theta$, $\tan\theta+\frac1{\tan\theta}$를 묻는다`,
        r`이차방정식의 두 근이 $\sin\theta$, $\cos\theta$`
      ],
      trap: r`$\sin\theta-\cos\theta$의 값은 제곱근을 취할 때 부호가 갈린다. 사분면 조건으로 고른다.`,
      practice: {
        q: r`$\sin\theta+\cos\theta=\frac12$일 때 $\sin^3\theta+\cos^3\theta$의 값은?`,
        a: r`$\frac{11}{16}$`,
        how: r`$\sin\theta\cos\theta=-\frac38$. $\left(\frac12\right)^3-3\left(-\frac38\right)\frac12=\frac18+\frac9{16}$.`,
        check: 'trig-pythag', value: '11/16'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-reduce', group: 'relation', key: '홀짝 · 사분면 부호',
      title: '각의 변환: 이름은 홀짝, 부호는 사분면',
      aka: ['각의 변환', 'π ± θ', 'π/2 ± θ'],
      rule: r`$\frac\pi2\times n\pm\theta$의 삼각함수는 $n$이 짝수이면 이름 그대로, 홀수이면 $\sin\leftrightarrow\cos$, $\tan\to\frac1{\tan}$로 바뀐다. 부호는 $\theta$를 예각으로 보았을 때 $\frac\pi2 n\pm\theta$가 있는 사분면에서 원래 함수의 부호를 붙인다.`,
      ruleTex: r`\begin{gathered}\sin(\pi-\theta)=\sin\theta\\ \cos\!\left(\tfrac\pi2+\theta\right)=-\sin\theta\end{gathered}`,
      why: r`$\pi\pm\theta$, $-\theta$는 단위원 위의 점을 축이나 원점에 대해 뒤집은 것이고, $\frac\pi2\pm\theta$는 $y=x$에 비춰 $x$, $y$좌표가 바뀐 것이다.`,
      signals: [
        r`$\frac{7}{6}\pi$, $-\frac53\pi$, $\frac34\pi$ 같은 특수각 변형`,
        r`$\sin\left(\frac\pi2+\theta\right)$처럼 식 속의 변환`,
        r`$\cos(\pi-\theta)+\cos\theta$ 같은 정리`
      ],
      trap: r`부호는 바뀐 **뒤**의 함수가 아니라 **원래** 함수의 부호로 정한다. $\cos\left(\frac\pi2+\theta\right)$는 제2사분면의 $\cos$이라 음수, 그래서 $-\sin\theta$다.`,
      practice: {
        q: r`$\sin\frac{7}{6}\pi+\cos\left(-\frac53\pi\right)+\tan\frac34\pi$의 값은?`,
        a: r`$-1$`,
        how: r`$-\frac12+\frac12+(-1)$.`,
        check: 'trig-reduce', value: '-1'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-complement', group: 'relation', key: 'sin²θ + sin²(90° − θ)',
      title: '여각끼리 짝지으면 1이 된다',
      aka: ['여각', '짝짓기', 'sin²1° + … + sin²89°'],
      rule: r`$\sin(90^\circ-\theta)=\cos\theta$이므로 $\sin^2\theta+\sin^2(90^\circ-\theta)=1$이다. $1^\circ$부터 $89^\circ$까지의 $\sin^2$의 합처럼 늘어선 합은 양 끝부터 짝지으면 된다.`,
      ruleTex: r`\begin{gathered}\sin^2\theta+\sin^2(90^\circ-\theta)\\ =\sin^2\theta+\cos^2\theta=1\end{gathered}`,
      why: r`직각삼각형의 두 예각은 서로 여각이라, 한 각의 사인이 다른 각의 코사인이다.`,
      signals: [
        r`$\sin^21^\circ+\sin^22^\circ+\cdots+\sin^289^\circ$`,
        r`$\tan1^\circ\times\tan2^\circ\times\cdots\times\tan89^\circ$`,
        r`각이 $90^\circ$ 또는 $\frac\pi2$를 기준으로 대칭으로 늘어섰다`
      ],
      trap: r`가운데 항($\sin^245^\circ=\frac12$)이 짝 없이 남는다. 항이 홀수 개면 가운데를 따로 더한다.`,
      practice: {
        q: r`$\sin^21^\circ+\sin^22^\circ+\sin^23^\circ+\cdots+\sin^289^\circ$의 값은?`,
        a: r`$\frac{89}{2}$`,
        how: r`짝 $44$개가 각각 $1$, 가운데 $\sin^245^\circ=\frac12$.`,
        check: 'trig-complement', value: '89/2'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-beyond-sec', group: 'beyond', key: '1 + tan² = sec²',
      beyond: { from: '미적분Ⅱ 여러 가지 삼각함수' },
      title: 'tan만 알면 sin·cos의 곱이 한 번에',
      aka: ['sec와 csc', '1 + tan²θ', 'sinθcosθ = tanθ/(1+tan²θ)'],
      rule: r`$\sec\theta=\frac1{\cos\theta}$이고 $1+\tan^2\theta=\sec^2\theta$다. 그래서 $\cos^2\theta=\frac1{1+\tan^2\theta}$, $\sin\theta\cos\theta=\frac{\tan\theta}{1+\tan^2\theta}$로 $\tan$만 보고 바로 계산한다.`,
      ruleTex: r`\sin\theta\cos\theta=\frac{\tan\theta}{1+\tan^2\theta}`,
      why: r`$\sin^2\theta+\cos^2\theta=1$의 양변을 $\cos^2\theta$로 나누면 $\tan^2\theta+1=\frac1{\cos^2\theta}$이다. $\sin\theta\cos\theta=\tan\theta\cos^2\theta$에 넣으면 된다.`,
      signals: [
        r`$\tan\theta$의 값만 주어진다`,
        r`$\sin\theta\cos\theta$, $\cos^2\theta$를 묻는다`,
        r`사분면 조건이 부호를 정해 준다`
      ],
      trap: r`$\sin\theta\cos\theta$와 $\cos^2\theta$는 사분면과 상관없이 정해지지만, $\sin\theta$, $\cos\theta$ 하나하나는 사분면으로 부호를 정해야 한다.`,
      textbook: r`직각삼각형을 그린다. $\tan\theta=2$이면 밑변 $1$, 높이 $2$, 빗변 $\sqrt5$라 $\sin\theta=\frac2{\sqrt5}$, $\cos\theta=\frac1{\sqrt5}$, 곱은 $\frac25$이다.`,
      practice: {
        q: r`$\tan\theta=2$이고 $0<\theta<\frac\pi2$일 때 $\sin\theta\cos\theta$의 값은?`,
        a: r`$\frac{2}{5}$`,
        how: r`$\frac{2}{1+4}$.`,
        check: 'trig-beyond-sec', value: '2/5'
      },
      standard: '[12대수02-02]'
    },
    {
      id: 'trig-beyond-double', group: 'beyond', key: 'sin 2θ',
      beyond: { from: '미적분Ⅱ 배각 공식' },
      title: '(sinθ ± cosθ)² = 1 ± sin 2θ',
      aka: ['배각 공식', '2배각', 'sin 2θ = 2sinθcosθ'],
      rule: r`$\sin2\theta=2\sin\theta\cos\theta$이므로 $(\sin\theta\pm\cos\theta)^2=1\pm\sin2\theta$다. 합이나 차가 주어지면 제곱 한 번에 $\sin2\theta$가 나온다.`,
      ruleTex: r`(\sin\theta-\cos\theta)^2=1-\sin2\theta`,
      why: r`덧셈정리 $\sin(\alpha+\beta)=\sin\alpha\cos\beta+\cos\alpha\sin\beta$에서 $\alpha=\beta=\theta$로 놓은 것이다.`,
      signals: [
        r`$\sin\theta-\cos\theta$의 값이 주어진다`,
        r`답 칸에 $\sin2\theta$나 $2\sin\theta\cos\theta$`,
        r`$\theta$와 $2\theta$가 함께 나온다`
      ],
      trap: r`대수 시험지에 $\sin2\theta$는 나오지 않는다. 묻는 것은 $\sin\theta\cos\theta$이니 마지막에 $2$로 나눈다.`,
      textbook: r`제곱해서 $1-2\sin\theta\cos\theta=\frac19$, 곧 $\sin\theta\cos\theta=\frac49$를 얻는다. 같은 계산을 이름 없이 한 것이다.`,
      practice: {
        q: r`$\sin\theta-\cos\theta=\frac13$일 때 $2\sin\theta\cos\theta$의 값은?`,
        a: r`$\frac{8}{9}$`,
        how: r`$1-\sin2\theta=\frac19$.`,
        check: 'trig-beyond-double', value: '8/9'
      },
      standard: '[12대수02-02]'
    }
  ],
  quick: [
    { title: r`한 바퀴를 넘는 각`, line: r`$360^\circ$를 더하거나 빼서 $0^\circ\sim360^\circ$로.` },
    { title: r`두 동경이 대칭`, line: r`$x$축은 합이 $2n\pi$, 원점은 차가 $(2n+1)\pi$.` },
    { title: r`부채꼴`, line: r`호도법으로 $l=r\theta$, $S=\frac12rl$.` },
    { title: r`동경 위의 점`, line: r`$r$을 구해 $\frac yr$, $\frac xr$, $\frac yx$.` },
    { title: r`부호 조건 두 개`, line: r`공통 사분면 하나를 고른다.` },
    { title: r`$\sin\theta+\cos\theta=k$`, line: r`제곱해서 $\sin\theta\cos\theta=\frac{k^2-1}2$.` },
    { title: r`$\frac\pi2n\pm\theta$`, line: r`이름은 $n$의 홀짝, 부호는 원래 함수의 사분면.` },
    { title: r`$\sin^21^\circ+\cdots+\sin^289^\circ$`, line: r`여각끼리 짝지어 $1$.` }
  ]
};
