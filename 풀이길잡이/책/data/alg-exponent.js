/* 수학 풀이 지침서 · 1부 대수 · 1단원 「거듭제곱근과 지수법칙」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-exponent.test.mjs 가 다시 계산한다.
   - 범위: [12대수01-01]~[12대수01-03]. 지수가 유리수·실수이면 밑은 양수, 실수 지수는 직관적으로만. */
const r = String.raw;

export const chapter = {
  id: 'alg-exponent',
  part: { no: 1, name: '대수' },
  no: 1,
  title: '거듭제곱근과 지수법칙',
  description: '수능 대수 거듭제곱근과 지수법칙: 실수인 n제곱근의 개수, 짝수 거듭제곱근과 절댓값, 거듭제곱근이 자연수가 될 조건, 분수 지수, 실수 지수, 밑 통일, 역수끼리의 합, 같은 값으로 놓기, 크기 비교와 교과서 밖 지름길을 그림과 이유, 연습 문제로 정리했습니다.',
  searchHint: '거듭제곱근, 지수법칙, 밑',
  lead: r`지수 계산은 **밑을 하나로 모으는 일**이다. 근호는 분수 지수로 바꾸고, $8$·$4$·$2$처럼 흩어진 밑은 소수의 거듭제곱으로 바꾼다. 다만 지수를 분수로 바꾸는 순간 **밑이 양수**여야 한다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`거듭제곱근 [12대수01-01], 유리수·실수 지수 [12대수01-02], 지수법칙 [12대수01-03]. 고시는 지수가 유리수나 실수일 때 밑이 양수여야 함을 이해하게 하고, 실수 지수는 직관적으로 다루라고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`지수 계산은 공통 과목의 첫 번호대 문항으로 자주 나왔다. 지수에 $\sqrt2$, $\sqrt3$ 같은 무리수가 들어가도 지수법칙만으로 정리되게 만든 꼴이 많다. '$n$제곱근 중 실수인 것의 개수'를 $n$에 따라 세는 꼴은 중간 난도로 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 1번이 [12대수01-03] 지수법칙 문항이다. 30문항 가운데 첫 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`근호는 모두 분수 지수로, 밑은 소수의 거듭제곱으로 바꾼 뒤 지수끼리 계산한다. 밑이 음수일 수 있으면 분수 지수로 바꾸기 전에 멈춘다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`첫 문항의 계산형은 그대로 갈 것으로 보인다. $n$제곱근의 개수처럼 경우를 나누는 문항은 함수·수열 조건과 엮여 중간 번호에 나올 수 있다.`
    }
  ],
  groups: [
    { id: 'root', title: '거듭제곱근', lead: r`$x^n=a$의 실근을 센다. 홀수 번 곱하면 부호가 살고, 짝수 번 곱하면 부호가 사라진다.` },
    { id: 'law', title: '지수법칙과 밑 바꾸기', lead: r`분수 지수로 바꾸면 근호 계산이 지수의 덧셈·곱셈이 된다.` },
    { id: 'trick', title: '식의 모양 이용하기', lead: r`역수끼리의 합, 같은 값으로 놓기, 크기 비교는 지수나 밑을 맞추면 한 줄이다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`급수와 미분을 빌리면 겹친 근호와 $a^b$, $b^a$ 비교가 한눈에 보인다. 수능은 답만 보니 써도 되지만, 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'exp-root-count', group: 'root', key: 'xⁿ = a',
      title: '실수인 n제곱근의 개수',
      aka: ['n제곱근', '거듭제곱근의 개수', '홀수와 짝수'],
      figure: 'rootCount',
      rule: r`실수 $a$의 $n$제곱근 가운데 실수인 것은 $y=x^n$과 $y=a$의 교점이다. 개수는 $n$의 홀짝과 $a$의 부호로 정해진다.`,
      ruleTex: r`\begin{array}{c|ccc} & a>0 & a=0 & a<0\\ \hline n\ \text{홀수} & 1 & 1 & 1\\ n\ \text{짝수} & 2 & 1 & 0\end{array}`,
      why: r`$n$이 홀수이면 $y=x^n$은 계속 증가해 모든 높이를 한 번씩 지난다. $n$이 짝수이면 U자라 양수 높이는 두 번($\pm\sqrt[n]a$) 만나고 음수 높이에는 닿지 않는다.`,
      signals: [
        r`"$n$제곱근 중 실수인 것의 개수"`,
        r`$n$이 $2,3,4,\dots$로 바뀔 때 개수의 합`,
        r`$a$가 $n$에 따라 부호가 바뀐다`
      ],
      trap: r`'$a$의 $n$제곱근'은 복소수까지 $n$개이고 $\sqrt[n]a$는 그중 실수 하나다. '실수인 것'을 묻는지 확인한다.`,
      practice: {
        q: r`$2\le n\le6$인 자연수 $n$에 대하여 $n-4$의 $n$제곱근 중 실수인 것의 개수를 $f(n)$이라 하자. $f(2)+f(3)+f(4)+f(5)+f(6)$의 값은?`,
        a: r`$5$`,
        how: r`$n=2$: $-2$는 짝수 번·음수라 $0$. $n=3$: $1$. $n=4$: $0$이라 $1$. $n=5$: $1$. $n=6$: $2$는 짝수 번·양수라 $2$.`,
        check: 'exp-root-count', value: '5'
      },
      standard: '[12대수01-01]'
    },
    {
      id: 'exp-even-root-abs', group: 'root', key: 'ⁿ√aⁿ = |a|',
      title: '짝수 번 거듭제곱근은 절댓값',
      aka: ['√(a²) = |a|', '음수의 거듭제곱근', '홀수 제곱근'],
      rule: r`$n$이 짝수이면 $\sqrt[n]{a^n}=|a|$, 홀수이면 $\sqrt[n]{a^n}=a$다. 홀수 제곱근은 음수에도 바로 쓴다. $\sqrt[3]{-8}=-2$.`,
      ruleTex: r`\sqrt[n]{a^n}=\begin{cases}|a| & (n\ \text{짝수})\\ a & (n\ \text{홀수})\end{cases}`,
      why: r`$n$이 짝수일 때 $\sqrt[n]{\ }$는 양수 쪽 근 하나만 가리키는 기호라 결과가 음수일 수 없다. 그래서 $\sqrt{(-3)^2}=\sqrt9=3$이다.`,
      signals: [
        r`근호 안에 문자의 거듭제곱이 있다`,
        r`문자의 부호가 범위로 주어진다`,
        r`$\sqrt{(a-2)^2}$처럼 식을 제곱한 꼴`
      ],
      trap: r`$\sqrt[4]{(-2)^4}=2$이지만 $(\sqrt[4]{-2})^4$는 실수 범위에서 뜻이 없다. 근호와 거듭제곱의 순서를 함부로 바꾸지 않는다.`,
      practice: {
        q: r`$\sqrt{(-3)^2}+\sqrt[3]{(-2)^3}+\sqrt[4]{(-1)^4}$의 값은?`,
        a: r`$2$`,
        how: r`짝수 번은 절댓값, 홀수 번은 그대로: $3+(-2)+1$.`,
        check: 'exp-even-root-abs', value: '2'
      },
      standard: '[12대수01-01]'
    },
    {
      id: 'exp-natural-condition', group: 'root', key: 'n | m',
      title: '거듭제곱근이 자연수가 될 조건',
      aka: ['자연수가 되는 n', '약수의 개수', '지수의 분모'],
      rule: r`$p$가 소수일 때 $\sqrt[n]{p^m}=p^{\frac mn}$이 자연수이려면 $\frac mn$이 자연수, 곧 $n$이 $m$의 약수여야 한다. 밑에 소수가 여럿이면 소수마다 같은 조건을 동시에 건다.`,
      ruleTex: r`\sqrt[n]{2^{12}}\in\mathbb N\iff n\mid 12`,
      why: r`소인수분해는 하나뿐이라, $p^{\frac mn}$이 정수가 되려면 $p$의 지수가 정수여야 한다. $64=4^3=8^2$처럼 다르게 보이는 밑도 소수로 바꾸면 조건이 하나로 모인다.`,
      signals: [
        r`"$\sqrt[n]{64}$가 자연수가 되는 $n$의 개수"`,
        r`지수의 분모에 문자 $n$이 있다`,
        r`"$n$의 최솟값", "가능한 $n$의 합"`
      ],
      trap: r`$n\ge2$인지 확인한다. 밑이 $2^a3^b$이면 $n$은 $a$와 $b$의 **공약수**여야 한다. 따로 세어 더하면 틀린다.`,
      practice: {
        q: r`$\sqrt[n]{2^{24}}$이 자연수가 되도록 하는 $2$ 이상의 자연수 $n$의 개수는?`,
        a: r`$7$`,
        how: r`$n$은 $24$의 약수 중 $2$ 이상: $2,3,4,6,8,12,24$.`,
        check: 'exp-natural-condition', value: '7'
      },
      standard: '[12대수01-01]'
    },
    {
      id: 'exp-root-rules', group: 'law', key: 'ⁿ√aᵐ = a^(m/n)',
      title: '거듭제곱근의 성질은 분수 지수로 한 번에',
      aka: ['거듭제곱근의 성질', '근호 안의 근호', '지수로 바꾸기'],
      rule: r`$a>0$이면 $\sqrt[n]{a^m}=a^{\frac mn}$이다. 근호의 곱·나눗셈·겹침은 모두 지수의 덧셈·뺄셈·곱셈이 된다.`,
      ruleTex: r`\begin{gathered}\sqrt[n]{a}\,\sqrt[n]{b}=\sqrt[n]{ab},\qquad \sqrt[m]{\sqrt[n]{a}}=\sqrt[mn]{a}\\ \sqrt[np]{a^{mp}}=\sqrt[n]{a^m}=a^{\frac mn}\end{gathered}`,
      why: r`$\big(a^{\frac mn}\big)^n=a^m$이므로 $a^{\frac mn}$은 $a^m$의 양의 $n$제곱근이다. 근호를 지수로 바꾸면 지수법칙 하나로 모든 성질이 나온다.`,
      signals: [
        r`근호 안에 근호가 들어 있다`,
        r`차수가 다른 근호끼리 곱한다`,
        r`$\sqrt[3]4\times\sqrt[6]{16}$처럼 밑이 같은 소수의 거듭제곱이다`
      ],
      trap: r`밑이 음수이면 깨진다. $\sqrt[6]{(-8)^2}=2$이지만 $\sqrt[3]{-8}=-2$다. 지수로 바꾸기 전에 밑이 양수인지 본다.`,
      practice: {
        q: r`$\sqrt[3]{\sqrt{64}}\times\sqrt[4]{81}$의 값은?`,
        a: r`$6$`,
        how: r`$64^{\frac16}\times81^{\frac14}=(2^6)^{\frac16}\times(3^4)^{\frac14}=2\times3$.`,
        check: 'exp-root-rules', value: '6'
      },
      standard: '[12대수01-01]'
    },
    {
      id: 'exp-real-power', group: 'law', key: '(aʳ)ˢ = aʳˢ',
      title: '지수가 실수여도 지수법칙은 그대로',
      aka: ['유리수 지수', '실수 지수', '밑이 양수'],
      rule: r`$a>0$이면 $a^0=1$, $a^{-r}=\frac1{a^r}$, $a^{\frac mn}=\sqrt[n]{a^m}$으로 정한다. 그러면 지수가 유리수든 $\sqrt2$ 같은 실수든 지수법칙이 그대로 성립한다.`,
      ruleTex: r`\begin{gathered}a^ra^s=a^{r+s},\qquad (a^r)^s=a^{rs}\\ (ab)^r=a^rb^r\end{gathered}`,
      why: r`$a^0=1$은 $a^r\div a^r=a^{r-r}$이 $1$이 되게, $a^{\frac12}=\sqrt a$는 $a^{\frac12}a^{\frac12}=a^1$이 되게 정한 것이다. 법칙이 깨지지 않도록 뜻을 넓혔다.`,
      signals: [
        r`지수에 분수, 음수, $\sqrt2$ 같은 무리수가 있다`,
        r`$\big(a^{\sqrt3}\big)^{\sqrt3}$처럼 지수끼리 곱해진다`,
        r`지수끼리 곱하면 $(\sqrt2+2)(\sqrt2-2)$처럼 무리수가 사라진다`
      ],
      trap: r`$(-8)^{\frac13}$은 쓰지 않는다. $(-8)^{\frac13}=(-8)^{\frac26}=\sqrt[6]{64}=2$처럼 모순이 생기기 때문이다. 밑이 음수이면 거듭제곱근 기호로만 쓴다.`,
      practice: {
        q: r`$\left(3^{\sqrt2}\times9\right)^{\sqrt2-2}$의 값은?`,
        a: r`$\frac{1}{9}$`,
        how: r`$9=3^2$이므로 $\left(3^{\sqrt2+2}\right)^{\sqrt2-2}=3^{(\sqrt2+2)(\sqrt2-2)}=3^{2-4}$.`,
        check: 'exp-real-power', value: '1/9'
      },
      standard: '[12대수01-02]'
    },
    {
      id: 'exp-same-base', group: 'law', key: '밑을 소수로',
      title: '흩어진 밑은 소수의 거듭제곱으로',
      aka: ['밑 통일', '8·4·2', '같은 밑'],
      rule: r`$4=2^2$, $8=2^3$, $\frac12=2^{-1}$, $\sqrt2=2^{\frac12}$처럼 밑을 같은 소수로 바꾸면 곱은 지수의 합, 몫은 지수의 차가 된다. $6=2\times3$처럼 합성수 밑은 소수마다 따로 모은다.`,
      ruleTex: r`2^a\cdot4^b\cdot8^c=2^{a+2b+3c}`,
      why: r`지수법칙은 밑이 같을 때만 지수끼리 더한다. 소인수분해는 하나뿐이라, 소수 밑으로 바꾸면 양변의 지수를 비교해 방정식도 풀 수 있다.`,
      signals: [
        r`$8$, $4$, $2$, $\frac12$, $\sqrt2$가 한 식에 섞여 있다`,
        r`$2^x\times4^{x+1}=8^3$처럼 미지수가 지수에 있다`,
        r`$6^x$, $12^y$처럼 합성수가 밑이다`
      ],
      trap: r`$2^a+2^b$는 거듭제곱 하나로 합쳐지지 않는다. 합은 작은 쪽으로 묶어 $2^b(2^{a-b}+1)$처럼 인수분해한다.`,
      practice: {
        q: r`$2^x\times4^{x+1}=8^3$을 만족시키는 실수 $x$의 값은?`,
        a: r`$\frac{7}{3}$`,
        how: r`$2^{x}\times2^{2x+2}=2^9$이므로 $3x+2=9$.`,
        check: 'exp-same-base', value: '7/3'
      },
      standard: '[12대수01-03]'
    },
    {
      id: 'exp-reciprocal', group: 'trick', key: 'aˣ + a⁻ˣ = t',
      title: '역수끼리의 합은 곱셈 공식으로',
      aka: ['대칭식', '제곱해서 2 빼기', '곱이 1인 두 수'],
      rule: r`$t=a^x+a^{-x}$로 놓으면 $a^x\cdot a^{-x}=1$이라 곱셈 공식이 그대로 쓰인다.`,
      ruleTex: r`\begin{gathered}a^{2x}+a^{-2x}=t^2-2\\ a^{3x}+a^{-3x}=t^3-3t\end{gathered}`,
      why: r`$(p+q)^2=p^2+q^2+2pq$, $(p+q)^3=p^3+q^3+3pq(p+q)$에서 $pq=1$을 넣은 것이다.`,
      signals: [
        r`$a^x+a^{-x}$의 값이 주어진다`,
        r`$a^{\frac12}+a^{-\frac12}$처럼 지수가 반이다`,
        r`$a^{2x}+a^{-2x}$, $a^{3x}+a^{-3x}$를 묻는다`
      ],
      trap: r`$a^x-a^{-x}$는 부호가 하나로 정해지지 않는다. $(a^x-a^{-x})^2=t^2-4$에서 제곱근을 취할 때 $x$의 부호로 $\pm$를 고른다.`,
      practice: {
        q: r`$2^x+2^{-x}=3$일 때 $8^x+8^{-x}$의 값은?`,
        a: r`$18$`,
        how: r`$8^x=(2^x)^3$이므로 $t^3-3t=27-9$.`,
        check: 'exp-reciprocal', value: '18'
      },
      standard: '[12대수01-03]'
    },
    {
      id: 'exp-same-value', group: 'trick', key: 'aˣ = bʸ = k',
      title: '같은 값으로 놓고 지수로 풀기',
      aka: ['같은 값 k', '1/x + 1/y', '2ᵃ = 5ᵇ = 100'],
      rule: r`$a^x=b^y=k$이면 $a=k^{\frac1x}$, $b=k^{\frac1y}$다. 그러면 $ab=k^{\frac1x+\frac1y}$처럼 밑의 곱이 지수의 합으로 바뀐다.`,
      ruleTex: r`a^x=b^y=k\ \Rightarrow\ ab=k^{\frac1x+\frac1y}`,
      why: r`$a^x=k$의 양변을 $\frac1x$제곱하면 된다. 로그를 쓰지 않고 지수법칙만으로 $\frac1x+\frac1y$를 만든다.`,
      signals: [
        r`$2^a=5^b=100$처럼 여러 거듭제곱이 같다`,
        r`$\frac1a+\frac1b$, $\frac2a+\frac1b$를 묻는다`,
        r`밑들의 곱이 $10$, $100$처럼 깔끔하다`
      ],
      trap: r`$k=1$이면 지수가 모두 $0$이라 $\frac1x$를 쓸 수 없다. $k\ne1$인지 본다.`,
      practice: {
        q: r`$2^a=5^b=100$일 때 $\frac2a+\frac2b$의 값은?`,
        a: r`$1$`,
        how: r`$2\times5=100^{\frac1a+\frac1b}$이고 $10=100^{\frac12}$이므로 $\frac1a+\frac1b=\frac12$.`,
        check: 'exp-same-value', value: '1'
      },
      standard: '[12대수01-03]'
    },
    {
      id: 'exp-compare', group: 'trick', key: '지수를 맞춰 비교',
      title: '크기 비교는 지수나 밑을 맞춰서',
      aka: ['대소 비교', '거듭제곱근 비교', '최소공배수'],
      rule: r`밑이 다르면 지수를 같게, 지수가 다르면 밑을 같게 만든다. 근호의 차수가 다르면 차수의 최소공배수만큼 거듭제곱해 비교한다. $\sqrt2$와 $\sqrt[3]3$은 $6$제곱하면 $8$과 $9$다.`,
      ruleTex: r`0<a<b,\ r>0\ \Rightarrow\ a^r<b^r`,
      why: r`$r>0$이면 $x^r$은 $x>0$에서 증가하고, $a>1$이면 $a^x$는 $x$에 대해 증가한다. 둘 중 하나를 맞추면 나머지 하나로만 비교하면 된다.`,
      signals: [
        r`$2^{30}$, $3^{20}$, $5^{10}$처럼 밑과 지수가 모두 다르다`,
        r`차수가 다른 거듭제곱근의 크기`,
        r`가장 큰 수, 가장 작은 수를 고른다`
      ],
      trap: r`밑이 $1$보다 작으면 지수가 클수록 작다. $\left(\frac12\right)^3<\left(\frac12\right)^2$. 밑을 맞출 때 $1$보다 큰지부터 본다.`,
      practice: {
        q: r`세 수 $\sqrt2$, $\sqrt[3]3$, $\sqrt[6]6$ 중 가장 큰 수는?`,
        a: r`$\sqrt[3]{3}$`,
        how: r`모두 $6$제곱하면 $8$, $9$, $6$.`,
        check: 'exp-compare', value: r`\sqrt[3]{3}`
      },
      standard: '[12대수01-03]'
    },
    {
      id: 'exp-beyond-nested', group: 'beyond', key: '√(a√(a√a…)) = a',
      beyond: { from: '미적분Ⅱ 등비급수' },
      title: '끝없이 겹친 근호',
      aka: ['무한 근호', '겹친 근호', '지수가 등비수열'],
      rule: r`겹친 근호는 지수가 등비수열로 쌓인다. $n$겹이면 지수는 $1-\frac1{2^n}$이고, 끝없이 겹치면 지수의 합이 $1$이라 값은 $a$다.`,
      ruleTex: r`\begin{gathered}\sqrt{a\sqrt{a\sqrt a}}=a^{\frac12+\frac14+\frac18}=a^{\frac78}\\ \sqrt{a\sqrt{a\sqrt{a\cdots}}}=a^{\frac12+\frac14+\cdots}=a\end{gathered}`,
      why: r`끝없이 겹친 값을 $x$라 하면 근호 안에 다시 $x$가 있어 $x=\sqrt{ax}$, 곧 $x=a$다. 지수로 보면 $\frac12+\frac14+\cdots$는 공비 $\frac12$인 등비급수로 $1$이다.`,
      signals: [
        r`근호 안에 같은 모양의 근호가 거듭 들어 있다`,
        r`안쪽으로 갈수록 수가 $2, 4, 8$처럼 바뀐다`,
        r`'끝없이', '한없이' 겹친다는 말`
      ],
      trap: r`$n$겹까지만이면 값은 $a$가 아니라 $a^{1-\frac1{2^n}}$이다. 안쪽 수가 바뀌면 바깥부터 $\frac12$, $\frac14$, $\frac18$을 곱해 지수를 하나씩 더한다.`,
      textbook: r`겹친 횟수가 정해져 있으면 안쪽부터 분수 지수로 바꿔 지수법칙과 등비수열의 합으로 계산한다. 끝없이 겹친 경우는 수열의 극한이 필요해 대수에서는 다루지 않는다.`,
      practice: {
        q: r`$\sqrt{2\sqrt{4\sqrt{8\sqrt{16}}}}=2^k$일 때 $k$의 값은?`,
        a: r`$\frac{13}{8}$`,
        how: r`$2^{\frac12}\cdot4^{\frac14}\cdot8^{\frac18}\cdot16^{\frac1{16}}=2^{\frac12+\frac24+\frac38+\frac4{16}}$.`,
        check: 'exp-beyond-nested', value: '13/8'
      },
      standard: '[12대수01-01]'
    },
    {
      id: 'exp-beyond-e', group: 'beyond', key: 'ⁿ√n 최대는 n = 3',
      beyond: { from: '미적분Ⅱ 자연로그와 미분' },
      title: 'aᵇ와 bᵃ의 크기는 e를 기준으로',
      aka: ['aᵇ 대 bᵃ', 'e 기준', 'x^(1/x)'],
      rule: r`$x^{\frac1x}$은 $x=e\,(\approx2.718)$에서 가장 크고, $e$보다 큰 쪽에서는 줄어든다. 그래서 $e\le a<b$이면 $a^b>b^a$다. 자연수 중에서는 $\sqrt[3]3$이 $\sqrt[n]n$ 가운데 가장 크다.`,
      ruleTex: r`e\le a<b\ \Rightarrow\ a^b>b^a\qquad(3^4>4^3)`,
      why: r`$a^b>b^a$는 양변을 $\frac1{ab}$제곱한 $a^{\frac1a}>b^{\frac1b}$와 같다. $y=\frac{\ln x}{x}$를 미분하면 $\frac{1-\ln x}{x^2}$이라 $x=e$에서 최대다.`,
      signals: [
        r`$3^{100}$과 $100^3$처럼 밑과 지수가 자리를 바꾼다`,
        r`$\sqrt[n]n$의 크기 순서`,
        r`계산기 없이 큰 거듭제곱을 비교한다`
      ],
      trap: r`$2^4=4^2$처럼 $e$ 양쪽에 걸친 두 수에는 쓰지 못한다. $a<e<b$이면 직접 비교한다($2^3<3^2$).`,
      textbook: r`지수를 맞춰 직접 비교한다. $\sqrt2$와 $\sqrt[3]3$은 $6$제곱하면 $8<9$, $\sqrt[3]3$과 $\sqrt[4]4$는 $12$제곱하면 $81>64$다.`,
      practice: {
        q: r`$\sqrt[n]n$ $(n=2,3,\dots,10)$ 가운데 가장 큰 값을 갖는 $n$은?`,
        a: r`$3$`,
        how: r`$e$에 가까운 $3$ 근처만 본다. $6$제곱하면 $\sqrt2\to8$, $\sqrt[3]3\to9$. $12$제곱하면 $\sqrt[3]3\to81$, $\sqrt[4]4\to64$.`,
        check: 'exp-beyond-e', value: '3'
      },
      standard: '[12대수01-03]'
    }
  ],
  quick: [
    { title: r`$n$제곱근 중 실수`, line: r`$y=x^n$과 $y=a$의 교점. 홀수는 $1$, 짝수는 $2\cdot1\cdot0$.` },
    { title: r`$\sqrt[n]{a^n}$`, line: r`짝수면 $|a|$, 홀수면 $a$.` },
    { title: r`$\sqrt[n]{p^m}$이 자연수`, line: r`$n$이 $m$의 약수. 소수가 여럿이면 공약수.` },
    { title: r`근호가 겹친다`, line: r`분수 지수로 바꿔 지수끼리 곱한다.` },
    { title: r`지수에 $\sqrt2$`, line: r`지수법칙 그대로. 지수끼리 곱하면 무리수가 사라지게 만든 문제다.` },
    { title: r`$8$, $4$, $2$가 섞여 있다`, line: r`밑을 $2$로 모은다.` },
    { title: r`$a^x+a^{-x}=t$`, line: r`제곱하면 $t^2-2$, 세제곱이면 $t^3-3t$.` },
    { title: r`$a^x=b^y=k$`, line: r`$a=k^{\frac1x}$로 바꿔 지수를 더한다.` }
  ]
};
