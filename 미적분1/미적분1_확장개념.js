(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[ri(0,a.length-1)];
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1};
  const fmt=(n,d=2)=>Number.isInteger(n)?String(n):String(Number(n.toFixed(d)));
  const frac=(n,d=1)=>{if(!Number.isInteger(n)||!Number.isInteger(d))return fmt(n/d);if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):`${n}/${d}`};
  const sign=n=>n<0?`−${Math.abs(n)}`:`+${n}`;
  const sup=n=>['⁰','¹','²','³','⁴','⁵','⁶'][n]||`^${n}`;
  // 교과서처럼 쓴 항: 계수 1 은 쓰지 않고, x¹ 은 x, 상수는 수만 쓴다.
  const co=n=>n===1?'':n===-1?'−':String(fmt(n)).replace('-','−');
  const term=(n,e,v='x')=>e===0?String(fmt(n)):`${co(n)}${v}${e===1?'':sup(e)}`;
  // n/d · xᵉ 를 1/2x² 처럼 헷갈리게 쓰지 않고 x²/2 로 쓴다.
  const fterm=(n,d,e)=>{if(!Number.isInteger(n))return term(n/d,e);const g=gcd(n,d),top=n/g,bottom=d/g;return `${term(top,e)}${bottom===1?'':'/'+bottom}`};
  // 수를 읽을 때 받침에 맞는 조사 (3을, 4를 / 3으로, 4로 / 3과, 4와)
  const last=n=>+String(n).slice(-1),eul=n=>n+('013678'.includes(last(n))?'을':'를'),ro=n=>n+('036'.includes(last(n))?'으로':'로'),wa=n=>n+('013678'.includes(last(n))?'과':'와');
  // 흔한 실수로 나오는 값 여럿에서 정답과 다른 세 개를 고른다. 늘 같은 셋을 쓰면 정답의 크기 순서가 굳는다.
  const mix=(correct,list)=>shuffle([...new Set(list.map(String))].filter(x=>x!==String(correct))).slice(0,3);
  const choices=(correct,wrong)=>{const out=[];[correct,...wrong].forEach(x=>{x=String(x);if(!out.includes(x))out.push(x)});let i=1;while(out.length<4){const n=Number(correct),x=Number.isFinite(n)?String(n+i):`다른 값 ${i}`;if(!out.includes(x))out.push(x);i++}return shuffle(out.slice(0,4))};
  const Q=(equation,prompt,correct,wrong,explanation)=>({equation,prompt,correct:String(correct),choices:choices(correct,wrong),explanation});
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const topics={
    real_roots:{code:'18',title:'방정식의 실근의 개수',scene:'roots',group:'derivative',controls:[['k','수평선 높이 k',-3,3,.1,0]],labNote:'y=x³−3x의 극댓값은 2, 극솟값은 −2입니다.'},
    motion:{code:'20',title:'속도와 가속도',scene:'velocity',group:'derivative',controls:[['a','삼차항 계수 a',.2,3,.05,1],['b','이차항 계수 b',-3,3,.05,1],['t','관찰 시각 t',0,4,.02,2]],labNote:'s(t)=at³+bt²를 움직이며 같은 시각의 s, v, a를 비교하세요.'},
    cubic_ratio:{code:'17',title:'삼차함수와 이차함수의 비율 관계',scene:'cubicratio',group:'derivative',controls:[['a','최고차항 계수 a',.2,3,.05,1],['alpha','첫 임계점 α',-3,0,.05,-2],['d','두 근의 간격 β−α',.5,4,.05,3]],labNote:'도함수의 두 근 사이 간격을 늘리면 높이 차가 세제곱으로 커집니다.'},
    lhopital:{code:'03',title:'로피탈 정리',scene:'lhopital',outside:true,group:'derivative',controls:[['k','기준점 k',1,4,.02,2],['h','k와의 거리 h',.02,1,.01,.5]],labNote:'(x²−k²)/(x−k)와 그 미분비 2x가 x→k에서 같은 값 2k로 가는 모습을 비교합니다.'},
    antiderivative:{code:'21',title:'부정적분과 원함수',scene:'antiderivative',group:'integral',controls:[['a','계수 a',.2,5,.05,2],['n','지수 n',1,4,1,2],['c','적분상수 C',-3,3,.05,0]],labNote:'C를 바꾸면 원함수 그래프는 위아래로 움직이지만 도함수는 변하지 않습니다.'},
    definite_integral:{code:'22',title:'정적분의 계산과 성질',scene:'riemann',group:'integral',controls:[['a','직선의 기울기 a',-3,3,.05,1],['b','y절편 b',-3,3,.05,0],['u','위끝 u',.2,5,.02,4]],labNote:'f(x)=ax+b를 0부터 u까지 적분한 부호 있는 영역을 확인하세요.'},
    integral_function:{code:'23',title:'정적분으로 정의된 함수',scene:'accumulate',group:'integral',controls:[['a','이차항 계수 a',.2,4,.05,1],['b','상수항 b',-3,3,.05,-1],['x','관찰 위치 x',0,4,.02,2]],labNote:'F(x)=∫₀ˣ(at²+b)dt와 F′(x)=ax²+b를 동시에 비교하세요.'},
    area_integral:{code:'24',title:'정적분과 넓이',scene:'areafold',group:'integral',controls:[['k','기울기 k',.2,4,.05,2],['r','x축과의 교점 r',.5,4,.02,2]],labNote:'y=k(x−r)를 0부터 2r까지 보면 정적분은 0이지만 실제 넓이는 양수입니다.'},
    velocity_distance:{code:'25',title:'속도와 이동거리',scene:'distance',group:'integral',controls:[['k','방향 전환 시각 k',.5,4,.02,2],['t','관찰 시각 t',0,8,.02,1]],labNote:'v(t)=2(t−k)를 0부터 2k까지 보면 변위는 0이지만 이동거리는 2k²입니다.'}
  };
  const id=document.body.dataset.calcTopic,topic=topics[id],app=$('#topicApp');
  if(!topic){app.innerHTML='<p>학습 주제를 찾을 수 없습니다.</p>';return}
  const palettes={derivative:['#2B6CA3','#173E5E','#EAF1F6'],integral:['#7A4E8C','#493055','#F3EDF6']};
  const palette=palettes[topic.group];document.documentElement.style.setProperty('--accent',palette[0]);document.documentElement.style.setProperty('--accent-dark',palette[1]);document.documentElement.style.setProperty('--soft',palette[2]);
  const backHash=topic.group==='integral'?'integral':'derivative';
  app.innerHTML=`<div class="topic-page"><nav class="topic-nav"><div class="topic-nav-inner"><a class="topic-back" href="index.html#${backHash}" aria-label="미적분 목록으로">←</a><button class="topic-tab active" data-tab="theory"><span>01</span>원리</button><button class="topic-tab" data-tab="lab"><span>02</span>실험실</button><button class="topic-tab game" data-tab="game"><span>03</span>스릴 아레나</button></div></nav><main class="topic-wrap">
    <section data-panel="theory"></section>
    <section class="hidden" data-panel="lab"><header class="section-hero"><p class="topic-kicker">INTERACTIVE LAB</p><h1>${topic.title} 실험실</h1><p class="desc">슬라이더를 움직여 식, 그래프, 계산값이 함께 변하는 모습을 확인하세요.</p></header><div class="lab-layout"><div class="canvas-card"><canvas id="labCanvas" width="760" height="450"></canvas><div class="graph-legend"><span><i class="a"></i>주 함수</span><span><i class="b"></i>비교 함수·기준선</span><span><i class="c"></i>관찰 지점</span></div></div><aside class="lab-control-card"><h2>변수 조종실</h2><p>${topic.labNote}</p><div data-lab-controls>${topic.controls.map(c=>`<label class="lab-range"><span>${c[1]} <output data-output="${c[0]}">${c[5]}</output></span><input data-control="${c[0]}" type="range" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${c[5]}"></label>`).join('')}</div><div class="lab-readouts" data-readouts></div><div class="lab-note" data-lab-note></div></aside></div></section>
    <section class="hidden" data-panel="game"><header class="section-hero"><p class="topic-kicker">THRILL ARENA</p><h1>${topic.title} 아레나</h1><p class="desc">문제당 10초. 혼자 기록에 도전하거나 친구와 같은 8문제로 겨뤄보세요.</p></header><div class="game-shell"><div class="game-setup" data-game-setup><div class="player-fields"><label>PLAYER 1<input data-p1 value="나" maxlength="10"></label><label>PLAYER 2<input data-p2 value="친구" maxlength="10"></label></div><div class="mode-grid"><button class="mode-card" data-mode="solo"><span>SOLO RECORD</span><b>혼자 기록전</b><small>8문제·3라이프·콤보 점수로 TOP 5에 도전합니다.</small></button><button class="mode-card duel" data-mode="duel"><span>FRIEND 1:1</span><b>친구와 대결</b><small>같은 기기에서 같은 8문제를 차례로 풉니다.</small></button></div><div class="leaderboard"><h3>이 기기 TOP 5</h3><ol data-leaders></ol></div></div><div class="game-play hidden" data-game-play><div class="game-hud"><div class="hud-cell"><span>PLAYER</span><strong data-player>—</strong></div><div class="hud-cell"><span>ROUND</span><strong data-round>1/8</strong></div><div class="hud-cell"><span>SCORE</span><strong data-score>0</strong></div><div class="hud-cell"><span>COMBO · LIFE</span><strong data-combo>×1 · ♥♥♥</strong></div></div><div class="timer-track"><div data-timer></div></div><div class="game-question"><div class="equation" data-game-equation></div><h2 data-game-prompt></h2></div><div class="game-choices" data-game-choices></div><div class="game-feedback hidden" data-game-feedback></div></div><div class="handoff hidden" data-handoff><h2><span data-next-name></span> 차례!</h2><p data-handoff-copy></p><button class="game-button" data-next-player>두 번째 선수 시작</button></div><div class="game-result hidden" data-game-result></div></div></section>
  </main></div>`;

  JPSay.mount($('[data-panel="theory"]'),'calculus',topic.scene,'미적분Ⅰ · '+(topic.outside?topic.title+' (교육과정 밖)':topic.title));
  let arenaRunning=false,arenaRaf=0;
  function showTab(name){if(name!=='game'&&arenaRunning)stopTimer();$$('[data-panel]').forEach(p=>p.classList.toggle('hidden',p.dataset.panel!==name));$$('.topic-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));if(name==='lab')updateLab();window.scrollTo({top:0,behavior:'smooth'})}
  $$('.topic-tab').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));

  const canvas=$('#labCanvas'),ctx=canvas.getContext('2d');
  function chart(series,opt={}){
    const W=canvas.width,H=canvas.height,pad=48,xmin=opt.xmin??-4,xmax=opt.xmax??4;let ymin=opt.ymin,ymax=opt.ymax;
    if(ymin==null||ymax==null){const vals=[];series.forEach(s=>{for(let i=0;i<=180;i++){const x=xmin+(xmax-xmin)*i/180,y=s.f(x);if(Number.isFinite(y))vals.push(y)}});ymin=Math.min(-1,...vals);ymax=Math.max(1,...vals);const span=Math.max(2,ymax-ymin);ymin-=span*.12;ymax+=span*.12}
    const X=x=>pad+(x-xmin)/(xmax-xmin)*(W-2*pad),Y=y=>H-pad-(y-ymin)/(ymax-ymin)*(H-2*pad);
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#E3E8E5';ctx.lineWidth=1;
    for(let i=0;i<=8;i++){const x=pad+(W-2*pad)*i/8;ctx.beginPath();ctx.moveTo(x,pad);ctx.lineTo(x,H-pad);ctx.stroke()}for(let i=0;i<=6;i++){const y=pad+(H-2*pad)*i/6;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-pad,y);ctx.stroke()}
    ctx.strokeStyle='#7C8983';ctx.lineWidth=1.4;ctx.beginPath();if(ymin<=0&&ymax>=0){ctx.moveTo(pad,Y(0));ctx.lineTo(W-pad,Y(0))}if(xmin<=0&&xmax>=0){ctx.moveTo(X(0),pad);ctx.lineTo(X(0),H-pad)}ctx.stroke();
    series.forEach(s=>{if(s.fill){const end=s.fillTo??xmax;ctx.beginPath();ctx.moveTo(X(xmin),Y(0));for(let i=0;i<=260;i++){const x=xmin+(end-xmin)*i/260,y=s.f(x);if(Number.isFinite(y))ctx.lineTo(X(x),Y(y))}ctx.lineTo(X(end),Y(0));ctx.closePath();ctx.fillStyle=s.fill;ctx.fill()};ctx.beginPath();let on=false;for(let i=0;i<=300;i++){const x=xmin+(xmax-xmin)*i/300,y=s.f(x);if(!Number.isFinite(y)||y<ymin*3-10||y>ymax*3+10){on=false;continue}if(!on){ctx.moveTo(X(x),Y(y));on=true}else ctx.lineTo(X(x),Y(y))}ctx.strokeStyle=s.color||palette[0];ctx.lineWidth=s.width||3;ctx.stroke()});
    (opt.lines||[]).forEach(l=>{ctx.strokeStyle=l.color||'#C1442D';ctx.setLineDash(l.dash?[6,5]:[]);ctx.lineWidth=2;ctx.beginPath();if(l.x!=null){ctx.moveTo(X(l.x),pad);ctx.lineTo(X(l.x),H-pad)}else{ctx.moveTo(pad,Y(l.y));ctx.lineTo(W-pad,Y(l.y))}ctx.stroke();ctx.setLineDash([])});
    (opt.points||[]).forEach(pt=>{ctx.fillStyle=pt.color||'#C99A2E';ctx.beginPath();ctx.arc(X(pt.x),Y(pt.y),5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#223027';ctx.font=`${Math.round(12*Math.max(1,W/(canvas.clientWidth||W)))}px sans-serif`;ctx.fillText(pt.label||'',X(pt.x)+8,Y(pt.y)+(pt.below?1.6*parseInt(ctx.font):-8))});
  }
  const values=()=>Object.fromEntries($$('[data-control]').map(x=>[x.dataset.control,+x.value]));
  function setReadouts(items,note){$('[data-readouts]').innerHTML=items.map((x,i)=>`<div class="lab-readout ${i===items.length-1&&items.length%2?'wide':''}"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join('');$('[data-lab-note]').textContent=note}
  function updateLab(){
    if(id==='velocity_distance'){const kIn=$('[data-control="k"]'),tIn=$('[data-control="t"]');tIn.max=2*kIn.value}
    const v=values();$$('[data-output]').forEach(o=>o.textContent=fmt(v[o.dataset.output]));let a,b,x,k,r,d,beta,F,vel,acc,integral,area;
    switch(id){
      case'real_roots':k=v.k;chart([{f:x=>x*x*x-3*x,color:palette[0]},{f:()=>k,color:'#C1442D'}],{xmin:-3,xmax:3,ymin:-4,ymax:4,lines:[{y:k,color:'#C1442D',dash:true}]});r=Math.abs(k)<2?3:Math.abs(k)===2?2:1;setReadouts([['극댓값','2'],['극솟값','−2'],['서로 다른 실근',r+'개']],`k=${k}일 때 수평선과 그래프가 ${r}번 만납니다.`);break;
      case'motion':a=v.a;b=v.b;x=v.t;F=t=>a*t*t*t+b*t*t;vel=3*a*x*x+2*b*x;acc=6*a*x+2*b;chart([{f:F,color:palette[0]},{f:t=>3*a*t*t+2*b*t,color:'#C1442D'}],{xmin:0,xmax:4,points:[{x,y:F(x),label:'s(t)',below:vel>F(x)},{x,y:vel,label:'v(t)',color:'#C1442D',below:vel<=F(x)}]});setReadouts([['위치 s(t)',F(x).toFixed(2)],['속도 v(t)',vel.toFixed(2)],['가속도 a(t)',acc.toFixed(2)]],Math.abs(vel)<1e-9?`t=${x}에서 속도가 0입니다. 이 순간 앞뒤로 방향이 바뀌는지 살펴보세요.`:Math.abs(acc)<1e-9?`t=${x}에서 가속도가 0입니다. 이 순간 속도는 변하지 않습니다.`:`t=${x}에서 속도와 가속도의 부호가 ${Math.sign(vel)===Math.sign(acc)?'같아 속력이 증가':'달라 속력이 감소'}합니다.`);break;
      case'cubic_ratio':a=v.a;x=v.alpha;d=v.d;beta=x+d;F=t=>a*t*t*t-1.5*a*(x+beta)*t*t+3*a*x*beta*t;chart([{f:F,color:palette[0]},{f:t=>3*a*(t-x)*(t-beta),color:'#C1442D'}],{xmin:x-1.5,xmax:beta+1.5,points:[{x,y:F(x),label:'α'},{x:beta,y:F(beta),label:'β'}],lines:[{x},{x:beta}]});setReadouts([['α',fmt(x)],['β',fmt(beta)],['|극값의 차|',fmt(a*d*d*d/2)]],`간격 ${fmt(d)}의 세제곱에 비례하여 높이 차가 ${fmt(a*d*d*d/2)}가 됩니다.`);break;
      case'lhopital':k=v.k;d=v.h;x=k+d;chart([{f:t=>Math.abs(t-k)<.015?NaN:(t*t-k*k)/(t-k),color:palette[0]},{f:t=>2*t,color:'#C1442D'}],{xmin:k-2,xmax:k+2,ymin:2*k-3,ymax:2*k+3,points:[{x,y:(x*x-k*k)/(x-k),label:'원래 비'}]});setReadouts([['(x²−k²)/(x−k)',((x*x-k*k)/(x-k)).toFixed(4)],['미분비 2x',(2*x).toFixed(4)],['x→k의 극한',2*k]],`x=${x.toFixed(2)}가 k=${k}에 가까워질수록 두 값이 ${2*k}에 가까워집니다.`);break;
      case'antiderivative':a=v.a;k=v.n;r=v.c;F=x=>a*Math.pow(x,k+1)/(k+1)+r;chart([{f:F,color:palette[0]},{f:x=>a*Math.pow(x,k),color:'#C1442D'}],{xmin:-2.5,xmax:2.5});setReadouts([['피적분함수',term(a,k)],['원함수',`${fterm(a,k+1,k+1)}${r?sign(r):''}`],['적분상수 C',r]],'C를 움직여도 두 그래프의 기울기 관계는 그대로입니다.');break;
      case'definite_integral':a=v.a;b=v.b;r=v.u;integral=a*r*r/2+b*r;chart([{f:x=>a*x+b,color:palette[0],fill:'rgba(43,108,163,.14)',fillTo:r}],{xmin:0,xmax:Math.max(5,r),lines:[{x:r,color:'#C99A2E'}]});setReadouts([['한 부정적분',`${a?fterm(a,2,2):''}${b?(b<0?'−':a?'+':'')+term(Math.abs(b),1):a?'':'0'}`],['적분구간',`0 → ${r}`],['정적분값',integral.toFixed(2)]],`x축 아래 영역은 음수로 합산한 결과가 ${integral.toFixed(2)}입니다.`);break;
      case'integral_function':a=v.a;b=v.b;x=v.x;F=t=>a*t*t*t/3+b*t;vel=a*x*x+b;chart([{f:F,color:palette[0]},{f:t=>a*t*t+b,color:'#C1442D'}],{xmin:0,xmax:4,points:[{x,y:F(x),label:'F(x)',below:vel>F(x)},{x,y:vel,label:'F′(x)',color:'#C1442D',below:vel<=F(x)}]});setReadouts([['누적값 F(x)',F(x).toFixed(3)],['F′(x)',vel.toFixed(3)],['피적분함수 값',vel.toFixed(3)]],'F′(x)와 피적분함수의 x에서의 값이 정확히 같습니다.');break;
      case'area_integral':k=v.k;r=v.r;F=x=>k*(x-r);chart([{f:F,color:palette[0],fill:'rgba(122,78,140,.16)'}],{xmin:0,xmax:2*r,lines:[{x:r,color:'#C99A2E'}]});area=k*r*r;setReadouts([['부호 있는 정적분','0'],['왼쪽 넓이',fmt(area/2)],['전체 실제 넓이',fmt(area)]],`음수 영역과 양수 영역은 상쇄되지만 실제 넓이는 ${fmt(area)}입니다.`);break;
      case'velocity_distance':k=v.k;x=Math.min(v.t,2*k);F=t=>2*(t-k);chart([{f:F,color:palette[0],fill:'rgba(122,78,140,.16)'}],{xmin:0,xmax:2*k,lines:[{x:k,color:'#C99A2E'}],points:[{x,y:F(x),label:'v(t)'}]});setReadouts([['현재 속도',F(x).toFixed(2)],['전체 변위','0'],['총 이동거리',fmt(2*k*k)]],`t=${fmt(k)}에서 방향을 바꾸며, 0부터 ${fmt(2*k)}까지 이동거리는 ${fmt(2*k*k)}입니다.`);break;
    }
  }
  $$('[data-control]').forEach(x=>x.addEventListener('input',updateLab));

  function makeQuestion(){let a,b,k,c,t,d,correct,n;
    switch(id){
      case'real_roots':{
        const f=pick([{e:'x³−3x',top:2,low:-2,ks:[-3,-2,-1,0,1,2,3]},{e:'x³−12x',top:16,low:-16,ks:[-20,-16,-9,0,5,16,18]},{e:'x³−3x²',top:0,low:-4,ks:[-6,-4,-3,-1,0,2]},{e:'−x³+3x',top:2,low:-2,ks:[-4,-2,-1,1,2,5]}]);
        k=pick(f.ks);const inside=k>f.low&&k<f.top,edge=k===f.low||k===f.top;correct=inside?'3개':edge?'2개':'1개';
        return Q(`${f.e}=${String(k).replace('-','−')}`,'서로 다른 실근의 개수는?',correct,['1개','2개','3개','0개'].filter(x=>x!==correct),`${f.e}의 극댓값은 ${f.top}, 극솟값은 ${String(f.low).replace('-','−')}입니다. 직선 y=${String(k).replace('-','−')}: ${inside?'두 극값 사이라 세 번 만납니다.':edge?'극값과 높이가 같아 한 번은 접하고 한 번은 지나갑니다.':'두 극값 바깥이라 한 번만 만납니다.'}`);
      }
      case'motion':a=ri(1,3);b=ri(1,4);t=ri(1,3);correct=3*a*t*t+2*b*t;return Q(`s(t)=${term(a,3,'t')}+${term(b,2,'t')}`,'t='+t+'에서 속도는?',correct,mix(correct,[a*t*t*t+b*t*t,6*a*t+2*b,3*a*t*t+b*t,3*a*t*t+2*b,3*a*t*t+4*b*t]),`s를 한 번 미분한 v(t)=${3*a}t²+${2*b}t에 t=${eul(t)} 대입하면 ${correct}입니다.`);
      case'cubic_ratio':a=ri(1,3);d=ri(1,4);correct=frac(a*d*d*d,2);return Q(`f(x)의 최고차항 계수 ${a}, f′(x)=${3*a}(x−α)(x−β), β−α=${d}`,'|f(β)−f(α)|는?',correct,mix(correct,[a*d*d,a*d*d*d,frac(3*a*d*d*d,2),frac(a*d*d*d,6),frac(a*d*d*d,4),frac(a*d*d,2)]),`|a|(β−α)³/2에 a=${a}, β−α=${eul(d)} 넣으면 ${correct}입니다.`);
      case'lhopital':{
        k=ri(1,5);n=ri(0,2);
        if(n===0){correct=2*k;return Q(`lim x→${k}  (x²−${k*k})/(x−${k})`,'로피탈 정리로 검산한 값은?',correct,mix(correct,[k,k*k,0,2*k+1,k+1]),`0/0꼴이므로 분자와 분모를 각각 미분하면 2x/1이고, x=${eul(k)} 대입하면 ${correct}입니다.`)}
        if(n===1){k=ri(1,3);correct=3*k*k;return Q(`lim x→${k}  (x³−${k**3})/(x−${k})`,'로피탈 정리로 검산한 값은?',correct,mix(correct,[k*k,2*k,3*k,k**3,0,3*k*k+k]),`0/0꼴이므로 분자와 분모를 각각 미분하면 3x²/1이고, x=${eul(k)} 대입하면 ${correct}입니다.`)}
        d=pick([1,2,3,4,5].filter(x=>x!==k));correct=k-d;const m=k+d,num=String(correct).replace('-','−');return Q(`lim x→${k}  (x²−${m}x+${k*d})/(x−${k})`,'로피탈 정리로 검산한 값은?',num,mix(num,[k+d,0,String(d-k).replace('-','−'),2*k,k]),`0/0꼴이므로 분자와 분모를 각각 미분하면 (2x−${m})/1이고, x=${eul(k)} 대입하면 ${num}입니다.`);
      }
      case'antiderivative':n=ri(1,4);k=ri(1,4);a=k*(n+1);correct=`${term(k,n+1)}+C`;return Q(`∫ ${term(a,n)} dx`,'부정적분은?',correct,mix(correct,[`${term(a,n+1)}+C`,`${term(k,n)}+C`,`${term(a*n,n-1)}+C`,`${term(a*(n+1),n+1)}+C`]),`지수를 하나 올려 ${ro(n+1)} 만들고, 계수도 ${ro(n+1)} 나눕니다.`);
      case'definite_integral':a=2*ri(1,4);b=ri(1,5);correct=a*b*b/2;return Q(`∫[0→${b}] ${term(a,1)} dx`,'정적분값은?',correct,mix(correct,[a*b,a*b*b,correct+b,Math.max(0,correct-b),a*b/2,correct+a]),`한 부정적분 ${term(a/2,2)}에 위끝 ${b}, 아래끝 0을 대입해 빼면 ${correct}입니다.`);
      case'integral_function':a=ri(1,4);b=ri(-3,3);c=ri(1,4);correct=a*c*c+b;return Q(`F(x)=∫[0→x](${term(a,2,'t')}${b?sign(b):''})dt`,'F′('+c+')의 값은?',correct,mix(correct,[frac(a*c*c*c+3*b*c,3),2*a*c,a*c+b,a*c*c,a*c*c+b+a]).map(x=>x.replace('-','−')),`F′(x)=${term(a,2)}${b?sign(b):''}이므로 x=${eul(c)} 대입하면 ${correct}입니다.`);
      case'area_integral':k=ri(1,4);c=ri(1,4);correct=k*c*c;return Q(`y=${k===1?`x−${c}`:`${k}(x−${c})`}, 0≤x≤${2*c}`,'그래프와 x축 사이 전체 넓이는?',correct,mix(correct,[0,2*correct,frac(correct,2),k*c,correct+c]),`밑변 ${c}, 높이 ${k*c}인 삼각형이 두 개이므로 ${correct}입니다.`);
      case'velocity_distance':{
        k=ri(1,4);d=ri(1,4);const far=k*k+d*d,net=d*d-k*k,dist=k===d||Math.random()<.6,show=x=>String(x).replace('-','−');correct=dist?far:net;
        return Q(`v(t)=2t−${2*k}, 0≤t≤${k+d}`,dist?'총 이동거리는?':'위치의 변화량은?',show(correct),mix(show(correct),[far,net,-net,(k+d)**2,k*k,d*d,2*far].map(show)),`t=${k}에서 방향이 바뀝니다. 앞에서 ${k*k}, 뒤에서 ${d*d}만큼 반대로 움직이므로 ${dist?`이동거리는 더해서 ${far}`:`위치의 변화량은 ${d*d}−${k*k}=${show(net)}`}입니다.`);
      }
    }
  }

  const leaderKey=`jp-topic-leaders-${id}`;let leaders=[];try{leaders=JSON.parse(localStorage.getItem(leaderKey)||'[]')}catch(e){}
  function renderLeaders(){const ol=$('[data-leaders]');ol.innerHTML=leaders.length?leaders.slice(0,5).map(x=>`<li>${esc(x.name)} · ${x.score}점</li>`).join(''):'<li>아직 기록이 없습니다.</li>'}
  renderLeaders();
  const setMath=(el,value)=>{el.textContent=String(value);if(window.JPMath)window.JPMath.render(el)};
  let game={mode:'solo',questions:[],playerIndex:0,names:[],scores:[0,0],round:0,combo:0,lives:3,time:10,last:0,answered:false};
  // 한 판에 같은 문제가 두 번 나오지 않게 한다.
  function questionSet(count){const list=[],seen=new Set();for(let guard=0;list.length<count&&guard<400;guard++){const q=makeQuestion(),key=q.equation+q.prompt;if(seen.has(key))continue;seen.add(key);list.push(q)}while(list.length<count)list.push(makeQuestion());return list}
  function stopTimer(){arenaRunning=false;cancelAnimationFrame(arenaRaf)}
  function startGame(mode){game={mode,questions:questionSet(8),playerIndex:0,names:[$('[data-p1]').value.trim()||'나',$('[data-p2]').value.trim()||'친구'],scores:[0,0],round:0,combo:0,lives:3,time:10,last:performance.now(),answered:false};$('[data-game-setup]').classList.add('hidden');$('[data-game-result]').classList.add('hidden');$('[data-handoff]').classList.add('hidden');$('[data-game-play]').classList.remove('hidden');nextGameQuestion()}
  $$('[data-mode]').forEach(b=>b.addEventListener('click',()=>startGame(b.dataset.mode)));
  function nextGameQuestion(){if(game.round>=8||game.lives<=0){finishPlayer();return}game.time=10;game.last=performance.now();game.answered=false;const q=game.questions[game.round];$('[data-player]').textContent=game.names[game.playerIndex];$('[data-round]').textContent=`${game.round+1}/8`;$('[data-score]').textContent=game.scores[game.playerIndex];$('[data-combo]').textContent=`×${1+Math.floor(game.combo/3)*.5} · ${'♥'.repeat(game.lives)}${'♡'.repeat(3-game.lives)}`;setMath($('[data-game-equation]'),q.equation);$('[data-game-prompt]').textContent=q.prompt;$('[data-game-feedback]').className='game-feedback hidden';const box=$('[data-game-choices]');box.innerHTML='';q.choices.forEach(v=>{const b=document.createElement('button');b.className='game-choice';b.dataset.value=String(v);setMath(b,v);b.addEventListener('click',()=>answerGame(v,b));box.appendChild(b)});stopTimer();arenaRunning=true;game.last=performance.now();arenaRaf=requestAnimationFrame(tickGame)}
  function tickGame(now){if(!arenaRunning)return;const elapsed=Math.min(.25,Math.max(0,(now-game.last)/1000));game.time=Math.max(0,game.time-elapsed);game.last=now;$('[data-timer]').style.width=`${game.time/10*100}%`;if(game.time<=0){answerGame(null,null);return}arenaRaf=requestAnimationFrame(tickGame)}
  function answerGame(value,button){if(game.answered)return;game.answered=true;stopTimer();const q=game.questions[game.round],ok=String(value)===q.correct;$$('.game-choice').forEach(b=>{b.disabled=true;if(b.dataset.value===q.correct)b.classList.add('correct')});if(!ok&&button)button.classList.add('wrong');const fb=$('[data-game-feedback]');if(ok){game.combo++;const mult=1+Math.floor(game.combo/3)*.5;game.scores[game.playerIndex]+=Math.round((100+game.time*10)*mult);fb.textContent=`정답! ${q.explanation}`;fb.className='game-feedback good'}else{game.combo=0;game.lives--;fb.textContent=(value==null?'시간 초과! ':'오답! ')+q.explanation;fb.className='game-feedback bad'}game.round++;$('[data-score]').textContent=game.scores[game.playerIndex];// 해설을 읽을 시간을 준다. 다 읽었으면 해설을 눌러 바로 넘어간다.
    let moved=false;const go=()=>{if(moved)return;moved=true;clearTimeout(wait);fb.onclick=null;nextGameQuestion()},wait=setTimeout(go,ok?1600:6000);fb.onclick=go;fb.textContent+=ok?'':' (누르면 다음 문제)';fb.scrollIntoView({block:'nearest',behavior:'smooth'})}
  function finishPlayer(){stopTimer();$('[data-game-play]').classList.add('hidden');if(game.mode==='duel'&&game.playerIndex===0){$('[data-next-name]').textContent=game.names[1];$('[data-handoff-copy]').textContent=`${game.names[0]}의 점수는 ${game.scores[0]}점입니다. 화면을 넘겨주세요.`;$('[data-handoff]').classList.remove('hidden');return}finishGame()}
  $('[data-next-player]').addEventListener('click',()=>{game.playerIndex=1;game.round=0;game.combo=0;game.lives=3;$('[data-handoff]').classList.add('hidden');$('[data-game-play]').classList.remove('hidden');nextGameQuestion()});
  function finishGame(){const box=$('[data-game-result]');let html;if(game.mode==='solo'){leaders.push({name:game.names[0],score:game.scores[0]});leaders.sort((a,b)=>b.score-a.score);leaders=leaders.slice(0,5);try{localStorage.setItem(leaderKey,JSON.stringify(leaders))}catch(e){}renderLeaders();html=`<div class="score">${game.scores[0]}</div><h2>${esc(game.names[0])} 기록 완료</h2><p>TOP 5 기록에 저장했습니다.</p>`}else{const win=game.scores[0]===game.scores[1]?'무승부':game.scores[0]>game.scores[1]?`${esc(game.names[0])} 승리!`:`${esc(game.names[1])} 승리!`;html=`<div class="score">${game.scores[0]} : ${game.scores[1]}</div><h2>${win}</h2><p>같은 8문제로 진행한 대결이 끝났습니다.</p>`}box.innerHTML=html+'<button class="game-button" data-rematch>다시 도전</button><button class="game-button secondary" data-setup>모드 선택</button>';box.classList.remove('hidden');$('[data-rematch]',box).addEventListener('click',()=>startGame(game.mode));$('[data-setup]',box).addEventListener('click',resetGame)}
  function resetGame(){stopTimer();$('[data-game-result]').classList.add('hidden');$('[data-game-play]').classList.add('hidden');$('[data-handoff]').classList.add('hidden');$('[data-game-setup]').classList.remove('hidden')}
})();
