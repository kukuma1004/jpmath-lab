import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['cell','칸으로 바꿔 센다'],['balance','균형점을 읽는다'],['box','넓이로 읽는다'],['step','한 번에 몇 점인지 본다']];
const C=(n,r)=>{let v=1;for(let i=0;i<r;i++)v=v*(n-i)/(i+1);return round(v)},B=(n,p)=>[...Array(n+1)].map((_,k)=>C(n,k)*p**k*(1-p)**(n-k));
const suc=(r,c)=>[floor(r/3),r%3,floor(c/3),c%3].filter(v=>v==0).length;
export default [
make('cell','bin-prob',['81칸 중 몇 칸',R`$X$는 $B\left(4,\dfrac13\right)$을 따른다`,R`$P(X\ge3)$은?`,'성공이 3번 이상인 칸을 모아 보자',
  '셋 중 하나가 성공인 일을 네 번 하면 81칸이다. 네 번 다는 1칸, 딱 세 번은 네 자리에 2칸씩 8칸.',R`\frac{8+1}{81}=`,R`\tfrac19`,
  [R`$P(X=3)=\,{}_4\mathrm C_3\left(\dfrac13\right)^3\dfrac23=\dfrac8{81}$`,R`$P(X=4)=\dfrac1{81}$. 합은 $\dfrac19$`]],
  [-.4,9.4,-2.4,9.3],p=>[8.5*p+.25,-1.45],(T,p,q)=>{let n=0;const L=[];for(let r=0;r<9;r++)for(let c=0;c<9;c++){const s=suc(r,c);if(s>=3)L.push([r,c,s]);else T.rect(c+.06,8-r+.06,c+.94,8-r+.94,{c:'soft',line:'line',w:'hair',al:lerp(1,.35,p)})}L.sort((a,b)=>b[2]-a[2]).forEach(([r,c,s],i)=>{const u=clamp(p*1.6-i*.07);if(p>.02)T.rect(c+.06,8-r+.06,c+.94,8-r+.94,{c:'bg',al:1});const x=lerp(c,i,u),y=lerp(8-r,-1.95,u);T.rect(x+.06,y+.06,x+.94,y+.94,{c:s==4?'hot':'fill',line:'line',w:'aux'})})},{eq:true,secs:2.4}),
make('balance','bin-sum',['식 뒤에 숨은 평균',R`$\displaystyle\sum_{k=0}^{8}k\times\,{}_8\mathrm C_k\times\frac{3^k}{4^8}$`,'값은?','받침대를 균형점까지 밀어 보자',
  R`$k$에 확률을 곱해 다 더했으니 평균이다. 4분의 3 확률로 여덟 번 하면 평균 몇 번일까.`,R`8\times\tfrac34=`,'6',
  [R`$\,{}_8\mathrm C_k\dfrac{3^k}{4^8}=\,{}_8\mathrm C_k\left(\dfrac34\right)^k\left(\dfrac14\right)^{8-k}$`,R`$B\left(8,\dfrac34\right)$의 평균이므로 $8\times\dfrac34=6$`]],
  [-.6,8.6,-.12,.36],p=>[lerp(2.2,6,p),-.032],(T,p,q)=>{const c=lerp(2.2,6,p),K=T.K,a=clamp((6-c)*.09,-.35,.35),o=T.M(c,0),r=(x,y)=>{const P=T.M(x,y),dx=P[0]-o[0],dy=P[1]-o[1];return[o[0]+dx*cos(a)-dy*sin(a),o[1]+dx*sin(a)+dy*cos(a)]};B(8,.75).forEach((v,k)=>{K.area([r(k-.42,.004),r(k+.42,.004),r(k+.42,v+.004),r(k-.42,v+.004)],k==6?'fill':'side');const P=r(k,-.018);T.px(String(k),P[0],P[1],{size:18})});K.line([r(-.55,0),r(8.55,0)],'main','line');K.area([[o[0],o[1]+3*K.k],[o[0]-14*K.k,o[1]+30*K.k],[o[0]+14*K.k,o[1]+30*K.k]],'hot');T.n('6',6,-.085,{size:32,c:'hot',a:E(q)})}),
make('box','bin-mean',['넓이가 평균인 직사각형','$E(X)=6,\\ \\ V(X)=4$','$n$은?','넓이를 지키며 가로로 늘려 보자',
  '가로 $n$, 세로 $p$, 넓이 6. 그중 $q$만큼이 4라서 $q$는 3분의 2, $p$는 3분의 1이다.',R`q=\tfrac46=\tfrac23,\ \ n=6\div\tfrac13=`,'18',
  [R`$np=6,\ npq=4$ 를 나누면 $q=\dfrac23$`,R`$p=\dfrac13$ 이므로 $n=18$`]],
  [-1.8,19.6,-.17,1.05],p=>[lerp(8,18,p),6/lerp(8,18,p)],(T,p,q)=>{const n=lerp(8,18,p),h=6/n,g=E(q);T.f(x=>6/x,{a:6.2,b:19.6,w:'aux',dash:[4,5],al:.6}).lev(1/3,0,19.6,{c:'line',al:.7}).n('1/3',0,1/3,{dx:-18,size:21}).rect(0,0,n,h,{c:'fill',line:'line',w:'main'}).rect(0,0,n*2/3,h,{c:'side',line:'line',al:.92*g}).n('6',n*.5,h/2,{size:34,a:1-g}).n('4',n/3,h/2,{size:34,a:g}).n('2',n*5/6,h/2,{size:30,a:g}).n('1',0,1,{dx:-12,size:20}).s(0,0,0,1,{w:'aux'}).s(0,0,19.6,0,{w:'aux'}).n('18',18,0,{dy:20,size:28,c:'hot',a:g})}),
make('box','bin-square',['제곱의 평균은 조금 더 크다',R`$P(X=x)=\,{}_{10}\mathrm C_x\left(\dfrac14\right)^x\left(\dfrac34\right)^{10-x}$`,'$E(X^2)$은?','분산 조각을 밀어 붙여 보자',
  '평균을 제곱한 정사각형에 분산만큼을 덧붙인 것이 제곱의 평균이다.',R`\tfrac{25}4+\tfrac{15}8=`,R`\tfrac{65}8`,
  [R`$E(X)=\dfrac{10}4=\dfrac52,\ V(X)=10\cdot\dfrac14\cdot\dfrac34=\dfrac{15}8$`,R`$E(X^2)=V(X)+\{E(X)\}^2=\dfrac{65}8$`]],
  [-.6,4.7,-.6,3],p=>[lerp(3.9,2.875,p),1.25+.0*p],(T,p,q)=>{const x=lerp(3.525,2.5,p),g=E(q);T.rect(0,0,2.5,2.5,{c:'side',line:'line',w:'main'}).n('25/4',1.25,1.25,{size:34}).rect(x,0,x+.75,2.5,{c:'fill',line:'line',w:'main'}).n('15/8',x+.375,2.02,{size:19}).span(0,2.5,0,'5/2',1,{dy:14,ty:18,size:22,c:'line'}).span(0,3.25,2.5,'',g,{dy:-12})},{eq:true}),
make('step','bin-linear',['세 배로 벌리면',R`$X$는 $B\left(100,\dfrac15\right)$을 따른다`,R`$\sigma(3X-2)$는?`,'물결을 세 배로 벌려 보자',
  '원래 퍼진 정도가 4다. 3을 곱하면 세 배로 벌어지고, 2를 빼는 건 옆으로 미는 것뿐이다.',R`3\times\sqrt{100\cdot\tfrac15\cdot\tfrac45}=3\times4=`,'12',
  [R`$V(X)=100\cdot\dfrac15\cdot\dfrac45=16$ 이므로 $\sigma(X)=4$`,R`$\sigma(3X-2)=3\sigma(X)=12$`]],
  [4,98,-.3,1.2],p=>{const a=lerp(1,3,p),m=lerp(20,58,p);return[m+4*a,Math.exp(-.5)*H1(a)]},(T,p,q)=>{const a=lerp(1,3,p),m=lerp(20,58,p),s=4*a,h=H1(a),f=x=>h*Math.exp(-(((x-m)/s)**2)/2),g=E(q);T.ax().f(x=>Math.exp(-(((x-20)/4)**2)/2),{w:'aux',dash:[4,5],al:p*.8}).solid(m-s,m+s,0,f,{c:'fill'}).f(f).s(m,0,m,h,{w:'aux',dash:[4,5]}).tick(20,'20',{size:20}).tick(58,'58',{size:20,a:p}).span(m,m+s,-.13,p<=0?'4':p>=1?'12':'',1,{dy:14,ty:18,size:28})}),
make('step','bin-score',['앞면 하나가 4점 차이','동전을 10번 던져 앞면이면 3점을 얻고 뒷면이면 1점을 잃는다','점수 $S$의 분산은?','앞면을 하나씩 늘려 보자',
  '전부 뒷면이면 −10점, 앞면이 하나 늘 때마다 4점씩 오른다. 간격이 네 배니 분산은 열여섯 배.',R`4^2\times10\cdot\tfrac12\cdot\tfrac12=16\times\tfrac52=`,'40',
  ['앞면이 $X$번이면 $S=3X-(10-X)=4X-10$',R`$V(S)=16V(X)=16\times\dfrac{10}4=40$`]],
  [-.8,10.8,-14.5,35],p=>[10*p,40*p-10],(T,p,q)=>{const x=10*p;T.ax().ln(4,-10,{w:'hair',c:'line',al:.5});for(let i=0;i<=10;i++){T.dot(i,4*i-10,{s:i<=x+.01?'main':'aux',c:i<=x+.01?'hot':'line',al:i<=x+.01?1:.3});if(i<x){const u=min(1,x-i);T.s(i,4*i-10,i+min(1,u*2),4*i-10,{w:'aux',c:'hot'});if(u>.5)T.s(i+1,4*i-10,i+1,4*i-10+4*(2*u-1),{w:'aux',c:'hot'})}}for(const i of[0,5,10])T.tick(i,String(i),{size:19,dy:i?20:-18});T.n('−10',0,-10,{dx:26,dy:10,size:21}).n('30',10,30,{dx:-34,dy:-8,size:21,a:x>9.9?1:.3}).n('+4',6,12,{dx:18,dy:0,size:21,c:'hot',a:E(q)})},{secs:2.6}),
];
function H1(a){return lerp(1,.42,(a-1)/2)}
