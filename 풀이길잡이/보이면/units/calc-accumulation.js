import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min} from '../lib.js';
export const ideas=[['pile','넓이를 쌓는다'],['zero','폭을 0으로 줄인다'],['number','적분값은 수 하나다'],['peel','한 겹씩 벗긴다'],['sign','부호가 바뀌는 근만 센다']];
const v=t=>t*t-4*t+3,V=x=>x**3/3-2*x*x+3*x,link=(T,U,x,a,b)=>{T.s(x,a,x,T.M.bottom,{w:'hair',dash:[4,5],al:.7});U.s(x,U.M.top,x,b,{w:'hair',dash:[4,5],al:.7})};
const e3=x=>3*x*x+2*x,L8=x=>4*x**3-6*x*x,l8=x=>12*x*x-12*x,ab=t=>abs(t*t-1),AB=x=>x<1?x-x**3/3:2/3+(x**3-1)/3-(x-1);
export default [
make('pile','derivative-of-accumulation',['쌓이다가 깎인다',R`$\displaystyle F(x)=\int_0^x(t^2-4t+3)\,dt$`,'$F$의 극댓값은?','아래 점을 밀어 넓이를 쌓아 보자',
  '아래가 양수면 쌓이고 음수면 깎인다. 막 깎이기 직전이 꼭대기다.',R`F(1)=\tfrac13-2+3=`,R`\tfrac43`,
  [R`$F'(x)=(x-1)(x-3)$ 이고 $x=1$에서 $+\to-$`,R`$F(1)=\dfrac13-2+3=\dfrac43$`]],
  [-.45,4.2,-.9,2],p=>[p,v(p)],(T,p,q,U)=>{T.ax(.35).f(V,{al:.25,w:'main'}).f(V,{a:0,b:p}).vspan(p,0,V(p),'',1,{}).dot(p,V(p),{c:'hot'});U.area(0,p,0,v,{n:24*p+1}).area(1,3,v,0,{c:'side',al:E(q)}).ax().f(v).tick(1,'1',{dy:20}).tick(3,'3',{dy:20});link(T,U,p,0,v(p));T.pulse(1,4/3,q).n('+',.35,.35,{size:1,a:0})},{v2:[-.45,4.2,-1.7,4.2],low:true}),
make('pile','abs-accumulation',['접어 올리면 쌓이기만 한다',R`$\displaystyle F(x)=\int_0^x|t^2-1|\,dt$`,'$F(2)$는?','넓이를 2까지 쌓아 보자',
  '음수가 없으니 깎일 일이 없다. 접힌 자리 1에서 나누어 두 번 적분한다.',R`\tfrac23+\tfrac43=`,'2',
  [R`$\displaystyle\int_0^1(1-t^2)dt=\frac23,\quad\int_1^2(t^2-1)dt=\frac43$`,'더하면 $2$']],
  [-.3,2.4,-.35,2.5],p=>[2*p,ab(2*p)],(T,p,q,U)=>{const x=2*p;T.ax(.35).f(AB,{a:0,al:.25,w:'main'}).f(AB,{a:0,b:x}).vspan(x,0,AB(x),'',1,{}).dot(x,AB(x),{c:'hot'});U.area(0,x,0,ab,{n:20*p+1}).ax().f(t=>t*t-1,{a:-.3,b:1,w:'aux',dash:[4,6],al:.6}).f(ab).tick(1,'1').tick(2,'2');link(T,U,x,0,ab(x));U.n('2/3',.42,.36,{size:22,a:E(q)}).n('4/3',1.72,.62,{size:22,a:E(q)})},{v2:[-.3,2.4,-1.2,3.9],low:true}),
make('zero','integral-equation',['처음에는 쌓인 게 없다',R`$\displaystyle\int_1^xf(t)\,dt=x^3+ax^2-2$`,'$f(2)$는?','오른쪽 벽을 1까지 밀어 보자',
  '$x$에 1을 넣으면 폭이 없어 넓이도 0이다. $a$는 거기서 나오고, $f$는 미분하면 나온다.',R`a=1,\ \ 3\cdot2^2+2\cdot2=`,'16',
  ['$x=1$이면 $0=1+a-2$ 이므로 $a=1$','양변을 미분하면 $f(x)=3x^2+2x,\\ f(2)=16$']],
  [-.35,2.7,-1.8,22],p=>[2.4-1.4*p,e3(2.4-1.4*p)],(T,p,q)=>{const x=2.4-1.4*p,g=E(q);T.area(1,x,0,e3,{n:20*(1-p)+1}).ax().f(e3).s(1,0,1,e3(1)).s(x,0,x,e3(x),{c:'hot'}).tick(1,'1').drop(2,16*g,0,{al:g,c:'hot'}).tick(2,'2',{a:g}).dot(2,16,{c:'hot',al:g}).pulse(1,5,q)},{still:[0,0]}),
make('zero','average-limit',['얇아지는 띠',R`$\displaystyle\lim_{h\to0}\frac1h\int_{1-h}^{1+h}(t^2+3t)\,dt$`,'값은?','오른쪽 벽을 1에 붙여 보자',
  '얇아지면 그냥 직사각형이다. 높이는 4, 폭은 $h$가 아니라 $2h$.',R`2\times4=`,'8',
  [R`$F'(t)=t^2+3t$ 라 하면 $\dfrac{F(1+h)-F(1-h)}h\to2F'(1)$`,'$2\\times(1+3)=8$']],
  [-.1,2.1,-1.1,10.5],p=>{const h=.8*(1-p)+.035;return[1+h,A(1+h)]},(T,p,q)=>{const h=.8*(1-p)+.035,g=E(q);T.area(1-h,1+h,0,A,{n:max(1,26*h)}).ax().f(A).s(1-h,0,1-h,A(1-h),{w:'aux'}).s(1+h,0,1+h,A(1+h),{w:'aux',c:'hot'}).tick(1,'1',{dy:20,mark:false,a:0});if(h>.1)T.span(1-h,1+h,0,'',1,{dy:14}).i('2h',1,0,{dy:32,c:'hot'});T.vspan(1-h,0,4,'4',g,{dx:-14,tx:-18})},{still:[0,0]}),
make('number','constant-integral',['넓이를 k라고 부르자',R`$\displaystyle f(x)=3x^2+2\int_0^1f(t)\,dt$`,'$f(2)$는?','곡선을 끌어 내려 보자',
  '적분값을 $k$라 하면 곡선은 $2k$만큼 내려간다. 넓이가 딱 $k$가 되는 높이는 하나뿐이다.',R`k=-1,\ \ 12-2=`,'10',
  [R`$\displaystyle k=\int_0^1(3t^2+2k)\,dt=1+2k$ 에서 $k=-1$`,'$f(x)=3x^2-2$ 이므로 $f(2)=10$']],
  [-1.85,1.45,-2.7,4.4],p=>[0,-2*p],(T,p,q)=>{const c=-2*p,f=x=>3*x*x+c,r=sqrt(max(0,-c/3)),a=1+c,k=c/2;T.rect(0,-2.7,1,4.4,{c:'soft',al:.45});T.area(0,min(r,1),f,0,{c:'side',n:24*r+1}).area(r,1,0,f,{n:24*(1-r)+1}).ax().f(f).tick(1,'1',{dy:20}).s(1,min(0,f(1)),1,max(0,f(1)),{w:'aux'});for(const[x,y,s,col]of[[-1.62,a,'넓이','fill'],[-1.24,k,'k','side']]){T.rect(x-.13,0,x+.13,y,{c:col,line:'line'});s=='k'?T.i('k',x,0,{dy:-16,size:22}):T.w(s,x,0,{dy:a>0?18:-16,size:15})}T.pulse(-1.43,-1,q)}),
make('peel','x-outside',['두 번 벗기기',R`$\displaystyle\int_0^x(x-t)f(t)\,dt=x^4-2x^3$`,'$f(2)$는?','아래 점을 2까지 밀어 보자',
  '$x$는 $t$를 모르니 밖으로 꺼낸다. 한 번 미분하면 위 그래프, 한 번 더 하면 아래 그래프다.',R`12\cdot4-12\cdot2=`,'24',
  [R`$\displaystyle x\!\int_0^x\!f-\int_0^x\!tf\,dt$ 를 미분하면 $\displaystyle\int_0^xf(t)\,dt=4x^3-6x^2$`,'한 번 더 미분하면 $f(x)=12x^2-12x,\\ f(2)=24$']],
  [-.35,2.35,-3.6,10],p=>[2*p,l8(2*p)],(T,p,q,U)=>{const x=2*p;T.ax(.35).f(L8,{a:0,al:.25,w:'main'}).f(L8,{a:0,b:x}).tan(x,L8(x),l8(x),40).dot(x,L8(x),{c:'hot'});U.area(0,min(x,1),l8,0,{c:'side',n:12*min(x,1)+1}).area(1,max(1,x),0,l8,{n:12*max(0,x-1)+1}).ax().f(l8).tick(1,'1',{dy:-18}).tick(2,'2');link(T,U,x,L8(x),l8(x));U.n('24',2,24,{dx:-38,dy:4,c:'hot',a:E(q),size:27})},{v2:[-.35,2.35,-6,28],low:true}),
make('peel','times-x',['x를 곱한 넓이',R`$\displaystyle g(x)=x^2\!\int_0^x\!(t-2)\,dt-\int_0^x\!t^2(t-2)\,dt$`,'$g$가 극값을 갖는 $x$는?','아래 점을 끝까지 밀어 보자',
  '미분하면 $2x$와 넓이의 곱만 남는다. 0에서는 둘이 같이 뒤집혀 그대로고, 한 곳에서만 혼자 뒤집힌다.',R`g'(x)=x^2(x-4)=0,\ \ x=`,'4',
  [R`$\displaystyle g'(x)=2x\int_0^x(t-2)\,dt=2x\cdot\frac{x(x-4)}2=x^2(x-4)$`,'부호가 바뀌는 곳은 $x=4$뿐이다']],
  [-1.9,5,-3.4,6.3],p=>[lerp(-1.4,4.5,p),g2(lerp(-1.4,4.5,p))],(T,p,q,U)=>{const x=lerp(-1.4,4.5,p),h=t=>t*(t-4)/2;T.ax(.45).f(t=>t,{c:'alt',w:'main'}).f(h,{w:'main'}).dot(x,h(x)).dot(x,x,{c:'alt'});U.area(max(-1.4,-1.9),min(x,4),g2,0,{c:'side',n:4*(min(x,4)+1.4)+1}).area(4,max(4,x),0,g2,{n:3}).ax().f(g2);link(T,U,x,max(x,h(x)),g2(x));U.tick(4,'4',{dy:-18}).tick(0,'0',{dy:-18}).pulse(4,0,q)},{v2:[-1.9,5,-11,11],low:true}),
make('sign','odd-roots',['극값 세 개',R`$\displaystyle F(x)=\int_0^x(t^3-3t+k)\,dt$`,'극값이 세 개인 정수 $k$는 몇 개?','아래 곡선을 끌어 내려 보자',
  '아래 곡선이 축을 세 번 뚫어야 위에 극값이 셋 생긴다. 스치기만 하면 안 쳐준다.',R`-2<k<2\ \ \to\ \ `,'3',
  ['$f(t)=t^3-3t+k$ 의 극값 $k+2>0,\\ k-2<0$','$-2<k<2$ 이므로 정수는 $3$개']],
  [-2.4,2.4,-2.6,4.2],p=>[1,lerp(3.2,.4,p)-2],(T,p,q,U)=>{const k=lerp(3.2,.4,p),f=t=>t**3-3*t+k,F=x=>x**4/4-1.5*x*x+k*x+.6,rs=[];let a=-2.4,y=f(a);for(let i=1;i<=300;i++){const b=-2.4+4.8*i/300,z=f(b);if(y*z<0)rs.push(a+(b-a)*y/(y-z));a=b;y=z}T.f(F);U.ax().f(f);for(const r of rs){U.dot(r,0,{c:'alt'});T.dot(r,F(r),{c:'alt'}).tan(r,F(r),0,24);if(q>0)U.s(r,U.M.top,r,0,{w:'hair',al:.7*E(q),dash:[4,5]})}},{v2:[-2.4,2.4,-4.2,6.4],low:true}),
];
function A(t){return t*t+3*t}function g2(x){return x*x*(x-4)}
