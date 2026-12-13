/* 수학 풀이 지침서 · 2부 미적분Ⅰ · 1단원 「극한값과 극한 조건」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-calc-limits.test.mjs 가 다시 계산한다.
   - 범위: [12미적Ⅰ-01-01], [12미적Ⅰ-01-02]. 고시대로 지나치게 복잡한 합성함수·여러 겹 절댓값은 쓰지 않는다. */
const r = String.raw;

export const chapter = {
  id: 'calc-limits',
  part: { no: 2, name: '미적분Ⅰ' },
  no: 1,
  title: '극한값과 극한 조건',
  description: '수능 미적분Ⅰ 극한: 0/0이 알려 주는 인수, 분모가 제곱일 때, 극한 조건으로 다항식 정하기, 차수 비교, 끼우기, 켤레식, √(x²+ax)−x → a/2를 그림과 이유, 연습 문제로 정리했습니다. 교과서 밖 지름길로 로피탈 정리와 (x − a)에 대한 전개도 실었습니다.',
  searchHint: '0/0, 켤레, 차수',
  lead: r`극한 문제의 절반은 극한값을 **구하는** 것이 아니라 극한값이 **있다는 사실에서 정보를 꺼내는** 것이다. 분모가 0으로 가는데 극한값이 있다면 분자에도 같은 인수가 숨어 있다. 이 한 줄이 다항함수를 정하는 문제의 출발점이다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`함수의 극한의 뜻 [12미적Ⅰ-01-01], 극한의 성질과 극한값 [12미적Ⅰ-01-02]. 고시는 이 영역에서 복잡한 합성함수나 절댓값이 여러 개 들어간 함수처럼 지나치게 복잡한 함수는 다루지 않는다고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`2025 수능 21번은 "모든 실수에서 극한값이 존재한다"는 조건을 주었다. 분모가 0이 되는 곳에서 분자도 0이어야 한다는 말로 바꾸면, 근 하나가 다음 근을 부르는 규칙이 나온다.`,
      links: [{ href: '../../수능문제/미적분1/극한과_근의_사슬_탐구실.html', label: '2025 수능 21번 탐구실' }]
    },
    {
      tag: '2028 예시',
      text: r`예시문항 18번이 [12미적Ⅰ-01-02] 문항이다. 평가원은 "주어진 함수의 극한이 의미하는 함수의 국소적 성질을 정확하게 파악"하는 것을 평가 요소로 들었다. 극한값을 계산하는 힘보다 극한 조건을 해석하는 힘을 본다는 뜻이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`극한값이 주어지면 먼저 **분모가 0으로 가는지** 본다. 그렇다면 분자도 0으로 간다고 적고, 인수를 꺼낸다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`미적분Ⅰ이 모두가 치르는 과목이 되면서 극한 조건으로 다항함수를 정하고 그 함수의 값이나 넓이를 묻는 문항은 계속 나올 가능성이 크다.`
    }
  ],
  groups: [
    { id: 'meaning', title: '극한값이 있다는 것', lead: r`왼쪽과 오른쪽에서 같은 값으로 다가가야 극한값이 있다. 그 점의 함숫값은 상관없다.` },
    { id: 'zero', title: '0/0이 알려 주는 인수', lead: r`분모가 0으로 가는데 극한값이 있으면, 분자는 분모와 같은 인수를 가진다. 다항식이면 근이 겹친다는 뜻이다.` },
    { id: 'infinity', title: '무한대에서 겨루기', lead: r`$x$가 한없이 커지면 가장 높은 차수의 항이 이긴다. 나머지는 모두 0으로 사라진다.` },
    { id: 'roots', title: '근호가 있는 극한', lead: r`근호끼리 빼서 막히면 켤레식, $x\to-\infty$이면 부호부터 본다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`분자·분모를 각각 미분하거나 $x=a$ 근처에서 $(x-a)$로 다시 전개하면 $\frac00$ 꼴이 한 줄로 끝난다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'one-sided', group: 'meaning', key: '좌 = 우',
      title: '극한값이 존재할 조건',
      aka: ['좌극한', '우극한', '극한의 존재', '수렴'],
      figure: 'oneSided',
      rule: r`$x\to a$일 때 $f(x)$의 극한값이 $L$이라는 것은 왼쪽에서 다가갈 때와 오른쪽에서 다가갈 때 모두 $L$로 간다는 뜻이다. $x=a$에서의 함숫값 $f(a)$는 극한값과 관계가 없다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to a}f(x)=L\\ \iff\ \lim_{x\to a-}f(x)=\lim_{x\to a+}f(x)=L\end{gathered}`,
      why: r`극한은 $x$가 $a$에 한없이 가까워지되 $a$와 같지는 않을 때의 값을 본다. 그래서 그림의 꽉 찬 점(함숫값)이 어디 있든 극한값은 양쪽 곡선이 다가가는 높이로만 정해진다.`,
      signals: [
        r`구간마다 식이 다른 함수에서 경계점의 극한을 묻는다`,
        r`그래프가 주어지고 $\lim_{x\to a-}$, $\lim_{x\to a+}$, $f(a)$를 함께 읽게 한다`,
        r`"극한값이 존재하도록" 하는 상수를 구하라고 한다`
      ],
      trap: r`그래프에서 빈 점과 꽉 찬 점을 헷갈리지 말자. 빈 점은 다가가는 높이(극한), 꽉 찬 점은 그 자리의 값(함숫값)이다.`,
      practice: {
        q: r`$f(x)=x+1\ (x<1)$, $f(x)=ax-3\ (x\ge 1)$이다. $\lim_{x\to1}f(x)$가 존재하도록 하는 상수 $a$는?`,
        a: r`$a=5$`,
        how: r`좌극한은 $1+1=2$, 우극한은 $a-3$. 둘이 같아야 하므로 $a-3=2$.`,
        check: 'one-sided', value: '5'
      },
      standard: '[12미적Ⅰ-01-01]'
    },
    {
      id: 'zero-over-zero', group: 'zero', key: '0/0',
      title: '분모가 0으로 가는데 극한값이 있을 때',
      aka: ['미정계수', '분자도 0', '0/0 꼴', '극한 조건'],
      figure: 'hole',
      rule: r`$\lim_{x\to a}\frac{f(x)}{g(x)}$가 유한한 값이고 분모 $g(x)\to0$이면 분자도 $f(x)\to0$이다. $f$가 다항식이면 $f(a)=0$, 곧 $f(x)$는 $(x-a)$를 인수로 가진다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to a}\frac{f(x)}{g(x)}=L,\ \ g(x)\to0\\ \Longrightarrow\ f(x)\to0\end{gathered}`,
      why: r`$f(x)=\frac{f(x)}{g(x)}\cdot g(x)$로 쓰면 극한은 $L\cdot0=0$이다. 분자가 0이 아닌 값으로 가면 분수는 한없이 커지므로 극한값이 있을 수 없다.`,
      signals: [
        r`극한값이 주어지고 분자에 모르는 계수 $a,b$가 있다`,
        r`"극한값이 존재한다"는 조건만 있고 값은 없다`,
        r`분모의 근을 대입하면 분자에 대한 식이 하나 생긴다`
      ],
      trap: r`거꾸로는 성립하지 않는다. 분자와 분모가 모두 0으로 가도 극한값이 없을 수 있다. $\frac{x}{x^2}$은 $x\to0$에서 발산한다. 또 극한값이 **0이 아닌** 값이고 분자가 0으로 가면, 이번에는 분모가 0으로 가야 한다.`,
      practice: {
        q: r`$\lim_{x\to2}\frac{x^2+ax+b}{x-2}=5$일 때 상수 $a,\ b$는?`,
        a: r`$a=1$, $b=-6$`,
        how: r`분자는 $(x-2)(x+c)$ 꼴이고 극한값은 $2+c=5$, 곧 $c=3$. 분자는 $(x-2)(x+3)=x^2+x-6$.`,
        check: 'zero-over-zero', value: '1,-6'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'double-zero', group: 'zero', key: '(x−a)²',
      title: '분모가 제곱으로 0이 될 때',
      aka: ['중근', '이중 인수', '0/0 두 번'],
      figure: 'touch',
      rule: r`분모가 $(x-a)^2$이고 극한값이 있으면 분자 다항식도 $(x-a)^2$을 인수로 가진다. 남은 몫에 $x=a$를 넣은 값이 극한값이다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to a}\frac{f(x)}{(x-a)^2}=L\\ \Longrightarrow\ f(x)=(x-a)^2q(x)\\ q(a)=L\end{gathered}`,
      why: r`앞 성질로 $f(x)=(x-a)f_1(x)$. 이제 $\frac{f_1(x)}{x-a}$도 같은 극한값 $L$을 가지므로, 같은 이유로 $f_1(a)=0$이다. 분모의 인수가 몇 번 겹치든 분자도 그만큼 겹친다.`,
      signals: [
        r`분모가 $(x-a)^2$, $x^2$, $(x-1)^2$처럼 제곱이다`,
        r`그래프가 $x=a$에서 $x$축에 **접한다**는 조건과 함께 나온다`,
        r`분자 계수 두 개와 극한값을 한꺼번에 묻는다`
      ],
      trap: r`분자에서 $(x-a)$를 한 번만 꺼내고 멈추면 안 된다. 분모가 두 번이면 분자도 두 번 0이 되어야 한다.`,
      practice: {
        q: r`$\lim_{x\to1}\frac{x^3+ax+b}{(x-1)^2}=L$일 때 상수 $a,\ b$와 $L$은?`,
        a: r`$a=-3$, $b=2$, $L=3$`,
        how: r`분자는 $(x-1)^2(x+c)=x^3+(c-2)x^2+(1-2c)x+c$. 이차항이 없으니 $c=2$, 그러면 $a=-3$, $b=2$이고 $L=1+2=3$.`,
        check: 'double-zero', value: '-3,2,3'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'find-polynomial', group: 'zero', key: 'f(x) 정하기',
      title: '극한 조건 두 개로 다항함수를 정할 때',
      aka: ['다항함수 결정', '극한 두 조건', '최고차항'],
      rule: r`$x\to\infty$의 극한 조건은 다항식의 **차수와 위쪽 계수**를, $x\to a$의 극한 조건은 **$x=a$ 근처의 인수**를 알려 준다. 두 쪽에서 얻은 것을 한 식에 모으면 다항식이 정해진다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to\infty}\frac{f(x)}{x^2}=c,\ \ \lim_{x\to0}\frac{f(x)}{x}=k\\ \Longrightarrow\ f(x)=cx^2+kx\end{gathered}`,
      why: r`첫 조건에서 $f(x)=cx^2+px+q$(차수가 2를 넘으면 발산, 모자라면 0). 둘째 조건에서 분모가 0으로 가니 $f(0)=q=0$이고, $\frac{f(x)}{x}=cx+p\to p=k$.`,
      signals: [
        r`"다항함수 $f(x)$가 다음 두 조건을 만족시킨다" 뒤에 극한이 두 개 나온다`,
        r`하나는 $x\to\infty$, 하나는 $x\to a$이다`,
        r`$\lim_{x\to\infty}\frac{f(x)-x^3}{x^2}$처럼 알려진 항을 뺀 극한이 주어진다`
      ],
      trap: r`$\lim_{x\to\infty}\frac{f(x)}{x^2}=c$에서 $c=0$이면 "$f$는 이차식"이 아니라 "차수가 2보다 낮다"는 뜻이다. 그리고 이 방법은 $f$가 다항함수라는 조건이 있어야 쓴다.`,
      practice: {
        q: r`다항함수 $f(x)$가 $\lim_{x\to\infty}\frac{f(x)-2x^3}{x^2}=3$, $\lim_{x\to1}\frac{f(x)}{x-1}=4$를 만족시킬 때 $f(2)$는?`,
        a: r`$f(2)=15$`,
        how: r`$f(x)=2x^3+3x^2+px+q$. $f(1)=0$에서 $p+q=-5$. $f(x)=(x-1)(2x^2+5x+5+p)$이고 몫의 $x=1$ 값 $12+p=4$에서 $p=-8$, $q=3$. $f(2)=16+12-16+3=15$.`,
        check: 'find-polynomial', value: '15'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'degree-race', group: 'infinity', key: '차수 비교',
      title: '무한대에서 분수식의 극한',
      aka: ['최고차항', '∞/∞', '차수 겨루기', '수평 점근선'],
      figure: 'asymptote',
      rule: r`$x\to\infty$에서 다항식의 비는 분자와 분모의 최고차항만 남긴다. 분자 차수가 낮으면 $0$, 같으면 최고차항 계수의 비, 높으면 발산이다.`,
      ruleTex: r`\begin{gathered}\lim_{x\to\infty}\frac{a_mx^m+\cdots}{b_nx^n+\cdots}\\ =\begin{cases}0 & (m<n)\\[2pt] \dfrac{a_m}{b_n} & (m=n)\\[2pt] \text{발산} & (m>n)\end{cases}\end{gathered}`,
      why: r`분자와 분모를 $x^n$으로 나누면 남는 항은 $\frac{1}{x},\frac{1}{x^2},\dots$의 배수라 모두 0으로 간다. 살아남는 것은 최고차항끼리의 비뿐이다.`,
      signals: [
        r`$x\to\infty$ 또는 $x\to-\infty$에서 다항식의 비`,
        r`극한값이 유한하다는 조건으로 분자의 높은 차수 계수를 0으로 만든다`,
        r`그래프가 어느 높이로 붙는지(수평선)를 묻는다`
      ],
      trap: r`극한값이 **0이 아닌 유한한 값**이면 차수가 같아야 한다. 극한값이 0이면 분자 차수가 더 낮기만 하면 된다.`,
      practice: {
        q: r`$\lim_{x\to\infty}\frac{ax^2+bx+1}{2x-3}=4$일 때 상수 $a,\ b$는?`,
        a: r`$a=0$, $b=8$`,
        how: r`$a\ne0$이면 분자 차수가 높아 발산하므로 $a=0$. 그러면 차수가 같아 극한값은 $\frac b2=4$.`,
        check: 'degree-race', value: '0,8'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'squeeze', group: 'infinity', key: '끼우기',
      title: '두 식 사이에 끼인 함수의 극한',
      aka: ['대소 관계', '샌드위치', '부등식과 극한'],
      figure: 'squeeze',
      rule: r`$g(x)\le f(x)\le h(x)$이고 $g(x)$와 $h(x)$가 같은 값 $L$로 가면 $f(x)$도 $L$로 간다. 식을 모르는 함수의 극한을 부등식만으로 구할 때 쓴다.`,
      ruleTex: r`\begin{gathered}g(x)\le f(x)\le h(x)\\ \lim g(x)=\lim h(x)=L\\ \Longrightarrow\ \lim f(x)=L\end{gathered}`,
      why: r`$f(x)$와 $L$의 거리는 $g(x)$와 $L$의 거리, $h(x)$와 $L$의 거리 중 큰 쪽보다 작다. 둘 다 0으로 줄어드니 $f$도 $L$에 붙는다.`,
      signals: [
        r`함수 $f$의 식은 없고 "$\cdots\le f(x)\le\cdots$"만 주어진다`,
        r`부등식 양쪽을 같은 식으로 나누면 극한이 같아진다`,
        r`$x\to\infty$에서 $\frac{f(x)}{x^n}$의 극한을 묻는다`
      ],
      trap: r`양 끝 극한이 다르면 아무 결론도 없다. 부등식을 나눌 때 음수로 나누면 부등호 방향이 바뀐다.`,
      practice: {
        q: r`모든 양수 $x$에 대하여 $3x^2-2x\le f(x)\le 3x^2+4$일 때 $\lim_{x\to\infty}\frac{f(x)}{x^2+1}$은?`,
        a: r`$3$`,
        how: r`양 끝을 $x^2+1(>0)$로 나누면 $\frac{3x^2-2x}{x^2+1}\to3$, $\frac{3x^2+4}{x^2+1}\to3$.`,
        check: 'squeeze', value: '3'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'conjugate', group: 'roots', key: '켤레식',
      title: '근호끼리 빼서 0/0이 될 때',
      aka: ['유리화', '분자의 유리화', '√ 곱하기'],
      rule: r`$\sqrt A-\sqrt B$ 꼴이 0으로 가서 막히면 켤레식 $\sqrt A+\sqrt B$를 곱하고 나누자. 근호의 차가 근호 없는 차 $A-B$로 바뀐다.`,
      ruleTex: r`\sqrt{A}-\sqrt{B}=\frac{A-B}{\sqrt{A}+\sqrt{B}}`,
      why: r`$(\sqrt A-\sqrt B)(\sqrt A+\sqrt B)=A-B$. 다항식 $A-B$에서는 분모의 인수 $(x-a)$를 꺼낼 수 있고, $\sqrt A+\sqrt B$는 0이 아닌 값으로 간다.`,
      signals: [
        r`분자나 분모에 $\sqrt{x+p}-q$ 꼴이 있다`,
        r`대입하면 $\frac00$인데 인수분해가 안 된다`,
        r`근호가 분모에 있으면 분모를 유리화한다`
      ],
      trap: r`켤레식은 분자와 분모에 **똑같이** 곱해야 한다. 곱한 뒤에는 약분할 인수를 먼저 지우고 대입한다.`,
      practice: {
        q: r`$\lim_{x\to3}\frac{\sqrt{x+1}-2}{x-3}$의 값은?`,
        a: r`$\frac{1}{4}$`,
        how: r`분자에 켤레식을 곱하면 $\frac{(x+1)-4}{(x-3)(\sqrt{x+1}+2)}=\frac{1}{\sqrt{x+1}+2}\to\frac{1}{4}$.`,
        check: 'conjugate', value: '1/4'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'half-a', group: 'roots', key: 'a/2',
      title: '√(x²+ax) − x 꼴의 극한',
      aka: ['∞−∞', '반으로 줄어드는 계수', '사선 점근'],
      figure: 'slant',
      rule: r`$x\to\infty$에서 $\sqrt{x^2+ax+b}-x$는 $\frac a2$로 간다. 그래프로 보면 $y=\sqrt{x^2+ax+b}$는 직선 $y=x+\frac a2$에 붙는다.`,
      ruleTex: r`\lim_{x\to\infty}\left(\sqrt{x^2+ax+b}-x\right)=\frac{a}{2}`,
      why: r`켤레식을 곱하면 $\frac{ax+b}{\sqrt{x^2+ax+b}+x}$. 분자와 분모를 $x$로 나누면 $\frac{a+\frac bx}{\sqrt{1+\frac ax+\frac b{x^2}}+1}\to\frac{a}{2}$.`,
      signals: [
        r`$\infty-\infty$ 꼴에 근호가 있다`,
        r`$\sqrt{x^2+px}-\sqrt{x^2+qx}$처럼 근호 두 개의 차`,
        r`근호 안의 이차식이 $x^2$으로 시작한다`
      ],
      trap: r`근호 안의 최고차항이 $x^2$이 아니라 $4x^2$이면 $\sqrt{4x^2+ax}-2x\to\frac{a}{4}$다. 일반적으로 $\sqrt{k^2x^2+ax}-kx\to\frac{a}{2k}$.`,
      practice: {
        q: r`$\lim_{x\to\infty}\left(\sqrt{x^2+6x}-\sqrt{x^2-2x}\right)$의 값은?`,
        a: r`$4$`,
        how: r`$\left(\sqrt{x^2+6x}-x\right)-\left(\sqrt{x^2-2x}-x\right)$로 나누면 각각 $\frac62=3$, $\frac{-2}{2}=-1$로 가므로 $3-(-1)=4$.`,
        check: 'half-a', value: '4'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'minus-infinity', group: 'roots', key: '√x² = |x|',
      title: 'x → −∞에서 근호 밖으로 x를 꺼낼 때',
      aka: ['음의 무한대', '절댓값', '부호 함정'],
      rule: r`$\sqrt{x^2}=|x|$이므로 $x<0$이면 $\sqrt{x^2}=-x$다. $x\to-\infty$에서 근호 밖으로 $x$를 꺼낼 때 부호가 뒤집힌다.`,
      ruleTex: r`\sqrt{x^2}=|x|=-x\quad(x<0)`,
      why: r`근호는 항상 0 이상인데 $x$는 음수다. 그래서 $\sqrt{x^2+ax}=|x|\sqrt{1+\frac ax}=-x\sqrt{1+\frac ax}$로 써야 맞다.`,
      signals: [
        r`$x\to-\infty$와 근호가 함께 나온다`,
        r`$\sqrt{x^2+ax}+x$처럼 **더한** 꼴이 $\infty-\infty$가 된다`,
        r`$\frac{\sqrt{x^2+1}}{x}$의 극한을 묻는다`
      ],
      trap: r`$t=-x$로 바꾸면 $t\to\infty$ 문제로 옮길 수 있다. 바꾼 뒤에는 식의 모든 $x$에 $-t$를 넣는다.`,
      practice: {
        q: r`$\lim_{x\to-\infty}\left(\sqrt{4x^2+x}+2x\right)$의 값은?`,
        a: r`$-\frac{1}{4}$`,
        how: r`$x=-t$로 두면 $\sqrt{4t^2-t}-2t\to\frac{-1}{2\cdot2}=-\frac14$.`,
        check: 'minus-infinity', value: '-1/4'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'lim-beyond-lhopital', group: 'beyond', key: '분자·분모 미분',
      beyond: { from: '대학 미적분 · 로피탈 정리' },
      title: '0/0 꼴이면 분자와 분모를 각각 미분해 극한을 구한다',
      aka: ['로피탈 정리', '미분계수의 비', '0/0 꼴 한 줄 풀이'],
      rule: r`$f(a)=g(a)=0$이고 $g'(a)\ne0$이면 $\lim_{x\to a}\frac{f(x)}{g(x)}=\frac{f'(a)}{g'(a)}$이다. 미분한 뒤에도 $\frac00$이면 한 번 더 미분한다.`,
      ruleTex: r`\lim_{x\to a}\frac{f(x)}{g(x)}=\frac{f'(a)}{g'(a)}`,
      why: r`$f(a)=0$이니 $\frac{f(x)}{x-a}=\frac{f(x)-f(a)}{x-a}\to f'(a)$다. 분자와 분모를 모두 $x-a$로 나누면 미분계수의 비가 남는다.`,
      signals: [
        r`$x\to a$에서 분자와 분모가 모두 $0$`,
        r`인수분해가 번거로운 고차식`,
        r`객관식에서 값만 빨리 확인하고 싶다`
      ],
      trap: r`$\frac00$ 꼴일 때만 쓴다. 분자가 $0$이 아니면 극한값이 없다. 분자와 분모를 **각각** 미분하지, 분수 전체를 미분하지 않는다.`,
      textbook: r`분자와 분모를 인수분해해 $x-2$를 약분한다. $\frac{x^3-8}{x^2-4}=\frac{x^2+2x+4}{x+2}$이므로 $x=2$를 넣어 $\frac{12}{4}=3$.`,
      practice: {
        q: r`$\displaystyle\lim_{x\to2}\frac{x^3-8}{x^2-4}$의 값은?`,
        a: r`$3$`,
        how: r`$\frac{3x^2}{2x}$에 $x=2$를 넣어 $\frac{12}{4}$.`,
        check: 'lim-beyond-lhopital', value: '3'
      },
      standard: '[12미적Ⅰ-01-02]'
    },
    {
      id: 'lim-beyond-taylor', group: 'beyond', key: '(x−a)로 전개',
      beyond: { from: '대학 미적분 · 테일러 전개' },
      title: 'x → a의 극한 조건은 f(x)를 (x − a)의 거듭제곱으로 다시 써서 읽는다',
      aka: ['테일러 전개', '(x − a)에 대한 전개', '극한 조건 한 번에 읽기'],
      rule: r`다항식 $f(x)$는 $t=x-a$로 놓아 $t$의 다항식으로 다시 쓸 수 있다. $\lim_{x\to a}\frac{f(x)}{(x-a)^2}=c$이면 상수항과 $t$의 계수가 $0$이고 $t^2$의 계수가 $c$다.`,
      ruleTex: r`\begin{gathered}f(x)=c_0+c_1(x-a)\\ +c_2(x-a)^2+\cdots\end{gathered}`,
      why: r`$\frac{f(x)}{t^2}=\frac{c_0}{t^2}+\frac{c_1}{t}+c_2+c_3t+\cdots$에서 $t\to0$일 때 극한값이 있으려면 $c_0=c_1=0$이고, 남는 값이 $c_2$다. 계수는 $c_0=f(a)$, $c_1=f'(a)$, $c_2=\frac{f''(a)}{2}$다.`,
      signals: [
        r`$\lim_{x\to a}\frac{f(x)}{(x-a)^2}$, $\lim_{x\to a}\frac{f(x)}{(x-a)^3}$`,
        r`최고차항의 계수와 극한 조건이 함께 주어진다`,
        r`다른 점에서의 값 $f(3)$을 묻는다`
      ],
      trap: r`최고차항의 계수는 $x$로 써도 $t$로 써도 같지만, 중간 계수는 달라진다. $t$로 쓴 식과 $x$로 쓴 식의 계수를 섞지 않는다.`,
      textbook: r`$f(1)=0$이고 $\frac{f(x)}{x-1}$도 $x=1$에서 $0$이어야 하니 $f(x)=(x-1)^2(x+k)$로 놓는다. 극한값 $1+k=2$에서 $k=1$, $f(3)=4\times4=16$.`,
      practice: {
        q: r`최고차항의 계수가 $1$인 삼차함수 $f(x)$가 $\displaystyle\lim_{x\to1}\frac{f(x)}{(x-1)^2}=2$를 만족시킬 때, $f(3)$의 값은?`,
        a: r`$16$`,
        how: r`$t=x-1$이면 $f=t^3+2t^2$. $t=2$를 넣어 $8+8$.`,
        check: 'lim-beyond-taylor', value: '16'
      },
      standard: '[12미적Ⅰ-01-02]'
    }
  ],
  quick: [
    { title: r`대입했더니 $\frac00$이다`, line: r`분자·분모의 공통인수 $(x-a)$를 약분한 뒤 다시 대입한다.` },
    { title: r`분모만 0으로 간다`, line: r`분자가 0이 아니면 발산이다. 분모가 어느 부호에서 0으로 가는지가 $+\infty$, $-\infty$를 정하고, 좌우가 다를 수 있다.` },
    { title: r`극한값 $L$이 주어졌다`, line: r`식에서 $L$을 빼서 0으로 가는 새 식을 만들면 조건이 보인다.` },
    { title: r`분수 두 개의 $\infty-\infty$`, line: r`따로 빼지 말고 통분한다. 공통으로 커지는 부분이 지워진다.` },
    { title: r`$\frac{f(x)-f(a)}{x-a}$ 모양이다`, line: r`극한은 미분계수 $f'(a)$다. 3단원 '미분계수와 접선'.` },
    { title: r`$x\to\infty$가 불편하다`, line: r`$t=\frac1x$로 두면 $t\to0+$ 문제로 바뀐다.` },
    { title: r`극한값이 있다고만 했다`, line: r`값이 무엇이든 "분모 $\to0$이면 분자 $\to0$"은 쓸 수 있다.` },
    { title: r`그래프에서 극한을 읽는다`, line: r`빈 점은 극한, 꽉 찬 점은 함숫값. 좌우를 따로 읽고 같은지 본다.` }
  ]
};
