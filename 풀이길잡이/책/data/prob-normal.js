/* 수학 풀이 지침서 · 3부 확률과 통계 · 9단원 「정규분포」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-prob-normal.test.mjs 가 다시 구한다. 표준정규분포표 값은 시험 안에서 밀도함수를 수치적분해 넷째 자리까지 맞는지 먼저 확인한다.
   - 범위: [12확통03-04]. 정규분포의 확률은 문제에 준 표 값으로만 구한다. */
const r = String.raw;

export const chapter = {
  id: 'prob-normal',
  part: { no: 3, name: '확률과 통계' },
  no: 9,
  title: '정규분포',
  description: '수능 확률과 통계 정규분포: 확률밀도함수의 넓이가 확률, 표준화 Z = (X − m)/σ, 대칭축 m, z가 같으면 확률도 같다, z 두 개로 m과 σ 연립, 이항분포의 정규근사, 교과서 밖 지름길(연속성 수정, 68-95-99.7 규칙)을 그림과 연습 문제로 정리했습니다.',
  searchHint: '정규분포, 표준화, 정규근사',
  lead: r`연속확률변수의 확률은 **넓이**다. 정규분포 $N(m,\sigma^2)$은 $x=m$에 대해 대칭인 종 모양이고, $Z=\frac{X-m}{\sigma}$로 바꾸면 모두 표준정규분포 $N(0,1)$ 하나로 모인다. 문제는 대부분 '대칭으로 옮기고, 표준화해서, 표의 값으로 더하고 빼기'다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`정규분포의 뜻과 성질, 이항분포와의 관계 [12확통03-04]. 확률은 문제에 준 표준정규분포표의 값으로만 구한다.`
    },
    {
      tag: '지금까지',
      text: r`두 정규분포의 그래프가 만나는 점이나 대칭 조건으로 평균을 구한 뒤 표준화하는 문항이 확률과 통계의 중간 번호에 꾸준히 나왔다. 확률밀도함수의 그래프가 주어지고 넓이로 확률을 구하는 문항도 나왔다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 13번이 [12확통03-04] 정규분포 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`종 모양을 대충 그리고 **평균 $m$에 세로선**, 구하는 영역에 빗금을 친다. 표는 $P(0\le Z\le z)$만 주므로 $0.5$에서 빼거나 두 값을 더하는 것으로 마무리한다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`두 정규분포의 평균·표준편차 관계를 조건으로 주고 표준화한 값을 비교하게 하는 문항, 이항분포를 정규분포로 근사하는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'area', title: '넓이와 표준화', lead: r`확률은 넓이. $Z=\frac{X-m}{\sigma}$로 바꾸면 표 하나로 끝난다.` },
    { id: 'use', title: '대칭과 조건', lead: r`대칭축으로 평균을, 표준화한 값 두 개로 표준편차를 찾는다.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`근사를 더 정확하게, 어림을 더 빠르게. 수능 답은 교과서 방식으로 낸다.` }
  ],
  properties: [
    {
      id: 'norm-density', group: 'area', key: '넓이가 확률',
      title: '연속확률변수의 확률은 확률밀도함수 그래프 아래의 넓이',
      aka: ['확률밀도함수', '전체 넓이 1', '연속확률변수'],
      rule: r`연속확률변수 $X$의 확률밀도함수 $f(x)$는 $f(x)\ge0$이고 그래프와 $x$축 사이의 전체 넓이가 $1$이다. $P(a\le X\le b)$는 $x=a$에서 $x=b$까지의 넓이다.`,
      ruleTex: r`\begin{gathered}P(a\le X\le b)\\ =(x=a\text{부터 }b\text{까지의 넓이})\end{gathered}`,
      why: r`이산확률변수의 막대 높이 합이 $1$이었던 것을, 막대를 아주 잘게 나누어 넓이로 바꾼 것이다. 한 점의 확률 $P(X=a)$는 넓이가 없어 $0$이다.`,
      signals: [
        r`"$f(x)=kx$ ($0\le x\le2$)가 확률밀도함수일 때"`,
        r`직선이나 꺾은선으로 된 그래프가 주어진다`,
        r`$P(X\le a)=P(X<a)$인지 묻는다`
      ],
      trap: r`$f(x)$의 값 자체는 확률이 아니다. $f(1)=\frac12$은 넓이가 아니라 높이다.`,
      practice: {
        q: r`연속확률변수 $X$가 가지는 값의 범위가 $0\le X\le2$이고 확률밀도함수가 $f(x)=kx$일 때, $P(1\le X\le2)$의 값은? (단, $k$는 상수이다.)`,
        a: r`$\frac{3}{4}$`,
        how: r`삼각형 넓이 $\frac12\cdot2\cdot2k=1$에서 $k=\frac12$, 사다리꼴 $\frac{\frac12+1}{2}\times1$.`,
        check: 'norm-density', value: '3/4'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-z', group: 'area', key: 'Z = (X − m) ÷ σ',
      title: '정규분포는 표준화하여 표준정규분포표로 구한다',
      aka: ['표준화', 'N(m, σ²) → N(0, 1)', '표준정규분포표'],
      figure: 'standardize',
      rule: r`$X$가 $N(m,\sigma^2)$을 따르면 $Z=\frac{X-m}{\sigma}$는 $N(0,1)$을 따른다. 표는 $P(0\le Z\le z)$를 주므로 '$Z\ge z$'는 $0.5$에서 빼고, '$-a\le Z\le b$'는 두 값을 더한다.`,
      ruleTex: r`P(X\ge a)=P\!\left(Z\ge\frac{a-m}{\sigma}\right)`,
      why: r`$X$에서 $m$을 빼면 가운데가 $0$으로 옮겨지고, $\sigma$로 나누면 퍼짐이 $1$로 맞춰진다. 그래서 어떤 정규분포도 표 하나로 계산한다.`,
      signals: [
        r`"$X$가 정규분포 $N(50,4^2)$을 따를 때"`,
        r`표준정규분포표가 함께 주어진다`,
        r`$P(X\ge a)$, $P(a\le X\le b)$`
      ],
      trap: r`$N(50,4^2)$에서 나누는 수는 표준편차 $4$이지 분산 $16$이 아니다. 분산으로 나누면 $z$가 $\frac{6}{16}$이 된다.`,
      practice: {
        q: r`확률변수 $X$가 정규분포 $N(50,4^2)$을 따를 때, $P(X\ge56)$의 값은? (단, $P(0\le Z\le1.5)=0.4332$로 계산한다.)`,
        a: r`$0.0668$`,
        how: r`$z=\frac{56-50}{4}=1.5$, $0.5-0.4332$.`,
        check: 'norm-z', value: '0.0668'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-sym', group: 'use', key: '대칭축이 m',
      title: '같은 확률을 주는 두 점의 한가운데가 평균',
      aka: ['정규분포의 대칭', 'P(X ≤ a) = P(X ≥ b)', '평균 찾기'],
      rule: r`$X\sim N(m,\sigma^2)$에서 $P(X\le a)=P(X\ge b)$이면 $a$와 $b$는 $m$에 대해 대칭이라 $m=\frac{a+b}2$이다. 두 정규분포 곡선의 표준편차가 같으면 만나는 점은 두 평균의 한가운데다.`,
      ruleTex: r`\begin{gathered}P(X\le a)=P(X\ge b)\\ \Rightarrow\ m=\frac{a+b}{2}\end{gathered}`,
      why: r`정규분포 곡선은 $x=m$에 대해 좌우가 똑같다. 왼쪽 꼬리와 오른쪽 꼬리의 넓이가 같으면 두 경계가 축에서 같은 거리에 있다.`,
      signals: [
        r`"$P(X\le12)=P(X\ge20)$"`,
        r`$f(a)=f(b)$, 확률밀도함수의 값이 같은 두 점`,
        r`두 정규분포 곡선이 만나는 점`
      ],
      trap: r`$P(X\le a)=P(X\le b)$이면 $a=b$다. 대칭이 쓰이는 것은 한쪽이 '$\le$', 다른 쪽이 '$\ge$'일 때다.`,
      practice: {
        q: r`확률변수 $X$가 정규분포 $N(m,\sigma^2)$을 따르고 $P(X\le12)=P(X\ge20)$일 때, $m$의 값은?`,
        a: r`$16$`,
        how: r`$\frac{12+20}{2}$.`,
        check: 'norm-sym', value: '16'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-same-z', group: 'use', key: 'z가 같으면 확률도',
      title: '서로 다른 정규분포라도 표준화한 값이 같으면 확률이 같다',
      aka: ['두 정규분포 비교', '표준점수 비교', 'z값 맞추기'],
      rule: r`$X\sim N(m_1,\sigma_1^2)$, $Y\sim N(m_2,\sigma_2^2)$에서 $P(X\ge a)=P(Y\ge b)$이면 $\frac{a-m_1}{\sigma_1}=\frac{b-m_2}{\sigma_2}$이다.`,
      ruleTex: r`\frac{a-m_1}{\sigma_1}=\frac{b-m_2}{\sigma_2}`,
      why: r`두 확률 모두 $P(Z\ge z)$ 꼴이 된다. 표준정규분포에서 같은 확률을 주는 $z$는 하나뿐이다.`,
      signals: [
        r`두 반, 두 과목처럼 평균과 표준편차가 다른 두 집단`,
        r`"$P(X\ge76)=P(Y\ge k)$일 때 $k$"`,
        r`누가 상대적으로 더 잘했는지`
      ],
      trap: r`부등호 방향이 반대이면($P(X\ge a)=P(Y\le b)$) $z$의 부호가 반대다. 두 $z$의 합이 $0$이 된다.`,
      practice: {
        q: r`두 확률변수 $X$, $Y$가 각각 정규분포 $N(60,8^2)$, $N(70,5^2)$을 따르고 $P(X\ge76)=P(Y\ge k)$일 때, 상수 $k$의 값은?`,
        a: r`$80$`,
        how: r`$\frac{76-60}{8}=2=\frac{k-70}{5}$.`,
        check: 'norm-same-z', value: '80'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-solve', group: 'use', key: 'z 두 개로 연립',
      title: '확률 두 개가 주어지면 z 두 개로 m과 σ를 연립해 구한다',
      aka: ['평균과 표준편차 구하기', '표 거꾸로 읽기', '연립방정식'],
      rule: r`$P(X\le a)$와 $P(X\ge b)$의 값이 주어지면 표를 거꾸로 읽어 $\frac{a-m}{\sigma}=z_1$, $\frac{b-m}{\sigma}=z_2$를 얻고, 두 식을 연립한다.`,
      ruleTex: r`a-m=z_1\sigma,\quad b-m=z_2\sigma`,
      why: r`미지수가 $m$, $\sigma$ 둘이라 조건이 둘 필요하다. 두 식을 빼면 $b-a=(z_2-z_1)\sigma$로 $\sigma$가 먼저 나온다.`,
      signals: [
        r`"$P(X\le40)=0.1587$, $P(X\ge70)=0.0228$"`,
        r`$m$, $\sigma$가 모두 모르는 값`,
        r`확률값이 $0.5-$(표의 값) 꼴`
      ],
      trap: r`평균보다 작은 쪽의 $z$는 음수다. $P(X\le40)=0.1587=0.5-0.3413$이면 $z_1=-1$이지 $1$이 아니다.`,
      practice: {
        q: r`확률변수 $X$가 정규분포 $N(m,\sigma^2)$을 따르고 $P(X\le40)=0.1587$, $P(X\ge70)=0.0228$일 때, $m+\sigma$의 값은? (단, $P(0\le Z\le1)=0.3413$, $P(0\le Z\le2)=0.4772$로 계산한다.)`,
        a: r`$60$`,
        how: r`$40-m=-\sigma$, $70-m=2\sigma$에서 $\sigma=10$, $m=50$.`,
        check: 'norm-solve', value: '60'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-approx', group: 'use', key: 'N(np, npq)',
      title: 'n이 충분히 크면 이항분포 B(n, p)는 정규분포 N(np, npq)로 근사한다',
      aka: ['이항분포의 정규근사', '큰 n', '이항분포와 정규분포의 관계'],
      rule: r`$X\sim B(n,p)$에서 $n$이 충분히 크면 $X$는 근사적으로 $N(np,npq)$를 따른다. 평균 $np$, 표준편차 $\sqrt{npq}$로 표준화해 표를 쓴다.`,
      ruleTex: r`B(n,p)\ \approx\ N(np,\ npq)`,
      why: r`이항분포의 막대그래프는 $n$이 커질수록 좌우로 고르게 퍼진 종 모양에 가까워진다. 그 종의 가운데와 퍼짐이 $np$와 $\sqrt{npq}$다.`,
      signals: [
        r`"$400$번 던질 때", "$100$명 중"처럼 $n$이 크다`,
        r`이항분포인데 표준정규분포표가 주어진다`,
        r`"근사적으로"`
      ],
      trap: r`분산 $npq$의 제곱근이 표준편차다. $B(400,\frac15)$은 $npq=64$, 표준편차 $8$이다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B\left(400,\dfrac15\right)$을 따를 때, $P(72\le X\le96)$의 값을 정규분포로 근사하여 구한 것은? (단, $P(0\le Z\le1)=0.3413$, $P(0\le Z\le2)=0.4772$로 계산한다.)`,
        a: r`$0.8185$`,
        how: r`$m=80$, $\sigma=8$, $P(-1\le Z\le2)=0.3413+0.4772$.`,
        check: 'norm-approx', value: '0.8185'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-beyond-half', group: 'beyond', key: '경계를 0.5 옮긴다',
      beyond: { from: '대학 통계학 · 연속성 수정' },
      title: '이항분포를 근사할 때 경계를 0.5만큼 넓히면 더 정확하다',
      aka: ['연속성 수정', '반 칸 보정', '막대와 곡선 맞추기'],
      rule: r`정수 값 $X$의 막대 하나는 $[k-0.5,\,k+0.5]$의 폭을 가진다. 그래서 $P(X\ge55)$는 $P(X\ge54.5)$로 바꾸어 표준화하면 실제 값에 더 가깝다.`,
      ruleTex: r`\begin{gathered}P(X\ge k)\\ \approx P\!\left(Z\ge\frac{k-0.5-np}{\sqrt{npq}}\right)\end{gathered}`,
      why: r`막대그래프의 넓이를 곡선 아래 넓이로 바꿀 때, $x=k$의 막대는 $k$의 왼쪽 반 칸부터 시작한다. 경계를 그대로 두면 그 반 칸이 빠진다.`,
      signals: [
        r`$n$이 그리 크지 않은 이항분포의 근사`,
        r`근사값과 실제 값의 차이를 묻는 탐구`,
        r`대학 통계·검정에서 이항 자료를 다룰 때`
      ],
      trap: r`수능과 교과서는 이 보정을 하지 **않는다**. 답을 낼 때는 아래 '교과서 방법으로는' 칸처럼 경계 그대로 표준화한다.`,
      textbook: r`경계를 옮기지 않고 $z=\frac{55-50}{5}=1$로 표준화하여 $P(X\ge55)\approx0.5-0.3413=0.1587$로 답한다. 수능 문항의 답도 이 방식이다.`,
      practice: {
        q: r`확률변수 $X$가 이항분포 $B\left(100,\dfrac12\right)$을 따를 때, 경계를 $0.5$만큼 옮겨 $P(X\ge55)$를 정규분포로 근사한 값은? (단, $P(0\le Z\le0.9)=0.3159$로 계산한다.)`,
        a: r`$0.1841$`,
        how: r`$z=\frac{54.5-50}{5}=0.9$, $0.5-0.3159$.`,
        check: 'norm-beyond-half', value: '0.1841'
      },
      standard: '[12확통03-04]'
    },
    {
      id: 'norm-beyond-rule', group: 'beyond', key: '68 · 95 · 99.7',
      beyond: { from: '통계학 · 68-95-99.7 규칙' },
      title: '평균에서 표준편차 1, 2, 3배 안의 확률은 약 68 %, 95 %, 99.7 %',
      aka: ['경험 규칙', '1σ·2σ·3σ', '어림으로 답 고르기'],
      rule: r`$P(|Z|\le1)\approx0.68$, $P(|Z|\le2)\approx0.95$, $P(|Z|\le3)\approx0.997$이다. 표가 없어도 확률의 크기를 어림하거나, 계산한 답이 맞는 크기인지 점검한다.`,
      ruleTex: r`\begin{gathered}m\pm\sigma:\ 68\%\\ m\pm2\sigma:\ 95\%\\ m\pm3\sigma:\ 99.7\%\end{gathered}`,
      why: r`표의 $P(0\le Z\le1)=0.3413$, $P(0\le Z\le2)=0.4772$, $P(0\le Z\le3)=0.4987$을 두 배 한 값이다. 세 숫자만 외우면 표의 대부분을 대신한다.`,
      signals: [
        r`"평균에서 표준편차의 $2$배 이내"`,
        r`계산 결과가 맞는 크기인지 확인하고 싶다`,
        r`꼬리 확률이 대략 $2.5\,\%$, $16\,\%$`
      ],
      trap: r`한쪽 꼬리는 나머지의 반이다. $m+2\sigma$보다 클 확률은 $5\,\%$가 아니라 약 $2.5\,\%$($0.0228$)다.`,
      textbook: r`표준화한 뒤 표의 값을 쓴다. $P(158\le X\le182)=P(-2\le Z\le2)=2\times0.4772=0.9544$.`,
      practice: {
        q: r`확률변수 $X$가 정규분포 $N(170,6^2)$을 따를 때, $P(158\le X\le182)$의 값은? (단, $P(0\le Z\le2)=0.4772$로 계산한다.)`,
        a: r`$0.9544$`,
        how: r`$m\pm2\sigma$, 약 $95\,\%$인지 어림하고 $2\times0.4772$.`,
        check: 'norm-beyond-rule', value: '0.9544'
      },
      standard: '[12확통03-04]'
    }
  ],
  quick: [
    { title: r`확률밀도함수`, line: r`확률은 넓이, 전체 넓이 $1$.` },
    { title: r`정규분포의 확률`, line: r`$Z=\frac{X-m}{\sigma}$, 표는 $0$부터.` },
    { title: r`$P(X\le a)=P(X\ge b)$`, line: r`$m=\frac{a+b}2$.` },
    { title: r`두 정규분포`, line: r`표준화한 값이 같으면 확률도 같다.` },
    { title: r`$m$, $\sigma$ 모두 모른다`, line: r`$z$ 두 개로 연립.` },
    { title: r`$n$이 큰 이항분포`, line: r`$N(np,npq)$로 근사.` }
  ]
};
