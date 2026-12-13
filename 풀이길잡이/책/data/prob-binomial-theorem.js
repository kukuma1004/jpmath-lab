/* 수학 풀이 지침서 · 3부 확률과 통계 · 3단원 「이항정리」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-prob-binomial-theorem.test.mjs 가 괄호마다 고르는 방법을 모두 나열하거나 다항식을 직접 곱해 다시 구한다.
   - 범위: [12확통01-03]. 허수 i가 든 이항정리는 다루지 않는다. */
const r = String.raw;

export const chapter = {
  id: 'prob-binomial-theorem',
  part: { no: 3, name: '확률과 통계' },
  no: 3,
  title: '이항정리',
  description: '수능 확률과 통계 이항정리: 일반항으로 특정한 항 찾기, 곱의 전개에서 계수 모으기, 파스칼의 삼각형, 이항계수의 합, x에 1과 −1 넣기, 나머지 구하기, 교과서 밖 지름길(미분으로 r·ₙCᵣ의 합, 계수 비교로 제곱의 합)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '이항정리, 일반항, 파스칼의 삼각형',
  lead: r`$(a+b)^n$을 전개하는 것은 괄호 $n$개에서 $a$나 $b$를 하나씩 **고르는** 것이다. $b$를 $r$번 고르는 방법이 $\,{}_n\mathrm C_r$이니 일반항은 $\,{}_n\mathrm C_r\,a^{n-r}b^r$이다. 계수의 합은 $x$에 $1$을, 번갈아 더한 합은 $-1$을 넣는다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`이항정리 [12확통01-03]. 허수 $i$가 든 이항정리는 다루지 않는다.`
    },
    {
      tag: '지금까지',
      text: r`전개식에서 특정한 항의 계수를 묻는 문항이 확률과 통계의 앞 번호 계산 문항으로 거의 해마다 나왔다. 미지수가 든 식에서 계수 조건으로 상수를 구하는 꼴도 자주 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항에는 이 성취기준 문항이 따로 없다. 일반항 계산은 다른 단원 문항의 한 단계로도 쓰인다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`일반항을 쓴 뒤 **$x$의 지수만 따로** 적는다. $(x^2+\frac1x)^6$이면 $x^{12-3r}$처럼 지수를 $r$의 식으로 만들고, 원하는 지수와 같다고 놓는다. 부호와 계수의 거듭제곱($2^r$, $(-1)^r$)은 마지막에 곱한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`계수 조건으로 미지수를 구하는 문항, 이항계수의 합과 파스칼의 삼각형을 함께 쓰는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'term', title: '일반항과 계수', lead: r`괄호마다 하나씩 고른다. 지수의 식을 세우면 $r$이 정해진다.` },
    { id: 'sum', title: '이항계수의 성질', lead: r`파스칼의 삼각형, 계수의 합, 나머지. 식 하나에 수를 넣거나 이웃끼리 더한다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`미분과 계수 비교로 이항계수의 합을 한 줄에 구한다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'bt-term', group: 'term', key: 'ₙCᵣ aⁿ⁻ʳ bʳ',
      title: '특정한 항은 일반항의 지수를 맞춰 찾는다',
      aka: ['이항정리', '일반항', '상수항'],
      rule: r`$(a+b)^n$의 전개식에서 일반항은 $\,{}_n\mathrm C_r\,a^{n-r}b^r$ ($r=0,1,\ldots,n$)이다. 원하는 항의 지수와 일반항의 지수를 같게 놓아 $r$을 구한다.`,
      ruleTex: r`(a+b)^n=\sum_{r=0}^{n}{}_n\mathrm C_r\,a^{n-r}b^r`,
      why: r`괄호 $n$개 중 $b$를 고를 괄호 $r$개를 정하면 나머지에서는 $a$를 고른다. 같은 항 $a^{n-r}b^r$이 $\,{}_n\mathrm C_r$번 생긴다.`,
      signals: [
        r`"전개식에서 $x^3$의 계수"`,
        r`"상수항"`,
        r`$\left(x+\frac{2}{x}\right)^6$처럼 분수가 섞인 두 항`
      ],
      trap: r`$b=\frac2x$이면 $b^r=\frac{2^r}{x^r}$이다. $2^r$을 빼먹거나, 음수 항이면 $(-1)^r$을 빼먹기 쉽다.`,
      practice: {
        q: r`$\left(x+\dfrac{2}{x}\right)^6$의 전개식에서 상수항은?`,
        a: r`$160$`,
        how: r`일반항 $\,{}_6\mathrm C_r\,2^r x^{6-2r}$, $r=3$.`,
        check: 'bt-term', value: '160'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-product', group: 'term', key: '짝지어 모은다',
      title: '곱의 전개에서 계수는 두 인수의 항을 짝지어 모은다',
      aka: ['곱의 전개식', '계수 모으기', '(x² + 1)(x − 1)⁵'],
      rule: r`$(x^2+1)(x-1)^5$에서 $x^3$의 계수는, 앞 인수의 $x^2$와 뒤 인수의 $x^1$, 앞 인수의 $1$과 뒤 인수의 $x^3$을 짝지어 더한다.`,
      ruleTex: r`x^2\cdot(x\text{의 계수})+1\cdot(x^3\text{의 계수})`,
      why: r`곱의 전개에서 $x^3$은 지수의 합이 $3$인 두 항의 곱으로만 생긴다. 앞 인수의 항이 몇 개 안 되니 그것을 기준으로 짝을 찾는다.`,
      signals: [
        r`$(\text{짧은 다항식})\times(a+b)^n$`,
        r`$(1+x)^m(1+x)^n$처럼 두 이항식의 곱`,
        r`계수 조건으로 상수 $a$를 구한다`
      ],
      trap: r`$(x-1)^5$의 일반항 $\,{}_5\mathrm C_r\,x^{5-r}(-1)^r$에서 $x^1$은 $r=4$, $x^3$은 $r=2$다. 지수 $5-r$로 $r$을 거꾸로 찾는다.`,
      practice: {
        q: r`$(x^2+1)(x-1)^5$의 전개식에서 $x^3$의 계수는?`,
        a: r`$15$`,
        how: r`$x$의 계수 $5$, $x^3$의 계수 $10$.`,
        check: 'bt-product', value: '15'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-pascal', group: 'sum', key: '이웃 둘의 합',
      title: '파스칼의 삼각형: 위의 이웃한 두 수를 더하면 아래 수',
      aka: ['파스칼의 삼각형', 'ₙCᵣ = ₙ₋₁Cᵣ₋₁ + ₙ₋₁Cᵣ', '대각선 합'],
      figure: 'pascal',
      rule: r`$\,{}_n\mathrm C_r={}_{n-1}\mathrm C_{r-1}+{}_{n-1}\mathrm C_r$이다. 이것을 거듭 쓰면 대각선을 따라 더한 합이 꺾인 자리의 수 하나가 된다.`,
      ruleTex: r`{}_n\mathrm C_r={}_{n-1}\mathrm C_{r-1}+{}_{n-1}\mathrm C_r`,
      why: r`$n$개 중 $r$개를 고를 때, 특정한 하나를 고르면 나머지에서 $r-1$개, 안 고르면 나머지에서 $r$개를 고른다.`,
      signals: [
        r`이항계수 여러 개를 더한 식`,
        r`아래 첨자와 위 첨자가 하나씩 함께 커진다`,
        r`파스칼의 삼각형 그림이 주어졌다`
      ],
      trap: r`합의 첫 항을 바꿔 써야 시작된다. $\,{}_3\mathrm C_0={}_4\mathrm C_0$으로 바꾸면 $\,{}_4\mathrm C_0+{}_4\mathrm C_1={}_5\mathrm C_1$로 차례로 합쳐진다.`,
      practice: {
        q: r`$\,{}_3\mathrm C_0+{}_4\mathrm C_1+{}_5\mathrm C_2+{}_6\mathrm C_3+{}_7\mathrm C_4$의 값은?`,
        a: r`$70$`,
        how: r`$\,{}_3\mathrm C_0={}_4\mathrm C_0$로 바꿔 차례로 합치면 $\,{}_8\mathrm C_4$.`,
        check: 'bt-pascal', value: '70'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-sum', group: 'sum', key: '합 2ⁿ · 반은 2ⁿ⁻¹',
      title: '이항계수의 합은 2ⁿ, 홀수 번째만 더하면 2ⁿ⁻¹',
      aka: ['이항계수의 합', '부분집합의 개수', '대칭 ₙCᵣ = ₙCₙ₋ᵣ'],
      rule: r`$\,{}_n\mathrm C_0+{}_n\mathrm C_1+\cdots+{}_n\mathrm C_n=2^n$이다. 짝수 번째끼리, 홀수 번째끼리의 합은 각각 $2^{n-1}$이다. $\,{}_n\mathrm C_r={}_n\mathrm C_{n-r}$이라 $n$이 홀수이면 앞 절반의 합이 $2^{n-1}$이다.`,
      ruleTex: r`\sum_{r=0}^{n}{}_n\mathrm C_r=2^n`,
      why: r`$(1+x)^n$에 $x=1$을 넣으면 $2^n$, $x=-1$을 넣으면 $0$이다. 두 식을 더하고 빼면 짝수 번째 합과 홀수 번째 합이 같다.`,
      signals: [
        r`$\,{}_n\mathrm C_1+{}_n\mathrm C_2+\cdots$의 값`,
        r`"부분집합의 개수"`,
        r`합이 $2^k$보다 크거나 작다는 조건`
      ],
      trap: r`$\,{}_{11}\mathrm C_1+\cdots+{}_{11}\mathrm C_5$에는 $\,{}_{11}\mathrm C_0$이 빠져 있다. 앞 절반 $2^{10}$에서 $1$을 뺀다.`,
      practice: {
        q: r`$\,{}_{11}\mathrm C_1+{}_{11}\mathrm C_2+{}_{11}\mathrm C_3+{}_{11}\mathrm C_4+{}_{11}\mathrm C_5$의 값은?`,
        a: r`$1023$`,
        how: r`대칭이라 $\,{}_{11}\mathrm C_0+\cdots+{}_{11}\mathrm C_5=2^{10}$, 여기서 $1$을 뺀다.`,
        check: 'bt-sum', value: '1023'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-plug', group: 'sum', key: 'x = 1, x = −1',
      title: '계수의 합은 x = 1, 짝수 차수 계수의 합은 두 값의 평균',
      aka: ['계수의 합', '수 대입', 'f(1), f(−1)'],
      rule: r`$f(x)=a_0+a_1x+\cdots+a_nx^n$이면 $a_0+a_1+\cdots+a_n=f(1)$이다. 짝수 차수 계수의 합은 $\frac{f(1)+f(-1)}2$, 홀수 차수 계수의 합은 $\frac{f(1)-f(-1)}2$이다.`,
      ruleTex: r`a_0+a_2+a_4+\cdots=\frac{f(1)+f(-1)}{2}`,
      why: r`$x=-1$을 넣으면 홀수 차수 항의 부호만 바뀐다. $f(1)$과 더하면 홀수 차수 항이 지워지고 짝수 차수 항이 두 번 남는다.`,
      signals: [
        r`"$(2x-1)^5=a_0+a_1x+\cdots+a_5x^5$일 때"`,
        r`$a_0+a_2+a_4$, $a_1+a_3+a_5$`,
        r`전개하기에는 차수가 크다`
      ],
      trap: r`$f(0)=a_0$도 함께 쓴다. '$a_1+a_2+\cdots+a_n$'처럼 상수항이 빠진 합이면 $f(1)-f(0)$이다.`,
      practice: {
        q: r`$(2x-1)^5=a_0+a_1x+a_2x^2+\cdots+a_5x^5$일 때, $a_0+a_2+a_4$의 값은?`,
        a: r`$-121$`,
        how: r`$f(1)=1$, $f(-1)=-243$, 평균.`,
        check: 'bt-plug', value: '-121'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-remainder', group: 'sum', key: '(10 + 1)ⁿ으로 쪼갠다',
      title: '큰 거듭제곱의 나머지는 (나누는 수의 배수 ± 1)ⁿ으로 쪼갠다',
      aka: ['나머지 구하기', '끝 두 자리', '이항정리 활용'],
      rule: r`$11^{11}$을 $100$으로 나눈 나머지는 $(10+1)^{11}$로 전개해, $10^2$ 이상이 곱해진 항을 버리고 남은 항만 더한다.`,
      ruleTex: r`\begin{gathered}(10+1)^{11}=1+{}_{11}\mathrm C_1\cdot10\\ +(100\text{의 배수})\end{gathered}`,
      why: r`$r\ge2$인 항에는 $10^r$이 곱해져 $100$의 배수다. 나머지에 영향을 주는 것은 앞의 몇 항뿐이다.`,
      signals: [
        r`"$\cdots$을 $100$으로 나눈 나머지", "끝 두 자리 수"`,
        r`밑이 $10$의 배수 $\pm1$에 가깝다($9$, $11$, $99$, $101$)`,
        r`$3^{25}$을 $8$로 나눈 나머지처럼 $9=8+1$을 만들 수 있다`
      ],
      trap: r`$(10-1)^n$이면 부호가 번갈아 나온다. 남은 항의 합이 음수가 되면 나누는 수를 더해 $0$ 이상으로 맞춘다.`,
      practice: {
        q: r`$11^{11}$을 $100$으로 나눈 나머지는?`,
        a: r`$11$`,
        how: r`$1+11\times10=111$, $100$으로 나눈 나머지.`,
        check: 'bt-remainder', value: '11'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-beyond-derivative', group: 'beyond', key: '미분하고 x = 1',
      beyond: { from: '미적분Ⅰ 다항함수의 미분' },
      title: 'r·ₙCᵣ의 합은 (1 + x)ⁿ을 미분하고 x = 1을 넣는다',
      aka: ['미분 이용', 'r·ₙCᵣ = n·ₙ₋₁Cᵣ₋₁', 'n·2ⁿ⁻¹'],
      rule: r`$(1+x)^n=\sum{}_n\mathrm C_r\,x^r$의 양변을 미분하면 $n(1+x)^{n-1}=\sum r\,{}_n\mathrm C_r\,x^{r-1}$이다. $x=1$을 넣으면 $\sum r\,{}_n\mathrm C_r=n\cdot2^{n-1}$이다.`,
      ruleTex: r`\sum_{r=1}^{n}r\,{}_n\mathrm C_r=n\cdot2^{n-1}`,
      why: r`미분하면 $x^r$의 계수에 지수 $r$이 내려와 곱해진다. 원하던 $r\,{}_n\mathrm C_r$이 계수로 나오고, $x=1$이 그 계수를 모두 더한다.`,
      signals: [
        r`$\sum r\,{}_n\mathrm C_r$, $1\cdot{}_n\mathrm C_1+2\cdot{}_n\mathrm C_2+\cdots$`,
        r`부분집합 원소 개수의 총합`,
        r`이항분포의 평균 $np$가 왜 그런지 확인하고 싶다`
      ],
      trap: r`$\sum r^2\,{}_n\mathrm C_r$은 한 번 더 미분하기 전에 $x$를 곱해야 한다. $x\cdot\frac{d}{dx}$를 두 번 써서 $n(n+1)2^{n-2}$이다.`,
      textbook: r`$r\,{}_n\mathrm C_r=n\,{}_{n-1}\mathrm C_{r-1}$을 쓴다. ($n$명 중 $r$명을 뽑고 그중 대표 $1$명 $=$ 대표를 먼저 뽑고 나머지 $r-1$명.) 그러면 $\sum r\,{}_{10}\mathrm C_r=10\sum{}_9\mathrm C_{r-1}=10\cdot2^9$이다.`,
      practice: {
        q: r`$\displaystyle\sum_{r=1}^{10}r\times{}_{10}\mathrm C_r$의 값은?`,
        a: r`$5120$`,
        how: r`$10\times2^9$.`,
        check: 'bt-beyond-derivative', value: '5120'
      },
      standard: '[12확통01-03]'
    },
    {
      id: 'bt-beyond-square', group: 'beyond', key: '제곱의 합 = ₂ₙCₙ',
      beyond: { from: '학원·인강 지름길 · 방데르몽드 항등식' },
      title: '이항계수의 제곱의 합은 ₂ₙCₙ 하나',
      aka: ['방데르몽드 항등식', '(1 + x)ⁿ(1 + x)ⁿ', '계수 비교'],
      rule: r`$({}_n\mathrm C_0)^2+({}_n\mathrm C_1)^2+\cdots+({}_n\mathrm C_n)^2={}_{2n}\mathrm C_n$이다. 더 일반적으로 $\sum_k{}_m\mathrm C_k\,{}_n\mathrm C_{r-k}={}_{m+n}\mathrm C_r$이다.`,
      ruleTex: r`\sum_{k=0}^{n}({}_n\mathrm C_k)^2={}_{2n}\mathrm C_n`,
      why: r`남자 $n$명, 여자 $n$명 중 $n$명을 뽑을 때 남자를 $k$명 뽑는 방법은 $\,{}_n\mathrm C_k\,{}_n\mathrm C_{n-k}=({}_n\mathrm C_k)^2$이다. $k$에 대해 모두 더하면 $2n$명 중 $n$명을 뽑는 수다.`,
      signals: [
        r`이항계수의 제곱의 합`,
        r`$\,{}_m\mathrm C_0\,{}_n\mathrm C_r+{}_m\mathrm C_1\,{}_n\mathrm C_{r-1}+\cdots$`,
        r`두 모둠에서 합쳐 몇 명을 뽑는다`
      ],
      trap: r`제곱의 합 $\,{}_{2n}\mathrm C_n$과 합의 제곱 $(2^n)^2$을 헷갈리지 않는다. $n=5$이면 $252$와 $1024$다.`,
      textbook: r`$(1+x)^5(1+x)^5=(1+x)^{10}$에서 양변의 $x^5$의 계수를 비교한다. 왼쪽은 $\,{}_5\mathrm C_k\,{}_5\mathrm C_{5-k}$의 합, 오른쪽은 $\,{}_{10}\mathrm C_5$다.`,
      practice: {
        q: r`$({}_5\mathrm C_0)^2+({}_5\mathrm C_1)^2+({}_5\mathrm C_2)^2+({}_5\mathrm C_3)^2+({}_5\mathrm C_4)^2+({}_5\mathrm C_5)^2$의 값은?`,
        a: r`$252$`,
        how: r`$\,{}_{10}\mathrm C_5$.`,
        check: 'bt-beyond-square', value: '252'
      },
      standard: '[12확통01-03]'
    }
  ],
  quick: [
    { title: r`특정한 항`, line: r`일반항의 $x$ 지수를 $r$의 식으로 놓는다.` },
    { title: r`곱의 전개`, line: r`짧은 쪽 항을 기준으로 짝을 모은다.` },
    { title: r`이항계수 여러 개의 합`, line: r`파스칼의 삼각형으로 이웃끼리 합친다.` },
    { title: r`$\,{}_n\mathrm C_r$를 모두 더한다`, line: r`$2^n$, 반만 더하면 $2^{n-1}$.` },
    { title: r`$a_0+a_2+\cdots$`, line: r`$f(1)$과 $f(-1)$의 평균.` },
    { title: r`큰 거듭제곱의 나머지`, line: r`(배수 $\pm1$)$^n$으로 쪼갠다.` }
  ]
};
