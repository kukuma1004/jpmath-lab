/* 수학 풀이 지침서 · 1부 대수 · 7단원 「사인법칙과 코사인법칙」 원고
   - 글 안의 $...$ 는 글줄 수식, $$...$$ 는 따로 세운 수식, **...** 는 굵게.
   - '직접 해 보기' 답은 tests/guide-book-alg-triangle.test.mjs 가 다시 계산한다.
   - 범위: [12대수02-03] 사인법칙과 코사인법칙을 이해하고 활용한다. */
const r = String.raw;

export const chapter = {
  id: 'alg-triangle',
  part: { no: 1, name: '대수' },
  no: 7,
  title: '사인법칙과 코사인법칙',
  description: '수능 대수 사인법칙과 코사인법칙: 외접원의 반지름, 사인의 비와 변의 비, 두 변과 끼인각, 세 변으로 각 구하기, 삼각형의 넓이와 내접원·외접원, 원에 내접하는 사각형, 각의 이등분선, 교과서 밖 지름길을 그림과 연습 문제로 정리했습니다.',
  searchHint: '사인법칙, 코사인법칙, 외접원',
  lead: r`삼각형 문제는 **무엇이 주어졌는지**로 법칙이 정해진다. 마주 보는 변과 각의 짝이 있으면 사인법칙, 두 변과 끼인각이나 세 변이면 코사인법칙이다. 원이 보이면 외접원의 반지름 $R$부터 찾는다.`,
  exam: [
    {
      tag: '교육과정',
      text: r`사인법칙과 코사인법칙 [12대수02-03]. 고시는 실생활 문제를 해결하는 데 활용하게 하라고 적었다.`
    },
    {
      tag: '지금까지',
      text: r`원에 내접하는 삼각형·사각형에서 사인법칙과 코사인법칙을 번갈아 쓰는 문항이 중간 번호와 빈칸 채우기 문항으로 자주 나왔다. 그림 속 길이의 비와 원주각을 읽는 힘이 관건이었다.`
    },
    {
      tag: '2028 예시',
      text: r`예시문항 19번이 [12대수02-03] 사인법칙·코사인법칙 문항이다.`,
      source: '한국교육과정평가원, 2028학년도 대학수학능력시험 예시문항 안내'
    },
    {
      tag: '풀이 습관',
      text: r`그림에 주어진 변과 각을 표시하고, 같은 원 위의 원주각, 공통인 변(대각선)을 찾는다. 공통인 변은 양쪽 삼각형에서 코사인법칙을 한 번씩 쓰는 다리다.`
    },
    {
      tag: '앞으로',
      kind: 'forecast',
      text: r`한 원에 내접하는 여러 삼각형을 오가며 $R$과 원주각으로 길이를 옮기는 문항, 넓이를 둘로 나눠 길이를 구하는 문항이 이어질 것으로 보인다.`
    }
  ],
  groups: [
    { id: 'sine', title: '사인법칙', lead: r`마주 보는 변과 각의 짝, 그리고 외접원.` },
    { id: 'cosine', title: '코사인법칙', lead: r`두 변과 끼인각, 또는 세 변.` },
    { id: 'area', title: '넓이와 활용', lead: r`넓이 공식과 원에 내접하는 도형, 넓이를 나눠 길이 구하기.` },
    { id: 'beyond', beyond: true, title: '교과서 밖 지름길', lead: r`헤론의 공식과 톨레미의 정리. 학교 서술형에서는 '교과서 방법으로는' 칸의 풀이를 쓴다.` }
  ],
  properties: [
    {
      id: 'tri-sine-law', group: 'sine', key: 'a = 2R sin A',
      title: '마주 보는 변과 각의 사인의 비는 외접원의 지름',
      aka: ['사인법칙', '외접원의 반지름', '원주각'],
      figure: 'circum',
      rule: r`삼각형 $ABC$의 외접원의 반지름을 $R$라 하면 변과 마주 보는 각의 사인의 비가 모두 $2R$로 같다.`,
      ruleTex: r`\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2R`,
      why: r`$B$에서 지름 $BA'$을 그으면 같은 호 $BC$를 보는 원주각이라 $\angle A'=\angle A$이고, 지름을 보는 $\angle BCA'$은 직각이다. 그래서 $a=2R\sin A$다.`,
      signals: [
        r`외접원의 반지름이나 넓이가 주어진다`,
        r`한 변과 마주 보는 각을 안다`,
        r`한 원 위에 점이 여러 개`
      ],
      trap: r`$\sin A$ 하나로는 $A$가 예각인지 둔각인지 모른다. $\sin A=\frac12$이면 $A$는 $30^\circ$일 수도 $150^\circ$일 수도 있다.`,
      practice: {
        q: r`외접원의 넓이가 $25\pi$인 삼각형 $ABC$에서 $\sin A=\frac35$일 때, 변 $BC$의 길이는?`,
        a: r`$6$`,
        how: r`$R=5$, $a=2R\sin A=10\cdot\frac35$.`,
        check: 'tri-sine-law', value: '6'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-ratio', group: 'sine', key: 'sin 비 = 변 비',
      title: '사인의 비는 변의 비, 가장 큰 각은 가장 긴 변 맞은편',
      aka: ['사인법칙의 변형', '변의 비', '가장 큰 각'],
      rule: r`사인법칙에서 $a:b:c=\sin A:\sin B:\sin C$다. 비가 주어지면 변을 $3k,5k,7k$처럼 놓고, 가장 긴 변의 맞은편 각에 코사인법칙을 쓴다.`,
      ruleTex: r`a:b:c=\sin A:\sin B:\sin C`,
      why: r`세 변이 모두 같은 $2R$에 각자의 사인을 곱한 것이라, $2R$를 지우면 비만 남는다.`,
      signals: [
        r`$\sin A:\sin B:\sin C=3:5:7$`,
        r`"가장 큰 각의 크기"`,
        r`$3\sin A=2\sin B$처럼 사인끼리의 관계식`
      ],
      trap: r`사인의 비는 **각의 비가 아니다**. $\sin A:\sin B=1:2$라고 $A:B=1:2$인 것은 아니다.`,
      practice: {
        q: r`삼각형 $ABC$에서 $\sin A:\sin B:\sin C=3:5:7$일 때, 가장 큰 각의 크기는?`,
        a: r`$\frac{2\pi}{3}$`,
        how: r`$a=3k$, $b=5k$, $c=7k$. $\cos C=\frac{9+25-49}{30}=-\frac12$.`,
        check: 'tri-ratio', value: r`\frac{2\pi}{3}`
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-cos-law', group: 'cosine', key: 'a² = b² + c² − 2bc cos A',
      title: '두 변과 끼인각이면 나머지 한 변',
      aka: ['코사인법칙', '피타고라스 정리의 확장', '끼인각'],
      rule: r`두 변 $b$, $c$와 끼인각 $A$를 알면 마주 보는 변 $a$가 정해진다. $A$가 직각이면 피타고라스 정리다.`,
      ruleTex: r`a^2=b^2+c^2-2bc\cos A`,
      why: r`$A$를 원점에, $AB$를 $x$축에 두면 $C(b\cos A,\ b\sin A)$, $B(c,0)$이다. 두 점 사이 거리를 계산하면 $\sin^2A+\cos^2A=1$로 정리된다.`,
      signals: [
        r`두 변의 길이와 그 사이의 각`,
        r`대각선이 두 삼각형의 공통 변`,
        r`"$\overline{BC}^2$의 값"`
      ],
      trap: r`끼인각이 아닌 각이 주어지면($b$, $c$, $B$) 이차방정식이 되어 답이 둘일 수 있다. 양수 조건과 그림으로 고른다.`,
      practice: {
        q: r`삼각형 $ABC$에서 $\overline{AB}=8$, $\overline{AC}=5$, $A=\frac\pi3$일 때, $\overline{BC}$의 길이는?`,
        a: r`$7$`,
        how: r`$64+25-2\cdot8\cdot5\cdot\frac12=49$.`,
        check: 'tri-cos-law', value: '7'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-cos-angle', group: 'cosine', key: '세 변 → cos',
      title: '세 변이면 각의 코사인, 부호로 예각·둔각',
      aka: ['코사인법칙의 변형', '둔각삼각형 판정', '세 변의 길이'],
      rule: r`세 변을 알면 각의 코사인이 바로 나온다. 분자의 부호가 곧 각의 종류다. $a^2>b^2+c^2$이면 $A$는 둔각, 같으면 직각, 작으면 예각이다.`,
      ruleTex: r`\cos A=\frac{b^2+c^2-a^2}{2bc}`,
      why: r`코사인법칙을 $\cos A$에 대해 풀었을 뿐이다. 분모 $2bc$는 양수라 부호는 분자가 정한다.`,
      signals: [
        r`세 변의 길이가 모두 주어진다`,
        r`"둔각삼각형이 되도록 하는 $x$의 범위"`,
        r`$\cos$을 구한 뒤 $\sin$이나 넓이를 묻는다`
      ],
      trap: r`둔각 판정은 **가장 긴 변**에 대해서만 하면 된다. 그리고 삼각형이 될 조건(두 변의 합 $>$ 나머지 변)을 함께 건다.`,
      practice: {
        q: r`세 변의 길이가 $4$, $5$, $6$인 삼각형에서 가장 큰 각을 $\theta$라 할 때, $\cos\theta$의 값은?`,
        a: r`$\frac{1}{8}$`,
        how: r`$\frac{16+25-36}{2\cdot4\cdot5}=\frac5{40}$.`,
        check: 'tri-cos-angle', value: '1/8'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-area', group: 'area', key: 'S = ½ab sin C',
      title: '넓이는 두 변과 끼인각의 사인',
      aka: ['삼각형의 넓이', '끼인각', 'sin(π − θ)'],
      rule: r`두 변 $a$, $b$와 끼인각 $C$로 넓이가 정해진다. 끼인각이 둔각이어도 $\sin C>0$이라 그대로 쓴다.`,
      ruleTex: r`S=\frac12ab\sin C`,
      why: r`밑변 $a$에 대한 높이가 $b\sin C$다. 둔각이면 높이가 삼각형 밖으로 나가지만 $\sin(\pi-C)=\sin C$라 식은 같다.`,
      signals: [
        r`두 변과 끼인각의 $\cos$이 주어진다`,
        r`넓이가 주어지고 끼인각이나 변을 묻는다`,
        r`평행사변형(넓이 $ab\sin\theta$)`
      ],
      trap: r`$\cos C$가 주어지면 $\sin C=\sqrt{1-\cos^2C}$로 바꾼다. 삼각형의 각이라 $\sin C$는 언제나 양수다.`,
      practice: {
        q: r`삼각형 $ABC$에서 $\overline{CA}=6$, $\overline{CB}=10$, $\cos C=-\frac45$일 때, 삼각형 $ABC$의 넓이는?`,
        a: r`$18$`,
        how: r`$\sin C=\frac35$, $\frac12\cdot6\cdot10\cdot\frac35$.`,
        check: 'tri-area', value: '18'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-area-R', group: 'area', key: 'S = abc/4R · S = rs',
      title: '넓이로 외접원·내접원의 반지름을 잇는다',
      aka: ['내접원의 반지름', '외접원의 반지름', '넓이의 두 표현'],
      rule: r`넓이 $S$는 외접원의 반지름 $R$, 내접원의 반지름 $r$와 이어진다. $s=\frac{a+b+c}2$는 둘레의 절반이다.`,
      ruleTex: r`S=\frac{abc}{4R},\qquad S=rs`,
      why: r`$S=\frac12ab\sin C$에 사인법칙 $\sin C=\frac c{2R}$를 넣으면 앞의 식이다. 내심에서 세 꼭짓점으로 나누면 높이가 $r$인 삼각형 셋이라 뒤의 식이다.`,
      signals: [
        r`"내접원의 반지름", "외접원의 반지름"을 함께 묻는다`,
        r`세 변이 주어지고 넓이를 먼저 구할 수 있다`,
        r`이등변삼각형`
      ],
      trap: r`$S=rs$의 $s$는 둘레가 아니라 **둘레의 절반**이다. 둘레를 그대로 넣으면 $r$이 절반으로 나온다.`,
      practice: {
        q: r`세 변의 길이가 $5$, $5$, $6$인 삼각형의 외접원의 반지름을 $R$, 내접원의 반지름을 $r$라 할 때, $R+r$의 값은?`,
        a: r`$\frac{37}{8}$`,
        how: r`높이 $4$, $S=12$, $s=8$. $r=\frac32$, $R=\frac{150}{48}=\frac{25}8$.`,
        check: 'tri-area-R', value: '37/8'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-cyclic', group: 'area', key: '마주 보는 각의 합 π',
      title: '원에 내접하는 사각형은 대각선 하나에 코사인법칙 두 번',
      aka: ['원에 내접하는 사각형', '대각의 합', 'cos(π − θ) = −cos θ'],
      rule: r`원에 내접하는 사각형 $ABCD$는 $A+C=\pi$라 $\cos C=-\cos A$다. 대각선 $BD$를 두 삼각형에서 코사인법칙으로 한 번씩 쓰면 $\cos A$에 대한 일차방정식이 된다.`,
      ruleTex: r`\begin{gathered}\overline{BD}^2=a^2+d^2-2ad\cos A\\ =b^2+c^2+2bc\cos A\end{gathered}`,
      why: r`$A$와 $C$는 같은 현 $BD$를 양쪽에서 보는 원주각이다. 두 호를 합하면 원 전체라 두 각의 합이 $\pi$다.`,
      signals: [
        r`네 변이 주어진 원에 내접하는 사각형`,
        r`"대각선의 길이", "$\cos A$의 값"`,
        r`마주 보는 두 각 중 하나만 준다`
      ],
      trap: r`부호를 조심한다. $C$ 쪽 식에서 $-2bc\cos C=+2bc\cos A$로 부호가 바뀐다.`,
      practice: {
        q: r`원에 내접하는 사각형 $ABCD$에서 $\overline{AB}=5$, $\overline{BC}=2$, $\overline{CD}=3$, $\overline{DA}=3$일 때, $\overline{BD}^2$의 값은?`,
        a: r`$19$`,
        how: r`$34-30\cos A=13+12\cos A$에서 $\cos A=\frac12$.`,
        check: 'tri-cyclic', value: '19'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-bisector', group: 'area', key: '넓이를 둘로 나눈다',
      title: '각의 이등분선의 길이는 넓이를 둘로 나눠 구한다',
      aka: ['각의 이등분선', '넓이 분할', '120° 이등분선'],
      figure: 'bisector',
      rule: r`$A$의 이등분선이 $BC$와 만나는 점을 $D$라 하면, 삼각형 $ABC$의 넓이는 두 삼각형 $ABD$, $ADC$의 넓이의 합이다. 끼인각이 $\frac A2$인 넓이 식 셋으로 $\overline{AD}$가 나온다. $A=120^\circ$이면 $\overline{AD}=\frac{bc}{b+c}$다.`,
      ruleTex: r`\frac12bc\sin A=\frac12c\,l\sin\frac A2+\frac12b\,l\sin\frac A2`,
      why: r`$D$에서 두 변 $AB$, $AC$로 나눠 넓이를 세면 끼인각이 둘 다 $\frac A2$다. 길이 $l$이 공통이라 한 번에 묶인다.`,
      signals: [
        r`"$\angle A$의 이등분선"`,
        r`$A=120^\circ$이고 이등분선의 길이`,
        r`넓이 비 $=$ 변의 비 $\overline{BD}:\overline{DC}=c:b$`
      ],
      trap: r`$\frac{bc}{b+c}$는 $\sin120^\circ=\sin60^\circ$라 양쪽에서 지워진 결과다. 다른 각에서는 지워지지 않으니 넓이 식을 처음부터 세운다.`,
      practice: {
        q: r`삼각형 $ABC$에서 $\overline{AB}=3$, $\overline{AC}=6$, $\angle A=\frac{2\pi}3$이다. $\angle A$의 이등분선이 변 $BC$와 만나는 점을 $D$라 할 때, $\overline{AD}$의 길이는?`,
        a: r`$2$`,
        how: r`$\frac12\cdot3\cdot6\sin120^\circ=\frac12(3+6)\,l\sin60^\circ$에서 $l=\frac{18}9$.`,
        check: 'tri-bisector', value: '2'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-beyond-heron', group: 'beyond', key: '세 변 → 넓이',
      beyond: { from: '교과서 읽을거리 · 헤론의 공식' },
      title: '세 변만으로 넓이를 바로: 헤론의 공식',
      aka: ['헤론의 공식', '세 변으로 넓이', '13 · 14 · 15'],
      rule: r`세 변 $a$, $b$, $c$와 $s=\frac{a+b+c}2$로 넓이를 바로 쓴다.`,
      ruleTex: r`S=\sqrt{s(s-a)(s-b)(s-c)}`,
      why: r`$S=\frac12bc\sin A$를 제곱하고 $\sin^2A=1-\cos^2A$에 코사인법칙을 넣은 뒤 인수분해하면 이 꼴이 된다.`,
      signals: [
        r`세 변이 모두 정수로 주어진다`,
        r`넓이만 필요하고 각은 필요 없다`,
        r`$r$, $R$을 구하는 첫 단계`
      ],
      trap: r`근호 속이 큰 수가 되기 쉽다. 곱하기 전에 소인수로 나눠 두면 제곱수가 잘 보인다($21\cdot8\cdot7\cdot6=2^4\cdot3^2\cdot7^2$).`,
      textbook: r`가장 쉬운 각의 $\cos$을 코사인법칙으로 구하고($\cos C=\frac35$), $\sin C=\frac45$로 바꿔 $\frac12ab\sin C$를 쓴다.`,
      practice: {
        q: r`세 변의 길이가 $13$, $14$, $15$인 삼각형의 넓이는?`,
        a: r`$84$`,
        how: r`$s=21$, $\sqrt{21\cdot8\cdot7\cdot6}=\sqrt{7056}$.`,
        check: 'tri-beyond-heron', value: '84'
      },
      standard: '[12대수02-03]'
    },
    {
      id: 'tri-beyond-ptolemy', group: 'beyond', key: 'PA = PB + PC',
      beyond: { from: '올림피아드 기하 · 톨레미의 정리' },
      title: '원에 내접하는 사각형: 대각선의 곱은 마주 보는 변의 곱의 합',
      aka: ['톨레미의 정리', '프톨레마이오스', '대각선의 곱'],
      figure: 'ptolemy',
      rule: r`원에 내접하는 사각형 $ABCD$에서 $\overline{AC}\cdot\overline{BD}=\overline{AB}\cdot\overline{CD}+\overline{AD}\cdot\overline{BC}$다. 정삼각형 $ABC$의 외접원의 호 $BC$ 위의 점 $P$이면 $\overline{PA}=\overline{PB}+\overline{PC}$로 줄어든다.`,
      ruleTex: r`\overline{AC}\cdot\overline{BD}=\overline{AB}\cdot\overline{CD}+\overline{AD}\cdot\overline{BC}`,
      why: r`대각선 위에 원주각이 같은 점을 잡아 닮은 삼각형 두 쌍을 만들면 두 비례식을 더한 것이 이 식이다. 정삼각형이면 세 변이 같아 한 변이 양쪽에서 지워진다.`,
      signals: [
        r`정삼각형·정사각형의 외접원 위의 점`,
        r`원에 내접하는 사각형에서 대각선의 곱`,
        r`$\overline{PA}$, $\overline{PB}$, $\overline{PC}$의 관계`
      ],
      trap: r`네 점이 한 원 위에 있고 사각형이 꼬이지 않았을 때만 성립한다. 점의 순서($A$, $B$, $C$, $D$를 원 둘레를 따라)를 확인한다.`,
      textbook: r`$\angle BPC=\frac{2\pi}3$이라 코사인법칙으로 $\overline{BC}=7$, 이어서 $\angle APB=\frac\pi3$인 삼각형 $APB$에서 $\overline{PA}^2-3\overline{PA}-40=0$을 푼다.`,
      practice: {
        q: r`정삼각형 $ABC$의 외접원에서 점 $A$를 포함하지 않는 호 $BC$ 위의 점 $P$에 대하여 $\overline{PB}=3$, $\overline{PC}=5$일 때, $\overline{PA}$의 길이는?`,
        a: r`$8$`,
        how: r`정삼각형의 한 변을 $s$라 하면 사각형 $ABPC$에서 $\overline{PA}\cdot s=\overline{PC}\cdot s+\overline{PB}\cdot s$.`,
        check: 'tri-beyond-ptolemy', value: '8'
      },
      standard: '[12대수02-03]'
    }
  ],
  quick: [
    { title: r`외접원이 보인다`, line: r`$a=2R\sin A$.` },
    { title: r`사인의 비가 주어졌다`, line: r`변의 비로 바꾸고, 가장 긴 변 맞은편에 $\cos$.` },
    { title: r`두 변과 끼인각`, line: r`코사인법칙으로 나머지 변, $\frac12ab\sin C$로 넓이.` },
    { title: r`세 변`, line: r`$\cos A=\frac{b^2+c^2-a^2}{2bc}$, 부호로 예각·둔각.` },
    { title: r`$R$와 $r$`, line: r`$S=\frac{abc}{4R}=rs$.` },
    { title: r`원에 내접하는 사각형`, line: r`$\cos C=-\cos A$, 대각선에 코사인법칙 두 번.` },
    { title: r`각의 이등분선`, line: r`넓이를 둘로 나눠 식 하나.` }
  ]
};
