/* 수학 풀이 지침서 · 3부 확률과 통계 · 10단원 「표본평균·표본비율과 추정」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-prob-estimation.test.mjs 가 표본을 모두 나열하거나 정확한 분수로 다시 구한다. 표준정규분포표 값은 시험 안에서 수치적분으로 확인한다.
   - 범위: [12확통03-05]~[12확통03-07]. 모평균 추정은 모집단이 정규분포인 경우만, 모비율 추정은 표본의 크기가 큰 경우만 다룬다. 복잡한 신뢰구간 계산은 다루지 않는다. */
const r = String.raw;

export const chapter = {
  id: 'prob-estimation',
  part: { no: 3, name: '확률과 통계' },
  no: 10,
  title: '표본평균·표본비율과 추정',
  description: '수능 확률과 통계 통계적 추정: 표본평균의 평균 m과 분산 σ²/n, 정규모집단의 표본평균 N(m, σ²/n), 표본비율의 평균 p와 분산 pq/n, 모평균과 모비율의 신뢰구간, 신뢰구간의 길이 2kσ/√n, 교과서 밖 지름길(중심극한정리, pq ≤ 1/4로 표본 크기 정하기)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '표본평균, 표본비율, 신뢰구간',
  lead: r`표본평균 $\overline X$는 모평균 $m$을 가운데로 두고 모집단보다 $\sqrt n$배 좁게 모인다. 표본비율 $\hat p$도 같은 모양이다. 신뢰구간은 **표본에서 얻은 값을 가운데에 두고, 표준편차의 $1.96$배씩 양쪽으로** 편 구간이다. 이 단원 문항은 '평균은 그대로, 분산은 $n$으로 나누기'와 '가운데와 반폭'으로 거의 다 풀린다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`모집단과 표본 [12확통03-05], 표본평균과 모평균·표본비율과 모비율의 관계 [12확통03-06], 모평균과 모비율의 추정 [12확통03-07]. 모평균 추정은 모집단이 정규분포인 경우만, 모비율 추정은 표본의 크기가 큰 경우만 다룬다.`
    },
    {
      tag: '지금까지',
      text: r`모집단의 확률분포표를 주고 표본평균의 평균·분산이나 확률을 묻는 문항, 두 신뢰구간의 양 끝이나 길이를 비교해 표본의 크기를 구하는 문항이 확률과 통계에 거의 해마다 나왔다. 모비율은 2015 개정 교육과정에서 빠져 있었다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 6번이 [12확통03-06] 표본비율과 모비율의 관계 문항이다. 다시 들어온 모비율이 예시문항에 바로 나왔다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`표본평균이면 옆에 '$m$, $\frac{\sigma^2}{n}$', 표본비율이면 '$p$, $\frac{pq}{n}$'를 먼저 적는다. 신뢰구간은 **가운데**와 **반폭**으로 나누어 적고, 두 구간을 비교할 때는 반폭의 비로 $n$의 비를 구한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`표본비율의 분포와 모비율의 신뢰구간이 모평균 문항과 같은 틀로 나올 것으로 보인다. 개수 $X$와 비율 $\hat p=\frac Xn$을 오가는 문항에 대비한다.`
    }
  ],
  groups: [
    { id: 'sample', title: '표본평균과 표본비율', lead: r`평균은 그대로, 분산은 $n$으로 나눈다. 표준편차는 $\sqrt n$으로 나눈다.` },
    { id: 'estimate', title: '신뢰구간', lead: r`표본에서 얻은 값이 가운데, 반폭은 $1.96\times$(표준편차).` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`정규분포가 아닌 모집단, 모비율을 모를 때의 표본 크기. 수능 답은 교과서의 조건 안에서 낸다.` }
  ],
  properties: [
    {
      id: 'est-mean', group: 'sample', key: 'm, σ²/n',
      title: '표본평균 X̄의 평균은 m, 분산은 σ²/n',
      aka: ['표본평균의 평균과 분산', 'E(X̄) = m', 'V(X̄) = σ²/n'],
      rule: r`모평균이 $m$, 모분산이 $\sigma^2$인 모집단에서 크기가 $n$인 표본을 임의추출하면 표본평균 $\overline X$는 $E(\overline X)=m$, $V(\overline X)=\frac{\sigma^2}{n}$, $\sigma(\overline X)=\frac{\sigma}{\sqrt n}$이다.`,
      ruleTex: r`E(\overline X)=m,\quad V(\overline X)=\frac{\sigma^2}{n}`,
      why: r`$\overline X$는 $n$개의 값을 더해 $n$으로 나눈 것이다. 더하면 평균도 분산도 $n$배이고, $n$으로 나누면 평균은 $\frac1n$배, 분산은 $\frac1{n^2}$배다. 그래서 평균은 그대로, 분산만 $\frac1n$이 된다.`,
      signals: [
        r`모집단의 확률분포표와 "크기가 $4$인 표본을 임의추출"`,
        r`$E(\overline X)$, $V(\overline X)$, $\sigma(\overline X)$`,
        r`표본평균의 분포표에 빈칸이 있다`
      ],
      trap: r`$n$으로 나누는 것은 분산이다. 표준편차는 $\sqrt n$으로 나눈다. $\sigma(\overline X)=\frac{\sigma}{n}$이라 쓰면 틀린다.`,
      practice: {
        q: r`모집단의 확률변수 $X$가 $P(X=0)=\dfrac14$, $P(X=2)=\dfrac12$, $P(X=4)=\dfrac14$를 만족시킨다. 이 모집단에서 크기가 $4$인 표본을 임의추출하여 구한 표본평균을 $\overline X$라 할 때, $E(\overline X)+V(\overline X)$의 값은?`,
        a: r`$\frac{5}{2}$`,
        how: r`$m=2$, $\sigma^2=6-4=2$, $V(\overline X)=\frac24$, $2+\frac12$.`,
        check: 'est-mean', value: '5/2'
      },
      standard: '[12확통03-06]'
    },
    {
      id: 'est-normal', group: 'sample', key: 'N(m, σ²/n)',
      title: '정규분포를 따르는 모집단이면 X̄도 정규분포 N(m, σ²/n)을 따른다',
      aka: ['표본평균의 분포', '표본평균의 표준화', 'σ/√n으로 나누기'],
      figure: 'narrow',
      rule: r`모집단이 정규분포 $N(m,\sigma^2)$을 따르면 크기가 $n$인 표본의 표본평균 $\overline X$는 $N\!\left(m,\frac{\sigma^2}{n}\right)$을 따른다. 표준화할 때 나누는 수는 $\frac{\sigma}{\sqrt n}$이다.`,
      ruleTex: r`Z=\frac{\overline X-m}{\sigma/\sqrt n}`,
      why: r`가운데는 $m$ 그대로이고 퍼짐만 $\sqrt n$배 좁아진다. 그림의 두 곡선이 그 모습이다. 표본이 클수록 표본평균은 모평균 가까이 모인다.`,
      signals: [
        r`"모집단이 정규분포 $N(50,8^2)$을 따르고 크기가 $16$인 표본"`,
        r`$P(\overline X\ge a)$`,
        r`표준정규분포표가 함께 주어진다`
      ],
      trap: r`$\sigma$로 나누면 표본평균이 아니라 개체 하나의 확률이다. $N(50,8^2)$, $n=16$이면 $\frac{8}{\sqrt{16}}=2$로 나눈다.`,
      practice: {
        q: r`정규분포 $N(50,8^2)$을 따르는 모집단에서 크기가 $16$인 표본을 임의추출하여 구한 표본평균을 $\overline X$라 할 때, $P(\overline X\ge52)$의 값은? (단, $P(0\le Z\le1)=0.3413$으로 계산한다.)`,
        a: r`$0.1587$`,
        how: r`$\sigma(\overline X)=\frac84=2$, $z=1$, $0.5-0.3413$.`,
        check: 'est-normal', value: '0.1587'
      },
      standard: '[12확통03-06]'
    },
    {
      id: 'est-prop', group: 'sample', key: 'p, pq/n',
      title: '표본비율 p̂의 평균은 p, 분산은 pq/n이고 n이 크면 정규분포로 본다',
      aka: ['표본비율의 분포', 'E(p̂) = p', 'V(p̂) = pq/n'],
      rule: r`모비율이 $p$인 모집단에서 크기가 $n$인 표본의 표본비율 $\hat p=\frac Xn$ ($X$는 특성을 가진 개수)은 $E(\hat p)=p$, $V(\hat p)=\frac{pq}{n}$이다. $n$이 충분히 크면 $\hat p$는 근사적으로 $N\!\left(p,\frac{pq}{n}\right)$을 따른다.`,
      ruleTex: r`E(\hat p)=p,\quad V(\hat p)=\frac{pq}{n}`,
      why: r`개수 $X$는 $B(n,p)$를 따르니 평균 $np$, 분산 $npq$다. $n$으로 나누면 평균은 $p$, 분산은 $n^2$으로 나누어 $\frac{pq}{n}$이다. 8단원과 9단원을 이어 붙인 것이다.`,
      signals: [
        r`"모비율이 $0.2$인 모집단에서 $400$명을 임의추출"`,
        r`표본비율 $\hat p$가 어떤 값 이상일 확률`,
        r`'모비율', '표본비율'이라는 말`
      ],
      trap: r`개수의 분산은 $npq$, 비율의 분산은 $\frac{pq}{n}$이다. 문제가 개수를 묻는지 비율을 묻는지부터 본다.`,
      practice: {
        q: r`모비율이 $0.2$인 모집단에서 크기가 $400$인 표본을 임의추출하여 구한 표본비율을 $\hat p$라 할 때, $P(\hat p\ge0.23)$의 값을 정규분포로 근사하여 구한 것은? (단, $P(0\le Z\le1.5)=0.4332$로 계산한다.)`,
        a: r`$0.0668$`,
        how: r`$\sigma(\hat p)=\sqrt{\frac{0.2\times0.8}{400}}=0.02$, $z=1.5$, $0.5-0.4332$.`,
        check: 'est-prop', value: '0.0668'
      },
      standard: '[12확통03-06]'
    },
    {
      id: 'est-interval', group: 'estimate', key: 'x̄ ± 1.96σ/√n', keyTex: r`\bar x\pm1.96\,\sigma/\sqrt n`,
      title: '모평균의 신뢰도 95 % 신뢰구간은 x̄를 가운데에 두고 양쪽으로 1.96σ/√n',
      aka: ['모평균의 신뢰구간', '신뢰도 95 %, 99 %', '구간의 가운데는 x̄'],
      figure: 'interval',
      rule: r`정규모집단에서 크기 $n$인 표본의 평균이 $\overline x$이면 $m$의 신뢰도 $95\,\%$ 신뢰구간은 아래와 같다. $99\,\%$이면 $1.96$ 대신 $2.58$이다.`,
      ruleTex: r`\begin{gathered}\overline x-1.96\frac{\sigma}{\sqrt n}\le m\\ \le\overline x+1.96\frac{\sigma}{\sqrt n}\end{gathered}`,
      why: r`$P(|Z|\le1.96)=0.95$의 $Z$ 자리에 $\frac{\overline X-m}{\sigma/\sqrt n}$을 넣고 $m$에 대해 정리했다. 그래서 가운데는 언제나 $\overline x$다.`,
      signals: [
        r`"신뢰도 $95\,\%$로 추정한 모평균 $m$에 대한 신뢰구간이 $a\le m\le b$"`,
        r`$a+b$ 또는 $b-a$를 묻는다`,
        r`$\overline x$와 $\sigma$ 가운데 하나를 모른다`
      ],
      trap: r`구간의 가운데는 표본평균 $\overline x$이지 모평균 $m$이 아니다. 그래서 $a+b=2\overline x$이다.`,
      practice: {
        q: r`정규분포 $N(m,10^2)$을 따르는 모집단에서 크기가 $25$인 표본을 임의추출하여 얻은 표본평균이 $60$이었다. 이것으로 구한 모평균 $m$의 신뢰도 $95\,\%$ 신뢰구간이 $a\le m\le b$일 때, $b$의 값은? (단, $P(|Z|\le1.96)=0.95$로 계산한다.)`,
        a: r`$63.92$`,
        how: r`반폭 $1.96\times\frac{10}{5}=3.92$, $60+3.92$.`,
        check: 'est-interval', value: '63.92'
      },
      standard: '[12확통03-07]'
    },
    {
      id: 'est-length', group: 'estimate', key: '길이 2kσ/√n',
      title: '신뢰구간의 길이는 2kσ/√n이라 x̄와 상관없고, n을 4배 하면 반이 된다',
      aka: ['신뢰구간의 길이', '표본의 크기 구하기', '두 신뢰구간 비교'],
      rule: r`신뢰구간의 길이는 $b-a=2k\frac{\sigma}{\sqrt n}$이다(신뢰도 $95\,\%$이면 $k=1.96$, $99\,\%$이면 $k=2.58$). 표본평균과 상관없고, 신뢰도가 높을수록 길고, 표본이 클수록 짧다.`,
      ruleTex: r`b-a=2k\frac{\sigma}{\sqrt n}`,
      why: r`양 끝 $\overline x\pm k\frac{\sigma}{\sqrt n}$의 차에서 $\overline x$가 지워진다. $\sqrt n$이 분모에 있어 $n$을 $4$배 하면 길이가 반, $9$배 하면 $\frac13$이다.`,
      signals: [
        r`두 신뢰구간의 길이를 비교한다`,
        r`"길이가 ~ 이하가 되도록 하는 $n$의 최솟값"`,
        r`신뢰도 $95\,\%$와 $99\,\%$가 함께 나온다`
      ],
      trap: r`길이를 반으로 줄이려면 표본의 크기를 $2$배가 아니라 $4$배로 한다.`,
      practice: {
        q: r`모표준편차가 $10$인 정규분포를 따르는 모집단에서 크기가 $n$인 표본을 임의추출하여 모평균을 신뢰도 $95\,\%$로 추정할 때, 신뢰구간의 길이가 $7.84$ 이하가 되도록 하는 $n$의 최솟값은? (단, $P(|Z|\le1.96)=0.95$로 계산한다.)`,
        a: r`$25$`,
        how: r`$2\times1.96\times\frac{10}{\sqrt n}\le7.84$에서 $\sqrt n\ge5$.`,
        check: 'est-length', value: '25'
      },
      standard: '[12확통03-07]'
    },
    {
      id: 'est-prop-interval', group: 'estimate', key: '가운데 p̂', keyTex: r`\text{가운데 }\hat p`,
      title: '모비율의 신뢰구간은 표본비율 p̂를 가운데에 두고 양쪽으로 1.96√(p̂q̂/n)',
      aka: ['모비율의 신뢰구간', '모비율의 추정', 'q̂ = 1 − p̂'],
      rule: r`표본의 크기 $n$이 충분히 클 때 표본비율이 $\hat p$이면 모비율 $p$의 신뢰도 $95\,\%$ 신뢰구간은 아래와 같다($\hat q=1-\hat p$).`,
      ruleTex: r`\begin{gathered}\hat p-1.96\sqrt{\frac{\hat p\hat q}{n}}\le p\\ \le\hat p+1.96\sqrt{\frac{\hat p\hat q}{n}}\end{gathered}`,
      why: r`모평균의 신뢰구간에서 $\frac{\sigma}{\sqrt n}$ 자리에 표본비율의 표준편차 $\sqrt{\frac{pq}{n}}$을 넣은 것이다. 모비율 $p$는 모르는 값이라 그 자리에 표본비율 $\hat p$를 쓴다.`,
      signals: [
        r`"$400$명을 조사하였더니 $80$명이"`,
        r`모비율 $p$에 대한 신뢰구간`,
        r`이번 교육과정에서 다시 들어온 내용`
      ],
      trap: r`비율은 소수로 넣는다. $20\,\%$를 $20$으로 넣거나, 근호 밖에서 $n$을 곱하면 틀린다.`,
      practice: {
        q: r`어느 고등학교 학생 중 $400$명을 임의추출하여 조사하였더니 $80$명이 자전거로 통학하였다. 이 고등학교 학생 중 자전거로 통학하는 학생의 비율 $p$를 신뢰도 $95\,\%$로 추정한 신뢰구간이 $a\le p\le b$일 때, $a$의 값은? (단, $P(|Z|\le1.96)=0.95$로 계산한다.)`,
        a: r`$0.1608$`,
        how: r`$\hat p=0.2$, $\sqrt{\frac{0.2\times0.8}{400}}=0.02$, $0.2-1.96\times0.02$.`,
        check: 'est-prop-interval', value: '0.1608'
      },
      standard: '[12확통03-07]'
    },
    {
      id: 'est-beyond-clt', group: 'beyond', key: '정규가 아니어도',
      beyond: { from: '대학 통계학 · 중심극한정리' },
      title: '모집단이 정규분포가 아니어도 n이 크면 X̄는 정규분포에 가깝다',
      aka: ['중심극한정리', '주사위 눈의 평균', '이항분포 근사의 뿌리'],
      rule: r`모평균 $m$, 모분산 $\sigma^2$인 모집단이면 어떤 분포든 $n$이 충분히 클 때 $\overline X$는 근사적으로 $N\!\left(m,\frac{\sigma^2}{n}\right)$을 따른다. 이것을 중심극한정리라 한다.`,
      ruleTex: r`\overline X\ \approx\ N\!\left(m,\ \frac{\sigma^2}{n}\right)`,
      why: r`9단원의 '이항분포를 정규분포로 근사'가 이 정리의 한 경우다. $0$과 $1$만 가지는 모집단의 표본평균이 표본비율이고, 그 $n$배가 이항분포다.`,
      signals: [
        r`주사위 눈처럼 정규분포가 아닌 모집단`,
        r`$n$이 크고 표준정규분포표가 주어진다`,
        r`대학 통계, 실험 보고서`
      ],
      trap: r`교과서와 수능은 모평균 추정에서 모집단이 정규분포인 경우만 다룬다. 문제에 그 조건이 없으면 표본평균의 분포표를 직접 만드는 문항인지 먼저 본다.`,
      textbook: r`모집단이 정규분포라는 조건이 있을 때만 $\overline X$를 $N\!\left(m,\frac{\sigma^2}{n}\right)$으로 보고 표준화한다. 그 조건이 없고 $n$이 작으면 성질 1처럼 평균과 분산만 구하거나 분포표를 직접 만든다.`,
      practice: {
        q: r`주사위 한 개를 $105$번 던질 때 나오는 눈의 수의 평균을 $\overline X$라 하자. $P\!\left(\overline X\ge\dfrac{11}{3}\right)$의 값을 정규분포로 근사하여 구한 것은? (단, $P(0\le Z\le1)=0.3413$으로 계산한다.)`,
        a: r`$0.1587$`,
        how: r`$m=\frac72$, $\sigma^2=\frac{35}{12}$, $\sigma(\overline X)=\sqrt{\frac{35}{12\cdot105}}=\frac16$, $z=1$.`,
        check: 'est-beyond-clt', value: '0.1587'
      },
      standard: '[12확통03-06]'
    },
    {
      id: 'est-beyond-quarter', group: 'beyond', key: 'pq ≤ 1/4',
      beyond: { from: '대학 통계학 · 표본 크기 정하기' },
      title: '모비율을 모를 때는 pq ≤ 1/4로 표본의 크기를 넉넉히 잡는다',
      aka: ['표본 크기 정하기', '여론조사의 표본 수', 'p(1 − p)의 최댓값'],
      rule: r`$p(1-p)$는 $p=\frac12$일 때 가장 커서 $\frac14$이다. 그래서 신뢰도 $95\,\%$ 신뢰구간의 길이를 $L$ 이하로 하려면 $p$를 몰라도 $\frac{1.96}{\sqrt n}\le L$, 곧 $n\ge\left(\frac{1.96}{L}\right)^2$이면 된다.`,
      ruleTex: r`2\times1.96\sqrt{\frac{pq}{n}}\le\frac{1.96}{\sqrt n}`,
      why: r`신뢰구간의 길이는 $pq$가 클수록 길다. 가장 긴 경우에 맞추어 $n$을 정하면 실제 모비율이 무엇이든 길이가 $L$을 넘지 않는다.`,
      signals: [
        r`여론조사에서 몇 명을 조사할지 정한다`,
        r`"모비율을 모를 때"`,
        r`표본비율이 문제에 주어지지 않았다`
      ],
      trap: r`표본비율 $\hat p$가 주어지면 그 값을 쓴다. $\frac14$로 바꾸면 $n$이 필요보다 커진다.`,
      textbook: r`문제에 표본비율 $\hat p$가 주어지면 $2\times1.96\sqrt{\frac{\hat p\hat q}{n}}\le L$에 그 값을 넣어 $n$의 범위를 구한다.`,
      practice: {
        q: r`모비율을 모르는 모집단에서 크기가 $n$인 표본을 임의추출하여 모비율을 신뢰도 $95\,\%$로 추정하려 한다. 표본비율이 어떤 값이 나오든 신뢰구간의 길이가 $0.098$ 이하가 되도록 하는 $n$의 최솟값은? (단, $P(|Z|\le1.96)=0.95$로 계산한다.)`,
        a: r`$400$`,
        how: r`$\frac{1.96}{\sqrt n}\le0.098$에서 $\sqrt n\ge20$.`,
        check: 'est-beyond-quarter', value: '400'
      },
      standard: '[12확통03-07]'
    }
  ],
  quick: [
    { title: r`표본평균의 평균·분산`, line: r`$m$, $\frac{\sigma^2}{n}$. 표준편차는 $\frac{\sigma}{\sqrt n}$.` },
    { title: r`정규모집단의 $\overline X$`, line: r`$\frac{\sigma}{\sqrt n}$으로 나누어 표준화.` },
    { title: r`표본비율`, line: r`$p$, $\frac{pq}{n}$. 개수 $X$의 분산과 구별.` },
    { title: r`신뢰구간의 양 끝`, line: r`가운데 $\overline x$, 반폭 $1.96\frac{\sigma}{\sqrt n}$.` },
    { title: r`신뢰구간의 길이`, line: r`$2k\frac{\sigma}{\sqrt n}$, $n$은 길이 비의 제곱으로.` },
    { title: r`모비율의 신뢰구간`, line: r`가운데 $\hat p$, 반폭 $1.96\sqrt{\frac{\hat p\hat q}{n}}$.` }
  ]
};
