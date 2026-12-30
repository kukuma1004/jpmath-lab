// 확률과 통계 10개 단원의 장면
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,log,hypot,clamp,ease,out,lerp,key,range,plot,seg,fade,go,mid,BACK,LINE} from './kit.js';
const S=[],add=(id,unit,title,dur,still,note,draw)=>S.push({id,subject:'statistics',unit,title,dur,still:still[0]??still,poster:still[1]??still,note,draw});
const lab=(K,s,x,y,o={})=>K.sym(s,x,y,{word:true,size:14,...o}),num=(K,s,x,y,o={})=>K.sym(s,x,y,{up:true,size:19,...o}),AB='ABCD';
// 씨앗이 같으면 같은 뽑기가 나온다. 판(loop)마다 씨앗이 달라진다
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let z=Math.imul(a^a>>>15,1|a);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296},once=(m,n,f)=>{if(!m.has(n)){m.set(n,f());if(m.size>6)m.delete(m.keys().next().value)}return m.get(n)};

add('permutation','순열','갈래마다 하나씩 줄어든다',12.6,[10.4,10.4],'네 명 가운데 한 명을 먼저 세우면 다음 자리에는 남은 세 명만 올 수 있어요. 갈래가 네 개, 거기서 다시 세 개씩 갈라지니 4×3=12가지예요. 순서가 다르면 다른 경우로 세요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),x0=W*.07+8*k,x1=W*(K.wide?.36:.33),x2=W*(K.wide?.72:.68),y=i=>H/2+(i-5.5)*(H-34*k)/12,Y=i=>y(i*3+1),R=[x0,H/2],T=i=>.6+i*.4,U=i=>3+i*1.05;
  const curve=(p,q,n)=>range(25,j=>{const s=j/24*n;return[lerp(p[0],q[0],s),lerp(p[1],q[1],ease(s))]});
  for(let i=0;i<4;i++){const s=seg(t,T(i),T(i)+.8),a=o;if(s<=0)continue;const p=[x1,Y(i)],on=t>U(i)&&t<U(i)+1.05&&i<4,c=on?'hot':'line';K.line(curve(R,p,s),'main',c,{a});const q=t-U(i);if(q>0){
      // 이미 선 사람에게 가는 갈래는 지워진다
      const g=[(x1+x2)/2,Y(i)+(i<2?-1:1)*0];let m=0;for(let j=0;j<4;j++){if(j==i)continue;const e=[x2,y(i*3+m)],n=seg(q,.1+m*.16,.75+m*.16);K.line(curve(p,e,n),'main',c,{a:a*(on?1:.9)});if(n>=1){const l=seg(q,.75+m*.16,1+m*.16)*a;K.dot(e,'main',on?'hot':'line',{a:l});K.sym(AB[i]+AB[j],e[0]+28*k,e[1]+k,{up:true,size:18,a:l,c:on?'hot':'line'})}m++}}
    if(s>.95){K.area(range(33,j=>[p[0]+13*k*cos(j/32*TAU),p[1]+13*k*sin(j/32*TAU)]),on?'hot':'line',a);K.sym(AB[i],p[0],p[1]+k,{up:true,size:17,c:'bg',a})}}
  K.dot(R,'hero','line');const e=seg(t,7.5,8.1)*o,X=W-(K.wide?46:26)*k;if(!K.small)K.line([[x2+48*k,y(0)-7*k],[x2+54*k,y(0)-7*k],[x2+54*k,y(11)+7*k],[x2+48*k,y(11)+7*k]],'aux','line',{a:e});num(K,'12',K.wide?x2+80*k:min(W-15*k,x2+74*k),H/2,{size:K.wide?30:24,c:'hot',a:e})});

add('combination','조합','순서를 지우면 반으로 접힌다',12.6,[10.4,10.4],'두 명을 순서대로 뽑으면 12가지예요. 그런데 AB와 BA는 같은 두 명이니 표를 대각선으로 접으면 꼭 겹쳐요. 2가지씩 하나가 되어 12÷2=6가지만 남아요.',function(K,t){
  const D=this.dur,{k,W,H}=K,n=4,u=min((W-60*k)/4.1,(H-(K.wide?34:90)*k)/4.1),x0=W/2-2*u-(K.wide?26*k:-8*k),y0=H/2-2*u+(K.wide?9*k:0),f=go(t,D,[[0,0],[3.9,0],[6.6,1]]),show=(i,j)=>seg(t,.5+(i*4+j)*.12,.85+(i*4+j)*.12),o=fade(t,D),ap=(i,j)=>t>D-BACK?1:show(i,j);
  const cell=(i,j)=>[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>[x0+(j+a)*u,y0+(i+b)*u]),fold=([x,y],n)=>{const a=x-x0,b=y-y0,m=(a+b)/2,d=(a-b)/2;return[x0+m+d*cos(PI*n),y0+m-d*cos(PI*n)]},g=.05,inset=(i,j)=>[[g,g],[1-g,g],[1-g,1-g],[g,1-g]].map(([a,b])=>[x0+(j+a)*u,y0+(i+b)*u]);
  if(!K.small)for(let i=0;i<4;i++){num(K,AB[i],x0+(i+.5)*u,y0-14*k,{size:18,a:.8});num(K,AB[i],x0-15*k,y0+(i+.5)*u,{size:18,a:.8})}
  K.line([[x0,y0],[x0+4*u,y0+4*u]],'main','alt',{a:seg(t,3,3.6)*(t>D-BACK?o:1),dash:[5,6]});for(let i=0;i<4;i++)K.box([x0+(i+.2)*u,y0+(i+.2)*u],[x0+(i+.8)*u,y0+(i+.8)*u],'hair','line',{a:.35,dash:[3,4]});
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=ap(i,j);K.area(inset(i,j),f>=.999?'hot':'pale',a);K.sym(AB[i]+AB[j],x0+(j+.5)*u,y0+(i+.52)*u,{up:true,size:u/k*.34,c:'bg',a})}
  if(f>0)for(let i=0;i<4;i++)for(let j=0;j<i;j++)K.area(inset(i,j),'soft',.55);
  if(f<.999)for(let i=0;i<4;i++)for(let j=0;j<i;j++){const a=ap(i,j);K.area(inset(i,j).map(p=>fold(p,f)),'hot',a);const m=fold([x0+(j+.5)*u,y0+(i+.5)*u],f),z=abs(cos(PI*f));K.sym(f<.5?AB[i]+AB[j]:AB[j]+AB[i],m[0],m[1]+.02*u,{up:true,size:u/k*.34,c:'bg',a:a*clamp(z*2-1)})}
  const X=K.wide?x0+4*u+44*k:W/2+4*k,Y=K.wide?H/2:y0+4*u+28*k,a=seg(t,2.5,3)*(1-seg(t,4.4,4.9))+(t>D-BACK?0:0),b=seg(t,6.6,7.1)*o;num(K,'12',X,Y,{size:30,a});num(K,'6',X,Y,{size:34,a:b,c:'hot'})});

// 칸막이 두 개를 놓는 모든 자리. 이웃한 배열끼리 이어지게 늘어놓는다
const BARS=[];for(let a=0;a<6;a++){const r=[];for(let b=a+1;b<6;b++)r.push([a,b]);BARS.push(...(a%2?r.reverse():r))}const BT=BARS.map((_,i)=>i<3?.7+i*1.15:4.15+(i-3)*.36);
add('repetition','중복조합','칸막이 두 개의 자리',12.4,[10.4,10.4],'세 가지 맛에서 네 개를 고르는 일은 공 네 개 사이에 칸막이 두 개를 놓는 일과 같아요. 칸막이의 자리만 정하면 맛마다 몇 개인지 정해져요. 여섯 자리에서 두 자리를 고르니 15가지예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),wide=K.wide,u=min((W-30*k)/6.4,wide?H*.17:H*.13),x0=W/2-3*u,y=wide?H*.2:H*.2,cs=['hot','pale','alt'],kd=(b,i)=>i<b[0]?0:i<b[1]?1:2;let j=0;for(let i=0;i<15;i++)if(t>=BT[i])j=i;
  const st=j<3?.55:.24,s=t<BT[0]?1:ease((t-BT[j])/st),A=t<BT[0]?BARS[0]:BARS[max(0,j-1)],B=BARS[j],w=t>D-BACK?1-o:0,P=t>D-BACK?BARS[14]:A,Q=t>D-BACK?BARS[0]:B,n=t>D-BACK?w:s;
  // 공은 칸막이를 피해 옆자리로 비킨다
  const slots=b=>range(6).filter(i=>!b.includes(i)),p=slots(P),q=slots(Q);K.line([[x0,y+u*.62],[x0+6*u,y+u*.62]],'aux','line',{a:.6});for(let i=0;i<4;i++){const c=n<.5?kd(P,p[i]):kd(Q,q[i]);K.dot([x0+(lerp(p[i],q[i],n)+.5)*u,y],u*.30/k,cs[c],{halo:null})}
  for(let i=0;i<2;i++){const x=x0+(lerp(P[i],Q[i],n)+.5)*u,up=sin(PI*n)*(P[i]!=Q[i])*u*.45;K.line([[x,y-u*.55-up],[x,y+u*.55-up]],7,'line')}
  // 나온 배열이 아래 판에 차곡차곡 쌓인다
  const top=wide?H*.42:H*.36,bot=H-(K.small?8:14)*k,cw=min((W-28*k)/5,(bot-top)/3*2.7),ch=(bot-top)/3,X=W/2-2.5*cw,m=cw*.135;for(let i=0;i<15;i++){const f=t>D-BACK?o:seg(t,BT[i]+(i<3?.55:.2),BT[i]+(i<3?.9:.42)),r=floor(i/5),c=i%5,cx=X+(c+.5)*cw,cy=top+(r+.5)*ch;if(!K.small)K.box([X+c*cw+3*k,cy-ch*.34],[X+(c+1)*cw-3*k,cy+ch*.34],'hair','line',{a:.22});if(f<=0)continue;const b=BARS[i];for(let z=0;z<6;z++){const xx=cx+(z-2.5)*m;b.includes(z)?K.line([[xx,cy-m*.75],[xx,cy+m*.75]],m*.26/k,'line',{a:f}):K.dot([xx,cy],m*.36/k,cs[kd(b,z)],{a:f,halo:null})}}
  num(K,'15',wide?W-34*k:W/2,wide?y:y+u*.62+22*k,{size:29,c:'hot',a:seg(t,8.9,9.5)*o});
  });

const GX=9,GY=6,inA=(x,y)=>hypot((x-3)/2.4,(y-2.5)/2)<1,inB=(x,y)=>hypot((x-5.5)/2.8,(y-2.5)/2.3)<1,DOTS=[];for(let y=0;y<GY;y++)for(let x=0;x<GX;x++)DOTS.push({x,y,a:inA(x,y),b:inB(x,y)});const NA=DOTS.filter(d=>d.a).length,NB=DOTS.filter(d=>d.b).length,NC=DOTS.filter(d=>d.a&&d.b).length;
add('probability','확률의 뜻과 덧셈정리','두 번 센 것은 한 번 뺀다',13,[10.8,10.8],`점 하나하나가 일어날 수 있는 경우예요. A의 점과 B의 점을 그냥 더하면 가운데 겹친 점이 두 번 세어져요. 그만큼 한 번 빼면 A 또는 B에 드는 점의 수가 꼭 맞아요.`,function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),bh=(K.small?16:52)*k,u=min((W-34*k)/9.1,(H-bh-(K.small?16:44)*k)/6.1),x0=W/2-4*u,y0=(H-bh)/2-2.5*u+(K.small?0:0),P=(x,y)=>[x0+x*u,y0+y*u],a=seg(t,.7,1.5)*o,b=seg(t,2.4,3.2)*o,tw=seg(t,3.6,4.2)*o,rm=seg(t,6.6,7.4)*o,el=(cx,cy,rx,ry)=>range(81,i=>P(cx+rx*cos(i/80*TAU),cy+ry*sin(i/80*TAU)));
  K.area(el(3,2.5,2.4,2),'hot',.20*a);K.area(el(5.5,2.5,2.8,2.3),'alt',.20*b);K.line(el(3,2.5,2.4,2),'main','hot',{a});K.line(el(5.5,2.5,2.8,2.3),'main','alt',{a:b});
  for(const d of DOTS){const p=P(d.x,d.y),r=min(7.5,u/k*.18);K.dot(p,r,'line',{a:d.a||d.b?.42:.42,halo:null});if(d.a)K.dot(p,r,'hot',{a,halo:null});if(d.b&&!d.a)K.dot(p,r,'alt',{a:b,halo:null});if(d.a&&d.b&&b>0){const z=max(rm,1-o);K.ring(p,r*k*lerp(1.75,2.9,z),'main','alt',b*(1-z));}}
  // 점의 수를 막대로 이어 본다. 겹친 만큼 뒤로 물린다
  const y=H-(K.small?11:31)*k,m=(W-40*k)/(NA+NB+1),X=W/2-m*(NA+NB-NC*rm)/2,h=K.small?8:15,L=(p,q,c,al)=>K.line([[X+p*m,y],[X+q*m,y]],h,c,{butt:true,a:al});L(0,NA*(a>0?a:0),'hot',a);const s=NA-NC*rm;L(s,s+NB*b,'alt',b);if(rm>0)L(NA-NC,NA,'pale',rm*.95);else if(tw>0){K.box([X+(NA-NC)*m,y-h/2*k],[X+NA*m,y+h/2*k],'aux','line',{a:tw});K.box([X+NA*m,y-h/2*k],[X+(NA+NC)*m,y+h/2*k],'aux','line',{a:tw})}
  const lb=(z,q,al,c='line')=>K.sym(z,X+q*m,y+20*k,{size:17,a:al,c,up:false});lb('A',NA/2,a*(1-rm));lb('B',NA+NB/2,b*(1-rm));if(!K.small){lab(K,'A 또는 B',W/2,y+20*k,{a:rm,size:14});K.sym('A',P(1.05,0)[0]-5*k,P(0,.75)[1]-6*k,{c:'hot',a});K.sym('B',P(7.75,0)[0]+6*k,P(0,.6)[1]-4*k,{c:'alt',a:b})}});

// 48개의 경우. A는 가운데 12개, B는 전체의 3분의 1이지만 A 안에서는 4분의 3이다
const CX=8,CY=6,CD=[];{const r=rng(77),A=(x,y)=>x>=2&&x<6&&y>=1&&y<4,ia=[],ib=[];for(let y=0;y<CY;y++)for(let x=0;x<CX;x++){const d={x,y,a:A(x,y),b:false};CD.push(d);(d.a?ia:ib).push(d)}const pick=(L,n)=>{const z=[...L];for(let i=0;i<n;i++)z.splice(floor(r()*z.length),1)[0].b=true};pick(ia,9);pick(ib,7)}
add('conditional','조건부확률','A만 남기고 다시 센다',12.8,[8.6,8.6],'전체 48개 가운데 B는 16개라 확률이 3분의 1이에요. 그런데 A가 일어났다는 것을 알면 A의 12개만 새 전체가 돼요. 그 안에서 B는 9개이니 확률이 4분의 3으로 달라져요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),z=go(t,D,[[0,0],[4.6,0],[6.6,1]]),gone=go(t,D,[[0,0],[3.4,0],[4.6,1]]),fr=seg(t,1.8,2.6)*o,ft=K.small?0:44*k,u=min((W-36*k)/8,(H-ft-26*k)/6),cx=W/2,cy=(H-ft)/2+3*k+(K.wide?0:5*k),U=min((W-36*k)/4,(H-ft-26*k)/3)*.98,P=d=>[cx+(d.x-3.5)*u,cy+(d.y-2.5)*u],Q=d=>[cx+(d.x-3.5)*U,cy+(d.y-2)*U],q=(p,a)=>lerp(p,a,z);
  // A의 테두리가 새 전체가 된다
  const hw=q(2*u,2*U),hh=q(1.5*u,1.5*U),yc=q(cy-.5*u,cy);K.rect([cx-4*u,cy-3*u],[cx+4*u,cy+3*u],'soft',.65*(1-gone));K.rect([cx-hw,yc-hh],[cx+hw,yc+hh],'soft',.95*max(fr*.0,gone));K.box([cx-hw,yc-hh],[cx+hw,yc+hh],'main','alt',{a:fr});if(!K.small)K.sym('A',cx+hw+(K.wide?14:-8)*k,yc-hh+(K.wide?9:-13)*k,{c:'alt',size:20,a:fr});
  for(const d of CD){if(!d.a&&gone>=1)continue;const p=d.a?mid(P(d),Q(d),z):P(d),r=min(9,u/k*.27)*(d.a?q(1,min(1.7,U/u)):1);K.dot(d.a?p:[p[0],p[1]],r,d.b?'hot':'line',{a:d.a?1:(1-gone)*.95,halo:null})}
  // 전체에서 B가 차지하는 몫
  if(!K.small){const y=H-27*k,L=min(W-40*k,330*k),x=cx-L/2,v=q(1/3,3/4);K.line([[x,y],[x+L,y]],13,'soft',{butt:true});K.line([[x,y],[x+L*v,y]],13,'hot',{butt:true});const a1=(1-seg(t,4.6,5.2))+(1-o),a2=seg(t,6.4,6.9)*o;num(K,'16 / 48',x+L/3+(K.wide?0:4*k),y+18*k,{size:16,a:min(1,a1)});num(K,'9 / 12',x+L*.75,y+18*k,{size:16,a:a2})}});

add('independence','독립과 종속','높이가 맞으면 독립',13,[10.8,2.6],'정사각형의 가로는 A가 일어날 확률, 색칠한 높이는 그때 B가 일어날 확률이에요. 양쪽 높이가 다르면 A가 B에 영향을 줘요. 높이가 같으면 A가 일어나든 말든 B의 확률이 같으니 독립이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),s=min(W-70*k,H-(K.small?20:62)*k),x0=W/2-s/2,y0=(H-s)/2+(K.small?0:6*k),a=go(t,D,[[0,.42],[7,.42],[8.6,.68],[10,.42]]),p=go(t,D,[[0,.78],[2.8,.78],[5.4,.5]]),q=go(t,D,[[0,.25],[2.8,.25],[5.4,.5]]),X=v=>x0+v*s,Y=v=>y0+s-v*s,eq=abs(p-q)<.004,z=clamp((t-5.3)*2)*(t>D-BACK?o:1);
  K.rect([X(0),Y(1)],[X(1),Y(0)],'soft');const g=1.3*k;K.rect([X(0),Y(p)],[X(a)-g,Y(0)],'hot');K.rect([X(a)+g,Y(q)],[X(1),Y(0)],'hot',.66);K.line([[X(a),Y(1)],[X(a),Y(0)]],'aux','line');K.line([[X(0),Y(p)],[X(a),Y(p)]],'hero',eq?'line':'alt',{butt:true});K.line([[X(a),Y(q)],[X(1),Y(q)]],'hero',eq?'line':'alt',{butt:true});if(!eq)K.line([[X(a),Y(p)],[X(a),Y(q)]],'hero','alt');K.box([X(0),Y(1)],[X(1),Y(0)],'main','line');
  K.pulse([X(a),Y(p)],(t-5.4)/.9,'line');K.pulse([X(a),Y(p)],(t-10)/.9,'line');K.dot([X(a),Y(p)],'main',eq?'line':'alt');if(!eq)K.dot([X(a),Y(q)],'main','alt');
  if(!K.small){K.sym('A',X(a/2),Y(0)+16*k);lab(K,'A가 아닐 때',X((a+1)/2),Y(0)+16*k,{size:13});lab(K,eq?'독립':'종속',W/2,y0-16*k,{size:16,c:eq?'line':'alt'});K.sym('B',X(0)-15*k,Y(p/2),{c:'hot'})}});

const ROWS=8,BALLS=180,galton=new Map,CH=n=>range(n+1,i=>{let c=1;for(let j=0;j<i;j++)c=c*(n-j)/(j+1);return c}),EXPC=CH(ROWS).map(c=>c*BALLS/2**ROWS);
export const board=loop=>once(galton,loop,()=>{const r=rng(4242+loop*911),cnt=Array(ROWS+1).fill(0),b=range(BALLS,i=>{const d=range(ROWS,()=>r()<.5?0:1),n=d.reduce((a,b)=>a+b,0);return{d,n,h:cnt[n]++}});return{b,cnt}});
add('binomial','이항분포','반반의 선택이 쌓이면',14.4,[12.2,12.2],'공은 못을 만날 때마다 왼쪽이나 오른쪽으로 반반씩 튀어요. 여덟 번 가운데 오른쪽으로 간 횟수가 떨어지는 자리예요. 공이 쌓일수록 점선으로 그린 이항분포 모양에 가까워져요.',function(K,t,loop=0){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),{b}=board(loop),wide=K.wide,dx=min((W-24*k)/9.4,wide?H*.13:H*.085),top=(K.small?8:16)*k,dy=wide?H*.052:H*.055,yb=H-(K.small?7:27)*k,yp=top+dy*(ROWS+.6),hh=yb-yp-(wide?6:16)*k,u=hh/62,cx=W/2,X=(r,n)=>cx+(n-r/2)*dx,Y=r=>top+dy*(r+.5),r0=min(3.4,dx/k*.11);
  for(let r=0;r<ROWS;r++)for(let n=0;n<=r;n++)K.dot([X(r,n),Y(r)+dy*.35],r0*.62,'line',{a:.6,halo:null});K.line([[X(ROWS,-.6),yb],[X(ROWS,8.6),yb]],'aux','line',{a:.75});for(let n=0;n<=9;n++)K.line([[X(ROWS,n-.5),yb],[X(ROWS,n-.5),yb-5*k]],'hair','line',{a:.5});
  const T=i=>i<4?.4+i*.75:3.3+(i-4)*(6.7/(BALLS-4)),sp=i=>i<4?.17:.11,cnt=Array(9).fill(0);for(let i=0;i<BALLS;i++){const z=(t-T(i))/sp(i);if(z<0)break;const B=b[i];if(z>=ROWS+1){cnt[B.n]++;continue}const r=min(ROWS-1,floor(z)),f=z-floor(z);let n=0;for(let j=0;j<r;j++)n+=B.d[j];if(z<ROWS){const m=n+B.d[r];K.dot([lerp(X(r,n),X(r+1,m),f),Y(r)+dy*(f*f*1.3-f*.3)],i<4?4.6:r0*1.25,'hot',{halo:null,a:o})}else K.dot([X(ROWS,B.n),lerp(Y(ROWS),yb-(cnt[B.n]+.5)*u,f*f)],i<4?4.6:r0*1.25,'hot',{halo:null,a:o})}
  for(let n=0;n<9;n++)if(cnt[n])K.rect([X(ROWS,n-.5)+1.3*k,yb-cnt[n]*u],[X(ROWS,n+.5)-1.3*k,yb],'hot',o);
  const e=seg(t,10.5,11.6)*o;if(e>0){const pts=range(9).flatMap(n=>[[X(ROWS,n-.5),yb-EXPC[n]*u],[X(ROWS,n+.5),yb-EXPC[n]*u]]);K.line(pts.slice(0,max(2,Math.ceil(pts.length*e))),'main','line',{a:o,dash:[4,5]})}
  for(let n=0;n<9;n+=K.wide?1:2)num(K,String(n),X(ROWS,n),yb+15*k,{size:15,a:.9})});

const bell=(m,s)=>x=>exp(-(((x-m)/s)**2)/2)/s;
add('normal','정규분포','퍼져도 가운데 몫은 68%',13,[10.8,10.8],'평균 μ가 바뀌면 종 모양이 옆으로 움직이고, σ가 커지면 낮고 넓어져요. 그래도 μ에서 양쪽으로 σ만큼 안의 넓이는 늘 약 68%예요. 그래서 평균 0, 표준편차 1로 바꾸어도 넓이가 그대로예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),m=go(t,D,[[0,-1.6],[.7,-1.6],[2.4,1.5],[2.9,1.5],[4.8,1.1],[7,-.9],[7.6,-.9],[9.4,0]]),s=go(t,D,[[0,.85],[2.9,.85],[4.8,1.65],[7,.62],[7.6,.62],[9.4,1]]),M=K.fit(-4.4,4.4,-.0,1.72,{pads:[6,14,6,K.small?10:58]}),f=bell(m,s),z=seg(t,9,9.7)*o;
  K.area([M(m-s,0),...plot(f,m-s,m+s,60).map(p=>M(...p)),M(m+s,0)],'hot',.88);for(const q of[-1,1])K.line([M(m+q*s,0),M(m+q*s,f(m+q*s))],'aux','line',{a:.85});K.line([M(m,0),M(m,f(m))],'hair','bg',{dash:[4,5],a:.9});K.line([M(M.left,0),M(M.right,0)],'aux','line',{a:.75});K.fn(M,f,M.left,M.right,'hero','line',{n:200});K.dot(M(m,0),'main','line');for(const q of[-1,1])K.dot(M(m+q*s,0),'aux','line');
  if(!K.small){const y=M(0,0)[1],l=(q,a,b)=>{K.sym(a,M(m+q*s,0)[0],y+17*k,{size:18,a:(1-z)*clamp((s*M.u/k-26)/10+(q?0:1))});num(K,b,M(m+q*s,0)[0],y+17*k,{size:18,a:z})};l(-1,'μ−σ','−1');l(0,'μ','0');l(1,'μ+σ','1');
    // 넓이의 몫은 변하지 않는다
    const Y=H-15*k,L=min(W-50*k,320*k),x=W/2-L/2;K.line([[x,Y],[x+L,Y]],11,'soft',{butt:true});K.line([[x+L*.1587,Y],[x+L*.8413,Y]],11,'hot',{butt:true});num(K,'68%',W/2,Y+k,{size:13,c:'bg'})}});

const DICE={};{let p=[1];const conv=a=>{const r=Array(a.length+5).fill(0);a.forEach((v,i)=>{for(let j=0;j<6;j++)r[i+j]+=v/6});return r};for(let n=1;n<=20;n++){p=conv(p);if([1,2,5,20].includes(n))DICE[n]=p}}
export const dice=DICE;const dens=(n,x)=>{const i=Math.round(x*n-n);return i>=0&&i<=5*n?DICE[n][i]*n:0};
add('sample_mean','표본평균의 분포','많이 뽑을수록 가운데로',13.2,[11,7.4],'주사위를 한 번 던지면 1부터 6까지 고르게 나와요. 여러 번 던져 평균을 내면 가운데 3.5 근처로 모여요. 던지는 횟수 n이 커질수록 폭이 1/√n로 줄어 뾰족해져요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),ns=[1,2,5,20],T=[1.5,4.1,6.7],M=K.fit(.2,6.8,0,1.14,{pads:[12,16,12,K.small?9:34]});let i=0;for(const a of T)if(t>=a)i++;let n=ns[i],pv=ns[max(0,i-1)],s=i?seg(t,T[i-1],T[i-1]+1.5):1;if(t>D-BACK){n=20;pv=1;s=o}
  K.line([M(M.left,0),M(M.right,0)],'aux','line',{a:.75});const g=n>9?.35:1.1;for(let j=0;j<=5*n;j++){const x=(n+j)/n,y=lerp(dens(pv,x+1e-9),DICE[n][j]*n,s);if(y<.0012)continue;const a=M(x-.5/n,0),b=M(x+.5/n,y);K.rect([a[0]+g*k,b[1]],[b[0]-g*k,a[1]],'hot')}
  // 평균은 그대로, 폭만 줄어든다
  const sd=N=>sqrt(35/12/N),w=lerp(sd(pv),sd(n),s),y=M(0,0)[1];K.line([M(3.5,0),M(3.5,1.13)],'main','alt');const yy=M(0,1.06)[1];K.line([[M(3.5-w,0)[0],yy],[M(3.5+w,0)[0],yy]],'main','line');for(const q of[-1,1])K.line([[M(3.5+q*w,0)[0],yy-6*k],[M(3.5+q*w,0)[0],yy+6*k]],'main','line');K.dot([M(3.5,0)[0],yy],'aux','line');
  for(let v=1;v<=6;v++)num(K,String(v),M(v,0)[0],y+16*k,{size:16,a:.9});num(K,'n = '+(s<.5?pv:n),W-16*k,M(0,.86)[1],{al:'right',size:22})});

// 표본마다 구간이 달라지고, 그 가운데 95%쯤이 μ를 담는다. 뽑기는 판마다 새로 한다
const SIZE=16,memo=new Map;
export function samples(loop){if(!memo.has(loop)){const r=rng(20261230+loop*7919),all=range(100,()=>{const s=range(SIZE,()=>sqrt(-2*log(1-r()))*cos(TAU*r())),m=s.reduce((a,b)=>a+b)/SIZE;return{s,m,j:range(SIZE,()=>r()*2-1),hit:abs(m)<=1.96/sqrt(SIZE)}});memo.set(loop,all);if(memo.size>6)memo.delete(memo.keys().next().value)}return memo.get(loop)}
add('confidence','모평균의 추정','95%라는 말의 뜻',15,12,'같은 모집단에서 16개씩 새로 뽑아 95% 신뢰구간을 만들어요. 구간은 뽑을 때마다 달라지지만, 100개쯤 만들면 95개 안팎이 진짜 평균 μ를 담아요. 색이 다른 구간은 놓친 것이고, 몇 개인지는 판마다 달라요.',function(K,t,loop=0){const D=this.dur,{W,H,k,g}=K,o=fade(t,D),wide=K.wide,N=K.small?40:wide?100:50,S=samples(loop),E=1.96/sqrt(SIZE),foot=K.small?0:34*k,lead=K.small?10*k:wide?44*k:36*k,len=wide?W-lead-16*k:H-foot-lead-6*k,across=wide?H-foot:W;
    const zoom=key([[0,2.55],[5.2,2.55],[6.2,1.22],[D-BACK,1.22],[D,2.55]],t),v=across/2/zoom,mid=across/2+(wide?4*k:0),step=len/N,pt=(i,y)=>wide?[lead+(i+.5)*step,mid-y*v]:[mid+y*v,lead+(i+.5)*step],ctr=(N-1)/2;
    K.line([pt(-.4,0),pt(N-.6+.5,0)],'main','alt');
    const thin=min(1.7*k,step*.5),fin=seg(t,11.1,11.8),SLOW=3,slot=1.5,T=i=>i<SLOW?.4+i*slot:5.4+(11-5.4-.4)*(1-(1-(i-SLOW)/(N-1-SLOW||1))**1)*.98;
    let hit=0,count=0;for(let i=0;i<N;i++){const s=S[i],a=t-T(i);if(a<0)break;let pos=i,arm,wd,dt,al=o;
      if(i<SLOW){const fall=q=>out((a-q*.018)/.42),gather=seg(a,.55,.85),go=seg(a,1.2,1.55);arm=seg(a,.85,1.15);pos=lerp(ctr,i,go);wd=lerp(LINE.main*k,thin,go);dt=lerp(5.6,2.4,go);
        if(gather<1)s.s.forEach((y,q)=>{const z=fall(q);if(z<=0)return;const p0=pt(ctr,lerp(y,s.m,gather)),jj=s.j[q]*30*k*(1-gather);p0[wide?0:1]+=jj;p0[wide?1:0]+=(1-z)*-26*k;K.dot(p0,'aux','line',{a:min(1,z)*o,halo:null})});if(gather<1)continue}
      else{arm=out(a/.32);wd=thin;dt=2.4}
      if(arm>=.99){count++;hit+=s.hit}const c=s.hit?'line':'hot',miss=!s.hit&&arm>=.99,ww=miss?max(wd,min(LINE.main*k,step*.8)):wd;if(s.hit)al*=1-.55*fin;else if(fin>0&&fin<1)K.pulse(pt(pos,s.m),fin,'hot');
      K.line([pt(pos,s.m-E*arm),pt(pos,s.m+E*arm)],ww/k,miss?'hot':'line',{a:al,butt:true});K.dot(pt(pos,s.m),min(dt,max(step*.42/k,1.5)+(miss?1:0)+(i<SLOW&&dt>2.5?dt:0)),miss?'hot':'line',{a:al,halo:null})}
    if(!K.small){K.sym('μ',wide?lead-20*k:mid,wide?mid:lead-19*k,{c:'alt',size:24});
      const y=H-19*k,x=W/2;if(count)K.sym('μ를 담은 구간',x-6*k,y,{word:true,size:14,al:'right',a:.92*o});if(count)K.sym(`${hit} / ${count}`,x+6*k,y,{up:true,size:21,al:'left',a:o})}});

export default S;
