import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['next','꺼낸 다음을 본다'],['level','평평하게 고른다'],['cross','가로세로로 나눈다'],['swap','자리만 바꿔 본다'],['step','한 번에 몇 칸인지 본다']];
const bag=(T,x,y,n,w,o={})=>{for(let i=0;i<n;i++)T.circ(x+(i%5)*.8,y-floor(i/5)*.8,.33,{fill:i<w?'pale':'line',w:'aux',...o})};
const tr=(T,x,y,s,o={})=>T.cell(x,y,.9,1.25,{size:25,...o}).n(s,x,y,{size:27,c:o.tc??'line'});
export default [
make('next','ind-mult',['하나 꺼내면 아홉 개','흰 공 4개, 검은 공 6개. 꺼낸 공은 다시 넣지 않는다','두 번 다 흰 공일 확률은?','흰 공 하나를 꺼내 보자',
  '처음에는 열 개 중 네 개. 흰 공 하나를 꺼냈으니 이제 아홉 개 중 세 개다.',R`\frac4{10}\times\frac39=`,R`\tfrac2{15}`,
  [R`첫 번째 $\dfrac4{10}$, 두 번째 $\dfrac39$`,R`$\dfrac4{10}\times\dfrac39=\dfrac2{15}$`]],
  [-.6,6.6,-3,3.1],p=>[lerp(2.4,5.8,p),lerp(1,2.2,p)+.7*sin(PI*p)],(T,p,q)=>{const g=E(q);T.poly([[-.5,1.6],[-.5,-.45],[3.7,-.45],[3.7,1.6]],{w:'main'});for(let i=0;i<10;i++){if(i==3)continue;T.circ((i%5)*.8,1-floor(i/5)*.85,.33,{fill:i<4?'pale':'line',w:'aux'})}T.circ(lerp(2.4,5.8,p),lerp(1,2.2,p)+.7*sin(PI*p),.33,{fill:'pale',w:'aux'});T.n('4/10',.4,-1.7,{size:32,a:1}).n('×',2.2,-1.7,{size:28,a:clamp(p*3-2)}).n('3/9',3.9,-1.7,{size:32,c:'hot',a:clamp(p*3-2)})},{eq:true}),
make('level','ind-lottery',['먼저 뽑으나 나중에 뽑으나','제비 10개 중 당첨 3개. $a$가 먼저, $b$가 나중에 뽑는다','$b$가 당첨될 확률은?','높은 쪽을 낮은 쪽으로 밀어 고르자',
  'a가 당첨이면 b는 9분의 2, 아니면 9분의 3이다. 고르게 펴면 10분의 3, a와 똑같다.',R`\frac3{10}\cdot\frac29+\frac7{10}\cdot\frac39=`,R`\tfrac3{10}`,
  [R`$\dfrac{6}{90}+\dfrac{21}{90}=\dfrac{27}{90}$`,R`$=\dfrac3{10}$`]],
  [-.9,10.5,-.9,4.6],p=>[6.5,lerp(3,2.7,p)],(T,p,q)=>{const g=E(q);for(let i=0;i<=4;i++)T.s(0,i,10,i,{w:'hair',al:.35});T.rect(0,0,3,lerp(2,2.7,p),{c:'side',line:'line'}).rect(3,0,10,lerp(3,2.7,p),{c:'fill',line:'line'}).s(0,2.7,10,2.7,{c:'hot',w:'aux',dash:[5,5]});T.n('2/9',0,2,{dx:-18,size:20,a:1-p}).n('3/9',10,3,{dx:-20,dy:-16,size:20,a:1-p}).w('a 당첨',1.5,.35,{size:15}).w('a 꽝',6.5,.35,{size:15}).n('3/10',5,3.5,{size:30,c:'hot',a:g}).tick(3,'3',{size:19}).tick(10,'10',{size:19}).tick(0,'0',{size:19})}),
make('cross','ind-check',['비율이 그대로면 독립','1부터 $n$까지에서 한 장. $A$는 짝수, $B$는 3의 배수','$10\\le n\\le20$에서 $A,B$가 독립인 $n$은 몇 개?','n을 20까지 늘려 보자',
  '3의 배수만 모아 놓고도 짝수 비율이 전체와 같으면 독립이다. 두 막대 높이가 맞을 때만 센다.',R`12,\,14,\,18,\,20\ \to\ `,'4',
  [R`$n\cdot n(A\cap B)=n(A)\cdot n(B)$ 를 확인한다`,'$n=12,\\,14,\\,18,\\,20$ 의 $4$개']],
  [9.1,20.9,-.34,1],p=>[10+10*p,-.13],(T,p,q)=>{const n=round(10+10*p),a=floor(n/2)/n,b=floor(n/6)/floor(n/3),ok=abs(a-b)<1e-9;T.rect(11,.05,14.4,.05+a*1.35,{c:'side',line:'line'}).rect(15.6,.05,19,.05+b*1.35,{c:ok?'fill':'soft',line:'line'}).s(10.4,.05+a*1.35,19.6,.05+a*1.35,{w:'aux',dash:[5,5],c:'hot'}).s(10.4,.05,19.6,.05,{w:'aux'}).w('전체에서 짝수',12.7,.13,{size:14}).w('3의 배수 중 짝수',17.3,.13,{size:14});T.s(10,-.13,20,-.13,{w:'aux'});for(let i=10;i<=20;i++){const o=[12,14,18,20].includes(i),on=i<=n;T.n(String(i),i,-.13,{dy:24,size:o&&on?21:17,c:o&&on?'hot':'line',a:on?1:.35}).dot(i,-.13,{s:'aux',c:o&&on?'hot':'line'})}},{secs:3.4}),
make('cross','ind-none',['둘 다 빗나가는 칸',R`맞힐 확률은 $A$가 $\dfrac35$, $B$가 $\dfrac12$`,'적어도 한 명이 맞힐 확률은?','가로선을 가운데로 내려 보자',
  '서로 상관없으니 가로세로로 자르면 된다. 둘 다 빗나가는 건 귀퉁이 한 칸뿐이다.',R`1-\tfrac25\times\tfrac12=`,R`\tfrac45`,
  [R`둘 다 못 맞힐 확률은 $\dfrac25\times\dfrac12=\dfrac15$`,R`$1-\dfrac15=\dfrac45$`]],
  [-.75,5.4,-.7,5.4],p=>[2.5,5-2.5*p],(T,p,q)=>{const y=5-2.5*p,g=E(q);T.rect(0,0,5,5,{c:'side'}).rect(0,0,3,5,{c:'fill'}).rect(0,y,3,5,{c:'fill'}).rect(3,y,5,5,{c:'fill',al:.55});T.s(3,0,3,5,{w:'main'}).s(0,y,5,y,{w:'main',c:'hot'}).rect(0,0,5,5,{c:null,line:'line',w:'main'});for(let i=1;i<5;i++)T.s(i,0,i,5,{w:'hair',al:.4*g});T.w('A 명중',1.5,0,{dy:16,size:15}).w('빗나감',4,0,{dy:16,size:15}).n('1/5',4,1.25,{size:30,a:g}).w('B 명중',4,3.75,{size:15,a:g})},{eq:true}),
make('swap','ind-trial',['차례가 달라도 확률은 같다','주사위를 5번 던진다','3의 배수가 꼭 2번 나올 확률은?','O를 다른 자리로 옮겨 보자',
  '자리를 바꿔도 곱한 값은 그대로다. 그러니 한 경우만 구해서 자리 고르는 열 가지를 곱한다.',R`10\times\left(\tfrac13\right)^2\left(\tfrac23\right)^3=`,R`\tfrac{80}{243}`,
  [R`$\,{}_5\mathrm C_2\left(\dfrac13\right)^2\left(\dfrac23\right)^3$`,R`$=10\times\dfrac8{243}=\dfrac{80}{243}$`]],
  [.3,5.7,-2.5,2.6],p=>[2+3*p,1.25*sin(PI*p)],(T,p,q)=>{const g=E(q),x=2+3*p;for(const i of[1,2,3,4,5]){if(i==2)continue;const X=i==1?1:i-clamp(p*3-(i-3));const o=i==1;tr(T,X,0,o?'O':'X',{c:o?'fill':'side'});T.n(o?'1/3':'2/3',X,-1.2,{size:21})}tr(T,x,1.25*sin(PI*p),'O',{c:'fill'});T.n('1/3',x,-1.2,{size:21});T.w('10가지',3,-2.1,{size:20,c:'hot',a:g})},{eq:true}),
make('swap','ind-last',['마지막 판은 꼭 이긴다','한 판 이길 확률이 반반, 먼저 3번 이기면 우승','$A$가 다섯 번째 판에서 우승할 확률은?','승리 하나를 다른 자리로 옮겨 보자',
  '다섯 번째는 이긴 걸로 못 박는다. 앞의 네 판에서 두 번 이길 자리만 고르면 여섯 가지.',R`\frac{\,{}_4\mathrm C_2}{2^5}=\frac6{32}=`,R`\tfrac3{16}`,
  [R`앞의 $4$판에서 $2$승: $\,{}_4\mathrm C_2\left(\dfrac12\right)^4=\dfrac6{16}$`,R`마지막 판을 이길 확률 $\dfrac12$을 곱하면 $\dfrac3{16}$`]],
  [.2,6.0,-2.4,2.6],p=>[2+2*p,1.25*sin(PI*p)],(T,p,q)=>{const x=2+2*p,g=E(q);tr(T,1,0,'승',{c:'fill',size:1});for(const i of[3,4])tr(T,i-clamp(p*2-(i-3)),0,'패',{c:'side'});tr(T,x,1.25*sin(PI*p),'승',{c:'fill'});tr(T,5.25,0,'승',{c:'hot',tc:'pale'});T.s(4.62,-1,4.62,1.1,{w:'aux',dash:[5,5]}).poly([[.55,-.85],[.55,-1.05],[4.45,-1.05],[4.45,-.85]],{w:'aux'}).w('6가지',2.5,-1.55,{size:20,c:'hot',a:g}).w('고정',5.25,-1.05,{size:16})},{eq:true}),
make('step','ind-walk',['앞면 하나가 세 칸','앞면이면 $+2$, 뒷면이면 $-1$. 동전을 6번 던진다','좌표가 3일 확률은?','뒷면을 하나씩 앞면으로 바꿔 보자',
  '모두 뒷면이면 −6이다. 하나를 앞면으로 바꿀 때마다 세 칸씩 오른쪽으로 간다.',R`\frac{\,{}_6\mathrm C_3}{2^6}=\frac{20}{64}=`,R`\tfrac5{16}`,
  ['앞면이 $h$번이면 $2h-(6-h)=3$ 에서 $h=3$',R`$\dfrac{\,{}_6\mathrm C_3}{2^6}=\dfrac{20}{64}=\dfrac5{16}$`]],
  [-7,5,-3.1,3.6],p=>[-6+9*p,0],(T,p,q)=>{const h=3*p;for(let i=0;i<6;i++){const u=clamp(h-i),w=max(.06,abs(cos(PI*u))),f=u>.5,x=-5.8+i*1.9;const P=[];for(let k=0;k<=40;k++){const a=2*PI*k/40;P.push([x+.72*w*cos(a),2.5+.8*sin(a)])}T.poly(P,{fill:f?'fill':'side',w:'main',close:true});if(w>.5)T.w(f?'앞':'뒤',x,2.5,{size:18})}T.s(-6.6,0,4.6,0,{w:'main'});for(let i=-6;i<=4;i++)T.s(i,-.18,i,.18,{w:'aux',al:.5});for(let k=0;k<=3;k++){const x=-6+3*k;T.tick(x,String(x).replace('-','−'),{size:22,a:h>=k-.02||k==3?1:.4,c:k==3?'hot':'line',dy:24});if(k<3&&h>k){const P=[],u=clamp(h-k);for(let j=0;j<=20;j++){const v=u*j/20;P.push([x+3*v,1.05*sin(PI*v)*.9])}T.poly(P,{c:'hot',w:'aux'}).n('+3',x+1.5,.95,{dy:0,size:1,a:0})}}T.n('+3',-4.5,-1.7,{size:22,c:'hot',a:E(q)}).n('+3',-1.5,-1.7,{size:22,c:'hot',a:E(q)}).n('+3',1.5,-1.7,{size:22,c:'hot',a:E(q)})},{eq:true}),
];
