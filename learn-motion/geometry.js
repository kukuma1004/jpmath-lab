// 기하 14개 단원의 장면
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,hypot,atan2,clamp,ease,out,lerp,key,range,plot,seg,fade,go,mid,add as plus,mul,dot3,norm,cross,BACK} from './kit.js';
const S=[],add=(id,unit,title,dur,still,note,draw)=>S.push({id,subject:'geometry',unit,title,dur,still:still[0]??still,poster:still[1]??still,note,draw});
const sq3=(K,V,p,a,b,c='line',w='aux',al=1,n=.24)=>{const A=plus(p,a,n),C=plus(p,b,n);K.line([A,plus(A,b,n),C].map(V),w,c,{a:al})}; // 공간의 직각 표시
const conic=(f,a,b,n=120)=>range(n+1,i=>f(a+(b-a)*i/n));

add('parabola','포물선','두 거리가 늘 같은 자리',12.2,10.2,'초점 F까지의 거리와 준선까지의 거리가 같은 점만 골라 따라가면 포물선이 그려져요. P를 중심으로 F를 지나는 원을 그리면, 그 원은 언제나 준선에 딱 닿아요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),p=.85,M=K.fit(-2.05,3.6,-2.55,2.55,{eq:true,pad:12}),y=go(t,D,[[0,-2.35],[.7,-2.35],[9,2.35]]),x=y*y/4/p,r=x+p,Y=t>D-BACK?2.35:y,f=q=>M(q*q/4/p,q);
  K.line([M(-p,M.bottom),M(-p,M.top)],'main','alt');K.axis(M,0,.35);const c=M(x,y);K.area(range(91,i=>M(x+r*cos(i/90*TAU),y+r*sin(i/90*TAU))),'soft',.45);K.ring(c,r*M.u,'hair','line',.8);
  K.line(conic(f,-2.6,2.6),'hair','line',{a:.35});if(Y>-2.35)K.line(conic(f,-2.35,Y),'hero','line',{a:o});
  K.line([c,M(p,0)],'main','hot');K.line([c,M(-p,y)],'main','hot');K.right(M(-p,y),[1,0],[0,y>0?1:-1],9,'line',.9);
  for(const[a,b]of[[c,M(p,0)],[c,M(-p,y)]]){const m=mid(a,b,.5),l=hypot(b[0]-a[0],b[1]-a[1]);if(l>30*k){const n=[-(b[1]-a[1])/l*6*k,(b[0]-a[0])/l*6*k];K.line([[m[0]-n[0],m[1]-n[1]],[m[0]+n[0],m[1]+n[1]]],'aux','hot')}}
  K.dot(M(p,0),'main','line');K.dot(M(-p,y),'aux','line');K.dot(c,'hero','hot');K.sym('F',M(p,0)[0]+15*k,M(p,0)[1]+14*k);K.sym('P',c[0]+16*k,c[1]+(y>0?-13:14)*k)});

add('ellipse','타원','합이 변하지 않는 두 줄',12.4,10.2,'두 초점에 실 끝을 묶고 팽팽하게 당긴 채 연필을 움직이면 타원이 돼요. 두 거리는 계속 바뀌지만, 아래 막대처럼 더한 길이는 언제나 그대로예요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),a=2.25,b=1.42,c=sqrt(a*a-b*b),M=K.fit(-2.6,2.6,-2.35,1.75,{eq:true,pads:[10,14,10,14]}),th=.5+TAU*key([[0,0],[.7,0],[9.4,1]],t),f=q=>M(a*cos(q),b*sin(q)),P=[a*cos(th),b*sin(th)],d1=hypot(P[0]+c,P[1]),p=M(...P),E=t>D-BACK?.5+TAU:th;
  K.line(conic(f,0,TAU),'hair','line',{a:.35});if(E>.5)K.line(conic(f,.5,E,160),'hero','line',{a:o});K.line([M(-c,0),p],'main','hot');K.line([p,M(c,0)],'main','alt');
  const y=-2.05,X=q=>M(-a+q,y);K.line([X(0),X(d1)],'hero','hot',{butt:true});K.line([X(d1),X(2*a)],'hero','alt',{butt:true});for(const q of[0,2*a]){const z=X(q);K.line([[z[0],z[1]-8*k],[z[0],z[1]+8*k]],'aux')}
  K.dot(M(-c,0),'main','line');K.dot(M(c,0),'main','line');K.dot(X(d1),'aux','pale');K.dot(p,'hero','pale');K.sym('F',M(-c,0)[0]-2*k,M(0,0)[1]+18*k);K.sym('F′',M(c,0)[0]+2*k,M(0,0)[1]+18*k);const n=hypot(...P);K.sym('P',p[0]+P[0]/n*18*k,p[1]-P[1]/n*17*k)});

add('hyperbola','쌍곡선','차이가 변하지 않는 두 줄',12.6,10.4,'두 초점까지의 거리는 함께 길어지지만, 아래 막대처럼 그 차이는 언제나 같아요. 멀리 갈수록 곡선은 점선으로 그린 점근선에 붙어 가요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),a=1,b=.95,c=sqrt(a*a+b*b),M=K.fit(-3.1,3.1,-3.15,2.35,{eq:true,pads:[10,12,10,12]}),s=go(t,D,[[0,-1.55],[.7,-1.55],[9.4,1.55]]),f=q=>M(a*cosh(q),b*sinh(q)),g=q=>M(-a*cosh(q),b*sinh(q)),P=[a*cosh(s),b*sinh(s)],d1=hypot(P[0]+c,P[1]),d2=hypot(P[0]-c,P[1]),p=M(...P),E=t>D-BACK?1.55:s;
  for(const q of[-1,1])K.line([M(-2.55,-2.55*b*q),M(2.55,2.55*b*q)],'hair','line',{dash:[4,5],a:.7});K.line(conic(f,-1.62,1.62),'hair','line',{a:.35});K.line(conic(g,-1.62,1.62),'hair','line',{a:.35});if(E>-1.55){K.line(conic(f,-1.55,E),'hero','line',{a:o});K.line(conic(g,-1.55,E),'main','line',{a:.8*o})}
  K.line([M(-c,0),p],'main','alt');K.line([p,M(c,0)],'main','pale');const u=5.2/4.9,X=q=>M(-2.6+q*u,-2.75),X2=q=>M(-2.6+q*u,-2.98);
  K.line([X(0),X(d1)],'hero','alt',{butt:true});K.line([X2(0),X2(d2)],'hero','pale',{butt:true});K.line([X2(d2),X2(d1)],'hero','hot',{butt:true});K.line([[X(0)[0],X(0)[1]-7*k],[X(0)[0],X2(0)[1]+7*k]],'aux');K.sym('2a',(X2(d2)[0]+X2(d1)[0])/2,X(0)[1]-15*k,{c:'hot',size:18});
  K.dot(M(-c,0),'main','line');K.dot(M(c,0),'main','line');K.dot(p,'hero','hot');K.sym('F',M(-c,0)[0]-14*k,M(0,0)[1]+14*k);K.sym('F′',M(c,0)[0]+16*k,M(0,0)[1]+14*k);K.sym('P',p[0]+(abs(s)<.5?-2:15)*k,p[1]+(abs(s)<.5?-19:4)*k)});
const cosh=x=>(exp(x)+exp(-x))/2,sinh=x=>(exp(x)-exp(-x))/2;

add('conictangent','이차곡선의 접선','두 교점이 하나가 되는 순간',13.6,[11.8,11.8],'직선을 밀어 올리면 두 교점이 점점 가까워지다가 하나로 합쳐져요. 그때가 접선이고, 이차방정식의 판별식이 0이에요. 접점을 한 바퀴 돌리면 접선들이 타원을 감싸요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),a=2.15,b=1.35,M=K.fit(-3,3,-2.2,2.2,{eq:true,pad:8}),m=.55,nt=sqrt(a*a*m*m+b*b),th0=atan2(b/nt,-a*m/nt),n=key([[0,-.5],[.6,-.5],[3.4,2.5],[4,2.5],[5.2,nt]],t),roll=t>5.9,q=key([[5.9,0],[11.4,1]],t),th=th0-TAU*q;
  K.area(conic(z=>M(a*cos(z),b*sin(z)),0,TAU),'soft',.6);
  const L=z=>{const A=cos(z)/a,B=sin(z)/b,l=hypot(A,B),p=[a*cos(z),b*sin(z)],d=[-B/l*2.3,A/l*2.3];return[M(p[0]-d[0],p[1]-d[1]),M(p[0]+d[0],p[1]+d[1])]};
  if(roll)for(let i=0;i<=30;i++)if(i/30<=q+1e-6)K.line(L(th0-TAU*i/30),'hair','hot',{a:.6*o});K.line(conic(z=>M(a*cos(z),b*sin(z)),0,TAU,160),'hero','line');
  if(!roll){const A=1/a/a+m*m/b/b,B=2*m*n/b/b,C=n*n/b/b-1,d=B*B-4*A*C,x=t<D?[M.left,M.right]:0,c=d<-1e-9?'alt':'hot';K.clip(0,0,W,H,()=>K.line(x.map(z=>M(z,m*z+n)),'main',c));if(d>=-1e-9)for(const s of[-1,1]){const z=(-B+s*sqrt(max(0,d)))/2/A;K.dot(M(z,m*z+n),'hero','hot')}K.pulse(M(-B/2/A,-m*B/2/A+n),(t-5.1)/.9)}
  else{const back=t>D-BACK?1-o:0;if(back>0){const z=lerp(nt,-.5,back),A=1/a/a+m*m/b/b,B=2*m*z/b/b,C=z*z/b/b-1;K.clip(0,0,W,H,()=>K.line([M.left,M.right].map(w=>M(w,m*w+z)),'main','hot'));for(const s of[-1,1]){const w=(-B+s*sqrt(max(0,B*B-4*A*C)))/2/A;K.dot(M(w,m*w+z),'hero','hot')}}else{const e=seg(t,5.9,6.5),[p,r]=L(th),x0=[M(M.left,m*M.left+nt),M(M.right,m*M.right+nt)];K.line(e<1?[mid(x0[0],p[0]<r[0]?p:r,e),mid(x0[1],p[0]<r[0]?r:p,e)]:[p,r],'main','hot');K.dot(M(a*cos(th),b*sin(th)),'hero','hot')}}});

add('skew','공간에서의 위치 관계','만나는 것처럼 보였을 뿐',12.6,[10,10],'처음 방향에서는 두 직선이 만나는 것처럼 보여요. 시점을 돌리면 사이가 벌어져 있고, 어디서도 만나지 않아요. 평행하지도 만나지도 않는 두 직선이 꼬인 위치예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),y=go(t,D,[[0,-.36],[3,-.36],[8.2,.74]]),pt=go(t,D,[[0,.3],[3,.3],[8.2,.52]]),u=min(W/3.7,H/3.75),V=K.cam(y,pt,u,W/2,H*.52),e=[];
  for(const a of[-1,1])for(const b of[-1,1])e.push([[-1,a,b],[1,a,b]],[[a,-1,b],[a,1,b]],[[a,b,-1],[a,b,1]]);K.area([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].map(V),'soft',.8);
  const back=[-1,1].flatMap(a=>[-1,1].flatMap(b=>[-1,1].map(c=>[a,b,c]))).reduce((m,q)=>V.depth(q)<V.depth(m)?q:m);for(const[p,q]of e){const hid=[p,q].some(z=>z.every((v,i)=>v===back[i]));K.line([V(p),V(q)],'aux','line',{a:hid?.3:.75,dash:hid?[4,5]:null})}
  const g=seg(t,7.6,8.8)*o;if(g>0){K.line([V([-1,1,1]),V([-1,lerp(1,-1,g),1])],'main','pale',{dash:[2,6],a:o});sq3(K,V,[-1,1,1],[0,-1,0],[0,0,-1],'pale','aux',g);sq3(K,V,[-1,-1,1],[0,1,0],[1,0,0],'pale','aux',g)}
  const B=[V([-1,1,-1.45]),V([-1,1,1.45])],A=[V([-1.45,-1,1]),V([1.45,-1,1])];K.line(B,'hero','alt');K.line(A,'hero','hot',{halo:t>3.2&&t<D-BACK});
  // 화면에서 겹쳐 보이는 자리
  const[p,q]=A,[r,s]=B,d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]),w=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d,x=mid(p,q,w),near=(1-seg(t,3,3.6))+(1-o);if(near>0)K.dot(x,'hero','pale',{a:near});K.pulse(x,(t-.7)/1,'line');K.pulse(x,(t-1.9)/1,'line')});

add('threeperp','삼수선 정리','어느 높이에서도 직각',14.4,11.2,'P에서 바닥에 수선 PO를 내리고, O에서 직선 ℓ에 수선 OQ를 그어요. P가 오르내려도 PQ와 ℓ은 늘 직각이에요. 세 점이 놓인 벽을 ℓ이 수직으로 뚫고 지나가기 때문이에요.',function(K,t){const D=this.dur,{W,H,k}=K,o=fade(t,D),yaw=key([[0,.42],[4.4,.42],[10.4,.98],[D-BACK,.98],[D,.42]],t),u=min(W/(K.wide?4.5:4.95),H/4.3),V=K.cam(yaw,.46,u,W*.5,H*(K.wide?.66:.62));
    const h=key([[0,1.7],[4.9,1.7],[6.3,.65],[8.4,2.35],[10.4,1.7]],t),O=[0,.75,0],P=[0,.75,h],Q=[0,-.75,0],L=q=>[q,-.75,0];
    const wall=seg(t,4.2,5.1)*o,oq=seg(t,1.2,2.1),pq=seg(t,2.9,3.8);
    K.area([[-2,-1.55,0],[2,-1.55,0],[2,1.55,0],[-2,1.55,0]].map(V),'soft',.95);K.line([V(L(0)),V(L(2))],'main','alt');
    K.area([[0,-1.35,0],[0,1.35,0],[0,1.35,2.55],[0,-1.35,2.55]].map(V),'pale',.15*wall);K.line([[0,-1.35,0],[0,1.35,0],[0,1.35,2.55],[0,-1.35,2.55]].map(V),'hair','pale',{close:true,a:.55*wall});
    K.line([V(L(-2)),V(L(0))],'main','alt',{butt:true});
    // 지나온 높이마다 남는 자취
    if(t>4.9)for(const q of[.65,1,1.35,2.05,2.35]){const seen=q<1.7?t>key([[.65,6.3],[1.7,4.9]],q):t>lerp(7.6,8.4,(q-1.7)/.65);if(seen)K.line([V([0,.75,q]),V(Q)],'hair','hot',{a:.55*o})}
    const sq=(p,a,b,c,w,al)=>{const n=.24,A=p.map((z,i)=>z+a[i]*n),B=A.map((z,i)=>z+b[i]*n),C=p.map((z,i)=>z+b[i]*n);K.line([A,B,C].map(V),w,c,{a:al})};
    const d=sqrt(2.25+h*h),QP=[0,1.5/d,h/d];
    sq(O,[0,0,1],[0,-1,0],'line','aux',.95);sq(Q,[-1,0,0],[0,1,0],'line','aux',seg(t,1.9,2.4)*o);
    K.line([V(P),V(O)],'main');if(oq>0)K.line([V(O),V([0,lerp(.75,-.75,oq),0])],'main','line',{a:o});
    if(pq*o>0)K.line([V(P),V(P.map((z,i)=>lerp(z,Q[i],pq)))],'hero','hot',{a:o});sq(Q,[1,0,0],QP,'hot','main',seg(t,3.6,4.1)*o);
    K.pulse(V(Q),(t-3.75)/.9);K.pulse(V(Q),(t-10.5)/.9);
    K.dot(V(O),'main','line');if(oq>.95)K.dot(V(Q),'main','line',{a:o});K.dot(V(P),'hero','hot');
    const p=V(P),q=V(Q),r=V(O),l=V(L(2));K.sym('P',p[0]-20*k,p[1]-4*k);K.sym('O',r[0]-16*k,r[1]+13*k);K.sym('Q',q[0]+5*k,q[1]+23*k,{a:seg(t,1.9,2.3)*o});K.sym('ℓ',l[0]+2*k,l[1]-17*k,{c:'alt'})});

add('projection','정사영','기울수록 짧아지는 그림자',12.2,[10,10],'빛이 바로 위에서 내려올 때 판을 세울수록 그림자가 좁아져요. 판의 넓이가 S이고 바닥과 이루는 각이 θ이면 그림자 넓이는 S cos θ예요. 기울지 않은 방향의 길이는 그대로예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,th=go(t,D,[[0,.12],[.7,.12],[5,1.38],[5.6,1.38],[8.6,.82]]),u=min(W/4.4,H/3.75),V=K.cam(.5,.5,u,W*.5,H*.66),L=2.1,x0=-1.05,w=.85,X=x0+L*cos(th),Z=L*sin(th);
  K.area([[-1.75,-1.45,0],[1.75,-1.45,0],[1.75,1.45,0],[-1.75,1.45,0]].map(V),'soft',.95);K.line([[x0,-w,0],[x0+L,-w,0],[x0+L,w,0],[x0,w,0]].map(V),'hair','line',{close:true,dash:[4,5],a:.8});
  K.area([[x0,-w,0],[X,-w,0],[X,w,0],[x0,w,0]].map(V),'hot',.9);for(const y of[-w,w])for(const s of[.5,1])K.line([V([x0+(X-x0)*s,y,Z*s+.0]),V([x0+(X-x0)*s,y,0])],'hair','line',{dash:[4,5],a:.75});
  const P=[[x0,-w,0],[X,-w,Z],[X,w,Z],[x0,w,0]].map(V);K.area(P,'pale',.42);K.line(P,'main','line',{close:true});
  const a=.55;K.line(range(21,i=>V([x0+a*cos(th*i/20),-w,a*sin(th*i/20)])),'main','alt');const l=V([x0+a*cos(th*.45),-w,a*sin(th*.45)]),lo=V([x0+a*.5,-w,0]);K.sym('θ',V([x0+.2,-w,0])[0]+17*k,V([x0+.2,-w,0])[1]+17*k,{c:'alt',a:clamp(th*4-.4)});K.line([V([x0,-w,0]),V([X,-w,0])],'hero','hot',{butt:true});K.dot(V([X,-w,Z]),'main','line');K.dot(V([X,-w,0]),'main','hot');
  for(let i=0;i<3;i++){const s=((t*.5+i/3)%1),x=-1.1+i*1.0,p=V([x,-w*.2,2.75-s*.5]),q=V([x,-w*.2,2.45-s*.5]);K.arrow(p,q,'aux','line',{a:.8*sin(PI*s)})}});

add('section','공간좌표와 내분점','축마다 같은 비로 나뉜다',12.8,8.2,'점 P가 선분 AB 위를 움직이면, 세 축에 내린 자리도 똑같은 비로 움직여요. P가 AB를 2:1로 나누면 x, y, z좌표도 각각 2:1로 나뉘어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),A=[.35,2.1,.35],B=[3,.4,2.15],s=go(t,D,[[0,.06],[.7,.06],[5.4,2/3],[9.4,2/3],[11,.94]]),P=mid(A,B,s),yaw=.62+.10*sin(t/D*TAU),u=min(W/4.95,H/4.55),V=K.cam(yaw,.42,u,W*(K.wide?.42:.36),H*(K.wide?.78:.72));
  // 축은 뒤쪽 모서리에서 뻗는다. y축은 보는 사람 쪽이 아니라 안쪽으로 간다
  const ax=[[3.35,0,0],[0,2.6,0],[0,0,2.55]],nm=['x','y','z'];K.area([[0,0,0],[3.35,0,0],[3.35,2.6,0],[0,2.6,0]].map(V),'soft',.7);ax.forEach((q,i)=>{K.arrow(V([0,0,0]),V(q),'aux','line');const p=V(q);K.sym(nm[i],p[0]+(i==1?6:10)*k,p[1]-(i?8:-10)*k,{size:18})});
  const on=(q,i)=>[0,1,2].map(j=>j==i?q[i]:0);for(let i=0;i<3;i++){const a=V(on(A,i)),b=V(on(B,i)),p=V(on(P,i));for(const[z,c,al]of[[A,'line',.35],[B,'line',.35],[P,'hot',.95]])K.line([V(z),V(on(z,i))],'hair',c,{dash:[4,5],a:al});K.line([a,p],'main','hot');K.line([p,b],'main','alt');K.dot(a,'aux','line');K.dot(b,'aux','line');K.dot(p,'main','hot')}
  K.line([V(A),V(P)],'hero','hot');K.line([V(P),V(B)],'hero','alt');K.dot(V(A),'main','line');K.dot(V(B),'main','line');K.dot(V(P),'hero','pale');K.pulse(V(P),(t-5.3)/.9);
  const a=V(A),b=V(B),n=seg(t,5.3,5.8)*(1-seg(t,9.3,9.7))*o,l=(m,z,c)=>{const q=mid(a,b,m);K.sym(z,q[0]-4*k,q[1]-17*k,{up:true,size:20,c,a:n})};l(1/3,'2','hot');l(5/6,'1','alt');K.sym('A',a[0]-6*k,a[1]-17*k);K.sym('B',b[0]+14*k,b[1]-9*k)});

add('sphere','구의 방정식','한 길이가 지나간 모든 곳',14,[12,12],'중심 C에서 길이가 r인 막대 끝을 모든 방향으로 돌리면 구가 돼요. x, y, z 방향으로 간 길이는 계속 바뀌지만, 세 길이의 제곱을 더하면 언제나 r²이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),R=1.6,u=min(W/3.7,H/3.65),V=K.cam(.55+.12*sin(t/D*TAU),.38,u,W/2,H/2),z=clamp((t-.6)/9.4),ez=.1,s=(z<ez?z*z/2/ez:z>1-ez?1-ez-(1-z)**2/2/ez:z-ez/2)/(1-ez),pos=q=>{const f=lerp(-1.42,1.42,q),l=-.6+q*TAU*7;return[R*cos(f)*cos(l),R*cos(f)*sin(l),R*sin(f)]},E=t>D-BACK?1:s,rest=q=>{const f=lerp(1.42,.62,q),l=-.6+TAU*7-.45*q;return[R*cos(f)*cos(l),R*cos(f)*sin(l),R*sin(f)]},down=seg(t,10.15,11.3),P=t>D-BACK?norm(mid(rest(1),pos(0),seg(t,D-BACK,D))).map(v=>v*R):down>0?rest(down):pos(s);
  K.area(range(91,i=>[W/2+R*u*cos(i/90*TAU),H/2+R*u*sin(i/90*TAU)]),'soft',.75);const n=Math.ceil(E*460);let run=[],front=null;const flush=()=>{if(run.length>1)K.line(run,front?'aux':'hair','pale',{a:(front?.85:.32)*o})};if(o>0)for(let i=0;i<=n;i++){const p=pos(min(E,i/460)),f=V.depth(p)>=0,q=V(p);if(f!==front){if(run.length)run.push(q);flush();run=[q];front=f}else run.push(q)}flush();K.ring([W/2,H/2],R*u,'aux','line',.7);
  const C=[0,0,0],a=[P[0],0,0],b=[P[0],P[1],0];K.line([C,a].map(V),'main','alt');K.line([a,b].map(V),'main','line');K.line([b,P].map(V),'main','pale',{dash:[2,5]});K.line([C,P].map(V),'hero','hot');K.dot(V(C),'main','line');K.dot(V(P),'hero','hot');const c=V(C),m=mid(c,V(P),.55),e=V(P),dl=hypot(e[0]-c[0],e[1]-c[1])||1,sg=e[0]>=c[0]?-1:1;K.sym('C',c[0]-14*k,c[1]+13*k);K.sym('r',m[0]+sg*abs(e[1]-c[1])/dl*15*k,m[1]-abs(e[0]-c[0])/dl*15*k,{c:'hot'})});

add('vectoradd','벡터와 연산','어느 길로 가도 같은 끝점',12.6,[10.4,10.4],'벡터는 시작점을 옮겨도 같은 벡터예요. a 끝에 b를 이어도, b 끝에 a를 이어도 도착하는 곳은 같아요. 처음에서 끝까지 곧장 그은 화살표가 두 벡터의 합이에요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),a=[2.5,.55],b=[.75,1.95],M=K.fit(-.35,3.7,-.35,2.95,{eq:true,pads:[14,12,18,14]}),O=[0,0],sum=[3.25,2.5],m1=go(t,D,[[0,0],[1,0],[2.9,1]]),m2=go(t,D,[[0,0],[4.8,0],[6.7,1]]),r=seg(t,3.1,4.3);
  K.area([O,a,sum,b].map(q=>M(...q)),'soft',.9*seg(t,6.5,7.2)*o);K.line([O,a].map(q=>M(...q)),'hair','line',{a:.5});
  K.arrow(M(...O),M(...a),'hero','line');K.arrow(M(...O),M(...b),'hero','alt');if(m1>0)K.arrow(M(...mul(a,m1)),M(...plus(mul(a,m1),b)),'main','alt',{a:.95});if(m2>0)K.arrow(M(...mul(b,m2)),M(...plus(mul(b,m2),a)),'main','line',{a:.95});
  if(r*o>0)K.arrow(M(...O),M(...mul(sum,r)),'hero','hot',{a:o});const walk=(T,A)=>{const s=(t-T)/1.5;if(s>0&&s<1){const e=ease(s)*2,p=e<1?mul(A,e):mid(A,sum,e-1);K.dot(M(...p),'hero','pale')}};walk(7.3,a);walk(8.9,b);K.pulse(M(...sum),(t-8.7)/.9);K.pulse(M(...sum),(t-10.3)/.9);K.dot(M(...O),'main','line');
  const L=(s,q,dx,dy,c,al=1)=>{const p=M(...q);K.sym(s,p[0]+dx*k,p[1]+dy*k,{c,a:al})};L('a',mul(a,.55),4,17,'line');L('b',mul(b,.55),-16,-3,'alt');L('a+b',mul(sum,.56),-26,-14,'hot',r*o)});

add('position','위치벡터와 성분','시작점을 원점으로 옮기면',12.4,[10,10],'화살표 AB를 방향과 길이 그대로 원점까지 밀어요. 그러면 끝점의 좌표가 그대로 벡터의 성분이 돼요. 끝점 B에서 시작점 A를 뺀 값과 같아요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),A=[1.3,2.05],d=[2.3,1.15],B=plus(A,d),M=K.fit(-.5,4.3,-.5,3.7,{eq:true,pads:[12,10,12,12]}),s=go(t,D,[[0,0],[1.6,0],[5,1]]),T=mul(A,1-s),E=plus(T,d),c=seg(t,5.3,6.4)*o,h=seg(t,6.4,7.4)*o;
  for(let i=1;i<=4;i++)K.line([M(i,M.bottom),M(i,M.top)],'hair','line',{a:.16});for(let i=1;i<=3;i++)K.line([M(M.left,i),M(M.right,i)],'hair','line',{a:.16});K.axis(M,0,.7);K.axisY(M,0,.7);
  if(s>0){K.line([M(...A),M(...T)],'hair','line',{dash:[4,5],a:.7});K.line([M(...B),M(...E)],'hair','line',{dash:[4,5],a:.7});K.arrow(M(...A),M(...B),'main','line',{a:.45})}
  if(c>0){K.bar(M(0,0),M(d[0]*c,0),'alt');}if(h>0)K.bar(M(d[0],0),M(d[0],d[1]*h),'pale');K.arrow(M(...T),M(...E),'hero','hot');K.dot(M(...A),'main','line');K.dot(M(...B),'main','line');K.dot(M(...T),'main','hot');K.pulse(M(0,0),(t-4.9)/.9);
  const a=M(...A),b=M(...B),e=M(...d);K.sym('A',a[0]-14*k,a[1]-10*k);K.sym('B',b[0]+15*k,b[1]-9*k);K.sym('O',M(0,0)[0]-13*k,M(0,0)[1]+14*k);K.sym('B−A',e[0]+24*k,e[1]-12*k,{c:'hot',size:18,a:h})});

add('dotproduct','벡터의 내적','그림자의 부호',13,[7.6,1.6],'b에서 a 위로 내린 그림자의 길이에 a의 길이를 곱하면 내적이에요. 두 벡터가 직각이면 그림자가 사라져 0이 되고, 더 벌어지면 반대쪽에 생겨 음수가 돼요.',function(K,t){
  const D=this.dur,{k}=K,th=go(t,D,[[0,.62],[.8,.62],[3.6,PI/2],[4.4,PI/2],[7.2,2.45],[8,2.45],[10.4,.62]]),a=2.5,b=2.05,M=K.fit(-2.35,3,-1.35,2.4,{eq:true,pads:[10,10,10,10]}),B=[b*cos(th),b*sin(th)],p=B[0],c=p>=0?'hot':'alt',O=M(0,0);
  K.line([M(M.left,0),M(M.right,0)],'hair','line',{a:.6});K.line(range(61,i=>M(b*cos(PI*i/60),b*sin(PI*i/60))),'hair','line',{a:.35});K.arrow(O,M(a,0),'hero','line');if(abs(p)>.02)K.line([M(0,-.0),M(p,0)],9,c,{butt:true});K.line([M(...B),M(p,0)],'aux','line',{dash:[4,5]});if(abs(p)>.25)K.right(M(p,0),[-p,0],[0,-1],9,'line');else if(abs(p)<.02)K.right(O,[1,0],[0,-1],11,'pale');
  K.line(range(31,i=>M(.42*cos(th*i/30),.42*sin(th*i/30))),'aux','pale');K.arrow(O,M(...B),'hero','pale');K.dot(O,'main','line');K.pulse(O,(t-3.6)/.9,'line');K.pulse(O,(t-9.05)/.9,'line');
  const y=-.98,u=2.1/2.1;K.line([M(0,y-.2),M(0,y+.2)],'aux','line');K.line([M(M.left,y),M(M.right,y)],'hair','line',{a:.4});if(abs(p)>.01)K.line([M(0,y),M(p*u*1.2,y)],15,c,{butt:true});const z=M(...B);K.sym('b',z[0]+14*k*cos(th),z[1]-15*k*sin(th));K.sym('a',M(a,0)[0]+2*k,O[1]-16*k);K.sym(abs(p)<.02?'0':p>0?'+':'−',M(p*u*1.2,y)[0]+(p>=0?14:-14)*k,M(0,y)[1],{up:true,size:23,c:abs(p)<.02?'line':c});K.sym('a·b',M(M.left,0)[0]+27*k,M(0,y)[1]-14*k,{size:18,a:p<-.9?0:1})});

add('vectorline','벡터로 나타낸 직선','한 점에서 같은 걸음으로',12.8,[10.2,10.2],'점 A에서 방향벡터 u를 t배만큼 간 곳이 P예요. t를 바꾸면 P가 움직이고, t가 음수이면 반대쪽으로 가요. 이렇게 갈 수 있는 모든 곳이 직선 하나예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),A=[-.55,1.15],u=[1,.42],M=K.fit(-2.35,3.75,-.6,3.1,{eq:true,pads:[8,10,8,12]}),s=go(t,D,[[0,0],[.7,0],[2.2,1],[2.6,1],[3.6,2],[4,2],[5.6,3.6],[8.6,-1.5],[9.6,-1.5]]),hi=t>D-BACK?3.6:t<5.6?s:3.6,lo=t>D-BACK?-1.5:min(0,s),X=q=>M(A[0]+u[0]*q,A[1]+u[1]*q),O=M(0,0);
  K.line([X(-1.75),X(4.1)],'hair','line',{a:.3});K.line([X(lo),X(hi)],'main','line',{a:.95*o});for(let i=-1;i<=3;i++)if(i<=hi+.001&&i>=lo-.001)K.dot(X(i),'aux','line',{a:i?o:1});K.arrow(O,X(0),'main','pale');K.arrow(O,X(s),'main','pale',{a:.85*seg(t,.7,1.2)*o});
  if(abs(s)>.03)K.arrow(X(0),X(s),'hero',s>0?'hot':'alt');K.dot(O,'main','line');K.dot(X(0),'main','line');K.dot(X(s),'hero',s<-.02?'alt':'hot');
  const a=X(0),p=X(s);K.sym('A',a[0]-6*k,a[1]-18*k,{a:s<-.05&&s>-.6?.3:1});K.sym('O',O[0]+2*k,O[1]+17*k);K.sym('P',p[0]+4*k,p[1]-20*k,{c:s<-.02?'alt':'hot',a:clamp(abs(s)*3-.4)});K.sym('t = '+(s<0?'−':'')+abs(s).toFixed(1),W-14*k,H-20*k,{size:20,al:'right',up:true})});

add('vectorplane','벡터로 나타낸 평면과 구','수직인 방향을 모두 모으면',12.8,[10.2,10.2],'점 P에서 법선벡터 n과 수직인 화살표를 한 바퀴 돌리면 평면이 쓸려 나와요. 평면 위의 점 X는 모두 n과 PX의 내적이 0이라는 한 조건으로 나타낼 수 있어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),n=norm([-.22,-.34,1]),e=norm(cross([0,1,0],n)),f=cross(n,e),u=min(W/4.5,H/4),V=K.cam(.35+.2*sin(t/D*TAU),.4,u,W*.5,H*.59),th=t>D-BACK?0:TAU*key([[.9,0],[7.2,1]],t),r=t>D-BACK?1.45:key([[0,1.45],[7.8,1.45],[8.7,.8],[9.7,1.7],[10.7,1.45]],t),th2=t>7.8&&t<=D-BACK?TAU*key([[7.8,0],[10.7,1]],t):0,at=(q,R)=>plus(mul(e,R*cos(q)),mul(f,R*sin(q))),X=at(.4+th+th2,r),full=t>D-BACK?TAU:th;
  const sqr=seg(t,6.9,7.8)*o,Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>plus(mul(e,a*1.72),mul(f,b*1.42)));K.area(Q.map(V),'soft',.95*sqr);K.line(Q.map(V),'aux','line',{close:true,a:.6*sqr});if(full>.02)K.area([[0,0,0],...range(81,i=>at(.4+full*i/80,1.45))].map(V),'pale',.26*o);
  for(let i=0;i<24;i++)if(i/24*TAU<full)K.line([V([0,0,0]),V(at(.4+i/24*TAU,1.45))],'hair','pale',{a:.35*o});if(t>7.8&&o>0)K.line(range(81,i=>{const T=lerp(7.8,min(t,10.7),i/80);return V(at(.4+TAU+TAU*key([[7.8,0],[10.7,1]],T),key([[7.8,1.45],[8.7,.8],[9.7,1.7],[10.7,1.45]],T)))}),'aux','hot',{a:.8*o});
  sq3(K,V,[0,0,0],n,norm(X),'line','aux',1,.22);K.arrow(V([0,0,0]),V(mul(n,1.75)),'hero','alt');K.arrow(V([0,0,0]),V(X),'hero','hot');K.dot(V([0,0,0]),'main','line');const p=V([0,0,0]),x=V(X),m=V(mul(n,1.75));K.dot(x,'main','hot');K.sym('P',p[0]-14*k,p[1]+13*k);K.sym('X',x[0]+(x[0]>p[0]?17:-17)*k,x[1]-7*k,{c:'hot'});K.sym('n',m[0]+15*k,m[1]+3*k,{c:'alt'})});

export default S;
