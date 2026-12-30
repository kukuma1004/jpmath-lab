// 모든 액자가 함께 쓰는 굵기·크기·색의 기준. 여기 숫자를 바꾸면 50편이 함께 바뀐다.
// 단위: 폰 세로 화면의 액자(약 352×570)에서의 px. 큰 화면에서는 액자 크기에 맞춰 같은 비율로 커진다.
export const LINE={hero:4.6,main:2.8,aux:1.7,hair:1};     // 주인공 곡선 · 움직이는 선 · 축과 윤곽 · 보조선
export const DOT={hero:8.2,main:5.6,aux:3.6};               // 움직이는 점 · 만나는 점 · 작은 점
export const HALO=2.4,WORD=34;                               // 점 둘레의 바탕색 띠 · 액자 속 낱말
export const PAL={
  bone:{bg:'#efe8dc',line:'#26181c',hot:'#d93a24',alt:'#2850bd',soft:'#dccdb0',pale:'#fffaf0',deep:'#c9b796',room:'#cfc4b2',lift:.25},
  night:{bg:'#13204a',line:'#f6ecd9',hot:'#ffd062',alt:'#ff8f70',soft:'#26356c',pale:'#fff6dd',deep:'#0b1433',room:'#3b4a86',lift:.07},
  brick:{bg:'#c4553a',line:'#3c1320',hot:'#ffbe4a',alt:'#f4e6d0',soft:'#ab452d',pale:'#f4e6d0',deep:'#3c1320',room:'#c4553a',lift:.12},
  haze:{bg:'#8fadb8',line:'#16357f',hot:'#2a5be0',alt:'#c8402b',soft:'#7698a6',pale:'#fffdf6',deep:'#142f80',room:'#8fadb8',lift:.16},
  ochre:{bg:'#dca63d',line:'#2b1a12',hot:'#b8261b',alt:'#24488f',soft:'#c6912f',pale:'#fff6e4',deep:'#8a4a1c',room:'#dca63d',lift:.16},
  pine:{bg:'#0f4b4c',line:'#f3ead8',hot:'#ffc43d',alt:'#ff7a59',soft:'#1b6263',pale:'#f3ead8',deep:'#0a3738',room:'#2c7b7a',lift:.08},
  plum:{bg:'#4b2444',line:'#f8eadb',hot:'#ffa45c',alt:'#8fd3e0',soft:'#64365b',pale:'#fff1e2',deep:'#331630',room:'#7d4672',lift:.08},
  rose:{bg:'#e6b3a6',line:'#3a1626',hot:'#b81f3c',alt:'#28479c',soft:'#d59a8d',pale:'#fff3ea',deep:'#8f3a4c',room:'#d69a8e',lift:.22}};
export const TAU=Math.PI*2,{sin,cos,abs,min,max,sqrt,PI,floor,exp,log,hypot,atan2}=Math;
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2},out=x=>1-(1-clamp(x))**4,lerp=(a,b,t)=>a+(b-a)*t;
export const key=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k.at(-1)[1]}; // [[시각,값],...]
export const swing=(t,a,b)=>{t%=2*(b-a);return a+(t>b-a?2*(b-a)-t:t)}; // a에서 b까지 갔다가 되돌아온다
export const range=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i)),plot=(f,a,b,n=120)=>range(n+1,i=>{const x=a+(b-a)*i/n;return[x,f(x)]});
export const rgba=(h,a)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join()},${a})`,mix=(a,b,t)=>'#'+[1,3,5].map(i=>{const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);return Math.round(x+(y-x)*clamp(t)).toString(16).padStart(2,'0')}).join('');
export const bisect=(f,a,b)=>{let s=f(a);for(let i=0;i<50;i++){const m=(a+b)/2;(f(m)>0)===(s>0)?a=m:b=m}return(a+b)/2};
export const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),mul=(a,s)=>a.map(v=>v*s),norm=a=>{const l=hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// 그리기 도구. c에는 색 이름(line, hot, ...)이나 색 값을 준다
export function kit(g,W,H,pal){const k=clamp(sqrt(W*H)/448,.28,2.6),P=PAL[pal],col=c=>P[c]??c,lw=w=>(LINE[w]??w)*k,K={g,W,H,k,P,wide:W>H*1.12};
  K.bg=()=>{g.globalAlpha=1;g.fillStyle=P.bg;g.fillRect(0,0,W,H);const r=g.createRadialGradient(W/2,H*.32,0,W/2,H*.32,max(W,H)*.8);r.addColorStop(0,`rgba(255,250,235,${P.lift})`);r.addColorStop(1,'rgba(20,10,20,.05)');g.fillStyle=r;g.fillRect(0,0,W,H)};
  const path=(p,close)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath()};
  K.line=(p,w='main',c='line',{a=1,close,dash,butt}={})=>{if(p.length<2||a<=0)return;g.globalAlpha=a;path(p,close);g.strokeStyle=col(c);g.lineWidth=lw(w);g.lineJoin='round';g.lineCap=butt?'butt':'round';g.setLineDash(dash?dash.map(d=>d*k):[]);g.stroke();g.setLineDash([]);g.globalAlpha=1};
  K.area=(p,c='soft',a=1)=>{if(p.length<3||a<=0)return;g.globalAlpha=a;path(p,true);g.fillStyle=col(c);g.fill();g.globalAlpha=1};
  // 점은 언제나 바탕색 띠를 둘러 선 위에서도 또렷하게 떨어져 보인다
  K.dot=(p,s='main',c='hot',{a=1,halo='bg',scale=1}={})=>{const r=(DOT[s]??s)*k*scale;if(r<=0||a<=0)return;g.globalAlpha=a;g.beginPath();if(halo){g.fillStyle=col(halo);g.arc(p[0],p[1],r+HALO*k*min(1,scale),0,TAU);g.fill();g.beginPath()}g.fillStyle=col(c);g.arc(p[0],p[1],r,0,TAU);g.fill();g.globalAlpha=1};
  K.hole=(p,s='main',c='line',w='main')=>{const r=(DOT[s]??s)*k;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fillStyle=P.bg;g.fill();g.strokeStyle=col(c);g.lineWidth=lw(w);g.stroke()};
  K.ring=(p,r,w='aux',c='hot',a=1)=>{if(r<=0||a<=0)return;g.globalAlpha=a;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.strokeStyle=col(c);g.lineWidth=lw(w);g.stroke();g.globalAlpha=1};
  K.pulse=(p,t,c='hot')=>{if(t>0&&t<1)K.ring(p,(8+34*out(t))*k,'aux',c,(1-t)*.9)}; // 만나는 순간의 물결
  K.glow=(p,r,c='hot',a=.6)=>{if(a<=0)return;const q=g.createRadialGradient(p[0],p[1],0,p[0],p[1],r);q.addColorStop(0,rgba(col(c),a));q.addColorStop(1,rgba(col(c),0));g.fillStyle=q;g.fillRect(p[0]-r,p[1]-r,2*r,2*r)};
  K.word=(s,x,y,{size=WORD,c='line',a=1,al='center'}={})=>{if(a<=0)return;g.globalAlpha=a;g.fillStyle=col(c);g.textAlign=al;g.textBaseline='alphabetic';g.font=`800 ${size*k}px Hahmlet, serif`;g.fillText(s,x,y);g.globalAlpha=1};
  K.arrow=(p,q,w='main',c='line',{a=1}={})=>{const L=hypot(q[0]-p[0],q[1]-p[1]);if(L<1||a<=0)return;const h=min(L*.6,(6+lw(w)/k*2.3)*k),t=atan2(q[1]-p[1],q[0]-p[0]),b=[q[0]-h*.8*cos(t),q[1]-h*.8*sin(t)];K.line([p,b],w,c,{a,butt:true});K.area([q,[q[0]-h*cos(t-.4),q[1]-h*sin(t-.4)],[q[0]-h*cos(t+.4),q[1]-h*sin(t+.4)]],c,a)};
  K.clip=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore()};
  // 좌표계: 상자 box 안에 x0..x1, y0..y1이 들어간다. 배율은 같게(eq) 또는 따로
  K.fit=(x0,x1,y0,y1,{eq=false,box=[0,0,W,H],pad=26,pads}={})=>{const[l,t,r,b]=(pads??[pad,pad,pad,pad]).map(v=>v*k),w=box[2]-box[0]-l-r,h=box[3]-box[1]-t-b;let u=w/(x1-x0),v=h/(y1-y0);if(eq)u=v=min(u,v);const cx=box[0]+l+w/2,cy=box[1]+t+h/2,mx=(x0+x1)/2,my=(y0+y1)/2;
    const M=(x,y)=>[cx+(x-mx)*u,cy-(y-my)*v];return Object.assign(M,{u,v,box,left:mx-(cx-box[0])/u,right:mx+(box[2]-cx)/u,bottom:my-(box[3]-cy)/v,top:my+(cy-box[1])/v})};
  K.fn=(M,f,a=M.left,b=M.right,w='hero',c='line',o={})=>K.line(plot(f,a,b,o.n??140).map(p=>M(...p)),w,c,o);
  K.axis=(M,y=0,a=.6)=>K.line([M(M.left,y),M(M.right,y)],'aux','line',{a});K.axisY=(M,x=0,a=.6)=>K.line([M(x,M.bottom),M(x,M.top)],'aux','line',{a});
  // 평행투영. z가 위, dir는 보는 사람 쪽 방향
  K.cam=(yaw,pitch,u,cx=W/2,cy=H/2)=>{const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),V=q=>{const a=q[0]*c-q[1]*s,b=q[0]*s+q[1]*c;return[cx+a*u,cy-(q[2]*cp+b*sp)*u]};return Object.assign(V,{u,dir:[-s*cp,-c*cp,sp],depth:q=>dot3(q,[-s*cp,-c*cp,sp])})};
  return K}
