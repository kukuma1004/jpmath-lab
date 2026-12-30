import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['line','모두 다르다고 보고 잇는다'],['grid','표에 칠해서 센다'],['slide','필요한 자리만 민다'],['rest','나머지를 치운다']];
const P5=[...Array(5)].map((_,i)=>[cos(PI/2-i*2*PI/5),sin(PI/2-i*2*PI/5)]),ED=[];for(let g=1;g<=2;g++)for(let i=0;i<5;i++)ED.push([i,(i+g)%5]);
const grid36=(T,f)=>{for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)T.cell(a,b,.92,.92,{w:'hair',size:19,...f(a,b)});for(let i=1;i<=6;i++)T.n(String(i),i,.5,{dy:15,size:18}).n(String(i),.5,i,{dx:-13,size:18})};
const kinds=(T,L,o)=>{let n=0;L.forEach(([k,c])=>{for(let i=0;i<k;i++,n++){const x=n%7,y=4-floor(n/7);T.cell(x+.5,y+.5,.88,.88,{c,...o?.(n,k,c)})}})};
export default [
make('line','pr-label',['같은 색도 다른 공','흰 공 3개, 검은 공 2개에서 두 개를 꺼낸다','두 공의 색이 같을 확률은?','선을 끝까지 그어 보자',
  '공마다 번호가 있다고 보면 짝은 열 개다. 흰 공끼리 셋, 검은 공끼리 하나만 색이 같다.',R`\frac{3+1}{10}=`,R`\tfrac25`,
  [R`$\dfrac{\,{}_3\mathrm C_2+{}_2\mathrm C_2}{\,{}_5\mathrm C_2}=\dfrac{3+1}{10}$`,R`$=\dfrac25$`]],
  [-1.4,1.4,-1.45,1.3],p=>[-1.1+2.2*p,-1.28],(T,p,q)=>{const g=E(q),w=i=>i==0||i==1||i==4;ED.forEach(([a,b],k)=>{const u=clamp(p*10-k),s=w(a)==w(b);if(u>0)T.s(...P5[a],lerp(P5[a][0],P5[b][0],u),lerp(P5[a][1],P5[b][1],u),{w:s&&g>0?'hero':'main',c:s&&g>0?'hot':'line',al:s?1:1-.7*g})});P5.forEach(([x,y],i)=>T.circ(x,y,.17,{fill:w(i)?'pale':'line',w:'main'}));T.s(-1.1,-1.28,1.1,-1.28,{w:'aux',al:.4}).n(String(round(p*10)),-1.1+2.2*p,-1.28,{dy:-30,size:21,c:'hot'})},{eq:true}),
make('grid','pr-dice',['36칸이면 충분하다','주사위를 두 번 던진다','합이 4의 배수일 확률은?','비스듬한 줄을 위로 밀어 보자',
  '합이 같은 칸은 비스듬히 한 줄로 선다. 합이 4, 8, 12인 세 줄만 칠한다.',R`\frac{3+5+1}{36}=`,R`\tfrac14`,
  ['합이 $4$인 칸 $3$개, $8$인 칸 $5$개, $12$인 칸 $1$개',R`$\dfrac9{36}=\dfrac14$`]],
  [-.1,6.9,-.2,6.9],p=>[1+5*p,1+5*p],(T,p,q)=>{const s=2+10*p;grid36(T,(a,b)=>{const k=a+b,h=k%4==0;return{c:k<=s+.05?(h?'fill':'soft'):'bg',s:k<=s+.05&&h?String(k):null,al:k<=s+.05?1:.55}});const L=[max(.5,s-6.5),min(6.5,s-.5)];T.s(L[0],s-L[0],L[1],s-L[1],{c:'hot',w:'main'})},{eq:true,secs:2.6}),
make('slide','pr-seats',['두 사람 자리만 본다','$A,B$를 포함한 6명이 한 줄로 선다','둘 사이에 꼭 2명이 있을 확률은?','A와 B를 함께 밀어 보자',
  '나머지 네 명은 어디 서든 상관없다. 두 자리를 고르는 15가지 중 간격이 맞는 건 셋이다.',R`\frac3{\,{}_6\mathrm C_2}=\frac3{15}=`,R`\tfrac15`,
  [R`$A,B$가 서는 자리 쌍은 $\,{}_6\mathrm C_2=15$가지`,'간격이 맞는 쌍은 $(1,4),(2,5),(3,6)$ 의 $3$가지']],
  [.2,6.8,-3,2.2],p=>[1+2*p,.9],(T,p,q)=>{const x=1+2*p,g=E(q);for(let i=1;i<=6;i++)T.circ(i,0,.4,{fill:'soft',w:'aux'});T.poly([[x,.62],[x,.9],[x+3,.9],[x+3,.62]],{w:'main',c:'hot'});T.circ(x,0,.42,{fill:'fill'}).n('A',x,0,{size:27}).circ(x+3,0,.42,{fill:'fill'}).n('B',x+3,0,{size:27});for(let k=0;k<3;k++){const on=x>=k+.98,y=-1.3-k*.55;for(let i=1;i<=6;i++)T.dot(i,y,{s:i==k+1||i==k+4?'main':'aux',c:i==k+1||i==k+4?'hot':'line',al:on?(i==k+1||i==k+4?1:.35):.12})}},{eq:true}),
make('grid','pr-union',['두 번 센 것은 한 번 뺀다','1부터 50까지 적힌 카드 50장','3의 배수 또는 5의 배수를 뽑을 확률은?','1부터 50까지 훑어 보자',
  '3의 배수 16장, 5의 배수 10장. 15, 30, 45는 두 번 칠해졌다.',R`\frac{16+10-3}{50}=`,R`\tfrac{23}{50}`,
  ['$3$의 배수 $16$장, $5$의 배수 $10$장, $15$의 배수 $3$장',R`$\dfrac{16+10-3}{50}=\dfrac{23}{50}$`]],
  [0,10,-1.4,5.2],p=>[.5+9*p,-.6],(T,p,q)=>{const n=round(1+49*p),g=E(q);for(let i=1;i<=50;i++){const x=(i-1)%10+.5,y=4.5-floor((i-1)/10),on=i<=n,a=i%3==0,b=i%5==0;T.rect(x-.45,y-.45,x+.45,y+.45,{c:on?(a&&b?'hot':a?'fill':b?'side':'soft'):'bg',line:'line',w:'hair',al:on?1:.5}).n(String(i),x,y,{size:16,c:on&&a&&b?'pale':'line',a:on?1:.4})}T.s(.5,-.6,9.5,-.6,{w:'aux',al:.4})},{eq:true,secs:2.8}),
make('rest','pr-cases',['겹치지 않게 나눈다','흰 공 4개, 검은 공 3개에서 세 개를 꺼낸다','흰 공이 2개 이상일 확률은?','흰 공 3개인 쪽부터 칠해 보자',
  '모두 35가지다. 흰 공이 셋인 4가지와 둘인 18가지는 겹치지 않으니 그냥 더한다.',R`\frac{4+18}{35}=`,R`\tfrac{22}{35}`,
  [R`흰 공 $3$개 $\,{}_4\mathrm C_3=4$, 흰 공 $2$개 $\,{}_4\mathrm C_2\times\,{}_3\mathrm C_1=18$`,R`$\dfrac{4+18}{\,{}_7\mathrm C_3}=\dfrac{22}{35}$`]],
  [-.2,7.2,-1.5,5.3],p=>[.2+6.6*p,-.7],(T,p,q)=>{const k=22*p,g=E(q);kinds(T,[[4,'hot'],[18,'fill'],[12,'soft'],[1,'soft']],n=>({c:n<k-.01?(n<4?'hot':'fill'):'bg',al:n<k-.01?1:.56}));T.s(.2,-.7,6.8,-.7,{w:'aux',al:.4}).n('4',1.5,4.5,{size:26,c:'pale',a:g}).n('18',3.5,2.5,{size:36,a:g})},{eq:true}),
make('rest','pr-complement',['하나도 없는 쪽이 쉽다','남학생 4명, 여학생 3명 중 세 명을 뽑는다','여학생이 적어도 한 명일 확률은?','남학생만 뽑힌 칸을 치워 보자',
  '적어도 한 명을 다 세는 건 번거롭다. 한 명도 없는 4가지만 치우면 나머지가 답이다.',R`1-\frac4{35}=`,R`\tfrac{31}{35}`,
  [R`여학생이 없을 확률은 $\dfrac{\,{}_4\mathrm C_3}{\,{}_7\mathrm C_3}=\dfrac4{35}$`,R`$1-\dfrac4{35}=\dfrac{31}{35}$`]],
  [-.2,7.2,-1.7,5.3],p=>[5,.5-1.65*p],(T,p,q)=>{const g=E(q);for(let n=0;n<35;n++){const x=n%7+.5,y=4.5-floor(n/7),m=n>=31;T.cell(x,m?y-1.65*p:y,.88,.88,{c:m?'side':'fill',al:m?1-.35*p:1});if(m&&p>.3)T.cell(x,y,.88,.88,{c:null,line:'line',al:.6})}T.n('31',3.5,2.5,{size:46,a:g}).n('4',6.1-1.1,-1.15,{size:1,a:0})},{eq:true}),
];
