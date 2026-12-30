// 확률과 통계 10개 단원의 실험
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,log,hypot,clamp,lerp,range,plot} from './kit.js';
const L=[],add=(id,title,ctrls,draw,read,more={})=>L.push({id,title,ctrls,draw,read,...more});
const num=(K,s,x,y,o={})=>K.sym(String(s),x,y,{up:true,size:19,...o}),lab=(K,s,x,y,o={})=>K.sym(s,x,y,{word:true,size:14,...o}),it=s=>`<i>${s}</i>`,AB='ABCDEFG',minus=v=>String(v).replace('-','−');
export const C=(n,r)=>{let v=1;for(let i=1;i<=r;i++)v=v*(n-r+i)/i;return Math.round(v)},nPr=(n,r)=>{let v=1;for(let i=0;i<r;i++)v*=n-i;return v};
const gcd=(a,b)=>b?gcd(b,a%b):a,frac=(p,q)=>{const g=gcd(p,q)||1;return p==0?'0':q/g==1?String(p/g):`\\frac{${p/g}}{${q/g}}`},near=(v,d=2)=>{const r=+v.toFixed(d);return[abs(r-v)<1e-9?'=':'\\approx',r]};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let z=Math.imul(a^a>>>15,1|a);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296},gauss=r=>sqrt(-2*log(1-r()))*cos(TAU*r());
// 사전 순서로 i번째 순열, 조합
export const permAt=(n,r,i)=>{const s=range(n),o=[];for(let j=0;j<r;j++){const w=nPr(n-j-1,r-j-1);o.push(s.splice(floor(i/w),1)[0]);i%=w}return o},combAt=(n,r,i)=>{const o=[];for(let v=0;o.length<r;v++){const w=C(n-v-1,r-o.length-1);if(i<w)o.push(v);else i-=w}return o};
const nth=(f)=>({k:'i',name:'하나씩',min:1,max:1e6,v:1,lim:t=>[1,f(t)],show:(v,t)=>`${v} / ${f(t)}`}),clip=(K,f)=>K.clip(0,0,K.W,K.H,f);

const PN=({n,r})=>nPr(n,r);
add('permutation','한 자리 정할 때마다 후보가 줄어요',[{k:'n',name:it('n'),min:3,max:7,v:5},{k:'r',name:it('r'),min:1,max:4,v:3,lim:({n})=>[1,min(4,n)]},{...nth(PN),v:28}],function(K,x,to){
  const{k,W,H}=K,{n,r}=to,P=permAt(n,r,to.i-1),bot=50*k,h=(H-bot-14*k)/x.n,cw=min((W-30*k)/x.r,120*k),x0=W/2-cw*x.r/2,R=min(h*.41,18*k,cw*.3),at=(j,i)=>[x0+(j+.5)*cw,12*k+(i+.5)*h];
  for(let j=0;j<r;j++){if(j){const a=at(j-1,P[j-1]),b=at(j,P[j]);K.line(range(21,s=>{const t=s/20,e=t*t*(3-2*t);return[lerp(a[0],b[0],t),lerp(a[1],b[1],e)]}),'main','hot')}}
  for(let j=0;j<r;j++)for(let i=0;i<n;i++){const p=at(j,i),used=P.indexOf(i),gone=used>=0&&used<j,on=used==j;if(gone){K.ring(p,R*.8,'hair','line',.45);continue}K.dot(p,(on?R*1.12:R)/k,on?'hot':'pale',{halo:on?'bg':null});num(K,AB[i],p[0],p[1]+k*.5,{size:R/k*1.15,c:'bg'})}
  // 자리마다 남은 후보의 수
  const y=H-24*k;for(let j=0;j<r;j++){num(K,n-j,at(j,0)[0],y,{size:27});if(j)num(K,'×',x0+j*cw,y,{size:20,a:.85})}
  K.tap([x0,0],[x0+cw*r,H-bot],(u,v)=>{const j=floor((u-x0)/cw),i=floor((v-12*k)/h);if(j<0||j>=r||i<0||i>=n||P.slice(0,j).includes(i))return;for(let q=0,m=nPr(n,r);q<m;q++){const Z=permAt(n,r,q);if(Z[j]==i&&P.slice(0,j).every((v,s)=>Z[s]==v))return{i:q+1}}})
},({n,r})=>[`{}_{${n}}P_{${r}}=${range(r,j=>n-j).join('\\times ')}${r>1?'='+nPr(n,r):''}`]);

const CN=({n,r})=>C(n,r);
add('combination','점을 고르면 도형 하나가 생겨요',[{k:'n',name:it('n'),min:3,max:7,v:6},{k:'r',name:it('r'),min:1,max:4,v:3,lim:({n})=>[1,min(4,n)]},{...nth(CN),v:8}],function(K,x,to){
  const{k,W,H}=K,{n,r}=to,N=C(n,r),wide=K.wide,B=wide?[0,0,W*.42,H]:[0,0,W,H*.52],G=wide?[W*.44,14*k,W-16*k,H-14*k]:[12*k,H*.535,W-12*k,H-10*k],R=min(B[2]-B[0],B[3]-B[1])/2-30*k,o=[(B[0]+B[2])/2,(B[1]+B[3])/2+(wide?0:4*k)];
  const at=(c,q,i,m)=>[c[0]+q*sin(TAU*i/m),c[1]-q*cos(TAU*i/m)],shape=(c,q,S,m,w,col,fill,a)=>{const p=S.map(i=>at(c,q,i,m));if(p.length>2)K.area(p,fill,a);if(p.length>1)K.line(p,w,col,{close:p.length>2});return p},S=combAt(n,r,to.i-1);
  shape(o,R,S,x.n,'hero','hot','hot',.28);for(let i=0;i<Math.ceil(x.n-.01);i++){const p=at(o,R,i,x.n),on=S.includes(i),q=at(o,R+19*k,i,x.n);K.dot(p,on?'hero':'main',on?'hot':'line');num(K,AB[i],q[0],q[1]+k,{size:18,c:on?'hot':'line'})}
  // 가능한 도형을 빠짐없이 늘어놓는다
  let cols=1,s=0;for(let c=1;c<=N;c++){const q=min((G[2]-G[0])/c,(G[3]-G[1])/Math.ceil(N/c),70*k);if(q>s+.01){s=q;cols=c}}const rows=Math.ceil(N/cols),gx=(G[0]+G[2]-cols*s)/2,gy=(G[1]+G[3]-rows*s)/2;
  for(let i=0;i<N;i++){const c=[gx+(i%cols+.5)*s,gy+(floor(i/cols)+.5)*s],on=i==to.i-1,q=s*.33;if(on)K.rect([c[0]-s*.47,c[1]-s*.47],[c[0]+s*.47,c[1]+s*.47],'soft');for(let j=0;j<n;j++)K.dot(at(c,q,j,n),min(1.7,s/k*.035),'line',{halo:null,a:.6});const Z=combAt(n,r,i),p=shape(c,q,Z,n,'aux',on?'hot':'line',on?'hot':'pale',on?.5:.25);if(r==1)K.dot(p[0],s/k*.08,on?'hot':'line',{halo:null})}
  K.tap([gx,gy],[gx+cols*s,gy+rows*s],(u,v)=>{const i=floor((v-gy)/s)*cols+floor((u-gx)/s);return i>=0&&i<N?{i:i+1}:null})
},({n,r})=>[`{}_{${n}}C_{${r}}=\\frac{{}_{${n}}P_{${r}}}{${r}!}=\\frac{${nPr(n,r)}}{${nPr(r,r)}}=${C(n,r)}`]);

const HN=({n,r})=>C(n+r-1,r),KC=['hot','pale','alt','#c79bf2'];
add('repetition','오른쪽은 고르기, 위쪽은 다음 종류로',[{k:'n',name:'종류 '+it('n'),min:2,max:4,v:3},{k:'r',name:'개수 '+it('r'),min:2,max:6,v:4},{...nth(HN),v:9}],function(K,x,to){
  const{k,W,H}=K,{n,r}=to,bars=combAt(n+r-1,n-1,to.i-1),bh=74*k,l=40*k,rr=44*k,ux=min((W-l-rr)/x.r,92*k),uy=min((H-bh-44*k)/max(1,x.n-1),110*k),x0=l+(W-l-rr-ux*x.r)/2,yb=22*k+(H-bh-44*k+uy*(x.n-1))/2,P=(i,j)=>[x0+i*ux,yb-j*uy];
  for(let i=0;i<=r;i++)K.line([P(i,0),P(i,n-1)],'hair','line',{a:.3});for(let j=0;j<n;j++)K.line([P(0,j),P(r,j)],'hair','line',{a:.3});
  // 가로 한 칸이 하나 고르기, 세로 한 칸이 칸막이
  let c=[0,0],cnt=Array(n).fill(0),seq=[];const path=[P(0,0)],balls=[];for(let s=0;s<n+r-1;s++){if(bars.includes(s)){c=[c[0],c[1]+1];seq.push(-1)}else{balls.push([[P(c[0]+.5,c[1])],c[1]]);cnt[c[1]]++;seq.push(c[1]);c=[c[0]+1,c[1]]}path.push(P(...c))}
  K.line(path,'hero','line');for(const[p,j]of balls)K.dot(p[0],min(11,ux/k*.27),KC[j]);for(let j=0;j<n;j++){const y=P(0,j)[1];K.dot([x0-21*k,y],7,KC[j],{halo:null});num(K,'× '+cnt[j],P(r,0)[0]+24*k,y,{size:18})}
  const m=min((W-30*k)/(n+r-1),34*k),y=H-30*k,xs=W/2-m*(n+r-2)/2;seq.forEach((q,i)=>{const X=xs+i*m;q<0?K.line([[X,y-14*k],[X,y+14*k]],'hero','line'):K.dot([X,y],m/k*.32,KC[q],{halo:null})});K.line([[14*k,H-58*k],[W-14*k,H-58*k]],'hair','line',{a:.4})
},({n,r})=>[`{}_{${n}}H_{${r}}={}_{${n}+${r}-1}C_{${r}}={}_{${n+r-1}}C_{${r}}=${HN({n,r})}`]);

const T=30,cn=p=>floor(T/p),lcm=(a,b)=>a*b/gcd(a,b);
add('probability','두 색이 겹친 칸은 몇 개일까요?',[{k:'a',name:it('A'),min:2,max:6,v:2,show:v=>v+'의 배수'},{k:'b',name:it('B'),min:2,max:7,v:3,show:v=>v+'의 배수'}],function(K,x,to){
  const{k,W,H}=K,cols=K.wide?10:6,rows=T/cols,u=min((W-28*k)/cols,(H-28*k)/rows),x0=W/2-cols*u/2,y0=H/2-rows*u/2,on=(v,i)=>{const a=floor(v),f=v-a;return lerp(+(i%a==0),+(i%(a+1)==0),f)};
  for(let i=1;i<=T;i++){const c=(i-1)%cols,r=floor((i-1)/cols),p=[x0+c*u+1.6*k,y0+r*u+1.6*k],q=[x0+(c+1)*u-1.6*k,y0+(r+1)*u-1.6*k],a=on(x.a,i),b=on(x.b,i),both=min(a,b);K.rect(p,q,'soft');
    // 둘 다에 들면 반씩 칠한다
    const TR=[q[0],p[1]],BL=[p[0],q[1]],half=both>.5;K.area(half?[p,TR,BL]:[p,TR,q,BL],'hot',a);K.area(half?[TR,q,BL]:[p,TR,q,BL],'alt',b);
    const l=max(a,b);num(K,i,(p[0]+q[0])/2,(p[1]+q[1])/2+k,{size:u/k*.36,c:l>.5?'deep':'line',a:l>.5?1:.6})}
},({a,b})=>{const m=lcm(a,b),x=cn(a),y=cn(b),z=floor(T/m);return[`P(A\\cup B)=\\frac{${x}}{30}+\\frac{${y}}{30}-\\frac{${z}}{30}=${frac(x+y-z,T)}`]});

const pct=v=>v+'%';
add('conditional','조건을 걸면 그 부분이 전체가 돼요',[{k:'p',name:it('P')+'('+it('A')+')',min:10,max:90,step:10,v:40,show:pct},{k:'u',name:it('A')+'일 때 '+it('B'),min:10,max:90,step:10,v:60,show:pct},{k:'v',name:it('A')+' 아닐 때 '+it('B'),min:10,max:90,step:10,v:20,show:pct},{k:'c',name:'조건',opts:[['n','없음'],['A','A'],['B','B']],v:'n'}],function(K,x,to){
  const{k,W,H}=K,p=x.p/100,u=x.u/100,v=x.v/100,a=x.cA,b=x.cB,B=p*u+(1-p)*v,w=p*x.cn+a+b*p*u/B+(1-a-b-x.cn)*p,h1=lerp(u,1,b),h2=lerp(v,1,b),X0=(K.wide?46:18)*k,X1=W-X0,Y0=36*k,Y1=H-18*k,X=lerp(X0,X1,clamp(w)),Y=q=>lerp(Y1,Y0,q),g=1.5*k;
  if(X-g>X0){K.rect([X0,Y0],[X-g,Y(h1)],'#7a4a5e');K.rect([X0,Y(h1)+(h1<1?g:0)],[X-g,Y1],'hot')}if(X1-X>g){K.rect([X+g,Y0],[X1,Y(h2)],'soft');K.rect([X+g,Y(h2)+(h2<1?g:0)],[X1,Y1],'alt')}K.box([X0-2*k,Y0-2*k],[X1+2*k,Y1+2*k],'main','line');
  const f=(s,x1,x2,y,c,al=1)=>{const z=clamp((x2-x1)/k/34-.6);K.sym(s,(x1+x2)/2,y,{c,a:z*al,size:22})};f('A',X0,X,20*k,'line');f('A가 아님',X,X1,20*k,'line',0);if(X1-X>70*k)lab(K,'A가 아님',(X+X1)/2,20*k,{size:15});f('B',X0,X,(Y(h1)+Y1)/2,'deep',clamp((Y1-Y(h1))/k/24-.3));f('B',X,X1,(Y(h2)+Y1)/2,'deep',clamp((Y1-Y(h2))/k/24-.3));
  if(to.c!='B'){if(X-X0>26*k){K.grab([(X0+X)/2,Y(h1)],(q,z)=>({u:(Y1-z)/(Y1-Y0)*100}));K.dot([(X0+X)/2,Y(h1)],'main','line')}if(X1-X>26*k){K.grab([(X+X1)/2,Y(h2)],(q,z)=>({v:(Y1-z)/(Y1-Y0)*100}));K.dot([(X+X1)/2,Y(h2)],'main','line')}}if(to.c=='n'){K.grab([X,Y0],q=>({p:(q-X0)/(X1-X0)*100}));K.dot([X,Y0],'main','line')}
},({p,u,v,c})=>{const d=z=>+(z).toFixed(4),i=d(p*u/1e4),j=d((100-p)*v/1e4),[e,r]=near(i/(i+j));return c=='n'?[`P(A\\cap B)=${p/100}\\times${u/100}=${i}`,`P(B)=${i}+${j}=${d(i+j)}`]:c=='A'?[`P(B\\mid A)=\\frac{P(A\\cap B)}{P(A)}=\\frac{${i}}{${p/100}}=${u/100}`]:[`P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}=\\frac{${i}}{${d(i+j)}}${e}${r}`]});

add('independence','뽑은 공을 다시 넣으면 무엇이 달라질까요?',[{k:'t',name:'전체 공',min:4,max:12,v:10},{k:'g',name:'주황 공',min:1,max:11,v:4,lim:({t})=>[1,t-1]},{k:'c',name:'',opts:[['y','다시 넣기'],['x','넣지 않기']],v:'x'}],function(K,x,to){
  const{k,W,H}=K,{t,g}=to,wide=K.wide,out=x.cx,bw=wide?W*.25:W*.40,bh=wide?H*.42:H*.27;
  const bag=(cx,cy,miss)=>{const p=[cx-bw/2,cy-bh/2],q=[cx+bw/2,cy+bh/2];K.rect(p,q,'soft');K.box(p,q,'main','line');let cols=1,s=0;for(let c=1;c<=t;c++){const z=min((bw-12*k)/c,(bh-12*k)/Math.ceil(t/c));if(z>s+.01){s=z;cols=c}}const rows=Math.ceil(t/cols),X=cx-cols*s/2,Y=cy-rows*s/2;for(let i=0;i<t;i++){const o=[X+(i%cols+.5)*s,Y+(floor(i/cols)+.5)*s],R=min(s*.37,15*k),m=i==miss?out:0;if(m>0)K.ring(o,R,'aux','line',.8*m);K.dot(o,R/k*(1-m),i<g?'hot':'pale',{halo:null})}};
  const A=wide?[W*.17,H*.5]:[W/2,H*.17],U=wide?[W*.60,H*.255]:[W*.255,H*.60],V=wide?[W*.60,H*.755]:[W*.745,H*.60],e=(s,q)=>wide?[[s[0]+bw/2,s[1]],[q[0]-bw/2-6*k,q[1]]]:[[s[0]+(q[0]<s[0]?-1:1)*bw*.2,s[1]+bh/2],[q[0],q[1]-bh/2-6*k]];
  for(const[q,c]of[[U,'hot'],[V,'pale']]){const[a,b]=e(A,q);K.arrow(a,b,'main','line');const m=[lerp(a[0],b[0],.45),lerp(a[1],b[1],.45)];K.dot(m,'hero',c)}bag(...A,-1);bag(...U,g-1);bag(...V,g);
  // 두 번째에 주황이 나올 확률을 막대로 견준다
  const pu=lerp(g/t,(g-1)/(t-1),out),pv=lerp(g/t,g/(t-1),out);if(wide){for(const[q,p]of[[U,pu],[V,pv]]){const a=q[0]+bw/2+26*k,b=W-24*k;K.line([[a,q[1]],[b,q[1]]],20,'soft',{butt:true});K.line([[a,q[1]],[lerp(a,b,p),q[1]]],20,'hot',{butt:true})}const X=lerp(U[0]+bw/2+26*k,W-24*k,pu);K.line([[X,U[1]-24*k],[X,V[1]+24*k]],'aux','line',{dash:[4,5]})}
  else{const y=H-28*k;for(const[q,p]of[[U,pu],[V,pv]]){const a=q[0]-bw/2,b=q[0]+bw/2;K.line([[a,y],[b,y]],18,'soft',{butt:true});K.line([[a,y],[lerp(a,b,p),y]],18,'hot',{butt:true})}}
},({t,g,c})=>c=='y'?[`\\text{A: 첫 번째가 주황 공, B: 두 번째가 주황 공}`,`P(B\\mid A)=\\frac{${g}}{${t}}\\qquad P(B\\mid A^C)=\\frac{${g}}{${t}}`,`\\text{첫 번째가 무엇이든 같으니 독립}`]:[`\\text{A: 첫 번째가 주황 공, B: 두 번째가 주황 공}`,`P(B\\mid A)=\\frac{${g-1}}{${t-1}}\\qquad P(B\\mid A^C)=\\frac{${g}}{${t-1}}`,`\\text{첫 번째에 따라 달라지니 종속}`]);

const pmf=(n,p,k)=>k<0||k>n?0:C(n,k)*p**k*(1-p)**(n-k),memo=new Map,once=(k,f)=>{if(!memo.has(k)){if(memo.size>40)memo.clear();memo.set(k,f())}return memo.get(k)},hist=(n,p,s)=>once(`b${n},${p},${s}`,()=>{const r=rng(77+n*31+Math.round(p*100)),h=Array(n+1).fill(0);for(let i=0;i<s*100;i++){let c=0;for(let j=0;j<n;j++)c+=r()<p;h[c]++}return h.map(v=>s?v/s/100:0)});
add('binomial','직접 해 본 결과가 막대를 닮아가요',[{k:'n',name:it('n'),min:4,max:30,v:10},{k:'p',name:it('p'),min:.1,max:.9,step:.1,v:.5},{k:'s',act:'100번 해 보기',sec:.7}],function(K,x,to){
  const{k,W,H}=K,n=x.n,p=x.p,a=floor(n),f=n-a,b=j=>lerp(pmf(a,p,j),pmf(a+1,p,j),f),top=max(...range(a+2,b)),M=K.fit(-.8,n+.8,-top*.16,top*1.16,{pads:[14,34,14,34]}),y0=M(0,0)[1],m=n*p,sd=sqrt(n*p*(1-p)),st=n>20?5:n>12?2:1;
  K.rect(M(m-sd,0),M(m+sd,top*1.1),'soft',.75);for(let j=0;j<=a+1;j++){const h=b(j);if(h>top*.002)K.rect(M(j-.4,0),M(j+.4,h),'pale',.92);if(j<=to.n&&j%st==0)num(K,j,M(j,0)[0],y0+14*k,{size:16,a:.9})}K.line([M(-.8,0),M(n+.8,0)],'aux','line');
  // 해 본 결과
  const s=x.s;if(s>0&&to.n==x.n&&to.p==x.p){const A=hist(to.n,to.p,floor(s)),B=hist(to.n,to.p,Math.ceil(s)),q=range(to.n+1,j=>M(j,lerp(A[j],B[j],s-floor(s))));q.forEach((z,j)=>{K.line([[M(j-.4,0)[0],z[1]],[M(j+.4,0)[0],z[1]]],'main','hot');K.dot(z,min(4.6,M.u/k*.3),'hot')})}
  const t=M(m,0),y=y0+30*k;K.line([M(m,0),M(m,top*1.12)],'main','alt');K.area([[t[0],y0+25*k],[t[0]-9*k,y+9*k],[t[0]+9*k,y+9*k]],'alt');const Y=M(0,top*1.12)[1];K.line([M(m-sd,top*1.12),M(m+sd,top*1.12)],'main','alt');for(const z of[-1,1])K.line([[M(m+z*sd,0)[0],Y-5*k],[M(m+z*sd,0)[0],Y+5*k]],'main','alt');K.sym('σ',M(m+sd/2,0)[0],Y-14*k,{c:'alt',size:19})
},({n,p,s})=>{const q=+(1-p).toFixed(1);return[`E(X)=${n}\\times${p}=${+(n*p).toFixed(2)}`,`V(X)=${n}\\times${p}\\times${q}=${+(n*p*q).toFixed(3)}${s?`\\quad\\text{(${s*100}번 해 봄)}`:''}`]},{fix(t,o){if('n'in o||'p'in o)t.s=0}});

export const Phi0=z=>{const n=400,h=z/n;let s=1+exp(-z*z/2);for(let i=1;i<n;i++)s+=(i%2?4:2)*exp(-((i*h)**2)/2);return s*h/3/sqrt(TAU)};
add('normal','어떤 정규분포든 같은 눈금 하나로',[{k:'m',name:'평균 '+it('μ'),min:40,max:80,step:5,v:60},{k:'d',name:it('σ'),min:5,max:15,v:8},{k:'x',name:it('x'),min:20,max:100,v:72}],function(K,{m,d,x}){
  const{k,W,H}=K,M=K.fit(12,108,0,.088,{pads:[6,20,6,74]}),f=t=>exp(-(((t-m)/d)**2)/2)/d/sqrt(TAU),y=M(0,0)[1],a=min(m,x),b=max(m,x);
  if(b-a>.05)K.area([M(a,0),...plot(f,a,b,80).map(p=>M(...p)),M(b,0)],'hot',.92);K.line([M(M.left,0),M(M.right,0)],'aux','line');K.line([M(m,0),M(m,f(m))],'main','alt');K.fn(M,f,M.left,M.right,'hero','line');for(let v=20;v<=100;v+=20){K.line([[M(v,0)[0],y],[M(v,0)[0],y+6*k]],'aux','line');num(K,v,M(v,0)[0],y+17*k,{size:16})}
  // 표준화한 눈금
  const Y=y+45*k;K.line([[M(max(M.left,m-4*d),0)[0],Y],[M(min(M.right,m+4*d),0)[0],Y]],'aux','alt');const gap=d*M.u/k;for(let z=-3;z<=3;z++){const X=M(m+z*d,0)[0];if(X<8*k||X>W-8*k)continue;K.line([[X,Y-6*k],[X,Y+6*k]],'main','alt');if(gap>19||z%2==0)num(K,minus(z),X,Y+19*k,{size:16,c:'alt'})}
  const X=M(x,0)[0];K.line([M(x,f(x)),[X,Y]],'aux','hot');K.dot([X,Y],'main','hot');K.grab(M(x,f(x)),u=>({x:(u-M(0,0)[0])/M.u}));K.dot(M(x,f(x)),'hero','hot');K.sym('z',W-14*k,Y,{c:'alt',size:19});K.sym('x',W-14*k,y+15*k,{size:19})
},({m,d,x})=>{const[e,z]=near((x-m)/d),q=Phi0(abs(z)).toFixed(4);return[`Z=\\frac{${x}-${m}}{${d}}${e}${z}`,x==m?`P(X\\le${m})=0.5`:x>m?`P(${m}\\le X\\le${x})=P(0\\le Z\\le${z})\\approx${q}`:`P(${x}\\le X\\le${m})=P(${z}\\le Z\\le0)\\approx${q}`]});

const SQ=[1,4,9,16,25,36],draws=(n,s)=>once(`m${n},${s}`,()=>{const r=rng(5+n*97);return range(s*30,()=>{let t=0;for(let i=0;i<n;i++)t+=gauss(r);return 50+10*t/n})});
add('sample_mean','여럿의 평균은 덜 흔들려요',[{k:'n',name:'표본 '+it('n'),list:SQ,v:4},{k:'s',act:'표본 30개 뽑기',sec:1.1}],function(K,x,to){
  const{k,W,H}=K,sd=10/sqrt(x.n),top=1/sd/sqrt(TAU),box=[0,0,W,H*.62],M=K.fit(18,82,0,top*1.15,{box,pads:[8,14,8,0]}),f=s=>t=>exp(-(((t-50)/s)**2)/2)/s/sqrt(TAU),y=M(0,0)[1];
  K.area([M(18,0),...plot(f(sd),18,82,200).map(p=>M(...p)),M(82,0)],'soft');if(x.n>1.05)K.fn(M,f(10),M.left,M.right,'main','line',{a:.6,dash:[6,6]});K.line([M(50,0),M(50,top*1.08)],'main','alt');K.fn(M,f(sd),M.left,M.right,'hero','hot',{n:260});K.line([M(M.left,0),M(M.right,0)],'aux','line');
  const w=M(0,exp(-.5)*top)[1];K.line([[M(50,0)[0],w],[M(50+sd,0)[0],w]],'main','line');K.dot([M(50+sd,0)[0],w],'aux','line');for(const v of[20,30,40,50,60,70,80])num(K,v,M(v,0)[0],y+15*k,{size:16});
  // 뽑은 표본평균이 아래로 쌓인다
  const Y=y+30*k,all=x.n==to.n?draws(to.n,Math.ceil(x.s)):[],q=all.length,bw=max(.8,sd/2.2),stack={},rowsOf={};for(const v of draws(to.n,to.s)){const b=Math.round((v-50)/bw);rowsOf[b]=(rowsOf[b]??0)+1}const deep=max(1,...Object.values(rowsOf)),R=min(4.6*k,bw*M.u*.44,(H-Y-8*k)/deep/2.1);
  const seen=(x.s-floor(x.s)||(x.s?1:0));for(let i=0;i<q;i++){const v=all[i],b=Math.round((v-50)/bw),h=stack[b]=(stack[b]??0)+1,fresh=i>=q-30,t=fresh?clamp((seen*1.25-(i-q+30)/30)*4):1;if(t<=0)continue;K.dot([M(50+b*bw,0)[0],lerp(Y-60*k,Y+(h-.5)*2.1*R,t*t)],R/k,fresh&&seen<1?'line':'hot',{halo:null,a:t})}
  if(!to.s)lab(K,'뽑은 표본평균이 여기에 쌓여요',W/2,(Y+H)/2,{a:.8})
},({n,s})=>[`E(\\overline X)=50\\qquad\\sigma(\\overline X)=\\frac{10}{\\sqrt{${n}}}${near(10/sqrt(n))[0]}${near(10/sqrt(n))[1]}`,...(s?[`\\text{표본평균 ${s*30}개}`]:[])],{fix(t,o){if('n'in o)t.s=0}});

const ZV={90:1.64,95:1.96,99:2.58},Zs=s=>once('z'+s,()=>{const r=rng(313+s*7919);return range(20,()=>gauss(r))});
add('confidence','구간 20개 가운데 몇 개가 맞을까요?',[{k:'n',name:'표본 '+it('n'),list:[4,9,16,25,36,64,100],v:16},{k:'l',name:'신뢰도',opts:[[90,'90%'],[95,'95%'],[99,'99%']],v:95},{k:'s',act:'표본 새로 뽑기',sec:.7}],function(K,x,to){
  const{k,W,H}=K,se=10/sqrt(x.n),z=ZV[90]*x.l90+ZV[95]*x.l95+ZV[99]*x.l99,tot=x.l90+x.l95+x.l99,E=z/tot*se,M=K.fit(24,76,0,20,{pads:[8,34,8,10]}),A=Zs(floor(x.s)),B=Zs(Math.ceil(x.s)),f=x.s-floor(x.s),o=M(50,20);
  K.line([M(50,0),[o[0],o[1]-6*k]],'main','alt');K.sym('μ',o[0],o[1]-19*k,{c:'alt',size:23});for(let i=0;i<20;i++){const m=50+lerp(A[i],B[i],f*f*(3-2*f))*se,hit=abs(m-50)<=E,y=M(0,19.5-i)[1],a=M(m-E,0)[0],b=M(m+E,0)[0],c=hit?'line':'hot';K.line([[a,y],[b,y]],hit?'aux':'main',c,{butt:true});for(const q of[a,b])K.line([[q,y-3.4*k],[q,y+3.4*k]],hit?'aux':'main',c,{butt:true});K.dot([M(m,0)[0],y],hit?3:4.4,c,{halo:null})}
},({n,l,s})=>{const E=ZV[l]*10/sqrt(n),h=Zs(s).filter(v=>abs(v)<=ZV[l]).length,[e,r]=near(2*E);return[`\\bar x\\pm${ZV[l]}\\times\\frac{10}{\\sqrt{${n}}}\\qquad\\text{길이 }${e=='='?'':'\\approx'}${r}`,`\\text{20개 중 ${h}개가 }\\mu\\text{를 담았어요}`]});
export default L;
