/* 수학 풀이 지침서 · 1부 대수 · 3단원 「지수함수와 로그함수의 그래프」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-graph.test.mjs 가 다시 계산한다.
   - 범위: [12대수01-06], [12대수01-07]. 지수함수와 로그함수가 역함수 관계임을 그래프로 본다. */
const r = String.raw;

export const chapter = {
  id: 'alg-graph',
  part: { no: 1, name: '대수' },
  no: 3,
  title: '지수함수와 로그함수의 그래프',
  description: '수능 대수 지수함수와 로그함수의 그래프: 지나는 점과 점근선, 역함수와 y=x 대칭, 평행이동, 구간의 최대·최소, 밑에 따른 위치, 등차가 등비가 되는 좌표, 평행이동한 두 곡선 사이 넓이, 절댓값 그래프의 교점 개수, 감소함수와 역함수의 교점, 교과서 밖 지름길을 그림과 연습 문제로 정리했습니다.',
  searchHint: '지수함수, 로그함수, 그래프',
  lead: r`지수함수와 로그함수는 **한 곡선을 $y=x$에 비춘 짝**이다. 지나는 점 $(0,1)$과 $(1,0)$, 점근선 $y=0$과 $x=0$을 먼저 그리고, 평행이동한 만큼 함께 옮긴다. 증가·감소만 알면 최대·최소는 구간의 양 끝에서 나온다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`지수함수와 로그함수의 뜻 [12대수01-06], 그래프와 성질 [12대수01-07]. 고시는 두 함수가 역함수 관계임을 그래프로 확인하게 하고, 지나치게 복잡한 계산은 다루지 않는다고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`그래프 위의 점으로 삼각형·사각형을 만들고 넓이나 길이를 묻는 꼴이 중간 난도로 자주 나왔다. 두 곡선이 $y=x$에 대칭이거나 서로 평행이동한 관계임을 알아차리면 계산이 거의 없게 만든다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 10번이 [12대수01-07] 그래프 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`식을 받으면 점근선과 지나는 한 점부터 적는다. 두 곡선이 나오면 대칭인지, 평행이동인지 먼저 본다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`점들의 좌표가 등차·등비를 이루는 조건, 절댓값을 씌운 그래프와 직선의 교점 개수처럼 수열·함수 단원과 엮는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'shape', title: '기본 모양과 이동', lead: r`지나는 점, 점근선, 증가·감소. 이 셋이면 그래프가 정해진다.` },
    { id: 'use', title: '증가·감소와 좌표', lead: r`단조이니 최대·최소는 양 끝에서. 밑이 크면 더 가파르고, $x$가 등차이면 $y$는 등비다.` },
    { id: 'figure', title: '교점과 넓이', lead: r`평행이동은 넓이를 바꾸지 않고, 절댓값은 점근선을 경계로 바꾼다. 감소함수와 역함수의 교점은 조심한다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`미분을 빌리면 두 곡선이 언제 접하는지, 곡선이 왜 현보다 아래에 있는지 한 번에 보인다. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'graph-exp-basic', group: 'shape', key: '(0, 1) · y = 0',
      title: '지수함수는 (0, 1)을 지나고 x축에 다가간다',
      aka: ['지수함수의 그래프', '점근선', '밑이 1보다 작을 때'],
      figure: 'expBasic',
      rule: r`$y=a^x$는 늘 $(0,1)$을 지나고 $x$축($y=0$)이 점근선이다. 치역은 양수 전체다. $a>1$이면 증가, $0<a<1$이면 감소하고, $y=a^x$와 $y=\left(\frac1a\right)^x$는 $y$축에 대칭이다.`,
      ruleTex: r`\begin{gathered}a^0=1,\qquad a^x>0\\ \left(\tfrac1a\right)^x=a^{-x}\end{gathered}`,
      why: r`모든 양수 $a$에 대해 $a^0=1$이다. 양수를 거듭제곱하면 늘 양수라 $x$축에 닿지 않는다. $\left(\frac1a\right)^x=a^{-x}$는 $x$를 $-x$로 바꾼 것이니 $y$축 대칭이다.`,
      signals: [
        r`밑이 $\frac12$, $\frac13$처럼 $1$보다 작다`,
        r`"치역", "그래프가 지나는 사분면"`,
        r`$2^x$와 $\left(\frac12\right)^x$가 함께 나온다`
      ],
      trap: r`$0<a<1$이면 감소한다. 구간에서 최댓값은 **왼쪽 끝**에서 나온다.`,
      practice: {
        q: r`함수 $f(x)=\left(\frac13\right)^x$의 $-2\le x\le1$에서의 최댓값을 $M$, 최솟값을 $m$이라 할 때 $Mm$의 값은?`,
        a: r`$3$`,
        how: r`감소하므로 $M=f(-2)=9$, $m=f(1)=\frac13$.`,
        check: 'graph-exp-basic', value: '3'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-inverse', group: 'shape', key: 'y = x 대칭',
      title: '로그함수는 지수함수를 y = x에 비춘 것',
      aka: ['역함수', '역함수 관계', '(a, b)와 (b, a)'],
      figure: 'inverse',
      rule: r`$y=\log_a x$는 $y=a^x$의 역함수다. 그래서 그래프는 $y=x$에 대칭이고, $(p,q)$가 한쪽 위에 있으면 $(q,p)$가 다른 쪽 위에 있다. 지나는 점은 $(1,0)$, 점근선은 $y$축($x=0$)이다.`,
      ruleTex: r`\begin{gathered}(p,q)\ \text{가}\ y=a^x\ \text{위}\\ \iff(q,p)\ \text{가}\ y=\log_a x\ \text{위}\end{gathered}`,
      why: r`$q=a^p$와 $p=\log_a q$는 같은 문장이다. $x$와 $y$를 맞바꾸면 그래프는 $y=x$에 대해 뒤집힌다.`,
      signals: [
        r`$y=2^x$와 $y=\log_2x$가 한 그림에 있다`,
        r`두 점의 좌표가 서로 뒤바뀐 꼴`,
        r`선분이 직선 $y=x$와 수직이다`
      ],
      trap: r`$y=a^x$와 $y=\log_b x$처럼 밑이 다르면 대칭이 아니다. 밑부터 같은지 본다.`,
      practice: {
        q: r`곡선 $y=2^x$ 위의 점 $A$와 곡선 $y=\log_2x$ 위의 점 $B$가 직선 $y=x$에 대하여 대칭이다. 점 $A$의 $x$좌표가 $3$일 때 선분 $AB$의 길이는?`,
        a: r`$5\sqrt{2}$`,
        how: r`$A(3,8)$이면 $B(8,3)$. $\sqrt{5^2+5^2}$.`,
        check: 'graph-inverse', value: r`5\sqrt{2}`
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-transform', group: 'shape', key: '점근선이 따라간다',
      title: '평행이동하면 점근선과 지나는 점이 함께 옮겨진다',
      aka: ['평행이동', '점근선의 방정식', '지나는 점'],
      rule: r`$y=a^{x-m}+n$은 점근선 $y=n$, 지나는 점 $(m,\,1+n)$이다. $y=\log_a(x-m)+n$은 점근선 $x=m$, 지나는 점 $(m+1,\,n)$이다.`,
      ruleTex: r`\begin{gathered}y=a^{x-m}+n\\ \text{점근선}\ y=n,\ \ \text{점}\ (m,\,n+1)\\[4pt] y=\log_a(x-m)+n\\ \text{점근선}\ x=m,\ \ \text{점}\ (m+1,\,n)\end{gathered}`,
      why: r`$x$축 방향으로 $m$, $y$축 방향으로 $n$만큼 옮기면 곡선 위의 모든 점과 점근선이 똑같이 옮겨진다. 기준점 $(0,1)$, $(1,0)$만 옮기면 된다.`,
      signals: [
        r`"점근선이 $x=-3$", "점근선이 $y=2$"`,
        r`$y=\log_2(x+a)+b$의 $a$, $b$를 구한다`,
        r`그래프가 지나는 사분면을 묻는다`
      ],
      trap: r`$y=\log_a(x+3)$의 점근선은 $x=-3$이다. 괄호 안 부호와 반대로 옮긴다.`,
      practice: {
        q: r`함수 $y=\log_2(x+a)+b$의 그래프의 점근선이 직선 $x=-3$이고, 그래프가 점 $(1,5)$를 지날 때 $a+b$의 값은?`,
        a: r`$6$`,
        how: r`점근선 $x=-a=-3$에서 $a=3$. $\log_24+b=5$에서 $b=3$.`,
        check: 'graph-transform', value: '6'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-minmax', group: 'use', key: '양 끝 · 속부터',
      title: '최대·최소는 양 끝에서, 합성이면 속부터',
      aka: ['최댓값과 최솟값', '단조함수', '밑이 1보다 작으면 뒤집기'],
      rule: r`지수·로그함수는 증가하거나 감소하므로 닫힌 구간에서는 양 끝에서 최대·최소가 나온다. $y=a^{f(x)}$, $y=\log_a f(x)$는 속 $f(x)$의 범위를 먼저 구한 뒤, 밑이 $1$보다 크면 그대로, 작으면 뒤집어 옮긴다.`,
      ruleTex: r`0<a<1:\ \ f\ \text{최소}\ \Rightarrow\ \log_a f\ \text{최대}`,
      why: r`증가함수는 큰 수를 큰 수로, 감소함수는 큰 수를 작은 수로 보낸다. 속 함수의 최솟값이 바깥에서 최댓값이 되는 이유다.`,
      signals: [
        r`$y=2^{x^2-2x}$, $y=\log_{\frac12}(x^2-4x+12)$처럼 속이 이차식`,
        r`"최댓값", "최솟값", "치역"`,
        r`밑이 $1$보다 작다`
      ],
      trap: r`로그는 속이 양수인 범위에서만 본다. 속의 범위에 $0$ 이하가 끼면 그 부분은 뺀다.`,
      practice: {
        q: r`함수 $y=\log_{\frac12}(x^2-4x+12)$의 최댓값은?`,
        a: r`$-3$`,
        how: r`속 $(x-2)^2+8$의 최솟값 $8$. 밑이 $\frac12$이라 뒤집혀 $\log_{\frac12}8=-3$이 최댓값.`,
        check: 'graph-minmax', value: '-3'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-base-order', group: 'use', key: '밑이 클수록 가파르다',
      title: '밑에 따라 곡선의 위아래가 바뀐다',
      aka: ['밑과 그래프의 위치', '2ˣ와 4ˣ', '세로 거리'],
      rule: r`$a>b>1$이면 $x>0$에서 $a^x>b^x$, $x<0$에서 $a^x<b^x$이다. 로그는 거꾸로 $x>1$에서 $\log_a x<\log_b x$다. 같은 세로선 위의 두 점 사이 거리는 두 함숫값의 차다.`,
      ruleTex: r`a>b>1,\ x>0\ \Rightarrow\ a^x>b^x`,
      why: r`$\frac{a^x}{b^x}=\left(\frac ab\right)^x$이고 $\frac ab>1$이라 $x>0$이면 $1$보다 크다. $4^x=(2^x)^2$처럼 밑이 거듭제곱 관계이면 $2^x=t$로 놓고 이차식으로 푼다.`,
      signals: [
        r`$y=2^x$와 $y=4^x$가 한 그림에 있다`,
        r`직선 $x=t$가 두 곡선과 만나는 두 점`,
        r`"두 점 사이의 거리가 $12$"`
      ],
      trap: r`$x<0$에서는 위아래가 뒤바뀐다. 두 곡선은 $(0,1)$에서 만난다.`,
      practice: {
        q: r`직선 $x=t\ (t>0)$이 두 곡선 $y=2^x$, $y=4^x$와 만나는 점을 각각 $P$, $Q$라 하자. $\overline{PQ}=12$일 때 $t$의 값은?`,
        a: r`$2$`,
        how: r`$4^t-2^t=12$에서 $s=2^t$이면 $s^2-s-12=0$, $s=4$.`,
        check: 'graph-base-order', value: '2'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-arith-geo', group: 'use', key: 'x 등차 → y 등비',
      title: 'x좌표가 등차이면 y좌표는 등비',
      aka: ['등차와 등비', '중점과 기하평균', '같은 간격'],
      rule: r`$y=a^x$ 위의 점들은 $x$좌표가 같은 간격으로 늘면 $y$좌표가 같은 비로 늘어난다. 가운데 점의 $y$좌표는 양 끝의 **기하평균**이다. 로그 곡선에서는 거꾸로 $y$좌표가 등차이면 $x$좌표가 등비다.`,
      ruleTex: r`a^{\frac{p+q}{2}}=\sqrt{a^p\,a^q}`,
      why: r`$a^{x+d}=a^x\cdot a^d$이니 $x$가 $d$ 늘 때마다 $y$는 $a^d$배가 된다. 덧셈 간격이 곱셈 비율로 바뀌는 것이 지수의 본성이다.`,
      signals: [
        r`세 점의 $x$좌표가 등차수열`,
        r`가운데 점, 중점의 $x$좌표`,
        r`$y$좌표끼리의 비를 묻는다`
      ],
      trap: r`가운데 점의 $y$좌표는 산술평균이 아니다. 곡선이 휘어 있어 산술평균보다 작다.`,
      practice: {
        q: r`곡선 $y=3^x$ 위의 세 점 $A$, $B$, $C$의 $x$좌표가 이 순서대로 등차수열을 이룬다. 점 $A$의 $y$좌표가 $2$, 점 $C$의 $y$좌표가 $18$일 때 점 $B$의 $y$좌표는?`,
        a: r`$6$`,
        how: r`$\sqrt{2\times18}$.`,
        check: 'graph-arith-geo', value: '6'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-shift-area', group: 'figure', key: '밀어도 넓이는 같다',
      title: '평행이동한 두 곡선 사이 넓이는 직사각형으로',
      aka: ['평행이동과 넓이', '잘라 붙이기', '가로 폭이 일정'],
      figure: 'shiftArea',
      rule: r`곡선과 그것을 $x$축 방향으로 $p$만큼 옮긴 곡선, 두 수평선 $y=c$, $y=d$로 둘러싸인 넓이는 $p(d-c)$다. 세로로 옮긴 곡선과 두 수직선 사이도 마찬가지다.`,
      ruleTex: r`S=p\,(d-c)`,
      why: r`어느 높이에서 잘라도 두 곡선 사이의 가로 폭이 $p$로 같다. 폭이 같은 띠를 쌓으면 밑변 $p$, 높이 $d-c$인 평행사변형과 넓이가 같다.`,
      signals: [
        r`$y=2^x$와 $y=2^{x-3}$처럼 한 곡선을 옮긴 짝`,
        r`넓이를 묻는데 적분을 쓸 수 없는 단원`,
        r`두 수평선이나 두 수직선으로 잘린 띠`
      ],
      trap: r`가로로 옮긴 곡선에는 **수평선**, 세로로 옮긴 곡선에는 **수직선**이 짝이다. 짝이 어긋나면 폭이 일정하지 않다.`,
      practice: {
        q: r`두 곡선 $y=2^x$, $y=2^{x-3}$과 두 직선 $y=2$, $y=6$으로 둘러싸인 부분의 넓이는?`,
        a: r`$12$`,
        how: r`가로 폭 $3$, 높이 $6-2=4$.`,
        check: 'graph-shift-area', value: '12'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-abs-count', group: 'figure', key: '점근선이 경계',
      title: '절댓값을 씌운 그래프의 교점 개수는 점근선 높이에서 갈린다',
      aka: ['|2ˣ − 4|', '꺾인 그래프', '교점의 개수'],
      rule: r`$y=|a^x-k|\ (a>1,\ k>0)$는 $x$축 아래 부분을 접어 올린 모양이다. 왼쪽은 점근선 $y=k$ 아래에서 다가가므로 수평선 $y=t$와 $0<t<k$이면 두 점, $t\ge k$이면 한 점, $t=0$이면 한 점에서 만난다.`,
      ruleTex: r`\begin{gathered}|a^x-k|=t\ \text{의 실근의 개수}\\ \begin{cases}2 & (0<t<k)\\ 1 & (t=0\ \text{또는}\ t\ge k)\end{cases}\end{gathered}`,
      why: r`접어 올린 왼쪽 부분 $k-a^x$는 $x\to-\infty$에서 $k$에 다가갈 뿐 닿지 않는다. 그래서 높이 $k$ 이상인 직선은 오른쪽 부분하고만 만난다.`,
      signals: [
        r`$y=|2^x-4|$, $y=|\log_2x-1|$처럼 절댓값`,
        r`"서로 다른 두 점에서 만나도록 하는 $t$"`,
        r`교점 개수를 함수 $g(t)$로 놓는다`
      ],
      trap: r`$t=k$에서는 한 점이다. 점근선 높이는 '다가가지만 닿지 않는' 경계라 등호를 조심한다.`,
      practice: {
        q: r`곡선 $y=|2^x-4|$와 직선 $y=t$가 서로 다른 두 점에서 만나도록 하는 자연수 $t$의 개수는?`,
        a: r`$3$`,
        how: r`$0<t<4$인 자연수 $1,2,3$.`,
        check: 'graph-abs-count', value: '3'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-sixteen', group: 'figure', key: '0 < a < 1 이면 조심',
      title: '감소함수와 그 역함수는 y = x 밖에서도 만난다',
      aka: ['역함수와의 교점', '(1/16)ˣ', 'y = x 위에만?'],
      figure: 'sixteen',
      rule: r`$a>1$이면 $y=a^x$와 $y=\log_a x$의 교점은 모두 $y=x$ 위에 있다. 그러나 $0<a<1$이면 $y=x$ 밖에서도 만날 수 있다. $a=\frac1{16}$이면 $\left(\frac12,\frac14\right)$, $\left(\frac14,\frac12\right)$와 $y=x$ 위의 한 점, 모두 세 점에서 만난다.`,
      ruleTex: r`\left(\tfrac1{16}\right)^{\frac12}=\tfrac14,\qquad \left(\tfrac1{16}\right)^{\frac14}=\tfrac12`,
      why: r`증가함수에서 $f(p)=q$, $f(q)=p$이고 $p<q$이면 $q=f(p)<f(q)=p$가 되어 모순이다. 감소함수는 이 모순이 없어 $(p,q)$, $(q,p)$ 짝으로 만날 수 있다.`,
      signals: [
        r`밑이 $1$보다 작은 지수함수와 그 역함수`,
        r`"교점은 모두 직선 $y=x$ 위에 있다" 같은 보기`,
        r`교점의 개수를 묻는다`
      ],
      trap: r`'역함수와의 교점은 $y=x$ 위'를 무조건 쓰면 틀린다. 증가함수일 때만 맞다.`,
      practice: {
        q: r`두 곡선 $y=\left(\frac1{16}\right)^x$, $y=\log_{\frac1{16}}x$의 교점 가운데 직선 $y=x$ 위에 있지 않은 두 점의 $x$좌표의 합은?`,
        a: r`$\frac{3}{4}$`,
        how: r`$\left(\frac12,\frac14\right)$, $\left(\frac14,\frac12\right)$이므로 $\frac12+\frac14$.`,
        check: 'graph-sixteen', value: '3/4'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-beyond-tangent', group: 'beyond', key: 'a = e^(1/e)',
      beyond: { from: '미적분Ⅱ 지수함수의 미분' },
      title: 'aˣ와 logₐx가 만나는 개수는 e^(1/e)에서 갈린다',
      aka: ['e의 1/e제곱', '접하는 밑', '√2의 거듭제곱'],
      rule: r`$a>1$일 때 $y=a^x$와 $y=\log_ax$의 교점 개수는 $y=a^x$와 $y=x$의 교점 개수와 같다. $a<e^{\frac1e}\,(\approx1.444)$이면 $2$개, $a=e^{\frac1e}$이면 $1$개(접함), $a>e^{\frac1e}$이면 $0$개다.`,
      ruleTex: r`a^x=x\iff\frac{\ln x}{x}=\ln a\le\frac1e`,
      why: r`$a^x=x$의 양변에 자연로그를 씌우면 $\ln a=\frac{\ln x}{x}$이고, 오른쪽은 $x=e$에서 최댓값 $\frac1e$이다. $y=2^x$는 $y=x$보다 늘 위에 있어 $y=\log_2x$와 만나지 않는다.`,
      signals: [
        r`밑이 $\sqrt2$, $\sqrt[3]3$처럼 $1$에 가까운 지수함수와 그 역함수`,
        r`"두 곡선이 만나지 않는다"를 판단한다`,
        r`$\left(\sqrt2\right)^x=x$의 해`
      ],
      trap: r`$0<a<1$에는 쓰지 않는다. 그쪽은 앞 카드처럼 $y=x$ 밖의 교점이 생길 수 있다.`,
      textbook: r`$y=x$와의 교점을 직접 찾는다. $(\sqrt2)^2=2$, $(\sqrt2)^4=4$를 대입해 확인하고, 그래프를 그려 두 곡선이 두 번만 만나는 것을 본다.`,
      practice: {
        q: r`두 곡선 $y=\left(\sqrt2\right)^x$, $y=\log_{\sqrt2}x$의 모든 교점의 $x$좌표의 합은?`,
        a: r`$6$`,
        how: r`$\sqrt2<e^{\frac1e}$이라 두 점. $y=x$ 위의 $x=2$, $x=4$.`,
        check: 'graph-beyond-tangent', value: '6'
      },
      standard: '[12대수01-07]'
    },
    {
      id: 'graph-beyond-convex', group: 'beyond', key: '현은 곡선 위',
      beyond: { from: '미적분Ⅱ 그래프의 오목과 볼록' },
      title: '지수 곡선의 현은 곡선보다 위, 로그 곡선의 현은 아래',
      aka: ['아래로 볼록', '현과 곡선', '중점이 위에'],
      rule: r`$a>0,\ a\ne1$이면 $y=a^x$는 아래로 볼록해서 곡선 위 두 점을 이은 선분(현)이 곡선보다 위에 있다. $a>1$인 $y=\log_ax$는 위로 볼록해서 현이 곡선보다 아래에 있다. 보기의 부등식을 그림 하나로 판정한다.`,
      ruleTex: r`\frac{a^p+a^q}{2}\ \ge\ a^{\frac{p+q}{2}}`,
      why: r`$y=a^x$의 이계도함수 $(\ln a)^2a^x$가 늘 양수라 아래로 볼록하다. 현의 중점은 두 $y$좌표의 산술평균, 곡선 위 점은 기하평균이다.`,
      signals: [
        r`ㄱ, ㄴ, ㄷ 보기에 $\frac{f(p)+f(q)}2$와 $f\!\left(\frac{p+q}2\right)$`,
        r`두 점을 이은 선분과 곡선의 위아래`,
        r`$\frac{f(b)-f(a)}{b-a}$끼리 크기 비교`
      ],
      trap: r`$0<a<1$인 로그 곡선은 아래로 볼록이다. 밑의 크기를 보고 방향을 정한다.`,
      textbook: r`산술평균과 기하평균의 관계로 보인다. $a^p,\ a^q>0$이므로 $\frac{a^p+a^q}2\ge\sqrt{a^pa^q}=a^{\frac{p+q}2}$이고, 등호는 $p=q$일 때다.`,
      practice: {
        q: r`곡선 $y=2^x$ 위의 두 점 $A(0,1)$, $B(2,4)$를 이은 선분의 중점을 $M$, 점 $M$을 지나고 $y$축에 평행한 직선이 곡선과 만나는 점을 $P$라 할 때 선분 $MP$의 길이는?`,
        a: r`$\frac{1}{2}$`,
        how: r`$M\left(1,\frac52\right)$, $P(1,2)$.`,
        check: 'graph-beyond-convex', value: '1/2'
      },
      standard: '[12대수01-07]'
    }
  ],
  quick: [
    { title: r`지수·로그 그래프`, line: r`지나는 점 $(0,1)$·$(1,0)$, 점근선 $y=0$·$x=0$부터.` },
    { title: r`$a^x$와 $\log_ax$`, line: r`$y=x$ 대칭. $(p,q)$의 짝은 $(q,p)$.` },
    { title: r`평행이동한 식`, line: r`점근선과 기준점을 같이 옮긴다.` },
    { title: r`최대·최소`, line: r`양 끝에서. 속이 이차식이면 속부터, 밑이 $1$보다 작으면 뒤집는다.` },
    { title: r`$x$좌표가 등차`, line: r`$y$좌표는 등비. 가운데는 기하평균.` },
    { title: r`옮긴 두 곡선 사이 넓이`, line: r`폭 $\times$ 높이로 직사각형.` },
    { title: r`$|a^x-k|=t$`, line: r`$0<t<k$이면 두 점. 점근선 높이가 경계.` },
    { title: r`밑이 $1$보다 작고 역함수와 교점`, line: r`$y=x$ 밖에도 생길 수 있다.` }
  ]
};
