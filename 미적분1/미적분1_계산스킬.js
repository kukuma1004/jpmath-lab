(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

  const groups={
    limit:{name:'극한·연속 계산',color:'#C1442D',dark:'#71301F'},
    differentiate:{name:'미분 계산',color:'#2B6CA3',dark:'#173E5E'},
    graph:{name:'도함수·그래프 실전',color:'#176B5B',dark:'#123F34'},
    integral:{name:'적분·변화량 계산',color:'#7A4E8C',dark:'#493055'},
    // 대단원 보스. 한 갈래의 색이 아니라 단원 전체를 두르는 색이다.
    unit:{name:'대단원 총력전',color:'#8A5A2B',dark:'#4E3319'}
  };
  const S=(id,code,title,desc,group,tag,formula,routine,trap)=>({id,code,title,desc,group,tag,formula,routine,trap});
  const skillList=[
    S('limit_factor','L01','0/0꼴 인수분해','공통인수 (x−a)를 찾아 약분하는 루틴','limit','교과 핵심','0/0 → 인수분해 → 약분 → 대입',['먼저 그대로 대입해 0/0인지 확인','분자와 분모에서 (x−a)를 찾기','약분한 뒤 x=a를 대입'],'0/0을 곧바로 0으로 판단하지 마세요.'),
    S('limit_rationalize','L02','0/0꼴 유리화','근호식에 켤레식을 곱하는 루틴','limit','교과 핵심','(√A−√B)(√A+√B)=A−B',['근호 차의 켤레식을 확인','분자·분모에 같은 켤레식 곱하기','인수를 약분한 뒤 대입'],'켤레식은 부호만 반대로 바꿉니다.'),
    S('limit_infinity_ratio','L03','∞/∞꼴 최고차항 비교','분자·분모의 최고차항만 남기는 루틴','limit','교과 핵심','같은 차수 → 최고차항 계수의 비',['분자와 분모의 최고차수 확인','가장 높은 차수로 나누기','낮은 차수 항은 0으로 보내기'],'차수가 다르면 계수의 비만 볼 수 없습니다.'),
    S('limit_infinity_diff','L04','∞−∞꼴 정리','통분 또는 유리화로 한 덩어리 만들기','limit','수능 실전','∞−∞ → 통분/유리화 → 0/0 또는 상수',['두 항을 바로 따로 계산하지 않기','근호면 유리화, 분수면 통분','정리된 식에서 최고차항 비교'],'∞−∞는 0이 아니라 미정형입니다.'),
    S('limit_one_sided','L05','좌극한·우극한과 절댓값','다가가는 방향에 따른 부호 판정','limit','교과 핵심','|x|/x = −1 (x<0), 1 (x>0)',['기준점의 왼쪽과 오른쪽을 분리','절댓값 안의 부호를 먼저 결정','두 극한이 같을 때만 양쪽 극한 존재'],'좌극한과 우극한 중 하나만 구하고 끝내지 마세요.'),
    S('continuity_parameter','L06','연속 조건과 미정계수','극한값과 함숫값을 일치시키기','limit','교과 핵심','lim f(x) = f(a)',['좌우극한이 존재하는지 확인','극한값을 간단히 계산','그 값을 f(a)와 같게 놓기'],'함숫값만 정해져 있어도 극한이 다르면 불연속입니다.'),
    S('squeeze_limit','L07','샌드위치 정리 계산','양쪽에서 끼워 극한을 결정','limit','교과 심화','|g(x)|≤M, h(x)→0 ⇒ h(x)g(x)→0',['곱해진 함수 g(x)의 절댓값 범위 확인','전체 식을 쉬운 두 식 사이에 끼우기','양쪽 극한이 같음을 확인'],'미적분Ⅱ의 삼각함수를 사용하지 않고 유계 조건만으로 판단합니다.'),
    S('lhopital','L08','로피탈 정리','다항함수의 0/0꼴 극한을 빠르게 검산하는 보조 도구','limit','교육과정 밖 검산','0/0 또는 ∞/∞에서 lim f/g = lim f′/g′',['먼저 대입해 0/0 또는 ∞/∞인지 확인','분자와 분모를 각각 한 번 미분','검산값을 인수분해·유리화 풀이와 비교'],'학교 시험과 수능의 풀이에는 인수분해·유리화 등 교육과정 안의 방법을 먼저 사용하세요.'),
    S('derivative_definition','D08','미분계수의 정의','차분몫의 극한을 도함수 값으로 연결','differentiate','교과 핵심',"f′(a)=lim[h→0]{f(a+h)−f(a)}/h",['분자에 f(a+h)와 f(a)를 정확히 대입','전개 후 h를 공통인수로 묶기','h를 약분한 뒤 h→0'],'분모 h를 약분하기 전에 h=0을 대입하지 마세요.'),
    S('differentiate_polynomial','D09','다항함수 빠른 미분','계수×지수, 지수는 하나 내리기','differentiate','교과 핵심',"(axⁿ)′=anxⁿ⁻¹",['각 항을 따로 미분','계수에 기존 지수를 곱하기','상수항은 0으로 처리'],'지수만 내리고 계수에 곱하지 않는 실수를 조심하세요.'),
    S('product_rule','D10','곱의 미분법','앞미분×뒤 + 앞×뒤미분','differentiate','교과 핵심',"(fg)′=f′g+fg′",['두 함수를 앞과 뒤로 구분','앞만 미분한 항 작성','뒤만 미분한 항을 더하기'],'두 함수를 동시에 미분한 f′g′가 아닙니다.'),
    S('tangent_equation','D11','접선의 방정식','기울기와 접점을 한 번에 대입','differentiate','교과 핵심',"y−f(a)=f′(a)(x−a)",['접점의 y좌표 f(a) 계산','접선 기울기 f′(a) 계산','점-기울기 공식에 대입'],'접점의 x좌표 a를 기울기로 착각하지 마세요.'),
    S('monotonic_interval','G12','증가·감소 구간','도함수의 부호표를 구간으로 읽기','graph','교과 핵심',"f′>0 증가, f′<0 감소",['도함수의 근으로 수직선을 분할','각 구간에서 도함수 부호 판정','양수 구간과 음수 구간을 기록'],'f의 부호가 아니라 f′의 부호를 봅니다.'),
    S('extrema_sign','G13','극대·극소 부호 변화','+→−와 −→+를 즉시 판정','graph','교과 핵심',"+→− 극대, −→+ 극소",['임계점 왼쪽 부호 확인','오른쪽 부호 확인','증가·감소의 전환으로 이름 결정'],'f′(a)=0만으로 극값이라고 단정할 수 없습니다.'),
    S('cubic_extrema','G14','삼차함수의 극값 조건',"f′의 판별식으로 개형 결정",'graph','수능 실전','ax³+bx²+cx+d: b²−3ac>0',['삼차함수를 한 번 미분','이차 도함수의 판별식 계산','서로 다른 두 실근 조건 D>0 적용'],'D=0이면 수평접선은 있지만 극값은 없습니다.'),
    S('quartic_shape','G15','사차함수와 도함수','세 임계점의 극대·극소 배열','graph','수능 실전',"f′의 부호: − + − + ⇒ 극소·극대·극소",['삼차 도함수의 실근을 순서대로 표시','각 구간의 부호를 번갈아 기록','원함수의 오르내림으로 개형 결정'],'도함수의 그래프와 원함수의 그래프를 혼동하지 마세요.'),
    S('real_roots','G16','방정식의 실근 개수','그래프와 수평선의 교점 세기','graph','수능 실전','f(x)=k의 실근 수 = y=f(x)와 y=k의 교점 수',['함수의 극댓값과 극솟값 확인','수평선 y=k의 높이 비교','접하는 경우 중근까지 포함해 서로 다른 근 세기'],'중근은 교점 하나이므로 서로 다른 실근은 한 개로 셉니다.'),
    S('mean_value','G17','평균값 정리·롤의 정리','평균변화율과 같은 순간기울기','graph','교과 핵심',"f′(c)={f(b)−f(a)}/{b−a}",['구간에서 연속·내부에서 미분가능 확인','양 끝점으로 평균변화율 계산','f′(c)와 같게 놓아 c 찾기'],'c는 반드시 열린구간 (a,b) 안에 있어야 합니다.'),
    S('motion_rate','G18','속도와 가속도','위치→속도→가속도 순서','graph','교과 핵심',"v(t)=s′(t), a(t)=v′(t)",['다항식 위치함수를 한 번 미분해 속도','속도를 한 번 더 미분해 가속도','묻는 시각을 마지막에 대입'],'속력은 |v|이고 속도 v와 구분해야 합니다.'),
    S('horizontal_tangent','G19','수평접선과 접선 개수','도함수의 근을 그래프 조건으로 변환','graph','수능 실전',"수평접선 ⇔ f′(x)=0",['접선의 기울기 조건을 도함수 식으로 변환','도함수 방정식의 서로 다른 실근 계산','각 근이 실제 접점이 되는지 확인'],'중근에서는 수평접선이 하나만 생깁니다.'),
    S('antiderivative','I20','부정적분 기본','지수를 하나 올리고 새 지수로 나누기','integral','교과 핵심','∫xⁿdx=xⁿ⁺¹/(n+1)+C',['각 항의 지수를 하나 올리기','올라간 새 지수로 계수 나누기','마지막에 적분상수 C 붙이기'],'부정적분에서 +C를 빠뜨리지 마세요.'),
    S('initial_antiderivative','I21','조건으로 원함수 결정','적분상수 C를 주어진 값으로 결정','integral','교과 핵심',"F′=f, F(a)=b로 C 결정",['도함수를 부정적분','원함수에 조건의 x값 대입','등식으로 적분상수 C 계산'],'조건을 적용하기 전에 C를 임의로 0으로 두지 마세요.'),
    S('definite_integral','I22','정적분 계산','원시함수에 위끝−아래끝 대입','integral','교과 핵심','∫[a→b]f(x)dx=F(b)−F(a)',['먼저 원시함수 F 찾기','위끝값 F(b) 계산','아래끝값 F(a)를 빼기'],'아래끝값 앞의 마이너스를 분배하세요.'),
    S('integral_symmetry','I23','정적분의 대칭성','홀함수·짝함수를 구간과 함께 판정','integral','수능 실전','홀함수: ∫[−a→a]f=0',['적분구간이 원점 대칭인지 확인','함수가 홀함수인지 짝함수인지 판정','홀함수면 0, 짝함수면 두 배'],'함수의 대칭성과 구간의 대칭이 모두 필요합니다.'),
    S('area_axis','I24','곡선과 x축 사이 넓이','부호가 바뀌는 지점에서 구간 분할','integral','교과 핵심','넓이=∫|f(x)|dx',['x축과 만나는 점을 먼저 찾기','부호가 바뀌는 곳에서 구간 나누기','음수 구간 적분값은 부호를 바꾸어 더하기'],'정적분값과 넓이는 음수 구간에서 다릅니다.'),
    S('area_between','I25','두 곡선 사이 넓이','위 함수−아래 함수의 정적분','integral','수능 실전','넓이=∫|f(x)−g(x)|dx',['두 곡선의 교점으로 구간 확인','각 구간에서 위아래 함수 판정','위−아래를 적분해 양수 넓이로 합하기'],'그래프의 위아래가 바뀌면 식의 순서도 바뀝니다.'),
    S('distance_velocity','I26','속도에서 이동거리','속도의 부호가 바뀌면 절댓값 적분','integral','수능 실전','이동거리=∫|v(t)|dt',['v(t)=0인 시각 찾기','속도의 부호가 바뀌는 구간 분할','각 구간의 변위를 절댓값으로 더하기'],'이동거리는 전체 변위의 절댓값과 다를 수 있습니다.'),
    S('fundamental_theorem','I27','정적분으로 정의된 함수','적분으로 정의된 함수의 미분','integral','수능 실전',"F(x)=∫[a→x]f(t)dt ⇒ F′(x)=f(x)",['적분의 위끝이 x인지 확인','적분 안의 변수 t를 임시 변수로 읽기','F′(x)에 위끝 x를 대입해 마무리'],'미적분Ⅱ의 합성함수 미분을 섞지 않고 위끝이 x인 경우만 다룹니다.')
,
    /* 대단원 보스. 스킬 보스 스물여덟은 하나씩 잘게 쪼개져 있어 짧게 붙기는
       좋은데, 단원 전체를 한 번에 겨루는 자리가 없었다. 셋을 둔다. */
    S('unit_limit','U1','극한과 연속 총력전','극한과 연속 여덟 스킬을 뒤섞어 겨룬다','unit','대단원','극한과 연속 전 범위',['극한과 연속의 모든 스킬이 섞여 나옵니다','한 묶음 안에서 같은 스킬은 두 번 나오지 않습니다','약한 갈래가 있으면 반드시 걸립니다'],'한 갈래만 파고들면 묶음을 못 채웁니다'),
    S('unit_differentiate','U2','미분 총력전','미분법과 도함수의 활용 열두 스킬을 뒤섞어 겨룬다','unit','대단원','미분 전 범위',['미분의 모든 스킬이 섞여 나옵니다','한 묶음 안에서 같은 스킬은 두 번 나오지 않습니다','약한 갈래가 있으면 반드시 걸립니다'],'한 갈래만 파고들면 묶음을 못 채웁니다'),
    S('unit_integral','U3','적분 총력전','적분 여덟 스킬을 뒤섞어 겨룬다','unit','대단원','적분 전 범위',['적분의 모든 스킬이 섞여 나옵니다','한 묶음 안에서 같은 스킬은 두 번 나오지 않습니다','약한 갈래가 있으면 반드시 걸립니다'],'한 갈래만 파고들면 묶음을 못 채웁니다'),
    /* 과목 최종 보스. 대단원 셋을 관문으로 차례로 겨루고, 마지막 관문은 전 범위다. */
    S('final_calculus','FC','미적분Ⅰ 최종전','극한, 미분, 적분을 한 판에 겨룬다','unit','과목 최종전','미적분Ⅰ 전 범위',['첫 관문은 극한과 연속, 둘째는 미분, 셋째는 적분에서 네 문제씩 나옵니다','마지막 관문은 스물여덟 스킬이 모두 섞입니다','관문을 깰 때마다 체력이 조금 돌아옵니다'],'앞 관문에서 너무 많이 맞으면 마지막 관문까지 버티지 못합니다')
  ];
  const skills=Object.fromEntries(skillList.map(s=>[s.id,s]));


  // ── 난이도 ────────────────────────────────────────────────────────────
  // 기본은 지금까지의 문제를 그대로 둔다. 응용·심화는 "계수와 차수가 늘 같아서
  // 답이 그대로 나오는" 문제를 깨는 데 목적이 있다.
  const LEVELS=[
    {id:'basic', name:'기본', tag:'BASIC', desc:'직접 계산형을 반복해 한 가지 핵심 루틴을 굳힙니다.'},
    {id:'applied', name:'응용', tag:'APPLIED', desc:'식의 위치와 조건이 달라지는 2단계 변형을 해결합니다.'},
    {id:'deep', name:'심화', tag:'DEEP', desc:'역조건·부호·풀이 선택까지 판단하는 다른 구조의 문제를 해결합니다.'}
  ];
  let currentLevel='basic';

  /* 스물여덟 스킬이 모두 기본·응용·심화를 갖는다. 대단원도 멤버를 따라 문제가 달라진다. */
  const hasLevels=id=>!!UNIT_MEMBERS[id]||!!window.JPBank.banks.calculus[id];
  const UNIT_LEVEL_DESC={
    basic:'전 범위가 기본형으로 섞여 나옵니다.',
    applied:'같은 범위가 2단계 변형으로 나옵니다.',
    deep:'역조건과 부호, 풀이 선택까지 묻습니다.'
  };
  const levelDesc=(skillId,levelId)=>(UNIT_MEMBERS[skillId]&&UNIT_LEVEL_DESC[levelId])||LEVELS.find(l=>l.id===levelId).desc;
  /* 대단원 보스가 어느 스킬에서 문제를 뽑는지. 보스 설정보다 앞에 둔다 —
     설정은 파일 아래쪽에 있어서, 문제를 만드는 쪽에서 그것을 바로 보면
     아직 만들어지기 전이라 터진다. 설정 쪽이 이 명단을 가져다 쓴다. */
  const UNIT_MEMBERS={
    unit_limit:['limit_factor','limit_rationalize','limit_infinity_ratio','limit_infinity_diff','limit_one_sided','continuity_parameter','squeeze_limit','lhopital'],
    unit_differentiate:['derivative_definition','differentiate_polynomial','product_rule','tangent_equation','monotonic_interval','extrema_sign','cubic_extrema','quartic_shape','real_roots','mean_value','motion_rate','horizontal_tangent'],
    unit_integral:['antiderivative','initial_antiderivative','definite_integral','integral_symmetry','area_axis','area_between','distance_velocity','fundamental_theorem'],
  };
  const FINAL_STAGES=[['극한과 연속','#a77dff','unit_limit'],['미분','#2fd6a8','unit_differentiate'],['적분','#ff6fb4','unit_integral']].map(([name,tint,id])=>({name,tint,members:UNIT_MEMBERS[id]}));
  UNIT_MEMBERS.final_calculus=FINAL_STAGES.flatMap(s=>s.members);
  FINAL_STAGES.push({name:'전 범위',tint:'#ffe08a',members:UNIT_MEMBERS.final_calculus});

  /* 문제는 보스전/문제은행/calculus.js 가 만든다. 예제·5문제·60초·보스가 같은 문제를 쓴다.
     대단원 총력전은 제 문제가 없고 멤버 스킬에서 하나씩 골라 낸다. */
  const bank=window.JPBank;
  const names=Object.fromEntries(skillList.map(s=>[s.id,`${s.code} ${s.title}`]));
  function makeQuestion(id,level=currentLevel,state={}){
    const lv=LEVELS.some(x=>x.id===level)?level:'basic',members=UNIT_MEMBERS[id];
    return members?bank.mixed('calculus',members,lv,state,names):bank.make('calculus',id,lv,state);
  }

  const excluded={
    quotient_rule:'몫의 미분법 · 미적분Ⅱ',
    chain_rule:'합성함수의 미분법 · 미적분Ⅱ',
    higher_derivative:'고계도함수 · 미적분Ⅰ 범위 밖',
    implicit_derivative:'음함수 미분 · 미적분Ⅱ'
  };
  const params=new URLSearchParams(location.search),requestedId=params.get('id');

  /* ── 내가 고른 보스전 ──
     대단원 총력전의 UNIT_MEMBERS 는 그냥 스킬 id 배열이다. 학생이 고른
     목록을 그 자리에 넣으면 총력전 엔진이 그대로 돈다 — 문제 생성·관문·
     체력·난이도·기록이 전부 재사용된다. 새로 만드는 것은 고르는 화면과
     그 목록을 주소에 담는 것뿐이다. */
  const CUSTOM_MIN=2, CUSTOM_MAX=12, CUSTOM_KEY='jp_calc_custom_pick';
  const bossableList=skillList.filter(x=>x.group!=='unit');
  function readPicks(){
    const raw=(params.get('pick')||'').split(',').map(x=>x.trim()).filter(Boolean);
    const seen=new Set(),out=[];
    raw.forEach(id=>{if(!seen.has(id)&&bossableList.some(x=>x.id===id)){seen.add(id);out.push(id)}});
    return out.slice(0,CUSTOM_MAX);
  }
  if(requestedId==='custom'&&!skills.custom){
    skills.custom={id:'custom',code:'MY',title:'내가 고른 보스전',desc:'고른 보스들이 뒤섞여 나온다',
      group:'unit',tag:'내 조합',formula:'고른 스킬 전 범위',
      routine:['고른 보스만 섞여 나옵니다','한 묶음 안에서 같은 스킬은 두 번 나오지 않습니다','고른 수가 많을수록 체력과 시간이 늘어납니다'],
      trap:'쉬운 것만 고르면 판은 짧아도 배우는 것이 적습니다.'};
  }

  const skill=skills[requestedId];
  const app=$('#calcSkillApp');
  if(!skill){const moved=excluded[requestedId];app.innerHTML=`<div class="not-found"><h1>${moved?'미적분Ⅰ에서 분리했어요.':'계산 스킬을 찾을 수 없어요.'}</h1><p>${moved?`${moved} 내용이어서 2022 개정 미적분Ⅰ 계산 지도에서는 제외했습니다.`:'미적분 스킬 지도에서 다시 선택해 주세요.'}</p><a href="index.html#skills">미적분Ⅰ 스킬 지도로 돌아가기</a></div>`;return}
  const group=groups[skill.group];
  /* par: 그 보스를 깨는 데 드는 문제 수 [기본,응용,심화]. 적지 않으면 아홉이다.
     엔진이 여기에 문제당 시간을 곱해 제한시간을 정한다(baseTime 은 쓰지 않는다). */
  const BOSS_V2_CONFIGS={
    final_calculus:{name:'변화의 절대자',theme:'unit',art:'../assets/bosses/duel/final_calculus.webp',alt:'적분 기호 꼴로 몸을 틀고 극한·접선·넓이 유물을 거느린 용',accent:'#8d5aa8',hp:6000,mechanic:'step-lock',par:[24,29,34],baseTime:100,minTime:70,baseDamage:230,tapDamage:110,finishMultiplier:3,lockLabel:'관문',lockSteps:4,gameId:'calculus-final-boss',unitOf:UNIT_MEMBERS.final_calculus,stages:FINAL_STAGES,intro:'극한, 미분, 적분 관문을 차례로 깨면 본체가 전 범위로 덤빕니다.'},
    unit_limit:{name:'무한의 관문지기',par:[17,21,25],theme:'unit',art:'../assets/bosses/infinity-gatekeeper.jpg',alt:'무한으로 뻗은 탑과 여덟 개의 극한 구슬을 두른 무한의 관문지기',accent:'#8d5aa8',hp:4200,baseTime:100,minTime:70,baseDamage:230,mechanic:'step-lock',lockLabel:'관문',lockSteps:4,tapDamage:110,finishMultiplier:3,finishText:'여덟 관문 관통!',breakText:'관문 재봉인 · 처음부터',moodStart:'관문 4단계 · 0/4',defeatText:'여덟 관문 관통',unitOf:UNIT_MEMBERS.unit_limit,gameId:'calculus-unit-boss-limit',intro:'극한과 연속 8개 스킬이 뒤섞여 나옵니다. 관문을 4단계까지 끊지 않고 통과해야 본체에 닿습니다.',start:'4문제를 연속으로 맞히면 마지막 한 방이 마무리 공격이 됩니다. 한 묶음 안에서 같은 스킬은 두 번 나오지 않으므로 약한 갈래가 있으면 반드시 걸립니다. 한 번이라도 틀리면 관문이 처음으로 돌아가고 시간 3초를 잃습니다.'},
    unit_differentiate:{name:'도함수의 대군주',par:[17,21,25],theme:'unit',art:'../assets/bosses/derivative-overlord.jpg',alt:'손끝에 접선과 곡선을 띄운 도함수의 대군주',accent:'#1f8f82',hp:4200,baseTime:100,minTime:70,baseDamage:230,mechanic:'step-lock',lockLabel:'봉인',lockSteps:4,tapDamage:110,finishMultiplier:3,finishText:'열두 봉인 절단!',breakText:'봉인 복원 · 처음부터',moodStart:'봉인 4단계 · 0/4',defeatText:'열두 봉인 절단',unitOf:UNIT_MEMBERS.unit_differentiate,gameId:'calculus-unit-boss-differentiate',intro:'미분 12개 스킬이 뒤섞여 나옵니다. 봉인을 4단계까지 끊지 않고 통과해야 본체에 닿습니다.',start:'4문제를 연속으로 맞히면 마지막 한 방이 마무리 공격이 됩니다. 한 묶음 안에서 같은 스킬은 두 번 나오지 않으므로 약한 갈래가 있으면 반드시 걸립니다. 한 번이라도 틀리면 봉인이 처음으로 돌아가고 시간 3초를 잃습니다.'},
    unit_integral:{name:'누적의 대제',par:[17,21,25],theme:'unit',art:'../assets/bosses/accumulation-emperor.jpg',alt:'겹겹이 쌓인 적분 계단 위에 앉은 누적의 대제',accent:'#76598f',hp:4200,baseTime:100,minTime:70,baseDamage:230,mechanic:'step-lock',lockLabel:'누적',lockSteps:4,tapDamage:110,finishMultiplier:3,finishText:'여덟 겹 누적 붕괴!',breakText:'누적 재시작 · 처음부터',moodStart:'누적 4단계 · 0/4',defeatText:'여덟 겹 누적 붕괴',unitOf:UNIT_MEMBERS.unit_integral,gameId:'calculus-unit-boss-integral',intro:'적분 8개 스킬이 뒤섞여 나옵니다. 누적을 4단계까지 끊지 않고 통과해야 본체에 닿습니다.',start:'4문제를 연속으로 맞히면 마지막 한 방이 마무리 공격이 됩니다. 한 묶음 안에서 같은 스킬은 두 번 나오지 않으므로 약한 갈래가 있으면 반드시 걸립니다. 한 번이라도 틀리면 누적이 처음으로 돌아가고 시간 3초를 잃습니다.'},
    limit_factor:{name:'인수분해의 문지기',par:[14,13,12],theme:'factor',art:'../assets/bosses/factor-gate-guardian.jpg',alt:'공통인수 코어와 석문 갑옷을 지닌 인수분해의 문지기',hp:2100,baseTime:42,minTime:28,baseDamage:190,mechanic:'factor-shield',gameId:'calculus-skill-boss-limit-factor',intro:'공통인수를 찾아 석문 보호막을 먼저 깨세요. 페이즈가 바뀌면 보호막이 다시 닫히며, 오답은 보호막 한 칸을 복구합니다.',start:'정답으로 보호막 3칸을 깨면 공통인수 코어가 열립니다. 열린 동안 콤보 공격으로 큰 피해를 주세요.'},
    limit_rationalize:{name:'켤레의 연금술사',theme:'conjugate',art:'../assets/bosses/conjugate-alchemist.jpg',alt:'은빛과 금빛 켤레 수정을 든 네 팔의 켤레의 연금술사',hp:2300,baseTime:40,minTime:26,baseDamage:185,mechanic:'conjugate-reflect',gameId:'calculus-skill-boss-limit-rationalize',intro:'정답으로 은빛·금빛 거울을 차례로 충전하세요. 두 거울이 모두 켜지면 켤레 반사가 발동해 큰 피해가 들어가고, 오답이면 충전이 사라지며 시간 3초를 빼앗깁니다.',start:'첫 정답은 거울을 충전하고 두 번째 연속 정답은 켤레 반사 공격이 됩니다. 두 문제씩 정확하게 연결하는 것이 핵심입니다.'},
    limit_infinity_ratio:{name:'무한비의 거신',par:[14,10,8],theme:'ratio',art:'../assets/bosses/infinite-ratio-colossus.jpg',alt:'끝없이 높아지는 탑 왕관과 비율 코어를 지닌 무한비의 거신',hp:1900,baseTime:45,minTime:29,baseDamage:210,mechanic:'degree-grade',gameId:'calculus-skill-boss-limit-infinity-ratio',intro:'기본 문제는 거신의 하위 차수 갑옷에 막혀 피해가 줄어듭니다. 페이즈가 올라가 응용·심화 문제를 해결하면 B·A등급 최고차항 관통 공격이 들어갑니다.',start:'C등급 공격은 55%, B등급은 100%, A등급은 180% 피해입니다. 강해지는 문제를 정확히 해결해 공격 등급을 올리세요.'},
    limit_infinity_diff:{name:'미정형의 혼돈수',par:[15,15,15],theme:'chaos',art:'../assets/bosses/indeterminate-chaos-beast.jpg',alt:'붉은 무한과 푸른 무한으로 갈라지는 미정형의 혼돈수',hp:2200,baseTime:42,minTime:27,baseDamage:178,mechanic:'chaos-split',gameId:'calculus-skill-boss-limit-infinity-diff',intro:'문제를 오래 붙잡으면 혼돈수가 분열하며 남은 시간을 빼앗습니다. 빠르게 정리해 맞히면 분신을 다시 합치고 시간을 되찾을 수 있습니다.',start:'한 몸으로 시작합니다. 페이즈별 예고 시간 안에 맞히면 융합 공격과 시간 +1초, 늦거나 틀리면 최대 네 몸까지 분열하며 더 많은 시간을 빼앗습니다.'},
    limit_one_sided:{name:'양면의 경계자',theme:'boundary',art:'../assets/bosses/two-faced-boundary-warden.jpg',alt:'인디고 좌측 가면과 금빛 우측 가면을 지닌 양면의 경계자',hp:2250,baseTime:41,minTime:27,baseDamage:165,mechanic:'side-switch',gameId:'calculus-skill-boss-limit-one-sided',intro:'문제의 접근 방향에 따라 경계자가 왼쪽 또는 오른쪽 가면을 내밉니다. 좌극한과 우극한을 번갈아 정확히 읽으면 경계 관통 공격이 발동합니다.',start:'첫 가면은 왼쪽입니다. 화면의 ← 좌극한과 우극한 → 표시를 확인하세요. 오답이면 같은 가면이 다시 봉인되고 시간 3초를 빼앗깁니다.'},
    continuity_parameter:{name:'연속의 봉합사',theme:'stitch',art:'../assets/bosses/continuity-stitcher.jpg',alt:'끊어진 청록 곡선을 금실로 꿰매는 네 팔의 연속의 봉합사',hp:2300,baseTime:42,minTime:28,baseDamage:200,regenRate:10,mechanic:'continuity-stitch',gameId:'calculus-skill-boss-continuity-parameter',intro:'상처가 열려 있는 동안 봉합사는 매초 체력을 회복합니다. 연속 조건을 세 번 연속으로 맞혀 금실 3칸을 모두 잇고 재생축을 멈추세요.',start:'정답마다 봉합 1칸, 세 번째 정답은 재생 차단과 큰 피해를 줍니다. 오답이면 봉합이 전부 뜯기고 체력이 즉시 회복됩니다.'},
    squeeze_limit:{name:'압착의 쌍벽',par:[14,15,17],theme:'squeeze',art:'../assets/bosses/squeeze-twin-walls.jpg',mobileArt:'../assets/bosses/squeeze-twin-walls-mobile-v3.jpg',alt:'냉청색 상한 수호자와 황동색 하한 수호자가 중앙의 극한핵을 압착하는 쌍벽',hp:2350,baseTime:43,minTime:29,baseDamage:195,safeWindows:[5.5,4.7,4],mechanic:'squeeze-walls',gameId:'calculus-skill-boss-squeeze-limit',intro:'상한과 하한의 쌍벽이 문제마다 중앙으로 좁혀 옵니다. 두 경계가 같은 값으로 모이는 것을 시간 창 안에 읽어 벽을 밀어내세요.',start:'벽 간격은 100%에서 시작합니다. 충돌 전에 맞히면 압착 회피와 시간 +1.2초, 늦으면 쌍벽 충돌로 시간 2초를 잃고 공격력이 약해집니다.'},
    lhopital:{name:'금단의 미분술사',theme:'forbidden',art:'../assets/bosses/forbidden-differentiation-warlock.jpg',mobileArt:'../assets/bosses/forbidden-differentiation-warlock-mobile.jpg',alt:'검붉은 두루마리와 황금 봉인 사슬로 극한핵을 가둔 금단의 미분술사',hp:2450,baseTime:44,minTime:30,baseDamage:190,sealSize:3,mechanic:'forbidden-seal',gameId:'calculus-skill-boss-lhopital',intro:'0/0꼴을 보자마자 교육과정 밖의 로피탈 지름길을 고르면 술사가 회복합니다. 인수분해·유리화·통분을 읽어 세 겹의 정석 봉인을 해제하세요.',start:'정석 방법을 세 번 연속으로 선택하면 봉인이 깨지며 큰 피해가 들어갑니다. 로피탈 정리를 고르면 금단 마력과 체력이 함께 회복됩니다.'},
    derivative_definition:{name:'차분몫의 원형',theme:'difference',art:'../assets/bosses/difference-quotient-origin.jpg',mobileArt:'../assets/bosses/difference-quotient-origin-mobile.jpg',alt:'세 겹의 할선 고리가 작은 청록색 접선 코어를 감싼 차분몫의 원형',hp:2500,baseTime:45,minTime:30,baseDamage:185,mechanic:'h-collapse',gameId:'calculus-skill-boss-derivative-definition',intro:'차분몫을 정확히 계산할 때마다 두 점 사이의 h 거리가 1에서 0.1, 0.01로 수축합니다. 세 번째 정답으로 h가 0에 가까워지면 접선 코어가 드러나 큰 피해를 줄 수 있습니다.',start:'정답 세 개를 연속으로 연결해 h→0을 완성하세요. 오답이면 할선 고리가 다시 벌어지고 한 단계 전의 거리로 밀려납니다.'},
    product_rule:{name:'쌍날 곱셈귀',theme:'product',art:'../assets/bosses/twin-blade-product-fiend.jpg',mobileArt:'../assets/bosses/twin-blade-product-fiend-mobile.jpg',alt:'청록 왼날과 금빛 오른날을 교차해 초록 곱 코어를 지키는 쌍날 곱셈귀',hp:2700,baseTime:44,minTime:29,baseDamage:205,mechanic:'product-blades',gameId:'calculus-skill-boss-product-rule',intro:'곱의 미분법 u′v+uv′의 두 항은 서로 다른 칼날입니다. 먼저 청록 왼날 u′v를 맞히고 이어서 금빛 오른날 uv′를 맞혀야 교차 베기가 완성됩니다.',start:'왼날→오른날 순서로 두 문제를 연결하세요. 오답이면 두 칼날의 충전이 모두 사라지고 다시 왼날부터 시작합니다.'},
    tangent_equation:{name:'접선의 저격수',theme:'sniper',art:'../assets/bosses/tangent-sniper.jpg',mobileArt:'../assets/bosses/tangent-sniper-mobile.jpg',alt:'빛나는 곡선의 한 점을 접선 레이저와 좌표 조준경으로 겨누는 기계 저격수',hp:2550,baseTime:46,minTime:30,baseDamage:195,mechanic:'sniper-lock',gameId:'calculus-skill-boss-tangent-equation',intro:'접선은 접점과 기울기 두 값이 모두 있어야 그을 수 있습니다. 저격수의 조준 보호막도 그 둘을 차례로 맞혀야 열립니다.',start:'같은 곡선과 같은 x=a 로 세 문제가 이어집니다. 접점 f(a) → 기울기 f′(a) → 두 값을 합친 접선의 방정식 순서로 조준을 완성하세요. 한 번이라도 틀리면 조준이 풀려 처음부터입니다.'},
    monotonic_interval:{name:'부호표의 순찰자',theme:'step',art:'../assets/bosses/monotonic-interval-patrol-warden.jpg',alt:'증가와 감소 구간을 번갈아 순찰하는 부호표의 순찰자',accent:'#3e8469',hp:2400,baseTime:43,minTime:28,baseDamage:190,mechanic:'step-lock',lockLabel:'순찰',lockSteps:2,tapDamage:96,finishMultiplier:2.35,finishText:'부호표 관통!',breakText:'순찰 이탈 · 처음 구간부터',moodStart:'두 구간 순찰 · 0/2',defeatText:'부호표 붕괴',gameId:'calculus-skill-boss-monotonic-interval',intro:'증가 구간과 감소 구간을 이어서 정확히 읽어야 순찰선이 뚫립니다. 한 구간이라도 부호를 틀리면 순찰자가 처음 구간으로 되돌아갑니다.',start:'두 문제를 연속으로 맞히면 두 번째 공격이 부호표를 관통합니다. 오답이면 순찰이 처음부터 다시 시작하고 시간 3초를 잃습니다.'},
    extrema_sign:{name:'극점의 전환자',theme:'step',art:'../assets/bosses/turning-point-shapeshifter.jpg',alt:'상승과 하강이 뒤바뀌는 순간에만 모습을 드러내는 극점의 전환자',accent:'#4e8d72',hp:2400,baseTime:43,minTime:28,baseDamage:195,mechanic:'step-lock',lockLabel:'전환',lockSteps:3,tapDamage:90,finishMultiplier:2.8,finishText:'전환점 포착 · 치명타!',breakText:'전환 흐트러짐 · 처음부터',moodStart:'전환 추적 · 0/3',defeatText:'전환축 절단',gameId:'calculus-skill-boss-extrema-sign',intro:'전환자는 상승이 하강으로 바뀌는 그 순간에만 약점을 드러냅니다. 부호가 바뀌는 자리를 세 번 연속으로 짚어야 그 순간을 잡을 수 있습니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 전환점을 관통합니다. 오답이면 추적이 끊기고 시간 3초를 잃습니다.'},
    cubic_extrema:{name:'판별식의 삼두룡',theme:'step',art:'../assets/bosses/discriminant-tri-dragon.jpg',alt:'판별식의 부호에 따라 세 머리가 다른 공격을 쓰는 삼두룡',accent:'#365c8d',hp:2600,baseTime:45,minTime:29,baseDamage:200,mechanic:'step-lock',lockLabel:'머리',lockSteps:3,tapDamage:88,finishMultiplier:2.9,finishText:'삼두 동시 절단!',breakText:'머리 재생 · 처음부터',moodStart:'세 머리 각성 · 0/3',defeatText:'삼두 코어 절단',gameId:'calculus-skill-boss-cubic-extrema',intro:'머리 하나를 베어도 판별식이 살아 있는 한 다시 자랍니다. 세 머리를 끊지 않고 이어서 베어야 본체에 닿습니다.',start:'세 문제를 연속으로 맞히면 세 머리가 한 번에 잘립니다. 오답이면 벤 머리가 모두 되살아나고 시간 3초를 잃습니다.'},
    quartic_shape:{name:'사차의 봉우리왕',theme:'step',art:'../assets/bosses/quartic-peak-king.jpg',alt:'세 임계점의 봉우리로 중앙 왕관을 지키는 사차의 봉우리왕',accent:'#5a568f',hp:2650,baseTime:45,minTime:29,baseDamage:198,mechanic:'step-lock',lockLabel:'봉우리',lockSteps:3,tapDamage:92,finishMultiplier:2.85,finishText:'중앙 왕관 강타!',breakText:'봉우리 재건 · 처음부터',moodStart:'세 봉우리 전개 · 0/3',defeatText:'중앙 왕관 붕괴',gameId:'calculus-skill-boss-quartic-shape',intro:'사차함수의 임계점 세 개가 중앙의 왕관을 둘러싸고 있습니다. 세 봉우리를 순서대로 무너뜨려야 왕관이 드러납니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 왕관을 칩니다. 오답이면 봉우리가 다시 서고 시간 3초를 잃습니다.'},
    real_roots:{name:'교점의 군주',theme:'step',art:'../assets/bosses/intersection-lord.jpg',alt:'수평선 높이를 바꾸며 가짜 교점 환영을 부리는 교점의 군주',accent:'#5c6f9b',hp:2500,baseTime:44,minTime:29,baseDamage:194,mechanic:'step-lock',lockLabel:'교점',lockSteps:3,tapDamage:90,finishMultiplier:2.8,finishText:'진짜 교점 관통!',breakText:'환영에 속음 · 처음부터',moodStart:'교점 추적 · 0/3',defeatText:'교점 좌표 붕괴',gameId:'calculus-skill-boss-real-roots',intro:'군주는 수평선의 높이를 바꿔 가며 가짜 교점 환영을 세웁니다. 실근의 개수를 세 번 연속으로 정확히 세야 진짜 교점이 드러납니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 진짜 교점을 관통합니다. 오답이면 환영에 속아 처음부터 다시 세고 시간 3초를 잃습니다.'},
    mean_value:{name:'평균값의 추적자',theme:'step',art:'../assets/bosses/mean-value-tracker.jpg',alt:'평균 기울기와 같아지는 순간까지 모습을 감추는 평균값의 추적자',accent:'#2f7791',hp:2450,baseTime:44,minTime:28,baseDamage:192,mechanic:'step-lock',lockLabel:'추적',lockSteps:3,tapDamage:90,finishMultiplier:2.8,finishText:'평균 기울기 일치 · 포착!',breakText:'자취 놓침 · 처음부터',moodStart:'자취 추적 · 0/3',defeatText:'평균값 자취 절단',gameId:'calculus-skill-boss-mean-value',intro:'추적자는 순간변화율이 평균변화율과 같아지는 그 지점에서만 모습을 드러냅니다. 자취를 세 번 연속으로 이어야 그 순간에 닿습니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 추적자를 붙잡습니다. 오답이면 자취가 끊기고 시간 3초를 잃습니다.'},
    motion_rate:{name:'가속의 폭주마',theme:'step',art:'../assets/bosses/acceleration-rampage-steed.jpg',alt:'연속 정답마다 속도가 오르고 오답이면 돌진하는 가속의 폭주마',accent:'#b45a3f',hp:2350,baseTime:42,minTime:27,baseDamage:186,mechanic:'step-lock',lockLabel:'가속',lockSteps:2,tapDamage:98,finishMultiplier:2.3,finishText:'가속 붕괴 · 정면 강타!',breakText:'돌진 반격 · 가속 초기화',moodStart:'가속 축적 · 0/2',defeatText:'가속축 파괴',gameId:'calculus-skill-boss-motion-rate',intro:'폭주마는 달릴수록 빨라집니다. 속도와 가속도를 이어서 정확히 읽어야 가속이 끊기고, 놓치면 그대로 돌진해 옵니다.',start:'두 문제를 연속으로 맞히면 두 번째 공격이 가속을 끊습니다. 오답이면 폭주마가 돌진해 시간 3초를 빼앗습니다.'},
    horizontal_tangent:{name:'수평접선의 사냥꾼',theme:'step',art:'../assets/bosses/horizontal-tangent-hunter.jpg',alt:'기울기가 0이 되는 순간에만 약점을 드러내는 수평접선의 사냥꾼',accent:'#477e84',hp:2450,baseTime:44,minTime:28,baseDamage:193,mechanic:'step-lock',lockLabel:'조준',lockSteps:2,tapDamage:100,finishMultiplier:2.35,finishText:'기울기 0 · 약점 관통!',breakText:'약점 은폐 · 처음부터',moodStart:'약점 탐색 · 0/2',defeatText:'수평접선 절단',gameId:'calculus-skill-boss-horizontal-tangent',intro:'사냥꾼의 약점은 기울기가 정확히 0이 되는 순간에만 열립니다. 두 번 연속으로 그 순간을 짚어야 창이 닿습니다.',start:'두 문제를 연속으로 맞히면 두 번째 공격이 약점을 관통합니다. 오답이면 약점이 다시 닫히고 시간 3초를 잃습니다.'},
    antiderivative:{name:'원시함수의 수집가',theme:'step',art:'../assets/bosses/antiderivative-collector.jpg',alt:'잃어버린 지수와 적분상수 조각을 모아 몸을 재생하는 원시함수의 수집가',accent:'#76598f',hp:2450,baseTime:43,minTime:28,baseDamage:190,mechanic:'step-lock',lockLabel:'회수',lockSteps:3,tapDamage:90,finishMultiplier:2.75,finishText:'조각 전부 회수 · 본체 노출!',breakText:'조각 흩어짐 · 처음부터',moodStart:'조각 회수 · 0/3',defeatText:'수집품 붕괴',gameId:'calculus-skill-boss-antiderivative',intro:'수집가는 잃어버린 지수 조각을 흡수해 몸을 되살립니다. 지수를 올리고 그 수로 나누는 절차를 세 번 연속으로 정확히 밟아야 조각을 되찾습니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 본체에 닿습니다. 오답이면 회수한 조각이 흩어지고 시간 3초를 잃습니다.'},
    initial_antiderivative:{name:'상수 C의 봉인자',theme:'step',art:'../assets/bosses/constant-seal-keeper.jpg',alt:'적분상수 C를 봉인해 본체를 지키는 상수 C의 봉인자',accent:'#8c5d99',hp:2500,baseTime:44,minTime:29,baseDamage:196,mechanic:'step-lock',lockLabel:'봉인',lockSteps:3,tapDamage:88,finishMultiplier:2.85,finishText:'C 봉인 해제 · 본체 강타!',breakText:'봉인 재구성 · 처음부터',moodStart:'C 봉인 · 0/3',defeatText:'C 봉인 소멸',gameId:'calculus-skill-boss-initial-antiderivative',intro:'부정적분만으로는 함수가 하나로 정해지지 않습니다. 봉인자는 그 틈에 숨습니다. 초기조건을 세 번 연속으로 풀어야 C가 정해지고 본체가 드러납니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 봉인을 깹니다. 오답이면 봉인이 다시 세워지고 시간 3초를 잃습니다.'},
    definite_integral:{name:'구간의 판관',theme:'step',art:'../assets/bosses/interval-judge.jpg',alt:'위끝과 아래끝의 순서를 뒤집어 부호로 반격하는 구간의 판관',accent:'#6f558b',hp:2500,baseTime:44,minTime:29,baseDamage:195,mechanic:'step-lock',lockLabel:'판결',lockSteps:3,tapDamage:89,finishMultiplier:2.8,finishText:'판결 확정 · 구간 절단!',breakText:'부호 반격 · 처음부터',moodStart:'판결 진행 · 0/3',defeatText:'판결문 파기',gameId:'calculus-skill-boss-definite-integral',intro:'판관은 위끝과 아래끝의 순서를 뒤집어 부호로 반격합니다. F(b)−F(a)의 차례를 세 번 연속으로 지켜야 판결이 확정됩니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 구간을 절단합니다. 오답이면 부호 반격을 맞고 시간 3초를 잃습니다.'},
    integral_symmetry:{name:'대칭적분의 거울왕',theme:'step',art:'../assets/bosses/symmetric-integral-mirror-king.jpg',alt:'짝함수와 홀함수의 대칭으로 복제체를 세우는 대칭적분의 거울왕',accent:'#735c9e',hp:2400,baseTime:43,minTime:28,baseDamage:188,mechanic:'step-lock',lockLabel:'거울',lockSteps:2,tapDamage:96,finishMultiplier:2.4,finishText:'복제체 소멸 · 두 배 강타!',breakText:'거울 재생 · 처음부터',moodStart:'거울 대치 · 0/2',defeatText:'거울면 파쇄',gameId:'calculus-skill-boss-integral-symmetry',intro:'거울왕은 좌우 대칭으로 복제체를 세웁니다. 짝함수인지 홀함수인지 읽어 내면 복제체가 사라지고 공격이 두 배가 됩니다.',start:'두 문제를 연속으로 맞히면 두 번째 공격이 두 배로 들어갑니다. 오답이면 거울이 다시 서고 시간 3초를 잃습니다.'},
    area_axis:{name:'절댓값의 재단사',theme:'step',art:'../assets/bosses/absolute-value-tailor.jpg',alt:'x축 아래 영역을 접어 올리지 않으면 잘못된 넓이를 흡수하는 절댓값의 재단사',accent:'#99577d',hp:2450,baseTime:43,minTime:28,baseDamage:191,mechanic:'step-lock',lockLabel:'재단',lockSteps:3,tapDamage:90,finishMultiplier:2.78,finishText:'재단 완성 · 넓이 절단!',breakText:'천 되감김 · 처음부터',moodStart:'재단 진행 · 0/3',defeatText:'재단선 절단',gameId:'calculus-skill-boss-area-axis',intro:'재단사는 x축 아래 영역을 그대로 두면 잘못된 넓이만큼 힘을 얻습니다. 부호를 뒤집어 접어 올리는 재단을 세 번 연속으로 해내야 합니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 재단을 끝냅니다. 오답이면 천이 되감기고 시간 3초를 잃습니다.'},
    area_between:{name:'교차영역의 포식자',theme:'step',art:'../assets/bosses/crossing-region-devourer.jpg',alt:'위아래 함수가 뒤바뀌는 교점에서 공격 순서를 뒤집는 교차영역의 포식자',accent:'#7b4f83',hp:2550,baseTime:45,minTime:29,baseDamage:197,mechanic:'step-lock',lockLabel:'교차',lockSteps:3,tapDamage:88,finishMultiplier:2.85,finishText:'교차영역 절단!',breakText:'위아래 뒤집힘 · 처음부터',moodStart:'교차 추적 · 0/3',defeatText:'교차영역 소멸',gameId:'calculus-skill-boss-area-between',intro:'두 곡선이 만나는 자리에서 위아래가 뒤바뀝니다. 포식자는 그 순간을 노립니다. 어느 쪽이 위인지를 세 번 연속으로 지켜 내야 합니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 교차영역을 절단합니다. 오답이면 위아래가 뒤집히고 시간 3초를 잃습니다.'},
    distance_velocity:{name:'속도누적의 질주귀',theme:'step',art:'../assets/bosses/velocity-accumulation-runner.jpg',alt:'방향 전환점을 놓치면 이동거리를 흡수해 가속하는 속도누적의 질주귀',accent:'#a34e69',hp:2400,baseTime:43,minTime:28,baseDamage:189,mechanic:'step-lock',lockLabel:'전환',lockSteps:2,tapDamage:97,finishMultiplier:2.35,finishText:'전환점 포착 · 질주 차단!',breakText:'이동거리 흡수 · 처음부터',moodStart:'전환점 감시 · 0/2',defeatText:'질주선 절단',gameId:'calculus-skill-boss-distance-velocity',intro:'질주귀는 방향이 바뀌는 지점을 놓치면 그만큼의 이동거리를 흡수해 더 빨라집니다. 위치 변화와 이동거리를 구분해 이어서 읽어야 합니다.',start:'두 문제를 연속으로 맞히면 두 번째 공격이 질주를 끊습니다. 오답이면 이동거리를 흡수하고 시간 3초를 빼앗습니다.'},
    fundamental_theorem:{name:'미적분의 문지기',theme:'step',art:'../assets/bosses/calculus-gatekeeper.jpg',alt:'미분과 적분을 번갈아 써야 열리는 최종 관문을 지키는 미적분의 문지기',accent:'#674d8e',hp:2700,baseTime:46,minTime:30,baseDamage:204,mechanic:'step-lock',lockLabel:'관문',lockSteps:3,tapDamage:86,finishMultiplier:2.95,finishText:'최종 관문 개방 · 관통!',breakText:'관문 폐쇄 · 처음부터',moodStart:'관문 세 겹 · 0/3',defeatText:'최종 관문 붕괴',gameId:'calculus-skill-boss-fundamental-theorem',intro:'적분한 것을 미분하면 원래로 돌아옵니다. 문지기의 관문은 그 왕복을 세 번 이어서 보여야 열립니다.',start:'세 문제를 연속으로 맞히면 세 번째 공격이 최종 관문을 관통합니다. 오답이면 관문이 다시 닫히고 시간 3초를 잃습니다.'},
    differentiate_polynomial:{name:'미분의 철갑수',par:[14,14,14],theme:'iron',art:'../assets/bosses/derivative-iron-beast.webp',alt:'곡선 갑옷과 빛나는 미분 코어를 지닌 미분의 철갑수',hp:2600,baseTime:38,minTime:24,baseDamage:170,mechanic:'iron-armor',gameId:'calculus-skill-boss-differentiate-polynomial',intro:'기본 → 응용 → 심화로 문제가 강해집니다. 클리어할수록 문제는 더 어려워지는 대신 다음 전투의 시간만 2초씩 줄어듭니다.',start:'정답은 수식 공격으로 바뀝니다. 3단계까지 문제 난도가 올라가며 오답은 콤보 초기화와 시간 −2초입니다.'}
  };
  const fallbackBossNames={limit:'극한의 파수꾼',differentiate:'미분의 철갑수',graph:'그래프의 심연왕',integral:'적분의 수문장'};
  /* 고른 수에 따라 판을 키운다. 셋만 고르면 짧게, 열둘을 고르면 총력전만큼.
     대단원 8개일 때 체력 4200 · 시간 100초에 맞춰 눈금을 잡았다. */
  function buildCustomConfig(picks){
    const n=picks.length, lead=BOSS_V2_CONFIGS[picks[0]]||{};
    const steps=n>=7?5:n>=4?4:3;
    const hp=Math.round(1600+n*330), time=Math.round(34+n*8.5);
    return {name:'내가 고른 보스전',theme:'unit',
      art:lead.art||'../assets/bosses/infinity-gatekeeper.jpg',
      alt:`고른 보스 ${n}종이 겹쳐진 합체 보스`,accent:lead.accent||'#8A5A2B',
      hp,baseTime:time,minTime:Math.round(time*.7),baseDamage:230,par:[1,1.25,1.6].map(k=>Math.round((6+n*.8)*k)),
      mechanic:'step-lock',lockLabel:'관문',lockSteps:steps,
      tapDamage:Math.max(70,Math.round(hp/24)),finishMultiplier:3,
      finishText:`${n}종 관통!`,breakText:'관문 재봉인 · 처음부터',
      moodStart:`관문 ${steps}단계 · 0/${steps}`,defeatText:`${n}종 관통`,
      unitOf:picks,gameId:'calculus-custom-boss',
      intro:`고른 ${n}개 스킬이 뒤섞여 나옵니다. 관문을 ${steps}단계까지 끊지 않고 통과해야 본체에 닿습니다.`,
      start:`${steps}문제를 연속으로 맞히면 마지막 한 방이 마무리 공격이 됩니다. 한 묶음 안에서 같은 스킬은 두 번 나오지 않으므로 약한 갈래가 있으면 반드시 걸립니다. 한 번이라도 틀리면 관문이 처음으로 돌아가고 시간 3초를 잃습니다.`};
  }

  function renderCustomPicker(preset){
    const chosen=new Set(preset||[]);
    const byGroup={};
    bossableList.forEach(x=>{(byGroup[x.group]=byGroup[x.group]||[]).push(x)});
    app.innerHTML=`<div class="cbp">
      <style>
        .cbp{max-width:980px;margin:0 auto;padding:26px 16px 120px}
        .cbp h1{margin:0 0 6px;font:900 30px/1.2 "Noto Serif KR",serif;letter-spacing:-.05em}
        .cbp .lead{margin:0 0 22px;color:#616a66;font-size:14px;line-height:1.8}
        .cbp .cg{margin-bottom:24px}
        .cbp .cg h2{display:flex;align-items:center;gap:9px;margin:0 0 10px;font-size:15px;font-weight:700}
        .cbp .cg h2 i{width:10px;height:10px;border-radius:50%;flex:none}
        .cbp .cg h2 button{margin-left:auto;padding:6px 11px;border:1px solid #d8d2c5;border-radius:8px;background:#fff;font:700 11.5px inherit;color:#616a66;cursor:pointer}
        .cbp .cl{display:grid;grid-template-columns:repeat(auto-fill,minmax(226px,1fr));gap:9px}
        .cbp .ci{display:flex;align-items:center;gap:11px;padding:11px 12px;border:1px solid #d8d2c5;border-radius:12px;background:#fffdf7;cursor:pointer;text-align:left}
        .cbp .ci.on{border-color:#1f6b50;background:#dce9df}
        .cbp .ci img{width:42px;height:42px;border-radius:50%;object-fit:cover;flex:none;background:#e6e1d4}
        .cbp .ci b{display:block;font-size:13px;line-height:1.35}
        .cbp .ci small{display:block;margin-top:2px;color:#616a66;font-size:11px;line-height:1.4}
        .cbp .bar{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;align-items:center;gap:12px;
          padding:14px clamp(14px,4vw,40px);background:rgba(255,253,247,.97);border-top:1px solid #d8d2c5;backdrop-filter:blur(10px)}
        .cbp .bar .cnt{font:700 14px inherit}
        .cbp .bar .cnt b{font-family:"IBM Plex Mono",monospace;color:#1f6b50;font-size:17px}
        .cbp .bar .spec{color:#616a66;font-size:12px;line-height:1.6}
        .cbp .bar .go{margin-left:auto;padding:14px 24px;border:0;border-radius:12px;background:#17231d;color:#fff;font:700 15px inherit;cursor:pointer}
        .cbp .bar .go:disabled{background:#c3c9c5;cursor:default}
        .cbp .bar .clr{padding:12px 15px;border:1px solid #17231d;border-radius:11px;background:#fff;font:700 13px inherit;cursor:pointer}
        @media(max-width:620px){.cbp .bar{flex-wrap:wrap}.cbp .bar .go{width:100%;margin-left:0}}
      </style>
      <a href="index.html#skills" style="display:inline-block;margin-bottom:14px;font-size:13px;font-weight:700;color:#17231d">← 미적분Ⅰ 스킬 지도</a>
      <h1>내가 고른 보스전</h1>
      <p class="lead">싸우고 싶은 보스를 <b>${CUSTOM_MIN}개 이상</b> 고르세요. 고른 보스들이 한 판에 뒤섞여 나옵니다.<br>
        고른 스킬이 번갈아 나오고, 열두 문제를 맞히면 이깁니다.</p>
      ${Object.entries(byGroup).map(([g,items])=>`<section class="cg">
        <h2><i style="background:${groups[g].color}"></i>${groups[g].name}<button type="button" data-all="${g}">이 단원 전부</button></h2>
        <div class="cl">${items.map(x=>{
          const c=BOSS_V2_CONFIGS[x.id]||{};
          return `<button type="button" class="ci" data-pick="${x.id}">
            ${c.art?`<img src="${c.art.replace('/bosses/','/bosses/thumbs/').replace(/\.(jpg|webp|png)$/,'.webp')}" alt="" loading="lazy">`:'<img alt="">'}
            <span><b>${c.name||x.title}</b><small>${x.title}</small></span></button>`;
        }).join('')}</div>
      </section>`).join('')}
      <div class="bar">
        <span class="cnt"><b data-count>0</b>개 선택</span>
        <span class="spec" data-spec>2개 이상 골라 주세요.</span>
        <button type="button" class="clr" data-clear>전부 해제</button>
        <button type="button" class="go" data-go disabled>이 조합으로 시작</button>
      </div>
    </div>`;

    const sync=()=>{
      const n=chosen.size, ok=n>=CUSTOM_MIN;
      app.querySelectorAll('[data-pick]').forEach(b=>b.classList.toggle('on',chosen.has(b.dataset.pick)));
      $('[data-count]').textContent=n;
      $('[data-spec]').textContent=ok?`${n}개 스킬이 섞여 나옵니다.`
        :`${CUSTOM_MIN}개 이상 골라 주세요.`;
      $('[data-go]').disabled=!ok;
    };
    app.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.pick;
      if(chosen.has(id))chosen.delete(id);
      else if(chosen.size<CUSTOM_MAX)chosen.add(id);
      sync();
    });
    app.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{
      const items=byGroup[b.dataset.all].map(x=>x.id);
      const allOn=items.every(id=>chosen.has(id));
      items.forEach(id=>{if(allOn)chosen.delete(id);else if(chosen.size<CUSTOM_MAX)chosen.add(id)});
      sync();
    });
    $('[data-clear]').onclick=()=>{chosen.clear();sync()};
    $('[data-go]').onclick=()=>{
      const list=[...chosen];
      try{localStorage.setItem(CUSTOM_KEY,list.join(','))}catch(e){}
      location.search='?id=custom&pick='+encodeURIComponent(list.join(','));
    };
    sync();
  }

  if(skill.id==='custom'){
    let picks=readPicks();
    if(picks.length<CUSTOM_MIN){
      let saved=[];
      try{saved=(localStorage.getItem(CUSTOM_KEY)||'').split(',').filter(Boolean)}catch(e){}
      renderCustomPicker(saved.filter(id=>bossableList.some(x=>x.id===id)));
      return;
    }
    UNIT_MEMBERS.custom=picks;
    BOSS_V2_CONFIGS.custom=buildCustomConfig(picks);
  }

  const bossConfig=BOSS_V2_CONFIGS[skill.id]||null;
  const bossV2=!!bossConfig;
  // 설정에 남아 있는 체력·제한시간·봉인 값은 예전 엔진(기하)과 같은 꼴을 지키려고 둔 것이고, 결투는 쓰지 않는다.
  const bossIntro=bossConfig&&bossConfig.stages?'극한, 미분, 적분 관문을 차례로 깨면 본체가 전 범위로 덤빕니다.':bossConfig&&bossConfig.unitOf?`${bossConfig.unitOf.length}개 스킬이 뒤섞여 나옵니다. 맞힌 문제만 보스를 깎습니다.`:'맞힌 문제만 보스를 깎습니다. 빗나가면 날아오는 반격을 막으세요.';
  const levelBar=hasLevels(skill.id)?`<div class="skill-level-bar">
      <span class="skill-level-label">난이도</span>
      <div class="skill-level-seg" role="group" aria-label="난이도 선택">${LEVELS.map(l=>`<button type="button" class="skill-level-btn${l.id===currentLevel?' active':''}" data-level="${l.id}" aria-pressed="${l.id===currentLevel}"><b>${l.name}</b><small>${l.tag}</small></button>`).join('')}</div>
      <p class="skill-level-desc" data-level-desc>${levelDesc(skill.id,currentLevel)}</p>
    </div>`:'';
  document.documentElement.style.setProperty('--skill',group.color);
  document.documentElement.style.setProperty('--skill-dark',group.dark);
  document.title=`${skill.title} · 미적분 계산 스킬`;
  app.innerHTML=`<div class="calc-skill-page">
    <nav class="skill-nav"><div class="skill-nav-inner"><a class="skill-back" href="index.html#skills-${skill.group}" aria-label="스킬 지도로 돌아가기">←</a><button class="skill-tab active" data-tab="concept"><span>01</span>원리</button><button class="skill-tab" data-tab="drill"><span>02</span>5문제</button><button class="skill-tab rush" data-tab="rush"><span>03</span>60초</button><button class="skill-tab boss" data-tab="boss"><span>04</span>보스</button></div></nav>${levelBar}
    <main class="skill-wrap">
      <section data-panel="concept">
        <header class="skill-hero"><div><p class="skill-kicker">${skill.code} · ${group.name}</p><h1>${skill.title}</h1><p>${skill.desc}</p></div><div class="mastery-card"><span>MASTERY</span><strong data-stars>☆☆☆</strong><small>5문제 · 러시 · 보스</small></div></header>
        <div class="rule-strip"><span>CORE RULE</span><strong>${skill.formula}</strong><em>${skill.tag}</em></div>
        <div class="concept-layout"><div class="formula-card"><div><div class="formula-orbit"><div class="formula-main">${skill.formula}</div></div><p>식을 외우기 전에 계산 순서를 고정하세요.</p></div></div><aside class="routine-card"><h2>3단계 계산 루틴</h2><div class="routine-list">${skill.routine.map((x,i)=>`<div class="routine-step"><span>${i+1}</span><div><b>${x}</b><small>${i===0?'문제의 형태를 먼저 읽습니다.':i===1?'핵심 변형을 한 줄씩 적용합니다.':'마지막에 값과 조건을 확인합니다.'}</small></div></div>`).join('')}</div><div class="trap-box"><span>COMMON TRAP</span><p>${skill.trap}</p></div><div class="example-box"><div class="example-label">QUICK EXAMPLE</div><div class="example-equation" data-example-equation></div><div class="example-prompt" data-example-prompt></div><div class="example-answer hidden" data-example-answer></div><div class="example-actions"><button data-new-example>새 예시</button><button data-reveal-example>정답 보기</button></div></div></aside></div>
        <div class="launch-row"><button class="launch-card" data-open="drill"><span>5 QUESTIONS</span><b>정확도 훈련</b><small>다섯 문제로 계산 루틴을 고정합니다.</small></button><button class="launch-card hot" data-open="rush"><span>60 SECOND RUSH</span><b>시간 압박 훈련</b><small>콤보 점수와 2초 페널티가 적용됩니다.</small></button><button class="launch-card dark" data-open="boss"><span>BOSS DUEL</span><b>보스 결투</b><small>답을 맞혀 쏘고, 날아오는 반격을 막습니다.</small></button></div>
      </section>
      <section class="hidden" data-panel="drill"><header class="mode-header"><div><p class="skill-kicker">ACCURACY DRILL</p><h1>${skill.title} 5문제</h1><p>천천히 계산하고, 틀린 이유까지 확인하세요.</p></div><div class="mode-stat"><span>BEST</span><strong data-drill-best>0 / 5</strong></div></header><div class="question-shell"><div data-drill-start-copy><div class="boss-start-copy"><strong>준비됐나요?</strong><p>보기 중 정답을 고르면 바로 해설이 나옵니다.</p></div><button class="primary-action" data-drill-start>5문제 시작</button></div><div class="hidden" data-drill-play><div class="question-topline"><span data-drill-type>TYPE</span><span data-drill-progress>1 / 5</span></div><div class="question-equation" data-drill-equation></div><div class="question-prompt" data-drill-prompt></div><div class="answer-grid" data-drill-answers></div><div class="answer-feedback hidden" data-drill-feedback></div></div><div class="result-card hidden" data-drill-result></div></div></section>
      <section class="hidden" data-panel="rush"><header class="mode-header"><div><p class="skill-kicker">60 SECOND RUSH</p><h1>${skill.title} 러시</h1><p>빠른 판단과 정확한 계산을 함께 훈련합니다.</p></div><div class="mode-stat"><span>HIGH SCORE</span><strong data-rush-best>0</strong></div></header><div class="rush-stage"><div class="rush-hud"><div><span>TIME</span><strong data-rush-time>60.0</strong></div><div><span>SCORE</span><strong data-rush-score>0</strong></div><div><span>COMBO</span><strong data-rush-combo>×1.0</strong></div></div><div class="rush-track"><div data-rush-bar></div></div><div class="rush-question" data-rush-question><div class="rush-ready">⚡</div><h2>60초 러시</h2><p>오답은 2초가 줄어듭니다.</p></div><div class="answer-grid" data-rush-answers></div><button class="primary-action" data-rush-start>러시 시작</button><div class="result-card hidden" data-rush-result></div><div class="rush-flash" data-rush-flash></div></div></section>
      <section class="hidden" data-panel="boss"><header class="mode-header"><div><p class="skill-kicker">BOSS DUEL</p><h1>${skill.title} 보스전</h1><p>${bossIntro}</p></div><div class="mode-stat"><span>CLEARS</span><strong data-boss-clears>0</strong></div></header><div data-boss-mount></div></section>
    </main></div>`;

  const storageKey=`jp-calc-skill-${skill.id}`;
  let saved={drillBest:0,rushBest:0,bossClears:0,level:'basic',byLevel:null};
  try{saved={...saved,...JSON.parse(localStorage.getItem(storageKey)||'{}')}}catch(e){}
  // 난이도가 생기기 전의 기록은 기본 난이도 기록으로 옮긴다
  if(!saved.byLevel||typeof saved.byLevel!=='object'){
    saved.byLevel={basic:{drillBest:saved.drillBest||0,rushBest:saved.rushBest||0,bossClears:saved.bossClears||0}};
  }
  if(!hasLevels(skill.id))saved.level='basic';
  currentLevel=LEVELS.some(l=>l.id===saved.level)?saved.level:'basic';
  const rec=()=>(saved.byLevel[currentLevel]||(saved.byLevel[currentLevel]={drillBest:0,rushBest:0,bossClears:0}));
  const telemetry=window.JPGameTelemetry||null;
  const bossSessionId=telemetry?telemetry.makeSessionId():'';
  let bossSessionPlayIndex=0,bossActivePlay=null;

  /* 보스 전투는 공용 결투 엔진이 맡는다(보스전/결투/duel.js).
     페이지는 문제를 만들어 주고 조판·선택지 그리기만 넘긴다.
     생성기들이 모듈 스코프의 boss 를 읽어 왔으므로, 엔진이 넘겨주는
     상태를 그 이름으로 받아 둔다. */
  /* 세 문제가 이어지는 접선의 저격수와, 두 날이 짝을 이루는 쌍날 곱셈귀는 전용 문제를 쓴다.
     state 는 엔진이 가진 전투 상태다. 조준 단계·다음 날·다음 방향을 문제은행이 여기서 읽는다. */
  function makeBossQuestion(level,state){
    const m=bossConfig.mechanic;
    if(bossConfig.unitOf)return bank.mixed('calculus',bossConfig.stages?bossConfig.stages[state.stage||0].members:bossConfig.unitOf,level,state,names);
    return bank.make('calculus',m==='sniper-lock'?'boss_sniper':m==='product-blades'?'boss_product':skill.id,level,m==='side-switch'?{side:state.nextSide}:state);
  }
  const engine=bossV2&&window.JPDuel?window.JPDuel.create({
    root:app,config:bossConfig,skillId:skill.id,skillTitle:skill.title,
    levels:LEVELS,level:()=>currentLevel,
    makeBossQuestion:makeBossQuestion,
    setMath:(el,v,q)=>q?bank.show(el,q):bank.put(el,v),write:(el,text)=>bank.put(el,text),pace:bank.pace,
    fillAnswers:(box,q,h)=>fillAnswers(box,q,h),
    markAnswers:(box,q,v,b)=>markAnswers(box,q,v,b),
    rec:()=>rec(),save:()=>save(),updateStats:()=>updateStats(),telemetry:telemetry
  }):null;
  if(engine){$('[data-boss-mount]').innerHTML=engine.stageHtml();engine.mount()}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch(e){}}
  function updateStats(){
    const r=rec();
    $('[data-drill-best]').textContent=`${r.drillBest} / 5`;
    $('[data-rush-best]').textContent=r.rushBest;
    $('[data-boss-clears]').textContent=r.bossClears;
    const stars=(r.drillBest===5?1:0)+(r.rushBest>=800?1:0)+(r.bossClears>0?1:0);
    $('[data-stars]').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);
  }
  let rush={running:false,raf:0};
  function showPanel(name){
    if(name!=='rush'&&rush.running)readyRush();
    if(engine)name==='boss'?engine.resume():engine.pause();
    $$('[data-panel]').forEach(p=>p.classList.toggle('hidden',p.dataset.panel!==name));
    $$('.skill-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));
    window.scrollTo({top:0,behavior:'smooth'});
  }
  $$('.skill-tab').forEach(b=>b.addEventListener('click',()=>showPanel(b.dataset.tab)));
  $$('[data-open]').forEach(b=>b.addEventListener('click',()=>showPanel(b.dataset.open)));

  let example;
  function newExample(){example=makeQuestion(skill.id);bank.show($('[data-example-equation]'),example);bank.put($('[data-example-prompt]'),example.prompt);bank.put($('[data-example-answer]'),`정답: ${example.correct} · ${example.explanation}`);$('[data-example-answer]').classList.add('hidden')}
  $('[data-new-example]').addEventListener('click',newExample);
  $('[data-reveal-example]').addEventListener('click',()=>$('[data-example-answer]').classList.remove('hidden'));
  newExample();
  function fillAnswers(box,q,handler){box.innerHTML='';q.choices.forEach(v=>{const b=document.createElement('button');b.className='answer-btn';b.dataset.value=String(v);b.addEventListener('click',()=>handler(v,b));box.appendChild(b);bank.put(b,v)})}
  function markAnswers(box,q,selected,btn){$$('.answer-btn',box).forEach(x=>{x.disabled=true;if(x.dataset.value===q.correct)x.classList.add('correct')});if(String(selected)!==q.correct&&btn)btn.classList.add('wrong')}

  let drill={index:0,correct:0,q:null};
  function startDrill(){drill={index:0,correct:0,q:null};$('[data-drill-start-copy]').classList.add('hidden');$('[data-drill-result]').classList.add('hidden');$('[data-drill-play]').classList.remove('hidden');nextDrill()}
  function nextDrill(){if(drill.index>=5){finishDrill();return}drill.q=makeQuestion(skill.id);$('[data-drill-type]').textContent=drill.q.type;$('[data-drill-progress]').textContent=`${drill.index+1} / 5`;bank.show($('[data-drill-equation]'),drill.q);bank.put($('[data-drill-prompt]'),drill.q.prompt);$('[data-drill-feedback]').className='answer-feedback hidden';const box=$('[data-drill-answers]');fillAnswers(box,drill.q,(v,b)=>{const ok=String(v)===drill.q.correct;markAnswers(box,drill.q,v,b);if(ok)drill.correct++;drill.index++;const mine=drill;showWhy($('[data-drill-feedback]'),drill.q,String(v),ok,()=>{if(drill===mine)nextDrill()})})}
  // 맞으면 곧 넘어가고, 틀리면 왜 틀렸는지 읽고 나서 눌러 넘어간다
  function showWhy(f,q,value,ok,next){f.className=`answer-feedback ${ok?'good':'bad'}`;f.innerHTML='<b></b> <span></span> <span></span>';const say=f.children;say[0].textContent=ok?'정답!':'다시 확인:';if(!ok&&q.why[value])bank.put(say[1],q.why[value]);bank.put(say[2],q.explanation);if(ok){setTimeout(next,1100);return}const b=document.createElement('button');b.type='button';b.className='why-next';b.textContent='다음 문제';b.addEventListener('click',next);f.appendChild(b);b.focus({preventScroll:true})}
  function finishDrill(){rec().drillBest=Math.max(rec().drillBest,drill.correct);save();updateStats();$('[data-drill-play]').classList.add('hidden');const b=$('[data-drill-result]');b.innerHTML=`<strong>${drill.correct} / 5</strong><p>${drill.correct===5?'정확도 훈련 완료! 이제 시간 압박에 도전하세요.':drill.correct>=3?'좋습니다. 한 번 더 풀어 완성도를 높여보세요.':'원리 탭에서 계산 순서를 다시 확인하세요.'}</p><button data-retry>다시 훈련</button>`;b.classList.remove('hidden');if(window.jpMotionFeedback)window.jpMotionFeedback('success',`5문제 훈련 완료 · ${drill.correct}문제 정답`);$('[data-retry]',b).addEventListener('click',startDrill)}
  $('[data-drill-start]').addEventListener('click',startDrill);

  function startRush(){rush={running:true,time:60,score:0,combo:0,correct:0,q:null,last:performance.now(),raf:0};$('[data-rush-start]').classList.add('hidden');$('[data-rush-result]').classList.add('hidden');nextRush();rush.raf=requestAnimationFrame(tickRush)}
  function tickRush(now){if(!rush.running)return;const elapsed=Math.min(.25,Math.max(0,(now-rush.last)/1000));rush.time=Math.max(0,rush.time-elapsed);rush.last=now;renderRush();if(rush.time<=0){finishRush();return}rush.raf=requestAnimationFrame(tickRush)}
  function renderRush(){$('[data-rush-time]').textContent=rush.time.toFixed(1);$('[data-rush-score]').textContent=rush.score;$('[data-rush-combo]').textContent=`×${(1+Math.floor(rush.combo/3)*.5).toFixed(1)}`;$('[data-rush-bar]').style.width=`${rush.time/60*100}%`}
  function nextRush(){if(!rush.running)return;rush.q=makeQuestion(skill.id);$('[data-rush-question]').innerHTML=`<div class="rush-eq"></div><div class="rush-prompt"></div>`;bank.show($('.rush-eq'),rush.q);bank.put($('.rush-prompt'),rush.q.prompt);fillAnswers($('[data-rush-answers]'),rush.q,v=>{if(!rush.running)return;const ok=String(v)===rush.q.correct;if(ok){rush.combo++;rush.correct++;rush.score+=100+Math.min(300,rush.combo*20)}else{rush.combo=0;rush.time=Math.max(0,rush.time-2)}flashRush(ok);renderRush();nextRush()})}
  function flashRush(ok){const f=$('[data-rush-flash]');f.textContent=ok?'+ SCORE':'− 2 SEC';f.className=`rush-flash show ${ok?'good':'bad'}`;setTimeout(()=>f.className='rush-flash',330)}
  function finishRush(){if(!rush.running)return;rush.running=false;cancelAnimationFrame(rush.raf);rec().rushBest=Math.max(rec().rushBest,rush.score);save();updateStats();$('[data-rush-answers]').innerHTML='';$('[data-rush-question]').innerHTML='<div class="rush-ready">🏁</div><h2>러시 종료!</h2>';const b=$('[data-rush-result]');b.innerHTML=`<strong>${rush.score}점</strong><p>${rush.correct}문제 성공 · 최고 기록 ${rec().rushBest}점</p><button data-retry>다시 도전</button>`;b.classList.remove('hidden');if(window.jpMotionFeedback)window.jpMotionFeedback('success',`60초 러시 종료 · ${rush.score}점`);$('[data-retry]',b).addEventListener('click',startRush)}
  $('[data-rush-start]').addEventListener('click',startRush);

  // 전투 PHASE와 학생이 고른 문제 난이도를 분리한다.
  // 미분의 철갑수만 "갑옷이 깨질수록 문제도 강해지는" 고유 능력을 유지한다.
  // 공통 단계잠금. 몇 단계짜리인지는 보스 설정에 적혀 있다.
  function resetModes(){
    drill={index:0,correct:0,q:null};
    $('[data-drill-play]').classList.add('hidden');
    $('[data-drill-result]').classList.add('hidden');
    $('[data-drill-start-copy]').classList.remove('hidden');
    readyRush();
    if(engine)engine.reset();
  }
  function readyRush(){
    rush.running=false;cancelAnimationFrame(rush.raf);
    $('[data-rush-answers]').innerHTML='';
    $('[data-rush-result]').classList.add('hidden');
    $('[data-rush-start]').classList.remove('hidden');
    $('[data-rush-question]').innerHTML='<div class="rush-ready">⚡</div><h2>60초 러시</h2><p>오답은 2초가 줄어듭니다.</p>';
  }
  // 난이도를 바꾸면 진행 중이던 훈련을 접고, 기록도 난이도별로 따로 본다
  function setLevel(id){
    if(id===currentLevel||!LEVELS.some(l=>l.id===id))return;
    currentLevel=id;saved.level=id;save();
    $$('.skill-level-btn').forEach(b=>{const on=b.dataset.level===id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
    $('[data-level-desc]').textContent=levelDesc(skill.id,id);
    resetModes();updateStats();newExample();
    if(window.jpMotionFeedback)window.jpMotionFeedback('success',`난이도를 ${LEVELS.find(l=>l.id===id).name}으로 바꿨습니다.`);
  }
  // ?probe 로 열었을 때만 문제 생성기를 밖에서 호출할 수 있게 연다 (검산용)
  if(params.has('probe'))window.JPSkillProbe={id:skill.id,make:()=>makeQuestion(skill.id),setLevel:l=>{currentLevel=l},levels:LEVELS.map(l=>l.id),hasLevels:hasLevels(skill.id)};
  $$('.skill-level-btn').forEach(b=>b.addEventListener('click',()=>setLevel(b.dataset.level)));
  updateStats();
  if(params.get('mode')==='boss')showPanel('boss');
})();
