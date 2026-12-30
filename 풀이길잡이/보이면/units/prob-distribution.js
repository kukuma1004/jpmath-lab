import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['stack','한 줄로 쌓는다'],['balance','받침대로 균형을 잡는다'],['square','떨어진 거리로 정사각형을 그린다'],['stretch','늘이고 민다'],['fold','반으로 접는다']];
// 받침대 c 위의 막대. L은 [자리, 무게(칸 수)]. 기운 정도는 무게중심이 받침대에서 벗어난 만큼
const seesaw=(T,L,c,x0,x1,{k=.34,u=.3,tilt=1,lab=true}={})=>{const W=L.reduce((s,l)=>s+l[1],0),m=L.reduce((s,l)=>s+l[0]*l[1],0)/W,a=clamp((m-c)*tilt,-.42,.42),K=T.K,o=T.M(c,0),r=(x,h)=>{const dx=T.M(x,0)[0]-o[0],dy=-h*K.k;return[o[0]+dx*cos(a)-dy*sin(a),o[1]+dx*sin(a)+dy*cos(a)]};
  K.line([r(x0,0),r(x1,0)],'hero','line');const s=22;for(const[x,w,col]of L)for(let i=0;i<round(w);i++){const n=T.M(x,0)[0]-o[0];const b=s-2.5,q=[[-b/2,3+i*s],[b/2,3+i*s],[b/2,3+i*s+b],[-b/2,3+i*s+b]].map(([dx,h])=>{const X=n+dx*K.k,Y=-h*K.k;return[o[0]+X*cos(a)-Y*sin(a),o[1]+X*sin(a)+Y*cos(a)]});K.area(q,col??'fill');K.line(q,'hair','line',{close:true})}
  if(lab)for(const[x]of L){const P=r(x,-17);T.px(String(x),P[0],P[1],{size:22})}
  K.area([[o[0],o[1]+3*K.k],[o[0]-15*K.k,o[1]+32*K.k],[o[0]+15*K.k,o[1]+32*K.k]],'hot')};
const tri=(T,c)=>{};
export default [
make('stack','dist-sum1',['다 쌓으면 1','$P(X=x)=k(x+1)\\ \\ (x=0,1,2,3)$',R`$P(X\ge2)$는?`,'막대를 한 줄로 쌓아 보자',
  '막대를 한 줄로 쌓으면 열 칸, 그게 확률 1이다. 그중 위의 일곱 칸을 묻고 있다.',R`\frac{3+4}{1+2+3+4}=`,R`\tfrac7{10}`,
  [R`$k(1+2+3+4)=1$ 에서 $k=\dfrac1{10}$`,R`$P(X\ge2)=\dfrac{3+4}{10}=\dfrac7{10}$`]],
  [-.6,5.6,-.9,10.6],p=>[lerp(3,4.4,p),lerp(3.5,9.5,p)],(T,p,q)=>{const g=E(q);T.ax();const B=[0,1,3,6];for(let i=0;i<4;i++)for(let j=0;j<=i;j++){const u=clamp(p*1.5-(3-i)*0-.0),x=lerp(i,4.4,p),y=lerp(j,B[i]+j,p);T.rect(x-.42,y+.05,x+.42,y+.95,{c:i>1?'fill':'side',line:'line',w:'aux'})}for(let i=0;i<4;i++)T.n(String(i),i,0,{dy:18,size:20});T.vspan(5.05,3,10,'7',g,{dx:0,tx:16,size:28}).vspan(3.8,0,10,'10',g,{dx:0,tx:-19,size:28,c:'line'})}),
make('balance','dist-mean',['균형이 잡히는 곳','흰 공 3개, 검은 공 2개에서 두 개를 꺼낸다. $X$는 흰 공의 수','$E(X)$는?','받침대를 밀어 균형을 잡아 보자',
  '확률만큼 벽돌을 쌓고 받침대를 옮긴다. 기울지 않는 자리가 평균이다.',R`\frac{0\times1+1\times6+2\times3}{10}=`,R`\tfrac65`,
  [R`$P(X=0,1,2)=\dfrac1{10},\ \dfrac6{10},\ \dfrac3{10}$`,R`$E(X)=\dfrac6{10}+\dfrac6{10}=\dfrac65$`]],
  [-.5,2.5,-1.4,3],p=>[lerp(.45,1.2,p),-.36],(T,p,q)=>{const c=lerp(.45,1.2,p);seesaw(T,[[0,1,'side'],[1,6,'fill'],[2,3,'side']],c,-.35,2.35,{tilt:.5});T.s(-.35,-.92,2.35,-.92,{w:'aux'});for(const x of[0,1,2])T.tick(x,String(x),{y:-.92,size:19});T.dot(c,-.92,{c:'hot'}).n('1.2',1.2,-.92,{dy:22,size:27,c:'hot',a:E(q)})}),
make('balance','dist-blank',['빈칸은 균형이 정한다',R`$X$의 값은 $0,1,2$이고 $P(X=2)=\dfrac14,\ E(X)=1$`,'$V(X)$는?','1의 벽돌을 0으로 옮겨 보자',
  '1에서 균형을 잡으려면 2에 있는 만큼 0에도 있어야 한다. 그러면 가운데는 저절로 2분의 1.',R`1^2\cdot\tfrac14+0+1^2\cdot\tfrac14=`,R`\tfrac12`,
  [R`$P(X=1)=b$ 이면 $b+\dfrac24=1$ 에서 $b=\dfrac12,\ P(X=0)=\dfrac14$`,R`$E(X^2)=\dfrac12+4\cdot\dfrac14=\dfrac32$, $V(X)=\dfrac32-1=\dfrac12$`]],
  [-.5,2.5,-1.1,2.7],p=>[lerp(1,0,p),lerp(.95,.18,p)+.5*sin(PI*p)],(T,p,q)=>{const n=2*p,L=[[0,p>=.98?2:0],[1,4],[2,2]];const K=T.K;if(p>=.98){seesaw(T,[[0,2,'fill'],[1,4,'side'],[2,2,'side']],1,-.35,2.35)}else{seesaw(T,[[0,0,'fill'],[1,4,'side'],[2,2,'side']],1,-.35,2.35,{tilt:.42*(1-p)*1});const x=lerp(1,0,p),y=lerp(.95,.18,p)+.5*sin(PI*p),P=T.M(x,y),b=19.5*K.k;for(const j of[0,1])K.area([[P[0]-b/2,P[1]-b*(j?1.1:0)],[P[0]+b/2,P[1]-b*(j?1.1:0)],[P[0]+b/2,P[1]-b*(j?2.1:1)],[P[0]-b/2,P[1]-b*(j?2.1:1)]],'fill')}T.n('1/4',0,.75,{size:23,a:E(q),c:'hot'}).n('1/2',1,1.2,{size:23,a:E(q),c:'hot'}).n('1/4',2,.75,{size:23,a:E(q)})}),
make('square','dist-var',['기준을 평균에 놓으면','흰 공 3개, 검은 공 2개에서 두 개를 꺼낸다. $X$는 흰 공의 수','$V(X)$는?','기준선을 평균 1.2까지 밀어 보자',
  '기준에서 떨어진 거리로 정사각형을 그려 평균을 낸다. 기준이 0이면 1.8, 평균으로 옮기면 가장 작아진다.',R`\tfrac95-\left(\tfrac65\right)^2=`,R`\tfrac9{25}`,
  [R`$E(X^2)=\dfrac6{10}+4\cdot\dfrac3{10}=\dfrac95$`,R`$V(X)=\dfrac95-\dfrac{36}{25}=\dfrac9{25}$`]],
  [-.35,2.75,-.5,2.15],p=>[1.2*p,2.02],(T,p,q)=>{const c=1.2*p,g=E(q);for(const[x,w,col]of[[2,.3,'side'],[1,.6,'fill'],[0,.1,'soft']]){const d=x-c;if(abs(d)>.01)T.rect(min(c,x),0,max(c,x),abs(d),{c:col,line:'line',al:.86})}T.ax(.8).s(c,0,c,2.02,{c:'hot',w:'main'});for(const[x,s]of[[0,'×1'],[1,'×6'],[2,'×3']])T.dot(x,0).tick(x,String(x),{size:21,mark:false}).n(s,x,0,{dy:41,size:18,c:'alt'});const v=.36+(c-1.2)**2;T.n(v.toFixed(2),2.45,1.65,{size:27,c:'hot',a:1})},{eq:true}),
make('stretch','dist-linear',['늘이면 따라 늘고, 밀면 그대로','$E(X)=3,\\ V(X)=4$, $\\ Y=-2X+5$','$E(Y)+V(Y)$는?','점들을 뒤집어 늘려 보자',
  '−2를 곱하면 뒤집히며 폭이 두 배, 정사각형 넓이인 분산은 네 배가 된다. 5를 더해도 폭은 그대로다.',R`(-6+5)+4\times4=`,'15',
  ['$E(Y)=-2\\cdot3+5=-1$','$V(Y)=(-2)^2\\cdot4=16$. 합은 $15$']],
  [-6.4,8.2,-2.6,5.6],p=>{const s=lerp(1,-2,p),b=5*p;return[s*5+b,0]},(T,p,q)=>{const a=lerp(1,-2,p),b=5*p,f=x=>a*x+b,g=E(q),w=abs(a)*2,m=f(3);T.ax(.8);for(let i=-6;i<=8;i+=1)T.s(i,-.12,i,.12,{w:'hair',al:.5});T.rect(m,0,m+(a<0?-w:w),w,{c:'fill',line:'line',al:.85}).s(m,-1.2,m,w+.3,{c:'hot',w:'aux',dash:[4,5]});for(const x of[1,5])T.dot(f(x),0,{c:x==5?'hot':'alt'});T.dot(m,0).n(p>=1?'−1':p<=0?'3':'',m,-1.2,{dy:16,size:25}).n(p>=1?'16':p<=0?'4':'',m+(a<0?-w:w)/2,w/2,{size:p>=1?36:26})},{eq:true}),
make('fold','dist-symmetric',['가운데로 접히는 분포',R`$X$는 $1,2,3,4,5$, 확률은 $\dfrac1{10},\dfrac15,\dfrac25,\dfrac15,\dfrac1{10}$`,'$E(X)+V(X)$는?','왼쪽 막대를 오른쪽으로 접어 보자',
  '딱 접히니까 평균은 접은 자리 3이다. 거기서 2만큼 떨어진 것이 10분의 2, 1만큼이 10분의 4.',R`3+\left(2^2\cdot\tfrac2{10}+1^2\cdot\tfrac4{10}\right)=`,R`\tfrac{21}5`,
  ['대칭이므로 $E(X)=3$',R`$V(X)=4\cdot\dfrac2{10}+1\cdot\dfrac4{10}=\dfrac65$. 합은 $\dfrac{21}5$`]],
  [.3,5.7,-1.1,5.2],p=>[3-1*cos(PI*p),2+2*seg(p,.5,1)],(T,p,q)=>{const c=cos(PI*p),g=E(q),W=[1,2,4,2,1];T.ax().s(3,-.3,3,5.2,{w:'aux',dash:[5,6],al:.6});for(const i of[3,4,5])for(let j=0;j<W[i-1];j++)T.rect(i-.4,j+.04,i+.4,j+.96,{c:i==3?'soft':'side',line:'line',w:'hair'});for(const i of[1,2])for(let j=0;j<W[i-1];j++){const x=3+(i-3)*c,w=.4*abs(c),y=j+W[i-1]*seg(p,.5,1);T.rect(x-w,y+.04,x+w,y+.96,{c:'fill',line:'line',w:'hair'})}for(let i=1;i<=5;i++)T.n(String(i),i,0,{dy:18,size:21,c:i==3&&q>0?'hot':'line'})},{still:[.2,0]}),
];
