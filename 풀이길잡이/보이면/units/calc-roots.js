import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min} from '../lib.js';
export const ideas=[['level','수평선을 민다'],['fold','접어 올린다'],['touch','바닥에 닿게 한다'],['pivot','못 박힌 직선을 돌린다'],['flat','한쪽으로 모은다'],['lift','전부 들어 올린다']];
const h1=x=>2*x**3-3*x*x-12*x,w=x=>x**3-3*x;
const rt=(f,a,b,n=300)=>{const r=[];let y=f(a);for(let i=1;i<=n;i++){const x=a+(b-a)*i/n,z=f(x);if(y*z<=0&&y!=0){let l=x-(b-a)/n,h=x;for(let j=0;j<30;j++){const m=(l+h)/2;f(m)*y>0?l=m:h=m}r.push(l)}y=z}return r};
export default [
make('level','horizontal-line',['수평선으로 세기','$2x^3-3x^2-12x-k=0$','근이 셋인 정수 $k$는 몇 개?','수평선을 골짜기까지 내려 보자',
  '$k$만 떼어 놓으면 수평선이다. 꼭대기와 골짜기 사이에 있을 때만 세 번 만난다.','7-(-20)-1=','26',
  ['$f(x)=2x^3-3x^2-12x$ 의 극댓값 $f(-1)=7$, 극솟값 $f(2)=-20$','$-20<k<7$ 이므로 정수는 $26$개']],
  [-2.9,4.2,-28,19],p=>[3.85,lerp(12,-20,p)],(T,p,q)=>{const k=lerp(12,-20,p);if(k<7)T.rect(-2.9,7,4.2,max(k,-20),{c:'soft'});T.ax(.3).f(h1).s(-2.9,k,4.2,k,{c:'hot'});for(const x of rt(x=>h1(x)-k,-2.9,4.2))T.dot(x,k,{c:'hot'});T.dot(-1,7).dot(2,-20).n('7',-1,7,{dy:-20,size:24}).n('−20',2,-20,{dy:21,size:24})}),
make('level','interval-count',['구간을 잘라 놓고 세기','$x^3-3x=k$','0부터 2까지 근이 둘인 정수 $k$는 몇 개?','수평선을 내려 보자',
  '곡선을 0부터 2까지만 남긴다. 왼쪽 끝 0과 바닥 −2 사이에서만 두 번 만난다.',R`-2<k\le0\ \to\ -1,\,0\ \to\ `,'2',
  ['$[0,2]$에서 $0\\to-2\\to2$ 로 움직인다','두 번 만나는 것은 $-2<k\\le0$, 정수는 $-1,\\,0$']],
  [-.8,2.9,-3,3],p=>[2.6,lerp(1.4,-1,p)],(T,p,q)=>{const k=lerp(1.4,-1,p),g=E(q);T.rect(-.8,-2,2.9,0,{c:'soft'}).ax(.3).f(w,{w:'aux',al:.3}).f(w,{a:0,b:2}).s(-.8,k,2.9,k,{c:'hot'}).s(-.8,0,2.9,0,{c:'hot',al:g});for(const y of[k,...(g>.5?[0]:[])])for(const x of y==0?[0,sqrt(3)]:rt(x=>w(x)-y,0,2))T.dot(x,y,{c:'hot'});T.dot(0,0,{s:'aux'}).dot(2,2,{s:'aux'}).n('0',-.55,0,{dy:-16,size:22}).n('−2',-.5,-2,{dy:-16,size:22}).n('−1',-.5,-1,{dy:-16,size:22,c:'hot',a:g})}),
make('fold','abs-count',['절댓값은 접는다','$|x^3-3x|=k$','서로 다른 근이 4개인 $k$는?','아래쪽 골짜기를 접어 올려 보자',
  '접으면 봉우리 둘의 높이가 같다. 그 꼭대기를 스치는 수평선이 네 번 만난다.',R`2+2=4\ \ \to\ \ k=`,'2',
  ['$x^3-3x$ 의 극값은 $\\pm2$','$0<k<2$이면 6개, $k=2$이면 4개, $k>2$이면 2개']],
  [-2.35,2.35,-3,4.2],p=>[1,-2+4*p],(T,p,q)=>{const s=1-2*p,g=E(q),r=sqrt(3),F=x=>w(x)<0?w(x)*s:w(x);T.ax().f(w,{w:'aux',dash:[4,6],al:.5*p}).f(F).f(F,{a:0,b:r,c:'alt'}).f(F,{b:-r,c:'alt'});if(g>0){T.s(-2.35*g,2,2.35*g,2,{c:'hot'});for(const x of[-2,-1,1,2])T.dot(x,2,{c:'hot',al:seg(q,.4,.8)})}},{still:[1,1]}),
make('touch','extrema-product',['스치는 극값','$x^3-3ax+2=0\\ (a>0)$','서로 다른 근이 2개인 $a$는?','골짜기를 바닥까지 올려 보자',
  '근이 둘이면 봉우리 하나가 $x$축에 닿은 것이다. 극값 하나가 0이다.',R`2-2a\sqrt a=0,\quad a=`,'1',
  [R`극점은 $x=\pm\sqrt a$, 극값은 $2\pm2a\sqrt a$`,'극댓값 $\\times$ 극솟값 $=4-4a^3=0$ 에서 $a=1$']],
  [-3,2.7,-4.2,8.4],p=>{const a=lerp(1.8,1,p);return[sqrt(a),2-2*a*sqrt(a)]},(T,p,q)=>{const a=lerp(1.8,1,p),f=x=>x**3-3*a*x+2;T.ax().f(f).dot(0,2,{s:'aux'});for(const x of rt(f,-3,2.7))if(p<1||x<0)T.dot(x,0,{c:'alt'});T.tan(sqrt(a),f(sqrt(a)),0,40).pulse(1,0,q)}),
make('pivot','rotating-line',['(0, 2)에 못 박힌 직선','$y=x^3-x$ 와 $y=mx+2$','세 점에서 만나는 정수 $m$의 최솟값은?','직선 끝을 돌려 보자',
  '기울기가 2일 때 왼쪽 봉우리에 닿는다. 그보다 가팔라야 세 번 만난다.',R`m>2\ \ \to\ \ m=`,'3',
  [R`접점 $t$에서 그은 접선이 $(0,2)$를 지나면 $2=-2t^3$, $t=-1$, 기울기 $2$`,'$m>2$ 이어야 하므로 정수의 최솟값은 $3$']],
  [-2.3,2.75,-6.6,8.8],p=>[-1.85,2-1.85*3*p],(T,p,q)=>{const m=3*p,f=x=>x**3-x,g=E(q);T.ax(.4).ln(2,2,{w:'aux',c:'line',al:.6*g}).dot(-1,0,{s:'aux',al:g}).f(f).ln(m,2);for(const x of rt(x=>f(x)-m*x-2,-2.2,2.7,601))T.dot(x,m*x+2,{c:'hot'});T.dot(0,2).n('2',0,2,{dx:18,dy:8,size:22}).pulse(0,2,q)}),
make('flat','difference-function',['두 곡선의 차','$y=x^3-x^2+2x$ 와 $y=2x^2+11x+k$','세 점에서 만나는 정수 $k$는 몇 개?','포물선 끝을 눌러 평평하게 펴 보자',
  '포물선에서 $k$만 남기고 전부 넘긴다. 한쪽은 수평선, 다른 쪽은 삼차함수 하나다.','5-(-27)-1=','31',
  ['$x^3-3x^2-9x=k$. 왼쪽의 극댓값은 $5$, 극솟값은 $-27$','$-27<k<5$ 이므로 정수는 $31$개']],
  p=>[-3,5.6,lerp(-22,-34,p),lerp(96,17,p)],p=>[4.35,(1-p)*P2(4.35)-9],(T,p,q)=>{const f=x=>x**3-x*x+2*x-p*P2(x),g=x=>(1-p)*P2(x)-9,e=E(q);if(e>0)T.rect(-3,-27,5.6,5,{c:'soft',al:e});T.ax(.35).f(f).f(g,{c:'alt',w:'main'});for(const x of rt(x=>f(x)-g(x),-3,5.6))T.dot(x,g(x),{c:'alt'});T.dot(-1,f(-1),{al:e}).dot(3,f(3),{al:e}).n('5',-1,5,{dy:-19,a:e,size:25}).n('−27',3,-27,{dy:20,a:e,size:25})}),
make('lift','always-nonneg',['언제나 0 이상','$x^4-4x+a\\ge0$','늘 성립하는 가장 작은 $a$는?','곡선의 바닥을 들어 올려 보자',
  '제일 낮은 한 곳만 0 위에 있으면 나머지는 볼 것도 없다.',R`1-4+a=0,\quad a=`,'3',
  [R`$h'(x)=4x^3-4=0$ 에서 $x=1$, 최솟값 $h(1)=a-3$`,'$a-3\\ge0$ 이므로 최솟값은 $3$']],
  [-1.5,2.15,-4,8.6],p=>[1,3*p-3],(T,p,q)=>{const c=3*p-3,f=x=>x**4-4*x+3+c,r=rt(f,-1.5,2.15);if(r.length>1&&p<1)T.area(r[0],r[1],f,0,{n:(r[1]-r[0])*14+1});T.ax().f(f).tick(1,'1',{dy:p>.5?22:-18}).pulse(1,0,q)}),
make('lift','interval-inequality',['0 이상에서만 성립하면',R`$x\ge0$일 때 $x^3+k\ge3x^2$`,'가장 작은 $k$는?','골짜기를 바닥까지 들어 올려 보자',
  '왼쪽은 상관없다. 0부터 오른쪽만 보면 제일 낮은 곳은 2다.',R`8-12+k=0,\quad k=`,'4',
  [R`$h(x)=x^3-3x^2+k,\ h'(x)=3x(x-2)$`,'$x\\ge0$에서 최솟값은 $h(2)=k-4\\ge0$, 곧 $k\\ge4$']],
  [-1.2,3.6,-4.7,8],p=>[2,4*p-4],(T,p,q)=>{const k=4*p,f=x=>x**3-3*x*x+k,r=rt(f,.001,3.6);T.rect(0,-4.7,3.75,8,{c:'soft'});if(p<1)T.area(r.length>1?r[0]:0,r.at(-1)??3,f,0,{n:30});T.ax().f(f,{w:'aux',al:.4,b:0}).f(f,{a:0}).dot(0,k).tick(2,'2',{dy:p>.5?22:-18}).tick(0,'0',{dx:0,dy:20}).pulse(2,0,q)}),
];
function P2(x){return 2*x*x+11*x}
