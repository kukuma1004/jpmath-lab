import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['pick','괄호마다 하나씩 고른다'],['slide','밀어서 겹친다'],['tri','삼각형 안에서 내려간다'],['fold','반으로 접는다'],['flip','뒤집어서 지운다'],['drop','100 덩어리를 버린다']];
const C=(n,r)=>{let v=1;for(let i=0;i<r;i++)v=v*(n-i)/(i+1);return round(v)};
export default [
make('pick','bt-term',['딱 비기는 순간',R`$\left(x+\dfrac2x\right)^6$`,'상수항은?','칸을 하나씩 뒤집어 보자',
  R`$x$ 셋과 $\frac2x$ 셋이면 서로 지워진다. 여섯 자리 중 셋을 고르고, 2를 세 번 곱한다.`,R`{}_6\mathrm C_3\times2^3=20\times8=`,'160',
  [R`일반항은 $\,{}_6\mathrm C_r\,2^rx^{6-2r}$`,R`$6-2r=0$ 에서 $r=3$, $\,{}_6\mathrm C_3\cdot2^3=160$`]],
  [.2,6.8,-3.2,2],p=>[.5+3*p,1.35],(T,p,q)=>{const t=3*p;for(let i=0;i<6;i++){const u=clamp(t-i),w=abs(cos(PI*u)),on=u>.5;T.cell(i+1,0,.9,max(.03,1.2*w),{c:on?'fill':'side'});if(w>.4)on?T.n('2',i+1,.24,{size:24}).s(i+.78,0,i+1.22,0,{w:'aux'}).i('x',i+1,-.28,{size:25}):T.i('x',i+1,0,{size:34})}const e=6-2*t;T.s(.9,-2.1,6.3,-2.1,{w:'aux'});for(let k=0;k<=6;k+=2)T.tick(.9+k*.9,String(k),{y:-2.1,size:20});T.dot(.9+e*.9,-2.1,{c:'hot',s:'hero'}).w('x의 지수',5.6,-1.55,{size:14,a:.8}).s(.5,1.35,6.4,1.35,{w:'aux',al:.35})},{eq:true}),
make('slide','bt-product',['두 줄을 겹쳐 더한다','$(x^2+1)(x-1)^5$','$x^3$의 계수는?','윗줄을 두 칸 밀어 보자',
  R`$x^2$을 곱하면 줄이 통째로 두 칸 밀린다. 같은 칸에 선 둘만 더하면 된다.`,'10+5=','15',
  [R`$(x-1)^5$에서 $x^3$의 계수 $10$, $x$의 계수 $5$`,'$x^2\\cdot5x+1\\cdot10x^3=15x^3$']],
  [-.8,7.8,-3,2.9],p=>[2*p,2.3],(T,p,q)=>{const L=[-1,5,-10,10,-5,1],g=E(q),s=v=>String(v).replace('-','−');if(g>0)T.rect(2.46,-2.4,3.54,2,{c:'soft',al:g,line:'hot'});L.forEach((v,i)=>{T.cell(i+2*p,1.3,.92,.92,{c:'fill',s:s(v),size:24}).cell(i,0,.92,.92,{c:'side',s:s(v),size:24})});for(let i=0;i<=7;i++)T.n(i==0?'1':'x',i,-.95,{size:1,a:0}),i==0?T.n('1',i,-.95,{size:20}):T.i('x',i,-.95,{dx:-3,size:21}).n(i>1?String(i):'',i,-.95,{dx:7,dy:-7,size:13});T.n('15',3,-1.9,{size:34,c:'hot',a:g}).n('×x²',7.1+0*p,2.4,{size:1,a:0})},{eq:true}),
make('tri','bt-pascal',['하키 채 모양',R`$\,{}_3\mathrm C_0+{}_4\mathrm C_1+{}_5\mathrm C_2+{}_6\mathrm C_3+{}_7\mathrm C_4$`,'값은?','빗금을 따라 내려가 보자',
  '이웃한 둘을 더하면 바로 아래 수다. 비스듬히 더해 내려가면 마지막에 꺾인 자리 하나에 다 모인다.',R`1+4+10+20+35=`,'70',
  [R`$\,{}_3\mathrm C_0={}_4\mathrm C_0$ 이므로 $\,{}_4\mathrm C_0+{}_4\mathrm C_1={}_5\mathrm C_1$`,R`차례로 합치면 $\,{}_7\mathrm C_3+{}_7\mathrm C_4={}_8\mathrm C_4=70$`]],
  [-4.4,4.4,-8.6,.6],p=>{const t=4*p;return[-1.5+t*.5,-3-t]},(T,p,q)=>{const t=4*p,g=E(q);for(let n=0;n<=8;n++)for(let r=0;r<=n;r++){const x=r-n/2,y=-n,on=n>=3&&n<=7&&r==n-3&&t>=n-3-.05,an=n==8&&r==4;T.circ(x,y,.45,{fill:an&&g>.2?'hot':on?'fill':'soft',w:null,fa:an?g:on?1:.55}).n(String(C(n,r)),x,y,{size:n>6?17:19,c:an&&g>.5?'pale':'line',a:an?(g>.2?1:0):on?1:.45})}if(g>0)T.s(.5,-7,0,-8,{c:'hot',w:'main',al:g*.0})},{eq:true,secs:2.4}),
make('fold','bt-sum',['좌우가 똑같은 줄',R`$\,{}_{11}\mathrm C_1+{}_{11}\mathrm C_2+\cdots+{}_{11}\mathrm C_5$`,'값은?','오른쪽 절반을 왼쪽에 접어 보자',
  '열두 개를 다 더하면 2를 열한 번 곱한 수, 좌우가 같으니 절반은 열 번 곱한 수다. 맨 앞의 1만 뺀다.',R`2^{10}-1=`,'1023',
  [R`$\,{}_{11}\mathrm C_0+\cdots+{}_{11}\mathrm C_5=\dfrac{2^{11}}2=1024$`,R`$\,{}_{11}\mathrm C_0=1$을 빼면 $1023$`]],
  [-.8,11.8,-45,520],p=>[5.5+2.5*cos(PI*p),165],(T,p,q)=>{const c=cos(PI*p),g=E(q);T.ax().s(5.5,-20,5.5,505,{w:'aux',dash:[5,6],al:.6});for(let r=0;r<=5;r++)T.rect(r-.4,0,r+.4,C(11,r),{c:'side'}).n(String(r),r,0,{dy:17,size:17});for(let r=6;r<=11;r++){const x=5.5+(r-5.5)*c,w=.4*abs(c);T.rect(x-w,0,x+w,C(11,r),{c:'fill',al:p>.5?.75:1});if(p<.5)T.n(String(r),x,0,{dy:17,size:17})}T.n('1',0,1,{dy:-17,size:24,c:'hot',a:g})},{still:[.3,0]}),
make('flip','bt-plug',['홀수 번째를 뒤집는다','$(2x-1)^5=a_0+a_1x+\\cdots+a_5x^5$','$a_0+a_2+a_4$는?','홀수 번째 막대를 뒤집어 보자',
  R`$x$에 1을 넣으면 그대로, −1을 넣으면 홀수 번째만 뒤집힌다. 둘을 더하면 홀수 번째가 지워진다.`,R`\frac{1+(-243)}2=`,'-121',
  ['$x=1$이면 $1=a_0+a_1+\\cdots+a_5$','$x=-1$이면 $-243=a_0-a_1+a_2-\\cdots-a_5$. 더해서 2로 나누면 $-121$']],
  [-.8,5.8,-108,108],p=>[3,80-160*p],(T,p,q)=>{const L=[-1,10,-40,80,-80,32],s=1-2*p,g=E(q);T.ax();L.forEach((v,i)=>{const o=i%2;if(o)T.rect(i-.36,0,i+.36,v,{c:null,line:'line',dash:[4,5],al:p>0?.8:0});T.rect(i-.36,0,i+.36,o?v*s:v,{c:o?'side':'fill',line:'line'});const y=o?v*s:v;T.i('a',i,y,{dx:-3,dy:y<0?17:-16,size:20,a:.9}).n(String(i),i,y,{dx:8,dy:y<0?22:-11,size:13})})},{still:[0,0]}),
make('drop','bt-remainder',['100으로 나눈 나머지','$11^{11}$','100으로 나눈 나머지는?','100짜리 덩어리를 치워 보자',
  '11을 10 더하기 1로 보면 10을 두 번 이상 고른 것은 다 100의 배수다. 남는 것은 1과 110이다.',R`1+11\times10=111\ \to\ `,'11',
  [R`$(10+1)^{11}=1+{}_{11}\mathrm C_1\cdot10+{}_{11}\mathrm C_2\cdot10^2+\cdots$`,'셋째 항부터 100의 배수이므로 $111$을 100으로 나눈 나머지 $11$']],
  [-.4,10.9,-4.6,6],p=>[7.4+4.4*p*0+0,lerp(2.6,6.6,0)+0*p-0+0+(-0)+2.9*p-0].map((v,i)=>i?1.6+3.2*p:7.4),(T,p,q)=>{const d=3.2*p,g=E(q);for(let k=0;k<4;k++){const x=3.6+k*.55,y=-.9+k*.55+d;T.rect(x,y,x+3.4,y+3.4,{c:'side',line:'line',al:1-.65*p})}T.n('100',3.6+1.65+1.7,-.9+1.65+1.7+d,{dx:-30,size:30,a:1-.5*p}).n('100',0,0,{size:1,a:0});for(let i=0;i<11;i++)T.rect(.2+i*.62,-3.9,.2+i*.62+.44,-1.6,{c:'fill',line:'line'});T.rect(7.35,-3.9,7.85,-3.4,{c:'hot',line:'line'}).n('10이 열한 개',3.4,-1.2,{size:1,a:0}).n('1',8.35,-3.65,{size:26,a:1}).rect(.08,-4.05,.2+9*.62+.56,-1.45,{c:null,line:'alt',w:'main',dash:[5,5],al:g}).n('100',3.1,-1.45,{dy:-14,size:22,c:'alt',a:g})},{eq:true}),
];
