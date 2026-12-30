// 1전시실 연속과 극한 · 2전시실 접선과 평균값 · 3전시실 도함수와 그래프
import {clamp,ease,out,lerp,key,swing,range,plot,mix,sin,cos,abs,min,max,sqrt,PI,TAU,floor,exp,log,hypot,atan2,bisect} from './kit.js';
import {count,newton,stride} from './m-first.js';
const A={};
// 위아래 두 칸으로 나눈 화면의 상자
const halves=(K,r=.5)=>[[0,0,K.W,K.H*r],[0,K.H*r,K.W,K.H]];

// 이어져 보이면, 연속일까? : f(x)=x+1 (x≠1), f(1)만 5까지 올라갔다 돌아온다
A['e-13-c']={pal:'rose',T:12,at:3.4,draw(K,t){const M=K.fit(-1.3,3.3,-.6,5.9,{pad:30}),y=key([[1,2],[2.4,5],[6.2,5],[7.6,2]],t),f=x=>x+1;K.bg();K.axis(M);
  K.fn(M,f);const h=M(1,2),v=M(1,y),up=abs(y-2)>.02;if(up){K.line([h,v],'aux','hot',{dash:[2,8],a:.9});K.hole(h,'hero','line','main')}
  // 양쪽에서 다가오는 두 점은 언제나 같은 높이 2로 모인다
  const q=((t+1.2)%3)/3,d=1.9*(1-ease(q/.72)),a=1-ease((q-.8)/.2);for(const s of[-1,1])if(d>.13)K.dot(M(1+s*d,f(1+s*d)),'main','alt',{a:a*clamp(q/.08)});
  K.dot(v,'hero','hot',{halo:up?'bg':false});if(!up&&t>7)K.pulse(h,(t-7.6)/1,'hot')}};

// 불연속이어도, 극한은 남을까? : 안쪽 g(x)=x²은 0의 오른쪽에서만 다가간다. 바깥 f의 우극한 2, f(0)=−1
A['e-12-c']={pal:'plum',T:9,at:1,draw(K,t){const r=.54,B=halves(K,r),x=cos(t/9*TAU)*1.12,u=x*x,k=K.k,T0=-.75,T1=1.42;K.bg();
  const F=K.fit(T0,T1,-1.9,3.3,{box:B[0],pads:[24,24,24,16]}),G=K.fit(T0,T1,-1.25,1.25,{box:B[1],pads:[24,10,24,28]}),f=v=>2+.55*v;
  K.area([[0,K.H*r],[K.W,K.H*r],[K.W,K.H],[0,K.H]],'deep');K.area([F(F.left,F.top),F(0,F.top),F(0,F.bottom),F(F.left,F.bottom)],'soft',.55);K.axis(F);K.axis(G);
  K.line(plot(v=>v*v,-1.35,1.35,90).map(([s,v])=>G(v,s)),'hero');                       // 아래: 가로로 누운 t=x²
  K.line([F(0,2),F(F.right,f(F.right))],'hero');K.line([F(F.left,-1.2),F(0,-1)],'hero','line',{a:.45}); // 위: 끊어진 f
  const p=G(u,x),q=F(u,f(u));K.line([p,q],'aux','hot',{dash:[3,7],a:.85});K.hole(F(0,2),'main','line','main');K.dot(F(0,-1),'main','line');
  K.dot(p,'hero','hot',{halo:'deep'});const near=u<.004;if(!near)K.dot(q,'hero','hot');else K.dot(F(0,-1),'hero','hot')}};

// 미분해도 되는 순간은, 언제일까? : f=x²−1, g=x−1. 둘 다 0으로 가지만 비는 2로 간다
A['a-09-c']={pal:'night',T:10,at:.6,draw(K,t){const B=halves(K,K.wide?.62:.64),d=key([[.8,1.15],[5.2,.012],[7.4,.012],[9.4,1.15]],t),x=1+d,f=x*x-1,g=x-1,M=K.fit(.35,2.35,-1.15,4.1,{box:B[0],pads:[20,24,20,6]});K.bg();
  K.axis(M);K.fn(M,v=>v*v-1);K.fn(M,v=>v-1,M.left,M.right,'hero','alt');K.line([M(x,0),M(x,f)],'hero','hot',{butt:true});K.line([M(x,0),M(x,g)],'hero','alt',{butt:true});
  if(d>.06){K.dot(M(x,f),'main','line');K.dot(M(x,g),'main','alt')}K.dot(M(1,0),'main','hot',{scale:.7+.3*(1-d/1.15)});
  // 아래: g를 1로 놓고 잰 f의 길이. x+1이 2로 내려앉는다
  const y0=B[1][1],h=B[1][3]-y0,L=34*K.k,w=(K.W-2*L)/3.2,bh=min(h*.24,34*K.k);K.area([[0,y0],[K.W,y0],[K.W,K.H],[0,K.H]],'deep');const bar=(y,n,c)=>K.area([[L,y],[L+w*n,y],[L+w*n,y+bh],[L,y+bh]],c);
  bar(y0+h*.2,1,'alt');bar(y0+h*.2+bh*1.45,f/g,'hot');K.line([[L+w*2,y0+h*.2-bh*.45],[L+w*2,y0+h*.2+bh*2.9]],'main','line',{dash:[1,7]})}};

// 이어 붙인 함수는, 얼마나 매끄러울까? : 왼쪽 P, 오른쪽 Q. 값과 기울기가 모두 맞아야 매끄럽다
export const patch=t=>({h:key([[1,1.15],[2.6,0],[10.6,0],[11.8,1.15]],t),m:key([[3.4,-1.1],[5.2,1],[10.4,1],[11.8,-1.1]],t)});
A['a-02-c']={pal:'haze',T:12.4,at:2.8,draw(K,t){const M=K.fit(-1.7,2.5,-1.3,2.9,{pad:16}),s=.5,{h,m}=patch(t),P=x=>x*x,Q=x=>.25+h+m*(x-s)-.38*(x-s)**2;K.bg();K.axis(M,-.55,.35);
  const roll=clamp((t-5.6)/4),x=lerp(-1.35,2.2,ease(roll)),on=clamp((t-5.6)/.3)*(1-clamp((t-9.7)/.3));K.line([M(s,M.bottom),M(s,M.top)],'hair','line',{dash:[2,7],a:.8});
  if(on>0){const y=x<s?P(x):Q(x),k=x<s?2*x:1-.76*(x-s),l=.95/sqrt(1+k*k);K.line([M(x-l,y-k*l),M(x+l,y+k*l)],'main','alt',{a:on})}
  K.fn(M,P,M.left,s);K.fn(M,Q,s,M.right,'hero','pale');const a=M(s,.25),b=M(s,Q(s));K.dot(a,'main','line');if(h>.01)K.dot(b,'main','pale');if(on>0)K.dot(M(x,x<s?P(x):Q(x)),'hero','alt',{a:on});K.pulse(a,(t-2.6)/.9,'line');K.pulse(a,(t-5.2)/.9,'alt')}};

// 곡선을 확대하면, 직선이 보이는 이유 : 배율이 커질수록 y=x+x²/2와 접선 y=x의 틈이 배율만큼 줄어든다
A['a-07-c']={pal:'bone',T:13,at:1.5,draw(K,t){const z=2**key([[.8,0],[8.2,6.4],[10,6.4],[12.4,0]],t),{W,H,k}=K,u=min(W,H)*.33,cx=W*.5,cy=H*.54,M=(x,y)=>[cx+x*u,cy-y*u],X=W/2/u+.2,Y=H/2/u+.4;K.bg();
  // 확대하면 모눈도 함께 커지고, 그 사이에서 더 작은 모눈이 나온다
  const l=log(z)/log(2),b=floor(l/2)*2;for(const j of[0,2]){const s=z/2**(b+j)/ (1),a=j?clamp(l/2-floor(l/2))*.5:.5;for(let i=-Math.ceil(X/s);i<=X/s;i++)K.line([M(i*s,-Y),M(i*s,Y)],'hair','deep',{a:a*2});for(let i=-Math.ceil(Y/s);i<=Y/s;i++)K.line([M(-X,i*s),M(X,i*s)],'hair','deep',{a:a*2})}
  const R=max(X,Y)+.2;K.line(plot(x=>x+x*x/2/z*1.6,-R*1.6,R,220).map(p=>M(...p)),'hero');K.line([M(-R,-R),M(R,R)],'aux','hot');K.dot(M(0,0),'hero','hot')}};

// 가까워진다는 건, 얼마나 가까운 걸까? : y=x²에서 h를 절반씩 줄이면 기울기의 오차도 절반씩 줄어든다
A['a-03-c']={pal:'ochre',T:12,at:.4,draw(K,t){const M=K.fit(-.55,2.05,-.7,4,{pad:14}),a=.55,H0=1.35,n=6,s=clamp((t-.8)/1.35,0,n),i=floor(s),e=t>9.6?ease((t-9.6)/1.6):0,L=i+ease((s-i)/.62),h=H0*2**-(L*(1-e)),f=x=>x*x;K.bg();K.axis(M,0,.5);
  const ray=(m,w,c,o)=>K.line([M(-3,f(a)+m*(-3-a)),M(5,f(a)+m*(5-a))],w,c,o);for(let j=0;j<=min(i,4);j++){const m=2*a+H0*2**-j;if(H0*2**-j>h+1e-3)ray(m,'aux','hot',{a:.42*(1-e)})}
  K.area([M(a,f(a)),M(4,f(a)+2*a*(4-a)),M(4,f(a)+(2*a+h)*(4-a))],'hot',.16);ray(2*a,'main','alt');K.fn(M,f);ray(2*a+h,'main','hot');K.dot(M(a,f(a)),'hero','line');if(h>.03)K.dot(M(a+h,f(a+h)),'hero','hot')}};

// 평균과 순간이, 같아지는 한 지점 : 할선과 나란한 직선을 옮기면 곡선에 닿는 곳이 있다
export const MV=(()=>{const f=x=>.42*x**3-1.15*x+.3*x*x,d=x=>1.26*x*x-1.15+.6*x,a=-1.75,b=1.95,m=(f(b)-f(a))/(b-a);return{f,d,a,b,m,c:[bisect(x=>d(x)-m,-1.7,-.3),bisect(x=>d(x)-m,-.2,1.9)]}})();
A['e-06-c']={pal:'pine',T:12,at:2,draw(K,t){const{f,a,b,m,c}=MV,M=K.fit(-2.25,2.45,-1.9,2.6,{pad:18}),off=x=>f(x)-(f(a)+m*(x-a)),g=key([[1,0],[3,off(c[0])],[5,off(c[0])],[8,off(c[1])],[10,off(c[1])],[11.6,0]],t);K.bg();
  const L=(o,w,col,op)=>K.line([M(-6,f(a)+m*(-6-a)+o),M(6,f(a)+m*(6-a)+o)],w,col,op);L(0,'main','alt');if(abs(g)>.01)L(g,'main','hot');K.fn(M,f);
  for(const x of[a,b])K.dot(M(x,f(x)),'main','alt');if(t>2.8&&t<5.4){K.dot(M(c[0],f(c[0])),'hero','hot',{a:min(1,(t-2.8)/.2,(5.4-t)/.3)});K.pulse(M(c[0],f(c[0])),(t-3)/1)}if(t>7.8&&t<10.4){K.dot(M(c[1],f(c[1])),'hero','hot',{a:min(1,(t-7.8)/.2,(10.4-t)/.3)});K.pulse(M(c[1],f(c[1])),(t-8)/1)}}};

// 다음 근은, 왜 그 사이에 있을까? : 실근 다섯 개인 5차식을 거듭 미분한 근의 자리
const polyOf=r=>r.reduce((p,q)=>[...p,0].map((v,i)=>v-(i?p[i-1]*q:0)),[1]),ev=(p,x)=>p.reduce((s,c)=>s*x+c,0),der=p=>p.slice(0,-1).map((c,i)=>c*(p.length-1-i));
export const ladder=r=>{const rows=[r];let p=polyOf(r);while(rows.at(-1).length>1){p=der(p);const u=rows.at(-1);rows.push(u.slice(1).map((b,i)=>bisect(x=>ev(p,x),u[i],b)))}return rows};
A['e-03-c']={pal:'night',T:14,at:1,draw(K,t){const w=TAU/14,r=[-2.1+.22*sin(w*t),-1.25+.5*sin(w*t*2+1),.05+.62*sin(w*t+2),1.15+.42*sin(w*t*2+3),2.1+.2*sin(w*t+4)],R=ladder(r),p=polyOf(r);K.bg();
  const sp=K.wide?.42:.4,B=halves(K,sp),M=K.fit(-2.55,2.55,-8.6,7.4,{box:B[0],pads:[10,14,0,14]}),cv=x=>2.3*Math.asinh(ev(p,x)*1.1),xl=bisect(x=>cv(x)+6.2,-4,r[0]),y0=K.H*sp,dy=(K.H*(1-sp)-54*K.k)/4,X=x=>M(x,0)[0],Y=i=>i?y0+10*K.k+i*dy:M(0,0)[1];K.clip(0,0,K.W,y0,()=>{K.axis(M);K.fn(M,cv,xl,M.right,'hero','line',{n:240})});
  // 아래 근은 언제나 이웃한 두 근 사이에 매달린다
  R.forEach((u,i)=>{if(!i)return;u.forEach((x,j)=>{for(const q of[R[i-1][j],R[i-1][j+1]])K.line([[X(q),Y(i-1)],[X(x),Y(i)]],'aux','hot',{a:.42})})});R.forEach((u,i)=>u.forEach(x=>K.dot([X(x),Y(i)],i?'main':'hero',i?mix('#ffd062','#ff8f70',(i-1)/3):'line')))}};

// 근이 겹쳐도, 접선 수는 같을까? : P(1,b). x³은 1→2→3, x⁴은 2→2→2
export const quart=b=>{const G=t=>3*t**4-4*t**3+b,r=[];const s=b<-1e-9?[[-3,0],[1,3]]:b>1e-9?(b<1?[[0,1],[1,3]]:[]):null;if(!s)return[0,4/3];return s.map(([l,h])=>bisect(G,l,h))};
export const cubicRoots=b=>{const G=t=>2*t**3-3*t*t+b;return abs(b)<1e-9?[0,1.5]:b<0?[bisect(G,1,3)]:[bisect(G,-2,0),bisect(G,0,1),bisect(G,1,3)]};
A['e-10-c']={pal:'rose',T:15,at:.3,draw(K,time){const t=swing(time,.4,7.9),b=key([[1.2,-.62],[2.8,0],[4.6,0],[6.4,.45]],t),W3=[[-1,1],[2.75,2],[4.65,3]],k=K.k;K.bg();const side=K.wide,B=side?[[0,0,K.W/2,K.H],[K.W/2,0,K.W,K.H]]:halves(K);
  B.forEach((x,i)=>K.clip(x[0],x[1],x[2]-x[0],x[3]-x[1],()=>{if(i)K.area([[x[0],x[1]],[x[2],x[1]],[x[2],x[3]],[x[0],x[3]]],'pale',.42);const f=i?v=>v**4:v=>v**3,d=i?v=>4*v**3:v=>3*v*v,M=K.fit(-1.55,1.95,-1.35,1.85,{box:x,pad:0}),R=(i?quart:cubicRoots)(b);
    const at=[x[0]+58*k,x[1]+(i&&!side?62:62)*k];if(i){const q=M(0,.98);K.word(2,q[0],q[1]+16*k,{size:92,c:'deep',a:.42})}else W3.forEach(([s,n],j)=>{const e=W3[j+1]?.[0]??99;if(t>=s)K.word(n,at[0],at[1]+22*k,{size:92,c:'deep',a:.42*min(j?out((t-s)/.35):1,1-out((t-e)/.3))})});
    for(const q of R){const m=d(q),y=f(q),l=(!i&&abs(q)<1e-6?ease((t-2.75)/.6):1)*6;K.line([M(q-l,y-m*l),M(q+l,y+m*l)],'main','hot')}K.fn(M,f);for(const q of R)K.dot(M(q,f(q)),'main','hot');K.dot(M(1,b),'hero','line',{halo:i?'pale':'bg'})}));}};

// 접선을 따라가면, 근에 도착할 수 있을까? : f(x)=x²−2, 오른쪽에서 출발하면 √2, 왼쪽에서 출발하면 −√2
const sq=x=>x*x-2,sd=x=>2*x;
A['a-08-c']={pal:'bone',T:14,at:1,draw(K,time){const half=7,t=time%half,s0=time<half?1:-1,X=newton(3.15*s0,5,sq,sd),n=4,st=1.35,i=min(n-1,floor(t/st)),s=t>=n*st?1:t/st-i,gone=1-ease((t-6.2)/.6),M=K.fit(-3.35,3.35,-2.9,9.6,{pad:14});K.bg();K.axis(M);
  for(let j=0;j<i;j++)K.line(stride(X,sq,j,1).map(p=>M(...p)),'aux','hot',{a:.6*gone});const e=stride(X,sq,i,s).map(p=>M(...p));K.line(e,'main','hot',{a:gone});K.fn(M,sq);for(const r of[-1,1])K.dot(M(r*sqrt(2),0),'main','line');if(t>n*st-.05)K.pulse(M(s0*sqrt(2),0),(t-n*st)/1);K.dot(e.at(-1),'hero','hot',{a:gone});if(gone<1)K.dot(M(-3.15*s0,0),'hero','hot',{scale:1-gone})}};

// 복잡한 곡선에도, 모양의 규칙이 있을까? : f=x³−3cx, 도함수의 근이 둘·하나·없음
A['a-04-c']={pal:'brick',T:13,at:0,draw(K,time){const t=swing(time,.3,6.8),c=key([[1,1],[2.6,0],[3.8,0],[5.4,-.75]],t),r=.58,B=halves(K,r),M=K.fit(-2.15,2.15,-3.6,3.6,{box:B[0],pad:0}),D=K.fit(-2.15,2.15,-3.6,7.2,{box:B[1],pad:0}),f=x=>x**3-3*c*x,d=x=>3*x*x-3*c,q=c>1e-6?[-sqrt(c),sqrt(c)]:abs(c)<1e-6?[0]:[];K.bg();
  K.clip(B[1][0],B[1][1],K.W,K.H-B[1][1],()=>{K.area([[0,B[1][1]],[K.W,B[1][1]],[K.W,K.H],[0,K.H]],'deep');if(c>0){const s=sqrt(c);K.area(plot(d,-s,s,40).map(p=>D(...p)),'hot',.9)}K.axis(D);K.fn(D,d,D.left,D.right,'hero','alt')});
  K.clip(0,0,K.W,B[0][3],()=>K.fn(M,f,M.left,M.right,'hero','alt'));for(const x of q){const m=.62;K.line([M(x-m,f(x)),M(x+m,f(x))],'main','hot');K.line([M(x,f(x)),D(x,0)],'aux','hot',{dash:[2,7]});K.dot(M(x,f(x)),'hero','hot');K.dot(D(x,0),'main','hot',{halo:'deep'})}}};

// 0을 찾은 다음, 무엇을 더 봐야 할까? : 둘 다 도함수가 0이지만 x⁴에서만 방향이 바뀐다
A['e-07-c']={pal:'haze',T:9,at:.8,draw(K,time){const t=swing(time,0,4.5),x=lerp(-1.12,1.12,ease(t/4.5)),side=K.wide,B=side?[[0,0,K.W/2,K.H],[K.W/2,0,K.W,K.H]]:halves(K);K.bg();
  B.forEach((b,i)=>K.clip(b[0],b[1],b[2]-b[0],b[3]-b[1],()=>{if(i)K.area([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],'pale',.3);const f=i?v=>v**9:v=>v**4,d=i?v=>9*v**8:v=>4*v**3,M=i?K.fit(-1.3,1.3,-1.55,1.55,{box:b,pad:0}):K.fit(-1.3,1.3,-.55,1.85,{box:b,pad:0}),m=d(x),Y=f(x),l=.42/sqrt(1+(m*M.v/M.u)**2);K.axis(M,0,.35);
    const c=m<-1e-3?'alt':'hot';for(const[a,e,col]of i?[[-1.4,1.4,'hot']]:[[-1.4,0,'alt'],[0,1.4,'hot']])K.fn(M,f,a,e,'hero',col,{butt:true});K.line([M(x-l,Y-m*l),M(x+l,Y+m*l)],'main','line');K.dot(M(0,0),'main','line');K.dot(M(x,Y),'hero',c,{halo:i?'pale':'bg'})}))}};

// 기울기가 변하는, 그 방향을 읽다 : y=x³의 접선을 모으면 변곡점에서 접선이 놓이는 쪽이 바뀐다
A['e-11-c']={pal:'plum',T:12,at:3.4,draw(K,time){const t=swing(time,0,6),x=lerp(-1.42,1.42,ease(t/6)),M=K.fit(-1.6,1.6,-2.6,2.6,{pad:0}),f=v=>v**3;K.bg();
  for(const q of range(27,i=>-1.42+i*.1092)){if(q>x)break;K.line([M(-4,f(q)+3*q*q*(-4-q)),M(4,f(q)+3*q*q*(4-q))],'hair',q<0?'alt':'hot',{a:.55})}const m=3*x*x;K.line([M(-4,f(x)+m*(-4-x)),M(4,f(x)+m*(4-x))],'main',x<0?'alt':'hot');K.fn(M,f);K.dot(M(0,0),'main','line');K.dot(M(x,f(x)),'hero',x<0?'alt':'hot')}};

// 모양이 달라도, 비율은 남을까? : 극점·변곡점을 지나는 세로줄은 늘 같은 간격이다
A['e-05-c']={pal:'ochre',T:13,at:.5,draw(K,t){const n=key([[1.2,1],[3,.68],[4.2,.68],[6.4,1.12],[10.8,1.12],[12.4,1]],t),a=key([[1.2,1],[3,1.25],[4.2,1.25],[6.4,.55],[7.6,.55],[9.4,-1],[10.8,-1],[12.4,1]],t),{W,H,k}=K,u=W/4.9,v=min(H/6.2,W*.2),M=(x,y)=>[W/2+x*n*u,H*.5-y*a*v];K.bg();
  for(let i=-2;i<2;i++)K.area([[M(i,0)[0],0],[M(i+1,0)[0],0],[M(i+1,0)[0],H],[M(i,0)[0],H]],i%2?'soft':'pale',i%2?.55:.3);for(let i=-2;i<=2;i++)K.line([[M(i,0)[0],0],[M(i,0)[0],H]],'hair','line',{a:.55});
  for(const y of[2,-2])K.line([M(-2.6,y),M(2.6,y)],'aux','line',{dash:[3,7],a:.7});K.line(plot(x=>x**3-3*x,-3.4,3.4,220).map(p=>M(...p)),'hero');K.dot(M(0,0),'hero','line');for(const[x,y]of[[-1,2],[1,-2]])K.dot(M(x,y),'hero','hot');for(const[x,y]of[[2,2],[-2,-2]])K.dot(M(x,y),'main','alt')}};

// 하나를 고정하면, 무엇이 보일까? : z=x²+2y²을 y=일정, x=일정인 평면으로 자른 곡선
A['a-11-c']={pal:'pine',T:14,at:1.2,draw(K,t){const ph=t<7,s=(t%7)/7,al=clamp(min(s,1-s)/.07),q=.9*sin(s*TAU),R=1.15,u=min(K.W/3.15,K.H/4),V0=K.cam(.62+.12*sin(t/14*TAU),.5,u,K.W/2,K.H*.72),V=(x,y,z)=>V0([x,y,z*.62]),z=(x,y)=>x*x+2*y*y,Z=z(R,R);K.bg();
  const seg=(f,w,c,o)=>K.line(range(41,i=>f(-R+2*R*i/40)).map(p=>V(...p)),w,c,o),slice=ph?(a=>[a,q,z(a,q)]):(a=>[q,a,z(q,a)]);
  const pl=ph?[[-R,q,0],[R,q,0],[R,q,Z],[-R,q,Z]]:[[q,-R,0],[q,R,0],[q,R,Z],[q,-R,Z]];const lines=range(9,i=>-R+2*R*i/8),front=ph?(v=>v<q):(v=>v<q);
  for(const v of lines)if(!ph||!front(v))seg(a=>[a,v,z(a,v)],'aux','line',{a:.42});for(const v of lines)if(ph||!front(v))seg(a=>[v,a,z(v,a)],'aux','line',{a:.42});K.area(pl.map(p=>V(...p)),'soft',.8*al);K.line(pl.map(p=>V(...p)),'aux','line',{close:true,a:.55*al});
  if(ph)for(const v of lines)if(front(v))seg(a=>[a,v,z(a,v)],'aux','line',{a:.42});if(!ph)for(const v of lines)if(front(v))seg(a=>[v,a,z(v,a)],'aux','line',{a:.42});seg(slice,'hero','hot',{a:al});
  const a=.95*sin(s*TAU*2+.6),p=slice(a),m=ph?2*a:4*a,l=.5/sqrt(1+(m*.62)**2);K.line([V(...(ph?[a-l,q,p[2]-m*l]:[q,a-l,p[2]-m*l])),V(...(ph?[a+l,q,p[2]+m*l]:[q,a+l,p[2]+m*l]))],'main','alt',{a:al});K.dot(V(...p),'hero','alt',{a:al})}};
export default A;
