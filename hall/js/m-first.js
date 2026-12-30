import {PAL,clamp,ease,out,lerp,key,swing,range,plot,mix,rgba,sin,cos,abs,min,max,sqrt,PI,TAU,floor,hypot} from './kit.js';
// ── 한 점에서, 접선은 몇 개일까? : y=x³ 밖의 점 P(a,b), 접점은 2t³−3at²+b=0의 실근 ──
export function touch(a,b){const G=t=>2*t**3-3*a*t*t+b,e=1e-9;if(abs(b)<e)return abs(a)<e?[0]:[0,1.5*a];if(abs(b-a**3)<e)return[-a/2,a];
  const seg=a>0?[[-9,0],[0,a],[a,9]]:[[-9,a],[a,0],[0,9]],r=[];for(let[l,h]of seg)if(G(l)*G(h)<0){for(let i=0;i<60;i++){const m=(l+h)/2;G(l)*G(m)<=0?h=m:l=m}r.push((l+h)/2)}return r}
const PA=1.25,PB=PA**3,TK=[[1.5,-1.35],[2.7,0],[4.1,0],[5.3,.86],[7.1,.86],[8.3,PB],[9.7,PB],[10.7,3.3]];
export const tangentAt=t=>{t=swing(t,.7,11.5);return{t,b:key(TK,t)}};
export const count=(K,t,list,x,y,size,c='deep')=>list.forEach(([s,n],i)=>{const e=list[i+1]?.[0]??1e9,a=min(i?out((t-s)/.35):1,1-out((t-e)/.3));if(t>=s||!i)K.word(n,x,y+size*.36*K.k,{size,c,a})});
const tangents={pal:'bone',T:21.6,at:.2,draw(K,time){const{W,H,k}=K,{t,b}=tangentAt(time),M=K.fit(-1.85,1.85,-2.6,2.9,{pad:0,eq:false});const u=min(W/3.7,H/4.7),v=u*.7,ox=W*.5-u*.2,oy=H*.56,A=(x,y)=>[ox+x*u,oy-y*v];K.bg();
  count(K,t,[[-1,1],[2.7,2],[4.1,3],[8.3,2],[9.7,1]],K.wide?W*.2:W*.27,H*.27,K.wide?190:200);
  const L=(q,l,a=1)=>{const s=3*q*q;K.line([A(q-l,q**3-s*l),A(q+l,q**3+s*l)],'main','hot',{a})},r=touch(PA,b);
  for(const q of r)L(q,(abs(q)<1e-6?ease((t-2.7)/.7):1)*12);if(t>9.7&&t<10.1)L(PA,12,1-ease((t-9.7)/.4));
  K.line(plot(x=>x**3,-2.6,2.6,170).map(p=>A(...p)),'hero');for(const q of r)if(abs(q-PA)>.02||b!==PB)K.dot(A(q,q**3),'main','hot',{scale:abs(q)<1e-6?out((t-2.7)/.35):1});K.dot(A(PA,b),'hero','line')}};

// ── 직사각형은, 언제 곡선에 닿을까? : y=x², L_n과 R_n 사이의 틈은 1/n ──
export const rects=k=>{const l=min(4,floor(k+1e-9)),s=ease(k-l),n=2**(l+1),f=x=>x*x,R=[];for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,m=(a+b)/2;R.push([a,m,f(a),f(b)+(f(m)-f(b))*s],[m,b,f(a)+(f(m)-f(a))*s,f(b)])}return R};
const squeeze={pal:'brick',T:13,at:0,draw(K,time){const{W,H,k:u,g}=K,t=time%13,k=t<10.4?(()=>{for(let i=0;i<5;i++){const a=.9+i*1.7;if(t<a)return i;if(t<a+1)return i+t-a}return 5})():5*(1-ease((t-10.4)/2.3));
  K.bg();const m=(K.wide?70:34)*u,x0=m,x1=W-m,y0=H-(K.wide?34:52)*u,y1=max(38*u,y0-(x1-x0)*1.5),M=(x,y)=>[x0+(x1-x0)*x,y0-(y0-y1)*y],R=rects(k);
  const box=(a,b,l,h,c)=>{if(h-l<1e-6)return;const A=M(a,h),B=M(b,l);g.fillStyle=K.P[c];g.fillRect(A[0],A[1],B[0]-A[0]+.6,B[1]-A[1]+.4)};for(const[a,b,l,h]of R){box(a,b,0,l,'alt');box(a,b,l,h,'deep')}
  // 칸 사이의 틈은 바탕색으로 가늘게. 칸이 좁아지면 함께 사라진다
  const sw=(x1-x0)/2**(k+1),l=min(4,floor(k+1e-9));for(const[a,,,h]of R){if(!a)continue;const odd=(a*2**(l+2))%2>.5,al=(odd?ease(k-l):1)*clamp((sw-7*u)/(10*u));if(al>.01){const p=M(a,0),q=M(a,h);K.line([[p[0],p[1]],[q[0],q[1]]],'aux','bg',{a:al,butt:true})}}
  K.line([[0,y0],[W,y0]],'aux','line');K.line(plot(x=>x*x,-.4,1.4,150).map(p=>M(...p)),'hero','hot')}};

// ── 기울어진 넓이는, 어디로 사라질까? : 정사영 넓이 = 넓이×|cosθ| ──
const SK=[[1.2,0],[3.4,PI/3],[4.8,PI/3],[6.2,PI/2],[7.4,PI/2],[8.8,PI*2/3],[10,PI*2/3],[12.2,PI]];export const tiltAt=t=>key(SK,t%12.4);
const shadow={pal:'haze',T:12.4,at:.6,draw(K,time){const{W,H,g,k}=K,th=tiltAt(time),R=min(W*.36,H*.26),pit=.44,yaw=-.42,cp=cos(pit),sp=sin(pit),fy=H*.75,dz=min(H*.46,R*2.25)/cp,V=(x,y,z)=>[W/2+x*cos(yaw)-y*sin(yaw),fy-z*cp-(x*sin(yaw)+y*cos(yaw))*sp],ring=f=>range(97,i=>f(i/96*TAU));
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#6f93a3');gr.addColorStop(.6,'#8fadb8');gr.addColorStop(1,'#a3bcc3');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const D=a=>[R*cos(a)*cos(th),R*sin(a),dz+R*cos(a)*sin(th)],S=a=>[R*cos(a)*cos(th),R*sin(a),0],e0=ring(a=>V(R*cos(a),R*sin(a),0)),xs=e0.map(p=>p[0]),xl=min(...xs),xr=max(...xs),bot=e0.filter(p=>p[1]>=fy-1e-6).sort((a,b)=>b[0]-a[0]);
  K.area([[xl,0],[xr,0],[xr,fy],...bot,[xl,fy]],'#fff6dc',.42);K.area(e0,'pale',.96);K.area(ring(a=>V(...S(a))),'line');K.line(e0,'aux','line',{dash:[7,6],a:.85});
  for(const i of range(12)){const a=(i+.5)/12*TAU,A=V(...D(a)),B=V(...S(a));K.line([A,B],'aux','line',{a:.5})}
  const E=ring(a=>V(...D(a))),T=R*.05,nx=-sin(th),nz=cos(th),o=V(0,0,0),off=(p,s)=>{const q=V(nx*T*s,0,nz*T*s);return[p[0]+q[0]-o[0],p[1]+q[1]-o[1]]};for(const s of range(9,i=>i/8-1))K.area(E.map(p=>off(p,s)),'deep');
  const face=nx*(sin(yaw)*cp)+nz*sp;K.area(E.map(p=>off(p,face>=0?0:-1)),mix('#2a5be0','#4f7df0',abs(cos(th))))}};

// ── 빛이 모이는 자리는, 무엇이 정할까? : x²=4py, 반사는 법선으로 계산한다 ──
const FP=[.27,.46,.16];export const reflect=(x,p)=>{const m=x/(2*p),n=1/sqrt(1+m*m),N=[-m*n,n],d=2*(-1*N[1]);return{y:x*x/(4*p),r:[0-d*N[0],-1-d*N[1]]}};
const gather={pal:'night',T:13.8,at:1.9,draw(K,time){const{W,H,k}=K,T=4.6,i=floor(time/T)%3,t=time%T,p=lerp(FP[(i+2)%3],FP[i],ease(t)),u=min(W*.46,H*.5),vy=H*.88,M=(x,y)=>[W/2+x*u,vy-y*u],X=max(1.06,W/2/u+.05),par=range(121,j=>{const x=-X+2*X*j/120;return M(x,x*x/(4*p))});
  K.bg();K.area([...par,[W+9,H+9],[-9,H+9]],'deep');const F=M(0,p),t0=.95,Y0=vy/u+.03,total=Y0+p,sp=total/2.3,s=(t-t0)*sp,arr=2.3+t0,fade=1-ease((t-arr-.35)/.8),len=total*.2,xs=range(13,j=>(j/12*2-1)*min(.92,X*.9)).filter(x=>x*x/(4*p)<Y0-.05);
  const at=(x,q)=>{const{y,r}=reflect(x,p),a=Y0-y;return q<a?[x,Y0-q]:[x+r[0]*(q-a),y+r[1]*(q-a)]},path=(x,q0,q1)=>{const y=reflect(x,p).y,a=Y0-y,L=[at(x,q0)];if(q0<a&&q1>a)L.push([x,y]);L.push(at(x,q1));return L.map(q=>M(...q))};
  if(s>0){const h=min(s,total),tail=clamp(s-len,0,total);for(const x of xs)K.line(path(x,0,h),'hair','hot',{a:.38*fade});for(const x of xs)if(tail<total)for(let j=0;j<4;j++)K.line(path(x,lerp(tail,h,j/4),h),'main','hot',{a:.22+j*.2,butt:true})}
  K.line(par,'hero');if(s>0&&s<total)for(const x of xs)K.dot(M(...at(x,s)),'aux','pale',{halo:false,scale:clamp((total-s)/.25,.35,1)});
  const q=t-arr,b=clamp(q/.12)*(1-ease((q-.3)/1.1));if(q>-.05)K.glow(F,u*.42,'hot',.9*b);K.pulse(F,q/1.1,'hot');K.dot(F,'hero','alt',{halo:'bg',scale:1+.25*b})}};

// ── 자르는 각도 하나가, 곡선의 이름을 바꾸다 : x²+y²=k²z², z=mx+h ──
const CK=.62,CH=.62,CZ=1.55,CR=Math.atan(1/CK),AK=[[1.6,0],[3.2,.66],[4.8,.66],[6,CR],[7.6,CR],[8.8,1.33],[11,1.33]];export const cutAt=t=>{t=swing(t,.8,9.9);return{t,phi:key(AK,t)}};
export function section(m){const kh=CK*CH,km=CK*m,A=[],span=(a,b)=>range(81,i=>{const x=(a+b)/2-(b-a)/2*cos(PI*i/80),z=m*x+CH;return[x,sqrt(max(0,CK*CK*z*z-x*x)),z]});let hi=km<1-1e-9?kh/(1-km):Infinity;if(m>1e-9)hi=min(hi,(CZ-CH)/m);A.push(span(-kh/(1+km),hi));if(km>1+1e-9){const a=(-CZ-CH)/m,b=kh/(1-km);if(a<b)A.push(span(a,b))}return A}
const cone={pal:'ochre',T:18.2,at:1,draw(K,time){const{W,H,k}=K,{t,phi}=cutAt(time),m=Math.tan(phi),u=min(W/2.6,H/4.5),pit=.36,ps=.62,cp=cos(pit),sp=sin(pit),oy=H*.43,V=(x,y,z)=>[W/2+(x*sin(ps)-y*cos(ps))*u,oy-(z*cp+(x*cos(ps)+y*sin(ps))*sp)*u];K.bg();
  const clipP=pts=>{const o=[],d=q=>m*q[0]+CH-q[2];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],p=d(a),q=d(b);if(p>=0)o.push(a);if((p>=0)!==(q>=0)){const s=p/(p-q);o.push(a.map((v,j)=>v+(b[j]-v)*s))}});return o},N=96,vd=[-cos(ps)*cp,-sin(ps)*cp,sp],lt=[-.75,.35,.56],rimP=(a,s)=>[CK*CZ*cos(a),CK*CZ*sin(a),s*CZ];
  const solid=s=>{for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,c=(a+b)/2,n=[cos(c),sin(c),-s*CK],l=1/hypot(1,CK);if(n[0]*vd[0]+n[1]*vd[1]+n[2]*vd[2]<-.02)continue;const q=clipP([[0,0,0],rimP(a,s),rimP(b,s)]);if(q.length<3)continue;const cc=mix('#6d3414','#c9742a',clamp(.42+.58*(n[0]*lt[0]+n[1]*lt[1]+n[2]*lt[2])*l)),d=q.map(p=>V(...p));K.area(d,cc);K.line(d,.7/k,cc,{close:true})}if(s>0){const cap=clipP(range(N,i=>rimP(i/N*TAU,1)));if(cap.length>2)K.area(cap.map(p=>V(...p)),'#d58636')}};
  solid(-1);solid(1);const f0=-1.5-.9*clamp((phi-CR)/(1.33-CR)),e=[cos(phi),0,sin(phi)],Q=(a,b)=>V(e[0]*a,b,CH+e[2]*a),q=[Q(f0,-1.06),Q(1.12,-1.06),Q(1.12,1.06),Q(f0,1.06)];K.area(q,'pale',.36);K.line(q,'aux','pale',{close:true});
  const rim=s=>range(N+1,i=>V(...rimP(i/N*TAU,s))),r=hypot(vd[0],vd[1]),A0=Math.atan2(vd[1],vd[0]),A1=Math.acos(clamp(CK*vd[2]/r,-1,1));K.line(rim(1),'aux','line',{a:.75});for(const a of[A0+A1,A0-A1])K.line([V(0,0,0),V(...rimP(a,1))],'aux','line',{a:.75});
  for(const s of section(m)){const U=s.map(([x,y,z])=>V(x,y,z)),D=s.map(([x,y,z])=>V(x,-y,z)).reverse();K.area([...U,...D],'pale');const o=s[0][1]>1e-3?0:s.at(-1)[1]>1e-3?1:2;K.line(o===0?[...U,...D]:[...D,...U],'hero','hot',{close:o===2,butt:o!==2})}
  for(const[s,a,b]of[['원',-1,1.6],['타원',1.6,5.94],['포물선',5.94,7.66],['쌍곡선',7.66,99]]){const al=min(a<0?1:out((t-a)/.3),1-out((t-b)/.25));if(t>=a-.001)K.word(s,W/2,H-24*k,{size:K.wide?36:42,a:al})}}};

// ── 같은 반복인데, 왜 다른 길로 갈까? : f(x)=x³−2x+2, 뉴턴 방법 ──
const nf=x=>x**3-2*x+2,nd=x=>3*x*x-2;export const newton=(x,n,f=nf,d=nd)=>{const a=[x];for(let i=0;i<n;i++)a.push(x=x-f(x)/d(x));return a};
// 한 걸음: 곡선까지 곧게 오르고, 접선을 타고 축으로 내려온다
export const stride=(X,f,i,s)=>{const a=X[i],b=X[i+1];if(s<.38){const y=f(a)*ease(s/.38);return[[a,0],[a,y]]}const e=ease((s-.38)/.5);return[[a,0],[a,f(a)],[a+(b-a)*e,f(a)*(1-e)]]};
const hops={pal:'pine',T:11.58,at:.7,draw(K,time){const{W,H,k}=K,n=9,st=1.12,t=time%11.58,u=min(W/4.25,H/5.2),v=u*.86,ox=W/2+u*.32,oy=H*.565,M=q=>[ox+q[0]*u,oy-q[1]*v],gone=1-ease((t-n*st-.5)/.8);
  K.bg();K.area([[0,oy],[W,oy],[W,H],[0,H]],'deep');K.line([[0,oy],[W,oy]],'aux','line',{a:.6});const B=[[.5,'alt'],[0,'hot']],i=min(n-1,floor(t/st)),s=t>=n*st?1:t/st-i;
  // 자취는 두 점 모두 바로 앞 두 걸음까지만, 같은 굵기로 남긴다
  const P=B.map(([x0,c])=>{const X=newton(x0,n+1);for(let j=max(0,i-2);j<i;j++)K.line(stride(X,nf,j,1).map(M),'aux',c,{a:(j===i-1?.75:.75*(1-ease(s))*1)*gone});const e=stride(X,nf,i,s);K.line(e.map(M),'main',c,{a:gone});return[X,M(e.at(-1)),c]});
  K.line(plot(nf,-3,3,200).map(M),'hero');for(const[X,p,c]of P){if(c==='alt'&&i>=6)K.pulse(M([X.at(-1),0]),s,'alt');K.dot(p,'hero',c,{a:gone,halo:'deep'})}if(gone<1)for(const[x0,c]of B)K.dot(M([x0,0]),'hero',c,{scale:1-gone,halo:'deep'})}};
export default{'a-01-c':tangents,'e-01-c':squeeze,'a-07-g':shadow,'a-10-g':gather,'e-07-g':cone,'e-14-c':hops};
