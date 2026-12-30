// 7전시실 공간좌표와 거리 · 8전시실 정사영과 내적
import {LINE,clamp,ease,out,lerp,key,swing,range,plot,mix,sin,cos,abs,min,max,sqrt,PI,TAU,floor,hypot,atan2,dot3,add,mul,norm,cross} from './kit.js';
const A={},mid=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const corner=(K,V,o,a,b,s=.22,c='line')=>{const u=mul(norm(add(a,o,-1)),s),v=mul(norm(add(b,o,-1)),s);K.line([add(o,u),add(add(o,u),v),add(o,v)].map(q=>V(q)),'aux',c)};

// 공간의 한 점은, 어느 쪽으로 움직일까? : P=(1−λ)A+λB. 세 좌표가 모두 같은 비로 나뉜다
A['e-01-g']={pal:'bone',T:12,at:1.6,draw(K,time){const l=.5-.44*cos(time/12*TAU),V=K.cam(.52+.16*sin(time/12*TAU),.42,min(K.W/3.05,K.H/3.4)),a=[-1,-1,-.85],b=[1,1,.95],P=mid(a,b,l),c=range(8,i=>[i&1?1:-1,i&2?1:-1,i&4?.95:-.85]);K.bg();
  for(let i=0;i<8;i++)for(const q of[1,2,4])if(!(i&q))K.line([V(c[i]),V(c[i|q])],'aux','line',{a:.3});const ed=[[a,[1,-1,-.85]],[[1,-1,-.85],[1,1,-.85]],[[1,1,-.85],b]];
  const foot=ed.map(([p,q])=>mid(p,q,l));K.line([V(P),V([P[0],P[1],-.85]),V(foot[0])],'aux','alt',{dash:[2,7],a:.85});K.line([V([P[0],P[1],-.85]),V(foot[1])],'aux','alt',{dash:[2,7],a:.85});K.line([V(P),V(foot[2])],'aux','alt',{dash:[2,7],a:.85});
  ed.forEach(([p,q],i)=>{K.line([V(p),V(foot[i])],'main','hot');K.line([V(foot[i]),V(q)],'main','alt')});K.line([V(a),V(P)],'hero','hot');K.line([V(P),V(b)],'hero','alt');foot.forEach(f=>K.dot(V(f),'main','line'));K.dot(V(a),'main','hot');K.dot(V(b),'main','alt');K.dot(V(P),'hero','line')}};

// 평행과 포함은, 어디서 갈라질까? : 기울기가 사라지면 교점이 멀리 달아나 평행이 되고, 내려앉으면 평면에 포함된다
A['e-05-g']={pal:'rose',T:15,at:.6,draw(K,time){const t=swing(time,0,7.5),tilt=key([[.8,.85],[3.4,0]],t),h=key([[4.4,.95],[5.8,0]],t),V=K.cam(.42,.44,min(K.W/3.3,K.H/4),K.W/2,K.H*.58),R=1.35,q=[[-R,-R,0],[R,-R,0],[R,R,0],[-R,R,0]].map(V),d=[cos(tilt),0,-sin(tilt)],L=6,o=[-.35,0,h],s=h/(sin(tilt)||1e-9),X=add(o,d,s);K.bg();
  const up=[add(o,d,-L),tilt>.01&&s<L?X:add(o,d,L)];K.area(q,'pale',.75);K.line(q,'main','line',{close:true});if(tilt>.01&&s<L){const inPlane=abs(X[0])<R;K.line([V(X),V(add(o,d,L))],'main','hot',{a:.35,dash:[3,7]})}
  K.line([V([o[0]-L*cos(tilt)*1,0,0]),V([L,0,0])],'aux','line',{a:h>.02?.35:0,dash:[2,7]});K.line(up.map(V),'hero','hot');K.arrow(V([-.35,0,0]),V([-.35,0,.62]),'main','alt');if(h>.02)K.dot(V(o),'main','hot');if(tilt>.01&&X[0]<8)K.dot(V(X),'hero','line');if(h<=.02){K.dot(V([-.35,0,0]),'hero','hot');K.pulse(V([-.35,0,0]),(t-5.8)/1.1)}}};

// 가장 짧은 길은, 왜 수직일까? : PQ²=PH²+HQ². 아래 막대는 PQ의 길이, 세로줄은 PH의 길이
A['a-04-g']={pal:'pine',T:14,at:1.2,draw(K,t){const{W,H,k}=K,r=1.35*(.5+.5*cos(t/14*TAU*1))**.8,a=t/14*TAU*3,Q=[r*cos(a),r*sin(a),0],P=[0,0,1.75],O=[0,0,0],V=K.cam(.5,.46,min(W/3.5,H/4.6),W/2,H*.6),pl=[[-1.6,-1.6,0],[1.6,-1.6,0],[1.6,1.6,0],[-1.6,1.6,0]].map(V);K.bg();
  K.area(pl,'soft');K.line(pl,'aux','line',{close:true,a:.55});K.line(range(141,i=>{const s=i/140*14,q=1.35*(.5+.5*cos(s/14*TAU))**.8,b=s/14*TAU*3;return V([q*cos(b),q*sin(b),0])}),'hair','line',{a:.35});if(r>.02)K.area([P,O,Q].map(V),'alt',.28);K.line([V(O),V(Q)],'main','alt');K.line([V(P),V(O)],'hero','line');K.line([V(P),V(Q)],'hero','hot');if(r>.3)corner(K,V,O,P,Q,.18);
  K.dot(V(O),'main','line');K.dot(V(Q),'hero','alt');K.dot(V(P),'hero','line');const x0=30*k,y=H-(K.wide?24:46)*k,u=(W-60*k)/2.35,l=hypot(1.75,r);K.line([[x0,y],[x0+l*u,y]],9,'hot',{butt:true});K.line([[x0+1.75*u,y-14*k],[x0+1.75*u,y+14*k]],'main','line');if(r<.12)K.pulse([x0+1.75*u,y],clamp((t-6.6)/1.2),'line')}};

// 공간의 거리도, 하나의 원리로 읽을까? : 엇갈린 두 직선. 두 방향에 모두 수직일 때 가장 짧다
A['a-08-g']={pal:'night',T:13,at:1,draw(K,time){const t=time,V=K.cam(.5+.22*sin(t/13*TAU),.34,min(K.W/3,K.H/3.9)),z=.95,a=[1,0,0],b=[.35,.94,0],s=1.15*key([[.8,1],[4.2,0],[6.4,0],[9,-.8],[9.8,-.8],[12.4,1]],t),u=1.05*key([[.8,-.9],[4.2,0],[6.4,0],[9,.95],[9.8,.95],[12.4,-.9]],t),P=[s,0,z],Q=[b[0]*u,b[1]*u,-z],A0=[0,0,z],B0=[0,0,-z],best=abs(s)+abs(u)<.03;K.bg();
  for(const[h,c]of[[-z,'soft'],[z,'soft']]){const q=[[-1.3,-1.3,h],[1.3,-1.3,h],[1.3,1.3,h],[-1.3,1.3,h]].map(V);K.area(q,c,.6);K.line(q,'hair','line',{close:true,a:.4});if(h<0)K.line([V(add(B0,b,-1.9)),V(add(B0,b,1.9))],'hero','alt')}K.line([V(A0),V(B0)],'aux','line',{a:.45,dash:[2,7]});
  K.line([V(P),V(Q)],'hero',best?'pale':'hot');K.line([V(add(A0,a,-1.9)),V(add(A0,a,1.9))],'hero','line');if(best){corner(K,V,A0,B0,add(A0,a),.2,'pale');corner(K,V,B0,A0,add(B0,b),.2,'pale')}K.dot(V(Q),'hero','alt');K.dot(V(P),'hero','line');K.pulse(V(A0),(t-4.2)/1.1,'pale');K.pulse(V(B0),(t-4.2)/1.1,'pale')}};

// 수선의 발은, 늘 무게중심일까? : D가 (−1,−1,1)에서 (−1,−1,2)로 옮겨 가면 수선의 발 H가 무게중심 G를 떠난다
export const TET={A:[1,1,1],B:[1,-1,-1],C:[-1,1,-1],G:[1/3,1/3,-1/3],up:norm([-1,-1,1])};export const footOf=D=>add(D,TET.up,-dot3(add(D,TET.A,-1),TET.up));
A['e-13-g']={pal:'ochre',T:13,at:.8,draw(K,time){const s=key([[1.4,0],[4.4,1],[8.2,1],[11.2,0]],time),D=[-1,-1,1+s],{A:a,B:b,C:c,G,up}=TET,H=footOf(D),e1=norm(add(a,G,-1)),e2=cross(up,e1),L=p=>{const q=add(p,G,-1);return[dot3(q,e1),dot3(q,e2),dot3(q,up)]},V0=K.cam(.5+.25*sin(time/13*TAU),.36,min(K.W/3.7,K.H/4.6),K.W/2,K.H*.68),V=p=>V0(L(p));K.bg();const S=[a,b,c].map(V);
  K.area(S,'pale',.8);const dep=p=>V0.depth(L(p)),be=p=>clamp((min(...[a,b,c].filter(q=>q!==p).map(dep))-dep(p))/.3);for(const[p,q]of[[a,b],[b,c],[c,a]])K.line([V(p),V(q)],'main','line',{a:1-.45*max(be(p),be(q))});for(const p of[a,b,c])K.line([V(D),V(p)],lerp(LINE.hero,LINE.aux,be(p)),'line',{a:1-.45*be(p)});
  for(const p of[a,b,c])K.line([V(p),V(mid(p,G,1.5))],'hair','line',{a:.55});K.line([V(D),V(H)],'main','hot');K.line([V(H),V(G)],'main','alt');if(s>.15)corner(K,V,H,D,G,.17,'hot');for(const p of[a,b,c])K.dot(V(p),'main','line');K.dot(V(G),'hero','alt');K.dot(V(H),s>.04?'hero':'main','hot',{halo:s>.04?'bg':false});K.dot(V(D),'hero','line')}};

// 방향이 바뀌면, 내적은 무엇을 말할까? : v를 u 위로 내린 그림자. 직각을 넘으면 반대쪽에 진다
A['a-05-g']={pal:'bone',T:12,at:.6,draw(K,t){const th=t/12*TAU+.35,{W,H,k}=K,R=min(W*.42,H*.34),o=[W/2,H*.52],p=[o[0]+R*cos(th),o[1]-R*sin(th)],f=[p[0],o[1]],c=cos(th)>=0?'hot':'alt',z=clamp(abs(cos(th))/.04);K.bg();
  K.area([[W/2,0],[W,0],[W,H],[W/2,H]],'hot',.07);K.area([[0,0],[W/2,0],[W/2,H],[0,H]],'alt',.08);K.ring(o,R,'aux','line',.22);K.line([[0,o[1]],[W,o[1]]],'aux','line',{a:.4});K.line([p,f],'aux',c,{dash:[2,7]});K.line([o,f],13,c,{butt:true});K.arrow(o,[o[0]+R*.72,o[1]],'main','line');K.arrow(o,p,'hero',c);if(abs(cos(th))<.05){const s=14*k,g=sin(th)>0?-1:1;K.line([[o[0]+s,o[1]],[o[0]+s,o[1]+g*s],[o[0],o[1]+g*s]],'aux','line')}
  K.dot(o,'hero','line');K.dot(f,'main',c,{a:z})}};

// 구 위를 움직이는 점, 내적의 끝을 찾다. : a 방향으로 내린 그림자는 구의 맨 위와 맨 아래에서 끝난다
A['a-01-g']={pal:'plum',T:12,at:1.4,draw(K,t){const{W,H,g,k}=K,u=min(W*.3,H*.27),c=[W*.6,H*.5],V=K.cam(.4,.26,u,...c),h=sin(t/12*TAU*1),an=t/12*TAU*2,r=sqrt(max(0,1-h*h)),P=[r*cos(an),r*sin(an),h],X=W*(K.wide?.24:.14),cp=cos(.26),y=z=>c[1]-z*u*cp;K.bg();
  const G=g.createRadialGradient(c[0]-u*.35,c[1]-u*.45,u*.1,...c,u*1.05);G.addColorStop(0,'#9d6190');G.addColorStop(1,'#66365d');K.area(range(90,i=>[c[0]+u*cos(i/90*TAU),c[1]+u*sin(i/90*TAU)]),G);K.ring(c,u,'main','line',.85);const e=range(73,i=>V([r*cos(i/72*TAU),r*sin(i/72*TAU),h]));K.area(e,'alt',.3);K.line(e,'main','alt');
  for(const z of[1,-1])K.line([[X,y(z)],V([0,0,z])],'aux','line',{dash:[2,7],a:.6});K.arrow([X,y(-1.45)],[X,y(1.6)],'main','line');K.line([[X,y(0)],[X,y(h)]],11,'hot',{butt:true});K.line([V([0,0,h]),[X,y(h)]],'aux','hot',{a:.75});K.line([V([0,0,0]),V(P)],'main','hot');for(const z of[1,-1])K.line([[X-10*k,y(z)],[X+10*k,y(z)]],'main','line');K.dot(c,'main','line');K.dot([X,y(h)],'main','hot');K.dot(V(P),'hero','hot');if(t>3)K.pulse(V([0,0,1]),(t-3)/1.1);if(t>9)K.pulse(V([0,0,-1]),(t-9)/1.1)}};

// 같은 그림 뒤에, 서로 다른 점이 있다. : 두 점을 잇는 방향으로 보면 정육면체의 두 꼭짓점이 겹친다
export const EYE={yaw:-PI/4+PI/2*0,pitch:Math.asin(1/sqrt(3))};
A['e-06-g']={pal:'haze',T:12,at:.4,draw(K,time){const s=key([[1,0],[4,1],[6.2,1],[9.4,0]],time),w=(1-s),V=K.cam(lerp(EYE.yaw+.95,EYE.yaw,s)+.12*w*sin(time/12*TAU*2),lerp(.24,EYE.pitch,s),min(K.W/3.7,K.H/4.4)),c=range(8,i=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]),near=c.reduce((m,p)=>dot3(p,[1,-1,1])>dot3(m,[1,-1,1])?p:m),far=near.map(v=>-v);K.bg();
  const E=[];for(let i=0;i<8;i++)for(const q of[1,2,4])if(!(i&q))E.push([c[i],c[i|q]]);const hid=c.reduce((m,p)=>V.depth(p)<V.depth(m)?p:m);for(const[p,q]of E)if(p===hid||q===hid)K.line([V(p),V(q)],'aux','line',{a:.55});K.line([V(far),V(near)],'main','alt',{dash:[2,8]});K.dot(V(far),'hero','pale');for(const[p,q]of E)if(p!==hid&&q!==hid)K.line([V(p),V(q)],'hero','line');K.dot(V(near),'hero','alt');K.pulse(V(near),(time-4)/1.2,'alt')}};

// 그림자를 모으면, 입체를 되찾을까? : 구와 원기둥은 바닥 그림자가 같다. 벽의 그림자를 더하면 달라진다
A['e-14-g']={pal:'rose',T:13,at:.4,draw(K,time){const m=key([[1.6,0],[4.6,1],[7.4,1],[10.4,0]],time),n=2/(1-.955*m),{W,H,g}=K,u=min(W/4.7,H/5.6),V=K.cam(.62,.42,u,W*.47,H*.53),z0=-1.75,x0=-2.45,R=z=>(1-min(1,abs(z))**n)**(1/n);K.bg();
  const F=[[x0,-2,z0],[2.1,-2,z0],[2.1,2.1,z0],[x0,2.1,z0]],Wl=[[x0,2.1,z0],[2.1,2.1,z0],[2.1,2.1,1.9],[x0,2.1,1.9]];K.area(F.map(V),'pale',.62);K.area(Wl.map(V),'pale',.36);K.line([V(Wl[0]),V(Wl[1])],'aux','line',{a:.4});
  K.area(range(73,i=>V([cos(i/72*TAU),sin(i/72*TAU),z0])),'line');const prof=[...range(61,i=>{const z=-sin((i/60-.5)*PI);return[R(z),z]}),...range(61,i=>{const z=sin((i/60-.5)*PI);return[-R(z),z]})];K.area(prof.map(([x,z])=>V([x,2.1,z])),'hot');
  for(const p of[[1,0],[-1,0]])K.line([V([p[0]*cos(-.62),p[0]*sin(-.62)*1,0]),V([p[0]*cos(-.62),p[0]*sin(-.62),z0])],'aux','line',{a:.35,dash:[2,7]});
  const N=46;for(let i=0;i<=N;i++){const z=sin((i/N-.5)*PI),r=R(z),e=range(49,j=>V([r*cos(j/48*TAU),r*sin(j/48*TAU),z]));K.area(e,mix('#7d2c40','#f0b9a8',.12+.62*(z+1)/2))}const top=R(1-1e-9);K.line(range(73,j=>V([R(0)*cos(j/72*TAU),R(0)*sin(j/72*TAU),0])),'hair','pale',{a:.5})}};
export default A;
