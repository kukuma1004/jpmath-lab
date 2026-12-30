// 76개 장면 모두: 오류·NaN·끊김·그리는 시간. 그리고 그림에서 꺼낸 좌표로 수학을 검산한다: node learn-motion/dev/verify.mjs
import {kit,range,TAU} from '../kit.js';
const subs=['calculus','geometry','economy','algebra','statistics'],S=[];for(const s of subs)S.push(...(await import(`../${s}.js`)).default);
const ctx=()=>{const log=[];let a=1;const t={log,save(){},restore(){},translate(){},rotate(){},roundRect(){},scale(){},beginPath(){this.p=[]},moveTo(x,y){this.p.push(x,y)},lineTo(x,y){this.p.push(x,y)},closePath(){},rect(){},clip(){},fill(){log.push(['f',a,this.fillStyle,...this.p])},stroke(){log.push(['s',a,this.strokeStyle,...this.p])},arc(x,y,r){this.p.push(x,y,r)},fillRect(x,y,w,h){log.push(['r',a,this.fillStyle,x,y,w,h])},fillText(s,x,y){log.push(['t',a,s,x,y])},setLineDash(){},createRadialGradient:()=>({addColorStop(){}})};Object.defineProperty(t,'globalAlpha',{get:()=>a,set:v=>{a=v;if(!(v>=-1e-9&&v<=1.0001))log.bad='alpha '+v}});return t};
const fails=[],ok=(n,c,d='')=>{if(!c)fails.push(n+' '+d)};let N=0;const run=(s,W,H,t,loop=0)=>{const g=ctx(),K=kit(g,W,H,s.subject);const rec={dot:[],arrow:[],line:[],sym:[],rect:[],hole:[]};for(const m of Object.keys(rec)){const f=K[m];K[m]=(...a)=>{rec[m].push(a);return f(...a)}}s.draw(K,t,loop);return{g,rec,K}};
ok('단원 수',S.length==76&&new Set(S.map(s=>s.subject+s.id)).size==76,S.length);console.log(subs.map(s=>s+' '+S.filter(x=>x.subject==s).length).join(' · '));
const slow=[];for(const s of S){ok(s.id+' 자료',s.title&&s.note&&s.unit&&s.dur>8&&s.still<=s.dur-.7&&s.poster<=s.dur);const t0=performance.now();let c=0;
  for(const[W,H]of[[900,560],[343,420],[240,150]]){const seen=[];for(let i=0;i<=s.dur*20;i++){const t=Math.min(s.dur-1e-4,i/20);let r;try{r=run(s,W,H,t);c++}catch(e){fails.push(s.id+'@'+t+' '+e.message);break}const bad=r.g.log.find(l=>l.slice(3).some(v=>typeof v=='number'&&!Number.isFinite(v)));if(bad){fails.push(`${s.id}@${t} NaN ${bad[0]}`);break}if(r.g.log.bad){fails.push(`${s.id}@${t} ${r.g.log.bad}`);break}
      // (극대와 극소의 창 안 최댓값은 원래 끝에서 끝으로 건너뛴다) 큰 점(주인공)의 자리가 한 틱(0.05초)에 화면의 1/6을 넘게 뛰는지
      const h=r.rec.dot.filter(d=>d[1]=='hero'&&(d[3]?.a??1)>.9).map(d=>d[0]);if(seen.length==h.length&&h.length)h.forEach((p,q)=>{const d=Math.hypot(p[0]-seen[q][0],p[1]-seen[q][1])/Math.hypot(W,H);if(d>.12&&W==900&&t<s.dur-.7&&s.id!='local')fails.push(`${s.id}@${t.toFixed(2)} 주인공 점이 뜀 ${d.toFixed(2)}`)});seen.length=0;seen.push(...h)}
    // 처음과 끝이 이어지는지: 끝 화면과 첫 화면의 주인공 점
    const e=run(s,W,H,s.dur-1e-3).rec.dot.filter(d=>d[1]=='hero'&&(d[3]?.a??1)>.9).map(d=>d[0]),b=run(s,W,H,0).rec.dot.filter(d=>d[1]=='hero'&&(d[3]?.a??1)>.9).map(d=>d[0]);if(W==900&&e.length==b.length)e.forEach((p,i)=>{const d=Math.hypot(p[0]-b[i][0],p[1]-b[i][1]);if(d>W*.03)fails.push(`${s.id} 처음과 끝이 어긋남 ${d.toFixed(0)}px`)})}
  slow.push([(performance.now()-t0)/c,s.id])}
slow.sort((a,b)=>b[0]-a[0]);console.log('그리는 시간(ms, 상위)',slow.slice(0,5).map(x=>x[1]+' '+x[0].toFixed(2)).join(', '));
const G=id=>S.find(s=>s.id==id&&s.subject!='calculus')??S.find(s=>s.id==id),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(a,b,e=.6)=>Math.abs(a-b)<e,ts=(s,n=40)=>range(n,i=>i/n*(s.dur-1));
const each=(id,f)=>{const s=G(id);for(const t of ts(s))f(run(s,900,560,t).rec,t);N++};
each('parabola',(r,t)=>{const[F,Q,P]=r.dot.map(x=>x[0]);ok('포물선',near(d(P,F),d(P,Q)),t)});
{let c;each('ellipse',(r,t)=>{const[A,B,,P]=r.dot.map(x=>x[0]);c??=d(P,A)+d(P,B);ok('타원',near(d(P,A)+d(P,B),c),t)});}
{let c;each('hyperbola',(r,t)=>{const[A,B,P]=r.dot.map(x=>x[0]);c??=d(P,A)-d(P,B);ok('쌍곡선',near(d(P,A)-d(P,B),c),t)});}
each('vectoradd',(r,t)=>{if(t<8)return;const A=r.arrow;const e=A.at(-1);ok('벡터 합',near(e[1][0]-e[0][0],A[0][1][0]-A[0][0][0]+A[1][1][0]-A[1][0][0])&&near(e[1][1]-e[0][1],A[0][1][1]-A[0][0][1]+A[1][1][1]-A[1][0][1]),t)});
each('log_function',(r,t)=>{if(t<5.5)return;const h=r.dot.filter(x=>x[1]=='hero').map(x=>x[0]),m=r.dot.find(x=>x[1]=='aux')[0];ok('y=x 대칭',near(h[0][0]-m[0],-(h[0][1]-m[1])*-1,2)||near(h[0][0]+h[1][0],2*m[0]),t);ok('y=x 수직',near(h[0][0]-h[1][0],h[0][1]-h[1][1]),t)});
each('trig',(r,t)=>{const c=r.dot[0][0],P=r.dot.at(-1)[0],x=r.dot[1][0],y=r.dot[2][0];ok('그림자',near(P[0],x[0])&&near(P[1],y[1]),t)});
each('cosine_law',(r,t)=>{const L=r.line,[a2,,c2]=L.filter(l=>l[1]==15),full=L.filter(l=>l[1]==15);const[O,A,B]=r.dot.map(x=>x[0]),w=l=>l[0][1][0]-l[0][0][0];const a=d(O,A),b=d(O,B),c=d(A,B);ok('코사인',near(w(full[2])/w(full[0]),c*c/a/a,.02),t)});
each('elasticity',(r,t)=>{const p=r.dot[0][0];const R=r.rect[0];ok('수입 직사각형',near(R[1][0],p[0])&&near(R[1][1],p[1]),t)});
// 설명에 적은 숫자
const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};
ok('경제지표',(6-4)/4==.5);ok('환율',12000/1000==12&&12000/1200==10&&12000/1500==8);ok('세금',near(11*.9,9.9,1e-9));ok('수열',range(6,i=>i+1).reduce((a,b)=>a+b)==21);ok('복리',near(100*1.1**10,259.374,.001));
ok('효용',range(2001,i=>{const x=i/200;return[x,Math.sqrt(x*(20-2*x))]}).reduce((a,b)=>b[1]>a[1]?b:a)[0]==5);
{let b=[0];for(let x=0;x<=9;x+=.01)for(let y=0;y<=8;y+=.01)if(2*x+y<=18+1e-9&&x+2*y<=16+1e-9){const v=3*x+4*y;if(v>b[0])b=[v,x,y]}ok('선형계획',near(b[1],20/3,.03)&&near(b[2],14/3,.03),b)}
ok('행렬',30*3+20*5==190&&18*3+28*5==194);ok('역행렬',[[1,-1],[-1,2]].every((r,i)=>[[2,1],[1,1]].map((_,j)=>r[0]*[2,1][j]+r[1]*[1,1][j]).every((v,j)=>v==(i==j?1:0))));
{const P=q=>80*q-q*q-400;ok('이익',range(80).reduce((a,q)=>P(q)>P(a)?q:a,0)==40&&P(40)==1200&&P(25)==975);ok('탄력성',range(101,i=>i/10).reduce((a,q)=>q*(10-q)>a*(10-a)?q:a,0)==5)}
ok('순열·조합·중복조합',4*3==12&&C(4,2)==6&&C(6,2)==15);ok('로그',Math.log2(4)+Math.log2(8)==Math.log2(32));ok('지수',2**3*2**2==2**5);ok('가우스',near(range(7,i=>2+1.2*i).reduce((a,b)=>a+b),7*(2+9.2)/2,1e-9));
const st=await import('../statistics.js');{const{board,dice,samples}=st;const cnt=Array(9).fill(0);let n=0;for(let l=0;l<200;l++)board(l).cnt.forEach((c,i)=>{cnt[i]+=c;n+=c});ok('이항',cnt.every((c,i)=>Math.abs(c/n-C(8,i)/256)<.006),cnt.map(c=>(c/n).toFixed(3)));
  for(const m of[1,2,5,20]){const p=dice[m],mu=p.reduce((a,v,i)=>a+v*(i+m)/m,0),v=p.reduce((a,q,i)=>a+q*((i+m)/m-mu)**2,0);ok('표본평균',near(mu,3.5,1e-9)&&near(v,35/12/m,1e-9)&&near(p.reduce((a,b)=>a+b),1,1e-9),m)}
  let h=0;for(let l=0;l<400;l++)h+=samples(l).filter(s=>s.hit).length;ok('95%',near(h/400,95,.4),h/400);console.log('구간 적중',h/400,'%')}
{let s=0;for(let x=-1;x<1;x+=1e-4)s+=Math.exp(-((x+5e-5)**2)/2)/Math.sqrt(TAU)*1e-4;ok('68%',near(s,.6827,.0002),s)}
{const cub=x=>x**3/3-x,m=(cub(2.1)-cub(-1.85))/3.95,r=Math.sqrt(1+m);ok('평균값 정리',near(r*r-1,m,1e-9)&&r<1.85);const b=2*(2/3)**1.5;ok('사차 경계',near(4*8-27*b*b,0,1e-9));const h=d=>{const r=d/2,f=x=>x**3/3-r*r*x;return f(-r)-f(r)};ok('8배',near(h(2.4)/h(1.2),8,1e-9)&&near(h(1.2),1.2**3/6,1e-9));const q=1e-5;ok('로피탈',near((2*q+1.05*q*q)/(q-.62*q*q),2,1e-3));ok('극한 비',near(((1+q)**2-1)/q,2,1e-3));const F=x=>.62*(x**3/3-2.45*x*x+5.1*x),f=x=>.62*(x-1.5)*(x-3.4);for(let x=0;x<4;x+=.3)ok('적분의 미분',near((F(x+q)-F(x-q))/2/q,f(x),1e-5));const X=s=>1.7*s-.425*s*s;ok('이동거리',near(X(2),1.7,1e-9)&&X(3.7)<X(2))}
// 확률: 그림의 점을 세어 막대와 맞춘다
{const s=G('probability'),r=run(s,900,560,5).rec;const L=r.line.filter(l=>l[1]==15),w=l=>l[0][1][0]-l[0][0][0];const cols=r.dot.map(x=>x[2]),A=cols.filter(c=>c=='hot').length,Bo=cols.filter(c=>c=='alt').length,rings=8;ok('덧셈정리',near(w(L[0])/w(L[1]),A/(Bo+rings),.01),`${A} ${Bo}`);const q=run(s,900,560,s.still).rec.line.filter(l=>l[1]==15);console.log('A',A,'B만',Bo,'A∪B',A+Bo)}
{const r=run(G('conditional'),900,560,.1).rec,c=r.dot.map(x=>x[2]);ok('조건부 전체',c.length==48&&c.filter(x=>x=='hot').length==16);const q=run(G('conditional'),900,560,8.6).rec.dot.map(x=>x[2]);ok('조건부 A',q.length==12&&q.filter(x=>x=='hot').length==9)}
console.log(fails.length?'실패 '+fails.length+'\n'+[...new Set(fails.map(f=>f.slice(0,110)))].slice(0,40).join('\n'):'모두 통과');
