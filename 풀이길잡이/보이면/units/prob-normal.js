import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['tri','작은 삼각형을 떼어 낸다'],['sigma','σ를 한 걸음으로 잰다'],['fold','한가운데서 접는다'],['same','같은 걸음이면 같은 넓이'],['smooth','막대를 곡선으로 덮는다']];
const N=(m,s,h=1)=>x=>h*Math.exp(-(((x-m)/s)**2)/2);
export default [
make('tri','norm-density',['넓이가 곧 확률','$f(x)=kx\\ \\ (0\\le x\\le2)$',R`$P(1\le X\le2)$는?`,'세로줄을 1까지 밀어 보자',
  '전체 삼각형을 똑같은 작은 삼각형 넷으로 나눌 수 있다. 왼쪽 하나만 빼면 된다.',R`1-\tfrac14=`,R`\tfrac34`,
  [R`삼각형 넓이 $\dfrac12\cdot2\cdot2k=1$ 에서 $k=\dfrac12$`,R`$P(0\le X\le1)=\dfrac14$ 이므로 $\dfrac34$`]],
  [-.35,2.35,-.2,1.2],p=>[2-p,(2-p)/2],(T,p,q)=>{const x=2-p,g=E(q);T.ax();T.poly([[0,0],[2,0],[2,1]],{fill:'soft',w:null}).poly([[x,0],[2,0],[2,1],[x,x/2]],{fill:'fill',w:null}).poly([[0,0],[2,0],[2,1]],{w:'hero',close:true}).s(x,0,x,x/2,{c:'hot'});if(g>0)T.s(1,.5,2,.5,{w:'aux',al:g}).s(1,0,2,.5,{w:'aux',al:g});T.tick(1,'1',{size:22}).tick(2,'2',{size:22}).tick(0,'0',{size:22})}),
make('sigma','norm-z',['한 걸음 반','$X$는 $N(50,4^2)$을 따른다. $P(0\\le Z\\le1.5)=0.4332$',R`$P(X\ge56)$은?`,'점을 56까지 옮겨 보자',
  '한 걸음이 4다. 50에서 56까지는 한 걸음 반이고, 그 바깥만 남긴다.','0.5-0.4332=','0.0668',
  [R`$z=\dfrac{56-50}4=1.5$`,R`$0.5-P(0\le Z\le1.5)=0.0668$`]],
  [37,63,-.24,1.15],p=>[50+6*p,N(50,4)(50+6*p)],(T,p,q)=>{const f=N(50,4),x=50+6*p,g=E(q);T.solid(50,x,0,f,{c:'side'}).solid(x,63,0,f,{c:'fill'}).ax().f(f).s(50,0,50,1,{w:'aux',dash:[4,5]}).s(x,0,x,f(x),{c:'hot'}).tick(50,'50',{size:21}).tick(54,'54',{size:19,a:.7}).tick(56,'56',{size:21,a:p}).span(50,54,-.17,'1',clamp(p*1.6),{ty:16,size:21,c:'line'}).span(54,56,-.17,'0.5',clamp(p*1.6-.6),{ty:16,size:21,c:'line'}).n('0.4332',52.35,.3,{size:20,a:g})}),
make('sigma','norm-solve',['두 점 사이는 세 걸음',R`$P(X\le40)=0.1587$, $P(X\ge70)=0.0228$`,R`$m+\sigma$는?`,'40에서 70까지 걸어 보자',
  '40은 가운데에서 왼쪽으로 한 걸음, 70은 오른쪽으로 두 걸음. 세 걸음에 30이니 한 걸음은 10.',R`(40+10)+10=`,'60',
  [R`$0.1587=0.5-0.3413$, $0.0228=0.5-0.4772$`,R`$40=m-\sigma$, $70=m+2\sigma$ 이므로 $\sigma=10$, $m=50$`]],
  [19,81,-.36,1.15],p=>[40+30*p,-.21],(T,p,q)=>{const f=N(50,10),x=40+30*p,g=E(q);T.solid(19,40,0,f,{c:'side'}).solid(70,81,0,f,{c:'fill'}).ax().f(f).s(40,0,40,f(40),{w:'aux'}).s(70,0,70,f(70),{w:'aux'}).s(50,0,50,1,{w:'aux',dash:[4,5],al:clamp(p*3-1)}).n('0.1587',28.5,.36,{size:19}).n('0.0228',73,.3,{size:19});for(let k=0;k<3;k++){const u=clamp(p*3-k);if(u>0){const P=[];for(let j=0;j<=16;j++)P.push([40+10*k+10*u*j/16,-.21]);T.poly(P,{c:'hot',w:'hero'}).s(40+10*k,-.25,40+10*k,-.17,{w:'aux',c:'hot'})}}T.tick(40,'40',{size:21}).tick(70,'70',{size:21}).n('50',50,-.21,{dy:22,size:23,c:'hot',a:g}).n('60',60,-.21,{dy:22,size:23,c:'hot',a:g})}),
make('fold','norm-sym',['접히는 자리가 평균',R`$P(X\le12)=P(X\ge20)$`,'평균 $m$은?','왼쪽 꼬리를 오른쪽으로 접어 보자',
  '두 꼬리의 넓이가 같으면 12와 20은 서로 거울상이다. 한가운데가 평균.',R`\frac{12+20}2=`,'16',
  ['정규분포 곡선은 $x=m$에 대하여 대칭이다',R`$m=\dfrac{12+20}2=16$`]],
  [6.6,25.4,-.2,1.15],p=>[16-4*cos(PI*p),N(16,3.4)(12)],(T,p,q)=>{const f=N(16,3.4),c=cos(PI*p),g=E(q),P=[];for(let i=0;i<=40;i++){const u=4+5.6*i/40;P.push([16-u*c,f(16+u)])}const lo=[[16-9.6*c,0],[16-4*c,0]];T.solid(20,25.4,0,f,{c:'side'}).ax().f(f).poly([...P,...lo],{fill:'fill',fa:.85,w:'aux',close:true}).s(12,0,12,f(12),{w:'aux'}).s(20,0,20,f(20),{w:'aux'}).s(16,0,16,1.1,{w:'aux',dash:[5,6]}).tick(12,'12',{size:22}).tick(20,'20',{size:22}).tick(16,'16',{size:27,c:'hot',a:g})},{still:[.25,0]}),
make('same','norm-same-z',['두 걸음이면 두 걸음',R`$X$는 $N(60,8^2)$, $Y$는 $N(70,5^2)$. $P(X\ge76)=P(Y\ge k)$`,'$k$는?','아래 점을 같은 넓이까지 밀어 보자',
  '76은 60에서 8로 두 걸음이다. 그러면 k도 70에서 5로 두 걸음.',R`70+2\times5=`,'80',
  [R`$\dfrac{76-60}8=2=\dfrac{k-70}5$`,'$k=80$']],
  [38,92,-.32,1.12],p=>[lerp(72,80,p),N(70,5,1)(lerp(72,80,p))],(T,p,q,U)=>{const f=N(60,8,.72),h=N(70,5,1),k=lerp(72,80,p),g=E(q);T.solid(76,92,0,f,{c:'side'}).ax().f(f).s(60,0,60,.72,{w:'aux',dash:[4,5]}).tick(60,'60',{size:20}).tick(76,'76',{size:20}).span(60,68,.08,'8',1,{ty:-13,size:18,c:'line'}).span(68,76,.08,'',1,{ty:-13,size:18,c:'line'});U.solid(k,92,0,h,{c:'fill'}).ax().f(h).s(70,0,70,1,{w:'aux',dash:[4,5]}).tick(70,'70',{size:20}).s(k,0,k,h(k),{c:'hot'}).tick(80,'80',{size:24,c:'hot',a:g}).span(70,75,.1,'5',g,{ty:-13,size:18}).span(75,80,.1,'',g,{ty:-13,size:18})},{v2:[38,92,-.3,1.12],low:true}),
make('smooth','norm-approx',['막대가 촘촘해지면',R`$X$는 $B\left(400,\dfrac15\right)$. $P(0\le Z\le1)=0.3413$, $P(0\le Z\le2)=0.4772$`,R`$P(72\le X\le96)$은?`,'72에서 96까지 칠해 보자',
  '400번이나 하면 막대 끝이 매끈한 종 모양이다. 80에서 왼쪽으로 한 걸음, 오른쪽으로 두 걸음.','0.3413+0.4772=','0.8185',
  [R`$m=80,\ \sigma=\sqrt{400\cdot\dfrac15\cdot\dfrac45}=8$`,R`$P(-1\le Z\le2)=0.3413+0.4772=0.8185$`]],
  [52,108,-.32,1.13],p=>[72+24*p,-.21],(T,p,q)=>{const f=N(80,8),x=72+24*p,g=E(q);for(let k=53;k<=107;k++)T.rect(k-.42,0,k+.42,f(k),{c:k>=72&&k<=x+.01?(k<80?'side':'fill'):'soft'});T.ax().f(f,{w:'main',al:.35+.65*g}).tick(72,'72',{size:20}).tick(80,'80',{size:20}).tick(96,'96',{size:20}).s(72,-.1,96,-.1,{w:'aux',al:.0}).n('0.3413',76,.38,{size:17,a:g}).n('0.4772',86.5,.32,{size:21,a:g})}),
];
