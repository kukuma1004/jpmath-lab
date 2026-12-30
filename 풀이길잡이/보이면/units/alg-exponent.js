import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,cos,sin,PI,floor,round} from '../lib.js';
export const ideas=[['level','수평선으로 센다'],['fold','음수를 넘긴다'],['group','똑같이 나눈다'],['area','넓이로 곱한다'],['length','지수를 길이로 잰다'],['grow','여섯제곱해서 키운다']];
const r2=sqrt(2),a7=(3+sqrt(5))/2,b7=(3-sqrt(5))/2;
export default [
make('level','exp-root-count',['짝수 번과 홀수 번','$n-4$의 $n$제곱근 중 실수는 $f(n)$개','$f(2)+f(3)+\\cdots+f(6)$은?','수평선을 아래에서 위로 올려 보자',
  '짝수 번이면 음수일 때 0번, 0이면 1번, 양수면 2번 만난다. 홀수 번은 언제나 딱 한 번이다.','0+1+1+1+2=','5',
  ['$n=2$는 $-2$라 0개, $n=3$은 1개, $n=4$는 $0$이라 1개','$n=5$는 1개, $n=6$은 $2$라 2개. 합은 $5$']],
  [0,10,-3.1,3.6],p=>[5,lerp(-2,2,p)],(T,p,q,U)=>{const k=lerp(-2,2,p),n=round(k+4),ev=n%2==0,on=abs(k+4-n)<.16;
    const e=x=>(x-2.4)**2,o=x=>(x-7.6)**3;T.s(.4,0,4.4,0,{w:'aux',al:.4}).s(5.6,0,9.6,0,{w:'aux',al:.4}).f(e,{al:ev?1:.25}).f(o,{al:ev?.25:1}).s(.3,k,9.7,k,{c:'hot'});
    if(k>=0)for(const s of k<.04?[0]:[-1,1])T.dot(2.4+s*sqrt(k),k,{c:'hot',al:ev?1:.3});T.dot(7.6+Math.cbrt(k),k,{c:'hot',al:ev?.3:1});T.n('짝수 번',2.4,-2.6,{size:1,a:0}).w('짝수 번',2.4,-2.75,{a:ev?1:.4}).w('홀수 번',7.6,-2.75,{a:ev?.4:1});
    const F=[0,1,1,1,2];for(let i=0;i<5;i++){const s=k+.02>=i-2;U.cell(1+2*i,.4,1.8,1,{c:s&&i+2==n?'fill':'soft',s:s?String(F[i]):'',size:26}).n(String(i+2),1+2*i,1.25,{size:18,a:.8})}U.i('n',.1,1.25,{size:19})},{v2:[0,10,-.3,1.7],cut:.74}),
make('fold','exp-even-root-abs',['제곱하면 부호를 잊는다',R`$\sqrt{(-3)^2}+\sqrt[3]{(-2)^3}+\sqrt[4]{(-1)^4}$`,'값은?','−3을 0 너머로 넘겨 보자',
  '짝수 번 곱했다 돌아오면 양수가 되어 있다. 홀수 번은 떠난 자리로 돌아온다.','3+(-2)+1=','2',
  [R`$\sqrt{(-3)^2}=|-3|=3,\ \ \sqrt[4]{(-1)^4}=|-1|=1$`,R`$\sqrt[3]{(-2)^3}=-2$ 이므로 합은 $2$`]],
  [-3.7,3.7,-1.5,3.5],p=>[-3*cos(PI*p),3*sin(PI*p)],(T,p,q)=>{T.ax(.8);for(let i=-3;i<=3;i++)T.tick(i,String(i).replace('-','−'));T.arc(0,0,3,PI,PI*(1-p),{c:'hot',dash:[4,6]}).arc(0,0,1,PI,PI*(1-p),{c:'hot',dash:[4,6]}).dot(-cos(PI*p),sin(PI*p),{c:'hot',s:'hero'}).dot(-2,0,{c:'alt',s:'hero'}).arc(-2,0,.0001,0,1,{al:0});T.n('그대로',-2,0,{size:1,a:0}).w('그대로',-2,0,{dy:46,c:'alt',a:E(q)}).pulse(3,0,q).pulse(1,0,q)},{eq:true}),
make('group','exp-natural-condition',['24개를 똑같이',R`$\sqrt[n]{2^{24}}$ 이 자연수`,'2 이상의 자연수 $n$은 몇 개?','줄 끝을 오른쪽으로 늘려 보자',
  '2가 24개 있다. $n$개씩 줄을 세워 남는 것 없이 떨어질 때만 자연수가 된다.','2,3,4,6,8,12,24\\ \\to\\ ','7',
  [R`$\sqrt[n]{2^{24}}=2^{\frac{24}n}$ 이 자연수이려면 $n$은 24의 약수`,'$n=2,\\,3,\\,4,\\,6,\\,8,\\,12,\\,24$ 의 $7$개']],
  [0,25,-15.5,2.5],p=>[lerp(2,24,p)+.4,1.5],(T,p,q)=>{const n=round(lerp(2,24,p)),ok=24%n==0;T.s(.6,1.5,lerp(2,24,p)+.4,1.5,{c:'hot',w:'aux'});for(let i=0;i<24;i++){const r=floor(i/n),c=i%n,rest=r==floor(24/n)&&24%n;T.dot(c+1,-r,{s:4.4,c:rest?'hot':ok?'alt':'line',al:rest?1:.95})}T.n(String(n),lerp(2,24,p)+.4,1.5,{dy:-28,size:24,c:'hot'});[2,3,4,6,8,12,24].forEach((d,i)=>T.n(String(d),2+i*3.5,-14.6,{size:24,c:d==n?'hot':'line',a:n>=d?1:.12}))},{secs:3.4,still:[.09,0]}),
make('group','exp-root-rules',['여섯을 하나로',R`$\sqrt[3]{\sqrt{64}}\times\sqrt[4]{81}$`,'값은?','칸을 한 칸으로 모아 보자',
  '64는 2가 여섯 개, 81은 3이 네 개. 제곱근과 세제곱근을 이어 하면 여섯 개가 한 개로 준다.','2\\times3=','6',
  [R`$\sqrt[3]{\sqrt{64}}=64^{\frac16}=(2^6)^{\frac16}=2$`,R`$\sqrt[4]{81}=(3^4)^{\frac14}=3$. 곱은 $6$`]],
  [0,7,-1.7,3.2],p=>[lerp(6.0,1,p),2],(T,p,q)=>{for(let i=5;i>=0;i--)T.cell(lerp(1+i,1,p),2,.9,.9,{c:'fill',s:i&&p>.9?'':'2',size:30,ta:i?1-p*p:1});for(let i=3;i>=0;i--)T.cell(lerp(1+i,1,p),0,.9,.9,{c:'side',s:i&&p>.9?'':'3',size:30,ta:i?1-p*p:1});T.n('64',.98,2.75,{a:1-p,size:20}).n('81',.98,.75,{a:1-p,size:20}).n('×',2.1,1,{size:30,a:0})},{eq:true}),
make('area','exp-real-power',['합과 차의 곱',R`$\left(3^{\sqrt2}\times9\right)^{\sqrt2-2}$`,'값은?','긴 조각을 아래로 옮겨 보자',
  R`합과 차를 곱하면 큰 정사각형에서 작은 정사각형을 뺀 것이다. 4에서 2를 빼니 지수의 크기는 2.`,R`3^{(\sqrt2)^2-2^2}=3^{-2}=`,R`\tfrac19`,
  [R`$9=3^2$ 이므로 $\left(3^{\sqrt2+2}\right)^{\sqrt2-2}=3^{(\sqrt2+2)(\sqrt2-2)}$`,R`$=3^{2-4}=\dfrac19$`]],
  [-.3,3.85,-.5,2.6],p=>{const x=lerp(2+r2/2,2-(2-r2)/2,p),y=lerp((2-r2)/2,2-r2+r2/2,p);return[x,y]},(T,p,q)=>{const d=2-r2,Rr=(cx,cy,w,h,t,o)=>{const P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*cos(t)-y*sin(t),cy+x*sin(t)+y*cos(t)]);T.poly(P,{fill:o,w:'aux',close:true})};
    T.rect(0,0,2,d,{c:'side',line:'line'});if(p>0)T.rect(0,d,2,2,{c:null,line:'line',dash:[4,5]});Rr(lerp(2+r2/2,2-d/2,p),lerp(d/2,d+r2/2,p),r2,d,PI/2*p,'fill');const g=E(q);T.rect(0,d,r2,2,{c:'soft',al:g,line:g>.5?'line':null}).n('−2',r2/2,d+r2/2,{size:30,a:g}).span(0,2,0,'2',g,{dy:16,ty:18}).n('√2+2',1.7,d,{dy:-18,size:20,a:1-p*3}).n('2−√2',0,d/2,{dx:0,dy:0,size:1,a:0})},{eq:true,still:[1,1]}),
make('area','exp-reciprocal',['곱하면 1인 두 수','$2^x+2^{-x}=3$','$8^x+8^{-x}$은?','귀퉁이 조각을 떼어 보자',
  '한 변이 3인 정사각형에서 귀퉁이 둘은 넓이가 늘 1이다. 세제곱에서는 3짜리가 셋 떨어져 나간다.','3^3-3\\cdot3=','18',
  ['$2^x+2^{-x}=t$ 라 하면 $8^x+8^{-x}=t^3-3t$','$27-9=18$']],
  [-.25,4.6,-1.3,3.35],p=>[a7+b7/2+p*.95,a7/2],(T,p,q)=>{const g=E(q);T.rect(0,b7,a7,3,{c:'side',line:'line'}).rect(a7,0,3,b7,{c:'side',line:'line'});T.rect(a7+p*.95,b7,3+p*.95,3,{c:'fill',line:'line'}).rect(0,-p*.85,a7,b7-p*.85,{c:'fill',line:'line'});T.n('1',a7+b7/2+p*.95,2.5,{size:24,a:p}).n('1',.5,b7/2-p*.85,{size:24,a:p}).span(0,3,3,'3',1-p,{dy:-14,ty:-14}).i('4ˣ',a7/2,b7+a7/2,{size:34,a:1})},{eq:true}),
make('length','exp-same-base',['밑을 모두 2로',R`$2^x\times4^{x+1}=8^3$`,'$x$는?','아래 막대를 9까지 늘려 보자',
  '전부 2로 쓰면 곱하기는 막대를 잇는 일이다. 두 줄 길이가 같으면 된다.','3x+2=9,\\ \\ x=',R`\tfrac73`,
  ['$2^x\\times2^{2x+2}=2^9$','$3x+2=9$ 이므로 $x=\\dfrac73$']],
  [-.4,9.6,-1.4,3.5],p=>[3*lerp(.6,7/3,p)+2,.5],(T,p,q)=>{const x=lerp(.6,7/3,p);for(let i=0;i<3;i++)T.cell(1.5+3*i,2.2,3,.9,{c:'soft',s:'8',size:24});for(let i=0;i<9;i++)T.s(i,1.72,i,1.85,{w:'aux',al:.5});T.rect(0,0,x,1,{c:'fill',line:'line'}).rect(x,0,2*x,1,{c:'side',line:'line'}).rect(2*x,0,3*x,1,{c:'side',line:'line'}).rect(3*x,0,3*x+2,1,{c:'side',line:'line'});T.i('x',x/2,.5,{size:26}).i('x',1.5*x,.5,{size:26}).i('x',2.5*x,.5,{size:26}).n('2',3*x+.75,.5,{size:24}).s(9,-.6,9,2.75,{w:'aux',c:'hot',dash:[4,5]}).n('9',9,-.6,{dy:14,c:'hot',size:26})}),
make('length','exp-same-value',['100으로 만든 자','$2^a=5^b=100$',R`$\dfrac2a+\dfrac2b$ 는?`,'5의 막대를 2 뒤에 붙여 보자',
  '100을 몇 제곱해야 2가 되고 5가 되는지 길이로 재자. 이으면 10, 곧 100의 절반이다.',R`2\times\tfrac12=`,'1',
  [R`$2=100^{\frac1a},\ 5=100^{\frac1b}$ 이므로 $10=100^{\frac1a+\frac1b}$`,R`$10=100^{\frac12}$ 에서 $\dfrac1a+\dfrac1b=\dfrac12$, 두 배 하면 $1$`]],
  [-.06,1.06,-1.2,2.7],p=>[.1505*p+.23,lerp(1.75,.5,p)],(T,p,q)=>{const a=.1505,b=.3495,x=a*p,y=lerp(1.25,0,p),g=E(q);T.rect(0,0,a,1,{c:'side',line:'line'}).n('2',a/2,.5,{size:28}).rect(x,y,x+b,y+1,{c:'fill',line:'line'}).n('5',x+b*.25,y+.5,{size:28});T.s(0,0,1,0,{w:'main'});for(const[t,s]of[[0,'1'],[.5,'10'],[1,'100']])T.tick(t,s,{size:22});T.span(0,.5,-.55,'',g,{dy:14}).n('1/2',.25,-.55,{dy:32,size:24,c:'hot',a:g}).s(.5,0,.5,2.4,{w:'aux',dash:[4,5],al:.6})}),
make('grow','exp-compare',['키워서 비교한다',R`$\sqrt2,\ \sqrt[3]3,\ \sqrt[6]6$`,'가장 큰 수는?','막대를 위로 키워 보자',
  '고만고만한 수도 똑같이 여섯제곱하면 차이가 벌어진다. 이제 자연수끼리 비교하면 된다.','8,\\ 9,\\ 6\\ \\ \\to\\ \\ ',R`\sqrt[3]3`,
  [R`$(\sqrt2)^6=8,\ (\sqrt[3]3)^6=9,\ (\sqrt[6]6)^6=6$`,R`가장 큰 수는 $\sqrt[3]3$`]],
  [-.2,3.2,-1.2,10.4],p=>[1.5,H9(3**(1/3),p)],(T,p,q)=>{T.ax(.6);[[2**.5,'√2','side'],[3**(1/3),'³√3','fill'],[6**(1/6),'⁶√6','side']].forEach(([v,s,c],i)=>{T.rect(i+.18,0,i+.82,H9(v,p),{c,line:'line'}).n(String(round(v**6)),i+.5,H9(v,1),{dy:-22,size:30,a:E(q),c:i==1?'hot':'line'}).n(s,i+.5,0,{dy:22,size:24})})}),
];
function H9(v,p){return v**lerp(1,6,p)*lerp(1.4,1,p)}
