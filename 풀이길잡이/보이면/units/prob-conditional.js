import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['keep','남은 칸만 본다'],['overlap','겹친 만큼 찾는다'],['tile','칸으로 바꿔 모은다']];
const nums=T=>{for(let i=1;i<=6;i++)T.n(String(i),i,.5,{dy:15,size:18}).n(String(i),.5,i,{dx:-13,size:18})};
export default [
make('keep','cond-shrink',['36칸이 5칸으로','주사위 두 번, 눈의 합이 8이었다','둘 다 짝수일 확률은?','합이 8인 칸만 끌어 내려 보자',
  '합이 8이라고 들은 순간 나머지 31칸은 없는 칸이다. 다섯 칸 안에서만 센다.','3\\div5=',R`\tfrac35`,
  ['합이 $8$인 칸은 $(2,6),(3,5),(4,4),(5,3),(6,2)$',R`둘 다 짝수인 칸은 $3$개이므로 $\dfrac35$`]],
  [-.1,6.9,-1.9,6.9],p=>CK(4,p),(T,p,q)=>{const g=E(q);for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a+b!=8)T.cell(a,b,.92,.92,{c:'soft',al:lerp(1,.4,p),line:p<.6?'line':null});else if(p>.1)T.cell(a,b,.92,.92,{c:'bg',al:.5});nums(T);for(let a=2;a<=6;a++){const[x,y]=CK(a,p),e=a%2==0;T.cell(x,y,.92,.92,{c:e&&g>.1?'fill':'side',s:`${a}, ${8-a}`,size:18})}},{eq:true}),
make('keep','cond-atleast',['ㄱ자만 남는다','주사위 두 번, 6이 적어도 한 번 나왔다','합이 10 이상일 확률은?','6이 없는 칸을 밀어내 보자',
  '6이 없는 25칸을 걷어 내면 ㄱ자로 11칸만 남는다. 그 안에서 합이 10 이상인 칸을 센다.','5\\div11=',R`\tfrac5{11}`,
  ['$6$이 적어도 한 번 나오는 칸은 $36-25=11$개',R`합이 $10$ 이상인 칸은 $(4,6),(5,6),(6,4),(6,5),(6,6)$ 의 $5$개`]],
  [-.1,6.9,-.9,6.9],p=>[3-2.0*p,3-2.6*p],(T,p,q)=>{const g=E(q),d=[-2*p,-2.6*p];for(let a=1;a<=5;a++)for(let b=1;b<=5;b++){if(p>.05)T.cell(a,b,.92,.92,{c:null,al:.51,line:null});const s=1-.55*p;T.cell(3+(a-3)*s+d[0],3+(b-3)*s+d[1],.92*s,.92*s,{c:'soft',al:lerp(1,.55,p)})}nums(T);for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a==6||b==6){const h=a+b>=10;T.cell(a,b,.92,.92,{c:h&&g>.1?'fill':'side',s:h&&g>.1?String(a+b):null,size:21,ta:g})}},{eq:true}),
make('keep','cond-table',['버스 타는 사람만','남학생 22명, 여학생 18명. 버스 통학은 12명, 9명','버스로 다니는 학생이 여학생일 확률은?','버스를 안 타는 학생을 내보내자',
  '40명은 잊고 버스 타는 21명만 본다. 그중에 여학생이 9명이다.',R`\frac9{12+9}=`,R`\tfrac37`,
  ['버스로 통학하는 학생은 $12+9=21$명',R`$\dfrac9{21}=\dfrac37$`]],
  [-.7,8.2,-3.6,5.2],p=>[2.5,lerp(1,-2.5,p)],(T,p,q)=>{const g=E(q);const put=(n,bus,x0,w,c)=>{for(let i=0;i<n;i++){const x=x0+i%w,y=4.4-floor(i/w),b=i<bus,d=b?0:-3.5*p;T.dot(x,y+d,{s:7.4,c:b?c:'line',al:b?1:lerp(.35,.16,p)})}};put(22,12,0,4,'alt');put(18,9,5,3,'hot');T.s(4,4.9,4,-1.2,{w:'aux',al:.5}).w('남학생',1.5,5.1,{size:15}).w('여학생',6,5.1,{size:15}).n('12',1.5,1.55,{size:34,c:'alt',a:g}).n('9',6,1.3,{size:34,c:'hot',a:g})},{eq:true}),
make('overlap','cond-with-union',['겹친 폭 찾기',R`$P(A)=\dfrac12,\ P(B)=\dfrac13,\ P(A\cup B)=\dfrac34$`,R`$P(B\mid A)$는?`,'B를 왼쪽으로 밀어 겹쳐 보자',
  '열두 칸으로 보면 A는 6칸, B는 4칸. 합쳐서 9칸이 되려면 한 칸이 겹쳐야 한다.','1\\div6=',R`\tfrac16`,
  [R`$P(A\cap B)=\dfrac12+\dfrac13-\dfrac34=\dfrac1{12}$`,R`$P(B\mid A)=\dfrac1{12}\div\dfrac12=\dfrac16$`]],
  [-.4,12.4,-3.2,4],p=>[lerp(10,7,p),.9],(T,p,q)=>{const x=lerp(8,5,p),g=E(q);for(let i=0;i<=12;i++)T.s(i,-1.2,i,2.6,{w:'hair',al:.35});T.rect(0,.7,6,2.2,{c:'side',line:'line',w:'main'}).n('A',1.6,1.45,{size:30}).rect(x,-.2,x+4,1.3,{c:'fill',line:'line',w:'main',al:.92}).n('B',x+3.2,.55,{size:30}).s(0,-1.2,12,-1.2,{w:'aux'}).span(0,x+4,-1.2,x>7.99?'12':p>=1?'9':'',1,{dy:18,ty:19,size:26});if(g>0)T.rect(5,.7,6,1.3,{c:'hot',al:g}).s(5,1.3,5,2.2,{w:'aux',dash:[3,4],al:g}).n('1',5.5,2.6,{dy:-10,size:26,c:'hot',a:g})}),
make('tile','cond-tree',['가지 끝을 칸으로','주사위 눈이 2 이하면 $A$, 아니면 $B$에서 꺼낸다. $A$는 흰 2 검 3, $B$는 흰 4 검 1','흰 공일 때 $A$에서 나왔을 확률은?','검은 칸을 걷어 내 보자',
  'A로 갈 확률은 3분의 1이라 한 줄, B는 두 줄이다. 흰 칸만 남기면 열 칸 중 두 칸이 A다.',R`2\div(2+4+4)=`,R`\tfrac15`,
  [R`$\dfrac13\cdot\dfrac25=\dfrac2{15},\quad\dfrac23\cdot\dfrac45=\dfrac8{15}$`,R`$\dfrac2{2+8}=\dfrac15$`]],
  [-.3,5.6,-.9,5.7],p=>[2.55,.5-1.0*p],(T,p,q)=>{const g=E(q);[[2,0],[4,1],[4,2]].forEach(([w,c])=>{for(let r=0;r<5;r++){const white=r<w,X=c+(c?.35:0)+.7,y=4.5-r,d=white?0:p;T.cell(X,y-d,.93,.93,{c:white?(c?'pale':'fill'):'line',al:white?1:lerp(1,.12,p)});if(white&&c==0&&g>0)T.n('✓',X,y,{size:1,a:0})}});T.n('A',.7,5.35,{size:27}).n('B',2.55,5.35,{size:27}).n('2',.7,2.5,{size:30,c:'hot',a:g}).n('8',2.55,.62,{size:30,a:g})},{eq:true}),
make('tile','cond-count',['1000명으로 바꿔 세기',R`환자가 $5\%$. 환자의 $80\%$, 환자가 아닌 사람의 $10\%$가 양성`,'양성일 때 정말 환자일 확률은?','양성이 아닌 사람을 내보내자',
  '1000명 중 환자는 50명이고 40명이 양성이다. 환자가 아닌 950명에서도 95명이 양성으로 나온다.',R`\frac{40}{40+95}=`,R`\tfrac8{27}`,
  ['$1000$명 중 환자 $50$명, 양성 $40$명','환자가 아닌 $950$명, 양성 $95$명',R`$\dfrac{40}{135}=\dfrac8{27}$`]],
  [-.6,41,-5.5,26.5],p=>[40*p,-2.6],(T,p,q)=>{const g=E(q);for(let i=0;i<1000;i++){const c=floor(i/25),r=i%25,sick=c<2,pos=sick?i<40:(i-50)<95,x=c+(sick?0:1),out=!pos&&c/40<p;T.rect(x+.12,24-r+.12,x+.88,24-r+.88,{c:sick?'hot':'alt',al:pos?1:out?.0:sick?.3:.2})}T.s(0,-2.6,40,-2.6,{w:'aux',al:.4}).n('40',1,26.4,{dx:2,size:24,c:'hot',a:g}).n('95',5.0,26.4,{dx:2,size:24,c:'alt',a:g})},{eq:true,secs:2.4}),
];
function CK(a,p){return[a,lerp(8-a,-1.1,clamp(p*1.25-(a-2)*.06))].map((v,i)=>i?v:lerp(a,a-.5+0,p))}
