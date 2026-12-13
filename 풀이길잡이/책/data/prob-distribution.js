/* 수학 풀이 지침서 · 3부 확률과 통계 · 7단원 「확률분포와 기댓값」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-prob-distribution.test.mjs 가 근원사건을 모두 나열해 평균·분산을 다시 구한다.
   - 범위: [12확통03-01]·[12확통03-02] 이산확률변수. */
const r = String.raw;

export const chapter = {
  id: 'prob-distribution',
  part: { no: 3, name: '확률과 통계' },
  no: 7,
  title: '확률분포와 기댓값',
  description: '수능 확률과 통계 확률분포와 기댓값: 확률의 합은 1, 기댓값 Σxp, 분산은 제곱의 평균에서 평균의 제곱, aX+b의 평균과 분산, 표의 빈칸을 두 식으로, 대칭이면 평균은 대칭축, 교과서 밖 지름길(하나씩 나눠 더하는 기댓값, 꼬리 확률의 합)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '확률분포, 기댓값, 분산',
  lead: r`확률분포표를 만들면 할 일은 세 가지다. 확률을 모두 더하면 $1$, 값과 확률을 곱해 더하면 평균, 제곱의 평균에서 평균의 제곱을 빼면 분산이다. $aX+b$로 바뀌면 평균은 그대로 따라가고, 분산은 $a^2$배가 된다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`확률변수와 확률분포 [12확통03-01], 이산확률변수의 기댓값과 표준편차 [12확통03-02].`
    },
    {
      tag: '지금까지',
      text: r`확률분포표의 빈칸을 확률의 합과 평균 조건으로 채우고 $E(aX+b)$, $V(aX+b)$를 묻는 문항이 확률과 통계의 앞·중간 번호에 꾸준히 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 26번이 [12확통03-02] 이산확률변수의 기댓값과 표준편차 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`분포표를 그릴 때 **확률의 합이 $1$인지 먼저 확인**한다. 계산이 맞는지 가장 싸게 점검하는 방법이다. 분산은 $E(X^2)$ 줄을 표에 하나 더 만들어 구한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`확률분포표가 대칭이거나 규칙을 가지도록 주고, 평균과 분산의 관계를 이용하게 하는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'table', title: '분포표와 평균', lead: r`표를 만들고, 확률의 합이 $1$인지 본다. 평균은 값과 확률의 곱의 합이다.` },
    { id: 'spread', title: '분산과 변환', lead: r`퍼진 정도는 편차의 제곱의 평균. $aX+b$에서 $b$는 퍼짐에 영향을 주지 않는다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`분포표를 만들지 않고 평균을 구한다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'dist-sum1', group: 'table', key: '합이 1',
      title: '확률질량함수에 미지수가 있으면 확률의 합이 1인 것으로 구한다',
      aka: ['확률질량함수', '확률의 합', 'P(X = x) = k(x + 1)'],
      rule: r`이산확률변수 $X$의 확률질량함수 $P(X=x_i)=p_i$에서 $0\le p_i\le1$이고 $p_1+p_2+\cdots+p_n=1$이다.`,
      ruleTex: r`\sum_{i=1}^{n}p_i=1`,
      why: r`$X$는 반드시 어느 한 값을 가진다. 가능한 값 전체의 확률을 더하면 표본공간 전체의 확률 $1$이다.`,
      signals: [
        r`"$P(X=x)=k(x+1)$ ($x=0,1,2,3$)일 때"`,
        r`확률분포표에 $a$, $2a$처럼 미지수가 들어 있다`,
        r`$P(X\ge2)$처럼 몇 칸의 합을 묻는다`
      ],
      trap: r`$x$의 범위를 꼭 확인한다. $x=0$부터인지 $1$부터인지에 따라 합이 달라져 $k$가 바뀐다.`,
      practice: {
        q: r`이산확률변수 $X$의 확률질량함수가 $P(X=x)=k(x+1)$ ($x=0,1,2,3$)일 때, $P(X\ge2)$의 값은? (단, $k$는 상수이다.)`,
        a: r`$\frac{7}{10}$`,
        how: r`$k(1+2+3+4)=1$에서 $k=\frac1{10}$, $k(3+4)$.`,
        check: 'dist-sum1', value: '7/10'
      },
      standard: '[12확통03-01]'
    },
    {
      id: 'dist-mean', group: 'table', key: 'Σ x · p',
      title: '기댓값은 값과 확률을 곱해 모두 더한다',
      aka: ['기댓값', '평균 E(X)', '확률분포표 만들기'],
      rule: r`$E(X)=x_1p_1+x_2p_2+\cdots+x_np_n$이다. $X$가 가질 수 있는 값을 모두 적고, 값마다 확률을 구해 표를 만든 뒤 곱해 더한다.`,
      ruleTex: r`E(X)=\sum_{i=1}^{n}x_ip_i`,
      why: r`같은 시행을 많이 되풀이하면 $x_i$가 전체의 약 $p_i$ 비율로 나온다. 그 평균이 $\sum x_ip_i$다.`,
      signals: [
        r`"꺼낸 흰 공의 개수를 확률변수 $X$라 할 때"`,
        r`"$E(X)$의 값은?"`,
        r`상금, 점수처럼 결과마다 값이 붙는다`
      ],
      trap: r`표를 만든 뒤 확률의 합이 $1$인지 먼저 본다. $\frac1{10}+\frac6{10}+\frac3{10}=1$처럼 맞아야 평균 계산이 의미 있다.`,
      practice: {
        q: r`흰 공 $3$개와 검은 공 $2$개가 들어 있는 주머니에서 임의로 $2$개의 공을 동시에 꺼낼 때, 꺼낸 흰 공의 개수를 확률변수 $X$라 하자. $E(X)$의 값은?`,
        a: r`$\frac{6}{5}$`,
        how: r`$P(X=0,1,2)=\frac1{10},\frac6{10},\frac3{10}$, $0+\frac6{10}+\frac6{10}$.`,
        check: 'dist-mean', value: '6/5'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-blank', group: 'table', key: '두 식으로 두 빈칸',
      title: '분포표의 빈칸 두 개는 확률의 합과 평균 조건 두 식으로 채운다',
      aka: ['확률분포표 빈칸', '연립방정식', '평균이 주어진 표'],
      rule: r`빈칸이 $a$, $b$ 두 개이면 '확률의 합 $=1$'과 '$E(X)=$ 주어진 값' 두 식을 연립한다. 그 뒤 분산을 구한다.`,
      ruleTex: r`\begin{cases}a+b+\frac14=1\\ 0\cdot a+1\cdot b+2\cdot\frac14=1\end{cases}`,
      why: r`미지수 두 개에 조건 두 개다. 분산이 주어졌으면 $E(X^2)$ 식이 하나 더 생겨 빈칸 세 개까지 채울 수 있다.`,
      signals: [
        r`분포표에 빈칸 $a$, $b$`,
        r`"$E(X)=1$일 때, $V(X)$의 값은?"`,
        r`"$E(X)=\frac{5}{2}$이고 $V(X)=\frac{3}{4}$일 때"`
      ],
      trap: r`$V(X)=E(X^2)-\{E(X)\}^2$에서 $E(X^2)$를 구할 때 확률은 그대로, 값만 제곱한다. $p_i$까지 제곱하지 않는다.`,
      practice: {
        q: r`이산확률변수 $X$가 가지는 값이 $0,1,2$이고 $P(X=2)=\dfrac14$, $E(X)=1$일 때, $V(X)$의 값은?`,
        a: r`$\frac{1}{2}$`,
        how: r`$b=\frac12$, $a=\frac14$, $E(X^2)=\frac12+4\cdot\frac14=\frac32$, $\frac32-1$.`,
        check: 'dist-blank', value: '1/2'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-var', group: 'spread', key: 'E(X²) − E(X)²',
      title: '분산은 제곱의 평균에서 평균의 제곱을 뺀다',
      aka: ['분산', '표준편차 σ(X)', '편차의 제곱의 평균'],
      rule: r`$V(X)=E\big((X-m)^2\big)=E(X^2)-\{E(X)\}^2$이고 $\sigma(X)=\sqrt{V(X)}$이다. 값이 정수이고 평균이 분수이면 뒤의 꼴이 계산이 짧다.`,
      ruleTex: r`V(X)=E(X^2)-\{E(X)\}^2`,
      why: r`$(X-m)^2=X^2-2mX+m^2$의 평균을 내면 $E(X^2)-2m\cdot m+m^2=E(X^2)-m^2$이다.`,
      signals: [
        r`"$V(X)$의 값은?", "$\sigma(X)$의 값은?"`,
        r`평균이 분수라 편차가 지저분하다`,
        r`$E(X^2)$가 직접 주어진다`
      ],
      trap: r`표준편차를 물으면 마지막에 제곱근을 씌운다. $V(X)=\frac9{25}$이면 $\sigma(X)=\frac35$다.`,
      practice: {
        q: r`흰 공 $3$개와 검은 공 $2$개가 들어 있는 주머니에서 임의로 $2$개의 공을 동시에 꺼낼 때, 꺼낸 흰 공의 개수를 확률변수 $X$라 하자. $V(X)$의 값은?`,
        a: r`$\frac{9}{25}$`,
        how: r`$E(X^2)=\frac6{10}+4\cdot\frac3{10}=\frac95$, $\frac95-\left(\frac65\right)^2$.`,
        check: 'dist-var', value: '9/25'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-linear', group: 'spread', key: 'a는 제곱, b는 사라짐',
      title: 'aX + b의 평균은 aE(X) + b, 분산은 a²V(X)',
      aka: ['E(aX + b)', 'V(aX + b)', 'σ(aX + b) = |a|σ(X)'],
      rule: r`$E(aX+b)=aE(X)+b$, $V(aX+b)=a^2V(X)$, $\sigma(aX+b)=|a|\sigma(X)$이다.`,
      ruleTex: r`\begin{gathered}E(aX+b)=aE(X)+b\\ V(aX+b)=a^2V(X)\end{gathered}`,
      why: r`모든 값에 $b$를 더하면 전체가 옮겨질 뿐 퍼진 정도는 그대로다. 모든 값을 $a$배 하면 편차도 $a$배, 편차의 제곱은 $a^2$배다.`,
      signals: [
        r`"$Y=2X+3$일 때 $V(Y)$"`,
        r`상금 $=$ (점수)$\times$ 100 $+$ 500처럼 값을 바꾼다`,
        r`$E(X^2)$를 $V(X)$와 $E(X)$로 되돌린다`
      ],
      trap: r`$a$가 음수여도 분산은 $a^2$배라 커진다. $V(-2X+5)=4V(X)$이지 $-2V(X)$가 아니다.`,
      practice: {
        q: r`확률변수 $X$에 대하여 $E(X)=3$, $V(X)=4$이다. $Y=-2X+5$일 때, $E(Y)+V(Y)$의 값은?`,
        a: r`$15$`,
        how: r`$E(Y)=-1$, $V(Y)=16$.`,
        check: 'dist-linear', value: '15'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-symmetric', group: 'spread', key: '대칭축이 평균',
      title: '분포표가 대칭이면 평균은 대칭축, 분산은 편차로 바로 구한다',
      aka: ['대칭인 확률분포', 'P(X = k) = P(X = 6 − k)', '편차로 분산'],
      figure: 'symmetric',
      rule: r`$P(X=m-d)=P(X=m+d)$이면 $E(X)=m$이다. 이때 분산은 편차 $x-m$이 작은 정수라 $V(X)=\sum(x-m)^2p$로 바로 구한다.`,
      ruleTex: r`\begin{gathered}P(X=m-d)=P(X=m+d)\\ \Rightarrow\ E(X)=m\end{gathered}`,
      why: r`대칭축에서 같은 거리만큼 떨어진 두 값은 확률이 같아, 축보다 큰 쪽과 작은 쪽이 평균에서 서로 상쇄된다.`,
      signals: [
        r`확률분포표의 확률이 좌우로 같은 값`,
        r`"$P(X=k)=P(X=6-k)$"`,
        r`막대그래프가 가운데를 중심으로 대칭`
      ],
      trap: r`대칭이어도 분산은 확률에 따라 다르다. 가운데에 몰리면 작고, 양 끝에 몰리면 크다.`,
      practice: {
        q: r`확률변수 $X$가 가지는 값은 $1,2,3,4,5$이고 $P(X=1)=P(X=5)=\dfrac1{10}$, $P(X=2)=P(X=4)=\dfrac15$, $P(X=3)=\dfrac25$이다. $E(X)+V(X)$의 값은?`,
        a: r`$\frac{21}{5}$`,
        how: r`$E(X)=3$, $V(X)=4\cdot\frac2{10}+1\cdot\frac25=\frac65$.`,
        check: 'dist-symmetric', value: '21/5'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-beyond-indicator', group: 'beyond', key: '하나씩 나눠 더한다',
      beyond: { from: '대학 확률론 · 기댓값의 선형성' },
      title: '개수의 기댓값은 하나하나가 뽑힐 확률을 더한다',
      aka: ['기댓값의 선형성', '지시확률변수', '꺼낸 개수 × 비율'],
      rule: r`흰 공의 개수 $X$를 '흰 공 하나하나가 뽑히면 $1$, 아니면 $0$'의 합으로 보면, $E(X)$는 흰 공마다 뽑힐 확률을 더한 것이다. $N$개 중 $n$개를 꺼내면 공 하나가 뽑힐 확률은 $\frac nN$이다.`,
      ruleTex: r`E(X)=(\text{흰 공 수})\times\frac{n}{N}`,
      why: r`$E(X_1+X_2)=E(X_1)+E(X_2)$는 $X_1$, $X_2$가 독립이 아니어도 성립한다. 그래서 복잡한 분포표 없이 하나씩 더한다.`,
      signals: [
        r`"꺼낸 흰 공의 개수의 기댓값"`,
        r`"제자리에 있는 카드 수의 기댓값"`,
        r`분포표를 만들기에 경우가 많다`
      ],
      trap: r`분산은 이렇게 하나씩 더할 수 없다. 넣지 않고 꺼내면 각 공이 뽑히는 사건이 독립이 아니라 곱의 평균 항이 따로 생긴다.`,
      textbook: r`$P(X=k)=\frac{{}_4\mathrm C_k\,{}_5\mathrm C_{3-k}}{{}_9\mathrm C_3}$로 $k=0,1,2,3$의 분포표를 만들고 $\sum k\,P(X=k)=\frac{0+40+60+12}{84}$를 계산한다.`,
      practice: {
        q: r`흰 공 $4$개와 검은 공 $5$개가 들어 있는 주머니에서 임의로 $3$개의 공을 동시에 꺼낼 때, 꺼낸 흰 공의 개수의 기댓값은?`,
        a: r`$\frac{4}{3}$`,
        how: r`$4\times\frac39$.`,
        check: 'dist-beyond-indicator', value: '4/3'
      },
      standard: '[12확통03-02]'
    },
    {
      id: 'dist-beyond-tail', group: 'beyond', key: 'P(X ≥ k)를 더한다',
      beyond: { from: '대학 확률론 · 꼬리 확률의 합' },
      title: '자연수 값 확률변수의 평균은 P(X ≥ k)를 k = 1부터 더한 것',
      aka: ['꼬리 확률', '최댓값의 기댓값', 'E(X) = Σ P(X ≥ k)'],
      rule: r`$X$가 $0$ 이상의 정수 값을 가지면 $E(X)=P(X\ge1)+P(X\ge2)+P(X\ge3)+\cdots$이다. '$X\ge k$'의 확률이 '$X=k$'보다 구하기 쉬울 때 쓴다.`,
      ruleTex: r`E(X)=\sum_{k\ge1}P(X\ge k)`,
      why: r`$X=3$인 경우는 $P(X\ge1)$, $P(X\ge2)$, $P(X\ge3)$에 한 번씩, 모두 $3$번 들어간다. 값 $3$에 확률을 곱한 것과 같다.`,
      signals: [
        r`"두 눈의 수 중 큰 수(작은 수)를 $X$라 할 때"`,
        r`'적어도 $k$'의 확률이 여사건으로 쉽게 나온다`,
        r`처음 성공할 때까지의 횟수`
      ],
      trap: r`$k=0$부터 더하면 $P(X\ge0)=1$이 하나 더 들어간다. $k=1$부터 더한다.`,
      textbook: r`$P(X=k)=\frac{2k-1}{36}$ ($k=1,\ldots,6$)으로 분포표를 만들어 $\sum k\cdot\frac{2k-1}{36}=\frac{1+6+15+28+45+66}{36}$을 계산한다.`,
      practice: {
        q: r`한 개의 주사위를 두 번 던져 나온 두 눈의 수 중 최댓값을 확률변수 $X$라 할 때, $E(X)$의 값은?`,
        a: r`$\frac{161}{36}$`,
        how: r`$P(X\ge k)=1-\left(\frac{k-1}6\right)^2$, $6-\frac{0+1+4+9+16+25}{36}$.`,
        check: 'dist-beyond-tail', value: '161/36'
      },
      standard: '[12확통03-02]'
    }
  ],
  quick: [
    { title: r`확률에 미지수`, line: r`확률의 합이 $1$.` },
    { title: r`평균`, line: r`$\sum x_ip_i$, 표의 합이 $1$인지 먼저.` },
    { title: r`빈칸 두 개`, line: r`합 $=1$과 평균 조건을 연립.` },
    { title: r`분산`, line: r`$E(X^2)-\{E(X)\}^2$, 표준편차는 제곱근.` },
    { title: r`$aX+b$`, line: r`평균은 $aE(X)+b$, 분산은 $a^2V(X)$.` },
    { title: r`분포표가 대칭`, line: r`평균은 대칭축, 분산은 편차로.` }
  ]
};
