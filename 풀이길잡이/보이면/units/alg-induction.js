import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['step','한 칸씩 가 본다'],['loop','되돌아오면 돌린다'],['tree','거꾸로 가지를 친다'],['fill','늘어난 만큼 쌓는다'],['cancel','곱해서 지운다'],['domino','하나가 다음을 넘긴다']];
const W=[6,3,8,4,2,1],cy=i=>[cos(PI/2-i*PI/3),sin(PI/2-i*PI/3)];
const TR=[[[0,0,'1']],[[1,0,'2']],[[2,0,'4']],[[3,.9,'8'],[3,-.9,'1']],[[4,.9,'16'],[4,-.9,'2']],[[5,1.5,'32'],[5,.3,'5'],[5,-.9,'4']]],LK=[[0,0,1,0],[1,0,2,0],[2,0,3,.9],[2,0,3,-.9],[3,.9,4,.9],[3,-.9,4,-.9],[4,.9,5,1.5],[4,.9,5,.3],[4,-.9,5,-.9]];
export default [
make('step','ind-compute',['두 배 하고 하나 더','$a_1=1,\\ \\ a_{n+1}=2a_n+1$','$a_6$은?','여섯 번째까지 키워 보자',
  '늘 2의 거듭제곱에서 딱 하나 모자란다. 1, 3, 7, 15, …',R`2^6-1=`,'63',
  ['$1,\\ 3,\\ 7,\\ 15,\\ 31,\\ 63$','$a_n+1$이 2배씩 커지므로 $a_6=2^6-1=63$']],
  [.3,7,-9,72],p=>[1+5*p,GG(1+5*p)],(T,p,q)=>{const x=1+5*p,g=E(q);T.ax();for(let i=1;i<=6;i++){const v=2**i-1,h=(v-1)/2,al=i<=x+.01?1:.18;T.rect(i-.38,0,i+.38,h,{c:'side',al,line:null}).rect(i-.38,h,i+.38,2*h,{c:'soft',al}).rect(i-.38,2*h,i+.38,v,{c:'hot',al}).n(String(i),i,0,{dy:18,size:18});if(i<6)T.n(String(v),i,v,{dy:-16,size:21,a:al})}T.n('+1',6.38,62.5,{dx:16,size:20,c:'hot',a:g})},{secs:2.6}),
make('step','ind-recognize',['가운데가 평균이면','$a_1=2,\\ a_2=5,\\ \\ a_{n+2}=2a_{n+1}-a_n$','$a_{20}$은?','셋째 점을 제자리에 놓아 보자',
  '가운데가 양쪽의 평균이라는 뜻이다. 점들이 한 직선에 서니 3씩 더해 간다.',R`2+19\times3=`,'59',
  ['$a_{n+1}$은 $a_n$과 $a_{n+2}$의 평균이므로 등차수열','공차가 $3$이므로 $a_{20}=2+19\\cdot3=59$']],
  [.2,6.9,-2.6,20.5],p=>[3,lerp(13.5,8,p)],(T,p,q)=>{const y=lerp(13.5,8,p),g=E(q);T.ax();T.s(1,2,3,y,{w:'aux',c:'alt',dash:[5,6]}).dot(2,(2+y)/2,{c:'alt',s:'aux'}).s(2,5,2,(2+y)/2,{c:'alt',w:'main',al:1-p}).dot(1,2).dot(2,5).n('2',1,2,{dy:-20,size:24}).n('5',2,5,{dx:16,dy:14,size:24});for(let i=1;i<=6;i++)T.n(String(i),i,0,{dy:18,size:18});T.s(1,2,1+5*g,2+15*g,{w:'main',al:g});for(const i of[4,5,6])T.dot(i,3*i-1,{al:g});T.n('+3',3.5,9.5,{dx:-16,dy:-12,size:22,c:'hot',a:g}).n('+3',4.5,12.5,{dx:-16,dy:-12,size:22,c:'hot',a:g})}),
make('loop','ind-periodic',['여섯 번 만에 제자리','$a_1=6$, 짝수면 반으로, 홀수면 5를 더한다','$a_{100}$은?','점을 한 칸씩 돌려 보자',
  '6번 가면 다시 6이다. 100번째는 열여섯 바퀴 돌고 네 번째 자리다.',R`100=6\times16+4,\ \ a_4=`,'4',
  ['$6,\\ 3,\\ 8,\\ 4,\\ 2,\\ 1,\\ 6,\\ \\cdots$ 주기는 $6$','$a_{100}=a_4=4$']],
  [-1.5,1.5,-1.4,1.4],p=>{const a=PI/2-9*PI/3*p;return[1.0*cos(a),1.0*sin(a)]},(T,p,q)=>{const t=9*p,g=E(q);T.circ(0,0,1,{w:'aux',al:.5});W.forEach((v,i)=>{const[x,y]=cy(i),on=t>=i-.02;T.circ(x,y,.235,{fill:on?(i==3&&q>0?'fill':'soft'):'bg',w:'main',al:1}).n(String(v),x,y,{size:28,a:on?1:.15}).n(String(i+1),x*1.36,y*1.33,{size:17,a:.7})});const n=round(t)+1;T.n(String(n),0,0,{size:34,c:'hot',a:1-g}).n('100',0,0,{size:36,c:'hot',a:g});T.w('번째',0,0,{dy:30,size:15})},{eq:true,secs:3.4,still:[.6,0]}),
make('tree','ind-backward',['거꾸로 가면 갈래가 생긴다','짝수면 반으로, 홀수면 3배 하고 1을 더해 $a_6=1$','가능한 $a_1$을 모두 더하면?','뿌리에서 왼쪽 끝까지 거슬러 가자',
  '2로 나눠 왔을 수도, 3배 하고 1을 더해 왔을 수도 있다. 맨 끝에 남은 셋을 더한다.','32+5+4=','41',
  [R`$1\leftarrow2\leftarrow4\leftarrow\{8,1\}\leftarrow\{16,2\}\leftarrow\{32,5,4\}$`,'$32+5+4=41$']],
  [-5.7,.75,-2.3,2.4],p=>[-5*p,-2],(T,p,q)=>{const t=5*p;for(const[a,b,c,d]of LK){const u=clamp(t-a);if(u>0)T.s(-a,b,-lerp(a,c,u),lerp(b,d,u),{w:'main'})}TR.forEach((L,i)=>{const u=clamp((t-i+.35)*3);for(const[x,y,s]of L)if(u>0)T.circ(-x,y,.36*u,{fill:i==5?'fill':i==0?'side':'soft',w:'aux'}).n(s,-x,y,{size:25,a:u})});T.s(0,-2,-5,-2,{w:'aux',al:.35});for(let i=0;i<6;i++)T.i('a',-i,-2,{dy:20,dx:-3,size:19}).n(String(6-i),-i,-2,{dy:25,dx:6,size:12})},{secs:2.8,still:[1,0],eq:true}),
make('fill','ind-difference',['늘어난 양을 모은다','$a_1=2,\\ \\ a_{n+1}=a_n+2n$','$a_{10}$은?','계단 하나를 돌려 끼워 보자',
  '2, 4, 6, … 18씩 늘어난다. 1부터 9까지의 계단이 두 개라 끼우면 9 곱하기 10인 직사각형.',R`2+9\times10=`,'92',
  ['$a_{10}=2+2(1+2+\\cdots+9)$','$=2+90=92$']],
  [-1.2,12.6,-1.6,13.2],()=>[7.5,4.4],(T,p,q)=>{const Rr=T.spin(4.5,5,p),g=E(q);for(let i=1;i<=9;i++)T.rect(i-1,0,i,i,{c:'side',line:'line',w:'hair'});for(let i=1;i<=9;i++)T.K.area([[i-1,0],[i,0],[i,i],[i-1,i]].map(P=>Rr(...P)),'fill',p<.02?.8:.95);for(let i=1;i<=9;i++)T.K.line([[i-1,0],[i,0],[i,i],[i-1,i]].map(P=>Rr(...P)),'hair','line',{close:true});T.rect(10.4,0,11.4,2,{c:'soft',line:'line',w:'hair'}).n('2',10.9,1,{size:24});T.span(0,9,0,'9',g,{dy:14,ty:17}).vspan(0,0,10,'10',g,{dx:-13,tx:-17})},{eq:true,spin:[4.5,5],still:[.35,0]}),
make('cancel','ind-ratio',['비를 곱하면 지워진다',R`$a_1=3,\ \ a_{n+1}=\dfrac{n+2}n\,a_n$`,'$a_{10}$은?','오른쪽으로 밀며 지워 보자',
  '위의 3은 두 칸 뒤 아래의 3과 지워진다. 위에는 끝의 둘, 아래에는 처음 둘만 남는다.',R`3\times\frac{10\times11}{1\times2}=`,'165',
  [R`$a_{10}=3\cdot\dfrac31\cdot\dfrac42\cdot\dfrac53\cdots\dfrac{11}9$`,R`$=3\cdot\dfrac{10\cdot11}{1\cdot2}=165$`]],
  [.2,9.8,-2.4,2.4],p=>[1+8*p,0],(T,p,q)=>{const x=1+8*p,g=E(q);T.s(.5,0,9.5,0,{w:'main'});for(let i=1;i<=9;i++){const uk=i<=7&&x>=i+1.9,dk=i>=3&&x>=i-.1;T.n(String(i+2),i,.75,{size:29,a:uk?.22:1,c:i>7&&q>0?'hot':'line'}).n(String(i),i,-.75,{size:29,a:dk?.22:1,c:i<3&&q>0?'hot':'line'});if(uk)T.s(i-.26,.42,i+.26,1.06,{w:'aux',c:'hot'});if(dk)T.s(i-.26,-1.08,i+.26,-.42,{w:'aux',c:'hot'});if(i<=7&&x>=i+1&&x<i+3)T.s(i+.2,.45,i+1.8,-.45,{w:'hair',c:'alt',al:.8})}},{secs:2.8}),
make('domino','ind-proof',['한 줄이 다음 줄이 된다',R`$1\cdot1!+2\cdot2!+\cdots+n\cdot n!=(n+1)!-1$ 의 증명. $n=k$에서 더하는 식이 $f(k)$, 우변은 $g(k)\times(k+1)!-1$`,'$f(2)+g(3)$은?','다음 항을 얹어 보자',
  '한 덩이가 $(k+1)!$이다. 이미 한 덩이 있는데 $k+1$덩이를 얹으니 $k+2$덩이가 된다.',R`3\cdot3!+(3+2)=18+5=`,'23',
  ['$f(k)=(k+1)\\cdot(k+1)!,\\quad g(k)=k+2$','$f(2)=3\\cdot3!=18,\\ g(3)=5$. 합은 $23$']],
  [-.4,6.7,-1.9,5.6],p=>[3.1,lerp(3.9,2.05,p)+.5],(T,p,q)=>{const g=E(q),d=lerp(1.85,0,p);T.rect(0,0,5.88,1,{c:'side',line:'line'}).rect(5.88,0,6,1,{c:'bg',line:'hot',dash:[3,3]});for(let i=0;i<3;i++)T.rect(0,1+i+d,6,2+i+d,{c:'fill',line:'line'});T.n('3! − 1',3*.5,.5,{size:23}).n('3!',1.5,1.5+d,{size:23}).n('3!',1.5,2.5+d,{size:23,a:1}).n('3!',1.5,3.5+d,{size:23}).vspan(6,0,4,'',g,{dx:8}).n('4! − 1',3,-.75,{size:27,c:'hot',a:g}).w('n = 2일 때',.75,4.9,{size:1,a:0})}),
make('domino','ind-start',['첫 도미노를 찾는다','$2^n>n^2$','$n\\ge m$이면 늘 성립한다. 가장 작은 $m$은?','6번까지 밀어 보자',
  '처음에는 엎치락뒤치락한다. 4에서 비겼다가 5부터는 계속 앞선다. 거기가 첫 도미노다.',R`2^4=4^2,\ \ 2^5>5^2,\ \ m=`,'5',
  ['$n=4$이면 $16=16$ 이라 거짓, $n=5$이면 $32>25$','$n\\ge5$이면 $2\\cdot n^2>(n+1)^2$ 이라 계속 이어진다']],
  [.4,6.7,-7,69],p=>[1+5*p,2**(1+5*p)],(T,p,q)=>{const x=1+5*p,g=E(q);T.ax();for(let i=1;i<=6;i++){const a=2**i,b=i*i,on=i<=x+.01,al=on?1:.18;T.rect(i-.36,0,i-.02,a,{c:a>b?'fill':'side',al,line:null}).rect(i+.02,0,i+.36,b,{c:'soft',al,line:on?'line':null,w:'hair'}).n(String(i),i,0,{dy:18,size:20,c:i==5&&q>0?'hot':'line'}).n(a>b?'>':a==b?'=':'<',i,0,{dy:39,size:22,a:al,c:a>b?'hot':'line'})}T.pulse(5,32,q)}),
];
function GG(x){const i=floor(x+1e-9);return lerp(2**i-1,2**(i+1)-1,x-i)}
