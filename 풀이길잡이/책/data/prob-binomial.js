/* 수학 풀이 지침서 · 3부 확률과 통계 · 8단원 「이항분포」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-prob-binomial.test.mjs 가 시행 결과를 모두 나열하거나 분포를 정확한 분수로 더해 다시 구한다.
   - 범위: [12확통03-03]. 이항분포의 평균·분산 공식의 증명은 다루지 않는다. */
const r = String.raw;

export const chapter = {
  id: 'prob-binomial',
  part: { no: 3, name: '확률과 통계' },
  no: 8,
  title: '이항분포',
  description: '수능 확률과 통계 이항분포: B(n, p)의 확률, 평균 np와 분산 npq, E(X²) = V + E², aX + b의 표준편차, 점수를 X의 일차식으로, 합의 식에서 이항분포 읽기, 교과서 밖 지름길(가장 큰 확률의 자리, 같은 p끼리 합치기)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '이항분포, B(n, p), 평균 np',
  lead: r`성공 확률이 $p$인 시행을 $n$번 독립으로 되풀이한 성공 횟수 $X$는 $B(n,p)$를 따른다. 확률은 $\,{}_n\mathrm C_x\,p^xq^{n-x}$, 평균은 $np$, 분산은 $npq$다. 문제의 점수나 합의 식을 **$X$의 일차식**이나 **$B(n,p)$의 확률**로 바꾸는 것이 대부분이다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`이항분포의 뜻과 성질, 평균과 표준편차 [12확통03-03]. 평균·분산 공식의 증명은 다루지 않는다.`
    },
    {
      tag: '지금까지',
      text: r`평균과 분산에서 $n$, $p$를 구하는 문항, $E(X^2)$나 $V(aX+b)$를 묻는 문항이 확률과 통계 앞 번호에 거의 해마다 나왔다. $\sum$ 식을 이항분포의 확률이나 평균으로 알아보게 하는 문항도 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항에는 이 성취기준 문항이 따로 없다. 이항분포는 9단원에서 정규분포로 근사하는 데 다시 쓰인다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`'$n$번', '확률 $p$'를 찾아 $B(n,p)$를 먼저 적는다. 평균·분산이 필요하면 바로 $np$, $npq$를 옆에 적는다. 점수는 $X$의 일차식 $aX+b$로 고친다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`독립시행으로 만든 점수나 위치를 이항분포의 일차식으로 보고 평균·분산을 묻는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'prob', title: '이항분포의 확률', lead: r`$n$번 중 $x$번. 식에서 $n$과 $p$를 읽어 낸다.` },
    { id: 'moment', title: '평균과 분산', lead: r`$np$와 $npq$. 일차식으로 바꾸면 $a$와 $a^2$이 붙는다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`확률이 가장 큰 자리와 이항분포끼리의 합. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'bin-prob', group: 'prob', key: 'ₙCₓ pˣ qⁿ⁻ˣ',
      title: 'B(n, p)를 따르면 P(X = x) = ₙCₓ pˣ qⁿ⁻ˣ',
      aka: ['이항분포', 'B(n, p)', '성공 횟수의 분포'],
      rule: r`한 번에 성공할 확률이 $p$인 독립시행을 $n$번 할 때 성공 횟수 $X$는 이항분포 $B(n,p)$를 따르고 $P(X=x)={}_n\mathrm C_x\,p^xq^{n-x}$ ($q=1-p$)이다.`,
      ruleTex: r`P(X=x)={}_n\mathrm C_x\,p^xq^{n-x}`,
      why: r`$x$번 성공하는 차례를 고르는 $\,{}_n\mathrm C_x$가지가 모두 같은 확률 $p^xq^{n-x}$를 가진다. 6단원 독립시행의 확률을 분포로 모은 것이다.`,
      signals: [
        r`"확률변수 $X$가 이항분포 $B\left(4,\frac13\right)$을 따를 때"`,
        r`"$n$번 던져 ~가 나오는 횟수를 $X$라 할 때"`,
        r`$P(X\ge k)$, $P(X\le k)$`
      ],
      trap: r`'$k$ 이상'이 여러 칸이면 여사건을 본다. $B(4,p)$에서 $P(X\ge1)=1-q^4$이다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B\left(4,\dfrac13\right)$을 따를 때, $P(X\ge3)$의 값은?`,
        a: r`$\frac{1}{9}$`,
        how: r`$4\cdot\left(\frac13\right)^3\frac23+\left(\frac13\right)^4=\frac{8+1}{81}$.`,
        check: 'bin-prob', value: '1/9'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-sum', group: 'prob', key: '합의 식에서 B(n, p)',
      title: '∑ ₙCₖ aᵏ bⁿ⁻ᵏ 꼴은 이항분포의 확률이나 평균으로 읽는다',
      aka: ['합의 식 알아보기', 'Σ k·P(X = k) = E(X)', '이항정리와 이항분포'],
      rule: r`$\sum_{k=0}^{n}k\,{}_n\mathrm C_k\frac{3^k}{4^n}$은 $\,{}_n\mathrm C_k\left(\frac34\right)^k\left(\frac14\right)^{n-k}$에 $k$를 곱한 합이라 $B\left(n,\frac34\right)$의 평균 $\frac{3n}{4}$이다.`,
      ruleTex: r`\sum_{k=0}^{n}k\,{}_n\mathrm C_k\,p^kq^{n-k}=np`,
      why: r`분모 $4^n=(3+1)^n$을 $3^k\cdot1^{n-k}$에 나누어 주면 확률 $\left(\frac34\right)^k\left(\frac14\right)^{n-k}$이 보인다. 확률에 $k$를 곱해 더한 것은 평균이다.`,
      signals: [
        r`$\sum$ 안에 $\,{}_n\mathrm C_k$와 거듭제곱이 함께 있다`,
        r`분모가 $(a+b)^n$ 꼴의 거듭제곱`,
        r`$\sum k^2(\cdots)$는 $E(X^2)$`
      ],
      trap: r`$\frac{3^k}{4^n}$에서 $p=\frac34$로 읽으려면 $q^{n-k}=\left(\frac14\right)^{n-k}$이 $1^{n-k}$로 숨어 있어야 한다. 분모와 분자의 밑의 합이 맞는지 본다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=0}^{8}k\times{}_8\mathrm C_k\times\frac{3^k}{4^8}$의 값은?`,
        a: r`$6$`,
        how: r`$B\left(8,\frac34\right)$의 평균 $8\times\frac34$.`,
        check: 'bin-sum', value: '6'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-mean', group: 'moment', key: 'np, npq',
      title: '평균 np와 분산 npq를 나누면 q가 나온다',
      aka: ['이항분포의 평균', '이항분포의 분산', 'n과 p 구하기'],
      figure: 'bars',
      rule: r`$X$가 $B(n,p)$를 따르면 $E(X)=np$, $V(X)=npq$, $\sigma(X)=\sqrt{npq}$이다. 평균과 분산이 주어지면 $\frac{V(X)}{E(X)}=q$로 $p$를 먼저 구한다.`,
      ruleTex: r`E(X)=np,\quad V(X)=npq`,
      why: r`$n$번의 시행 하나하나가 평균 $p$, 분산 $pq$인 확률변수이고 서로 독립이다. $n$개를 더하면 평균도 분산도 $n$배다.`,
      signals: [
        r`"$E(X)=6$, $V(X)=4$일 때 $n$의 값"`,
        r`$\sigma(X)$가 정수가 되는 조건`,
        r`$E(X^2)$가 주어진다`
      ],
      trap: r`$\frac{V}{E}=q$이지 $p$가 아니다. $\frac46=\frac23$은 실패 확률이다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B(n,p)$를 따르고 $E(X)=6$, $V(X)=4$일 때, $n$의 값은?`,
        a: r`$18$`,
        how: r`$q=\frac46=\frac23$, $p=\frac13$, $n=6\div\frac13$.`,
        check: 'bin-mean', value: '18'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-square', group: 'moment', key: 'E(X²) = V + E²',
      title: 'E(X²)는 분산에 평균의 제곱을 더한다',
      aka: ['E(X²) 구하기', '분산 공식 거꾸로', '이항분포의 E(X²)'],
      rule: r`$V(X)=E(X^2)-\{E(X)\}^2$을 거꾸로 쓰면 $E(X^2)=V(X)+\{E(X)\}^2=npq+(np)^2$이다.`,
      ruleTex: r`E(X^2)=npq+(np)^2`,
      why: r`이항분포는 평균과 분산이 바로 나오니, 분포표 없이 $E(X^2)$도 바로 나온다.`,
      signals: [
        r`"$E(X^2)$의 값은?"`,
        r`$E\big((X-a)^2\big)$처럼 제곱의 평균`,
        r`$\sum k^2\,{}_n\mathrm C_kp^kq^{n-k}$`
      ],
      trap: r`$E(X^2)$와 $\{E(X)\}^2$은 다르다. 둘의 차가 분산이고, 분산은 $0$보다 크거나 같다.`,
      practice: {
        q: r`확률변수 $X$의 확률질량함수가 $P(X=x)={}_{10}\mathrm C_x\left(\dfrac14\right)^x\left(\dfrac34\right)^{10-x}$ ($x=0,1,\ldots,10$)일 때, $E(X^2)$의 값은?`,
        a: r`$\frac{65}{8}$`,
        how: r`$np=\frac52$, $npq=\frac{15}8$, $\frac{15}8+\frac{25}4$.`,
        check: 'bin-square', value: '65/8'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-linear', group: 'moment', key: 'σ는 |a|배',
      title: 'aX + b의 표준편차는 |a|√(npq)',
      aka: ['σ(aX + b)', 'V(aX + b) = a²npq', '이항분포의 일차식'],
      rule: r`$X$가 $B(n,p)$를 따르면 $V(aX+b)=a^2npq$, $\sigma(aX+b)=|a|\sqrt{npq}$이다.`,
      ruleTex: r`\sigma(aX+b)=|a|\sqrt{npq}`,
      why: r`7단원의 $V(aX+b)=a^2V(X)$에 $V(X)=npq$를 넣은 것이다. 표준편차는 그 제곱근이라 $|a|$배다.`,
      signals: [
        r`"$\sigma(3X-2)$의 값은?"`,
        r`$npq$가 완전제곱수가 되도록 수가 주어진다`,
        r`$Y=aX+b$와 이항분포가 함께`
      ],
      trap: r`$b$는 분산과 표준편차에 영향을 주지 않는다. $\sigma(3X-2)=3\sigma(X)$다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B\left(100,\dfrac15\right)$을 따를 때, $\sigma(3X-2)$의 값은?`,
        a: r`$12$`,
        how: r`$V(X)=100\cdot\frac15\cdot\frac45=16$, $\sigma(X)=4$, $3\times4$.`,
        check: 'bin-linear', value: '12'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-score', group: 'moment', key: '점수를 X의 일차식으로',
      title: '점수나 위치는 성공 횟수 X의 일차식으로 고친다',
      aka: ['점수의 평균과 분산', '앞면 +3, 뒷면 −1', '이항분포로 바꾸기'],
      rule: r`동전을 $10$번 던져 앞면이면 $3$점, 뒷면이면 $-1$점을 얻을 때, 앞면 횟수를 $X$라 하면 점수는 $3X-(10-X)=4X-10$이다. $X\sim B\left(10,\frac12\right)$이니 평균과 분산은 일차식 규칙으로 구한다.`,
      ruleTex: r`S=4X-10,\quad V(S)=16\,V(X)`,
      why: r`점수는 앞면이 몇 번 나왔는지로만 정해진다. 그래서 점수의 분포를 새로 만들 필요 없이 $X$의 평균과 분산에서 바로 구한다.`,
      signals: [
        r`"앞면이 나오면 $a$점, 뒷면이 나오면 $b$점"`,
        r`$n$번 뒤 점의 위치, 받은 금액`,
        r`점수의 평균과 분산을 함께 묻는다`
      ],
      trap: r`$V(S)$를 $V(3X)+V(-(10-X))$로 나누어 더하면 틀린다. 두 부분은 같은 $X$로 묶여 있어 먼저 하나의 일차식으로 합친다.`,
      practice: {
        q: r`동전 한 개를 $10$번 던져 앞면이 나올 때마다 $3$점을 얻고, 뒷면이 나올 때마다 $1$점을 잃는다. $10$번 던진 뒤의 점수를 확률변수 $S$라 할 때, $V(S)$의 값은?`,
        a: r`$40$`,
        how: r`$S=4X-10$, $V(X)=\frac{10}4$, $16\times\frac52$.`,
        check: 'bin-score', value: '40'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-beyond-mode', group: 'beyond', key: '⌊(n + 1)p⌋',
      beyond: { from: '대학 확률론 · 이항분포의 최빈값' },
      title: '이항분포에서 확률이 가장 큰 x는 (n + 1)p를 넘지 않는 가장 큰 정수',
      aka: ['최빈값', '가장 가능성 높은 횟수', '연속한 두 확률의 비'],
      rule: r`$X\sim B(n,p)$에서 $P(X=x)$가 가장 큰 $x$는 $(n+1)p$의 정수 부분이다. $(n+1)p$가 정수이면 $(n+1)p-1$과 $(n+1)p$ 두 곳에서 같다.`,
      ruleTex: r`\frac{P(X=x+1)}{P(X=x)}=\frac{(n-x)p}{(x+1)q}`,
      why: r`연속한 두 확률의 비가 $1$보다 크면 확률이 커지고, 작으면 줄어든다. 비가 $1$ 이상인 조건 $(n-x)p\ge(x+1)q$를 정리하면 $x\le(n+1)p-1$이다.`,
      signals: [
        r`"$P(X=k)$가 최대가 되는 $k$"`,
        r`가장 일어날 가능성이 큰 성공 횟수`,
        r`막대그래프의 가장 높은 막대`
      ],
      trap: r`평균 $np$와 확률이 가장 큰 자리는 다를 수 있다. $B\left(30,\frac14\right)$은 평균 $7.5$, 가장 큰 자리는 $7$이다.`,
      textbook: r`$P(X=k+1)\div P(X=k)=\frac{(30-k)\cdot\frac14}{(k+1)\cdot\frac34}=\frac{30-k}{3(k+1)}$이 $1$보다 큰 $k$를 찾는다. $30-k>3k+3$에서 $k\le6$까지는 커지고, 그 뒤로 줄어 $k=7$에서 가장 크다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B\left(30,\dfrac14\right)$을 따를 때, $P(X=k)$가 최대가 되도록 하는 $k$의 값은?`,
        a: r`$7$`,
        how: r`$(30+1)\times\frac14=7.75$의 정수 부분.`,
        check: 'bin-beyond-mode', value: '7'
      },
      standard: '[12확통03-03]'
    },
    {
      id: 'bin-beyond-merge', group: 'beyond', key: '합쳐서 B(m + n, p)',
      beyond: { from: '대학 확률론 · 이항분포의 합' },
      title: '같은 p로 따로 던진 두 횟수의 합은 B(m + n, p)',
      aka: ['이항분포의 합', '독립인 두 확률변수의 합', '이어 던지기'],
      rule: r`$X\sim B(m,p)$, $Y\sim B(n,p)$를 서로 영향 없이 따로 얻으면 $X+Y\sim B(m+n,p)$이다. $m$번 던지고 이어서 $n$번 더 던진 것과 같기 때문이다.`,
      ruleTex: r`B(m,p)+B(n,p)=B(m+n,\,p)`,
      why: r`$X+Y$는 $m+n$번의 독립시행 전체에서 성공한 횟수다. 같은 $p$라는 것이 핵심이다.`,
      signals: [
        r`두 사람이 같은 동전을 각자 던진다`,
        r`"$X+Y=k$일 확률"`,
        r`성공 확률이 같은 두 묶음의 시행`
      ],
      trap: r`$p$가 다르면($B(2,\frac12)$과 $B(3,\frac13)$) 합은 이항분포가 아니다. 그때는 경우를 나누어 곱해 더한다.`,
      textbook: r`$X=0,1,2$로 나누어 $P(X=0)P(Y=2)+P(X=1)P(Y=1)+P(X=2)P(Y=0)=\frac14\cdot\frac38+\frac12\cdot\frac38+\frac14\cdot\frac18=\frac{10}{32}$.`,
      practice: {
        q: r`$A$는 동전을 $2$번, $B$는 동전을 $3$번 던진다. $A$와 $B$가 얻은 앞면의 개수의 합이 $2$일 확률은?`,
        a: r`$\frac{5}{16}$`,
        how: r`$B\left(5,\frac12\right)$에서 $\frac{{}_5\mathrm C_2}{32}$.`,
        check: 'bin-beyond-merge', value: '5/16'
      },
      standard: '[12확통03-03]'
    }
  ],
  quick: [
    { title: r`$n$번 중 $x$번`, line: r`$B(n,p)$, $\,{}_n\mathrm C_x\,p^xq^{n-x}$.` },
    { title: r`$\sum{}_n\mathrm C_k$와 거듭제곱`, line: r`이항분포의 확률·평균으로 읽는다.` },
    { title: r`평균·분산에서 $n$, $p$`, line: r`$\frac{V}{E}=q$부터.` },
    { title: r`$E(X^2)$`, line: r`$npq+(np)^2$.` },
    { title: r`$\sigma(aX+b)$`, line: r`$|a|\sqrt{npq}$.` },
    { title: r`점수·위치`, line: r`성공 횟수 $X$의 일차식으로.` }
  ]
};
