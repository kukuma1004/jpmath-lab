/* 수학 풀이 지침서 · 1부 대수 · 2단원 「로그와 상용로그」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-log.test.mjs 가 다시 계산한다.
   - 범위: [12대수01-04], [12대수01-05]. 로그의 성질은 지수의 성질과 이어서 본다. */
const r = String.raw;

export const chapter = {
  id: 'alg-log',
  part: { no: 1, name: '대수' },
  no: 2,
  title: '로그와 상용로그',
  description: '수능 대수 로그와 상용로그: 로그가 정의될 조건, 로그의 성질, 밑 변환과 사슬, 밑과 진수의 거듭제곱, 밑과 진수 맞바꾸기, 로그가 정수가 될 조건, 크기 비교, 자릿수, 실생활 공식과 교과서 밖 지름길을 이유와 연습 문제로 정리했습니다.',
  searchHint: '로그, 밑 변환, 상용로그',
  lead: r`로그는 **지수를 꺼내 보는 말**이다. $\log_a b=c$는 $a^c=b$와 같은 문장이다. 그래서 로그의 성질은 모두 지수법칙을 거꾸로 읽은 것이고, 막히면 지수로 돌아가면 된다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`로그의 뜻과 성질 [12대수01-04], 상용로그와 실생활 [12대수01-05]. 고시는 로그의 성질을 지수의 성질과 관련지어 이해하게 하라고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`로그 계산은 공통 과목 앞 번호대에 자주 나왔고, 상용로그는 소리의 세기나 지진의 규모처럼 실생활 공식을 주고 두 상황의 비를 묻는 꼴로 나왔다. 공식이 낯설어도 '로그의 차 = 진수의 비의 로그'만 쓰면 풀리게 만든다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 22번이 [12대수01-04] 로그 문항이다. 단답형 마지막 묶음에 놓였다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`밑과 진수를 소수의 거듭제곱으로 바꾼다. 밑이 다르면 하나로 바꾸고, 정의 조건(밑 $>0$, 밑 $\ne1$, 진수 $>0$)을 맨 먼저 적는다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`로그가 정수·자연수가 되는 조건으로 경우를 세는 문항, 실생활 공식으로 비를 묻는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'meaning', title: '로그의 뜻과 성질', lead: r`$\log_a b$는 '$a$를 몇 제곱하면 $b$인가'다. 성질은 모두 지수법칙에서 나온다.` },
    { id: 'base', title: '밑 바꾸기', lead: r`밑이 다르면 하나로 모은다. 밑 변환, 사슬, 거듭제곱 밑, 맞바꾸기가 도구다.` },
    { id: 'common', title: '정수 조건과 상용로그', lead: r`로그가 정수가 될 조건, 크기 비교, 자릿수, 실생활 공식.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`자연로그에서 나온 어림 규칙과 옛 교육과정의 '지표와 가수'. 수능은 답만 보니 써도 되지만, 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'log-condition', group: 'meaning', key: '밑과 진수 조건',
      title: '로그가 정의될 조건',
      aka: ['밑의 조건', '진수 조건', '로그의 정의'],
      rule: r`$\log_a b$가 뜻을 가지려면 밑은 $a>0$, $a\ne1$이고 진수는 $b>0$이어야 한다. 밑이나 진수에 문자가 있으면 이 조건부터 적는다.`,
      ruleTex: r`\begin{gathered}\log_a b=c\iff a^c=b\\ (a>0,\ a\ne1,\ b>0)\end{gathered}`,
      why: r`밑이 양수가 아니면 $a^c$가 모든 실수 $c$에서 정의되지 않는다. 밑이 $1$이면 $1^c=1$뿐이라 $c$를 하나로 정할 수 없다. 양수의 거듭제곱은 늘 양수라 진수도 양수다.`,
      signals: [
        r`밑이나 진수에 $x$가 있다`,
        r`"로그가 정의되도록 하는 $x$의 값의 범위"`,
        r`로그방정식을 풀고 난 뒤의 확인`
      ],
      trap: r`밑의 조건 $a\ne1$을 빠뜨리기 쉽다. 밑이 $x-1$이면 $x\ne2$를 따로 뺀다.`,
      practice: {
        q: r`$\log_{x-1}(-x^2+6x-5)$가 정의되도록 하는 정수 $x$의 개수는?`,
        a: r`$2$`,
        how: r`밑: $x>1$, $x\ne2$. 진수: $x^2-6x+5<0$에서 $1<x<5$. 정수는 $3,4$.`,
        check: 'log-condition', value: '2'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-rules', group: 'meaning', key: '곱은 합',
      title: '곱은 합, 몫은 차, 거듭제곱은 곱',
      aka: ['로그의 성질', '로그의 합과 차', '지수법칙 거꾸로'],
      rule: r`$a>0,\ a\ne1$이고 $M,N>0$이면 곱의 로그는 로그의 합, 몫의 로그는 로그의 차, 거듭제곱의 로그는 지수를 앞으로 꺼낸 것이다. $\log_a1=0$, $\log_a a=1$.`,
      ruleTex: r`\begin{gathered}\log_a MN=\log_a M+\log_a N\\ \log_a\frac MN=\log_a M-\log_a N\\ \log_a M^k=k\log_a M\end{gathered}`,
      why: r`$M=a^m$, $N=a^n$이면 $MN=a^{m+n}$이다. 지수끼리 더하는 지수법칙을 로그로 읽으면 로그끼리 더하는 성질이 된다.`,
      signals: [
        r`로그의 합과 차가 여러 개 섞여 있다`,
        r`진수끼리 곱하거나 나누면 $2^k$, $10^k$ 같은 깔끔한 수가 된다`,
        r`진수에 근호가 있다`
      ],
      trap: r`$\log_a(M+N)$은 쪼개지지 않는다. $\log_a M\cdot\log_a N$도 $\log_a MN$이 아니다.`,
      practice: {
        q: r`$\log_2 24-\log_2 3+\log_2\sqrt2$의 값은?`,
        a: r`$\frac{7}{2}$`,
        how: r`$\log_2\frac{24}{3}=\log_2 8=3$, $\log_2 2^{\frac12}=\frac12$.`,
        check: 'log-rules', value: '7/2'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-change-base', group: 'base', key: '로그의 사슬',
      title: '밑 변환과 로그의 사슬',
      aka: ['밑 변환 공식', '로그의 사슬', '역수 관계'],
      rule: r`밑은 아무 양수($\ne1$) $c$로 바꿀 수 있다. 그래서 $\log_a b\cdot\log_b c=\log_a c$처럼 사슬이 이어지면 가운데가 지워지고, $\log_a b=\frac1{\log_b a}$이다.`,
      ruleTex: r`\begin{gathered}\log_a b=\frac{\log_c b}{\log_c a}\\ \log_a b\cdot\log_b c=\log_a c\\ \log_a b=\frac1{\log_b a}\end{gathered}`,
      why: r`$\log_a b=x$이면 $a^x=b$다. 양변에 $\log_c$를 씌우면 $x\log_c a=\log_c b$. 사슬은 분수 $\frac{\log b}{\log a}\cdot\frac{\log c}{\log b}$에서 $\log b$가 약분된 것이다.`,
      signals: [
        r`밑이 모두 다른 로그가 곱해져 있다`,
        r`앞 로그의 진수가 다음 로그의 밑이다`,
        r`$\log_2 3=a$처럼 한 값을 주고 다른 밑의 로그를 묻는다`
      ],
      trap: r`사슬은 **곱**일 때만 약분된다. $\log_a b+\log_b c$는 지워지지 않는다.`,
      practice: {
        q: r`$\log_2 3\times\log_3 5\times\log_5 8$의 값은?`,
        a: r`$3$`,
        how: r`사슬이 이어져 $\log_2 8$.`,
        check: 'log-change-base', value: '3'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-power-base', group: 'base', key: '밑의 지수는 분모로',
      title: '밑과 진수의 지수는 분수로 꺼낸다',
      aka: ['밑의 지수', '거듭제곱 밑', '√2를 밑으로'],
      rule: r`밑과 진수가 같은 수의 거듭제곱이면 진수의 지수는 분자로, 밑의 지수는 분모로 꺼낸다. 밑이 $\sqrt2=2^{\frac12}$이면 로그값은 두 배가 된다.`,
      ruleTex: r`\log_{a^m}b^n=\frac nm\log_a b`,
      why: r`밑 변환으로 $\frac{\log b^n}{\log a^m}=\frac{n\log b}{m\log a}$이다. 밑의 지수는 분모에 들어가니 나누는 수가 된다.`,
      signals: [
        r`$\log_4$, $\log_8$, $\log_{\sqrt2}$, $\log_{\frac12}$가 섞여 있다`,
        r`밑과 진수가 같은 소수의 거듭제곱이다`,
        r`$\log_{27}9$처럼 바로 정수가 안 되는 값`
      ],
      trap: r`밑의 지수를 분자로 올리는 실수가 많다. $\log_{\frac12}8=\frac{3}{-1}\log_2 2=-3$처럼 밑이 역수이면 부호가 바뀐다.`,
      practice: {
        q: r`$\log_{\sqrt2}8+\log_{27}9$의 값은?`,
        a: r`$\frac{20}{3}$`,
        how: r`$\log_{2^{\frac12}}2^3=6$, $\log_{3^3}3^2=\frac23$.`,
        check: 'log-power-base', value: '20/3'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-swap', group: 'base', key: '밑 ↔ 진수',
      title: '지수에 로그가 있으면 밑과 진수를 맞바꾼다',
      aka: ['a^(logₐb) = b', '밑과 진수 바꾸기', '지수 속 로그'],
      rule: r`$a^{\log_a b}=b$다. 더 나아가 지수 자리의 로그에서 진수와 바깥 밑을 맞바꿀 수 있다. $a^{\log_b c}=c^{\log_b a}$.`,
      ruleTex: r`a^{\log_a b}=b,\qquad a^{\log_b c}=c^{\log_b a}`,
      why: r`두 식에 $\log_b$를 씌우면 모두 $\log_b c\cdot\log_b a$로 같다. 곱의 순서만 바뀐 것이다.`,
      signals: [
        r`지수 자리에 로그가 있다`,
        r`$4^{\log_2 3}$, $9^{\log_3 2}$처럼 밑이 로그의 밑의 거듭제곱이다`,
        r`지수 속 로그의 진수가 바깥 밑보다 다루기 쉽다`
      ],
      trap: r`$a^{\log_b c}$는 $a$와 $b$가 달라도 쓸 수 있지만, 맞바꾸는 것은 **바깥 밑과 진수**다. 로그의 밑 $b$는 그대로 둔다.`,
      practice: {
        q: r`$4^{\log_2 3}+9^{\log_3 2}$의 값은?`,
        a: r`$13$`,
        how: r`$4^{\log_2 3}=2^{2\log_2 3}=9$, $9^{\log_3 2}=3^{2\log_3 2}=4$.`,
        check: 'log-swap', value: '13'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-integer', group: 'common', key: 'm = nᵏ',
      title: '로그가 자연수가 될 조건',
      aka: ['로그가 정수', '자연수가 되는 밑', '거듭제곱 꼴'],
      rule: r`$\log_n m=k$가 자연수이면 $m=n^k$이다. 그러니 $m$을 소인수분해해 지수의 약수를 보면 가능한 밑 $n$을 모두 센다.`,
      ruleTex: r`\begin{gathered}\log_n 64\in\mathbb N\iff 64=n^k\\ \iff n\in\{2,4,8,64\}\end{gathered}`,
      why: r`로그의 뜻 그대로다. $64=2^6$이므로 $n=2^j$이고 $j$는 $6$의 약수여야 $k=\frac6j$가 자연수가 된다.`,
      signals: [
        r`"$\log_n 64$가 자연수가 되는 $n$의 개수"`,
        r`"$\log_4 n$이 정수가 되는 $n$"`,
        r`밑이나 진수에 자연수 $n$이 들어 있다`
      ],
      trap: r`'정수'와 '자연수'를 구별한다. $\log_4 1=0$은 정수이지만 자연수가 아니다. 밑 $n=1$은 처음부터 안 된다.`,
      practice: {
        q: r`$\log_n 64$가 자연수가 되도록 하는 $2$ 이상의 자연수 $n$의 개수는?`,
        a: r`$4$`,
        how: r`$64=2^6$이고 $n=2^j$에서 $j\mid6$: $n=2,4,8,64$.`,
        check: 'log-integer', value: '4'
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-compare', group: 'common', key: '같은 밑으로 비교',
      title: '로그의 크기 비교는 밑을 맞추거나 지수로',
      aka: ['로그 대소 비교', '2^1.5와 3', '밑이 1보다 작을 때'],
      rule: r`밑이 $1$보다 크면 진수가 클수록 로그가 크다. 밑이 다르면 같은 밑으로 바꾸고, 로그와 수를 비교할 때는 지수로 돌아가 $2^{1.5}$와 $3$을 비교한다.`,
      ruleTex: r`\begin{gathered}a>1\text{일 때}\\ 0<M<N\iff\log_a M<\log_a N\end{gathered}`,
      why: r`$a>1$이면 $y=a^x$가 증가하므로 그 역인 $y=\log_a x$도 증가한다. $0<a<1$이면 둘 다 감소해 부등호가 뒤집힌다.`,
      signals: [
        r`밑이 다른 로그 여러 개의 크기 순서`,
        r`$\log_2 3$과 $\frac32$처럼 로그와 분수를 비교한다`,
        r`밑이 $\frac12$, $0.5$처럼 $1$보다 작다`
      ],
      trap: r`$\log_{\frac12}$은 감소한다. 같은 밑으로 바꿀 때 밑이 $1$보다 작은지부터 본다.`,
      practice: {
        q: r`세 수 $\log_2 3$, $\log_4 10$, $\frac32$ 중 가장 큰 수는?`,
        a: r`$\log_4 10$`,
        how: r`$\log_4 10=\frac12\log_2 10>\frac12\log_2 9=\log_2 3$. $2^{1.5}=\sqrt8<3$이라 $\log_2 3>\frac32$.`,
        check: 'log-compare', value: r`\log_410`
      },
      standard: '[12대수01-04]'
    },
    {
      id: 'log-digits', group: 'common', key: 'log N = n + α',
      title: '상용로그로 자릿수 세기',
      aka: ['자릿수', '상용로그의 정수 부분', 'log 2 = 0.3010'],
      rule: r`$\log N=n+\alpha$ ($n$은 정수, $0\le\alpha<1$)이면 $N=10^n\times10^\alpha$이고 $1\le10^\alpha<10$이다. $n\ge0$이면 $N$의 정수 부분은 $n+1$자리다.`,
      ruleTex: r`\begin{gathered}10^n\le N<10^{n+1}\\ \iff n\le\log N<n+1\end{gathered}`,
      why: r`$10^n$은 $n+1$자리 수 가운데 가장 작고, $10^{n+1}$은 $n+2$자리 수 가운데 가장 작다. 그 사이의 수는 모두 $n+1$자리다.`,
      signals: [
        r`"$2^{50}$은 몇 자리 수인가"`,
        r`$\log2=0.3010$, $\log3=0.4771$이 주어진다`,
        r`"소수점 아래 몇째 자리에서 처음으로 $0$이 아닌 숫자가"`
      ],
      trap: r`$\log N$이 음수이면 정수 부분을 내림으로 잡는다. $\log N=-6.02=-7+0.98$이므로 소수점 아래 $7$째 자리에서 처음 $0$이 아닌 숫자가 나온다.`,
      practice: {
        q: r`$\log2=0.3010$일 때 $2^{50}$은 몇 자리 수인가?`,
        a: r`$16$자리`,
        how: r`$\log2^{50}=15.05$이므로 $10^{15}\le2^{50}<10^{16}$.`,
        check: 'log-digits', value: '16'
      },
      standard: '[12대수01-05]'
    },
    {
      id: 'log-real-life', group: 'common', key: '빼서 비로',
      title: '실생활 공식은 두 상황을 빼서 비로',
      aka: ['상용로그의 활용', '데시벨', '지진의 규모'],
      rule: r`$L=k\log\frac{I}{I_0}+c$ 꼴의 공식이 나오면 두 상황의 식을 빼서 $L_1-L_2=k\log\frac{I_1}{I_2}$로 만든다. 모르는 상수 $I_0$, $c$가 함께 지워진다.`,
      ruleTex: r`L_1-L_2=k\log\frac{I_1}{I_2}`,
      why: r`로그의 차는 몫의 로그다. 기준값 $I_0$는 두 식에 똑같이 들어 있어 빼면 사라진다. 문제는 대개 이 비만 묻는다.`,
      signals: [
        r`낯선 실생활 공식(소리의 세기, 지진의 규모, 별의 밝기, 수소 이온 농도)`,
        r`"몇 배", "얼마나 커지는가"를 묻는다`,
        r`공식 안에 정해지지 않은 상수가 있다`
      ],
      trap: r`$k$를 빠뜨리지 않는다. 데시벨처럼 $k=10$이면 세기가 $10$배일 때 $10$만큼 커진다. 비를 거꾸로 놓으면 부호가 바뀐다.`,
      practice: {
        q: r`소리의 세기가 $I$일 때 소리의 크기 $L$(데시벨)은 $L=10\log\frac{I}{I_0}$이다($I_0$은 상수). 세기가 $1000$배가 되면 $L$은 얼마나 커지는가?`,
        a: r`$30$`,
        how: r`$L_1-L_2=10\log1000=10\times3$.`,
        check: 'log-real-life', value: '30'
      },
      standard: '[12대수01-05]'
    },
    {
      id: 'log-beyond-72', group: 'beyond', key: '72 ÷ 이율',
      beyond: { from: '미적분Ⅱ 자연로그와 어림' },
      title: '두 배가 되는 기간은 72를 이율로 나눠서',
      aka: ['72의 법칙', '복리 두 배', 'ln 2 ≈ 0.693'],
      rule: r`연이율 $r\%$로 복리로 늘면 두 배가 되기까지 약 $\frac{72}{r}$년 걸린다. 세 배는 약 $\frac{110}{r}$년이다.`,
      ruleTex: r`(1+\tfrac r{100})^n=2\ \Rightarrow\ n\approx\frac{72}{r}`,
      why: r`$n=\frac{\ln2}{\ln(1+\frac r{100})}$이고 $r$이 작으면 $\ln(1+x)\approx x$라 $n\approx\frac{69.3}{r}$이다. 이율이 몇 %일 때 오차를 줄이고 나누기 쉽게 $72$를 쓴다.`,
      signals: [
        r`"처음으로 두 배 이상이 되는 해"`,
        r`복리, 증가율, 반감기처럼 같은 비율로 늘거나 줄어든다`,
        r`보기의 숫자가 서로 멀어 어림으로 고를 수 있다`
      ],
      trap: r`어림이다. 이율이 $20\%$를 넘으면 오차가 커지고, '최소 자연수'를 물으면 경계를 상용로그로 확인해야 한다.`,
      textbook: r`$n\log1.06\ge\log2$에서 $\log1.06=0.0253$, $\log2=0.3010$을 쓰면 $n\ge11.89\cdots$이므로 $n=12$다.`,
      practice: {
        q: r`연이율 $6\%$의 복리로 예금하면 처음으로 원금의 두 배 이상이 되는 것은 몇 년 뒤인가?`,
        a: r`$12$년`,
        how: r`어림 $\frac{72}{6}=12$. 확인: $1.06^{11}<2<1.06^{12}$.`,
        check: 'log-beyond-72', value: '12'
      },
      standard: '[12대수01-05]'
    },
    {
      id: 'log-beyond-mantissa', group: 'beyond', key: '지표 · 가수',
      beyond: { from: '옛 교육과정 상용로그의 지표와 가수' },
      title: '정수 부분과 소수 부분을 따로 본다',
      aka: ['지표와 가수', '소수 부분이 같다', '숫자 배열이 같다'],
      rule: r`$\log N=n+\alpha$에서 정수 $n$을 지표, $0\le\alpha<1$인 $\alpha$를 가수라 불렀다. 지표는 자릿수를, 가수는 숫자의 배열을 정한다. 가수가 같으면 $2.37$과 $237$처럼 숫자 배열이 같다.`,
      ruleTex: r`\begin{gathered}\log x\text{와 }\log x^k\text{의 가수가 같다}\\ \iff(k-1)\log x\in\mathbb Z\end{gathered}`,
      why: r`가수가 같다는 것은 두 로그의 차가 정수라는 뜻이다. $\log x^k-\log x=(k-1)\log x$가 정수가 되는 $\log x$만 찾으면 된다.`,
      signals: [
        r`"$\log x$와 $\log x^3$의 소수 부분이 같다"`,
        r`$\log x$의 정수 부분(자릿수)이 범위로 주어진다`,
        r`두 수의 숫자 배열이 같다`
      ],
      trap: r`가수는 $0\le\alpha<1$이다. $\log0.02=-1.69$의 가수는 $0.69$이 아니라 $-2+0.30$의 $0.30$이다.`,
      textbook: r`'지표·가수'라는 말 대신 '정수 부분, 소수 부분'으로 같은 계산을 한다. 소수 부분이 같으면 차가 정수라는 식을 세운다.`,
      practice: {
        q: r`$10\le x<100$이고 $\log x$와 $\log x^3$의 소수 부분이 같을 때, 가능한 모든 $\log x$의 값의 합은?`,
        a: r`$\frac{5}{2}$`,
        how: r`$\log x=1+\alpha$이면 $2\log x=2+2\alpha$가 정수, $2\alpha\in\{0,1\}$. $\log x=1$ 또는 $\frac32$.`,
        check: 'log-beyond-mantissa', value: '5/2'
      },
      standard: '[12대수01-05]'
    }
  ],
  quick: [
    { title: r`밑이나 진수에 $x$`, line: r`밑 $>0$, 밑 $\ne1$, 진수 $>0$부터 적는다.` },
    { title: r`로그가 여러 개 섞였다`, line: r`밑을 같은 소수로 바꿔 진수끼리 곱하고 나눈다.` },
    { title: r`밑이 다른 로그의 곱`, line: r`사슬로 이어지는지 본다. 가운데가 지워진다.` },
    { title: r`$\log_{\sqrt2}$, $\log_{27}$`, line: r`밑의 지수는 분모로, 진수의 지수는 분자로.` },
    { title: r`지수 자리에 로그`, line: r`바깥 밑과 진수를 맞바꾼다.` },
    { title: r`"자연수가 되는 $n$"`, line: r`진수를 소인수분해해 밑의 거듭제곱인지 본다.` },
    { title: r`몇 자리 수`, line: r`$\log N$의 정수 부분에 $1$을 더한다.` },
    { title: r`낯선 실생활 공식`, line: r`두 상황을 빼서 비의 로그로 만든다.` }
  ]
};
