// learn-motion/kit.js를 2026-12-31에 옮겨 온 것. 이 책은 진한 면과 흰 글자를 그대로 쓰므로 그림 도구를 따로 둔다. 첫 화면의 작은 그림만 learn-motion을 쓴다
// 배우기 모션그래픽의 공통 기준. 여기 숫자를 바꾸면 모든 과목이 함께 바뀐다.
// 단위: 폭 약 350px 액자에서의 px. 큰 화면에서는 액자 크기에 맞춰 같은 비율로 커진다.
// 선 네 단계: 주인공 곡선 · 움직이는 선 · 축과 윤곽 · 보조선
export const LINE={hero:4.6,main:2.8,aux:1.7,hair:1};
// 점 세 단계: 움직이는 점 · 만나는 점 · 작은 점
export const DOT={hero:8.2,main:5.6,aux:3.6};
// 점 둘레 바탕색 띠 · 기호 크기 · 값 크기
export const HALO=2.4,SYM=21,NUM=17;
// 시간: 결론 장면은 REST초 이상 멈춘다. 다시 시작할 때 BACK초 동안 거둔다.
export const REST=2.4,BACK=.7;
// 과목 하나에 바탕 하나. line 기본 선, hot 주인공, alt 짝이 되는 대상, soft·pale 면
export const PAL={
  calculus:{bg:'#c4553a',line:'#fdf1e2',hot:'#ffd062',alt:'#3f1220',soft:'#ab452d',pale:'#fdf1e2',deep:'#3c1320',lift:.10},
  geometry:{bg:'#13204a',line:'#f6ecd9',hot:'#ffd062',alt:'#ff8f70',soft:'#26356c',pale:'#c9d4ff',deep:'#0b1433',lift:.07},
  economy:{bg:'#0f4b4c',line:'#f3ead8',hot:'#ffc43d',alt:'#ff7a59',soft:'#2b7071',pale:'#e6ddc6',deep:'#0a3738',lift:.08},
  algebra:{bg:'#dca63d',line:'#2b1a12',hot:'#b8261b',alt:'#24488f',soft:'#c6912f',pale:'#fff6e4',deep:'#8a4a1c',lift:.16},
  statistics:{bg:'#4b2444',line:'#f8eadb',hot:'#ffa45c',alt:'#8fd3e0',soft:'#64365b',pale:'#fff1e2',deep:'#331630',lift:.08}};
export const TAU=Math.PI*2,{sin,cos,abs,min,max,sqrt,PI,floor,exp,log,hypot,atan2}=Math;
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2},out=x=>1-(1-clamp(x))**4,lerp=(a,b,t)=>a+(b-a)*t;
export const key=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k.at(-1)[1]}; // [[시각,값],...]
export const swing=(t,a,b)=>{t%=2*(b-a);return a+(t>b-a?2*(b-a)-t:t)}; // a에서 b까지 갔다가 되돌아온다
export const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i)),plot=(f,a,b,n=120)=>range(n+1,i=>{const x=a+(b-a)*i/n;return[x,f(x)]});
export const rgba=(h,a)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join()},${a})`,mix=(a,b,t)=>'#'+[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return Math.round(x+(y-x)*clamp(t)).toString(16).padStart(2,'0')}).join('');
export const bisect=(f,a,b)=>{let s=f(a);for(let i=0;i<50;i++){const m=(a+b)/2;(f(m)>0)===(s>0)?a=m:b=m}return(a+b)/2};
export const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),mul=(a,s)=>a.map(v=>v*s),norm=a=>{const l=hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// 그리기 도구. c에는 색 이름(line, hot, ...)이나 색 값을 준다
export const seg=(t,a,b)=>ease((t-a)/(b-a)),fade=(t,dur)=>1-seg(t,dur-BACK,dur); // a초에서 b초 사이를 0에서 1로 · 끝에서 거두기
// 시각표. 끝까지 가면 BACK초 동안 처음 값으로 되돌린다
export const go=(t,D,k)=>t>D-BACK?lerp(k.at(-1)[1],k[0][1],seg(t,D-BACK,D)):key(k,t);
export const mid=(p,q,n)=>p.map((v,i)=>lerp(v,q[i],n)); // 두 점 사이
export const root=(f,a,b,n=240)=>{const r=[];let x0=a,y0=f(a);for(let i=1;i<=n;i++){const x=a+(b-a)*i/n,y=f(x);if(y0===0)r.push(x0);else if(y0*y<0)r.push(bisect(f,x0,x));x0=x;y0=y}if(y0===0)r.push(x0);return r};
export function kit(g,W,H,pal){const k=clamp(sqrt(W*H)/448,.28,2.6),P=PAL[pal],col=c=>P[c]??c,lw=w=>(LINE[w]??w)*k,K={g,W,H,k,P,wide:W>H*1.12,small:min(W,H)<200,still:false};
  K.bg=()=>{g.globalAlpha=1;g.fillStyle=P.bg;g.fillRect(0,0,W,H);const r=g.createRadialGradient(W/2,H*.32,0,W/2,H*.32,max(W,H)*.8);r.addColorStop(0,`rgba(255,250,235,${P.lift})`);r.addColorStop(1,'rgba(20,10,20,.05)');g.fillStyle=r;g.fillRect(0,0,W,H)};
  const path=(p,close)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath()};
  K.line=(p,w='main',c='line',{a=1,close,dash,butt,halo}={})=>{if(p.length<2||a<=0)return;if(halo)K.line(p,(LINE[w]??w)+HALO*2,'bg',{a,close,butt});g.globalAlpha=a;path(p,close);g.strokeStyle=col(c);g.lineWidth=lw(w);g.lineJoin='round';g.lineCap=butt?'butt':'round';g.setLineDash(dash?dash.map(d=>d*k):[]);g.stroke();g.setLineDash([]);g.globalAlpha=1};
  K.area=(p,c='soft',a=1)=>{if(p.length<3||a<=0)return;g.globalAlpha=a;path(p,true);g.fillStyle=col(c);g.fill();g.globalAlpha=1};
  // 점은 언제나 바탕색 띠를 둘러 선 위에서도 또렷하게 떨어져 보인다
  K.dot=(p,s='main',c='hot',{a=1,halo='bg',scale=1}={})=>{const r=(DOT[s]??s)*k*scale;if(r<=0||a<=0)return;g.globalAlpha=a;g.beginPath();if(halo){g.fillStyle=col(halo);g.arc(p[0],p[1],r+HALO*k*min(1,scale),0,TAU);g.fill();g.beginPath()}g.fillStyle=col(c);g.arc(p[0],p[1],r,0,TAU);g.fill();g.globalAlpha=1};
  K.hole=(p,s='main',c='line',w='main')=>{const r=(DOT[s]??s)*k;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fillStyle=P.bg;g.fill();g.strokeStyle=col(c);g.lineWidth=lw(w);g.stroke()};
  K.ring=(p,r,w='aux',c='hot',a=1)=>{if(r<=0||a<=0)return;g.globalAlpha=a;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.strokeStyle=col(c);g.lineWidth=lw(w);g.stroke();g.globalAlpha=1};
  K.pulse=(p,t,c='hot')=>{if(t>0&&t<1)K.ring(p,(8+34*out(t))*k,'aux',c,(1-t)*.9)}; // 만나는 순간의 물결
  K.glow=(p,r,c='hot',a=.6)=>{if(a<=0)return;const q=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r);q.addColorStop(0,rgba(col(c),a));q.addColorStop(1,rgba(col(c),0));g.fillStyle=q;g.fillRect(p[0]-r,p[1]-r,2*r,2*r)};
  K.word=(s,x,y,{size=WORD,c='line',a=1,al='center'}={})=>{if(a<=0)return;g.globalAlpha=a;g.fillStyle=col(c);g.textAlign=al;g.textBaseline='alphabetic';g.font=`800 ${size*k}px Hahmlet, serif`;g.fillText(s,x,y);g.globalAlpha=1};
  // 글자. 수학 기호는 KaTeX 글꼴의 기울임, 숫자는 곧은 글자, 낱말은 고딕. 작은 그림에서는 쓰지 않는다
  K.sym=(s,x,y,{size=SYM,c='line',a=1,al='center',up=false,word=false,keep=false}={})=>{if(a<=0||K.small&&!keep)return;g.globalAlpha=a;g.fillStyle=col(c);g.textAlign=al;g.textBaseline='middle';g.font=word?`600 ${size*k}px "IBM Plex Sans KR", sans-serif`:up?`${size*k}px KaTeX_Main, serif`:`italic ${size*k}px KaTeX_Math, KaTeX_Main, serif`;g.fillText(s,x,y);g.globalAlpha=1};
  K.arrow=(p,q,w='main',c='line',{a=1}={})=>{const L=hypot(q[0]-p[0],q[1]-p[1]);if(L<1||a<=0)return;const h=min(L*.6,(6+lw(w)/k*2.3)*k),t=atan2(q[1]-p[1],q[0]-p[0]),b=[q[0]-h*.8*cos(t),q[1]-h*.8*sin(t)];K.line([p,b],w,c,{a,butt:true});K.area([q,[q[0]-h*cos(t-.4),q[1]-h*sin(t-.4)],[q[0]-h*cos(t+.4),q[1]-h*sin(t+.4)]],c,a)};
  K.clip=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore()};
  // 좌표계: 상자 box 안에 x0..x1, y0..y1이 들어간다. 배율은 같게(eq) 또는 따로
  K.fit=(x0,x1,y0,y1,{eq=false,box=[0,0,W,H],pad=26,pads}={})=>{const[l,t,r,b]=(pads??[pad,pad,pad,pad]).map(v=>v*k),w=box[2]-box[0]-l-r,h=box[3]-box[1]-t-b;let u=w/(x1-x0),v=h/(y1-y0);if(eq)u=v=min(u,v);const cx=box[0]+l+w/2,cy=box[1]+t+h/2,mx=(x0+x1)/2,my=(y0+y1)/2;
    const M=(x,y)=>[cx+(x-mx)*u,cy-(y-my)*v];return Object.assign(M,{u,v,box,left:mx-(cx-box[0])/u,right:mx+(box[2]-cx)/u,bottom:my-(box[3]-cy)/v,top:my+(cy-box[1])/v})};
  K.fn=(M,f,a=M.left,b=M.right,w='hero',c='line',o={})=>K.line(plot(f,a,b,o.n??140).map(p=>M(...p)),w,c,o);
  // 상자 안에 드는 부분만 그린다. 잘린 끝이 둥글게 남는다
  K.fnIn=(M,f,a,b,y0,y1,w='hero',c='line',o={})=>{let p=[];const end=()=>{K.line(p,w,c,o);p=[]};for(let i=0;i<=400;i++){const x=a+(b-a)*i/400,y=f(x);y>=y0&&y<=y1?p.push(M(x,y)):end()}end()};
  K.axis=(M,y=0,a=.6)=>K.line([M(M.left,y),M(M.right,y)],'aux','line',{a});K.axisY=(M,x=0,a=.6)=>K.line([M(x,M.bottom),M(x,M.top)],'aux','line',{a});
  // 좌표계 위의 자주 쓰는 것: 세로로 내린 줄, 가로줄, 막대, 직각 표시
  K.drop=(M,x,y,to=0,c='line',a=.75)=>K.line([M(x,y),M(x,to)],'hair',c,{dash:[4,5],a});K.level=(M,y,x0,x1,c='line',a=.75)=>K.line([M(x0,y),M(x1,y)],'hair',c,{dash:[4,5],a});
  K.rect=(p,q,c,a=1)=>{if(a<=0)return;g.globalAlpha=a;g.fillStyle=col(c);g.fillRect(min(p[0],q[0]),min(p[1],q[1]),abs(q[0]-p[0]),abs(q[1]-p[1]));g.globalAlpha=1};
  K.box=(p,q,w='aux',c='line',o={})=>K.line([p,[q[0],p[1]],q,[p[0],q[1]]],w,c,{...o,close:true});
  K.bar=(p,q,c,a=1)=>{if(hypot(q[0]-p[0],q[1]-p[1])>.3)K.line([p,q],'hero',c,{a,butt:true})};
  K.right=(p,u,v,s=9,c='line',a=1)=>{const n=w=>{const l=hypot(...w)||1;return[w[0]/l*s*k,w[1]/l*s*k]},U=n(u),V=n(v);K.line([[p[0]+U[0],p[1]+U[1]],[p[0]+U[0]+V[0],p[1]+U[1]+V[1]],[p[0]+V[0],p[1]+V[1]]],'aux',c,{a})};
  // 평행투영. z가 위, dir는 보는 사람 쪽 방향
  K.cam=(yaw,pitch,u,cx=W/2,cy=H/2)=>{const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),V=q=>{const a=q[0]*c-q[1]*s,b=q[0]*s+q[1]*c;return[cx+a*u,cy-(q[2]*cp+b*sp)*u]};return Object.assign(V,{u,dir:[-s*cp,-c*cp,sp],depth:q=>dot3(q,[-s*cp,-c*cp,sp])})};
  return K}
