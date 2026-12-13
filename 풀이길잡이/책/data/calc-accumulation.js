/* 수학 풀이 지침서 · 2부 미적분Ⅰ · 9단원 「적분으로 정의된 함수」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-calc-accumulation.test.mjs 가 다시 계산한다.
   - 범위: [12미적Ⅰ-03-04]. 위끝이 2x, x² 처럼 x의 식인 적분의 미분은 이 과목 미분법(곱까지)을 넘으므로
     본문에 싣지 않고 맨 끝 '교과서 밖 지름길'(beyond) 묶음에 둔다. */
const r = String.raw;

export const chapter = {
  id: 'calc-accumulation',
  part: { no: 2, name: '미적분Ⅰ' },
  no: 9,
  title: '적분으로 정의된 함수',
  description: '수능 미적분Ⅰ 적분으로 정의된 함수: 위끝이 x인 적분의 미분, 적분이 들어 있는 등식, 끝이 상수인 정적분, 피적분식의 x 꺼내기, 극값의 개수, x를 곱한 누적함수, 절댓값의 누적, 적분의 극한을 그림과 이유, 연습 문제로 정리했습니다.',
  searchHint: '적분으로 정의된 함수, 위끝, 극값',
  lead: r`적분으로 정의된 함수는 **먼저 미분한다**. 적분한 식을 만들 필요가 거의 없다. 미분해서 나온 피적분함수의 부호가 증가·감소와 극값을 모두 말해 준다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`부정적분과 정적분의 관계 [12미적Ⅰ-03-04]에서 $\frac{d}{dx}\int_a^x f(t)\,dt=f(x)$를 다룬다. 이 과목의 미분법은 곱의 미분까지이므로, 위끝이 $2x$나 $x^2$처럼 $x$의 식인 적분의 미분은 맨 끝 '교과서 밖 지름길'에 따로 두었다. 극값 판정은 [12미적Ⅰ-02-07]과 이어진다.`
    },
    {
      tag: '지금까지',
      text: r`2021 수능 나형 20번은 $x^2\int_0^x f(t)\,dt-\int_0^x t^2f(t)\,dt$ 꼴의 함수가 오직 하나의 극값을 갖는 조건을 물었다. 2026 수능 15번은 구간마다 식이 다른 두 함수의 차를 $0$부터 $x$까지 적분한 함수가 오직 하나의 극값을 갖는 조건을 물었다. 두 문제 모두 적분한 식은 만들지 않고, 도함수의 부호가 바뀌는 곳만 센다.`,
      links: [
        { href: '../../수능문제/미적분1/2021수능나형20번_탐구실.html', label: '2021 수능 나형 20번 탐구실' },
        { href: '../../수능문제/미적분1/정적분_극값_탐구실.html', label: '2026 수능 15번 탐구실' }
      ]
    },
    {
      tag: '2028 예시',
      text: r`예시문항 8번이 [12미적Ⅰ-03-04] 문항이다. 부정적분과 정적분의 관계는 적분 단원의 계산 문항에도 늘 바탕이 된다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`위끝에 $x$가 있으면 미분한다. 피적분식에 $x$가 있으면 먼저 밖으로 꺼낸다. 위끝과 아래끝이 같아지는 $x$를 대입해 지워진 상수를 되찾는다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`2021학년도와 2026학년도에 같은 구조(오직 하나의 극값)가 다시 나왔다. 극값의 개수 조건과 결합한 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'define', title: '미분해서 푼다', lead: r`위끝이 $x$인 적분은 미분하면 피적분함수가 된다. 상수 정보는 대입으로 되찾는다.` },
    { id: 'shape', title: '누적함수의 극값', lead: r`극값은 피적분함수의 부호가 바뀌는 곳에서만 생긴다. 근이 겹치는지, 원점에서 부호가 정말 바뀌는지 본다.` },
    { id: 'limit', title: '적분의 극한', lead: r`$\frac00$ 꼴의 적분 극한은 미분계수의 정의로 바꾼다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`미적분Ⅱ의 합성함수의 미분을 빌리면 끝이 $x$의 식인 적분도 바로 미분한다. 수능은 답만 보니 써도 되지만, 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'derivative-of-accumulation', group: 'define', key: 'F′ = f',
      title: '위끝이 x인 적분의 미분',
      aka: ['적분으로 정의된 함수', '위끝', '누적함수'],
      figure: 'accumulate',
      rule: r`$F(x)=\int_a^x f(t)\,dt$이면 $F'(x)=f(x)$이고 $F(a)=0$이다. 적분한 식을 만들지 않아도 $F$의 증가·감소와 극값은 $f$의 부호로 읽는다.`,
      ruleTex: r`\begin{gathered}\frac{d}{dx}\int_a^x f(t)\,dt=f(x)\\ F(a)=0\end{gathered}`,
      why: r`$f$의 부정적분 하나를 $G$라 하면 $F(x)=G(x)-G(a)$다. 미분하면 $G'(x)=f(x)$, $x=a$를 넣으면 $0$이다.`,
      signals: [
        r`$\int_a^x$처럼 위끝에 $x$가 있다`,
        r`그 함수의 극값이나 증가·감소를 묻는다`,
        r`적분해서 식을 만들기 번거롭다`
      ],
      trap: r`아래끝 $a$는 $F'$에 영향이 없지만 $F$의 높이를 정한다. 극값을 구할 때는 $F(a)=0$에서 출발해 넓이를 더하고 뺀다.`,
      practice: {
        q: r`$F(x)=\int_0^x(t^2-4t+3)\,dt$의 극댓값은?`,
        a: r`$\frac{4}{3}$`,
        how: r`$F'(x)=(x-1)(x-3)$. 부호가 $+$에서 $-$로 바뀌는 $x=1$에서 극대. $F(1)=\frac13-2+3$.`,
        check: 'derivative-of-accumulation', value: '4/3'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'integral-equation', group: 'define', key: '미분 + 대입',
      title: '적분이 들어 있는 등식',
      aka: ['적분 방정식', '모든 실수 x에 대하여', '상수 되찾기'],
      rule: r`모든 $x$에서 $\int_a^x f(t)\,dt=g(x)$이면 두 식을 쓴다. 양변을 미분한 $f(x)=g'(x)$와, 양변에 $x=a$를 넣은 $g(a)=0$이다.`,
      ruleTex: r`\begin{gathered}\int_a^x f(t)\,dt=g(x)\\ \Rightarrow\ f(x)=g'(x),\quad g(a)=0\end{gathered}`,
      why: r`미분하면 상수 정보가 지워진다. 지워진 상수는 위끝과 아래끝이 같아져 적분이 $0$이 되는 $x=a$에서 되찾는다.`,
      signals: [
        r`"모든 실수 $x$에 대하여 $\int_1^x f(t)\,dt=\cdots$"`,
        r`오른쪽 식에 모르는 계수가 있다`,
        r`$f$의 함숫값을 묻는다`
      ],
      trap: r`미분만 하면 계수 하나가 정해지지 않는다. $x=a$ 대입을 빼먹지 않는다.`,
      practice: {
        q: r`모든 실수 $x$에 대하여 $\int_1^x f(t)\,dt=x^3+ax^2-2$일 때, $f(2)$의 값은? (단, $a$는 상수)`,
        a: r`$16$`,
        how: r`$x=1$을 넣으면 $1+a-2=0$에서 $a=1$. 미분하면 $f(x)=3x^2+2x$, $f(2)=12+4$.`,
        check: 'integral-equation', value: '16'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'constant-integral', group: 'define', key: '∫₀¹ f = k',
      title: '끝이 모두 상수인 정적분은 수 하나',
      aka: ['정적분은 상수', 'k로 놓기', '자기 자신의 적분'],
      rule: r`$f(x)=3x^2+2\int_0^1 f(t)\,dt$처럼 위끝과 아래끝이 모두 상수인 정적분은 수 하나다. $k$로 놓고, $f$를 그 구간에서 적분해 $k$에 대한 방정식을 푼다.`,
      ruleTex: r`\begin{gathered}k=\int_0^1 f(t)\,dt\\ f(x)=3x^2+2k\\ k=\int_0^1(3t^2+2k)\,dt\end{gathered}`,
      why: r`정적분은 계산이 끝나면 숫자다. $x$와 상관이 없으므로 상수항처럼 다룬다.`,
      signals: [
        r`식 안에 $\int_0^1 f(t)\,dt$, $\int_0^2 tf(t)\,dt$처럼 끝이 상수인 적분이 있다`,
        r`$f$가 자기 자신의 적분으로 정의된다`,
        r`$f$의 식을 구하라고 한다`
      ],
      trap: r`$\int_0^x$와 헷갈리지 않는다. 위끝이 $x$이면 함수, 상수이면 수다. 끝이 상수인 적분이 두 개면 $k_1$, $k_2$로 따로 놓는다.`,
      practice: {
        q: r`모든 실수 $x$에 대하여 $f(x)=3x^2+2\int_0^1 f(t)\,dt$일 때, $f(2)$의 값은?`,
        a: r`$10$`,
        how: r`$k=\int_0^1 f(t)\,dt$라 하면 $k=\int_0^1(3t^2+2k)\,dt=1+2k$에서 $k=-1$. $f(x)=3x^2-2$이므로 $f(2)=10$.`,
        check: 'constant-integral', value: '10'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'x-outside', group: 'define', key: 'x는 밖으로',
      title: '피적분식의 x는 적분 밖으로 꺼낸다',
      aka: ['피적분식의 x', '(x−t)f(t)', '곱의 미분'],
      rule: r`$\int_0^x(x-t)f(t)\,dt$처럼 피적분식에 $x$가 있으면, $x$는 $t$에 대해 상수이므로 밖으로 꺼낸다. $x\int_0^x f(t)\,dt-\int_0^x tf(t)\,dt$로 나눈 뒤 곱의 미분을 쓴다.`,
      ruleTex: r`\frac{d}{dx}\int_0^x(x-t)f(t)\,dt=\int_0^x f(t)\,dt`,
      why: r`앞 항을 미분하면 $\int_0^x f(t)\,dt+xf(x)$, 뒤 항을 미분하면 $xf(x)$다. 같은 $xf(x)$가 지워진다.`,
      signals: [
        r`피적분식에 $x$와 $t$가 섞여 있다`,
        r`$x^2\int_0^x f-\int_0^x t^2f$ 꼴(2021 나형 20번)`,
        r`두 번 미분해야 $f$가 나온다`
      ],
      trap: r`$x$를 꺼내지 않고 $(x-x)f(x)=0$으로 쓰면 틀린다. 위끝을 넣는 규칙은 피적분식에 $x$가 없을 때만 쓴다.`,
      practice: {
        q: r`모든 실수 $x$에 대하여 $\int_0^x(x-t)f(t)\,dt=x^4-2x^3$일 때, $f(2)$의 값은?`,
        a: r`$24$`,
        how: r`미분하면 $\int_0^x f(t)\,dt=4x^3-6x^2$. 한 번 더 미분하면 $f(x)=12x^2-12x$이므로 $f(2)=48-24$.`,
        check: 'x-outside', value: '24'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'odd-roots', group: 'shape', key: '부호가 바뀌는 근만',
      title: '적분으로 정의된 함수의 극값 개수',
      aka: ['극값의 개수', '중근', '오직 하나의 극값'],
      figure: 'oddRoots',
      rule: r`$F(x)=\int_a^x f(t)\,dt$의 극값은 $f$의 부호가 바뀌는 곳에서만 생긴다. 다항함수 $f$라면 홀수 번 겹친 근(단근, 삼중근 …)만 극값이 되고, 중근처럼 짝수 번 겹친 근은 세지 않는다.`,
      ruleTex: r`\begin{gathered}F\text{의 극값의 개수}\\ =f\text{의 부호가 바뀌는 점의 개수}\end{gathered}`,
      why: r`$F'=f$이므로 4단원의 극값 판정을 그대로 쓴다. 중근에서는 $f$의 그래프가 $x$축에 닿기만 하고 부호가 그대로다.`,
      signals: [
        r`"오직 하나의 극값을 갖도록"(2026 수능 15번)`,
        r`피적분함수가 인수분해된 꼴이다`,
        r`문자가 있어 근이 겹칠 수 있다`
      ],
      trap: r`$F'(c)=0$이라고 모두 극값은 아니다. 중근이 생기는 경계값에서는 극값의 개수가 줄어든다.`,
      practice: {
        q: r`$F(x)=\int_0^x(t^3-3t+k)\,dt$가 극값을 세 개 갖도록 하는 정수 $k$의 개수는?`,
        a: r`$3$`,
        how: r`$f(t)=t^3-3t+k$가 서로 다른 세 실근을 가져야 한다. $f(-1)=k+2>0$, $f(1)=k-2<0$에서 $-2<k<2$. $k=\pm2$이면 중근이 생겨 극값이 하나다.`,
        check: 'odd-roots', value: '3'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'times-x', group: 'shape', key: '2x · F(x)',
      title: 'x를 곱한 누적함수의 부호',
      aka: ['원점은 극값인가', 'x²∫f − ∫t²f', '2021 나형 20번'],
      rule: r`$g(x)=x^2\int_0^x f(t)\,dt-\int_0^x t^2f(t)\,dt$를 미분하면 $g'(x)=2x\int_0^x f(t)\,dt$다. $x=0$에서 두 인수가 모두 $0$이 되므로, $f(0)\ne0$이면 $g'$은 원점 양쪽에서 부호가 같아 $x=0$은 극값이 아니다.`,
      ruleTex: r`\begin{gathered}g(x)=x^2\int_0^x f(t)\,dt-\int_0^x t^2f(t)\,dt\\ \Rightarrow\ g'(x)=2x\int_0^x f(t)\,dt\end{gathered}`,
      why: r`곱의 미분에서 나온 $x^2f(x)$와 뒤 항을 미분한 $x^2f(x)$가 지워진다. 원점 가까이에서 $\int_0^x f(t)\,dt$는 $f(0)x$와 부호가 같으므로, $2x\int_0^x f$는 $2f(0)x^2$과 부호가 같아 원점 양쪽에서 부호가 같다.`,
      signals: [
        r`2021 수능 나형 20번 꼴`,
        r`$g'(0)=0$인데 극값인지 묻는다`,
        r`"오직 하나의 극값"`
      ],
      trap: r`$g'(0)=0$이라고 $x=0$을 극값으로 세면 개수가 하나 많아진다. 원점 양쪽에서 $x\int_0^x f$의 부호를 따로 본다.`,
      practice: {
        q: r`$g(x)=x^2\int_0^x(t-2)\,dt-\int_0^x t^2(t-2)\,dt$가 극값을 갖는 $x$의 값은?`,
        a: r`$4$`,
        how: r`$g'(x)=2x\int_0^x(t-2)\,dt=2x\cdot\frac{x(x-4)}{2}=x^2(x-4)$. 부호는 $x=4$에서만 바뀐다.`,
        check: 'times-x', value: '4'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'abs-accumulation', group: 'shape', key: '|f| → 늘 증가',
      title: '절댓값을 적분한 함수',
      aka: ['절댓값의 누적', '감소하지 않는 함수', '극값이 없다'],
      rule: r`$F(x)=\int_a^x|f(t)|\,dt$이면 $F'(x)=|f(x)|\ge0$이므로 $F$는 증가하고 극값이 없다. $F$의 값은 $f$의 근에서 구간을 나눠 계산한다.`,
      ruleTex: r`\frac{d}{dx}\int_a^x|f(t)|\,dt=|f(x)|\ge0`,
      why: r`넓이는 쌓이기만 하고 빠지지 않는다. $f$가 $0$인 점에서 잠깐 평평해질 뿐 내려가지 않는다.`,
      signals: [
        r`적분 안에 절댓값이 있다`,
        r`"$F$의 극값", "$F$는 일대일"을 묻는다`,
        r`$F$의 값을 구간마다 계산해야 한다`
      ],
      trap: r`$f$가 $x$축 아래로 내려가도 $F$는 줄지 않는다. 극값을 세면 $0$개다.`,
      practice: {
        q: r`$F(x)=\int_0^x|t^2-1|\,dt$일 때, $F(2)$의 값은?`,
        a: r`$2$`,
        how: r`$\int_0^1(1-t^2)\,dt=\frac23$, $\int_1^2(t^2-1)\,dt=\frac43$.`,
        check: 'abs-accumulation', value: '2'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'average-limit', group: 'limit', key: '→ f(a)',
      title: '적분의 극한은 미분계수로',
      aka: ['적분의 극한', '평균 높이', '0/0 꼴'],
      figure: 'averageLimit',
      rule: r`$F(x)=\int_a^x f(t)\,dt$로 놓으면 $\lim_{x\to a}\frac{1}{x-a}\int_a^x f(t)\,dt=F'(a)=f(a)$다. 짧은 구간의 평균 높이가 그 점의 높이로 다가간다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to a}\frac{1}{x-a}\int_a^x f(t)\,dt=f(a)\\ \lim_{h\to0}\frac1h\int_{a-h}^{a+h}f(t)\,dt=2f(a)\end{gathered}`,
      why: r`$\int_a^x f(t)\,dt=F(x)-F(a)$이므로 미분계수의 정의 그대로다. 양쪽으로 $h$씩 벌리면 구간 폭이 $2h$라 $2f(a)$가 된다.`,
      signals: [
        r`$\frac{1}{x-a}\int_a^x$, $\frac1h\int_a^{a+h}$`,
        r`적분이 들어간 $\frac00$ 꼴 극한`,
        r`$f$의 식이 복잡해 적분하기 싫다`
      ],
      trap: r`구간 폭과 분모를 맞춘다. $\int_{a-h}^{a+h}$는 폭이 $2h$다. 분모가 $x^2-a^2$이면 $\frac{1}{x-a}\cdot\frac{1}{x+a}$로 나눈다.`,
      practice: {
        q: r`$\lim_{h\to0}\frac1h\int_{1-h}^{1+h}(t^2+3t)\,dt$의 값은?`,
        a: r`$8$`,
        how: r`$F(x)=\int_0^x(t^2+3t)\,dt$라 하면 $\frac{F(1+h)-F(1-h)}{h}\to2F'(1)=2\times4$.`,
        check: 'average-limit', value: '8'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'acc-beyond-chain', group: 'beyond', key: 'f(g)·g′',
      beyond: { from: '미적분Ⅱ 합성함수의 미분' },
      title: '끝이 x의 식인 적분의 미분',
      aka: ['위끝이 x²', '겉미분 속미분', '라이프니츠 규칙'],
      rule: r`위끝이 $x$의 식 $g(x)$이면 위끝을 피적분함수에 넣고 위끝의 도함수를 곱한다. 아래끝도 $x$의 식 $h(x)$이면 같은 꼴을 빼 준다.`,
      ruleTex: r`\begin{gathered}\frac{d}{dx}\int_a^{g(x)}f(t)\,dt=f(g(x))\,g'(x)\\ \frac{d}{dx}\int_{h(x)}^{g(x)}f(t)\,dt\\ =f(g(x))\,g'(x)-f(h(x))\,h'(x)\end{gathered}`,
      why: r`$f$의 부정적분 하나를 $G$라 하면 $\int_a^{g(x)}f(t)\,dt=G(g(x))-G(a)$다. 합성함수의 미분으로 $G'(g(x))\,g'(x)=f(g(x))\,g'(x)$가 된다.`,
      signals: [
        r`$\int_0^{x^2}$, $\int_x^{2x}$처럼 끝에 $x$의 식이 있다`,
        r`그 함수의 미분계수나 증가·감소만 묻는다`,
        r`적분해서 전개하면 차수가 높아 계산이 길다`
      ],
      trap: r`$g'(x)$를 곱하는 것을 잊기 쉽다. 피적분식에 $x$가 섞여 있으면($(x-t)f(t)$ 꼴) 먼저 $x$를 밖으로 꺼낸 뒤 쓴다.`,
      textbook: r`피적분함수가 다항식이면 먼저 적분해 $x$의 다항식으로 만든 뒤 미분한다. $\int_0^{x^2}2t\,dt=x^4$이니 도함수는 $4x^3$이고, 지름길의 $2x^2\cdot2x$와 같다.`,
      practice: {
        q: r`$F(x)=\int_1^{x^2}(t^2-2t)\,dt$일 때 $F'(2)$의 값은?`,
        a: r`$32$`,
        how: r`$F'(x)=\{(x^2)^2-2x^2\}\cdot2x$. $x=2$를 넣으면 $(16-8)\times4$.`,
        check: 'acc-beyond-chain', value: '32'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'acc-beyond-window', group: 'beyond', key: 'f(x+k) = f(x)',
      beyond: { from: '미적분Ⅱ 합성함수의 미분' },
      title: '폭이 일정한 구간을 미는 적분',
      aka: ['구간 밀기', '창문 적분', '양 끝 높이가 같을 때'],
      rule: r`$g(x)=\int_x^{x+k}f(t)\,dt$이면 $g'(x)=f(x+k)-f(x)$다. 폭이 $k$인 창을 밀 때 앞 끝과 뒤 끝의 높이가 같아지는 곳에서 $g$가 극값을 가진다.`,
      ruleTex: r`\frac{d}{dx}\int_x^{x+k}f(t)\,dt=f(x+k)-f(x)`,
      why: r`창을 조금 밀면 앞쪽에서 높이 $f(x+k)$만큼 넓이가 들어오고 뒤쪽에서 $f(x)$만큼 빠져나간다. 들어오는 양과 나가는 양이 같아지는 순간 넓이가 가장 크거나 작다.`,
      signals: [
        r`$\int_x^{x+1}$, $\int_{x-1}^{x+1}$처럼 폭이 일정한 구간`,
        r`"넓이가 최소(최대)가 되는 $x$"`,
        r`피적분함수의 그래프가 대칭이다`
      ],
      trap: r`$g'(x)=0$인 곳에서 앞뒤 부호가 바뀌는지 확인한다. 포물선처럼 대칭인 곡선은 창의 가운데가 대칭축에 올 때가 답이지만, 대칭이 아니면 $f(x+k)=f(x)$를 직접 푼다.`,
      textbook: r`적분해서 $x$의 다항식으로 만든 뒤 미분한다. $f(t)=t^2$, $k=2$이면 $g(x)=2x^2+4x+\frac83$, $g'(x)=4x+4$로 지름길의 $(x+2)^2-x^2$과 같다.`,
      practice: {
        q: r`$g(x)=\int_x^{x+2}t^2\,dt$의 최솟값은?`,
        a: r`$\frac{2}{3}$`,
        how: r`$g'(x)=(x+2)^2-x^2=4x+4$이므로 $x=-1$에서 최소. $g(-1)=\int_{-1}^{1}t^2\,dt$.`,
        check: 'acc-beyond-window', value: '2/3'
      },
      standard: '[12미적Ⅰ-03-04]'
    }
  ],
  quick: [
    { title: r`위끝에 $x$가 있는 적분`, line: r`미분하면 피적분함수. 극값은 그 부호로.` },
    { title: r`"모든 $x$에 대하여 $\int_a^x f=g(x)$"`, line: r`미분해서 $f=g'$, $x=a$를 넣어 $g(a)=0$.` },
    { title: r`끝이 상수인 $\int_0^1 f(t)\,dt$`, line: r`$k$로 놓고 적분해서 $k$를 푼다.` },
    { title: r`피적분식에 $x$가 있다`, line: r`$x$를 밖으로 꺼낸 뒤 곱의 미분.` },
    { title: r`"오직 하나의 극값"`, line: r`피적분함수의 부호가 바뀌는 근만 센다. 중근은 빼고.` },
    { title: r`$g'(x)=2x\int_0^x f$`, line: r`원점은 극값이 아니다($f(0)\ne0$일 때).` },
    { title: r`적분 안의 절댓값`, line: r`누적함수는 늘 증가. 값은 근에서 나눠 계산.` },
    { title: r`$\frac1h\int_a^{a+h}$`, line: r`미분계수의 정의. 폭이 $2h$면 $2f(a)$.` }
  ]
};
