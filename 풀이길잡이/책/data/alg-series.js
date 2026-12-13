/* 수학 풀이 지침서 · 1부 대수 · 9단원 「∑와 여러 가지 수열의 합」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-series.test.mjs 가 다시 계산한다.
   - 범위: [12대수03-04] ∑의 뜻과 성질, [12대수03-05] 여러 가지 수열의 합. */
const r = String.raw;

export const chapter = {
  id: 'alg-series',
  part: { no: 1, name: '대수' },
  no: 9,
  title: '∑와 여러 가지 수열의 합',
  description: '수능 대수 ∑와 여러 가지 수열의 합: 시그마의 성질, 자연수 거듭제곱의 합, 범위 나누기, 부분분수와 유리화로 소거, 부호가 바뀌는 수열 짝짓기, 묶음으로 된 수열, 교과서 밖 지름길(연속 정수의 곱의 합, 등차×등비의 합)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '시그마, 부분분수, 소거',
  lead: r`$\sum$ 문제는 **모양을 바꿔 아는 합으로 만드는 것**이다. 다항식이면 거듭제곱의 합 공식으로, 분수나 근호이면 앞뒤가 지워지는 꼴로, 부호가 바뀌면 둘씩 묶어서 더한다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`$\sum$의 뜻과 성질 [12대수03-04], 여러 가지 수열의 첫째항부터 제$n$항까지의 합 [12대수03-05].`
    },
    {
      tag: '지금까지',
      text: r`$\sum$의 성질로 주어진 합을 조합하는 계산 문항이 앞 번호에, 부분분수·유리화로 소거하는 문항과 조건을 만족하는 항을 골라 더하는 문항이 중간 번호에 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 24번이 [12대수03-04] $\sum$의 성질 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`$\sum$ 기호 안을 먼저 펼쳐 처음 두세 항과 마지막 항을 적어 본다. 지워지는 꼴인지, 둘씩 묶이는 꼴인지가 그때 보인다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`항의 값이 조건에 따라 달라지는 수열(홀짝, 주기)을 묶어 더하는 문항, $\sum$의 성질만으로 미지의 합을 구하는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'rule', title: '∑의 성질과 공식', lead: r`합과 상수배는 나눠지고, 곱은 나눠지지 않는다.` },
    { id: 'cancel', title: '지워지는 합', lead: r`부분분수, 유리화, 로그. 앞뒤가 지워져 처음과 끝만 남는다.` },
    { id: 'pattern', title: '규칙이 있는 합', lead: r`부호가 바뀌는 수열과 묶음으로 된 수열.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`연속 정수의 곱의 합과 등차×등비의 합. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'sig-linear', group: 'rule', key: '합 · 상수배만',
      title: '∑는 합과 상수배를 나눠 갖지만 곱은 아니다',
      aka: ['∑의 성질', '시그마의 선형성', '∑c = cn'],
      rule: r`$\sum(pa_k+qb_k)=p\sum a_k+q\sum b_k$이고, 상수의 합은 $\sum_{k=1}^n c=cn$이다. 그러나 $\sum a_kb_k$는 $\sum a_k\sum b_k$가 아니다.`,
      ruleTex: r`\sum_{k=1}^n(pa_k+qb_k)=p\sum_{k=1}^na_k+q\sum_{k=1}^nb_k`,
      why: r`$\sum$는 덧셈을 줄여 쓴 것이라 덧셈의 교환·결합법칙과 분배법칙을 그대로 따른다. 곱끼리는 분배가 되지 않는다.`,
      signals: [
        r`$\sum a_k$, $\sum a_k^2$처럼 일부 합만 주어진다`,
        r`$\sum(a_k+1)^2$을 펼쳐야 한다`,
        r`상수항이 $\sum$ 안에 있다`
      ],
      trap: r`$\sum_{k=1}^{10}1=10$이다. 상수 $1$을 한 번만 더해 $1$로 쓰는 실수가 잦다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{10}(a_k+1)^2=30$, $\displaystyle\sum_{k=1}^{10}a_k=5$일 때, $\displaystyle\sum_{k=1}^{10}a_k^{\,2}$의 값은?`,
        a: r`$10$`,
        how: r`$\sum a_k^2+2\sum a_k+10=30$에서 $\sum a_k^2=30-10-10$.`,
        check: 'sig-linear', value: '10'
      },
      standard: '[12대수03-04]'
    },
    {
      id: 'sig-power', group: 'rule', key: '∑k³ = (∑k)²',
      title: '자연수 거듭제곱의 합 세 공식',
      aka: ['자연수의 거듭제곱의 합', '∑k²', '∑k³'],
      figure: 'staircase',
      rule: r`$1$부터 $n$까지 자연수의 합, 제곱의 합, 세제곱의 합은 아래와 같다. 세제곱의 합은 자연수의 합의 제곱이다.`,
      ruleTex: r`\begin{gathered}\sum_{k=1}^nk=\frac{n(n+1)}2\\ \sum_{k=1}^nk^2=\frac{n(n+1)(2n+1)}6\\ \sum_{k=1}^nk^3=\left\{\frac{n(n+1)}2\right\}^2\end{gathered}`,
      why: r`자연수의 합은 계단 두 개를 맞붙이면 $n\times(n+1)$ 직사각형이 된다. 제곱의 합은 $(k+1)^3-k^3=3k^2+3k+1$을 $k=1$부터 $n$까지 더해 지워지는 꼴로 얻는다.`,
      signals: [
        r`$\sum k(k+1)$, $\sum(2k-1)^2$처럼 다항식의 합`,
        r`$n=10$이면 $55$, $385$, $3025$`,
        r`일반항이 $k$의 다항식`
      ],
      trap: r`$\sum_{k=1}^{10}k^2=385$인데 $\left(\sum k\right)^2=3025$와 섞기 쉽다. 제곱의 합과 합의 제곱은 다르다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{10}k(k+1)$의 값은?`,
        a: r`$440$`,
        how: r`$\sum k^2+\sum k=385+55$.`,
        check: 'sig-power', value: '440'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-range', group: 'rule', key: 'Sₙ − Sₘ₋₁',
      title: '1이 아닌 곳부터의 합은 두 합의 차',
      aka: ['∑의 범위', '첨자 바꾸기', '∑ₖ₌ₘⁿ'],
      rule: r`$k=m$부터 $n$까지의 합은 $1$부터 $n$까지의 합에서 $1$부터 $m-1$까지의 합을 뺀 것이다. 첨자를 옮기면 범위도 함께 옮긴다.`,
      ruleTex: r`\begin{gathered}\sum_{k=m}^na_k=\sum_{k=1}^na_k-\sum_{k=1}^{m-1}a_k\\ \sum_{k=1}^na_{k+1}=\sum_{k=2}^{n+1}a_k\end{gathered}`,
      why: r`$1$부터 $n$까지의 합을 $1\sim(m-1)$과 $m\sim n$ 두 덩어리로 나눈 것이다.`,
      signals: [
        r`$\sum_{k=11}^{20}$, $\sum_{k=5}^{n}$`,
        r`$\sum a_{k+1}$, $\sum a_{2k}$처럼 첨자가 바뀐다`,
        r`"$k=0$부터"`
      ],
      trap: r`빼는 쪽은 $m$까지가 아니라 $m-1$까지다. $m$까지 빼면 $a_m$이 빠진다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=11}^{20}k^2$의 값은?`,
        a: r`$2485$`,
        how: r`$\frac{20\cdot21\cdot41}6-385=2870-385$.`,
        check: 'sig-range', value: '2485'
      },
      standard: '[12대수03-04]'
    },
    {
      id: 'sig-partial', group: 'cancel', key: '1/AB → 1/A − 1/B',
      title: '분모가 두 일차식의 곱이면 부분분수로 쪼개 지운다',
      aka: ['부분분수', '소거', '망원급수'],
      rule: r`분모의 두 인수의 차가 일정하면, 두 분수의 차로 쪼갠 뒤 앞에 차의 역수를 곱한다. 더하면 가운데가 지워지고 처음과 끝만 남는다.`,
      ruleTex: r`\frac1{AB}=\frac1{B-A}\left(\frac1A-\frac1B\right)`,
      why: r`$\frac1A-\frac1B=\frac{B-A}{AB}$이라 $B-A$로 나누면 된다. 이웃한 항의 $-\frac1B$와 $+\frac1A$가 서로 지운다.`,
      signals: [
        r`$\frac1{k(k+1)}$, $\frac1{(2k-1)(2k+1)}$`,
        r`분모가 이웃한 두 항의 곱 $a_ka_{k+1}$`,
        r`답이 $\frac{n}{2n+1}$ 같은 분수`
      ],
      trap: r`차가 $2$이면 $\frac12$을 곱해야 한다. 그리고 한 칸씩이 아니라 두 칸씩 지워질 때는 처음 두 개, 끝 두 개가 남는다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{10}\frac{1}{(2k-1)(2k+1)}$의 값은?`,
        a: r`$\frac{10}{21}$`,
        how: r`$\frac12\left(1-\frac1{21}\right)$.`,
        check: 'sig-partial', value: '10/21'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-root', group: 'cancel', key: '√(k+1) − √k',
      title: '분모가 근호의 합이면 유리화해서 지운다',
      aka: ['분모의 유리화', '근호의 소거', '√81 − 1'],
      rule: r`$\frac1{\sqrt{k+1}+\sqrt k}=\sqrt{k+1}-\sqrt k$이다. 더하면 가운데가 모두 지워지고 $\sqrt{n+1}-1$만 남는다. 로그도 같다. $\sum\log\frac{k+1}k=\log(n+1)$.`,
      ruleTex: r`\sum_{k=1}^n\frac1{\sqrt{k+1}+\sqrt k}=\sqrt{n+1}-1`,
      why: r`분모·분자에 $\sqrt{k+1}-\sqrt k$를 곱하면 분모가 $(k+1)-k=1$이 된다. 차의 꼴이 되니 부분분수처럼 지워진다.`,
      signals: [
        r`분모에 $\sqrt{k}+\sqrt{k+1}$`,
        r`$\log\left(1+\frac1k\right)$의 합`,
        r`합이 정수가 되는 $n$을 찾는다`
      ],
      trap: r`$\sqrt{k+2}+\sqrt k$이면 분모가 $2$가 되고 두 칸씩 지워진다. $\frac12$과 남는 항 넷을 챙긴다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{80}\frac{1}{\sqrt{k}+\sqrt{k+1}}$의 값은?`,
        a: r`$8$`,
        how: r`$\sqrt{81}-\sqrt1$.`,
        check: 'sig-root', value: '8'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-alternate', group: 'pattern', key: '둘씩 묶는다',
      title: '부호가 번갈아 바뀌면 이웃한 두 항씩 묶는다',
      aka: ['(−1)ᵏ', '부호가 바뀌는 수열', '짝수 번째와 홀수 번째'],
      rule: r`$(-1)^k$이 곱해진 합은 홀수 번째와 짝수 번째를 한 쌍으로 묶으면 부호 없는 새 수열의 합이 된다. 항의 개수가 홀수이면 마지막 하나를 따로 더한다.`,
      ruleTex: r`\begin{gathered}\sum_{k=1}^{2m}(-1)^kk^2\\ =\sum_{j=1}^{m}\{(2j)^2-(2j-1)^2\}\\ =\sum_{j=1}^m(4j-1)\end{gathered}`,
      why: r`한 쌍 안에서 부호가 반대라 차가 되고, 그 차가 $j$의 일차식으로 정리된다.`,
      signals: [
        r`$(-1)^k$, $\cos k\pi$가 곱해진 합`,
        r`$n$이 홀수일 때와 짝수일 때 $a_n$이 다르다`,
        r`항의 개수가 짝수`
      ],
      trap: r`$(-1)^k$은 $k=1$에서 $-1$이다. 첫째항의 부호부터 확인하고 묶는다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{20}(-1)^kk^2$의 값은?`,
        a: r`$210$`,
        how: r`$\sum_{j=1}^{10}(4j-1)=220-10$.`,
        check: 'sig-alternate', value: '210'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-group', group: 'pattern', key: 'm(m+1)/2번째',
      title: '묶음으로 된 수열은 각 묶음의 끝 번호부터 센다',
      aka: ['군수열', '묶음으로 된 수열', '1, 1, 2, 1, 2, 3, …'],
      rule: r`$1$, $1,2$, $1,2,3$, …처럼 제$m$묶음에 $m$개의 항이 있으면 제$m$묶음의 끝은 제$\frac{m(m+1)}2$항이다. 원하는 항이 몇 번째 묶음의 몇 번째인지 찾고, 합은 묶음별 합을 더한다.`,
      ruleTex: r`1+2+\cdots+m=\frac{m(m+1)}2`,
      why: r`앞 묶음들의 항의 개수를 모두 더한 것이 끝 번호다. 묶음 안에서는 규칙이 단순해 묶음별 합이 $m$의 식이 된다.`,
      signals: [
        r`$1,1,2,1,2,3,\ldots$ 또는 $\frac11,\frac12,\frac22,\ldots$`,
        r`"제$50$항", "처음으로 $10$이 나오는 항"`,
        r`묶음마다 항의 개수가 늘어난다`
      ],
      trap: r`제$9$묶음의 끝이 제$45$항이니 제$50$항은 제$10$묶음의 **다섯째** 항이다. 묶음 번호와 그 안의 순서를 따로 적는다.`,
      practice: {
        q: r`수열 $1,\ 1,2,\ 1,2,3,\ 1,2,3,4,\ \ldots$에서 첫째항부터 제$50$항까지의 합은?`,
        a: r`$180$`,
        how: r`제$9$묶음까지 $\sum_{m=1}^9\frac{m(m+1)}2=165$, 제$10$묶음의 $1\sim5$가 $15$.`,
        check: 'sig-group', value: '180'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-beyond-hockey', group: 'beyond', key: '하나 더 곱하고 나눈다',
      beyond: { from: '확률과 통계 조합 · 하키스틱 항등식' },
      title: '연속 정수의 곱의 합은 하나 더 곱해 개수+1로 나눈다',
      aka: ['연속 정수의 곱의 합', '하키스틱 항등식', '∑k(k+1)(k+2)'],
      rule: r`연속한 $r$개 정수의 곱을 더하면, 다음 정수 하나를 더 곱하고 $r+1$로 나눈 것이 된다.`,
      ruleTex: r`\begin{gathered}\sum_{k=1}^nk(k+1)=\frac{n(n+1)(n+2)}3\\ \sum_{k=1}^nk(k+1)(k+2)\\ =\frac{n(n+1)(n+2)(n+3)}4\end{gathered}`,
      why: r`$k(k+1)(k+2)(k+3)-(k-1)k(k+1)(k+2)=4k(k+1)(k+2)$이라 더하면 지워진다. 조합으로는 $\sum_{k}{}_k\mathrm C_r={}_{n+1}\mathrm C_{r+1}$이다.`,
      signals: [
        r`$\sum k(k+1)$, $\sum k(k+1)(k+2)$`,
        r`$\frac{1}{k(k+1)(k+2)}$처럼 분수 꼴도 같은 생각`,
        r`전개하면 세제곱·제곱 공식을 모두 써야 한다`
      ],
      trap: r`곱하는 수가 연속이어야 한다. $k(k+2)$는 연속이 아니라 쓸 수 없다.`,
      textbook: r`전개해서 $\sum k^3+3\sum k^2+2\sum k=3025+1155+110$으로 계산한다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{10}k(k+1)(k+2)$의 값은?`,
        a: r`$4290$`,
        how: r`$\frac{10\cdot11\cdot12\cdot13}4$.`,
        check: 'sig-beyond-hockey', value: '4290'
      },
      standard: '[12대수03-05]'
    },
    {
      id: 'sig-beyond-agp', group: 'beyond', key: '(n − 1)2ⁿ⁺¹ + 2',
      beyond: { from: '옛 교육과정 · (등차)×(등비)의 합' },
      title: '등차 × 등비의 합은 S − rS로 등비수열의 합이 된다',
      aka: ['∑k·2ᵏ', '등차×등비', 'S − rS'],
      rule: r`$\sum k\cdot2^k$처럼 등차수열과 등비수열을 곱한 합은 $S$에서 $2S$를 빼면 등비수열의 합만 남는다. 결과는 $(n-1)2^{n+1}+2$다.`,
      ruleTex: r`\sum_{k=1}^nk\cdot2^k=(n-1)2^{n+1}+2`,
      why: r`$S$와 $2S$를 한 칸 어긋나게 쓰면 같은 거듭제곱끼리 계수 차가 $1$이 된다. $(k-1)2^{k+1}-(k-2)2^k=k\cdot2^k$이라 지워지는 꼴로도 볼 수 있다.`,
      signals: [
        r`$\sum k\cdot2^k$, $\sum\frac{k}{3^k}$`,
        r`일반항이 (일차식)$\times$(지수식)`,
        r`$n$이 작으면 직접 더해 확인할 수 있다`
      ],
      trap: r`빼고 나면 마지막 항 $n\cdot2^{n+1}$이 따로 남는다. 등비수열의 합만 계산하고 이 항을 빠뜨리기 쉽다.`,
      textbook: r`$S=1\cdot2+2\cdot2^2+\cdots+10\cdot2^{10}$과 $2S$를 써서 빼면 $-S=2+2^2+\cdots+2^{10}-10\cdot2^{11}$이다.`,
      practice: {
        q: r`$\displaystyle\sum_{k=1}^{10}k\cdot2^k$의 값은?`,
        a: r`$18434$`,
        how: r`$9\cdot2^{11}+2$.`,
        check: 'sig-beyond-agp', value: '18434'
      },
      standard: '[12대수03-05]'
    }
  ],
  quick: [
    { title: r`일부 합만 주어졌다`, line: r`펼쳐서 $\sum$의 성질로 조합한다.` },
    { title: r`다항식의 합`, line: r`$n=10$이면 $55$, $385$, $3025$.` },
    { title: r`$k=m$부터`, line: r`$1\sim n$에서 $1\sim(m-1)$을 뺀다.` },
    { title: r`분모가 곱`, line: r`부분분수, 차의 역수를 곱한다.` },
    { title: r`분모가 근호의 합`, line: r`유리화하면 지워진다.` },
    { title: r`$(-1)^k$`, line: r`이웃한 두 항씩 묶는다.` },
    { title: r`묶음 수열`, line: r`제$m$묶음의 끝은 $\frac{m(m+1)}2$번째.` }
  ]
};
