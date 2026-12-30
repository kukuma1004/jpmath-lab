// 경제수학 15개 단원의 장면
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,hypot,clamp,ease,out,lerp,key,range,plot,seg,fade,go,mid,BACK} from './kit.js';
const S=[],add=(id,unit,title,dur,still,note,draw)=>S.push({id,subject:'economy',unit,title,dur,still:still[0]??still,poster:still[1]??still,note,draw});
const lab=(K,s,x,y,o={})=>K.sym(s,x,y,{word:true,size:14,...o}),num=(K,s,x,y,o={})=>K.sym(s,x,y,{up:true,size:19,...o}),won=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',');

add('indicator','경제지표','%p와 %는 다른 말',11.6,9.4,'4%였던 비율이 6%가 되면 차이는 2%p예요. 그런데 처음 값 4%를 기준으로 재면 그 절반이 늘었으니 50% 늘어난 거예요. 무엇을 기준으로 재느냐에 따라 숫자가 달라져요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-.35,4.6,0,6.6,{pads:[8,16,8,K.small?14:34]}),up=go(t,D,[[0,0],[1,0],[2.8,1]]),w=.95,x1=.15,x2=1.55,c=seg(t,3.3,4.3)*o,mv=seg(t,5,6.6)*o,e=seg(t,6.8,7.6)*o;
  K.line([M(M.left+.1,0),M(M.right-.1,0)],'aux','line',{a:.7});K.rect(M(x1,0),M(x1+w,4),'soft');K.rect(M(x2,0),M(x2+w,4),'soft');if(up>0)K.rect(M(x2,4),M(x2+w,4+2*up),'hot');
  for(let i=1;i<6;i++){K.line([M(x1,i),M(x1+w,i)],'hair','bg',{a:i<4?.9:0});K.line([M(x2,i),M(x2+w,i)],'hair','bg',{a:i<4+2*up?.9:0})}
  K.level(M,4,x1,x2+w+.1,'line',.8);
  if(c>0){const X=x2+w+.17;K.bar(M(X,4),M(X,4+2*c),'line');for(const y of[4,4+2*c])K.line([M(X-.07,y),M(X+.07,y)],'aux','line',{a:o});num(K,'+2%p',M(X,5)[0]+10*k,M(X,5)[1],{a:c,size:18,al:'left'})}
  // 늘어난 조각을 처음 막대 옆에 대어 본다
  if(mv>0){const x=lerp(x2,x1-.0,0);const X=lerp(x2,3.35,mv),b=lerp(4,0,mv);K.rect(M(X,b),M(X+w*.0+w,b+2),'hot',.98);if(e>0){K.box(M(3.35,0),M(3.35+w,4),'main','line',{a:e});K.level(M,2,3.35,3.35+w,'line',e);num(K,'+50%',M(3.35+w/2,3)[0],M(0,3)[1],{a:e,size:20,c:'hot'})}}
  num(K,'4%',M(x1+w/2,0)[0],H-17*k);num(K,(4+2*up).toFixed(up>0&&up<1?1:0)+'%',M(x2+w/2,0)[0],H-17*k);lab(K,'처음의 4가 기준',M(3.35+w/2,0)[0],H-17*k,{a:e,size:13})});

add('exchange','환율','같은 돈, 다른 개수',12.2,[10.2,3.2],'12,000원을 1달러 값의 크기로 잘라 봐요. 1달러가 1,000원이면 12달러지만, 1,500원이 되면 8달러밖에 안 돼요. 1달러 값이 오를수록 같은 원화로 바꾸는 달러는 줄어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,r=go(t,D,[[0,1000],[1.6,1000],[3.6,1200],[5.4,1200],[7.4,1500]]),n=12000/r,l=18*k,w=W-36*k,h=min(H*.25,70*k),y=H*(K.wide?.17:.2),Y=H*(K.wide?.68:.6),full=floor(n+1e-6),gap=1.6*k;
  K.rect([l,y],[l+w,y+h],'soft');for(let i=0;i<Math.ceil(n-1e-6);i++){const a=l+w*i/n,b=min(l+w,l+w*(i+1)/n),whole=i<full;K.rect([a+gap,y+gap*1.5],[b-gap,y+h-gap*1.5],whole?'hot':'alt',whole?1:.75)}
  // 자른 조각 하나에 1달러 하나
  const R=min(w/12*.44,H*.13);for(let i=0;i<12;i++){const cx=l+w*(i+.5)/12,a=clamp(n-i+1e-6),p=[cx,Y+R*.4];K.ring(p,R,'aux','line',.32);if(a>0){K.area(range(41,q=>[p[0]+R*cos(-PI/2+q/40*TAU*a),p[1]+R*sin(-PI/2+q/40*TAU*a)]).concat(a<1?[p]:[]),'pale');if(a>=.999&&!K.small)K.sym('$',p[0],p[1]+1*k,{up:true,size:R/k*1.15,c:'bg'})}}
  lab(K,'12,000원',l,y-13*k,{al:'left',size:15});K.line([[l,y+h+9*k],[l+w/n,y+h+9*k]],'main','line');for(const x of[l,l+w/n])K.line([[x,y+h+5*k],[x,y+h+13*k]],'aux','line');lab(K,`1달러 = ${won(r)}원`,l,y+h+27*k,{al:'left',size:16});lab(K,n.toFixed(abs(n-Math.round(n))<.005?0:1)+'달러',W-18*k,Y+R*2.1+13*k,{al:'right',size:21,c:'hot'})});

add('tax','세금','더한 만큼 빼도 제자리가 아니다',12.4,[10.2,10.2],'값 10칸에 부가세 10%인 1칸을 더하면 11칸이에요. 여기서 다시 10%를 빼면 1칸이 아니라 1.1칸이 빠져요. 세금을 떼려면 11칸으로 나눈 한 칸을 빼야 해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),l=20*k,w=(W-40*k)/11.0,h=min(H*.22,60*k),y1=H*(K.wide?.17:.24),y2=H*(K.wide?.58:.55),tx=seg(t,.9,2.2)*o,cp=seg(t,3.2,4.4)*o,cut=seg(t,5,6.2)*o,q=seg(t,6.8,7.6)*o,X=i=>l+i*w;
  for(let i=0;i<10;i++)K.rect([X(i)+k,y1],[X(i+1)-k,y1+h],'pale');if(tx>0)K.rect([X(10)+k,lerp(y1-h*1.1,y1,tx)],[X(11)-k,lerp(y1-h*1.1,y1,tx)+h],'hot',tx);
  if(cp>0){const y=lerp(y1,y2,cp);K.rect([X(0),y],[X(9.9),y+h],'soft',cp);K.line([[X(0),y+h/2],[X(0),y+h/2]],'hair');K.rect([X(9.9)+k+cut*5*k*0,y+cut*0],[X(11)-k,y+h],'alt',cp*(1-cut*.0));if(cut>0){K.rect([X(9.9),y],[X(11),y+h],'bg',cut);K.box([X(9.9)+k,y+k],[X(11)-k,y+h-k],'aux','alt',{dash:[4,4],a:cut})}
    if(q>0){for(const x of[9.9,10])K.line([[X(x),y1+h+6*k],[X(x),y2+h+10*k]],'hair','line',{a:q*.8});K.rect([X(9.9),y2],[X(10),y2+h],'alt',q);K.arrow([X(10)+18*k,y2+h+25*k],[X(9.95)+3*k,y2+h+4*k],'aux','alt',{a:q})}}
  const c=(a,b)=>(X(a)+X(b))/2;lab(K,'값 10',c(0,10),y1-14*k,{size:15});lab(K,'세금 1',X(11)-k,y1-14*k,{al:'right',size:15,c:'hot',a:seg(t,1.8,2.3)*o});if(!K.small){K.line([[X(0),y1+h+8*k],[X(0),y1+h+14*k],[X(11),y1+h+14*k],[X(11),y1+h+8*k]],'aux','line',{a:seg(t,2.2,2.8)*o*(1-cp)});num(K,'11',c(0,11),y1+h+28*k,{a:seg(t,2.2,2.8)*o*(1-cp)})}
  lab(K,'11에서 10%를 빼면 9.9',X(0),y2+h+22*k,{al:'left',size:15,a:q});lab(K,'0.1 모자라요',X(11)-k,y2+h+38*k,{al:'right',size:15,c:'alt',a:q})});

add('sequence','수열','조금씩 더, 합은 훨씬 빨리',12.8,[10.6,10.6],'위는 달마다 모은 돈, 아래는 지금까지 모은 돈이에요. 위는 한 칸씩 고르게 늘지만, 아래는 그 달 것이 통째로 얹히니 점점 가파르게 쌓여요. 여섯 달이면 1부터 6까지 더한 21칸이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),n=6,sm=K.small,u=(H-(sm?34:78)*k)/27.5,l=(sm?16:78)*k,w=(W-l-22*k)/n,bw=w*.72,y1=(sm?10:16)*k+6*u,y2=H-(sm?9:28)*k,T=i=>.5+i*1.35,X=i=>l+i*w+(w-bw)/2,C=i=>i*(i+1)/2,cells=(x,y,m,c,a)=>{if(a<=0)return;K.rect([x,y-m*u],[x+bw,y],c,a);if(!sm)for(let j=1;j<m;j++)K.line([[x,y-j*u],[x+bw,y-j*u]],'hair','bg',{a:a*.75})};
  for(const y of[y1,y2])K.line([[l-4*k,y],[W-12*k,y]],'aux','line',{a:.7});for(let i=n-1;i>=0;i--){const z=t-T(i);if(z<0)continue;const al=i?o:1,g=out(z/.45),s=seg(z,.35,.85),f=seg(z,.75,1.25);cells(X(i),y1,(i+1)*g,'hot',al);
    if(i)cells(lerp(X(i-1),X(i),s),y2,C(i),'pale',s>0?al:0);if(f>0)cells(X(i),lerp(y1,y2-C(i)*u,f),i+1,'hot',al*(f<1?.95:1));num(K,String(i+1),X(i)+bw/2,y2+15*k,{size:16,a:al*g});if(i==n-1)num(K,'21',X(i)-16*k,y2-C(6)*u+9*k,{a:seg(z,1.2,1.7)*o,size:22,c:'hot'})}
  const e=seg(t,8.4,9.3)*o;if(e>0){K.line(range(n,i=>[X(i)+bw/2,y1-(i+1)*u]).slice(0,max(1,Math.ceil(e*n))),'main','line',{a:o});K.line(range(n,i=>[X(i)+bw/2,y2-C(i+1)*u]).slice(0,max(1,Math.ceil(e*n))),'main','line',{a:o});for(let i=0;i<n;i++)if(e*n>=i){K.dot([X(i)+bw/2,y1-(i+1)*u],'aux','line',{a:o});K.dot([X(i)+bw/2,y2-C(i+1)*u],'aux','line',{a:o})}}
  lab(K,'이달',16*k,y1-8*k,{al:'left',size:15});lab(K,'모은 돈',16*k,y2-9*k,{al:'left',size:15})});

// 해마다 지금 있는 돈 전체의 10% 크기 사본이 위에 얹힌다
const YEARS=10,cap=n=>100*1.1**n,simp=n=>100+10*n,STEP=[1.7,1.35,1.05,.85,.7,.6,.55,.5,.5,.5],START=STEP.reduce((a,d)=>[...a,a.at(-1)+d],[.7]);
add('finance','수열과 금융','이자에 붙는 이자',13.4,11.6,'100을 해마다 10%씩 10년 불려요. 단리는 매년 똑같이 10씩 쌓여 200이 되고, 복리는 불어난 돈 전체의 10%가 다시 얹혀 약 259가 돼요. 노란 부분이 이자에 붙은 이자예요.',function(K,t){const D=this.dur,{W,H,k}=K,o=fade(t,D),n=YEARS,pad=20*k,right=K.small?14*k:(K.wide?92:66)*k,grow=key([[0,0],[START[2],0],[START[10]-.3,1],[D-BACK,1],[D,0]],t),w=(W-pad-right)/lerp(3.3,n+.72,grow),base=H-(K.small?16:34)*k,v=(base-24*k)/lerp(150,268,grow);
    const X=i=>pad+i*w,Y=a=>base-a*v,bw=w*.74,done=START.findLastIndex(s=>t>=s),box=(x,lo,hi,c,a=1,wid=bw)=>{if(hi-lo>.01&&a>0){K.g.globalAlpha=a;K.g.fillStyle=K.P[c];K.g.fillRect(x,Y(hi),wid,(hi-lo)*v+.6);K.g.globalAlpha=1}};
    const bar=(i,x,a=1)=>{box(x,0,100,'soft',a);box(x,100,simp(i),'pale',a);box(x,simp(i),cap(i),'hot',a)};
    K.line([[pad*.5,base],[X(n)+bw+pad*.5,base]],'aux','line',{a:.7});
    bar(0,X(0));for(let i=1;i<=n;i++){const s=START[i-1],d=STEP[i-1];if(t<s)break;const z=(t-s)/d,slide=ease(z/.55),drop=clamp((z-.4)/.6),set=clamp((z-.94)/.06);
      if(set>=1){bar(i,X(i),o);continue}
      bar(i-1,lerp(X(i-1),X(i),slide),slide>0?o:0); // 지난해의 돈이 그대로 옮겨 오고
      if(drop>0){const e=ease(drop),q=lerp(1,.1,e),lo=lerp(0,cap(i-1),e),x=X(i),show=clamp(drop*5);const A=(z0,z1,c)=>box(x,lo+z0*q,lo+z1*q,c,.96*o*show);A(0,100,'pale');A(100,cap(i-1),'hot');K.line([[x,Y(lo)],[x+bw,Y(lo)],[x+bw,Y(lo+cap(i-1)*q)],[x,Y(lo+cap(i-1)*q)]],'hair','deep',{close:true,a:o*show})}}
    // 단리의 곧은 선과 복리의 휘는 곡선
    const m=seg(t,START[n]+.1,START[n]+1.3)*o,P=(g,q)=>plot(g,0,n*q,60).map(([x,y])=>[X(x)+bw/2,Y(y)]);if(m>0){K.line(P(simp,m),'main','alt',{a:o,halo:true});K.line(P(cap,m),'hero','line',{a:o,halo:true})}
    const e=seg(t,START[n]+1.1,START[n]+1.6)*o;K.dot([X(n)+bw/2,Y(simp(n))],'main','alt',{a:e});K.dot([X(n)+bw/2,Y(cap(n))],'hero','line',{a:e});
    const lx=X(n)+bw+11*k,sz=K.wide?18:15;K.sym('259',lx,Y(cap(n))-2*k,{up:true,size:sz+5,al:'left',a:e});K.sym('복리',lx,Y(cap(n))+18*k,{word:true,size:sz-4,al:'left',a:e});K.sym('200',lx,Y(simp(n))-2*k,{up:true,size:sz+1,al:'left',a:e,c:'line'});K.sym('단리',lx,Y(simp(n))+15*k,{word:true,size:sz-4,al:'left',a:e});
    for(const[i,s]of[[0,'0'],[5,'5'],[10,'10년']])if(X(i)<W)K.sym(s,X(i)+bw/2,base+17*k,{word:i==10,up:i<10,size:i==10?13:15,a:.9});K.sym('100',X(0)+bw/2,Y(50),{up:true,size:min(15,bw/k*.52),a:.95})});

add('cost','생산함수와 비용함수','어디서부터 남을까',12.4,[10.4,10.4],'아무것도 안 만들어도 드는 고정비 때문에 비용 직선은 위에서 시작해요. 하나 팔 때마다 들어오는 돈이 더 빨리 늘어서 어느 순간 따라잡아요. 그 점이 손익분기점이고, 오른쪽부터 이익이에요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),C=q=>2+.5*q,R=q=>q,M=K.fit(-.45,8.2,-.5,8,{pads:[14,12,14,K.small?8:20]}),q=go(t,D,[[0,.25],[.7,.25],[4.4,4],[5.3,4],[8.8,7.5]]),mx=t>D-BACK?7.5:q,pl=c=>c(q);
  K.axis(M,0,.7);K.axisY(M,0,.7);const lo=min(mx,4);if(lo>0)K.area([M(0,0),M(lo,R(lo)),M(lo,C(lo)),M(0,2)],'alt',.38*o);if(mx>4)K.area([M(4,4),M(mx,R(mx)),M(mx,C(mx))],'hot',.55*o);
  K.line([M(0,2),M(7.9,C(7.9))],'main','pale');K.line([M(0,0),M(7.9,7.9)],'hero','line');const win=q>=4;K.line([M(q,C(q)),M(q,R(q))],'hero',win?'hot':'alt',{butt:true});K.drop(M,q,min(C(q),R(q)));K.dot(M(q,C(q)),'main','pale');K.dot(M(q,R(q)),'hero',win?'hot':'alt');K.dot(M(q,0),'aux','line');
  K.pulse(M(4,4),(t-4.4)/.9);K.pulse(M(4,4),(t-9.2)/.9);if(mx>=4&&t>4.4){K.drop(M,4,4,0,'line',.85*o);K.dot(M(4,4),'main','line',{a:o})}
  lab(K,'수입',M(7.4,7.4)[0]-26*k,M(0,7.4)[1]-2*k);lab(K,'비용',M(7.4,5.7)[0],M(0,C(7.4))[1]+20*k,{a:.95});lab(K,'고정비',M(0,2)[0]+8*k,M(0,2)[1]-(K.wide?22:40)*k,{al:'left',size:13,a:clamp((q-1.7)*2)*.9});lab(K,win?'이익':'손해',M(q,0)[0],M(0,0)[1]+15*k,{c:win?'hot':'alt',a:clamp(abs(q-4)*2),size:15});lab(K,'손익분기점',M(4,0)[0],M(0,0)[1]+15*k,{a:clamp(1-abs(q-4)*3)})});

const Qd=p=>10-p,Qs=p=>p-0;
add('market','수요함수와 공급함수','값이 움직이면 양쪽이 반대로',12.2,[3.2,3.2],'값이 오르면 사려는 양은 줄고 팔려는 양은 늘어요. 값 하나에 수요량 하나, 공급량 하나가 정해지니까 둘 다 가격의 함수예요. 점을 따라가면 내려가는 선과 올라가는 선이 돼요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-.7,10.4,-.8,9.4,{pads:[14,12,14,K.small?6:16]}),p=go(t,D,[[0,2],[.7,2],[3,7.6],[3.8,7.6],[7.2,1.4],[8,1.4],[9.6,5]]);
  K.axis(M,0,.7);K.axisY(M,0,.7);const T=t>D-BACK?D-BACK-.01:t,ps=range(200,i=>key([[0,2],[.7,2],[3,7.6],[3.8,7.6],[7.2,1.4],[8,1.4],[9.6,5]],T*i/199)),a=min(...ps),b=max(...ps);
  K.line([M(10-1,1),M(1.6,8.4)],'hair','line',{a:.3});K.line([M(1,1),M(8.6,8.6)],'hair','line',{a:.3});if(b>a){K.line([M(Qd(a),a),M(Qd(b),b)],'hero','line',{a:o});K.line([M(a,a),M(b,b)],'hero','pale',{a:.9*o})}
  K.line([M(0,p),M(max(Qd(p),Qs(p)),p)],'hair','line',{dash:[4,5],a:.8});
  // 아래에 두 양을 막대로 눕힌다
  K.drop(M,Qd(p),p,0,'hot',.9);K.drop(M,Qs(p),p,0,'alt',.9);const y0=M(0,0)[1];K.line([[M(0,0)[0],y0+0*k],[M(Qd(p),0)[0],y0]],7,'hot',{butt:true});K.line([[M(0,0)[0],y0+8*k],[M(Qs(p),0)[0],y0+8*k]],7,'alt',{butt:true});
  K.dot(M(0,p),'main','line');K.dot(M(Qd(p),p),'hero','hot');K.dot(M(Qs(p),p),'hero','alt');lab(K,'값',M(0,p)[0]+13*k,M(0,p)[1]-13*k);lab(K,'수요',M(9.55,0)[0]+4*k,M(0,1.9)[1],{c:'hot',size:15});lab(K,'공급',M(9.1,0)[0]+6*k,M(0,8.7)[1],{c:'alt',size:15})});

add('utility','효용함수','예산 안에서 가장 높은 곳',13,[10.8,10.8],'곡선 하나는 똑같이 만족스러운 조합을 모은 선이에요. 바깥 곡선일수록 만족이 커요. 예산 직선에 닿을 때까지 밀어내면, 살짝 닿는 한 점이 살 수 있는 가장 좋은 조합이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-.9,13,-1.6,24,{pads:[14,8,12,K.small?6:14]}),Um=sqrt(50),U=go(t,D,[[0,3.4],[.8,3.4],[4.6,Um],[5.5,Um],[6.8,8.6],[7.4,8.6],[9,Um]]),c=v=>x=>v*v/x;
  K.area([M(0,0),M(10,0),M(0,20)],'soft',.9);K.axis(M,0,.7);K.axisY(M,0,.7);for(const v of[2.4,4,5.6,7.07,8.6])K.fnIn(M,c(v),.25,M.right,0,M.top,'hair','line',{a:.28});
  K.line([M(0,20),M(10,0)],'main','pale');const over=U>Um+.02;K.fnIn(M,c(U),.25,M.right,0,M.top,'hero',over?'alt':'hot');
  if(U<Um-.03){const d=sqrt(100-2*U*U),a=(10-d)/2,b=(10+d)/2;K.fnIn(M,c(U),a,b,0,M.top,'hero','line');for(const x of[a,b])K.dot(M(x,20-2*x),'main','hot')}
  K.pulse(M(5,10),(t-4.6)/.9);K.pulse(M(5,10),(t-9)/.9);const e=(seg(t,9,9.6)+clamp(1-abs(U-Um)*8)*(t>4.4&&t<6?1:0))*o;if(e>0){K.drop(M,5,10,0,'line',.8*min(1,e));K.level(M,10,0,5,'line',.8*min(1,e))}if(abs(U-Um)<.6||t>9)K.dot(M(5,10),'hero','hot',{a:over?clamp(1-(U-Um)*2.5):clamp(1-(Um-U)*3)});
  lab(K,'예산',M(10,0)[0]-4*k,M(0,0)[1]+15*k,{size:14});if(over)lab(K,'살 수 없어요',M(9.2,0)[0],M(0,15.8)[1],{c:'alt',size:15,a:clamp((U-Um)*1.4)});num(K,'5',M(5,0)[0],M(0,0)[1]+15*k,{a:min(1,e),size:17});num(K,'10',M(0,0)[0]-13*k,M(0,10)[1],{a:min(1,e),size:17})});

add('equilibrium','균형가격','남으면 내리고 모자라면 오른다',13.2,[11,11],'값이 높으면 물건이 남아 값이 내려가고, 값이 낮으면 물건이 모자라 값이 올라가요. 남지도 모자라지도 않는 한 점에서 멈춰요. 그 점이 두 직선의 교점이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-.7,10.4,-.8,9.4,{pads:[14,12,14,10]}),dec=z=>5+3*exp(-z*1.15),p=t<5?t<.8?8:lerp(dec(t-.8),5,seg(t,3.9,4.6)):t<6?lerp(5,2,seg(t,5.1,5.9)):t>D-BACK?lerp(5,8,seg(t,D-BACK,D)):t<6.4?2:lerp(5-3*exp(-(t-6.4)*1.15),5,seg(t,9.5,10.2)),d=Qd(p),s=Qs(p),ex=s-d,ax=M(0,0);
  K.axis(M,0,.7);K.axisY(M,0,.7);K.line([M(1,9),M(9.2,.8)],'hero','line');K.line([M(.8,.8),M(9,9)],'hero','pale',{a:.92});
  K.line([M(0,p),M(min(d,s),p)],'hair','line',{dash:[4,5],a:.85});if(abs(ex)>.02){const c=ex>0?'alt':'hot';K.line([M(d,p),M(s,p)],'hero',c,{butt:true,halo:abs(ex)>1.2});for(const q of[d,s])K.dot(M(q,p),'main',c,{scale:clamp(abs(ex)*1.6-.35)});lab(K,ex>0?'남아요':'모자라요',M(5,p)[0],M(0,p)[1]+(ex>0?-16:18)*k,{c,size:15,a:clamp(abs(ex)-.6)});
    const L=clamp(abs(ex)/3)*24*k;if(L>5*k)K.arrow([M(0,p)[0],M(0,p)[1]+(ex>0?1:-1)*11*k],[M(0,p)[0],M(0,p)[1]+(ex>0?1:-1)*(12*k+L)],'main',c)}
  K.dot(M(0,p),'main','line');const e=clamp(1-abs(ex)*2.5);K.dot(M(5,5),'hero','hot',{scale:max(.001,e)});if(e>.5)K.drop(M,5,5,0,'line',e*.8);K.pulse(M(5,5),(t-4.3)/.9);K.pulse(M(5,5),(t-9.9)/.9);K.pulse(M(5,5),(t-10.4)/.9);lab(K,'수요',M(9.0,0)[0]+12*k,M(0,1.9)[1]);lab(K,'공급',M(9.0,0)[0]+16*k,M(0,8.0)[1]);lab(K,'값',M(0,p)[0]+(ex>0?13:13)*k,M(0,p)[1]-14*k,{size:14})});

add('feasible','균형 변화와 부등식 영역','마지막에 닿는 꼭짓점',13,[10.8,10.8],'재료 두 가지의 한계를 모두 지키는 자리가 밝은 다각형이에요. 이익이 같은 점을 이은 직선을 바깥으로 밀면, 영역을 떠나기 직전에 꼭짓점 하나에 닿아요. 거기서 이익이 가장 커요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),X=20/3,Y=14/3,F=(x,y)=>3*x+4*y,V=F(X,Y),M=K.fit(-.8,12.3,-.8,9.6,{eq:true,pads:[10,8,10,8]}),a=seg(t,.5,1.7)*o,b=seg(t,1.7,2.9)*o,z=go(t,D,[[0,0],[3.4,0],[7.4,V],[8.2,V],[9.2,V]]),A=[[0,0],[9,0],[X,Y],[0,8]];
  // 두 조건이 차례로 자른다
  const cut=(P,g)=>{const r=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],u=g(p),v=g(q);if(u>=0)r.push(p);if(u*v<0)r.push(mid(p,q,u/(u-v)))}return r};let P=[[0,0],[M.right,0],[M.right,M.top],[0,M.top]];K.area(P.map(q=>M(...q)),'soft',.45*(1-b*.75));const c1=lerp(40,18,a),c2=lerp(36,16,b);P=cut(P,([x,y])=>c1-2*x-y);P=cut(P,([x,y])=>c2-x-2*y);K.area(P.map(q=>M(...q)),'soft',1);K.axis(M,0,.7);K.axisY(M,0,.7);
  K.clip(0,0,W,H,()=>{K.line([M(M.left,c1-2*M.left),M(M.right,c1-2*M.right)],'main','pale',{a:a});K.line([M(M.left,(c2-M.left)/2),M(M.right,(c2-M.right)/2)],'main','pale',{a:b});
    if(t>3.1&&o>0){const s=seg(t,3.1,3.5)*o;for(const q of[10,20,30])if(z>q)K.line([M(M.left,(q-3*M.left)/4),M(M.right,(q-3*M.right)/4)],'hair','hot',{a:.4*s});K.line([M(M.left,(z-3*M.left)/4),M(M.right,(z-3*M.right)/4)],'main','hot',{a:s});let r=cut(cut([[0,z/4],[z/3,0]],([x,y])=>18-2*x-y+1e-9),([x,y])=>16-x-2*y+1e-9);if(z>.5&&r.length>=2){r.sort((p,q)=>p[0]-q[0]);K.line([M(...r[0]),M(...r.at(-1))],'hero','hot',{a:s})}}});
  const e=seg(t,7.2,7.6)*o;for(const q of A.slice(1))if(b>.98)K.dot(M(...q),'aux','line');K.dot(M(X,Y),'hero','hot',{a:e});K.pulse(M(X,Y),(t-7.4)/.9);K.pulse(M(X,Y),(t-9)/.9);lab(K,'가장 커요',M(X,Y)[0]+13*k,M(X,Y)[1]-17*k,{al:'left',size:15,c:'hot',a:e})});

add('matrix','행렬과 경제 현상','가로 한 줄과 세로 한 줄',13.4,[11,11],'앞 행렬의 가로 한 줄을 뒤 행렬의 세로줄에 포개어 맞는 칸끼리 곱하고 더해요. 가게마다 산 개수에 값을 곱하면 낼 돈이 한꺼번에 나와요. 첫 줄은 30×3 더하기 20×5로 190이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),A=[[30,20],[18,28]],B=[3,5],R=[190,194],u=min(W/7.6,H/3.6),cy=H*.5,x0=W/2-3.35*u,cell=(x,y,v,c,a=1,tc='bg',w=u)=>{if(a<=0)return;K.rect([x+u*.05,y+u*.05],[x+w-u*.05,y+u*.95],c,a);K.sym(String(v),x+w/2,y+u*.52,{up:true,size:u/k*.42,c:tc,a,keep:true})},ax=x0,bx=x0+2.75*u,rx=x0+5.15*u,y0=cy-u,brk=(x,w,a=1)=>{const y=y0-u*.12,Y=y0+u*2.12,d=u*.16;for(const[X,s]of[[x-u*.1,1],[x+w+u*.1,-1]])K.line([[X+s*d,y],[X,y],[X,Y],[X+s*d,Y]],'main','line',{a})};
  brk(ax,2*u);brk(bx,u);brk(rx,1.55*u);for(let i=0;i<2;i++){cell(bx,y0+i*u,B[i],'pale');for(let j=0;j<2;j++)cell(ax+j*u,y0+i*u,A[i][j],i?'soft':'soft',1,'line')}
  for(let r=0;r<2;r++){const T=.9+r*4.6,mv=seg(t,T,T+1.4),ml=seg(t,T+1.6,T+2.2),go2=seg(t,T+2.5,T+3.6),al=(t>T?1:0)*o;if(al<=0)continue;if(go2<1)for(let j=0;j<2;j++){// 가로줄이 돌아 세로줄 위에 포개진다
      const p=[ax+j*u,y0+r*u],q=[bx,y0+j*u],m=mid(p,q,mv),x=lerp(m[0],rx+.27*u,go2),y=lerp(m[1]-sin(PI*mv)*u*.25,y0+r*u,go2);cell(x,y,ml>.5?A[r][j]*B[j]:A[r][j],'hot',o*(go2>.8?(1-go2)*5:1))}
    cell(rx,y0+r*u,R[r],'hot',seg(t,T+3.2,T+3.8)*o,'bg',1.55*u);K.pulse([rx+.775*u,y0+(r+.5)*u],(t-T-3.6)/.9)}
  num(K,'=',(bx+u+rx)/2,cy,{size:26,keep:true});lab(K,'산 개수',ax+u,y0-u*.42,{size:14});lab(K,'값',bx+u/2,y0-u*.42,{size:14});lab(K,'낼 돈',rx+.775*u,y0-u*.42,{size:14});lab(K,'값과 돈은 천 원 단위',W/2,y0+2.62*u,{size:12,a:.75})});

add('inverse','역행렬과 활용','되돌려 놓는 행렬',12.6,[4.4,4.4],'행렬 A를 곱하면 모눈이 비스듬히 늘어나 점이 옮겨 가요. 역행렬을 곱하면 모든 점이 온 길을 되짚어 처음 자리로 돌아와요. 그래서 결과를 알면 처음 값을 찾을 수 있어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,s=go(t,D,[[0,0],[1.4,0],[3.6,1],[5.4,1],[7.8,0]]),M=K.fit(-3.2,3.4,-2.1,2.3,{eq:true,pads:[4,4,4,4]}),A=[[2,1],[1,1]],a=[[1+s,s],[s,1]],T=([x,y])=>[a[0][0]*x+a[0][1]*y,a[1][0]*x+a[1][1]*y],Q=(x,y)=>M(...T([x,y])),n=9;
  for(let i=-5;i<=5;i++){K.line([M(i,-4),M(i,4)],'hair','line',{a:.13});K.line([M(-7,i),M(7,i)],'hair','line',{a:.13})}K.clip(0,0,W,H,()=>{for(let i=-n;i<=n;i++){const w=i?'hair':'aux',al=i?.55:.95;K.line([Q(i,-n),Q(i,n)],w,'line',{a:al});K.line([Q(-n,i),Q(n,i)],w,'line',{a:al})}});
  K.area([[0,0],[1,0],[1,1],[0,1]].map(q=>Q(...q)),'hot',.55);K.arrow(M(0,0),Q(1,0),'hero','hot');K.arrow(M(0,0),Q(0,1),'hero','alt');const p=[-1,1],h=T(p);// 고른 점과 온 길
  for(const q of[[-1,-1],[1,-1],[-1,1]]){K.line([M(...q),Q(...q)],'main','pale',{a:.8,dash:[2,5]});K.hole(M(...q),'aux','pale','aux');K.dot(Q(...q),'main','pale')}K.dot(M(0,0),'main','line');const f=(x,y,a)=>{if(a<=0)return;K.rect([x-24*k,y-17*k],[x+24*k,y+17*k],'deep',.86*a);};const e1=seg(t,1,1.4)*(1-seg(t,4.6,5)),e2=seg(t,5,5.4)*(1-seg(t,9,9.5));f(W-38*k,H-30*k,K.small?0:max(e1,e2));K.sym('A',W-38*k,H-29*k,{size:25,a:e1});K.sym('A',W-44*k,H-28*k,{size:25,a:e2});K.sym('−1',W-26*k,H-37*k,{size:14,up:true,a:e2})});

const Pf=q=>80*q-q*q-400;
add('derivative','미분과 그래프 개형','하나 더 만들 때 느는 이익',13,[10.6,10.6],'위 곡선은 전체 이익, 아래 막대는 하나를 더 만들 때 느는 이익이에요. 막대가 점점 짧아지다 0이 되는 순간 이익은 꼭대기예요. 더 만들면 오히려 줄어들어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),q=go(t,D,[[0,8],[.7,8],[5,40],[6,40],[8,62],[8.4,62],[10,40]]),mxq=t>D-BACK?62:t>8?62:q,m=x=>80-2*x,sp=H*.60,A=K.fit(-3,72,-120,1330,{box:[0,0,W,sp],pads:[16,16,16,2]}),B=K.fit(-3,72,-54,72,{box:[0,sp,W,H],pads:[16,4,16,10]});
  K.axis(A,0,.6);K.axis(B,0,.7);K.fn(A,Pf,5.4,71,'hero','line');for(let x=8;x<=64;x+=4){const v=m(x),a=x<=mxq+.01?(x<=q+.01||t>8?.95:.95):0;if(a>0&&abs(v)>.5)K.line([B(x,0),B(x,v)],W/k*.026,v>0?'hot':'alt',{butt:true,a:.55*o})}
  const s=m(q),c=abs(s)<.4?'line':s>0?'hot':'alt',L=9;K.line([A(q-L,Pf(q)-s*L),A(q+L,Pf(q)+s*L)],'main',c);K.line([A(q,Pf(q)),B(q,0)],'hair','line',{dash:[4,5],a:.75});if(abs(s)>.4)K.line([B(q,0),B(q,s)],W/k*.026,c,{butt:true});K.dot(B(q,s),'main',c);K.dot(A(q,Pf(q)),'hero','hot');K.pulse(A(40,1200),(t-5)/.9);K.pulse(B(40,0),(t-5.1)/.9);K.pulse(A(40,1200),(t-10)/.9);
  lab(K,'이익',A(13,0)[0]+0*k,A(0,900)[1]-6*k);lab(K,'하나 더 만들 때 느는 이익',B(71,0)[0],B(0,48)[1],{al:'right',size:13,a:.95});num(K,'40',B(40,0)[0]-15*k,B(0,0)[1]+14*k,{size:16,a:clamp(1-abs(q-40)*.3)})});

add('elasticity','탄력성','값을 올리면 더 벌까',12.8,[10.4,10.4],'값과 팔리는 양을 곱한 직사각형 넓이가 수입이에요. 왼쪽 위에서는 값을 내리면 넓이가 커지고, 오른쪽 아래에서는 작아져요. 탄력성이 1인 가운데에서 넓이가 가장 커요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),q=go(t,D,[[0,1.4],[.7,1.4],[3.6,5],[4.4,5],[7,8.6],[7.6,8.6],[9.6,5]]),p=10-q,wide=K.wide,M=K.fit(-.7,10.6,-.7,10.6,{eq:true,box:wide?[0,0,W*.66,H]:[0,0,W,H*.68],pads:[10,8,6,8]}),e=p/q;
  K.axis(M,0,.0);K.line([M(-.6,0),M(10.6,0)],'aux','line',{a:.7});K.line([M(0,-.6),M(0,10.6)],'aux','line',{a:.7});K.rect(M(0,0),M(q,p),e>=1?'hot':'alt',abs(q-5)<.05?.95:.62);K.box(M(0,0),M(q,p),'aux',e>=1?'hot':'alt');K.box(M(0,0),M(5,5),'hair','line',{dash:[4,5],a:.8});K.line([M(0,10),M(10,0)],'hero','line');K.dot(M(q,p),'hero','pale');K.dot(M(q,0),'aux','line');K.dot(M(0,p),'aux','line');
  // 넓이를 높이로 옮긴 그림
  const N=wide?K.fit(-.5,10.5,-3,28,{box:[W*.66,H*.12,W,H*.88],pads:[4,8,14,8]}):K.fit(-.5,10.5,-2,28,{box:[0,H*.68,W,H],pads:[18,4,18,8]}),R=x=>x*(10-x);K.line([N(0,0),N(10,0)],'aux','line',{a:.7});K.fn(N,R,0,10,'hair','line',{a:.4});const T=t>D-BACK?8.6:t>7?8.6:q;if(T>1.4)K.fn(N,R,1.4,T,'main','line',{a:o});K.line([N(q,0),N(q,R(q))],'hero',e>=1?'hot':'alt',{butt:true});K.dot(N(q,R(q)),'main',e>=1?'hot':'alt');K.pulse(N(5,25),(t-3.6)/.9);K.pulse(M(5,5),(t-3.6)/.9);K.pulse(N(5,25),(t-9.6)/.9);
  lab(K,'수입',N(10,0)[0]-12*k,N(0,27)[1],{size:14});lab(K,'수입',M(q/2,0)[0],M(0,p/2)[1],{size:15,c:'bg',a:clamp((min(q,p)-1.8)*2)});lab(K,'값',M(0,0)[0]+14*k,M(0,10.2)[1]);lab(K,'양',M(10.3,0)[0]-2*k,M(0,0)[1]-13*k)});

add('optimization','최적화','꼭대기, 아니면 벽 앞',13,[10.6,10.6],'이익이 가장 큰 곳은 보통 접선이 평평한 꼭대기예요. 그런데 25개까지만 만들 수 있다면 꼭대기에 못 가요. 이때는 범위의 끝에서 이익이 가장 커지니 양 끝도 꼭 견주어 봐야 해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-4,74,-190,1420,{pads:[14,14,14,12]}),q=go(t,D,[[0,8],[.6,8],[3.4,40],[4.6,40],[5.6,40],[7.2,25]]),w=t>D-BACK?lerp(25,78,1-o):key([[0,78],[4.8,78],[7.2,25]],t);
  K.axis(M,0,.7);K.axisY(M,0,.5);K.area([M(w,M.bottom),M(M.right+2,M.bottom),M(M.right+2,M.top),M(w,M.top)],'deep',.62);K.fn(M,Pf,5.4,71,'hero','line',{a:.35});K.fn(M,Pf,5.4,min(w,71),'hero','line');K.line([M(w,M.bottom),M(w,M.top)],'hero','alt',{a:w<76?1:0});
  const s=80-2*q,L=11;K.line([M(q-L,Pf(q)-s*L),M(q+L,Pf(q)+s*L)],'main',abs(s)<.6?'hot':'pale',{a:t>7?1-seg(t,7.2,7.8)*.0:1});K.drop(M,q,Pf(q));K.line([M(0,Pf(q)),M(q,Pf(q))],'hair','line',{dash:[4,5],a:.6});K.hole(M(40,1200),'main','line','aux');K.dot(M(q,Pf(q)),'hero','hot');K.pulse(M(40,1200),(t-3.4)/.9);K.pulse(M(25,975),(t-7.2)/.9);K.pulse(M(25,975),(t-9.6)/.9);
  const a=clamp(1-abs(q-40)*.4),b=clamp(1-abs(q-25)*.4);num(K,'40',M(40,0)[0],M(0,0)[1]+16*k,{size:17,a:a});num(K,'25',M(25,0)[0]-15*k,M(0,0)[1]+16*k,{size:17,a:b});num(K,'1200',M(40,0)[0]+2*k,M(0,1200)[1]-19*k,{size:18,c:'hot',a:a*(1-seg(t,4.6,5))});num(K,'975',M(25,0)[0]-30*k,M(0,975)[1]-13*k,{size:18,c:'hot',a:b});lab(K,'만들 수 없어요',M((25+72)/2,0)[0],M(0,330)[1],{size:15,a:seg(t,7.2,7.8)*o})});

export default S;
