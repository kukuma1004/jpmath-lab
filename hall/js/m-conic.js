// 5전시실 이차곡선 · 6전시실 단면과 회전
import {clamp,ease,out,lerp,key,swing,range,plot,mix,sin,cos,abs,min,max,sqrt,PI,TAU,floor,hypot,atan2} from './kit.js';
const A={},rot=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a)];
// 직각 표시: 꼭짓점 o에서 두 방향(화면 좌표)으로
const square=(K,o,a,b,c='line',s=11)=>{const n=v=>{const l=hypot(v[0]-o[0],v[1]-o[1])||1;return[(v[0]-o[0])/l*s*K.k,(v[1]-o[1])/l*s*K.k]},u=n(a),v=n(b);K.line([[o[0]+u[0],o[1]+u[1]],[o[0]+u[0]+v[0],o[1]+u[1]+v[1]],[o[0]+v[0],o[1]+v[1]]],'aux',c)};

// 같은 거리에서, 곡선 하나가 태어나다. : 초점과 준선까지의 거리가 같은 점
A['e-02-g']={pal:'bone',T:12,at:2.4,draw(K,time){const t=swing(time,0,6),p=1,X=2.75,x=lerp(-X,X,ease(t/6)),y=x*x/4,M=K.fit(-3,3,-1.75,3.2,{eq:true,pad:14}),P=M(x,y),F=M(0,p),D=M(x,-p),f=v=>v*v/4;K.bg();
  K.area([M(M.left,-p),M(M.right,-p),M(M.right,M.bottom),M(M.left,M.bottom)],'soft',.5);K.line([M(M.left,-p),M(M.right,-p)],'main','line');const r=(y+p)*M.u;K.ring(P,r,'hair','line',.5);K.fn(M,f,M.left,M.right,'aux','line',{a:.3});K.fn(M,f,-X,x,'hero');K.line([P,F],'main','hot');K.line([P,D],'main','alt');square(K,D,P,M(x+(x>2?-1:1),-p),'alt');K.dot(D,'main','alt');K.dot(F,'hero','hot');K.dot(P,'hero','line')}};

// 빛은 어떻게, 초점으로 돌아올까? : y²=4px. 접선과 이루는 두 각이 언제나 같다
export const bounce=(y,p)=>{const n0=[-2*p,y],l=hypot(...n0),n=[-n0[0]/l,-n0[1]/l],i=[-1,0],d=2*(i[0]*n[0]+i[1]*n[1]);return{x:y*y/(4*p),n,r:[i[0]-d*n[0],i[1]-d*n[1]]}};
A['e-08-g']={pal:'plum',T:12,at:1.2,draw(K,time){const y=1.75*cos(time/12*TAU),p=.62,M=K.fit(-.55,2.6,-2.35,2.35,{eq:true,pad:8}),{x,n,r}=bounce(y,p),Q=M(x,y),F=M(p,0),k=K.k;K.bg();const g=range(121,i=>{const v=-4+i/15;return M(v*v/4/p,v)});K.area([...g,[-9,g.at(-1)[1]],[-9,g[0][1]]],'deep');K.axis(M,0,.35);
  const tv=[-n[1],n[0]],L=1.15,a0=atan2(-0,1),a1=atan2(-r[1],r[0]),ta=atan2(-tv[1],tv[0]),wedge=(a,b,c)=>{let d=b-a;while(d>PI)d-=TAU;while(d<-PI)d+=TAU;K.area([Q,...range(17,i=>[Q[0]+46*k*cos(a+d*i/16),Q[1]+46*k*sin(a+d*i/16)])],c,.5)};
  const side=(a)=>{let b=ta;const w=v=>{while(v>PI)v-=TAU;while(v<-PI)v+=TAU;return abs(v)};return w(a-b)<w(a-b-PI)?b:b+PI};wedge(a0,side(a0),'alt');wedge(a1,side(a1),'alt');K.line([M(x-tv[0]*L,y-tv[1]*L),M(x+tv[0]*L,y+tv[1]*L)],'aux','line');K.line(g,'hero');
  const e=hypot(p-x,y),far=[x+r[0]*(e+4),y+r[1]*(e+4)];K.line([M(9,y),Q,M(...far)],'main','hot');K.arrow(M(x+1.45,y),M(x+1.15,y),'main','hot');K.dot(Q,'main','line');K.dot(F,'hero','alt')}};

// 거리의 합과 차가, 곡선을 바꾼다. : 합이 10이면 타원, 차가 4이면 쌍곡선 (초점 사이 6)
A['a-03-g']={pal:'ochre',T:16,at:1.4,draw(K,t){const{W,H,k}=K,el=t<8,s=(t%8)/8,M=K.fit(-5.9,5.9,-6.2,6.2,{eq:true,box:[0,0,W,H*(K.wide?.82:.8)],pad:8}),al=min(1,s/.05,(1-s)/.05),F=[[-3,0],[3,0]];K.bg();let P,pa=1;
  if(el){const a=t/8*TAU-.6,q=range(121,i=>M(5*cos(i/120*TAU),4*sin(i/120*TAU)));P=[5*cos(a),4*sin(a)];K.line(q,'aux','line',{a:.3*al});K.line(range(121,i=>M(5*cos(-.6+(a+.6)*i/120),4*sin(-.6+(a+.6)*i/120))),'hero','line',{a:al})}
  else{const vm=K.wide?1.72:1.9,right=s<.5,q=(s*2)%1,u=lerp(-1.6,1.6,ease(q)),sg=right?1:-1,h=v=>[sg*2*Math.cosh(v),sqrt(5)*Math.sinh(v)];P=h(u);if(s>.4&&s<.6)pa=min(1,abs(s-.5)/.035);for(const z of[1,-1])K.line(range(81,i=>{const v=vm*(i/40-1);return M(z*2*Math.cosh(v),sqrt(5)*Math.sinh(v))}),'aux','line',{a:.3*al});if(!right)K.line(range(81,i=>{const v=vm*(i/40-1);return M(2*Math.cosh(v),sqrt(5)*Math.sinh(v))}),'hero','line',{a:al});K.line(range(81,i=>M(...h(lerp(-vm,u,i/80)))),'hero','line',{a:al})}
  const d=F.map(f=>hypot(P[0]-f[0],P[1]-f[1]));K.line([M(...P),M(...F[0])],'main','hot',{a:al*pa});K.line([M(...P),M(...F[1])],'main','alt',{a:al*pa});for(const[i,f]of F.entries())K.dot(M(...f),'hero',i?'alt':'hot');K.dot(M(...P),'hero','line',{a:al*pa});
  // 아래: 두 거리를 이어 붙인 합, 또는 나란히 놓은 차
  const y=H*(K.wide?.88:.87),b=13*k,uL=(W-60*k)/10.6,x0=30*k,bar=(x,yy,l,c)=>K.area([[x,yy],[x+l,yy],[x+l,yy+b],[x,yy+b]],c,al*pa);if(el){bar(x0,y,d[0]*uL,'hot');bar(x0+d[0]*uL,y,d[1]*uL,'alt');K.line([[x0+10*uL,y-9*k],[x0+10*uL,y+b+9*k]],'main','line',{a:al})}else{const sm=min(...d);bar(x0,y-b*.7,d[0]*uL*.86,'hot');bar(x0,y+b*.7,d[1]*uL*.86,'alt');for(const v of[sm,sm+4])K.line([[x0+v*uL*.86,y-b*.7-7*k],[x0+v*uL*.86,y+b*1.7+7*k]],'aux','line',{a:al})}}};

// 곡선이 사라지는, 경계의 조건. : 초점은 그대로 두고 상수 a만 줄인다. a=c에서 타원이 납작해지고 쌍곡선이 열린다
A['e-04-g']={pal:'night',T:15,at:.6,draw(K,time){const t=swing(time,0,7.5),a=key([[.8,1.75],[3.1,1],[4.1,1],[6.8,.16]],t),M=K.fit(-2.1,2.1,-2.6,2.6,{eq:true,pad:4}),c=1,m=clamp((t-3.1)/1);K.bg();K.axis(M,0,.28);
  if(a>1.0005){const b=sqrt(a*a-1),q=range(121,i=>M(a*cos(i/120*TAU),b*sin(i/120*TAU)));K.area(q,'hot',.14);K.line(q,'hero','hot')}else if(a<.9995){const b=sqrt(1-a*a);for(const s of[-1,1]){const q=range(121,i=>{const v=-4.2+i*.07;return M(s*a*Math.cosh(v),b*Math.sinh(v))});K.line(q,'hero','alt')}}
  else{K.line([M(-1,0),M(1,0)],'hero','hot',{a:1-m});for(const s of[-1,1])K.line([M(s,0),M(s*9,0)],'hero','alt',{a:m})}for(const s of[-1,1]){K.dot(M(s,0),'hero','line');K.pulse(M(s,0),(t-3.1)/1,'line')}}};

// 평면의 타원이, 공간으로 나아가면. : 두 초점을 지나는 축 둘레로 타원을 돌린다 (a=5, b=4, c=3)
A['e-03-g']={pal:'pine',T:14,at:4,draw(K,t){const V=K.cam(.38,.42,min(K.W/10.9,K.H/11.5)),ph=TAU*ease(clamp((t-.6)/8.4)),fade=1-ease((t-12.2)/1.2),n=24,mer=(f,m=72)=>range(m+1,i=>{const a=i/m*PI;return V([5*cos(a),4*sin(a)*cos(f),4*sin(a)*sin(f)])});K.bg();
  for(const i of range(n+1)){const f=i/n*TAU;if(f<=ph+1e-6&&i<n){const back=dot(V,f)<0;K.line(mer(f),'aux',back?'soft':'line',{a:(back?.9:.62)*fade})}}
  const a=.5+1.05*(1+sin(t/14*TAU*2)),P=[5*cos(a),4*sin(a)*cos(ph),4*sin(a)*sin(ph)];K.line([V([-5.6,0,0]),V([5.6,0,0])],'aux','line',{a:.5,dash:[3,7]});K.line(mer(ph),'hero','hot');K.line(mer(ph+PI),'hero','hot',{a:.9});K.line([V([-3,0,0]),V(P),V([3,0,0])],'main','alt');for(const s of[-3,3])K.dot(V([s,0,0]),'hero','alt');K.dot(V(P),'hero','line')}};
const dot=(V,f)=>{const d=V.dir;return d[1]*cos(f)+d[2]*sin(f)};

// 멀리 가면, 가까워지는 직선. : 멀어질수록 쌍곡선이 두 점근선에 겹쳐 간다
A['a-11-g']={pal:'rose',T:13,at:.4,draw(K,time){const t=swing(time,.3,6.8),R=2.1*2**key([[1,0],[5.8,4.6]],t),{W,H,k}=K,u=min(W,H*.8)/2/R,b=1.18,M=(x,y)=>[W/2+x*u,H/2-y*u],X=W/2/u*1.1,Y=H/2/u*1.1;K.bg();const L=max(X,Y)*1.1;
  for(const s of[1,-1])K.line([M(-L,-s*b*L),M(L,s*b*L)],'main','hot');for(const s of[1,-1]){const V=Math.asinh(Y/b)+.2;K.line(range(161,i=>{const v=V*Math.sinh((i/80-1)*2)/Math.sinh(2);return M(s*Math.cosh(v),b*Math.sinh(v))}),'hero')}
  const x=max(1.02,min(W*.37/u,H*.4/u/b)),y=b*sqrt(x*x-1),P=M(x,y),q=M(y/b,y);K.line([P,q],'main','alt');K.dot(q,'main','alt');K.dot(P,'hero','line',{halo:abs(P[0]-q[0])>14*k?'bg':false})}};

// 하나의 원뿔에서, 네 곡선이 태어난다. : 원뿔 모양의 빛을 바닥에 비추며 기울인다
const AL=.52;export const beam=(b,f)=>{const ax=[sin(b),0,-cos(b)],e1=[cos(b),0,sin(b)];return[0,1,2].map(i=>cos(AL)*ax[i]+sin(AL)*(cos(f)*e1[i]+(i===1?sin(f):0)))};
A['a-09-g']={pal:'night',T:18,at:2.2,draw(K,time){const t=swing(time,.4,9.4),b=key([[1.4,0],[3.2,.62],[4.6,.62],[6.2,PI/2-AL],[7.4,PI/2-AL],[9,1.32]],t),{W,H,g,k}=K,u=min(W*.27,H*.19),hh=1.55,V=K.cam(PI/2-.42,.56,u,W*(K.wide?.4:.4),H*.84),S=[0,0,hh];K.bg();
  g.fillStyle=K.P.soft;g.fillRect(0,0,W,H);const sky=H*.0;const pts=range(181,i=>{const d=beam(b,i/180*TAU);if(d[2]>-.012){const l=hypot(d[0],d[1]);return[d[0]/l*60,d[1]/l*60,0,1]}const s=hh/-d[2];return s>70?[d[0]*70,d[1]*70,0,1]:[d[0]*s,d[1]*s,0,0]});
  const q=pts.map(p=>V(p)),c=V([Math.tan(min(b,1.1))*hh,0,0]);const gr=g.createRadialGradient(c[0],c[1],0,c[0],c[1],u*4.2);gr.addColorStop(0,'#fff6dd');gr.addColorStop(.45,'#ffd97e');gr.addColorStop(1,'#d9a53a');
  const o=V(S),far=[0,1].map(i=>{let best=null,ba=i?-9:9;const m=atan2(q[0][1]-o[1],q[0][0]-o[0]);q.forEach((p,j)=>{let a=atan2(p[1]-o[1],p[0]-o[0])-atan2(c[1]-o[1],c[0]-o[0]);while(a>PI)a-=TAU;while(a<-PI)a+=TAU;if(i?a>ba:a<ba){ba=a;best=p}});return best});K.area([o,far[0],c,far[1]],'hot',.20);for(const f of far)K.line([o,f],'aux','hot',{a:.7});
  K.area(q,'pale');K.area(q,gr);
  // 가장자리: 화면 밖으로 이어지는 곳은 잇지 않는다
  let run=[];const flush=()=>{K.line(run,'hero','pale');run=[]};pts.forEach((p,i)=>{if(p[3])flush();else run.push(q[i])});flush();
  // 손전등
  const ax=[sin(b),0,-cos(b)],at=d=>V([S[0]-ax[0]*d,0,S[2]-ax[2]*d]);for(const[c0,e]of[['#0b1433',5],['#f6ecd9',0]]){const q=e*.012;K.line([at(.16),at(1+q)],15+e,c0,{butt:true});K.line([at(-q),at(.26+q)],25+e,c0,{butt:true})}K.line([at(-.02),at(.05)],25,'hot',{butt:true})}};

// 접선 공식 속에, 중근이 숨어 있다. : x²/9+y²/4=1과 직선의 두 교점이 하나로 모이는 순간
export const chord=c=>{const m=-.52,A2=1/9+m*m/4,B=m*c/2,C=c*c/4-1,D=B*B-4*A2*C;return{m,A:A2,B,C,D}};export const CT=sqrt(9*.52*.52+4);
A['e-10-g']={pal:'brick',T:11,at:.5,draw(K,time){const t=swing(time,0,5.5),c=key([[.6,.35],[3.6,CT],[5.5,CT]],t),{m,A:a,B,C,D}=chord(c),r=D>1e-9?[(-B-sqrt(D))/2/a,(-B+sqrt(D))/2/a]:[-B/2/a,-B/2/a],s=K.wide?.62:.6,M=K.fit(-3.6,3.6,-2.7,3.4,{eq:true,box:[0,0,K.W,K.H*s],pad:4}),y0=K.H*s,Q=(x,v)=>[M(x,0)[0],lerp(y0,K.H,.52)-v*K.H*(1-s)*.42],f=x=>a*x*x+B*x+C;K.bg();
  K.area([[0,y0],[K.W,y0],[K.W,K.H],[0,K.H]],'deep');K.line(range(121,i=>M(3*cos(i/120*TAU),2*sin(i/120*TAU))),'hero','alt');K.clip(0,0,K.W,y0,()=>K.line([M(-9,m*-9+c),M(9,m*9+c)],'main','hot'));
  K.clip(0,y0,K.W,K.H-y0,()=>{K.line([Q(-9,0),Q(9,0)],'aux','alt',{a:.6});K.line(plot(f,-6,6,120).map(p=>Q(...p)),'hero','alt')});const one=D<=1e-9;for(const x of one?[r[0]]:r){K.line([M(x,m*x+c),Q(x,0)],'aux','hot',{dash:[2,7]});K.dot(M(x,m*x+c),'hero','hot');K.dot(Q(x,0),'hero','hot',{halo:'deep'})}if(one)K.pulse(M(r[0],m*r[0]+c),(t-3.6)/1.1)}};

// 곡선을 돌릴까, 좌표축을 돌릴까? : 위는 곡선을 θ만큼, 아래는 좌표축을 −θ만큼. 둘 사이의 모습은 같다
A['e-11-g']={pal:'haze',T:12,at:2.2,draw(K,time){const t=swing(time,.2,6.2),th=key([[1,0],[5.2,PI/2]],t),W=K.W,H=K.H,B=K.wide?[[0,0,W/2,H],[W/2,0,W,H]]:[[0,0,W,H/2],[0,H/2,W,H]];K.bg();
  B.forEach((b,i)=>K.clip(b[0],b[1],b[2]-b[0],b[3]-b[1],()=>{if(i)K.area([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],'pale',.32);const M=K.fit(-2.2,2.2,-1.9,1.9,{eq:true,box:b,pad:0}),R=p=>M(...rot(p,i?0:th)),S=p=>M(...rot(p,i?-th:0)),h=i?'pale':'bg';
    K.line([M(-9,0),M(9,0)],'hair','line',{a:.35});K.line([M(0,-9),M(0,9)],'hair','line',{a:.35});K.arrow(S([-1.75,0]),S([1.75,0]),'main','line');K.arrow(S([0,-1.75]),S([0,1.75]),'main','line');K.line(plot(x=>.8*x*x-.0,-1.55,1.55,80).map(R),'hero',i?'hot':'alt');
    if(th>.03){const r=30*K.k,o=M(0,0),a=i?th:-th;K.line(range(25,j=>[o[0]+r*cos(a*j/24),o[1]+r*sin(a*j/24)]),'main',i?'line':'alt')}K.dot(M(0,0),'main','line',{halo:h});K.dot(R([1.05,.8*1.05**2]),'hero',i?'hot':'alt',{halo:h})}))}};

// 축을 돌리면, 무엇이 달라질까? : 회전에서는 모눈이 네모 그대로, 전단에서는 넓이만 남는다
A['e-12-g']={pal:'pine',T:14,at:1.8,draw(K,t){const th=key([[.8,0],[2.8,.9],[3.6,.9],[5.6,0]],t),s=key([[7,0],[9,.85],[10.6,.85],[12.8,0]],t),M=K.fit(-3.5,3.5,-4.4,4.4,{eq:true,pad:4}),F=p=>M(...rot([p[0]+s*p[1],p[1]],th));K.bg();
  for(const i of range(25,j=>j-12)){K.line([F([i,-14]),F([i,14])],'hair','line',{a:.22});K.line([F([-14,i]),F([14,i])],'hair','line',{a:.22})}
  const e=range(121,i=>F([3*cos(i/120*TAU),2*sin(i/120*TAU)]));K.area(e,'soft',.9);K.area([[0,0],[1,0],[1,1],[0,1]].map(F),'hot',.9);K.line([F([-3,0]),F([3,0])],'main','alt');K.line([F([0,-2]),F([0,2])],'main','alt');K.line(e,'hero');for(const p of[[3,0],[-3,0],[0,2],[0,-2]])K.dot(F(p),'main','alt',{halo:'bg'})}};

// 구를 자르면, 왜 원이 나타날까? : 중심에서 평면까지 d, 단면의 반지름은 √(R²−d²)
A['a-02-g']={pal:'plum',T:11,at:1.6,draw(K,time){const d=1.16*cos(time/11*TAU),{W,H,k,g}=K,u=min(W/2.75,H/3.3),V=K.cam(.5,.36,u,W/2,H*.52),cut=abs(d)<1,r=sqrt(max(0,1-d*d)),c=V([0,0,0]);K.bg();
  const G=g.createRadialGradient(c[0]-u*.35,c[1]-u*.45,u*.1,c[0],c[1],u*1.05);G.addColorStop(0,'#a06493');G.addColorStop(1,'#6a3860');K.area(range(90,i=>[c[0]+u*cos(i/90*TAU),c[1]+u*sin(i/90*TAU)]),G);K.ring(c,u,'main','line',.9);
  const a=time/11*TAU*1.0+.4,P=[r*cos(a),r*sin(a),d],q=[[-1.25,-1.25,d],[1.25,-1.25,d],[1.25,1.25,d],[-1.25,1.25,d]].map(V);K.area(q,'alt',.24);K.line(q,'aux','alt',{close:true});
  if(cut){const e=range(97,i=>V([r*cos(i/96*TAU),r*sin(i/96*TAU),d]));K.area(e,'pale',.9);K.line(e,'hero','hot');K.line([V([0,0,0]),V([0,0,d]),V(P)],'main','deep',{});K.line([V([0,0,0]),V(P)],'main','hot');K.dot(V([0,0,d]),'main','deep',{halo:'pale'});K.dot(V(P),'hero','hot')}K.dot(c,'main','line')}};

// 보이지 않는 차원을, 단면으로 만나다. : 원·구·4차원 초구를 같은 깊이에서 자르면 반지름이 같은 선분·원·구가 나온다
A['a-06-g']={pal:'ochre',T:10,at:1.4,draw(K,time){const w=1.12*cos(time/10*TAU),{W,H,k,g}=K,r=sqrt(max(0,1-w*w)),on=abs(w)<1,B=K.wide?range(3,i=>[W*i/3,0,W*(i+1)/3,H]):range(3,i=>[0,H*i/3,W,H*(i+1)/3]);K.bg();
  B.forEach((b,i)=>{const bw=b[2]-b[0],bh=b[3]-b[1],R=K.wide?min(bw*.32,bh*.17):min(bw*.19,bh*.34),L=K.wide?[b[0]+bw/2,b[1]+bh*.28]:[b[0]+bw*.27,b[1]+bh/2],S=K.wide?[b[0]+bw/2,b[1]+bh*.72]:[b[0]+bw*.74,b[1]+bh/2];if(i===1)K.area([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],'soft',.7);if(i===2)K.area([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],'deep');
    const x=L[0]+w*R,c=i===2?'pale':'line',h=i===2?'deep':'bg',ball=(o,q,a,z)=>{const G=g.createRadialGradient(o[0]-q*.35,o[1]-q*.4,q*.05,o[0],o[1],q);G.addColorStop(0,a);G.addColorStop(1,z);K.area(range(72,j=>[o[0]+q*cos(j/72*TAU),o[1]+q*sin(j/72*TAU)]),G)};
    if(i===0)K.ring(L,R,'hero',c);if(i===1){ball(L,R,'#fff6e4','#cf8f2c');K.ring(L,R,'main',c)}if(i===2)K.line(range(97,j=>[L[0]+R*cos(j/96*TAU),L[1]+R*sin(j/96*TAU)]),'main',c,{dash:[1,8]});
    if(i===0){K.line([[x,L[1]-R*1.3],[x,L[1]+R*1.3]],'main','hot');if(on)for(const s of[-1,1])K.dot([x,L[1]+s*r*R],'main','hot')}else{const e=q=>range(61,j=>[x+q*R*.3*cos(j/60*TAU),L[1]+q*R*sin(j/60*TAU)]);K.line([[x-R*.2,L[1]-R*1.12],[x+R*.2,L[1]-R*1.3],[x+R*.2,L[1]+R*1.12],[x-R*.2,L[1]+R*1.3]],'aux','hot',{close:true,a:i===2?.55:1});if(i===1&&on){K.area(e(r),'hot',.55);K.line(e(r),'main','hot')}}
    if(!on)return;if(i===0)K.line([[S[0],S[1]-r*R*1.25],[S[0],S[1]+r*R*1.25]],'hero','hot');if(i===1)K.area(range(72,j=>[S[0]+r*R*1.25*cos(j/72*TAU),S[1]+r*R*1.25*sin(j/72*TAU)]),'hot');if(i===2&&r>.01)ball(S,r*R*1.25,'#ff9a86','#a01c18')})}};
export default A;
