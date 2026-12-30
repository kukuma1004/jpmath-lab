import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['split','고를 때마다 갈라진다'],['front','까다로운 자리부터 채운다'],['minus','안 되는 것을 뺀다'],['same','같은 것끼리 겹친다'],['road','길로 바꿔 센다']];
const tile=(T,x,y,s,o={})=>T.cell(x,y,.9,.9,{s,size:30,...o}),arcPt=(a,b,h,t)=>[lerp(a,b,t),h*sin(PI*t)];
// 공 네 개가 고른 상자를 가로 둘, 세로 둘로 적은 81칸
const F=(r,c)=>[floor(r/3),r%3,floor(c/3),c%3],onto=(r,c)=>new Set(F(r,c)).size==3;
export default [
make('split','perm-repeat',['공이 상자를 고른다','서로 다른 공 4개, 서로 다른 상자 3개','넣는 경우는 모두 몇 가지?','세 갈래로 네 번 나눠 보자',
  '상자가 아니라 공이 고른다. 공 하나가 고를 때마다 경우가 세 배로 갈라진다.','3\\times3\\times3\\times3=','81',
  ['공 하나마다 상자를 고르는 방법이 $3$가지','$3^4=81$']],
  [-.4,9.4,-1.7,9.5],p=>[9*p,-.75],(T,p,q)=>{const t=4*p,g=k=>clamp(t-k+1),C=['fill','side','soft'];for(let i=0;i<3;i++)T.rect(3*i,0,3*i+3,9,{c:t<.02?'soft':C[i],al:t<.02?.6:.35+.55*g(1)});for(const[k,step,v]of[[1,3,1],[2,3,0],[3,1,1],[4,1,0]]){const u=g(k);if(u>0)for(let i=0;i<=9;i+=step)v?T.s(i,9,i,9-9*u,{w:step==3?'main':'aux'}):T.s(0,i,9*u,i,{w:step==3?'main':'aux'})}T.rect(0,0,9,9,{c:null,line:'line',w:'main'});T.s(0,-.75,9,-.75,{w:'aux',al:.4});for(let k=0;k<=4;k++)T.n(String(3**k),2.25*k,-.75,{dy:20,size:20,c:t>=k-.02?'hot':'line',a:t>=k-.02?1:.25})},{eq:true,secs:2.8}),
make('front','perm-digits',['맨 앞과 맨 뒤','숫자 0, 1, 2, 3을 여러 번 써도 된다','네 자리 짝수는 몇 개?','맨 앞부터 한 자리씩 채워 보자',
  '맨 앞에는 0이 못 오고, 맨 뒤에는 짝수만 온다. 까다로운 두 자리를 먼저 챙긴다.','3\\times4\\times4\\times2=','96',
  ['맨 앞은 0을 뺀 $3$가지, 끝자리는 $0,\\,2$의 $2$가지','가운데 두 자리는 $4\\times4$. 모두 $96$개']],
  [.3,4.7,-1.6,4.9],p=>[1+3*p,4.25],(T,p,q)=>{const t=1+3*p;for(let i=1;i<=4;i++){const on=t>=i-.02,ok=d=>i==1?d>0:i==4?d%2==0:true,n=[3,4,4,2][i-1];T.cell(i,4.25,.86,.95,{c:on?'fill':'bg',al:on?1:.6});for(let d=0;d<4;d++){const o=ok(d);T.n(String(d),i,3.05-d*.85,{size:28,a:on?(o?1:.22):.45});if(on&&!o)T.s(i-.2,3.05-d*.85-.3,i+.2,3.05-d*.85+.3,{c:'hot',w:'main'})}T.n(String(n),i,-.65,{size:32,c:'hot',a:on?1:0});if(i<4)T.n('×',i+.5,-.65,{size:24,a:t>=i+.98?1:0})}}),
make('minus','perm-onto',['빈 상자가 생기면 안 된다','$X=\\{1,2,3,4\\}$에서 $Y=\\{a,b,c\\}$로','치역이 $Y$인 함수는 몇 개?','빈 상자가 생긴 칸을 지워 보자',
  '81칸 중에서 하나라도 비는 칸을 지운다. 하나가 비는 48에서 둘이 비는 3은 두 번 뺐으니 돌려준다.','81-3\\times2^4+3=','36',
  ['전체 $3^4=81$, 한 상자를 비우는 것 $3\\times2^4=48$','두 번 뺀 $3$가지를 더하면 $81-48+3=36$']],
  [-.4,9.4,-1.5,9.6],p=>[9*p,-.7],(T,p,q)=>{const x=9*p;for(let r=0;r<9;r++)for(let c=0;c<9;c++){const o=onto(r,c),d=c+.5<x;T.rect(c+.06,8-r+.06,c+.94,8-r+.94,{c:o?'fill':d?'bg':'side',line:'line',w:'hair',al:o||!d?1:.5});if(d&&!o)T.s(c+.3,8-r+.3,c+.7,8-r+.7,{w:'hair',al:.5})}T.s(0,-.7,9,-.7,{w:'aux',al:.4}).s(x,-.7,x,9.2,{c:'hot',w:'main'})},{eq:true,secs:2.6}),
make('same','perm-same',['번호를 지우면','$A,A,B,B,B,C$','일렬로 늘어놓는 경우는 몇 가지?','첫 번째 B를 세 번째 B와 바꿔 보자',
  '바꿔 놓았는데 달라진 게 없다. B 셋이 자리를 바꾸는 6가지, A 둘의 2가지는 다 한 가지로 친다.',R`\frac{6!}{2!\,3!}=\frac{720}{12}=`,'60',
  ['모두 다르다고 보면 $6!=720$',R`같은 것끼리 바꾼 $2!\times3!$가지가 같은 배열이므로 $\dfrac{720}{12}=60$`]],
  [.2,6.8,-1.9,2.4],p=>arcPt(2,6,1.55,p),(T,p,q)=>{const L=['A','B','C','A','B','B'],n=[1,1,0,2,2,3],f=1-E(q);const at=i=>i==1?arcPt(2,6,1.55,p):i==5?arcPt(6,2,-1.2,p):[i+1,0];L.forEach((s,i)=>{const[x,y]=at(i);tile(T,x,y,s,{c:s=='A'?'side':s=='B'?'fill':'soft'});if(n[i])T.n(String(n[i]),x,y,{dx:15,dy:13,size:14,a:f})});T.poly(Array.from({length:25},(_,i)=>arcPt(2,6,1.55,i/24)),{w:'aux',c:'hot',dash:[4,6],al:.6*(1-q)})},{eq:true}),
make('same','perm-order',['순서가 정해진 세 글자','$a,b,c,d,e,f$','$a,b,c$가 이 순서로 놓이는 경우는?','왼쪽에서 오른쪽으로 덮어 보자',
  '순서가 정해졌으면 자리만 고르면 된다. 셋을 똑같은 글자로 덮어 놓고 센다.',R`\frac{6!}{3!}=`,'120',
  ['$a,b,c$를 모두 $X$로 바꾸면 $X,X,X,d,e,f$의 순열',R`$\dfrac{6!}{3!}=120$. 놓인 $X$에는 앞에서부터 $a,b,c$를 쓴다`]],
  [.2,6.8,-1.6,2.1],p=>[.75+5.5*p,1.2],(T,p,q)=>{const x=.75+5.5*p;['a','d','b','f','e','c'].forEach((s,i)=>{const m='abc'.includes(s),on=m&&x>=i+1-.05;tile(T,i+1,0,null,{c:on?'fill':m?'side':'soft'});on?T.n('X',i+1,0,{size:30}):T.i(s,i+1,0,{size:32});if(on)T.i(s,i+1,-1.05,{size:22,a:E(q),c:'hot'})});T.s(.75,1.2,6.25,1.2,{w:'aux',al:.4})},{eq:true}),
make('minus','perm-apart',['떨어뜨리려면','$a,a,a,b,b,c,c$','두 $c$가 이웃하지 않는 경우는?','붙은 두 c를 떼어 보자',
  '붙어 있는 경우가 세기 쉽다. $c$ 둘을 한 덩어리로 묶어 세고, 전체에서 빼면 된다.','210-60=','150',
  [R`전체는 $\dfrac{7!}{3!\,2!\,2!}=210$`,R`$cc$를 하나로 묶으면 $\dfrac{6!}{3!\,2!}=60$. 빼면 $150$`]],
  [.2,7.8,-2.7,2.6],p=>[5+2*p,.95*sin(PI*p)],(T,p,q)=>{const g=E(q),L=['a','b','a','c'];L.forEach((s,i)=>{tile(T,i+1,0,null,{c:s=='c'?'fill':'soft'});T.i(s,i+1,0,{size:32})});for(const[i,s]of[[6,'b'],[7,'a']]){const x=i-clamp(p*2-(i-6)*.8);tile(T,x,0,null,{c:'soft'});T.i(s,x,0,{size:32})}const[x,y]=[5+2*p,.95*sin(PI*p)];if(p<.05)T.rect(3.42,-.58,5.58,.58,{c:null,line:'hot',w:'main'});tile(T,x,y,null,{c:'fill'});T.i('c',x,y,{size:32,a:0});T.rect(.6,-2.2,.6+6.8,-1.45,{c:'side',line:'line',al:1}).rect(.6,-2.2,.6+6.8*2/7,-1.45,{c:'bg',line:'line',dash:[4,4],al:g>.3?1:0}).n('60',.6+6.8/7,-1.82,{size:21,a:g}).n('150',.6+6.8*4.5/7,-1.82,{size:23,a:g})},{eq:true}),
make('road','perm-path',['P를 피해 가는 길','가로 5칸, 세로 3칸. $P$는 오른쪽 2칸, 위 1칸','$P$를 지나지 않는 최단 경로는?','A에서 P를 지나 B까지 가 보자',
  '가로 다섯 번, 세로 세 번을 늘어놓는 일이다. 전체에서 P를 지나는 길만 뺀다.','56-3\\times10=','26',
  [R`전체 $\dfrac{8!}{5!\,3!}=56$`,R`$P$를 지나는 것 $\dfrac{3!}{2!\,1!}\times\dfrac{5!}{3!\,2!}=3\times10=30$. 빼면 $26$`]],
  [-.6,5.6,-.75,3.75],p=>RD(8*p),(T,p,q)=>{const t=8*p,g=E(q);for(let i=0;i<=5;i++)T.s(i,0,i,3,{w:'aux',al:.55});for(let j=0;j<=3;j++)T.s(0,j,5,j,{w:'aux',al:.55});T.rect(0,0,2,1,{c:'side',al:.7*g}).rect(2,1,5,3,{c:'fill',al:.7*g});const P=[];for(let i=0;i<=80;i++)P.push(RD(t*i/80));if(p>0)T.poly(P,{w:'hero',c:'hot'});T.dot(0,0).dot(5,3).dot(2,1,{s:'hero',c:'alt'}).n('A',0,0,{dx:-14,dy:14}).n('B',5,3,{dx:14,dy:-14}).n('P',2,1,{dx:-15,dy:-15,c:'alt'}).n('3',1,.5,{size:30,a:g}).n('10',3.5,2,{size:32,a:g})},{eq:true,secs:2.6}),
];
function RD(t){const P=[[0,0],[1,0],[1,1],[2,1],[3,1],[3,2],[4,2],[5,2],[5,3]],i=min(7,floor(t)),u=t-i;return[lerp(P[i][0],P[i+1][0],u),lerp(P[i][1],P[i+1][1],u)]}
