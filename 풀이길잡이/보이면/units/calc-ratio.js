// 「그래프의 비율과 넓이」 13문제의 그림.
// draw(K,p,q): p는 손으로 끄는 만큼(0~1), q는 다 끈 뒤 저절로 이어지는 마무리(0~1). 같은 p, q면 같은 그림이다.
// at(K,p): 손잡이가 있을 자리.
import {PI,sin,cos,abs,min,max,sqrt,clamp,lerp,seg,range} from '../kit.js';

const num=(K,s,p,o={})=>K.sym(s,p[0],p[1],{up:true,size:22,keep:true,...o});
const tag=(K,s,p,o={})=>K.sym(s,p[0],p[1],{word:true,size:15,keep:true,...o});
// 축 위의 눈금과 숫자
const tick=(K,M,x,s,a=1,dy=20,c='line')=>{const p=M(x,0);K.line([[p[0],p[1]-5*K.k],[p[0],p[1]+5*K.k]],'aux','line',{a});num(K,s,[p[0],p[1]+dy*K.k],{size:19,a,c})};
// 길이를 재는 줄. g만큼 그려진다
const span=(K,a,b,s,g=1,{c='line',dy=-16,size=24}={})=>{if(g<=0)return;const m=(a[0]+b[0])/2,h=(b[0]-a[0])/2*g,y=a[1],t=6*K.k;K.line([[m-h,y],[m+h,y]],'aux',c);for(const s of[-1,1])K.line([[m+s*h,y-t],[m+s*h,y+t]],'aux',c);num(K,s,[m,y+dy*K.k],{size,c,a:clamp(g*2-1)})};
// 세로 막대로 채운 넓이. 막대마다 위아래로만 움직인다
const slats=(K,M,a,b,lo,hi,c='fill',al=1,n=30)=>{for(let i=0;i<n;i++){const x0=a+(b-a)*i/n,x1=a+(b-a)*(i+1)/n,g=.55*K.k,P=[],Q=[];for(let j=0;j<=4;j++){const x=lerp(x0,x1,j/4),r=M(x,hi(x)),s=M(x,lo(x)),X=clamp(r[0],M(x0,0)[0]+g,M(x1,0)[0]-g);P.push([X,r[1]]);Q.unshift([X,s[1]])}K.area([...P,...Q],c,al)}};
const PADS=[14,18,14,30];
const view=(K,x,y0,y1,p,pads=PADS)=>K.fit(x[0],x[1],lerp(y0[0],y1[0],p),lerp(y0[1],y1[1],p),{pads});
const axis=(K,M,a=.5)=>K.line([[0,M(0,0)[1]],[K.W,M(0,0)[1]]],'aux','line',{a});
const inside=(K,M,f,w='hero',c='line',o={})=>K.fnIn(M,f,M.left,M.right,M.bottom,M.top,w,c,o);

// 직선을 눕히는 장면 셋이 함께 쓴다. f는 곡선, l은 직선, 둘러싸인 곳은 [a,b], 손잡이는 직선 위 x=h
const lay=({f,l,a,b,h,x,y0,y1,end})=>({
  at:(K,p)=>view(K,x,y0,y1,p)(h,l(h)*(1-p)),
  draw(K,p,q){const M=view(K,x,y0,y1,p),F=t=>f(t)-p*l(t),L=t=>l(t)*(1-p);axis(K,M,.3+.3*p);
    slats(K,M,a,b,t=>min(F(t),L(t)),t=>max(F(t),L(t)));inside(K,M,F);
    K.line([M(M.left,L(M.left)),M(M.right,L(M.right))],'main','alt');
    K.dot(M(a,L(a)),'main','line');K.dot(M(b,L(b)),'main','line');end(K,M,q)}});

const S=[];
const add=(idea,s)=>S.push({idea,...s});

/* 1. 눕힌다 */
add('lay',{id:'sixth',secs:2.1,name:'포물선과 직선',drag:'직선 끝을 아래로 끌어 보자',
  q:String.raw`$y=x^2-2x$ 와 $y=x+4$`,ask:'둘 사이에 갇힌 넓이는?',
  line:'직선을 눕히자. 막대 길이가 그대로니까 넓이도 그대로다.',
  f:String.raw`\tfrac16\cdot 5^3=`,a:String.raw`\tfrac{125}{6}`,
  write:[String.raw`$x^2-2x=x+4$ 에서 $x=-1,\ 4$`,String.raw`$\displaystyle\int_{-1}^{4}\{(x+4)-(x^2-2x)\}\,dx=\int_{-1}^{4}-(x+1)(x-4)\,dx=\frac{(4+1)^3}{6}=\frac{125}{6}$`],
  ...lay({f:x=>x*x-2*x,l:x=>x+4,a:-1,b:4,h:4,x:[-2.5,5.5],y0:[-4,12.5],y1:[-8.2,4],
    end(K,M,q){const y=-34*K.k,A=M(-1,0),B=M(4,0);span(K,[A[0],A[1]+y],[B[0],B[1]+y],'5',seg(q,0,.6),{c:'hot',size:30})}})});

{const t=x=>max(-2*x-1,6*x-9),f=x=>x*x,x=[-2.3,4.3],y0=[-5,13],y1=[-1.6,7.5];
add('lay',{id:'two-tangents',secs:2.1,name:'포물선과 두 접선',drag:'뾰족한 곳을 위로 끌어 보자',
  q:String.raw`$y=x^2$ 위의 $(-1,1),\ (3,9)$`,ask:'두 점에서 그은 접선과 곡선 사이의 넓이는?',
  line:'접선 둘을 바닥까지 들어 올리자. 상자의 딱 3분의 1이다.',
  f:String.raw`\tfrac13\,(4\times4)=`,a:String.raw`\tfrac{16}{3}`,
  write:[String.raw`접선은 $y=-2x-1,\ y=6x-9$ 이고 $x=1$ 에서 만난다.`,String.raw`$\displaystyle\int_{-1}^{1}(x+1)^2dx+\int_{1}^{3}(x-3)^2dx=\frac83+\frac83=\frac{16}{3}$`],
  at:(K,p)=>view(K,x,y0,y1,p)(1,-3*(1-p)),
  draw(K,p,q){const M=view(K,x,y0,y1,p),F=u=>f(u)-p*t(u),g=seg(q,0,.7);axis(K,M,.3+.3*p);
    if(g>0){K.rect(M(-1,0),M(3,4*g),'soft');}
    slats(K,M,-1,1,u=>t(u)*(1-p),F,'fill',1,16);slats(K,M,1,3,u=>t(u)*(1-p),F,'fill',1,16);
    // 위로 솟은 곡선은 두 접점 사이에서만 뾰족해진다
    inside(K,M,F);
    for(const[a,b,l]of[[M.left,1,u=>-2*u-1],[1,M.right,u=>6*u-9]])K.fnIn(M,u=>l(u)*(1-p),a,b,M.bottom,M.top,'main','alt');
    K.dot(M(-1,1-p),'main','line');K.dot(M(3,9-9*p),'main','line');
    if(g>0){K.box(M(-1,0),M(3,4*g),'aux','line',{a:.9});const a=seg(q,.6,1);num(K,'4',[M(1,0)[0],M(1,4)[1]-18*K.k],{size:28,a,c:'line'});num(K,'4',[M(3,2)[0]+17*K.k,M(3,2)[1]],{size:28,a,c:'line'})}}})}

add('lay',{id:'twelfth',secs:2.1,name:'삼차함수와 접선',drag:'직선 끝을 위로 끌어 보자',
  q:String.raw`$y=x^3-x$ 와 $(1,0)$ 에서 그은 접선`,ask:'둘 사이에 갇힌 넓이는?',
  line:'접선도 눕히자. 바닥에 한 번 닿고, 한 번 뚫는 삼차함수만 남는다.',
  f:String.raw`\tfrac1{12}\cdot 3^4=`,a:String.raw`\tfrac{27}{4}`,
  write:[String.raw`접선은 $y=2x-2$ 이고 $x^3-x-(2x-2)=(x-1)^2(x+2)$`,String.raw`$\displaystyle\int_{-2}^{1}(x-1)^2(x+2)\,dx=\frac{(1+2)^4}{12}=\frac{27}{4}$`],
  ...lay({f:x=>x**3-x,l:x=>2*x-2,a:-2,b:1,h:-2,x:[-2.8,2.2],y0:[-9.5,5],y1:[-3.6,6.6],
    end(K,M,q){const y=36*K.k,A=M(-2,0),B=M(1,0);span(K,[A[0],A[1]+y],[B[0],B[1]+y],'3',seg(q,0,.6),{c:'hot',size:30,dy:20})}})});

add('lay',{id:'thirtieth',secs:1.9,name:'두 번 접하는 직선',drag:'직선 끝을 위로 끌어 보자',
  q:String.raw`$y=x^4-2x^2+x$ 와 $y=x-1$`,ask:'두 번 접한다. 갇힌 넓이는?',
  line:'사차함수도 똑같다. 눕히면 두 번 닿는 그래프만 남는다.',
  f:String.raw`\tfrac1{30}\cdot 2^5=`,a:String.raw`\tfrac{16}{15}`,
  write:[String.raw`$x^4-2x^2+x-(x-1)=(x+1)^2(x-1)^2$`,String.raw`$\displaystyle\int_{-1}^{1}(x+1)^2(x-1)^2dx=\frac{(1+1)^5}{30}=\frac{16}{15}$`],
  ...lay({f:x=>x**4-2*x*x+x,l:x=>x-1,a:-1,b:1,h:-1,x:[-1.8,1.8],y0:[-3.2,1.9],y1:[-.9,2.4],
    end(K,M,q){const y=36*K.k,A=M(-1,0),B=M(1,0);span(K,[A[0],A[1]+y],[B[0],B[1]+y],'2',seg(q,0,.6),{c:'hot',size:30,dy:20})}})});

/* 2. 옮겨 끼운다 */
{const f=x=>x*(x-1),x=[-1.22,2.22],y=[-.62,2.3],V=K=>K.fit(...x,...y,{pads:[16,22,16,14]});
add('move',{id:'five-one-five',secs:2.2,name:'5 : 1 : 5',drag:'조각을 왼쪽 위로 옮겨 보자',
  q:String.raw`$y=2(x-\alpha)(x-\beta)$, 근 사이 간격은 $d$`,ask:String.raw`양옆으로 $d$씩 넓혀 적분하면 81. 진짜 넓이의 합은?`,
  line:'조각을 옮겨 끼우면 삼각형이 꽉 찬다. 삼각형이 여섯 조각이니까 바깥은 다섯 조각.',
  f:String.raw`\frac{81}{5-1+5}\,(5+1+5)=`,a:'99',
  write:[String.raw`$\displaystyle\int_\alpha^\beta 2(x-\alpha)(x-\beta)dx=-\frac{d^3}{3},\quad \int_\beta^{\beta+d}2(x-\alpha)(x-\beta)dx=\frac{5d^3}{3}$`,String.raw`$\frac{5d^3}3-\frac{d^3}3+\frac{5d^3}3=3d^3=81$ 이므로 $d=3$, 넓이의 합은 $\frac{11d^3}{3}=99$`],
  at(K,p){const M=V(K);return M(.5-p,lerp(-.25,.75,p))},
  draw(K,p,q){const M=V(K),g=seg(q,0,.6);axis(K,M);
    slats(K,M,-1,0,()=>0,f,'side',1,14);slats(K,M,1,2,()=>0,f,'side',1,14);
    K.line([...range(41,i=>{const u=i/40;return M(u,f(u))})],'aux','line',{a:.5,dash:[4,5]});
    K.line([M(-1,0),M(-1,2),M(0,0)],'main','line',{a:clamp(p*2)});K.drop(M,2,f(2),0,'line',.8);
    slats(K,M,-p,1-p,u=>lerp(f(u+p),f(u+p-1),p),u=>lerp(0,-2*(u+p-1),p),'fill',1,14);
    inside(K,M,f);
    num(K,'5',M(-.72,.5),{size:34,a:g});num(K,'5',M(1.74,.5),{size:34,a:g});num(K,'1',M(.5,-.42),{size:24,a:g});
    span(K,[M(0,0)[0],M(0,0)[1]-26*K.k],[M(1,0)[0],M(0,0)[1]-26*K.k],'d',g,{size:22})}})}

/* 3. 늘린다 */
{const V=K=>K.fit(-.18,2.5,-.42,3.9,{pads:[16,22,16,10]}),h=4/27;
add('stretch',{id:'scale',secs:2,name:'늘어난 넓이',drag:'근을 오른쪽으로 끌어 보자',
  q:String.raw`$y=x(x-1)^2$ 과 $x$축 사이 넓이는 $\frac1{12}$`,ask:String.raw`그럼 $y=3x(x-2)^2$ 은?`,
  line:'작은 상자가 가로로 2개, 세로로 8개. 3배 더 올리면 24층이다.',
  f:String.raw`\tfrac1{12}\times(2\times8\times3)=`,a:'4',
  write:[String.raw`$x=2t$ 라 하면 $3x(x-2)^2=3\cdot 2^3\,t(t-1)^2$, 폭은 2배`,String.raw`$\displaystyle 3\cdot2^3\cdot2\cdot\frac1{12}=4$`],
  at:(K,p)=>V(K)(1+p,0),
  draw(K,p,q){const M=V(K),d=1+p,a=1+2*seg(q,.3,1),f=x=>a*x*(x-d)**2,g=seg(q,0,.3),T=h*d**3*a;axis(K,M);
    K.rect(M(0,0),M(d,T),'soft');slats(K,M,0,d,()=>0,f,'fill',1,26);inside(K,M,f);K.box(M(0,0),M(d,T),'aux','line',{a:.8});
    // 처음 상자 크기의 칸
    if(g>0){const n=Math.round(8*a+.0001);for(let i=1;i<=24;i++)if(i*h<=T+1e-6)K.line([M(0,i*h),M(2,i*h)],'hair','line',{a:.75*g});K.line([M(1,0),M(1,T)],'hair','line',{a:.75*g})}
    K.rect(M(0,0),M(1,h),'alt',.55*clamp(1-0*p));K.box(M(0,0),M(1,h),'main','alt');
    const w=seg(q,.75,1);num(K,'24',[M(2,0)[0]+18*K.k,M(0,1.78)[1]],{size:26,a:w});num(K,'2',[M(1,0)[0],M(0,0)[1]+19*K.k],{size:26,a:g})}})}

/* 4. 상자에 넣는다 */
const cells=(K,M,x,lo,hi,g,c='line')=>{if(g<=0)return;const A=M(x[0],lo),B=M(x[4],hi);K.box(A,B,'aux',c,{a:g});for(let i=1;i<4;i++)K.line([[M(x[i],0)[0],A[1]],[M(x[i],0)[0],lerp(A[1],B[1],g)]],'aux',c,{a:.75,dash:[5,6]});K.line([[A[0],(A[1]+B[1])/2],[lerp(A[0],B[0],g),(A[1]+B[1])/2]],'aux',c,{a:.75,dash:[5,6]})};
{const f=x=>(x-1)**2*(x-4),V=K=>K.fit(-.75,4.95,-5.3,1.5,{pads:[14,16,14,20]});
add('box',{id:'equal-spacing',secs:1.8,name:'여덟 칸 상자',drag:'상자를 오른쪽으로 넓혀 보자',
  q:String.raw`삼차함수 $f$는 $x=1$에서 극대, $x=3$에서 극소`,ask:String.raw`$f(x)=f(1)$ 인 다른 $x$는?`,
  line:'극대와 극소 사이의 반 칸. 그만큼만 더 가면 같은 높이가 나온다.',
  f:String.raw`3+1=`,a:'4',
  write:[String.raw`$f(x)-f(1)=a(x-1)^2(x-k)$ 라 하고 미분하면 $a(x-1)(3x-2k-1)$`,String.raw`극소가 $x=3$ 이므로 $9-2k-1=0,\ k=4$`],
  at:(K,p)=>V(K)(3+p,0),
  draw(K,p,q){const M=V(K),X0=1-p,X1=3+p;K.rect(M(X0,-4),M(X1,0),'soft');inside(K,M,f);
    K.box(M(X0,-4),M(X1,0),'main','alt');for(const x of[1,2,3])K.line([M(x,-4),M(x,0)],'aux','alt',{a:x==2?1:clamp(p*3),dash:[5,6]});
    cells(K,M,[0,1,2,3,4],-4,0,seg(q,0,.6));K.dot(M(1,0));K.dot(M(3,-4));
    const y=M(0,-4)[1]+20*K.k;for(const[x,s]of[[1,'1'],[3,'3']])num(K,s,[M(x,0)[0],y],{size:22});
    const g=seg(q,.2,.8);if(g>0)for(const x of[2,3]){const A=M(x,0),B=M(x+1,0);span(K,[A[0]+3,A[1]-16*K.k],[B[0]-3,A[1]-16*K.k],'1',g,{c:'hot',dy:-15,size:22})}
    K.pulse(M(4,0),seg(q,.3,1));}})}

{const f=x=>x**3-3*x*x+4*x,l=x=>13*x+5,x=[-3.7,5.8],y0=[-66,98],y1=[-42,16];
add('box',{id:'one-two',secs:2.2,name:'접선이 다시 만나는 곳',drag:'직선 끝을 아래로 끌어 보자',
  q:String.raw`$y=x^3-3x^2+4x$ 위의 $(-1,-8)$`,ask:String.raw`여기서 그은 접선이 곡선과 다시 만나는 $x$는?`,
  line:'접선을 눕히면 아까 그 상자다. 가운데까지 2, 가운데를 지나 다시 만날 때까지 4.',
  f:String.raw`1+4=`,a:'5',
  write:[String.raw`접선은 $y=13x+5$ 이고 $x^3-3x^2+4x-(13x+5)=0$`,String.raw`근이 $-1,-1,k$ 이므로 합은 $-2+k=3,\ k=5$. 대칭의 중심은 세 근의 평균인 $x=1$`],
  at:(K,p)=>view(K,x,y0,y1,p)(5,70*(1-p)),
  draw(K,p,q){const M=view(K,x,y0,y1,p),F=u=>f(u)-p*l(u),L=u=>l(u)*(1-p),g=seg(q,0,.45);
    if(g>0)K.rect(M(-3,-32),M(5,0),'soft',g);inside(K,M,F);K.line([M(M.left,L(M.left)),M(M.right,L(M.right))],'main','alt');
    cells(K,M,[-3,-1,1,3,5],-32,0,g);K.dot(M(-1,L(-1)),'main','line');
    const y=lerp(M(0,L(-1))[1]+24*K.k,M(0,-32)[1]+20*K.k,p);num(K,'−1',[M(-1,0)[0],y],{size:22,a:1});num(K,'1',[M(1,0)[0],M(0,-32)[1]+20*K.k],{size:22,a:g});
    if(g>0)K.dot(M(1,-16),'main','line',{a:g});
    const w=seg(q,.35,1),Y=M(0,0)[1]-20*K.k;span(K,[M(-1,0)[0]+3,Y],[M(1,0)[0]-3,Y],'2',w,{size:24});span(K,[M(1,0)[0]+3,Y],[M(5,0)[0]-3,Y],'4',w,{c:'hot',size:24})}})}

/* 5. 반 바퀴 돌린다 */
const spin=(M,C,p)=>{const c=M(...C),a=-PI*p;return(x,y)=>{const q=M(x,y),u=q[0]-c[0],v=q[1]-c[1];return[c[0]+u*cos(a)-v*sin(a),c[1]+u*sin(a)+v*cos(a)]}};
const turned=(K,M,R,f,a,b,w,c,o)=>{const P=[];for(let i=0;i<=160;i++){const x=a+(b-a)*i/160,y=f(x);if(y>=M.bottom&&y<=M.top)P.push(R(x,y))}K.line(P,w,c,o)};
{const f=x=>x**3-6*x*x+5*x,V=K=>K.fit(-1,5,-15.6,3.6,{pads:[14,16,14,16]}),C=[2,-6];
add('turn',{id:'center',secs:2.4,name:'나란한 두 접선',drag:'접점을 잡고 돌려 보자',
  q:String.raw`$y=x^3-6x^2+5x$ 에 기울기 $-4$ 인 접선 두 개`,ask:String.raw`두 접점의 $x$좌표를 더하면?`,
  line:'반 바퀴 돌리면 자기 자신이다. 가운데가 2니까 두 접점은 2에서 똑같이 떨어져 있다.',
  f:String.raw`2+2=`,a:'4',
  write:[String.raw`대칭의 중심은 $x=-\frac{-6}{3\cdot1}=2$. 직접 확인하면 $3x^2-12x+5=-4$ 에서 $x^2-4x+3=0$`,String.raw`두 근의 합은 $4$`],
  at(K,p){const M=V(K);return spin(M,C,p)(1,0)},
  draw(K,p,q){const M=V(K),R=spin(M,C,p),g=seg(q,0,.6);inside(K,M,f);
    for(const l of[u=>-4*u+4,u=>-4*u])K.fnIn(M,l,M.left,M.right,M.bottom,M.top,'aux','line',{a:.55});
    turned(K,M,R,f,-.75,4.75,'main','hot',{a:.9});turned(K,M,R,u=>-4*u+4,-1,5,'main','alt');
    K.dot(M(3,-12),'main','line');K.dot(M(1,0),'main','line');K.dot(M(...C),'main','line');
    const y=M(0,-15.6)[1];if(g>0){K.drop(M,2,-6,-14.6,'line',g*.8);K.drop(M,1,0,-14.6,'line',g*.5);K.drop(M,3,-12,-14.6,'line',g*.5);const Y=M(0,-14.6)[1];for(const x of[1,2])span(K,[M(x,0)[0]+2,Y],[M(x+1,0)[0]-2,Y],'',g,{c:'hot'});num(K,'2',[M(2,0)[0],Y+20*K.k],{size:24,a:g})}}})}

{const f=x=>(x-1)**3-4*(x-1)+2,V=K=>K.fit(-1.75,3.75,-2.9,6.9,{pads:[14,16,14,16]}),C=[1,2],T=1-2/sqrt(3);
add('turn',{id:'bisect',secs:2.3,name:'양쪽 넓이',drag:'왼쪽 덩어리를 돌려 보자',
  q:String.raw`$y=(x-1)^3-4(x-1)+2$ 와 $y=2$`,ask:'갇힌 두 덩어리의 넓이를 더하면?',
  line:'왼쪽을 반 바퀴 돌리면 오른쪽에 꼭 맞는다. 한쪽만 구하자.',
  f:String.raw`2\int_0^2(4t-t^3)\,dt=`,a:'8',
  write:[String.raw`$x-1=t$ 라 하면 곡선은 $y-2=t^3-4t$, 원점에 대하여 대칭`,String.raw`$\displaystyle 2\int_0^2(4t-t^3)\,dt=2(8-4)=8$`],
  at(K,p){const M=V(K);return spin(M,C,p)(T,f(T))},
  draw(K,p,q){const M=V(K),R=spin(M,C,p),g=seg(q,0,.6);
    K.area([...range(61,i=>{const u=1+2*i/60;return M(u,f(u))})],'soft');K.area([...range(61,i=>{const u=-1+2*i/60;return M(u,f(u))})],'soft',1);
    K.line([[0,M(0,2)[1]],[K.W,M(0,2)[1]]],'main','alt');inside(K,M,f);
    const P=range(61,i=>{const u=-1+2*i/60;return R(u,f(u))});K.area(P,'fill');K.line(P,'aux','line',{close:true});
    K.dot(M(...C),'main','line');num(K,'4',R(T,3.3),{size:30,c:'deep',a:g});num(K,'4',M(T,3.3),{size:30,a:g})}})}

/* 6. 세웠다 눕힌다 */
{const f=x=>(x**3-12*x)/10,s3=2*sqrt(3),V=K=>K.fit(-4.15,4.15,-2.1,3.95,{eq:true,pads:[8,14,8,18]});
add('swing',{id:'root-three',secs:2.3,name:'정삼각형을 세우면',drag:'꼭대기를 잡고 눕혀 보자',
  q:String.raw`$f(x)=x^3-12x+5$`,ask:String.raw`$f(x)=5$ 의 양의 근 $\alpha$, 극소인 곳 $\beta$. $\alpha^2+\beta^2$ 은?`,
  line:'극대와 극소 위에 정삼각형을 세우고 높이를 눕히자. 거기가 근이다.',
  f:String.raw`(4^2-2^2)+2^2=`,a:'16',
  write:[String.raw`$x^3-12x=0$ 에서 $\alpha^2=12$`,String.raw`$3x^2-12=0$ 에서 $\beta^2=4$. 더하면 $16$`],
  at(K,p){const M=V(K),a=PI/2*(1-p);return M(s3*cos(a),s3*sin(a))},
  draw(K,p,q){const M=V(K),a=PI/2*(1-p),g=seg(q,0,.6),O=M(0,0),A=M(0,s3),L=M(-2,0),B=M(2,0);axis(K,M,.6);
    K.area([L,A,B],'soft',.9);K.drop(M,-2,0,f(-2),'line',.7);K.drop(M,2,0,f(2),'line',.7);inside(K,M,f);K.line([L,A,B],'aux','line',{close:true});
    K.dot(M(-2,f(-2)),'aux','line');K.dot(M(2,f(2)),'aux','line');
    K.line(range(41,i=>{const b=lerp(PI/2,a,i/40);return M(s3*cos(b),s3*sin(b))}),'aux','hot',{a:.7,dash:[4,6]});
    K.line([O,A],'aux','line',{a:.6,dash:[5,6]});K.line([O,M(s3*cos(a),s3*sin(a))],'hero','hot');K.dot(O,'aux','line');
    num(K,'4',[(L[0]+A[0])/2-15*K.k,(L[1]+A[1])/2-8*K.k],{size:26});num(K,'2',[M(-1,0)[0],O[1]+18*K.k],{size:24});
    K.pulse(M(s3,0),g);num(K,'α',[M(s3,0)[0]-2*K.k,O[1]+34*K.k],{size:28,c:'hot',a:g,});num(K,'β',[B[0]-12*K.k,O[1]+18*K.k],{size:24,a:g})}})}

{const f=x=>(x**4-8*x*x)/10,r=2*sqrt(2),V=K=>K.fit(-3.5,3.5,-2.1,2.95,{eq:true,pads:[8,14,8,18]});
add('swing',{id:'root-two',secs:2.1,name:'정사각형을 세우면',drag:'모서리를 잡고 눕혀 보자',
  q:String.raw`$y=x^4-8x^2$`,ask:String.raw`$x$축과 만나는 바깥 두 점 사이 거리의 제곱은?`,
  line:'이번에는 정사각형이다. 대각선을 눕히면 근에 닿는다.',
  f:String.raw`(2\sqrt2+2\sqrt2)^2=`,a:'32',
  write:[String.raw`$x^2(x^2-8)=0$ 에서 바깥 두 근은 $\pm2\sqrt2$`,String.raw`거리는 $4\sqrt2$, 제곱하면 $32$. 극소는 $4x^3-16x=0$ 에서 $x=\pm2$`],
  at(K,p){const M=V(K),a=PI/4*(1-p);return M(r*cos(a),r*sin(a))},
  draw(K,p,q){const M=V(K),a=PI/4*(1-p),g=seg(q,0,.6),O=M(0,0);axis(K,M,.6);
    for(const s of[-1,1]){K.rect(O,M(2*s,2),'soft',.95);K.box(O,M(2*s,2),'aux','line');K.drop(M,2*s,0,f(2),'line',.7)}
    inside(K,M,f);for(const s of[-1,1]){K.dot(M(2*s,f(2)),'aux','line');K.line(range(31,i=>{const b=lerp(PI/4,a,i/30);return M(s*r*cos(b),r*sin(b))}),'aux','hot',{a:.7,dash:[4,6]});K.line([O,M(s*r*cos(a),r*sin(a))],'hero','hot');if(s<0)K.dot(M(s*r*cos(a),r*sin(a)),'main','hot')}
    K.dot(O,'aux','line');num(K,'2',[M(1,0)[0],M(0,2)[1]-15*K.k],{size:24});num(K,'2',[M(-1,0)[0],M(0,2)[1]-15*K.k],{size:24});
    K.pulse(M(r,0),g);K.pulse(M(-r,0),g)}})}

/* 7. 도함수로 내려간다 */
{const f=x=>x**3-6*x*x,h=x=>3*x*x-12*x,B=K=>{const c=K.H*.56;return[K.fit(-1.3,5.3,-37,7,{box:[0,0,K.W,c],pads:[14,10,14,4]}),K.fit(-1.3,5.3,-14.5,5,{box:[0,c,K.W,K.H],pads:[14,6,14,12]})]};
add('down',{id:'extreme-gap',secs:3,name:'극댓값과 극솟값의 차',drag:'점을 따라 내려가 보자',
  q:String.raw`$x^3$의 계수가 1, 극대와 극소의 $x$좌표 차이는 4`,ask:'극댓값과 극솟값의 차는?',
  line:'위에서 떨어진 높이가 아래 도함수에 쌓인 넓이다.',
  f:String.raw`\tfrac36\cdot4^3=`,a:'32',
  write:[String.raw`극대가 $x=\alpha$, 극소가 $x=\alpha+4$ 이면 $f'(x)=3(x-\alpha)(x-\alpha-4)$`,String.raw`$\displaystyle f(\alpha)-f(\alpha+4)=-\int_\alpha^{\alpha+4}f'(x)\,dx=\frac{3\cdot4^3}{6}=32$`],
  at:(K,p)=>B(K)[0](4*p,f(4*p)),
  draw(K,p,q){const[M,N]=B(K),t=4*p,g=seg(q,0,.6);K.level(M,0,-.9,5,'line',.6);inside(K,M,f);
    K.axis(N,0,.55);if(p>0)slats(K,N,0,t,h,()=>0,'fill',1,max(1,Math.round(26*p)));inside(K,N,h);
    K.line([M(t,f(t)),N(t,h(t))],'hair','line',{a:.7,dash:[4,5]});K.dot(N(t,h(t)),'main','line');
    const X=M(-.62,0)[0];K.line([[X,M(0,0)[1]],[X,M(0,f(t))[1]]],'hero','hot',{butt:true,a:p>0?1:0});if(p>0)K.level(M,f(t),-.62,t,'line',.6);
    K.dot(M(0,0),'main','line');K.dot(M(4,-32),'main','line');
    span(K,[N(0,0)[0],N(0,0)[1]-15*K.k],[N(4,0)[0],N(0,0)[1]-15*K.k],'4',g,{size:24,dy:-15});
    K.sym('f',M(5,0)[0],M(0,-13)[1],{size:26,keep:true});K.sym('f ′',N(5.02,0)[0]-4*K.k,N(0,-6)[1],{size:26,keep:true})}})}

export default S;
export const ideas=[['lay','눕힌다'],['move','옮겨 끼운다'],['stretch','늘린다'],['box','상자에 넣는다'],['turn','반 바퀴 돌린다'],['swing','세웠다 눕힌다'],['down','도함수로 내려간다']];
