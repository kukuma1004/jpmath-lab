import {make,R,E,lerp,seg,sqrt,sin,cos,PI,abs,max} from '../lib.js';
export const ideas=[['join','두 끝을 맞춘다'],['hole','구멍을 남긴다'],['far','멀리서 본다'],['chord','기울기로 읽는다'],['square','정사각형을 채운다'],['flip','뒤집어 본다']];
export default [
make('join','one-sided',['양쪽에서 오는 높이','$f(x)=x+1\\ (x<1),$ $f(x)=ax-3\\ (x\\ge1)$','$x\\to1$일 때 극한값이 있으려면 $a$는?','오른쪽 직선의 끝을 끌어 올려 보자',
  '왼쪽에서 오면 높이 2로 간다. 오른쪽 끝도 거기로 와야 한다.',R`a-3=2,\quad a=`,'5',
  [R`왼쪽에서 가면 $x+1\to2$, 오른쪽에서 가면 $ax-3\to a-3$`,'$a-3=2$ 이므로 $a=5$']],
  [-1.2,2.4,-1.6,6.4],p=>[1,2*p],(T,p,q)=>{const y=2*p,a=y+3;T.ax().tick(1,'1').lev(2,-1.2,1,{c:'hot',al:.4+.5*p}).f(x=>x+1,{b:1}).f(x=>a*x-3,{a:1,c:'alt'}).hole(1,2).vspan(1,y,2,'',1-p,{dx:-14}).n('2',1,2,{dx:-20,dy:-20,c:'hot',a:E(q),size:28}).pulse(1,2,q)}),

make('hole','zero-over-zero',['0분의 0',R`$\displaystyle\lim_{x\to2}\frac{x^2+ax+b}{x-2}=5$`,'$a$와 $b$는?','포물선을 바닥까지 내려 보자',
  '분자도 2에서 0이 되어야 폭발하지 않는다. 그러면 높이 5에 구멍 하나 뚫린 직선만 남는다.',R`x^2+ax+b=(x-2)(x+3),\ `,R`a=1,\ b=-6`,
  ['분모가 0으로 가므로 분자도 0으로 간다. 분자는 $(x-2)(x+c)$',R`극한값은 $2+c=5$ 이므로 $c=3$, 분자는 $x^2+x-6$`]],
  [-1.2,4.4,-7,9],p=>[2,4*(1-p)],(T,p,q,U)=>{const c=4*(1-p);T.ax().tick(2,'2',{a:p}).f(x=>x*x+x-6+c);T.dot(2,c);
    U.ax().s(2,U.M.bottom,2,U.M.top,{w:'aux',al:.45*(1-p)+.2,dash:[4,6]});if(c>.001){U.f(x=>x+3+c/(x-2),{b:1.999,c:'alt',w:'main'}).f(x=>x+3+c/(x-2),{a:2.001,c:'alt',w:'main'})}else U.ln(1,3).hole(2,5,{c:'hot'}).lev(5,-1.2,2,{c:'hot'}).n('5',-.9,5,{dy:-17,c:'hot',a:E(q),size:28});U.pulse(2,5,q)},{v2:[-1.2,4.4,-3,12.5],cut:.5}),

make('hole','double-zero',['제곱으로 0이 될 때',R`$\displaystyle\lim_{x\to1}\frac{x^3+ax+b}{(x-1)^2}=L$`,'$L$은?','가운데 근을 1까지 끌어 보자',
  '분모가 두 번 0이 되니 분자도 1에서 두 번 0이다. 이차항이 없으니 세 근의 합은 0, 남은 근은 −2.',R`x+2\ \to\ 1+2=`,'3',
  [R`분자는 $(x-1)^2(x+c)$ 이고 $x^2$의 계수 $c-2$가 0이므로 $c=2$`,R`분자는 $x^3-3x+2$, 곧 $a=-3,\ b=2$ 이고 $L=1+2=3$`]],
  [-2.7,2,-2.6,5],p=>[p,0],(T,p,q)=>{const r=p,t=-1-p;T.ax().f(x=>(x-1)*(x-r)*(x-t));T.dot(1,0).dot(t,0,{c:'alt'}).tick(1,'1',{dy:24}).n('−2',-2,0,{dx:-20,dy:22,c:'alt',a:E(q),size:24}).span(-2,1,0,'3',E(q,.2,.9),{dy:58,ty:-16,size:28})}),

make('hole','find-polynomial',['그래프 하나로 정하기',R`$\displaystyle\lim_{x\to\infty}\frac{f(x)-2x^3}{x^2}=3,\ \lim_{x\to1}\frac{f(x)}{x-1}=4$`,'다항함수 $f(x)$에서 $f(2)$는?','접선 끝을 돌려 보자',
  '앞의 두 항은 $2x^3+3x^2$으로 정해졌다. $x$축을 1에서 지나고, 거기 기울기가 4인 것 하나만 고르면 된다.',R`f(2)=16+12-16+3=`,'15',
  [R`$f(x)=2x^3+3x^2+px+q$ 이고 $f(1)=0,\ f'(1)=4$`,R`$12+p=4$ 에서 $p=-8$, $5+p+q=0$ 에서 $q=3$. $f(2)=15$`]],
  [-3.1,2.3,-9,20],p=>[1.75,.75*lerp(-7,4,p)],(T,p,q)=>{const m=lerp(-7,4,p),a=m-12,f=x=>2*x**3+3*x*x+a*x-5-a;T.ax().f(f).f(x=>m*(x-1),{a:.1,b:1.9,c:'alt',w:'main'}).dot(1,0).tick(1,'1',{dy:26}).drop(2,15*E(q),0,{al:E(q)});if(q>0)T.dot(2,15,{c:'hot',al:E(q)});T.pulse(2,15,q)}),

make('far','degree-race',['누가 더 빠른가',R`$\displaystyle\lim_{x\to\infty}\frac{ax^2+bx+1}{2x-3}=4$`,'$a$는 0이어야 한다. $b$는?','오른쪽 끝을 내려 보자',
  '$x^2$이 조금이라도 남아 있으면 끝없이 올라간다. 지우고 나면 $b$와 2의 비만 남는다.',R`\frac b2=4,\quad b=`,'8',
  ['$a\\ne0$이면 분자의 차수가 더 높아 발산하므로 $a=0$',R`$\dfrac{bx+1}{2x-3}\to\dfrac b2=4$ 이므로 $b=8$`]],
  [0,42,-.6,13],p=>[37,(.34*(1-p)*1369+297)/71],(T,p,q)=>{const a=.34*(1-p);T.ax().lev(4,0,42,{c:'hot'}).f(x=>(a*x*x+8*x+1)/(2*x-3),{a:1.6}).n('4',1.2,4,{dy:19,c:'hot',a:E(q),size:30}).pulse(37,4.18,q)}),

make('far','squeeze',['끼인 함수',R`양수 $x$에서 $3x^2-2x\le f(x)\le3x^2+4$`,R`$\dfrac{f(x)}{x^2+1}$ 의 극한값은?`,'점을 오른쪽 멀리 끌어 보자',
  '위도 아래도 3으로 모인다. 사이에 낀 함수는 갈 데가 없다.',R`3\le\lim_{x\to\infty}\frac{f(x)}{x^2+1}\le`,'3',
  [R`$x^2+1>0$ 이므로 $\dfrac{3x^2-2x}{x^2+1}\le\dfrac{f(x)}{x^2+1}\le\dfrac{3x^2+4}{x^2+1}$`,'양 끝이 모두 3으로 가므로 가운데도 3']],
  [0,15,-.5,4.6],p=>[1.2+12.6*p,G(1.2+12.6*p)],(T,p,q)=>{const x=1.2+12.6*p;T.ax().solid(0,15,LO,HI,{c:'soft'}).f(LO,{c:'alt',w:'main',a:0}).f(HI,{c:'alt',w:'main',a:0}).f(G,{a:0}).s(x,LO(x),x,HI(x),{c:'hot',w:'main'}).lev(3,0,15,{c:'hot',al:.6*E(q)}).n('3',14.2,3,{dy:-20,c:'hot',a:E(q),size:30})}),

make('chord','conjugate',['근호가 있는 0분의 0',R`$\displaystyle\lim_{x\to3}\frac{\sqrt{x+1}-2}{x-3}$`,'이 극한값은?','점을 왼쪽으로 붙여 보자',
  '두 점을 잇는 직선의 기울기다. 점이 3에 닿는 순간 가로 4에 세로 1.',R`\frac1{\sqrt{3+1}+2}=`,R`\tfrac14`,
  [R`$\dfrac{\sqrt{x+1}-2}{x-3}=\dfrac{(x+1)-4}{(x-3)(\sqrt{x+1}+2)}=\dfrac1{\sqrt{x+1}+2}$`,R`$x\to3$이면 $\dfrac1{2+2}=\dfrac14$`]],
  [-1.3,9.6,-.5,4.2],p=>[8.6-5.6*p,sqrt(9.6-5.6*p)],(T,p,q)=>{const x=8.6-5.6*p,m=1/(sqrt(x+1)+2),g=E(q);T.ax().tick(3,'3').f(x=>sqrt(x+1),{a:-1}).ln(m,2-3*m).drop(3,2).dot(3,2);if(g>0)T.span(3,3+4*g,2,'4',g,{c:'hot',dy:0,ty:18}).vspan(7,2,2+g,'1',g)}),

make('square','half-a',['근호 안의 6x',R`$\displaystyle\lim_{x\to\infty}\left(\sqrt{x^2+6x}-\sqrt{x^2-2x}\right)$`,'이 극한값은?','정사각형을 크게 키워 보자',
  '$6x$를 반씩 두 변에 붙이면 한 변이 3 늘어난다. 모자란 귀퉁이는 커질수록 티도 안 난다. $-2x$는 1이 줄어든다.',R`3-(-1)=`,'4',
  [R`$\sqrt{x^2+6x}-x=\dfrac{6x}{\sqrt{x^2+6x}+x}\to3$`,R`$\sqrt{x^2-2x}-x\to-1$ 이므로 차는 $3-(-1)=4$`]],
  [-.9,10.4,-1.2,10.2],p=>{const x=3.4*18**p,s=9.4*x/(x+3);return[s,s]},(T,p,q)=>{const X=3.4*18**p,u=9.4/(X+3),s=X*u,d=3*u;
    T.rect(0,0,s,s,{c:'side'}).rect(s,0,s+d,s,{c:'fill'}).rect(0,s,s,s+d,{c:'fill'}).rect(s,s,s+d,s+d,{c:'bg',line:'line',dash:[3,4]}).rect(0,0,s,s,{c:null,line:'line'}).i('x',s/2,s/2,{size:38}).n('3',s/2,s+d,{dy:-15,c:'hot',size:26}).n('3',s+d,s/2,{dx:14,c:'hot',size:26})},{eq:true}),

make('flip','minus-infinity',['왼쪽 끝으로 갈 때',R`$\displaystyle\lim_{x\to-\infty}\left(\sqrt{4x^2+x}+2x\right)$`,'이 극한값은?','왼쪽을 접어 오른쪽으로 넘겨 보자',
  '$x=-t$로 넘기면 $t$가 커지는 평범한 문제다. 곡선은 직선 바로 아래를 나란히 따라간다.',R`\sqrt{4t^2-t}-2t\ \to\ \frac{-1}{2\cdot2}=`,R`-\tfrac14`,
  [R`$x=-t$ 라 하면 $\sqrt{4t^2-t}-2t=\dfrac{-t}{\sqrt{4t^2-t}+2t}$`,R`$t\to\infty$이면 $\dfrac{-1}{2+2}=-\dfrac14$`]],
  [-1.5,1.5,-.25,2.7],p=>[-cos(PI*p)*1.05,sqrt(4*1.1025-1.05)],(T,p,q)=>{const s=-cos(PI*p),c=abs(s),P=[],L=[];for(let i=0;i<=60;i++){const t=.25+1.2*i/60;P.push([s*t,sqrt(max(0,4*t*t-t))])}T.ax().ay().poly([[0,0],[s*1.35,2.7]],{c:'alt'}).poly(P,{w:'hero'}).i(p<.5?'x':'t',s*1.4,0,{dy:20,a:c}).vspan(1.3,sqrt(4*1.69-1.3),2.6,'',E(q),{c:'hot'})}),
];
function LO(x){return(3*x*x-2*x)/(x*x+1)}function HI(x){return(3*x*x+4)/(x*x+1)}
function G(x){const w=.5+.42*sin(1.9*x);return lerp(LO(x),HI(x),w)}
