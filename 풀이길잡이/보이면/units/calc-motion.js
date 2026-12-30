import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min} from '../lib.js';
export const ideas=[['pair','위치와 속도를 겹쳐 본다'],['gap','둘의 차이만 본다'],['area','넓이로 거리를 잰다'],['road','길을 펴 본다']];
// 위쪽에는 실제로 움직이는 길. 지나온 자취가 남고, 되돌아갈 때는 한 줄 아래로 내려 그린다
const road=(T,x,t,turns,{c='line'}={})=>{const M=T.M,ts=[0,...turns.filter(u=>u<t),t],y=i=>1.5-i*1;T.s(M.left,0,M.right,0,{w:'aux',al:.0});for(let i=1;i<ts.length;i++){const a=x(ts[i-1]),b=x(ts[i]),Y=y(i-1);T.s(a,Y,b,Y,{w:'hero',c:i%2?'alt':'hot',butt:true});if(i<ts.length-1)T.s(b,Y,b,y(i),{w:'aux'})}const Y=y(ts.length-2);T.dot(x(t),Y,{s:'hero',c:'line'});return Y};
const ln=(U,t,y)=>U.s(t,0,t,y,{w:'hair',dash:[4,5],al:.7});
const ar=(U,a,b,f,n=10)=>U.area(a,b,0,f,{n:(b-a)*n+1}),X1=t=>t**3-9*t*t+24*t,v2=t=>t*t-4*t+3,D=t=>t*(t-1)*(t-3),v3=t=>3*t*t-6*t,X3=t=>t**3-3*t*t,v5=t=>3*t*t-14*t+12,X5=t=>t*(t-3)*(t-4),v6=t=>t<3?t*t-2*t:2*t-3,X6=t=>t<3?t**3/3-t*t:(t-3)*(t),v7=t=>3*t*t-12*t+9,X7=t=>t**3-6*t*t+9*t,v8=t=>4*t**3-12*t*t+8*t,X8=t=>t*t*(t-2)**2;
export default [
make('pair','direction-change',['돌아서는 순간','위치 $x(t)=t^3-9t^2+24t$','방향을 바꾸는 시각을 모두 더하면?','시각을 5까지 밀어 보자',
  '돌아서려면 한 번 멈춰야 한다. 속도의 부호가 바뀌는 시각만 고른다.','2+4=','6',
  ['$v(t)=3t^2-18t+24=3(t-2)(t-4)$','두 근에서 모두 부호가 바뀌므로 $2+4=6$']],
  [-1.5,23,-1.6,2.6],p=>[5*p,3*(5*p-2)*(5*p-4)],(T,p,q,U)=>{const t=5*p,f=t=>3*(t-2)*(t-4);road(T,X1,t,[2,4]);T.dot(0,1.5,{s:'aux'});U.area(0,min(t,2),0,f,{c:'side',n:8*min(t,2)+1}).area(2,clamp(t,2,4),f,0,{n:8*(clamp(t,2,4)-2)+1}).area(4,max(4,t),0,f,{c:'side',n:8*max(0,t-4)+1}).ax().f(f,{a:0}).tick(2,'2',{dy:-18}).tick(4,'4',{dy:-18}).pulse(2,0,q).pulse(4,0,q)},{v2:[-.3,5.5,-5.5,26],cut:.3,low:true}),
make('pair','speed-change',['빨라질까 느려질까','속도 $v(t)=t^2-4t+3$','0부터 4까지 속력이 줄어드는 시간은?','시각을 4까지 밀어 보자',
  '속력은 0에서 떨어진 거리다. 곡선이 축 쪽으로 다가갈 때만 줄어든다.','1+1=','2',
  ['$v=(t-1)(t-3),\\ a=2t-4$ 의 부호가 다르면 속력이 준다','$0<t<1$ 과 $2<t<3$. 길이의 합은 $2$']],
  [-.35,4.35,-2,3.9],p=>[4*p,v2(4*p)],(T,p,q)=>{const t=4*p,g=E(q);for(const[a,b]of[[0,1],[2,3]])if(t>a)T.rect(a,-2,min(b,t),3.9,{c:'soft'});T.ax().f(v2,{al:.3,w:'main'}).f(v2,{a:0,b:t}).s(t,0,t,v2(t),{c:'hot',w:'hero',butt:true}).tick(1,'1',{dy:20}).tick(2,'2',{dy:-18}).tick(3,'3',{dy:20}).span(0,1,-1.5,'1',g,{}).span(2,3,-1.5,'1',g,{})}),
make('gap','meeting',['만나는 때','$x_1=t^3+t,\\ \\ x_2=4t^2-2t$','출발한 뒤 만나는 시각을 모두 더하면?','시각을 끝까지 밀어 보자',
  '둘을 따로 볼 것 없다. 둘 사이의 거리만 그려 놓고 0이 되는 때를 찾는다.','1+3=','4',
  ['$x_1-x_2=t^3-4t^2+3t=t(t-1)(t-3)$','$t>0$에서 $t=1,\\,3$. 합은 $4$']],
  [-.3,3.55,-3,38],p=>[3.3*p,D(3.3*p)],(T,p,q,U)=>{const t=3.3*p,a=t=>t**3+t,b=t=>4*t*t-2*t;T.ax(.35).f(b,{a:0,c:'alt',w:'main'}).f(a,{a:0,w:'main'}).s(t,a(t),t,b(t),{c:'hot',w:'hero',butt:true}).dot(t,b(t),{c:'alt'}).dot(t,a(t));ar(U,0,t,D);U.ax().f(D,{a:0}).tick(1,'1',{dy:20}).tick(3,'3',{dy:-18}).pulse(1,0,q).pulse(3,0,q)},{v2:[-.3,3.55,-2.9,3.2],low:true}),
make('area','displacement-distance',['돌아와도 걸은 건 걸은 것','속도 $v(t)=3t^2-6t$','3초 동안 위치는 그대로다. 움직인 거리는?','시각을 3까지 밀어 보자',
  '아래 넓이만큼 뒤로 갔다가 위 넓이만큼 돌아왔다. 거리는 둘을 더한다.','4+4=','8',
  [R`$\displaystyle\int_0^3v\,dt=27-27=0$`,R`$\displaystyle\int_0^2(6t-3t^2)dt+\int_2^3(3t^2-6t)dt=4+4=8$`]],
  [-4.6,.6,-.6,2.6],p=>[3*p,v3(3*p)],(T,p,q,U)=>{const t=3*p;road(T,X3,t,[2]);T.dot(0,1.5,{s:'aux'}).w('출발',0,1.5,{dy:-20,size:15});U.area(0,min(t,2),v3,0,{c:'side',n:12*min(t,2)+1}).area(2,max(2,t),0,v3,{n:12*max(0,t-2)+1}).ax().f(v3,{a:0}).tick(2,'2',{dy:-18}).tick(3,'3').n('4',1,-1.3,{size:28,a:E(q)}).n('4',2.72,2,{size:26,a:E(q)})},{v2:[-.25,3.35,-4,10],cut:.28,low:true}),
make('area','return-origin',['처음 돌아온 때','속도 $v(t)=3t^2-14t+12$','원점에 처음 돌아오는 시각은?','시각을 밀어 원점으로 돌아오자',
  '나간 넓이만큼 되돌아오면 원점이다. 적분이 처음 0이 되는 때를 찾는다.',R`T(T-3)(T-4)=0,\ \ T=`,'3',
  [R`$\displaystyle\int_0^Tv\,dt=T^3-7T^2+12T=T(T-3)(T-4)$`,'$T>0$에서 가장 작은 값은 $3$']],
  [-.8,7,-.6,2.6],p=>[3*p,v5(3*p)],(T,p,q,U)=>{const t=3*p,r=(7-sqrt(13))/3;road(T,X5,t,[r]);T.s(0,-.6,0,2.4,{w:'aux',al:.6});U.area(0,min(t,r),0,v5,{c:'side',n:10*min(t,r)+1}).area(r,max(r,t),v5,0,{n:10*max(0,t-r)+1}).ax().f(v5,{a:0}).tick(3,'3',{dy:-18});T.pulse(0,.5,q)},{v2:[-.3,4.4,-6,13.5],cut:.28,low:true}),
make('area','piecewise-velocity',['중간에 식이 바뀌면','3초까지 $v=t^2-2t$, 그 뒤로는 가속도가 $2$','4초 동안 움직인 거리는?','시각을 4까지 밀어 보자',
  '3초의 속도 3에서 이어 그린다. 그다음부터는 기울기 2인 직선이다. 넓이 셋을 더하자.',R`\tfrac43+\tfrac43+4=`,R`\tfrac{20}3`,
  ['$v(3)=3$ 이므로 $t\\ge3$에서 $v(t)=2t-3$',R`$\displaystyle\int_0^2(2t-t^2)dt+\int_2^3(t^2-2t)dt+\int_3^4(2t-3)dt=\frac{20}3$`]],
  [-.35,4.3,-1.7,5.8],p=>[4*p,v6(4*p)],(T,p,q)=>{const t=4*p,g=E(q);T.area(0,min(t,2),v6,0,{c:'side',n:9*min(t,2)+1}).area(2,clamp(t,2,3),0,v6,{n:9*(clamp(t,2,3)-2)+1}).area(3,max(3,t),0,v6,{c:'fill',n:9*max(0,t-3)+1}).ax().f(v6,{a:0,b:3}).f(v6,{a:3,b:4,c:'alt',w:'hero'}).dot(3,3).tick(2,'2',{dy:20}).tick(3,'3').tick(4,'4').n('4/3',1,-.4,{size:24,a:g}).n('4/3',2.72,.55,{size:20,a:g}).n('4',3.5,1.7,{size:28,a:g})}),
make('road','farthest-position',['제일 멀리 간 곳','속도 $v(t)=3t^2-12t+9$','0부터 5까지 위치의 최댓값은?','시각을 5까지 밀어 보자',
  '1초에 한 번 돌아섰지만 거기가 끝이 아니다. 마지막 순간도 꼭 재 본다.','125-150+45=','20',
  ['$x(t)=t^3-6t^2+9t$, $x(1)=4$','$x(5)=125-150+45=20$ 이 더 크다']],
  [-1.5,22,-1.6,2.6],p=>[5*p,X7(5*p)],(T,p,q,U)=>{const t=5*p;road(T,X7,t,[1,3]);T.dot(0,1.5,{s:'aux'});U.ax().f(X7,{a:0,al:.25,w:'main'}).f(X7,{a:0,b:t}).lev(4,0,1,{c:'alt',al:t>1?.8:0}).tick(1,'1').tick(5,'5').n('4',1,4,{dy:-18,a:t>1?1:0}).lev(20,0,5,{c:'hot',al:E(q)}).n('20',.6,20,{dy:18,dx:0,c:'hot',a:E(q),size:27})},{v2:[-.3,5.4,-2.5,22.5],cut:.3,low:true}),
make('road','round-trip',['갔다 오면 절반','속도 $v(t)=4t^3-12t^2+8t$, 2초 동안 움직인 거리는 2','가장 멀리 간 거리는?','시각을 2까지 밀어 보자',
  '한 번 돌아서서 출발점으로 왔다. 걸은 길의 절반이 제일 먼 곳이다.',R`2\div2=`,'1',
  ['$x(t)=t^2(t-2)^2$ 이므로 $x(0)=x(2)=0$','$t=1$에서 한 번 돌아선다. 가장 먼 거리는 $x(1)=1$']],
  [-.15,1.25,-.6,2.6],p=>[2*p,v8(2*p)],(T,p,q,U)=>{const t=2*p;road(T,X8,t,[1]);T.s(0,-.4,0,2.3,{w:'aux',al:.6}).span(0,1,.5,'1',E(q),{dy:22,ty:18});U.area(0,min(t,1),0,v8,{c:'side',n:18*min(t,1)+1}).area(1,max(1,t),v8,0,{n:18*max(0,t-1)+1}).ax().f(v8,{a:0,b:2}).tick(1,'1',{dy:-18}).tick(2,'2',{dy:-18})},{v2:[-.15,2.2,-2.1,2.1],cut:.36,low:true}),
];
