import {make,R,E,lerp,seg,abs,sqrt,clamp,max,min,floor,round,cos,sin,PI} from '../lib.js';
export const ideas=[['gather','많이 뽑을수록 모인다'],['sigma','σ를 한 걸음으로 잰다'],['wing','가운데에서 양팔을 벌린다'],['shrink','팔을 줄인다']];
const N=(m,s,h=1)=>x=>h*Math.exp(-(((x-m)/s)**2)/2),C=(n,r)=>{let v=1;for(let i=0;i<r;i++)v=v*(n-i)/(i+1);return v};
// 0, 2, 4가 1:2:1로 나오는 모집단에서 n개를 뽑은 평균의 분포. 합의 절반이 B(2n, 1/2)을 따른다
const M=n=>[...Array(2*n+1)].map((_,k)=>[2*k/n,C(2*n,k)/4**n]);
export default [
make('gather','est-mean',['평균끼리는 덜 흩어진다',R`$X$는 $0,2,4$, 확률은 $\dfrac14,\dfrac12,\dfrac14$. 4개를 뽑은 평균이 $\overline X$`,R`$E(\overline X)+V(\overline X)$는?`,'뽑는 개수를 4개까지 늘려 보자',
  '여러 개의 평균은 가운데로 모인다. 중심은 그대로 2, 분산은 뽑은 개수로 나눈 만큼 작아진다.',R`2+\tfrac24=`,R`\tfrac52`,
  [R`$m=2,\ \sigma^2=6-4=2$`,R`$E(\overline X)=2,\ V(\overline X)=\dfrac24=\dfrac12$. 합은 $\dfrac52$`]],
  [-.7,4.7,-.19,.62],p=>[.4+3.2*p,-.135],(T,p,q)=>{const n=1+round(3*p),L=M(n),w=n==1?.42:.42/n*1.6,g=E(q);T.ax().s(2,0,2,.6,{w:'aux',dash:[5,6],al:.6});for(const[x,v]of M(1))T.rect(x-.42,0,x+.42,v,{c:null,line:'line',w:'hair',dash:[4,4]});for(const[x,v]of L)T.rect(x-min(.42,.9/n),0,x+min(.42,.9/n),v,{c:abs(x-2)<.01?'fill':'side',line:'line',w:'hair'});for(const x of[0,2,4])T.tick(x,String(x),{size:20});const s=sqrt(2/n);T.span(2-s,2+s,.55,'',1,{});T.s(.4,-.135,3.6,-.135,{w:'aux',al:.4});for(let k=1;k<=4;k++)T.n(k+'개',.4+(k-1)*3.2/3,-.135,{dy:25,size:1,a:0}).w(k+'개',.4+(k-1)*3.2/3,-.135,{dy:24,size:15,c:k==n?'hot':'line',a:k<=n?1:.4})},{secs:2.6}),
make('gather','est-normal',['16개의 평균은 네 배 뾰족하다',R`$N(50,8^2)$에서 16개를 뽑은 평균 $\overline X$. $P(0\le Z\le1)=0.3413$`,R`$P(\overline X\ge52)$는?`,'곡선을 가운데로 모아 보자',
  '16개의 평균을 내면 한 걸음이 8에서 2로 준다. 그러면 52는 딱 한 걸음 자리다.','0.5-0.3413=','0.1587',
  [R`$\sigma(\overline X)=\dfrac8{\sqrt{16}}=2$`,R`$z=\dfrac{52-50}2=1$ 이므로 $0.1587$`]],
  [33,67,-.2,1.15],p=>{const s=lerp(8,2,p);return[50+s,HN(s)*Math.exp(-.5)]},(T,p,q)=>{const s=lerp(8,2,p),f=N(50,s,HN(s)),g=E(q);T.f(N(50,8,HN(8)),{w:'aux',dash:[4,5],al:p*.8}).solid(52,67,0,f,{c:'fill'}).ax().f(f).s(50,0,50,HN(s),{w:'aux',dash:[4,5]}).s(52,0,52,f(52),{w:'aux'}).tick(50,'50',{size:21,dx:0}).tick(52,'52',{size:21}).span(50,50+s,-.12,p<=0?'8':p>=1?'2':'',1,{ty:17,size:24}).n('0.1587',58,.42,{size:22,a:g})}),
make('sigma','est-prop',['비율도 걸음으로 잰다','모비율 0.2, 400명을 뽑은 비율 $\\hat p$. $P(0\\le Z\\le1.5)=0.4332$',R`$P(\hat p\ge0.23)$은?`,'점을 0.23까지 옮겨 보자',
  '400명을 뽑으면 한 걸음이 0.02다. 0.2에서 0.23까지는 한 걸음 반.','0.5-0.4332=','0.0668',
  [R`$\sigma(\hat p)=\sqrt{\dfrac{0.2\times0.8}{400}}=0.02$`,R`$z=\dfrac{0.23-0.2}{0.02}=1.5$ 이므로 $0.0668$`]],
  [.135,.265,-.24,1.15],p=>[.2+.03*p,N(.2,.02)(.2+.03*p)],(T,p,q)=>{const f=N(.2,.02),x=.2+.03*p,g=E(q);T.solid(.2,x,0,f,{c:'side'}).solid(x,.265,0,f,{c:'fill'}).ax().f(f).s(.2,0,.2,1,{w:'aux',dash:[4,5]}).s(x,0,x,f(x),{c:'hot'}).tick(.2,'0.2',{size:20}).tick(.23,'0.23',{size:20,a:p}).span(.2,.22,-.17,'1',clamp(p*1.6),{ty:16,size:21,c:'line'}).span(.22,.23,-.17,'0.5',clamp(p*1.6-.6),{ty:16,size:21,c:'line'}).n('0.4332',.2118,.3,{size:20,a:g})}),
make('wing','est-interval',['표본평균에서 팔을 벌린다',R`$N(m,10^2)$에서 25개를 뽑았더니 평균이 60, 신뢰도 $95\%$`,'신뢰구간의 오른쪽 끝은?','오른팔을 끝까지 벌려 보자',
  '한 걸음은 10을 5로 나눈 2다. 가운데 60에서 양쪽으로 1.96걸음씩 벌린다.',R`60+1.96\times2=`,'63.92',
  [R`$1.96\times\dfrac{10}{\sqrt{25}}=3.92$`,R`$60-3.92\le m\le60+3.92$ 이므로 오른쪽 끝은 $63.92$`]],
  [54.3,65.7,-.36,1.15],p=>[60+3.92*p,0],(T,p,q)=>{const f=N(60,2),d=3.92*p,g=E(q);T.solid(60-d,60+d,0,f,{c:'fill'}).ax().f(f,{w:'main',al:.6}).s(60-d,0,60+d,0,{c:'hot',w:'hero'}).s(60-d,-.06,60-d,.06,{c:'hot'}).s(60,0,60,1,{w:'aux',dash:[4,5]}).dot(60,0).tick(60,'60',{size:22,mark:false}).span(60,62,-.24,'2',clamp(p*2),{ty:16,size:20,c:'line'}).n('56.08',56.08,0,{dy:29,size:19,a:g}).n('63.92',63.92,0,{dy:29,size:21,c:'hot',a:g}).n('95%',60,.42,{size:28,a:g})}),
make('wing','est-prop-interval',['비율도 가운데에서 벌린다',R`400명 중 80명이 자전거로 통학, 신뢰도 $95\%$`,'모비율의 신뢰구간에서 왼쪽 끝은?','왼팔을 끝까지 벌려 보자',
  '400명 중 80명이니 가운데는 0.2, 한 걸음은 0.02다. 왼쪽으로 1.96걸음.',R`0.2-1.96\times0.02=`,'0.1608',
  [R`$\hat p=\dfrac{80}{400}=0.2,\ \sqrt{\dfrac{0.2\times0.8}{400}}=0.02$`,'$0.2-0.0392=0.1608$']],
  [.143,.257,-.36,1.15],p=>[.2-.0392*p,0],(T,p,q)=>{const f=N(.2,.02),d=.0392*p,g=E(q);T.solid(.2-d,.2+d,0,f,{c:'fill'}).ax().f(f,{w:'main',al:.6}).s(.2-d,0,.2+d,0,{c:'hot',w:'hero'}).s(.2+d,-.06,.2+d,.06,{c:'hot'}).s(.2,0,.2,1,{w:'aux',dash:[4,5]}).dot(.2,0).tick(.2,'0.2',{size:22,mark:false}).span(.18,.2,-.24,'0.02',clamp(p*2),{ty:16,size:20,c:'line'}).n('0.1608',.1608,0,{dy:29,size:20,c:'hot',a:g}).n('0.2392',.2392,0,{dy:29,size:19,a:g}).n('95%',.2,.42,{size:28,a:g})}),
make('shrink','est-length',['반으로 줄이려면 네 배',R`모표준편차 10, 신뢰도 $95\%$`,'신뢰구간의 길이가 7.84 이하가 되는 가장 작은 $n$은?','뽑는 개수를 늘려 보자',
  '처음에는 확 줄다가 갈수록 더디게 준다. 길이를 반으로 줄이려면 네 배를 뽑아야 한다.',R`\sqrt n\ge\frac{39.2}{7.84}=5,\ \ n\ge`,'25',
  [R`길이는 $2\times1.96\times\dfrac{10}{\sqrt n}=\dfrac{39.2}{\sqrt n}$`,R`$\dfrac{39.2}{\sqrt n}\le7.84$ 에서 $\sqrt n\ge5$, 곧 $n\ge25$`]],
  [-2.2,28.5,-3.4,23],p=>[4+21*p,39.2/sqrt(4+21*p)],(T,p,q)=>{const n=4+21*p,l=39.2/sqrt(n),g=E(q);T.ax().ay(.4).f(x=>39.2/sqrt(x),{a:2.9}).lev(7.84,0,28.5,{c:'hot'}).s(n,0,n,l,{c:'hot',w:'hero',butt:true}).n('7.84',0,7.84,{dx:28,dy:-13,size:19,c:'hot'});for(const[k,s]of[[4,'4'],[16,'16'],[25,'25']])T.tick(k,s,{size:k==25?25:20,c:k==25&&q>0?'hot':'line'}).drop(k,39.2/sqrt(k),0,{al:n>=k-.01?.7:.2});T.n('19.6',4,19.6,{dx:36,dy:-4,size:20,a:1}).n('9.8',16,9.8,{dx:16,dy:-18,size:20,a:n>=16?1:.3}).i('n',28,0,{dy:-14,size:21})}),
];
function HN(s){return lerp(.34,1,(8-s)/6)}
