import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['bar','공 사이에 칸막이를 꽂는다'],['first','먼저 나눠 주고 시작한다'],['cut','넘친 귀퉁이를 잘라 낸다'],['road','길로 바꿔 센다'],['apart','색깔마다 따로 나눈다']];
const ball=(T,x,y,o={})=>T.circ(x,y,.36,{fill:'side',w:'aux',...o}),box=(T,x0,x1,y0,y1)=>T.poly([[x0,y1],[x0,y0],[x1,y0],[x1,y1]],{w:'main'});
const S3=sqrt(3)/2;
export default [
make('bar','comb-H',['공 다섯, 칸막이 둘','같은 공 5개, 서로 다른 상자 3개','넣는 경우는 몇 가지?','칸막이를 옮겨 보자',
  '상자를 벽으로 나눴다고 보자. 공 5개와 칸막이 2개를 한 줄로 세우는 일이다.',R`{}_3\mathrm H_5={}_7\mathrm C_2=`,'21',
  [R`공 $5$개와 칸막이 $2$개, 모두 $7$자리 중 칸막이 자리 $2$곳`,R`$\,{}_7\mathrm C_2=21$`]],
  [.2,7.8,-2.2,2.2],p=>[2+3*p,1.35],(T,p,q)=>{const x=2+3*p,s=round(x),L=[];let n=0;const O=[];for(let i=1;i<=7;i++)if(i!=6&&i!=s)O.push(i);O.forEach((i,k)=>{const u=i;ball(T,u,0,{fill:u<s?'fill':u<6?'side':'soft'})});T.s(x,-.75,x,1.35,{c:'hot',w:'hero'}).s(6,-.75,6,.75,{w:'hero'});for(let i=1;i<=7;i++)T.s(i-.36,-.95,i+.36,-.95,{w:'hair',al:.5});const c=[s-1,6-s-1,1];[[(1+s-1)/2,c[0],'fill'],[(s+6)/2,c[1]],[7,c[2]]].forEach(([X,v])=>T.n(String(v),X,-1.6,{size:32}))},{eq:true,secs:1.6}),
make('first','comb-lower',['하나씩은 먼저','$x+y+z=10$','자연수 $(x,y,z)$는 몇 개?','공 셋을 상자에 먼저 넣어 보자',
  '자연수는 적어도 1이다. 하나씩 먼저 주고 나면 남은 7개는 마음대로 나눠도 된다.',R`{}_3\mathrm H_7={}_9\mathrm C_2=`,'36',
  [R`$x=a+1,\ y=b+1,\ z=c+1$ 이면 $a+b+c=7$`,R`$\,{}_3\mathrm H_7={}_9\mathrm C_2=36$`]],
  [.2,10.8,-4.4,1.6],p=>{const y=lerp(0,-3.55,p);return[lerp(5,5.5,p),y]},(T,p,q)=>{for(let i=1;i<=10;i++){const m=[2,5,8].indexOf(i);if(m<0)ball(T,i,0,{});else ball(T,lerp(i,2.2+3.3*m,p),lerp(0,-3.55,p),{fill:'fill'})}for(let m=0;m<3;m++){box(T,1.1+3.3*m,3.3+3.3*m,-4.1,-2.5);T.i('xyz'[m],2.2+3.3*m,-2.5,{dy:-14,size:22,a:.9})}T.n('7',5.5,0,{dy:-30,size:27,c:'hot',a:E(q)})},{eq:true}),
make('first','comb-odd',['홀수는 하나와 짝들','$x+y+z=15$','모두 홀수인 자연수 $(x,y,z)$는?','공 셋을 상자에 먼저 넣어 보자',
  '홀수는 하나에 두 개씩 붙은 짝이다. 하나씩 주고 나면 남은 12개는 여섯 짝이 된다.',R`{}_3\mathrm H_6={}_8\mathrm C_2=`,'28',
  [R`$x=2a+1,\ y=2b+1,\ z=2c+1$ 이면 $a+b+c=6$`,R`$\,{}_3\mathrm H_6={}_8\mathrm C_2=28$`]],
  [.2,10.8,-4.4,2.9],p=>[lerp(8,5.5,p),lerp(1.6,-3.55,p)],(T,p,q)=>{const g=E(q);for(let k=0;k<6;k++){const x=k*1.05+.9+.35*0;for(const j of[0,1])ball(T,x,j*.8+.55,{});if(g>0)T.rect(x-.46,.08,x+.46,1.82,{c:null,line:'hot',w:'main'})}for(let m=0;m<3;m++)ball(T,lerp(7.2+.8*m*1,2.2+3.3*m,p),lerp(1.6,-3.55,p),{fill:'fill'});for(let m=0;m<3;m++){box(T,1.1+3.3*m,3.3+3.3*m,-4.1,-2.5);T.i('xyz'[m],2.2+3.3*m,-2.5,{dy:-14,size:22,a:.9})}T.n('6짝',3.5,2,{size:1,a:0})},{eq:true}),
make('bar','comb-terms',['괄호마다 하나씩 고르면','$(a+b+c+d)^5$','전개하면 서로 다른 항은 몇 개?','고른 글자를 칸에 넣어 보자',
  '괄호 다섯에서 글자를 하나씩 고른다. 항은 어떤 글자를 몇 번 골랐는지만 다르다.',R`{}_4\mathrm H_5={}_8\mathrm C_3=`,'56',
  ['항은 $a^pb^qc^rd^s$ 꼴이고 $p+q+r+s=5$',R`$\,{}_4\mathrm H_5={}_8\mathrm C_3=56$`]],
  [.1,8.9,-3.9,2.2],p=>{const t=TP(2);return[lerp(4.5,t[0],p),lerp(1,t[1],p)]},(T,p,q)=>{'acadc'.split('').forEach((s,i)=>{const t=TP(i),x=lerp(1.3+1.6*i,t[0],p),y=lerp(1,t[1],p);T.circ(1.3+1.6*i,1,.52,{w:'aux',al:.35}).circ(x,y,.36,{fill:'fill',w:'aux'}).i(s,x,y,{size:25})});for(let m=0;m<4;m++){const x=1.2+2.2*m;if(m)T.s(x-1.1,-3.5,x-1.1,-1.35,{w:'hero'});T.i('abcd'[m],x,-1.15,{size:24,a:.8})}T.s(.2,-3.5,8.8,-3.5,{w:'aux'})},{eq:true}),
make('cut','comb-upper',['많아야 4개씩','$x+y+z=8,\\ \\ 0\\le x,y,z\\le4$','정수 $(x,y,z)$는 몇 개?','세 귀퉁이를 떼어 보자',
  '모든 경우를 삼각형으로 늘어놓으면 45개다. 5 이상인 경우는 세 귀퉁이에 10개씩 모여 있다.','45-3\\times10=','15',
  [R`전체 $\,{}_3\mathrm H_8=45$`,R`$x\ge5$이면 $\,{}_3\mathrm H_3=10$, 세 문자이고 겹치지 않으므로 $45-30=15$`]],
  [-1.9,9.9,-2.1,9.2],p=>[4,6.35+1.9*p],(T,p,q)=>{for(let x=0;x<=8;x++)for(let y=0;y+x<=8;y++){const z=8-x-y,P=[y+x/2,x*S3],c=x>=5?0:y>=5?1:z>=5?2:-1,d=[[0,1],[S3,-.5],[-S3,-.5]][c]??[0,0];T.dot(P[0]+d[0]*1.7*p,P[1]+d[1]*1.7*p,{s:6.4,c:c<0?'hot':'alt',al:c<0?1:lerp(1,.45,p)})}T.n('10',4,8*S3+1.7,{dx:24,dy:10,size:22,a:E(q)}).n('10',8+1.5,-.85,{dx:-8,dy:-46,size:22,a:E(q)}).n('10',-1.5,-.85,{dx:8,dy:-46,size:22,a:E(q)})},{eq:true}),
make('road','comb-monotone',['내려가지 않는 함수',R`$\{1,2,3,4\}$에서 $\{1,2,3,4,5\}$로, $f(1)\le f(2)\le f(3)\le f(4)$`,'함수는 몇 개?','점을 끝까지 밀어 길을 그려 보자',
  '오른쪽으로 네 번, 위로 네 번 가는 길 하나가 함수 하나다. 여덟 걸음 중 네 걸음만 고르면 된다.',R`{}_8\mathrm C_4=`,'70',
  [R`$5$개의 값에서 중복을 허락하여 $4$개를 고르면 순서는 저절로 정해진다`,R`$\,{}_5\mathrm H_4={}_8\mathrm C_4=70$`]],
  [-.8,4.6,.3,5.7],p=>SP(8*p),(T,p,q)=>{const t=8*p;for(let i=0;i<=4;i++)T.s(i,1,i,5,{w:'aux',al:.35});for(let j=1;j<=5;j++)T.s(0,j,4,j,{w:'aux',al:.35}).n(String(j),0,j,{dx:-16,size:20});for(let i=1;i<=4;i++)T.n(String(i),i-.5,1,{dy:20,size:20});const P=[];for(let i=0;i<=80;i++)P.push(SP(t*i/80));if(p>0)T.poly(P,{w:'hero',c:'hot'});[1,2,2,4].forEach((v,i)=>{const at=[1,3,4,7][i];T.dot(i+.5,v,{c:'alt',s:'hero',al:t>=at-.5?1:0})})},{eq:true,secs:2.4}),
make('apart','comb-mixed',['두 색 공','흰 공 3개, 검은 공 2개, 서로 다른 상자 3개','넣는 경우는 몇 가지?','검은 공을 아랫줄로 내려 보자',
  '흰 공이 어디로 가든 검은 공과는 상관없다. 줄을 나눠 따로 세고 곱하면 된다.','10\\times6=','60',
  [R`흰 공 $\,{}_3\mathrm H_3={}_5\mathrm C_2=10$, 검은 공 $\,{}_3\mathrm H_2={}_4\mathrm C_2=6$`,'$10\\times6=60$']],
  [.3,6.7,-2.4,1.5],p=>[lerp(2,2.7,p),lerp(.4,-1.5,p)],(T,p,q)=>{const g=E(q);[1,3,4].forEach((x,i)=>ball(T,lerp(x,[1.1,2.9,4.1][i],p),.4,{fill:'pale'}));[2,5].forEach((x,i)=>ball(T,lerp(x,[2.7,5.1][i],p),lerp(.4,-1.5,p),{fill:'line'}));T.s(2,-.3,2,1.1,{w:'hero',al:g,c:'hot'}).s(4.9*1+.1,-.3,5,1.1,{w:'hero',al:g,c:'hot'}).s(1.6,-2.2,1.6,-.8,{w:'hero',al:g,c:'hot'}).s(3.9,-2.2,3.9,-.8,{w:'hero',al:g,c:'hot'}).n('10',6.3,.4,{size:30,a:g}).n('6',6.3,-1.5,{size:30,a:g})},{eq:true}),
];
function TP(i){const L=[['a',0],['c',0],['a',1],['d',0],['c',1]][i],m='abcd'.indexOf(L[0]);return[1.2+2.2*m+(L[0]=='d'?0:L[1]?.42:-.42),-2.7]}
function SP(t){const P=[[0,1],[1,1],[1,2],[2,2],[3,2],[3,3],[3,4],[4,4],[4,5]],i=min(7,floor(t)),u=t-i;return[lerp(P[i][0],P[i+1][0],u),lerp(P[i][1],P[i+1][1],u)]}
