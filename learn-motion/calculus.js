// 미적분Ⅰ 25개 단원의 장면
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,log,hypot,atan2,clamp,ease,out,lerp,key,range,plot,seg,fade,go,mid,root,LINE,BACK} from './kit.js';
const S=[],add=(id,unit,title,dur,still,note,draw)=>S.push({id,subject:'calculus',unit,title,dur,still:still[0]??still,poster:still[1]??still,note,draw});

add('limit','극한','다가가는 곳을 본다',12.4,[6.6,2.4],'x가 a에 양쪽에서 다가가면 함숫값은 한 높이 L로 모여요. 그 자리가 비어 있거나 f(a)가 다른 곳에 찍혀 있어도 극한은 그대로예요.',function(K,t){
  const D=this.dur,{k,W}=K,o=fade(t,D),f=x=>.9+.55*x+.3*x*x,a=.9,L=f(a),M=K.fit(-1.7,3.1,-.25,4.1,{pads:[34,18,16,24]}),d=t>D-BACK?lerp(.012,1.75,seg(t,D-BACK,D)):1.75*exp(-5*key([[0,0],[.6,0],[5.8,1]],t));
  K.axis(M);K.axisY(M,-1.7+.0);const l=a-d,r=a+d;
  K.area([M(M.left,f(l)),M(M.right,f(l)),M(M.right,f(r)),M(M.left,f(r))],'soft',.55);K.level(M,f(l),M.left,l,'hot');K.level(M,f(r),r,M.left,'alt');
  K.fn(M,f,-1.5,a);K.fn(M,f,a,2.5);K.drop(M,a,L,0,'line',.6);
  const v=go(t,D,[[0,3.6],[7,3.6],[8.2,.75],[8.7,.75],[9.9,3.0]]);K.dot(M(a,v),'main','line');
  K.line([M(l,0),M(a-.012,0)],'main','hot');K.line([M(r,0),M(a+.012,0)],'main','alt');K.dot(M(l,0),'aux','hot',{halo:null});K.dot(M(r,0),'aux','alt',{halo:null});
  K.dot(M(l,f(l)),'hero','hot');K.dot(M(r,f(r)),'hero','alt');const n=seg(t,5.3,5.9)*o;K.hole(M(a,L),'main','line','main');K.pulse(M(a,L),(t-5.8)/.9);
  K.sym('a',M(a,0)[0],M(a,0)[1]+15*k);K.sym('L',M(-1.7,L)[0]-15*k,M(0,L)[1],{a:n});K.sym('f(a)',M(a,v)[0]+30*k,M(a,v)[1],{size:18});K.sym('f',M(2.5,f(2.5))[0]+14*k,M(0,f(2.5))[1]+6*k)});

add('ratio0','함수의 극한값','0에 가까워도 비는 남는다',12.6,[10,2.5],'x가 1에 다가가면 분자 x²−1과 분모 x−1은 둘 다 0으로 줄어요. 분모의 길이가 1이 되도록 똑같이 확대해 보면, 분자의 길이는 2에 다가가요. 그 비가 극한값이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,d=t>D-BACK?lerp(.004,.9,seg(t,D-BACK,D)):.9*exp(-5.4*key([[0,0],[1,0],[8.4,1]],t)),x0=(K.small?14:58)*k,U=(W-x0-16*k)/2.95,y=[H*.17,H*.29,H*.63,H*.77],n=2+d,bar=(j,len,c)=>K.line([[x0,y[j]],[x0+len*U,y[j]]],13,c,{butt:true});
  K.line([[x0,H*.09],[x0,H*.37]],'aux','line',{a:.6});K.line([[x0,H*.53],[x0,H*.87]],'aux','line',{a:.6});
  K.area([[x0,y[1]+9*k],[x0+d*n*U,y[1]+9*k],[x0+n*U,y[2]-9*k],[x0,y[2]-9*k]],'soft',.6);K.line([[x0+d*n*U,y[1]+9*k],[x0+n*U,y[2]-9*k]],'hair','line',{a:.7});
  bar(0,d*n,'hot');bar(1,d,'line');bar(2,n,'hot');bar(3,1,'line');
  for(const j of[1,2])K.line([[x0+j*U,H*.53],[x0+j*U,H*.87]],'hair','line',{dash:[4,5],a:.8});K.sym('1',x0+U,H*.93,{up:true});K.sym('2',x0+2*U,H*.93,{up:true,size:23});
  K.pulse([x0+2*U,y[2]],(t-8.2)/.9,'line');K.sym('x²−1',x0-30*k,y[0],{size:17});K.sym('x−1',x0-30*k,y[1],{size:17})});

add('lhopital','로피탈 정리','확대하면 직선이 된다',12.8,[10.4,2.6],'f와 g가 한 점에서 함께 0이 될 때 그 점을 계속 확대하면 두 곡선은 접선과 겹쳐요. 그래서 높이의 비가 기울기의 비와 같아져요. 여기서는 f의 높이가 g의 두 배로 다가가요. 교육과정 밖의 검산 도구예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,z=exp(go(t,D,[[0,0],[1,0],[7.6,3.6]])),M=K.fit(-1.3,1.75,-1.9,2.6,{pad:16}),f=h=>2*h+1.05*h*h-.7*h**3,g=h=>h-.62*h*h+.25*h**3,F=x=>z*f(x/z),G=x=>z*g(x/z),q=1.05,far=seg(t,7.4,8.2)*fade(t,D);
  for(let j=-2;j<8;j++){const s=2**j*2/z*1;const e=2**(j)*z*.05;if(e>.12&&e<3.4){const al=clamp((e-.12)*2)*.28;K.box(M(-e,e),M(e,-e),'hair','line',{a:al})}}
  K.axis(M);K.clip(0,0,W,H,()=>{K.fn(M,x=>2*x,M.left,M.right,'aux','hot',{dash:[2,6],a:.8});K.fn(M,x=>x,M.left,M.right,'aux','alt',{dash:[2,6],a:.9});K.fn(M,F,M.left,M.right,'hero','hot');K.fn(M,G,M.left,M.right,'hero','alt')});
  const w=5*k,A=M(q,0),y1=M(q,F(q)),y2=M(q,G(q));K.line([[A[0]-w,A[1]],[A[0]-w,y1[1]]],'hero','hot',{butt:true});K.line([[A[0]+w,A[1]],[A[0]+w,y2[1]]],'hero','alt',{butt:true});
  const u=(y2[1]-A[1]);for(const j of[1,2])K.line([[A[0]-w-9*k,A[1]+u*j],[A[0]-w+3*k,A[1]+u*j]],'aux','line',{a:far});K.sym('2',A[0]-w-20*k,A[1]+u*2,{up:true,a:far});K.sym('1',A[0]-w-20*k,A[1]+u,{up:true,a:far});
  K.dot(M(0,0),'hero','line');K.sym('f',M(.62,0)[0]-17*k,M(0,F(.62))[1]-8*k,{c:'hot'});K.sym('g',M(1.5,0)[0],M(0,G(1.5))[1]+20*k,{c:'alt'})});

add('continuity','연속','끊긴 곳을 메우면',12.6,11,'점이 곡선을 따라가다 a에서 튀어 오르면 끊긴 거예요. 함숫값 f(a)가 극한값 자리로 내려와 구멍을 메우면, 한 번도 떼지 않고 끝까지 그을 수 있어요.',function(K,t){
  const D=this.dur,{k}=K,o=fade(t,D),f=x=>.16*x**3-.75*x+1.7,a=.7,L=f(a),M=K.fit(-2.5,2.75,-.2,3.3,{pads:[18,20,18,28]}),v=go(t,D,[[0,2.75],[4.9,2.75],[5.8,L]]),hop=t>1.9&&t<2.9?1:0;
  const x=t<4.6?key([[0,-2.3],[.5,-2.3],[1.9,a],[2.9,a],[4.4,2.6]],t):t>D-BACK?lerp(2.6,-2.3,seg(t,D-BACK,D)):key([[4.6,2.6],[5.6,-2.3],[6.9,-2.3],[10.2,2.6]],t),y=abs(x-a)<.004?lerp(L,v,t<4.6?min(out((t-1.9)/.3),1-seg(t,2.6,2.9)):1):f(x);
  K.axis(M);K.fn(M,f,-2.4,a);K.fn(M,f,a,2.7);K.drop(M,a,max(L,v),0);if(t>6.9&&o>0)K.fn(M,f,-2.4,t>D-BACK?2.7:x+.02,'hero','hot',{a:o});
  if(v>L+.02||t<5.8)K.hole(M(a,L),'main','line','main');K.dot(M(a,v),'main',t>6.9&&x>=a?'hot':'line');K.pulse(M(a,L),(t-5.75)/.9);K.pulse(M(a,2.75),(t-2.05)/.8,'alt');
  K.dot(M(x,y),'hero','hot');K.sym('a',M(a,0)[0],M(a,0)[1]+15*k);K.sym('f(a)',M(a,v)[0]+36*k,M(a,v)[1]-3*k,{size:18,a:1-seg(t,5.1,5.7)+(1-o)})});

const cub=x=>x*x*x/3-x;
add('extreme','최대·최소 정리','닫힌 구간이면 반드시 닿는다',12.8,5.6,'위에서 내려온 선은 가장 높은 점에, 아래에서 올라온 선은 가장 낮은 점에 닿아요. 그런데 끝점 b를 빼면, 점이 아무리 b에 다가가도 더 높은 점이 또 있어서 최댓값이 사라져요.',function(K,t){
  const D=this.dur,{k,W}=K,o=fade(t,D),a=-1.7,b=2.2,M=K.fit(-2.2,2.75,-1.75,2.35,{pads:[18,14,18,20]}),hi=go(t,D,[[0,2.2],[.5,2.2],[2.4,cub(b)]]),lo=go(t,D,[[0,-1.6],[2.7,-1.6],[4.4,cub(1)]]),open=seg(t,6.4,6.9)*o;
  K.area([M(a,-1.75),M(b,-1.75),M(b,2.35),M(a,2.35)],'soft',.45);K.axis(M);for(const x of[a,b])K.line([M(x,-1.75),M(x,2.35)],'hair','line',{a:.6});
  K.fn(M,cub,a,b);K.line([M(M.left,lo),M(M.right,lo)],'main','alt');const d=1.1*exp(-4.6*clamp((t-7.2)/3.6)),x=b-d,h=open>0&&t<=D-BACK?lerp(hi,cub(x),seg(t,6.9,7.3)):hi;
  K.line([M(M.left,h),M(M.right,h)],'main','hot',{a:1});if(t>7.2)for(const q of[1.1,.7,.42,.24,.12])if(d<=q)K.level(M,cub(b-q),b-q,M.right,'hot',.5*o);
  K.dot(M(a,cub(a)),'main','line');K.dot(M(1,cub(1)),'main','alt',{a:t>4.3?o:0});if(open>.5)K.hole(M(b,cub(b)),'main','line','main');else K.dot(M(b,cub(b)),'main',t>2.3&&o>.5?'hot':'line');
  if(t>7&&o>0)K.dot(M(x,cub(x)),'main','hot',{a:o*seg(t,7,7.3),scale:lerp(1,.62,seg(t,9,10.6))});K.pulse(M(b,cub(b)),(t-2.35)/.9);K.pulse(M(1,cub(1)),(t-4.35)/.9,'alt');K.pulse(M(b,cub(b)),(t-6.6)/.8,'line');
  K.sym('a',M(a,0)[0]-11*k,M(0,0)[1]+15*k);K.sym('b',M(b,0)[0]+12*k,M(0,0)[1]+15*k)});

add('ivt','사잇값 정리','그 사이 높이는 모두 지난다',12.2,8.4,'곡선이 a에서 b까지 이어져 있으면, f(a)와 f(b) 사이의 어떤 높이 k를 골라도 곡선과 만나요. 만나는 자리 c는 하나일 수도, 여럿일 수도 있어요.',function(K,t){
  const D=this.dur,{k}=K,a=-2.05,b=2.25,ya=cub(a),yb=cub(b),M=K.fit(-2.6,2.8,-1.75,1.9,{pads:[24,14,16,16]}),y=go(t,D,[[0,ya],[.7,ya],[3.2,.35],[3.9,.35],[6.4,yb],[7,yb],[9.2,-.2]]),r=root(x=>cub(x)-y,a,b);
  K.area([M(M.left,ya),M(M.right,ya),M(M.right,yb),M(M.left,yb)],'soft',.6);K.axis(M);K.level(M,ya,M.left,M.right);K.level(M,yb,M.left,M.right);
  K.fn(M,cub,a,b);K.line([M(M.left,y),M(M.right,y)],'main','hot');for(const x of r){K.line([M(x,y),M(x,0)],'aux','hot',{a:.8,dash:[3,5]});K.dot(M(x,0),'aux','hot');K.dot(M(x,y),'main','hot')}
  K.dot(M(a,ya),'main','line');K.dot(M(b,yb),'main','line');K.sym('f(a)',M(a,ya)[0]+34*k,M(0,ya)[1]+14*k,{size:17});K.sym('f(b)',M(b,yb)[0]-8*k,M(0,yb)[1]-15*k,{size:17});K.sym('k',M(M.right,0)[0]-13*k,M(0,y)[1]-13*k,{c:'hot'});if(r.length)K.sym('c',M(r.at(-1),0)[0]+13*k,M(0,0)[1]+(y>0?14:-14)*k,{c:'hot',size:19})});

add('differentiable','미분가능성','확대했을 때 펴지는가',12.4,[10,10],'한 점을 끝없이 확대해 봐요. 왼쪽은 점점 펴져서 직선 하나가 되고, 그 직선이 접선이에요. 오른쪽은 아무리 확대해도 꺾인 채라 접선을 하나로 정할 수 없어요.',function(K,t){
  const D=this.dur,{k,W,H,g}=K,z=exp(go(t,D,[[0,0],[.9,0],[7.8,3.9]])),wide=K.wide,R=wide?min(H*.42,W*.225):min(W*.36,H*.225),c=wide?[[W*.27,H*.5],[W*.73,H*.5]]:[[W*.5,H*.255],[W*.5,H*.745]],end=seg(t,7.9,8.7)*fade(t,D),F=[h=>-.45*h-.95*h*h,h=>h<0?.85*h:-1.15*h+.0*h];
  const f=[h=>F[0](h),h=>h<0?.85*h+.55*h*h:-1.15*h+.4*h*h];
  c.forEach((p,i)=>{K.area(range(73,q=>[p[0]+R*cos(q/72*TAU),p[1]+R*sin(q/72*TAU)]),'soft',.9);g.save();g.beginPath();g.arc(p[0],p[1],R,0,TAU);g.clip();
    for(let j=0;j<12;j++){const e=2**j*z*.012;if(e>.1&&e<1.6)K.box([p[0]-e*R,p[1]-e*R],[p[0]+e*R,p[1]+e*R],'hair','line',{a:clamp((e-.1)*3)*.35})}
    const P=x=>[p[0]+x*R,p[1]-z*f[i](x*1.15/z)/1.15*R];K.line(range(121,q=>P(-1+q/60)),'hero','line');
    if(i==0)K.line([[p[0]-R*(end),p[1]-.45*R*end],[p[0]+R*end,p[1]+.45*R*end]],'main','hot',{a:end>0?1:0});else if(end>0){K.line([p,[p[0]+R*.95*end,p[1]-.85*R*.95*end]],'aux','hot',{dash:[2,6]});K.line([p,[p[0]-R*.8*end,p[1]-1.15*R*.8*end]],'aux','alt',{dash:[2,6]})}
    g.restore();K.ring(p,R,'main','line');K.dot(p,'hero',i?'alt':'hot')})});

add('secant','미분계수계산','할선이 접선이 될 때까지',12.6,[10,2.7],'P는 그대로 두고 Q만 다가오게 하면 할선 PQ가 돌아요. 오른쪽으로 간 길이 h가 0에 가까워질 때 기울기 2+h는 2로 모이고, 그 값이 x=1에서의 미분계수예요.',function(K,t){
  const D=this.dur,{k,W}=K,o=fade(t,D),h=t>D-BACK?lerp(.004,1.55,seg(t,D-BACK,D)):1.55*exp(-5.8*key([[0,0],[.8,0],[7.6,1]],t)),f=x=>x*x,M=K.fit(-.95,3.25,-1.5,7.4,{pads:[14,12,14,20]}),s=2+h;
  K.axis(M);K.clip(0,0,W,K.H,()=>{for(const q of[1.55,1,.6,.3,.12])if(h<=q)K.line([M(-.9,1+(2+q)*-1.9),M(3.2,1+(2+q)*2.2)],'hair','hot',{a:.55*o});K.fn(M,f,-.9,2.72);K.line([M(-.9,1-s*1.9),M(3.2,1+s*2.2)],'main','hot')});
  const P=M(1,1),Q=M(1+h,f(1+h)),C=M(1+h,1);K.line([P,C],'aux','line',{dash:[2,5]});K.line([C,Q],'aux','line',{dash:[2,5]});K.drop(M,1,1,0);K.dot(Q,'main','line',{scale:lerp(1,.75,seg(t,4,7))});K.dot(P,'hero','hot');K.pulse(P,(t-7.5)/.9);
  K.sym('P',P[0]-15*k,P[1]-11*k);K.sym('Q',Q[0]+17*k,Q[1]+3*k,{a:clamp(h*3)});K.sym('h',(P[0]+C[0])/2,P[1]+14*k,{a:clamp(h*3-.6)});K.sym('1',M(1,0)[0],M(0,0)[1]+14*k,{up:true,size:17});
  const x=M(-.75,0)[0],y=M(0,6.4)[1];K.sym('기울기',x,y,{word:true,size:14,al:'left'});K.sym((2+h).toFixed(2),x,y+25*k,{up:true,size:27,al:'left',c:'hot'})});

add('derivative','도함수와 미분법','기울기를 높이로 옮기면',12.6,10.6,'오른쪽으로 1만큼 갈 때 접선이 오르내린 길이가 기울기예요. 그 막대를 아래에 그대로 세워 이으면 도함수가 돼요. 막대가 0이 되는 두 순간에 곡선은 극대와 극소를 지나요.',function(K,t){const D=this.dur,{W,H,k}=K,f=cub,df=x=>x*x-1,a=-1.45,b=1.45,o=fade(t,D);
    const v=(H-30*k)/5.2,u=min((W-44*k)/4.5,v*2.6),cx=W/2-.3*u-4*k,y1=15*k+1.6*v,y2=H-17*k-1.2*v;
    const A=(x,y)=>[cx+x*u,y1-y*v],B=(x,y)=>[cx+x*u,y2-y*v];
    const x=t>D-BACK?lerp(b,a,seg(t,D-BACK,D)):key([[0,a],[.8,a],[3.2,-1],[3.7,-1],[6.7,1],[7.2,1],[9.2,b]],t),s=df(x),y=f(x),end=seg(t,9.3,10)*o,c=s>=0?'hot':'alt';
    K.line([[cx-1.9*u,y1],[cx+2.5*u,y1]],'aux','line',{a:.38});K.line([[cx-1.9*u,y2],[cx+2.5*u,y2]],'aux','line',{a:.6});
    // 두 그림을 잇는 세로줄. 기울기가 0인 자리
    for(const[q,at]of[[-1,3.2],[1,6.7]]){const n=seg(t,at-.1,at+.5)*o;K.line([A(q,f(q)),mid(A(q,f(q)),B(q,0),n)],'hair','line',{a:.75*(n>0),dash:[4,5]})}
    // 원래 곡선. 끝나면 오르는 곳과 내리는 곳이 도함수의 부호와 같은 색이 된다
    const C=(p,q)=>plot(f,p,q,70).map(z=>A(...z));K.clip(0,0,W,y1+1.2*v,()=>{K.line(C(-1.98,2.22),'hero','line');if(end>0){K.line(C(-1.98,-1),'hero','hot',{a:end});K.line(C(1,2.22),'hero','hot',{a:end});K.line(C(-1,1),'hero','alt',{a:end})}});
    // 도함수의 자취
    const tr=t>D-BACK?b:x;if(tr>a){const part=(p,q,cc)=>{if(q>p){const w=plot(df,p,q,50);K.area([B(p,0),...w.map(z=>B(...z)),B(q,0)],cc,.20*o);K.line(w.map(z=>B(...z)),'main',cc,{a:o})}};part(a,min(tr,-1),'hot');part(-1,min(tr,1),'alt');part(1,tr,'hot')}
    // 접선과 막대
    const m=1-end*.75;K.line([A(x-.75,y-.75*s),A(x+1,y+s)],'main',c,{a:m});K.line([A(x,y),A(x+1,y)],'aux','pale',{a:.75*m,dash:[2,5]});
    K.line([A(x+1,y),A(x+1,y+s)],'hero',c,{butt:abs(s*v)<LINE.hero*k,a:m});K.line([B(x,0),B(x,s)],'hero',c,{butt:abs(s*v)<LINE.hero*k});
    K.pulse(A(-1,f(-1)),(t-3.2)/.9,'line');K.pulse(B(-1,0),(t-3.35)/.9,'line');K.pulse(A(1,f(1)),(t-6.7)/.9,'line');K.pulse(B(1,0),(t-6.85)/.9,'line');
    K.dot(A(x,y),'hero','pale');K.dot(B(x,s),'main',c);
    K.sym('1',A(x+.5,y)[0],A(x+.5,y)[1]+(s>=0?13:-13)*k,{up:true,size:16,a:.9*m*clamp(1-end*3)*clamp((abs(s)-.35)*5)});
    K.sym('f',cx+2.22*u+15*k,A(0,f(2.22))[1]+4*k);{const p=[cx+2.28*u,y2-17*k];K.sym('f',...p);if(!K.small)K.line([[p[0]+12*k,p[1]-12*k],[p[0]+9.5*k,p[1]-5*k]],'aux','line')}});

add('product','곱의 미분법','늘어난 넓이를 나누어 보면',13,[10.4,2.9],'가로 f와 세로 g가 함께 자라면 넓이는 세 조각만큼 늘어요. 늘어난 넓이를 h로 나눈 아래 막대에서 귀퉁이 조각은 h와 함께 0으로 사라지고, f′g와 fg′ 두 조각만 남아요.',function(K,t){
  const D=this.dur,{k,W,H}=K,h=go(t,D,[[0,.012],[.5,.012],[2.4,.6],[3.4,.6],[8.6,.012]]),F=2.5,G=1.5,df=1.5,dg=1,wide=K.wide,B=wide?[0,0,W*.62,H]:[0,0,W,H*.62],M=K.fit(0,F+.95,0,G+.65,{eq:true,box:B,pads:[34,18,8,26]}),x=F+df*h,y=G+dg*h,big=clamp(h*20-.24);
  K.rect(M(0,0),M(F,G),'soft');K.rect(M(F,0),M(x,G),'hot');K.rect(M(0,G),M(F,y),'alt');K.rect(M(F,G),M(x,y),'pale');K.box(M(0,0),M(F,G),'main');K.box(M(0,0),M(x,y),'aux','line',{a:big});
  K.sym('f',M(F/2,0)[0],M(0,0)[1]+15*k);K.sym('g',M(0,0)[0]-16*k,M(0,G/2)[1]);
  const parts=[[df*G,'hot','f ′g'],[F*dg,'alt','f g′'],[df*dg*h,'pale','']],sum=df*G+F*dg+df*dg*.62;
  if(wide){const x0=W*.72,w=min(W*.09,46*k),y0=H-24*k,u=(H-48*k)/sum;let e=0;for(const[a,c,l]of parts){K.rect([x0,y0-e*u],[x0+w,y0-(e+a)*u],c);if(l)K.sym(l,x0+w+12*k,y0-(e+a/2)*u,{al:'left',size:20});e+=a}K.line([[x0-8*k,y0],[x0+w+8*k,y0]],'aux')}
  else{const x0=24*k,y0=H*.83,w=26*k,u=(W-48*k)/sum;let e=0;for(const[a,c,l]of parts){K.rect([x0+e*u,y0-w/2],[x0+(e+a)*u,y0+w/2],c);if(l)K.sym(l,x0+(e+a/2)*u,y0+w/2+16*k,{size:20});e+=a}K.line([[x0,y0-w/2-7*k],[x0,y0+w/2+7*k]],'aux')}
  const p=M(F,G);K.pulse(p,(t-8.5)/.9,'line')});

add('tangentline','접선의 방정식','점 하나, 기울기 하나',13,11.2,'접점 (a, f(a))를 잡고 오른쪽으로 1, 위로 f′(a)만큼 가면 접선이 정해져요. 접점을 옮기며 접선을 모두 남기면, 직선들만으로 원래 곡선의 모양이 드러나요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),f=x=>.42*x*x,d=x=>.84*x,M=K.fit(-2.9,2.9,-1.6,3.6,{pads:[8,12,8,12]}),a=go(t,D,[[0,-1.9],[3.4,-1.9],[9.8,2.1]]),st=t>D-BACK||t<3.4?0:1,s=d(a);
  K.axis(M);const L=x=>[M(M.left,f(x)+d(x)*(M.left-x)),M(M.right,f(x)+d(x)*(M.right-x))];
  K.clip(0,0,W,H,()=>{if(t>3.4)for(let i=0;i<=16;i++){const q=-1.9+i*.25;if(q<=a+1e-6||t>9.8)K.line(L(q),'hair','hot',{a:.7*o})}K.fn(M,f,-2.8,2.8,'hero','line',{a:1-.8*seg(t,9.8,10.6)*o});const e=seg(t,2,3);if(t>D-BACK||e>=1)K.line(L(a),'main','hot');else if(e>0){const[p,q]=L(a),P=M(a,f(a));K.line([mid(P,p,e),mid(P,q,e)],'main','hot')}});
  const P=M(a,f(a)),u=seg(t,.5,1.1),v=seg(t,1.1,1.8),al=t<3.4?1:clamp(1-seg(t,9.6,10));K.line([P,M(a+u,f(a))],'main','line',{a:.9*al*o});if(v>0)K.bar(M(a+1,f(a)),M(a+1,f(a)+s*v),s>=0?'hot':'alt',al*o);
  K.drop(M,a,f(a),0);K.dot(P,'hero','pale');K.sym('1',M(a+.5,0)[0],P[1]+(s>0?14:-14)*k,{up:true,size:17,a:al*u*o*clamp(abs(s)*5-.6)});K.sym('a',M(a,0)[0],M(0,0)[1]+14*k)});

add('mvt','평균값 정리','현과 나란한 접선',12.8,9.6,'A와 B를 이은 직선을 기울기를 지키며 밀어 올리면, 곡선을 떠나기 직전에 딱 한 점에서 스쳐요. 그 순간의 직선이 접선이라, 평균 변화율과 순간 변화율이 같은 c가 반드시 있어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),a=-1.85,b=2.1,fa=cub(a),m=(cub(b)-fa)/(b-a),r=sqrt(1+m),c0=fa-m*a,c1=cub(-r)+m*r,c2=cub(r)-m*r,M=K.fit(-2.4,2.6,-1.6,1.9,{pads:[14,12,14,14]}),c=go(t,D,[[0,c0],[1,c0],[3.6,c1],[4.6,c1],[8,c2]]),L=q=>[M(M.left,m*M.left+q),M(M.right,m*M.right+q)];
  K.axis(M);K.fn(M,cub,-2.25,2.45);K.line([M(a,fa),M(b,cub(b))],'main','alt');for(const[q,at,x]of[[c1,3.5,-r],[c2,7.9,r]])if(t>at&&o>0){K.line(L(q),'aux','hot',{a:.75*o});K.drop(M,x,cub(x),0,'hot',.9*o)}
  K.line(L(c),'main','hot');for(const x of root(x=>cub(x)-m*x-c,-2.25,2.45))if(abs(abs(x)-r)>.06&&abs(c-c0)>.02)K.dot(M(x,cub(x)),'aux','hot');
  for(const[at,x]of[[3.5,-r],[7.9,r]]){if(t>at&&o>0){K.dot(M(x,cub(x)),'hero','hot',{a:o});K.sym('c',M(x,0)[0]+(x<0?-1:1)*0,M(0,0)[1]+(x<0?15:-15)*k,{c:'hot',a:o})}K.pulse(M(x,cub(x)),(t-at)/.9)}
  K.dot(M(a,fa),'main','alt');K.dot(M(b,cub(b)),'main','alt');K.sym('A',M(a,fa)[0]-10*k,M(a,fa)[1]-16*k);K.sym('B',M(b,cub(b))[0]+17*k,M(0,cub(b))[1]+9*k)});

add('monotone','함수의 증가·감소','오르막과 내리막',11.8,9.6,'점이 오른쪽으로 갈 때 높이도 함께 올라가면 증가, 내려가면 감소예요. 접선의 기울기가 양수인 구간과 음수인 구간이 오르막과 내리막을 그대로 나눠요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-2.35,2.75,-2.2,1.75,{pads:[12,14,14,16]}),a=-2.05,b=2.15,x=go(t,D,[[0,a],[.6,a],[3,-1],[3.5,-1],[6.2,1],[6.7,1],[8.8,b]]),y=cub(x),s=x*x-1,X=t>D-BACK?b:x,c=abs(s)<.01?'pale':s>0?'hot':'alt',gx=2.6,yy=-1.75,wd=8;
  K.line([M(a,yy),M(b,yy)],'aux','line',{a:.5});K.fn(M,cub,-2.2,2.3);
  for(const[p,q,cc]of[[a,-1,'hot'],[-1,1,'alt'],[1,b,'hot']])if(X>p){const e=min(X,q);K.fn(M,cub,p,e,'hero',cc,{a:o});K.line([M(p,yy),M(e,yy)],wd,cc,{a:o,butt:true});const n=seg(X,p+(q-p)*.5,q);const m=(p+q)/2;K.arrow(M(m-.32,yy-(cc=='hot'?.22:-.02)-.17+.0),M(m+.32,yy-(cc=='hot'?-.02:.22)-.17),'main',cc,{a:n*o})}
  for(const q of[-1,1]){K.drop(M,q,cub(q),yy);K.pulse(M(q,cub(q)),(t-(q<0?2.95:6.15))/.9,'line')}
  K.line([M(x-.55,y-.55*s),M(x+.55,y+.55*s)],'main','pale');K.line([M(x,y),M(gx,y)],'hair','pale',{dash:[4,5]});K.line([M(gx,-1.05),M(gx,1.45)],'aux','line',{a:.7});K.dot(M(gx,y),'main',c);K.dot(M(x,y),'hero','pale')});

const hills=x=>.032*x*(x+2.75)*(x+1.15)*(x-1.05)*(x-2.8)*1.9,hp=root(x=>(hills(x+1e-4)-hills(x-1e-4))/2e-4,-2.7,2.7);
add('local','극대와 극소','근처에서 가장 높은 곳',12.8,11.2,'작은 창으로 근처만 들여다봐요. 창 안에서 가장 높은 점이 끝에 붙지 않고 안쪽에 있으면 극대, 가장 낮은 점이 안쪽에 있으면 극소예요. 전체에서 가장 높을 필요는 없어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.fit(-2.95,3,-1.72,1.3,{pads:[10,32,10,30]}),w=.62,c=go(t,D,[[0,-2.25],[.7,-2.25],[10.2,2.25]]),P=plot(hills,c-w,c+w,160),hi=P.reduce((a,b)=>b[1]>a[1]?b:a),lo=P.reduce((a,b)=>b[1]<a[1]?b:a),ins=p=>p[0]>c-w+.03&&p[0]<c+w-.03;
  K.axis(M);K.area([M(c-w,-1.75),M(c+w,-1.75),M(c+w,1.4),M(c-w,1.4)],'soft',.85);for(const e of[-w,w])K.line([M(c+e,-1.75),M(c+e,1.4)],'aux','line',{a:.7});
  K.fn(M,hills,-2.85,2.88,'hero','line',{n:220});K.line(P.map(p=>M(...p)),'hero','pale');
  hp.forEach(x=>{const up=hills(x)>0,seen=c+w-.03>x+.1;if((seen||t>D-BACK)&&o>0){K.line([M(x-.42,hills(x)),M(x+.42,hills(x))],'main',up?'hot':'alt',{a:o});K.dot(M(x,hills(x)),'main',up?'hot':'alt',{a:o});K.sym(up?'극대':'극소',M(x,0)[0],M(0,hills(x))[1]+(up?-19:20)*k,{word:true,size:15,a:o*clamp((c+w-x-.13)*8)})}});
  if(t<=D-BACK){K.dot(M(...hi),ins(hi)?'hero':'main','hot');K.dot(M(...lo),ins(lo)?'hero':'main','alt')}});

add('cubic','삼차함수 그래프의 개형','도함수가 축을 몇 번 뚫는가',12.8,8.6,'아래 도함수의 포물선을 내리면 x축과 두 점에서 만나기 시작해요. 바로 그때 위의 삼차함수에 봉우리와 골짜기가 하나씩 생겨요. 만나지 않으면 계속 오르기만 해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,p=go(t,D,[[0,.75],[.8,.75],[3.2,0],[3.9,0],[7.2,-1.45],[9,-1.45],[11,-.5]]),A=K.fit(-2.4,2.4,-2.3,2.3,{box:[0,0,W,H*.58],pads:[14,12,14,4]}),B=K.fit(-2.4,2.4,-1.7,3.2,{box:[0,H*.58,W,H],pads:[14,4,14,12]}),f=x=>x**3/3+p*x,d=x=>x*x+p;
  K.axis(A,0,.38);K.axis(B);const r=p<0?sqrt(-p):0;
  K.fnIn(A,f,-2.35,2.3,-2.1,2.3);if(p<0)K.area([...plot(d,-r,r,50).map(q=>B(...q))],'alt',.35);K.fnIn(B,d,-2.35,2.35,-2,2.5);
  if(r>.02)for(const[x,c]of[[-r,'hot'],[r,'alt']]){K.line([A(x,f(x)),B(x,0)],'hair','line',{dash:[4,5],a:.8});K.line([A(x-.45,f(x)),A(x+.45,f(x))],'main',c);K.dot(A(x,f(x)),'main',c);K.dot(B(x,0),'main',c)}
  else if(p<.03)K.dot(B(0,0),'main','pale');K.pulse(B(0,0),(t-3.15)/.9,'line');K.pulse(A(0,0),(t-3.3)/.9,'line');K.sym('f',A(1.95,0)[0]+22*k,A(0,clamp(f(2),-1.5,1.7))[1]+20*k);{const q=B(2.15,.0);K.sym('f',q[0]-2*k,q[1]+16*k);if(!K.small)K.line([[q[0]+10*k,q[1]+4*k],[q[0]+7.5*k,q[1]+11*k]],'aux','line')}});

const BF=2*(2/3)**1.5,vall=(b,s)=>{let x=s*1.6;for(let i=0;i<40;i++){const g=x**3-2*x+b,h=3*x*x-2;x-=g/h}return x};
add('quartic','사차함수 그래프의 개형','골짜기가 사라지는 순간',14.6,1.6,'W 모양 사차함수를 한쪽으로 기울이면 얕은 골짜기가 점점 얕아지다가 봉우리와 만나 함께 사라져요. 극값이 3개에서 1개로 바뀌는 순간, 거기 있던 공은 남은 골짜기로 굴러가요.',function(K,t){
  const D=this.dur,{k,W,H}=K,T=[[0,0],[1.2,0],[4.2,1.3],[6,1.3],[7.6,0],[8.2,0],[11.2,-1.3],[13,-1.3],[14.6,0]],b=key(T,t),M=K.fit(-2.4,2.4,-1.3,3.1,{pads:[12,26,12,26]}),low=vall(b,b>0?-1:1),base=low**4/4-low*low+b*low,f=x=>x**4/4-x*x+b*x-base-1,bisec=u=>{let l=0,h=1;for(let i=0;i<30;i++){const m=(l+h)/2;ease(m)*1.3<u?l=m:h=m}return l},t1=1.2+3*bisec(BF),t2=8.2+3*bisec(BF),edge=sqrt(2/3),roll=(q,from,to)=>{const s=clamp(q/1.5),e=s<1?1-exp(-4.2*s)*cos(7*s)*(1-s):1;return lerp(from,to,ease(min(1,s*1.25))*.0+e)};
  let x;if(t<t1)x=vall(b,1);else if(t<t2)x=roll(t-t1,edge,vall(b,-1));else x=roll(t-t2,-edge,vall(b,1));
  K.fnIn(M,f,-2.5,2.5,-2,3.35);
  const e=root(x=>x**3-2*x+b,-2.3,2.3);e.forEach((q,i)=>{const top=e.length==3&&i==1;K.line([M(q-.34,f(q)),M(q+.34,f(q))],'main',top?'alt':'hot');if(top)K.dot(M(q,f(q)),'main','alt');else K.dot(M(q,f(q)),'aux','hot')});
  for(const[q,s]of[[t1,1],[t2,-1]])K.pulse(M(s*edge,f(s*edge)),(t-q)/.9,'line');
  const s=x**3-2*x+b,n=hypot(s*M.v/M.u,1),r=11*k,c=M(x,f(x));K.dot([c[0]-s*M.v/M.u/n*(r+2*k),c[1]-(r+2*k)/n],11,'pale',{halo:null});
  K.sym('극값',16*k,H-20*k,{word:true,size:14,al:'left'});K.sym(e.length+'개',52*k,H-20*k,{word:true,size:18,al:'left',c:'hot'})});

add('cubicratio','삼차·이차 비율관계','간격이 두 배면 높이는 여덟 배',12.8,10.4,'도함수가 0이 되는 두 자리 α, β의 간격을 벌리면, 포물선이 감싼 넓이만큼 삼차함수의 극댓값과 극솟값이 멀어져요. 간격이 2배가 되면 높이 차는 2³=8배예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),d=go(t,D,[[0,1.2],[1.4,1.2],[7.8,2.4],[9.9,2.4]]),r=d/2,A=K.fit(-2.35,2.95,-1.6,1.6,{box:[0,0,W,H*.6],pads:[12,12,16,4]}),B=K.fit(-2.35,2.95,-1.75,1.5,{box:[0,H*.6,W,H],pads:[12,4,16,10]}),f=x=>x**3/3-r*r*x,g=x=>x*x-r*r,h=f(-r)-f(r),h0=1.2**3/6;
  K.axis(A,0,.35);K.axis(B);K.fnIn(A,f,-2.3,2.12,-1.6,1.7);K.area(plot(g,-r,r,60).map(q=>B(...q)),'hot',.55);K.fnIn(B,g,-2.3,2.3,-2,1.25);
  const X=2.42;for(const[x,c]of[[-r,'hot'],[r,'hot']]){K.line([A(x,f(x)),A(X,f(x))],'hair','line',{dash:[4,5],a:.85});K.line([A(x,f(x)),B(x,0)],'hair','line',{dash:[4,5],a:.6});K.dot(A(x,f(x)),'main',c);K.dot(B(x,0),'main',c)}
  K.bar(A(X,f(r)),A(X,f(-r)),'hot');const n=floor(h/h0+1e-6);for(let i=0;i<=n;i++)K.line([[A(X,0)[0]-6*k,A(0,f(r)+i*h0)[1]],[A(X,0)[0]+6*k,A(0,f(r)+i*h0)[1]]],'aux','line');
  K.line([B(-r,-1.62),B(r,-1.62)],'main','alt');for(const q of(d>2.36?[-r,0,r]:[-r,r]))K.line([B(q,-1.72),B(q,-1.5)],'aux','alt');K.sym('α',B(-r,0)[0]-12*k,B(0,0)[1]+13*k,{size:19});K.sym('β',B(r,0)[0]+13*k,B(0,0)[1]+13*k,{size:19});K.sym('8배',A(X,0)[0]+22*k,A(0,0)[1]-13*k,{word:true,size:17,c:'hot',a:seg(t,7.7,8.3)*o});K.sym('2배',B(r,0)[0]+22*k,B(0,-1.62)[1],{word:true,size:14,a:seg(t,7.7,8.3)*o})});

add('roots','방정식의 실근 개수','직선을 올리며 교점을 센다',12.8,11,'f(x)=k의 실근은 곡선과 수평선 y=k가 만나는 점이에요. 선을 올리면 교점이 1개, 2개, 3개로 바뀌고, 바뀌는 높이는 언제나 극값이에요. 오른쪽에 높이마다 개수가 그려져요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),f=x=>x**3-3*x,M=K.fit(-2.5,2.5,-3.3,3.3,{box:[0,0,W*.68,H],pads:[14,14,4,14]}),y=go(t,D,[[0,-3],[.5,-3],[2,-2],[2.7,-2],[5.4,.6],[7.6,2],[8.3,2],[10,3]]),r=root(x=>f(x)-y,-2.5,2.5),e=1e-9,n=abs(abs(y)-2)<.004?2:abs(y)<2?3:1,X=i=>W*.72+i*W*.072,Y=v=>M(0,v)[1],yy=t>D-BACK?3:y;
  K.axis(M,0,.4);K.clip(0,0,W*.69,H,()=>K.fn(M,f,-2.3,2.3));for(const q of[-2,2])K.line([M(-q/2*-1*-1,q),[X(3.3),Y(q)]],'hair','line',{dash:[4,5],a:.7});
  for(const i of[1,2,3]){K.line([[X(i),Y(-3.1)],[X(i),Y(3.1)]],'hair','line',{a:.4});K.sym(''+i,X(i),H-15*k,{up:true,size:17})}
  const S=(p,q,i)=>{if(yy>p)K.line([[X(i),Y(p)],[X(i),Y(min(q,yy))]],'hero','hot',{a:o,butt:true})};S(-3,-2,1);S(-2,2,3);S(2,3,1);for(const q of[-2,2])if(yy>=q-.004)K.dot([X(2),Y(q)],'main','hot',{a:o});
  K.line([[M(M.left,0)[0]+8*k,Y(y)],[X(n),Y(y)]],'main','hot');for(const x of(n==2?[y<0?1:-1,y<0?-2:2]:r))K.dot(M(x,y),'hero','hot');K.dot([X(n),Y(y)],'main','pale');K.sym('k',M(M.left,0)[0]+17*k,Y(y)-13*k,{c:'hot'});
  for(const[at,q]of[[2,-2],[7.6,2]]){K.pulse(M(q<0?1:-1,q),(t-at)/.9,'line');K.pulse([X(2),Y(q)],(t-at)/.9,'line')}});

add('coaster','롤러코스터 설계','높이도 기울기도 이어야',13,[10.9,3.3],'레일 두 개를 이을 때 높이만 맞추면 이음새가 꺾여요. 기울기까지 같게 돌려 맞춰야 카트가 덜컹거리지 않고 지나가요. 높이를 맞추면 연속, 기울기까지 맞추면 미분가능이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,L=x=>.26*x*x-.42*x+.95,R=x=>.95-.42*x+.3*x*x-.035*x**3,M=K.fit(-2.75,3.7,-.35,4,{pads:[14,20,14,18]}),dy=go(t,D,[[0,1.15],[.7,1.15],[2.4,0]]),tilt=go(t,D,[[0,.62],[3.6,.62],[5.6,0]]),P0=M(0,.95+dy),cx=t>D-BACK?null:key([[5.9,-2.6],[6.4,-2.6],[9.9,3.55]],t);
  const rr=range(61,i=>{const q=M(i/60*3.6,R(i/60*3.6)+dy),X=q[0]-P0[0],Y=q[1]-P0[1];return[P0[0]+X*cos(tilt)+Y*sin(tilt),P0[1]-X*sin(tilt)+Y*cos(tilt)]}),ll=plot(L,-2.7,0,50).map(p=>M(...p)),ok=tilt<.003&&dy<.003;
  K.line([M(M.left,-.2),M(M.right,-.2)],'aux','line',{a:.5});for(const x of[-2.2,-1.45,-.7])K.line([M(x,L(x)),M(x,-.2)],'aux','line',{a:.45});for(const x of[.8,1.6,2.4,3.2])K.line([rr[Math.round(x/3.6*60)],[rr[Math.round(x/3.6*60)][0],M(0,-.2)[1]]],'aux','line',{a:.45});
  K.line(ll,'hero','line');K.line(rr,'hero',ok?'line':'hot');
  const sl=(p,m,c)=>{const l=46*k,n=hypot(M.u,m*M.v),dx=M.u/n*l,dyy=m*M.v/n*l;return[p,[p[0]+dx,p[1]-dyy]]};const j=M(0,.95),near=(1-seg(t,5.8,6.3))+(t>D-BACK?seg(t,D-BACK,D):0);if(near>0){const n=hypot(M.u,.42*M.v),ux=M.u/n,uy=.42*M.v/n;K.line([[j[0]-ux*58*k,j[1]-uy*58*k],[j[0]+ux*58*k,j[1]+uy*58*k]],'aux','line',{dash:[2,6],a:near});const a2=[ux*cos(tilt)+uy*sin(tilt),-ux*sin(tilt)+uy*cos(tilt)];K.arrow(P0,[P0[0]+a2[0]*62*k,P0[1]+a2[1]*62*k],'main','hot',{a:near});K.dot(j,'main','line',{a:near});K.dot(P0,'main','hot',{a:near})}
  K.pulse(j,(t-2.35)/.9,'line');K.pulse(j,(t-5.55)/.9);
  if(cx!==null&&t>5.7){const f=cx<0?L:R,y=f(cx),s=(f(cx+.01)-f(cx-.01))/.02,th=atan2(-s*M.v,M.u),c=M(cx,y),g=K.g,al=seg(t,5.7,6.1);g.save();g.globalAlpha=al;g.translate(c[0],c[1]);g.rotate(th);g.fillStyle=K.P.hot;g.beginPath();g.roundRect(-17*k,-24*k,34*k,16*k,5*k);g.fill();g.fillStyle=K.P.deep;for(const w of[-9,9]){g.beginPath();g.arc(w*k,-6.5*k,5*k,0,TAU);g.fill()}g.restore();g.globalAlpha=1}});

add('velocity','속도와 가속도','화살표가 뒤집히는 순간',13.2,[10.9,5.2],'위의 점이 움직이는 빠르기를 화살표로 그렸어요. 속도가 0이 되는 순간 화살표가 사라졌다가 방향이 바뀌고, 점은 되돌아가요. 가속도는 그 화살표가 자라거나 줄어드는 정도예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),x=s=>s**3-6*s*s+9*s,v=s=>3*(s-1)*(s-3),s=t>D-BACK?lerp(3.95,.15,seg(t,D-BACK,D)):lerp(.15,3.95,clamp((t-.5)/9.6)),X=q=>28*k+q/4.3*(W-80*k),y=H*.2,M=K.fit(0,4.05,-3.6,8.4,{box:[0,H*.36,W,H],pads:[28,8,20,16]}),c=v(s)>=0?'hot':'alt',S=t>D-BACK?3.95:s;
  K.line([[X(-.2),y],[X(4.6),y]],'aux','line',{a:.7});for(const q of[0,1,2,3,4])K.line([[X(q),y-4*k],[X(q),y+4*k]],'aux','line',{a:.6});
  K.axis(M);const part=(a,b,cc)=>{if(S>a){const e=min(S,b),P=plot(v,a,e,60).map(p=>M(...p));K.area([M(a,0),...P,M(e,0)],cc,.22*o);K.line(P,'main',cc,{a:o})}};K.line(plot(v,.15,3.95,90).map(p=>M(...p)),'hair','line',{a:.5});part(.15,1,'hot');part(1,3,'alt');part(3,3.95,'hot');
  const px=t>D-BACK?lerp(X(x(3.95)),X(x(.15)),seg(t,D-BACK,D)):X(x(s)),len=v(s)*9*k;K.bar(M(s,0),M(s,v(s)),c);K.dot(M(s,v(s)),'main',c);K.arrow([px,y],[px+len,y],'hero',c);K.dot([px,y],'hero','pale');
  const a=6*s-12;K.arrow([px,y+22*k],[px+a*4.2*k,y+22*k],'main','line',{a:.85});for(const q of[1,3]){const at=.5+(q-.15)/3.8*9.6;K.pulse([X(x(q)),y],(t-at)/.9,'line');K.pulse(M(q,0),(t-at)/.9,'line')}
  K.sym('v',M(.15,0)[0]+17*k,M(0,v(.15))[1]-2*k);K.sym('a',px+a*4.2*k+(a>0?11:-11)*k,y+22*k,{size:18})});

add('antiderivative','부정적분','모양은 하나, 높이는 여럿',12.6,10.8,'곡선을 위아래로 옮겨도 같은 x에서의 접선은 모두 나란해요. 기울기만 알려 주면 높이는 정할 수 없어서, 부정적분에는 언제나 적분상수 C가 붙어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),F=x=>cub(x)*.8,M=K.fit(-2.5,2.75,-2.5,3.35,{pads:[12,12,18,12]}),c=go(t,D,[[0,-1.3],[.7,-1.3],[5,1.5]]),x=go(t,D,[[0,-1.55],[5.6,-1.55],[9.8,1.7]]),s=.8*(x*x-1),C=t>D-BACK?1.5:c,lv=range(5,i=>-1.3+i*.7);
  K.axis(M,0,.35);K.clip(0,0,W,H,()=>{for(const q of lv)if(q<=C+1e-6&&q<1.45)K.fn(M,z=>F(z)+q,-2.4,2.35,'aux','line',{a:.7*o});K.fn(M,z=>F(z)+c,-2.4,2.35)});
  K.line([M(x,F(x)-1.3),M(x,F(x)+c)],'hair','line',{dash:[4,5],a:.8});for(const q of lv)if(q<=C+1e-6&&q<1.45){K.line([M(x-.5,F(x)+q-.5*s),M(x+.5,F(x)+q+.5*s)],'main','hot',{a:o});K.dot(M(x,F(x)+q),'aux','hot',{a:o})}
  K.line([M(x-.5,F(x)+c-.5*s),M(x+.5,F(x)+c+.5*s)],'main','hot');K.dot(M(x,F(x)+c),'main','pale');const p=M(2.35,F(2.35)+c);K.sym('+C',p[0]+8*k,min(p[1]+26*k,H-20*k),{size:20,c:'hot'})});

add('riemann','정적분','잘게 나눌수록',12.6,10.6,'곡선 아래를 직사각형으로 덮고 반으로 나누기를 되풀이해요. 삐져나온 톱니가 점점 줄어서, 끝내 직사각형의 합이 곡선 아래 넓이와 같아져요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),f=x=>.2*x**3-1.15*x*x+1.55*x+1.5,A=0,B=4,M=K.fit(-.15,4.2,-.05,2.55,{pads:[16,14,14,18]}),T=[1.3,3.1,4.8,6.4,7.8],back=t>D-BACK?1-o:0;let j=0;for(let i=0;i<T.length;i++)if(t>=T[i])j=i+1;const m=4*2**max(0,j-1),z=j?ease((t-T[j-1])/.8):1,n=j?m*2:4,w=(B-A)/n;
  if(back>0){K.area([M(A,0),...plot(f,A,B,90).map(p=>M(...p)),M(B,0)],'hot',.85*o);for(let i=0;i<4;i++)K.rect(M(i,0),M(i+1,f(i)),'hot',.85*back)}
  else for(let i=0;i<n;i++){const x=A+i*w,h=j&&i%2?lerp(f(x-w),f(x),z):f(x);K.rect(M(x,0),M(x+w+(n>32?.02:0),h),'hot',.85);if(n<=64){const al=n<=8?.9:n<=16?.75:n<=32?.5:.2;K.box(M(x,0),M(x+w,h),n<=8?'aux':'hair','deep',{a:al})}}
  const e=seg(t,8.8,9.8)*o;if(e>0&&!back)K.area([M(A,0),...plot(f,A,B,90).map(p=>M(...p)),M(B,0)],'hot',e);
  K.axis(M,0,.8);K.fn(M,f,M.left+.1,4.15);K.sym('a',M(A,0)[0],M(0,0)[1]+13*k,{size:19});K.sym('b',M(B,0)[0],M(0,0)[1]+13*k,{size:19})});

add('accumulate','정적분으로 정의된 함수','넓이가 쌓여 함수가 된다',13,10.8,'오른쪽 끝 x를 밀면 넓이가 쌓이고, 쌓인 넓이를 높이로 옮기면 새 함수 F가 돼요. f가 양수일 때 F는 오르고 음수일 때 내려가요. 그래서 F를 미분하면 다시 f예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),f=x=>.62*(x-1.5)*(x-3.4),F=x=>.62*(x**3/3-2.45*x*x+5.1*x),B=4.3,A1=K.fit(-.2,4.6,-.9,3.4,{box:[0,0,W,H*.5],pads:[16,12,14,4]}),A2=K.fit(-.2,4.6,-.3,2.9,{box:[0,H*.5,W,H],pads:[16,10,14,14]}),x=go(t,D,[[0,.0],[.6,0],[3.9,1.5],[4.4,1.5],[7,3.4],[7.5,3.4],[9.3,B]]),X=t>D-BACK?B:x;
  const pc=[[0,1.5,'hot'],[1.5,3.4,'alt'],[3.4,B,'hot']];for(const[a,b,c]of pc)if(X>a){const e=min(X,b),P=plot(f,a,e,50).map(p=>A1(...p));K.area([A1(a,0),...P,A1(e,0)],c,.8*o);K.line(plot(F,a,e,50).map(p=>A2(...p)),'hero',c,{a:o})}
  K.axis(A1,0,.7);K.axis(A2,0,.7);K.fn(A1,f,0,4.5);const c=f(x)>=0?'hot':'alt';K.line([A1(x,0),A1(x,f(x))],'main','pale');K.line([A1(x,min(0,f(x))),A2(x,F(x))],'hair','line',{dash:[4,5],a:.7});K.bar(A2(x,0),A2(x,F(x)),'pale');
  for(const[q,at]of[[1.5,3.85],[3.4,6.95]]){K.pulse(A1(q,0),(t-at)/.9,'line');K.pulse(A2(q,F(q)),(t-at)/.9,'line')}K.dot(A1(x,f(x)),'main','pale');K.dot(A2(x,F(x)),'hero',c);
  K.sym('f',A1(.28,0)[0]+10*k,A1(0,2.9)[1],{al:'left'});K.sym('F',A2(4.45,0)[0]+6*k,A2(0,F(4.3))[1]-14*k);K.sym('x',A1(x,0)[0]+11*k,A1(0,0)[1]+(f(x)>=0?14:-14)*k,{size:18})});

add('areafold','정적분과 넓이','축 아래 넓이는 접어 올린다',12.2,8.6,'정적분에서 x축 아래 부분은 음수로 세어져 위의 넓이를 깎아 먹어요. 넓이를 구하려면 그 부분을 축 위로 접어 올려서, 두 조각을 모두 양수로 더해야 해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),f=x=>.9*x*(x-1.6)*(x-3.3),a=0,m=1.6,b=3.3,M=K.fit(-.35,3.65,-1.75,1.95,{pads:[14,14,14,14]}),q=go(t,D,[[0,1],[3.6,1],[5.8,-1]]),u=seg(t,.5,1.8),v=seg(t,1.8,3.1),P=plot(f,a,m,60),N=plot(f,m,b,60);
  const y=c=>c.map(p=>M(p[0],p[1]*q)),fill=(pp,s,c)=>{const n=pp.slice(0,Math.ceil(s*60)+1);if(n.length>2)K.area([M(n[0][0],0),...n.map(p=>M(p[0],p[1]*(p[1]<0?q:1))),M(n.at(-1)[0],0)],c,.85*(t<4?1:1))};
  const up=q<0;fill(P,t>D-BACK?1:u,'hot');fill(N,t>D-BACK?1:v,up?'hot':'alt');if(t>D-BACK){K.rect([0,0],[W,H],'bg',1-o)}
  K.axis(M,0,.85);K.fn(M,f,-.2,3.5,'hero','line',{a:1});if(t>3.6&&o>0)K.line(N.map(p=>M(p[0],p[1]*q)),'hero',up?'hot':'alt',{a:o});if(t>3.6&&t<5.9){for(const x of[1.95,2.3,2.65,3])K.line([M(x,f(x)),M(x,f(x)*q)],'hair','line',{dash:[4,5],a:.7})}
  for(const x of[a,m,b])K.dot(M(x,0),'main','line');const s1=seg(t,1.4,1.9)*o,s2=seg(t,2.7,3.2)*o;K.sym('+',M(.72,0)[0],M(0,f(.72)*.45)[1],{up:true,size:30,c:'deep',a:s1});K.sym(up?'+':'−',M(2.5,0)[0],M(0,f(2.5)*.48*q)[1],{up:true,size:30,c:up?'deep':'line',a:s2*clamp(abs(q)*3-1)});K.pulse(M(2.5,-f(2.5)),(t-5.75)/.9,'line')});

add('distance','속도와 이동거리','되돌아오면 거리는 늘고 위치는 준다',12.8,10.4,'앞으로 갔다가 되돌아오면 위치의 변화량은 줄지만, 지나온 길은 계속 늘어요. 그래서 이동거리는 속도의 절댓값을 적분해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),T=3.7,v=s=>1.7-.85*s,x=s=>1.7*s-.425*s*s,s=t>D-BACK?lerp(T,0,seg(t,D-BACK,D)):T*clamp((t-.6)/8),S=t>D-BACK?T:s,L=S<=2?x(S):2*x(2)-x(S),U=(W-46*k)/2.95,X=q=>26*k+q*U,y=H*.15,M=K.fit(0,3.9,-1.65,1.9,{box:[0,H*.24,W,H*.7],pads:[26,6,18,6]});
  K.line([[X(-.08),y],[X(2.6),y]],'aux','line',{a:.6});K.line([[X(0),y-3*k],[X(x(min(S,2))),y-3*k]],'main','hot',{a:o});if(S>2)K.line([[X(1.7),y+3*k],[X(x(S)),y+3*k]],'main','alt',{a:o});
  K.axis(M);const seg2=(a,b,c)=>{if(S>a){const e=min(S,b);K.area([M(a,0),M(a,v(a)),M(e,v(e)),M(e,0)],c,.8*o)}};seg2(0,2,'hot');seg2(2,T,'alt');K.line([M(0,v(0)),M(3.85,v(3.85))],'hero','line');K.dot(M(s,v(s)),'main','pale');K.dot([X(x(s)),y],'hero','pale');K.pulse([X(1.7),y],(t-.6-8*2/T)/.9,'line');K.pulse(M(2,0),(t-.6-8*2/T)/.9,'line');
  const w=15,y1=H*.8,y2=H*.92,big=!K.small;K.line([[X(0),y1],[X(x(S)),y1]],w,'hot',{a:o,butt:true});K.line([[X(0),y2],[X(min(L,1.7)),y2]],w,'hot',{a:o,butt:true});if(L>1.7)K.line([[X(1.7),y2],[X(L),y2]],w,'alt',{a:o,butt:true});K.line([[X(0),H*.75],[X(0),H*.97]],'aux','line');
  K.sym('위치 변화',W-14*k,y1,{word:true,size:13.5,al:'right'});K.sym('이동거리',W-14*k,y2,{word:true,size:13.5,al:'right',a:L>2.05?0:1});if(L>2.05)K.sym('이동거리',X(1.7)-8*k,y2,{word:true,size:13.5,al:'right',c:'deep'});K.sym('v',M(0,0)[0]-13*k,M(0,1.6)[1])});

export default S;
