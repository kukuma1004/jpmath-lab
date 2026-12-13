/* 수학 풀이 지침서 · 2부 미적분Ⅰ · 7단원 「정적분의 성질과 넓이」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-calc-integral.test.mjs 가 다시 계산한다.
   - 범위: [12미적Ⅰ-03-01]~[12미적Ⅰ-03-05]. 넓이의 비율 공식(1/6, 1/12 …)은 8단원에서 다룬다. */
const r = String.raw;

export const chapter = {
  id: 'calc-integral',
  part: { no: 2, name: '미적분Ⅰ' },
  no: 7,
  title: '정적분의 성질과 넓이',
  description: '수능 미적분Ⅰ 정적분의 성질과 넓이: 부정적분과 적분상수, 미분과 적분의 순서, 구간 나누기, 대칭 구간의 적분, 삼차함수를 대칭 중심에서 적분하기, 절댓값의 적분, 두 곡선 사이의 넓이, 정적분과 넓이의 차이, 넓이가 같을 조건을 그림과 이유, 연습 문제로 정리했습니다. 교과서 밖 지름길로 치환적분, 부분적분, 평균 높이도 실었습니다.',
  searchHint: '정적분, 넓이, 대칭 구간',
  lead: r`정적분은 **부호가 있는 넓이**다. $x$축 위는 더하고 아래는 뺀다. 이 한 문장에서 대칭 구간의 지움, 절댓값의 나눔, "넓이가 같다 = 정적분이 0"이 모두 나온다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`부정적분의 뜻 [12미적Ⅰ-03-01], 다항함수의 부정적분 [12미적Ⅰ-03-02], 정적분의 개념과 성질 [12미적Ⅰ-03-03], 부정적분과 정적분의 관계 [12미적Ⅰ-03-04], 넓이 [12미적Ⅰ-03-05]. 적분으로 정의된 함수는 9단원, 넓이의 비율 공식은 8단원에서 다룬다.`
    },
    {
      tag: '지금까지',
      text: r`2024 수능 8번은 항등식 $xf(x)-f(x)=3x^4-3x$에서 삼차함수 $f$를 정한 뒤, 대칭 구간 $[-2,\ 2]$에서 홀수 차 항이 지워지는 것을 쓰게 했다.`,
      links: [{ href: '../../수능문제/미적분1/2024수능8번_탐구실.html', label: '2024 수능 8번 탐구실' }]
    },
    {
      tag: '2028 예시',
      text: r`예시문항 8번이 [12미적Ⅰ-03-04], 17번이 [12미적Ⅰ-03-05], 20번이 [12미적Ⅰ-03-03], 23번이 [12미적Ⅰ-03-02] 문항이다. 넓이 문항 17번의 출제 의도에는 "그래프의 개형과 문제 상황을 정확하게 파악"이 들어 있다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`적분하기 전에 구간을 본다. 대칭이면 홀수 차 항을 지우고, 근이 구간 안에 있으면 그 점에서 나눈다. 넓이를 물으면 위 함수에서 아래 함수를 빼는지 확인한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`예시문항 네 문항이 적분 성취기준에 걸려 있어 비중이 큰 영역으로 보인다. 넓이 문항은 식 계산보다 개형을 그려 구간을 나누는 판단이 중심이 될 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'indefinite', title: '부정적분', lead: r`부정적분은 "미분해서 $f$가 되는 함수 전체"다. 하나를 고르려면 함숫값 조건이 하나 필요하다.` },
    { id: 'definite', title: '정적분의 성질', lead: r`정적분은 구간을 나누고 붙일 수 있고, 대칭이면 반이 지워진다.` },
    { id: 'area', title: '넓이', lead: r`넓이는 늘 양수다. 정적분과 같아지려면 구간에서 위아래가 바뀌지 않아야 한다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`미적분Ⅱ의 치환적분과 부분적분을 빌리면 전개하지 않거나 $f$의 식을 몰라도 정적분이 나온다. 정적분을 평균 높이로 읽는 눈도 함께 둔다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'antiderivative-constant', group: 'indefinite', key: '+ C',
      title: '부정적분과 적분상수',
      aka: ['부정적분', '적분상수', '도함수가 주어질 때'],
      figure: 'antiderivative',
      rule: r`$F'(x)=f(x)$이면 $\int f(x)\,dx=F(x)+C$다. 도함수만으로는 그래프를 위아래로 옮긴 것들 가운데 무엇인지 모른다. 함숫값 하나가 $C$를 정한다.`,
      ruleTex: r`\begin{gathered}\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\\ (n=0,1,2,\cdots)\end{gathered}`,
      why: r`상수를 미분하면 $0$이다. 그래서 도함수가 같은 두 함수는 상수만큼 차이 난다. 그래프로는 모양이 같고 높이만 다른 곡선들이다.`,
      signals: [
        r`"$f'(x)=\cdots$이고 $f(1)=3$일 때"`,
        r`곡선 위 점에서의 접선 기울기가 주어진다`,
        r`부정적분 결과에 상수를 정할 조건이 따로 있다`
      ],
      trap: r`$C$를 빼먹으면 답이 상수만큼 틀린다. 조건이 $f(0)$이 아닐 때 특히 주의한다.`,
      practice: {
        q: r`$f'(x)=6x^2-2x+1$이고 $f(1)=3$일 때, $f(2)$의 값은?`,
        a: r`$15$`,
        how: r`$f(x)=2x^3-x^2+x+C$, $f(1)=2+C=3$에서 $C=1$. $f(2)=16-4+2+1$.`,
        check: 'antiderivative-constant', value: '15'
      },
      standard: '[12미적Ⅰ-03-02]'
    },
    {
      id: 'differentiate-integrate', group: 'indefinite', key: '순서',
      title: '미분과 적분의 순서',
      aka: ['미분 후 적분', '적분 후 미분', '부정적분의 뜻'],
      rule: r`적분한 뒤 미분하면 그대로 돌아온다. 미분한 뒤 적분하면 상수 $C$가 붙는다.`,
      ruleTex: r`\begin{gathered}\frac{d}{dx}\int f(x)\,dx=f(x)\\ \int\Big\{\frac{d}{dx}f(x)\Big\}dx=f(x)+C\end{gathered}`,
      why: r`$\int f\,dx=F+C$를 미분하면 $C$가 사라져 $f$. 거꾸로 $f$를 미분하는 순간 상수항 정보가 지워지므로 적분해도 되살아나지 않는다.`,
      signals: [
        r`$\frac{d}{dx}\int\cdots$ 또는 $\int\frac{d}{dx}\cdots$`,
        r`<보기>에서 "같다/다르다"를 묻는다`,
        r`복잡한 식을 미분·적분하라고 한다(계산하지 않아도 된다)`
      ],
      trap: r`$\int\{\frac{d}{dx}f(x)\}dx$에 $C$를 붙이지 않으면 "같다"로 잘못 고른다. 식을 전개하지 말고 순서만 본다.`,
      practice: {
        q: r`$F(x)=\int\Big\{\frac{d}{dx}(x^3-2x)\Big\}dx$이고 $F(0)=1$일 때, $F(2)$의 값은?`,
        a: r`$5$`,
        how: r`$F(x)=x^3-2x+C$, $F(0)=C=1$. $F(2)=8-4+1$.`,
        check: 'differentiate-integrate', value: '5'
      },
      standard: '[12미적Ⅰ-03-01]'
    },
    {
      id: 'split-interval', group: 'definite', key: '∫ₐᵇ + ∫ᵇᶜ',
      title: '구간을 나누고 붙이기',
      aka: ['정적분의 성질', '위끝과 아래끝', '구간 합치기'],
      rule: r`정적분은 구간을 이어 붙일 수 있고, 위끝과 아래끝을 바꾸면 부호가 바뀐다. 주어진 적분 몇 개를 더하고 빼서 원하는 구간을 만든다.`,
      ruleTex: r`\begin{gathered}\int_a^b f+\int_b^c f=\int_a^c f\\ \int_b^a f=-\int_a^b f\end{gathered}`,
      why: r`부호가 있는 넓이를 조각내어 더한 것과 한 번에 잰 것은 같다. 방향을 거꾸로 재면 부호가 반대다.`,
      signals: [
        r`구간이 겹치는 정적분 값이 여러 개 주어진다`,
        r`$f$의 식 없이 정적분 값만 있다`,
        r`$\int_1^0$처럼 위끝이 더 작다`
      ],
      trap: r`겹치는 구간을 두 번 세거나 빼먹기 쉽다. 수직선에 구간을 그어 놓고 색으로 칠한다.`,
      practice: {
        q: r`$\int_0^2 f(x)\,dx=4$, $\int_1^3 f(x)\,dx=6$, $\int_1^2 f(x)\,dx=1$일 때, $\int_0^3 f(x)\,dx$의 값은?`,
        a: r`$9$`,
        how: r`$\int_2^3 f=\int_1^3 f-\int_1^2 f=5$. $\int_0^3 f=\int_0^2 f+\int_2^3 f=4+5$.`,
        check: 'split-interval', value: '9'
      },
      standard: '[12미적Ⅰ-03-03]'
    },
    {
      id: 'symmetric-interval', group: 'definite', key: '홀수 차 → 0',
      title: '대칭 구간의 적분',
      aka: ['대칭 구간', '홀수 차 항', '짝수 차 항', '-a부터 a까지'],
      figure: 'symmetric',
      rule: r`구간 $[-a,\ a]$에서 적분하면 홀수 차 항은 $0$이 되고, 짝수 차 항(상수항 포함)은 $[0,\ a]$에서 적분한 값의 2배가 된다.`,
      ruleTex: r`\begin{gathered}\int_{-a}^{a}x^{\text{홀수}}\,dx=0\\ \int_{-a}^{a}x^{\text{짝수}}\,dx=2\int_0^a x^{\text{짝수}}\,dx\end{gathered}`,
      why: r`$y=x^3$처럼 원점 대칭인 그래프는 왼쪽 넓이가 $x$축 아래, 오른쪽이 위에 같은 크기로 있어 지워진다. $y=x^2$처럼 $y$축 대칭이면 양쪽이 같다.`,
      signals: [
        r`$\int_{-2}^{2}$, $\int_{-1}^{1}$`,
        r`$f(-x)=-f(x)$ 또는 $f(-x)=f(x)$가 주어진다`,
        r`항이 많아 그대로 적분하기 번거롭다`
      ],
      trap: r`상수항은 짝수 차($x^0$)다. 지워지지 않고 $2a$배가 된다.`,
      practice: {
        q: r`$\int_{-1}^{1}(5x^4+4x^3+3x^2+2x+1)\,dx$의 값은?`,
        a: r`$6$`,
        how: r`홀수 차 $4x^3,\ 2x$는 지워진다. $2\int_0^1(5x^4+3x^2+1)\,dx=2(1+1+1)$.`,
        check: 'symmetric-interval', value: '6'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'cubic-center', group: 'definite', key: '2h · f(m)',
      title: '삼차함수를 대칭 중심에서 양쪽으로 적분하기',
      aka: ['삼차함수의 정적분', '대칭 중심', '평균 높이'],
      figure: 'cubicCenter',
      rule: r`삼차함수 $f$의 대칭 중심의 $x$좌표가 $m$이면, $m$을 가운데 둔 구간에서의 정적분은 (구간의 길이)×$f(m)$이다.`,
      ruleTex: r`\int_{m-h}^{m+h}f(x)\,dx=2h\,f(m)`,
      why: r`$t=x-m$으로 옮기면 $f(m+t)-f(m)$은 $t$의 홀수 차 항만 남는다(8단원). 대칭 구간에서 그 부분이 지워지고 상수 $f(m)$만 남는다.`,
      signals: [
        r`삼차함수를 $[0,\ 2]$, $[1,\ 3]$처럼 짧은 구간에서 적분한다`,
        r`구간의 가운데가 $-\frac{b}{3a}$와 같다`,
        r`"대칭 구간에 남는 항"을 옮긴 구간에서 쓴다`
      ],
      trap: r`구간의 가운데가 대칭 중심과 다르면 쓸 수 없다. 이차함수에는 이 성질이 없다(꼭짓점 기준 대칭은 선대칭이라 지워지지 않는다).`,
      practice: {
        q: r`$\int_0^2(x^3-3x^2+2x+5)\,dx$의 값은?`,
        a: r`$10$`,
        how: r`대칭 중심 $m=1$이 구간 $[0,\ 2]$의 가운데다. $f(1)=5$이므로 $2\times5$.`,
        check: 'cubic-center', value: '10'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'abs-integral', group: 'definite', key: '근에서 나눈다',
      title: '절댓값이 있는 정적분',
      aka: ['절댓값 적분', '|f(x)|의 정적분', '구간 나누기'],
      figure: 'absIntegral',
      rule: r`$\int_a^b|f(x)|\,dx$는 구간 안의 $f$의 근에서 구간을 나누고, 음수인 조각에는 $-f$를 적분한다.`,
      ruleTex: r`\int_a^b|f|\,dx=\int_{f\ge0}f\,dx-\int_{f<0}f\,dx`,
      why: r`$|f|$는 $x$축 아래를 위로 접어 올린 그래프다. 접힌 조각은 원래 정적분에서 음수였으므로 부호를 뒤집어 더한다.`,
      signals: [
        r`적분 안에 절댓값이 있다`,
        r`구간 안에 근이 있다`,
        r`"넓이"를 정적분으로 쓰라고 한다`
      ],
      trap: r`$\left|\int_a^b f\,dx\right|$와 $\int_a^b|f|\,dx$는 다르다. 앞은 지워지고 남은 크기, 뒤는 지우지 않고 더한 넓이다.`,
      practice: {
        q: r`$\int_0^3|x^2-2x|\,dx$의 값은?`,
        a: r`$\frac{8}{3}$`,
        how: r`근 $0,\ 2$에서 나눈다. $\int_0^2(2x-x^2)\,dx=\frac43$, $\int_2^3(x^2-2x)\,dx=\frac43$.`,
        check: 'abs-integral', value: '8/3'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'area-between', group: 'area', key: '위 − 아래',
      title: '두 곡선 사이의 넓이',
      aka: ['두 곡선 사이', '넓이', '교점에서 나누기'],
      figure: 'areaBetween',
      rule: r`두 곡선 사이의 넓이는 교점에서 구간을 나누고, 각 조각에서 (위 함수)−(아래 함수)를 적분해 더한다. 차함수 $h=f-g$로 쓰면 $\int|h|\,dx$다.`,
      ruleTex: r`S=\int_a^b|f(x)-g(x)|\,dx`,
      why: r`세로로 자른 막대의 길이가 위아래 차이다. 위아래가 바뀌는 교점에서 막대의 방향이 뒤집히므로 그 점에서 나눈다.`,
      signals: [
        r`"두 곡선으로 둘러싸인 부분의 넓이"`,
        r`교점이 세 개 이상이다`,
        r`곡선과 접선 사이의 넓이(8단원 비율로 빠르게)`
      ],
      trap: r`교점 사이마다 위아래가 같다고 단정하지 않는다. 차함수의 부호로 확인한다. 이차·삼차의 단순한 모양이면 8단원의 비율 공식이 더 빠르다.`,
      practice: {
        q: r`두 곡선 $y=x^3$, $y=x$로 둘러싸인 부분의 넓이는?`,
        a: r`$\frac{1}{2}$`,
        how: r`교점 $x=-1,\ 0,\ 1$. 원점 대칭이라 $2\int_0^1(x-x^3)\,dx=2\left(\frac12-\frac14\right)$.`,
        check: 'area-between', value: '1/2'
      },
      standard: '[12미적Ⅰ-03-05]'
    },
    {
      id: 'signed-vs-area', group: 'area', key: '정적분 ≠ 넓이',
      title: '정적분과 넓이의 차이',
      aka: ['정적분과 넓이', '부호 있는 넓이', 'x축 아래 넓이'],
      rule: r`$\int_a^b f(x)\,dx$는 ($x$축 위 넓이)−($x$축 아래 넓이)다. 넓이는 둘을 더한다. 구간에서 $f\ge0$이면 둘이 같고, $f\le0$이면 부호만 다르다.`,
      ruleTex: r`\begin{gathered}\int_a^b f\,dx=S_{\text{위}}-S_{\text{아래}}\\ S=S_{\text{위}}+S_{\text{아래}}\end{gathered}`,
      why: r`정적분은 높이 $f(x)$를 부호 그대로 더한 것이다. $x$축 아래의 막대는 음수로 들어간다.`,
      signals: [
        r`"정적분의 값"과 "넓이"가 함께 나온다`,
        r`정적분 값이 $0$인데 넓이를 묻는다`,
        r`그래프가 구간 안에서 $x$축을 지난다`
      ],
      trap: r`정적분이 $0$이라고 그래프가 $x$축과 붙어 있는 것은 아니다. 위아래 넓이가 같다는 뜻이다.`,
      practice: {
        q: r`곡선 $y=x^2-4x+3$과 $x$축 및 두 직선 $x=0$, $x=3$으로 둘러싸인 부분의 넓이를 $S$, $\int_0^3(x^2-4x+3)\,dx=I$라 할 때 $S$와 $I$는?`,
        a: r`$S=\frac{8}{3}$, $I=0$`,
        how: r`$[0,\ 1]$에서 위 넓이 $\frac43$, $[1,\ 3]$에서 아래 넓이 $\frac43$. 더하면 $S$, 빼면 $I$.`,
        check: 'signed-vs-area', value: '8/3,0'
      },
      standard: '[12미적Ⅰ-03-05]'
    },
    {
      id: 'equal-areas', group: 'area', key: '넓이가 같다 ⇔ ∫ = 0',
      title: '두 넓이가 같을 조건',
      aka: ['넓이가 같다', '정적분이 0', '넓이의 비교'],
      figure: 'equalAreas',
      rule: r`$x$축 위의 조각과 아래의 조각의 넓이가 같다는 조건은, 두 조각을 이은 구간 전체에서 정적분이 $0$이라는 식으로 바꾼다.`,
      ruleTex: r`S_1=S_2\iff \int_a^c f(x)\,dx=0`,
      why: r`정적분은 위 넓이에서 아래 넓이를 뺀 값이다. 둘이 같으면 차가 $0$이다. 근을 몰라도 식 하나로 끝난다.`,
      signals: [
        r`"두 부분의 넓이가 서로 같을 때"`,
        r`넓이 조건으로 끝점이나 계수를 찾는다`,
        r`근을 구하기 번거롭다`
      ],
      trap: r`넓이 $S_1$, $S_2$를 각각 계산해 같다고 놓으면 근이 필요해 길어진다. 두 조각이 $x$축의 반대쪽에 있는지만 확인하고 정적분 하나로 쓴다.`,
      practice: {
        q: r`곡선 $y=x^2-2x$와 $x$축으로 둘러싸인 부분의 넓이가, 이 곡선과 $x$축 및 직선 $x=k\ (k>2)$로 둘러싸인 부분의 넓이와 같을 때 $k$의 값은?`,
        a: r`$3$`,
        how: r`$\int_0^k(x^2-2x)\,dx=\frac{k^3}{3}-k^2=0$에서 $k=3$.`,
        check: 'equal-areas', value: '3'
      },
      standard: '[12미적Ⅰ-03-05]'
    },
    {
      id: 'int-beyond-sub', group: 'beyond', key: '(ax+b)ⁿ 통째로',
      beyond: { from: '미적분Ⅱ 치환적분' },
      title: '(ax + b)ⁿ은 전개하지 않고 덩어리째 적분한 뒤 a(n + 1)로 나눈다',
      aka: ['치환적분', '일차식의 거듭제곱 적분', '전개 없이 적분'],
      rule: r`$\int(ax+b)^n\,dx=\frac{(ax+b)^{n+1}}{a(n+1)}+C$이다. 괄호를 한 덩어리로 적분하고, 괄호 안 $x$의 계수 $a$로 한 번 더 나눈다.`,
      ruleTex: r`\int(ax+b)^n\,dx=\frac{(ax+b)^{n+1}}{a(n+1)}+C`,
      why: r`오른쪽을 미분하면 $\frac{(n+1)(ax+b)^n\cdot a}{a(n+1)}=(ax+b)^n$이다. 미분할 때 곱해지는 $a$를 미리 나누어 둔 것이다.`,
      signals: [
        r`$(2x-5)^3$, $(x-1)^4$처럼 일차식의 거듭제곱`,
        r`적분 구간의 끝에서 괄호 안이 $\pm1$, $0$처럼 쉬운 수`,
        r`전개하면 계산이 길다`
      ],
      trap: r`$a$로 나누는 것을 잊기 쉽다. 괄호 안이 이차식 이상이면 이 꼴로 바로 적분할 수 없다.`,
      textbook: r`전개한 뒤 적분한다. $(2x-5)^3=8x^3-60x^2+150x-125$이므로 $\left[2x^4-20x^3+75x^2-125x\right]_2^4=-68-(-78)=10$.`,
      practice: {
        q: r`$\displaystyle\int_2^4(2x-5)^3\,dx$의 값은?`,
        a: r`$10$`,
        how: r`$\left[\frac{(2x-5)^4}{8}\right]_2^4=\frac{81-1}{8}$.`,
        check: 'int-beyond-sub', value: '10'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'int-beyond-parts', group: 'beyond', key: '∫xf′ = [xf] − ∫f',
      beyond: { from: '미적분Ⅱ 부분적분' },
      title: 'f의 식을 몰라도 ∫x f′(x) dx는 [x f(x)] − ∫f(x) dx로 구한다',
      aka: ['부분적분', 'x f′(x)의 적분', '곱의 미분을 거꾸로'],
      rule: r`$\int_a^b xf'(x)\,dx=\big[xf(x)\big]_a^b-\int_a^b f(x)\,dx$이다. $f$의 식을 몰라도 끝값과 $\int f$만 알면 된다.`,
      ruleTex: r`\begin{gathered}\int_a^b xf'(x)\,dx\\ =\big[xf(x)\big]_a^b-\int_a^b f(x)\,dx\end{gathered}`,
      why: r`곱의 미분 $\{xf(x)\}'=f(x)+xf'(x)$의 양변을 $a$부터 $b$까지 적분하고 옮긴 것이다. 곱의 미분은 미적분Ⅰ에 있으니 교과서 안에서도 이 식을 만들 수 있다.`,
      signals: [
        r`$\int xf'(x)\,dx$`,
        r`$f$의 식은 없고 $f(1)$과 $\int f$만 주어진다`,
        r`곱의 미분이 보이는 적분`
      ],
      trap: r`끝값은 $xf(x)$이지 $f(x)$가 아니다. $\big[xf(x)\big]_0^1=1\cdot f(1)-0\cdot f(0)=f(1)$이다.`,
      textbook: r`$\{xf(x)\}'=f(x)+xf'(x)$를 $0$부터 $1$까지 적분하면 $f(1)=\int_0^1 f(x)\,dx+\int_0^1 xf'(x)\,dx$이므로 $3=1+\int_0^1xf'(x)\,dx$.`,
      practice: {
        q: r`다항함수 $f(x)$가 $f(1)=3$, $\displaystyle\int_0^1 f(x)\,dx=1$을 만족시킬 때, $\displaystyle\int_0^1 xf'(x)\,dx$의 값은?`,
        a: r`$2$`,
        how: r`$\big[xf(x)\big]_0^1-\int_0^1f=3-1$.`,
        check: 'int-beyond-parts', value: '2'
      },
      standard: '[12미적Ⅰ-03-04]'
    },
    {
      id: 'int-beyond-mean', group: 'beyond', key: '평균 높이',
      beyond: { from: '대학 미적분 · 적분의 평균값 정리' },
      title: '정적분을 구간의 길이로 나누면 평균 높이이고, 그 높이를 실제로 갖는 점이 있다',
      aka: ['적분의 평균값 정리', '함수의 평균값', '넓이가 같은 직사각형'],
      rule: r`$\frac{1}{b-a}\int_a^b f(x)\,dx$를 $[a,b]$에서 $f$의 평균값(평균 높이)이라 한다. $f$가 연속이면 $f(c)$가 이 평균값과 같은 $c$가 $a$와 $b$ 사이에 있다.`,
      ruleTex: r`\int_a^b f(x)\,dx=(b-a)\,f(c)`,
      why: r`넓이를 밑변 $b-a$로 나누면 넓이가 같은 직사각형의 높이가 된다. 연속함수는 최솟값과 최댓값 사이의 모든 값을 가지니(사잇값 정리), 그 높이도 어딘가에서 갖는다.`,
      signals: [
        r`$\frac{1}{b-a}\int_a^b f(x)\,dx$ 꼴`,
        r`"넓이가 같은 직사각형의 높이"`,
        r`평균 기온, 평균 속도처럼 시간에 대한 평균`
      ],
      trap: r`부호가 있는 평균이라 그래프가 $x$축 아래에 있으면 음수가 된다. 넓이의 평균과 헷갈리지 않는다.`,
      textbook: r`정적분을 직접 계산해 구간의 길이로 나눈다. $\int_0^3x^2\,dx=9$이고 구간의 길이가 $3$이니 평균 높이는 $3$, $c^2=3$이다.`,
      practice: {
        q: r`함수 $f(x)=x^2$에 대하여 $\displaystyle\int_0^3 f(x)\,dx=3f(c)$를 만족시키는 $c$ ($0<c<3$)에 대하여 $c^2$의 값은?`,
        a: r`$3$`,
        how: r`평균 높이 $\frac{9}{3}=3$이 $f(c)=c^2$이다.`,
        check: 'int-beyond-mean', value: '3'
      },
      standard: '[12미적Ⅰ-03-03]'
    }
  ],
  quick: [
    { title: r`도함수와 함숫값 하나가 주어졌다`, line: r`부정적분하고 그 값으로 $C$를 정한다.` },
    { title: r`$\int\frac{d}{dx}$와 $\frac{d}{dx}\int$`, line: r`미분 먼저면 $+C$, 적분 먼저면 그대로.` },
    { title: r`정적분 값만 여러 개 있다`, line: r`수직선에 구간을 그어 더하고 뺀다.` },
    { title: r`$\int_{-a}^{a}$`, line: r`홀수 차 항을 지우고 짝수 차 항은 $2\int_0^a$.` },
    { title: r`삼차함수의 짧은 구간 적분`, line: r`구간의 가운데가 대칭 중심이면 (길이)×$f(m)$.` },
    { title: r`적분 안의 절댓값`, line: r`근에서 나누고 음수 조각은 부호를 뒤집는다.` },
    { title: r`두 곡선 사이의 넓이`, line: r`교점에서 나누고 위−아래. 단순한 모양이면 8단원 비율.` },
    { title: r`"넓이가 같다"`, line: r`이어진 구간 전체의 정적분이 $0$.` }
  ]
};
