// 4전시실 정적분과 원함수 · 9전시실 모델과 근사
import {clamp,ease,out,lerp,key,swing,range,plot,mix,sin,cos,abs,min,max,sqrt,PI,TAU,floor,exp,log,hypot} from './kit.js';
const A={};
// 넓이가 있는데, 왜 적분은 0일까? : y=x를 −2에서 2까지. 아래 넓이가 돌아와 위 넓이를 지운다
A['e-02-c']={pal:'bone',T:10.6,at:3.2,draw(K,t){const M=K.fit(-2.5,2.5,-3,3,{pad:16}),b=key([[.7,-2],[4.4,2]],t),turn=PI*ease((t-5.2)/2),gone=clamp((t-7.2)/.5),back=ease((t-9)/1),a=1-gone,{W,H,k}=K;K.bg();
  const fade=t>9?0:a,lo=min(b,0),c=M(0,0),tri=(p,r)=>p.map(q=>{const v=M(...q),x=v[0]-c[0],y=v[1]-c[1];return[c[0]+x*cos(r)-y*sin(r),c[1]+x*sin(r)+y*cos(r)]});
  if(b>0)K.area([[0,0],[b,0],[b,b]].map(q=>M(...q)),'hot',.9*fade);K.area(tri(b<0?[[-2,-2],[-2,0],[lo,0],[lo,lo]]:[[-2,-2],[-2,0],[0,0]],turn),'alt',.9*fade);
  K.axis(M);K.fn(M,x=>x);
  // 지금까지 쌓인 값: 왼쪽으로 가면 음수, 가운데가 0
  const y=H-30*k,net=t<4.4?(b*b-4)/2:0,s=W*.2;K.line([[W/2-s*2,y],[W/2+s*2,y]],'hair','line',{a:.4});K.line([[W/2,y],[W/2+net*s,y]],7,'alt',{butt:true});K.line([[W/2,y-10*k],[W/2,y+10*k]],'main','line');
  if(t<5)K.dot(M(b,b),'hero','line');if(t>9)K.dot(M(-2,-2),'hero','line',{scale:back});if(gone>0&&t<8.6)K.pulse(c,(t-7.2)/1.1,'line')}};

// 모양은 달라져도, 넓이비는 남을까? : y=ax(x−n)(x+n)의 일곱 조각. 넓이는 변해도 4:4:5:3:8:7:1은 그대로
const R7=(()=>{const u=1/sqrt(3),F=x=>x**3-x,mx=2/(3*sqrt(3)),z=()=>0,m=()=>mx,p=x=>max(F(x),0);return[[-2*u,-u,p,m,4],[-1,-u,z,F,4],[-u,0,z,F,5],[-u,0,F,m,3],[0,u,z,m,8],[u,2*u,p,m,7],[1,2*u,z,F,1]]})();export const seven=R7;
A['a-05-c']={pal:'night',T:13,at:.4,draw(K,t){const{W,H,k}=K,n=key([[1,1],[3.2,.72],[4.4,.72],[6.8,1],[8,1],[10.2,.86],[11,.86],[12.6,1]],t),a=key([[1,1],[3.2,1.9],[4.4,1.9],[6.8,.45],[8,.45],[10.2,1.5],[11,1.5],[12.6,1]],t),u=W/2.62*n,v=min(H*.62,W*1.05)*a*n**3,cy=H*.56,M=(x,y)=>[W/2+x*u,cy-y*v],cs=['#ff8f70','#ffd062','#f3b9a0','#8fc9c4','#5f86d8','#c58fc0','#f6ecd9'],F=x=>x**3-x;K.bg();
  const y=H-52*k;K.clip(0,0,W,y-14*k,()=>{R7.forEach(([l,r,f,g],i)=>{const p=[...plot(g,l,r,36),...plot(f,l,r,36).reverse()].map(q=>M(...q));K.area(p,cs[i]);K.line(p,'aux','bg',{close:true})});K.line([[0,cy],[W,cy]],'aux','line',{a:.6});K.line(plot(F,-1.75/n,1.75/n,200).map(p=>M(...p)),'hero')});
  // 넓이의 합은 길이로, 비율은 나눈 자리로
  const L=26*k,w=(W-2*L)*clamp(a*n**4/1.0,.05,1);let x=L;R7.forEach((r,i)=>{const d=w*r[4]/32;K.area([[x,y],[x+d-1.5*k,y],[x+d-1.5*k,y+26*k],[x,y+26*k]],cs[i]);x+=d})}};

// 외운 공식 안에는, 어떤 합이 숨어 있을까? : 구를 원판으로 나누고 잘게 쪼갠다
export const discs=q=>{const l=min(4,floor(q+1e-9)),s=ease(q-l),n=3*2**l,h=2/n,r=z=>sqrt(max(0,1-z*z)),D=[];for(let i=0;i<n;i++){const z=-1+h*i,m=z+h/2;for(const j of[0,1])D.push([z+j*h/2,h/2,lerp(r(m),r(z+h/4+j*h/2),s)])}return D};
A['a-06-c']={pal:'rose',T:14,at:0,draw(K,time){const t=swing(time,.4,7.4),q=key([[1,0],[1.9,1],[2.5,1],[3.4,2],[3.9,2],[4.8,3],[5.2,3],[6.1,4]],t),{W,H,g,k}=K,R=min(W*.4,H*.36),cx=W/2,cy=H*.52,ti=.34,fl=sqrt(1-ti*ti);K.bg();const D=discs(q),N=3*2**q;
  K.area(range(80,i=>[cx+R*1.04*cos(i/80*TAU),cy+R*1.18+R*.2*sin(i/80*TAU)]),'soft',.8);
  D.forEach(([z,h,r],i)=>{const y0=cy-z*R*fl,y1=cy-(z+h)*R*fl,rr=r*R,hue=(z+h/2+1)/2,side=mix('#8a1631','#d8485a',hue),top=mix('#d8485a','#fff3ea',.25+.55*hue),nx=D[i+1],split=i%2===0;g.beginPath();g.ellipse(cx,y0,rr,rr*ti,0,0,PI);g.lineTo(cx-rr,y1);g.ellipse(cx,y1,rr,rr*ti,0,PI,0,true);g.closePath();const gr=g.createLinearGradient(cx-rr,0,cx+rr,0);gr.addColorStop(0,side);gr.addColorStop(.35,mix(side,'#fff3ea',.22));gr.addColorStop(1,mix(side,'#3a1626',.35));g.fillStyle=gr;g.fill();
    if(!nx||nx[2]<r-1e-6||!split){g.beginPath();g.ellipse(cx,y1,rr,rr*ti,0,0,TAU);g.fillStyle=top;g.fill();g.strokeStyle=K.P.line;g.globalAlpha=clamp(1.25-N/60,.18,1);g.lineWidth=(N>20?.7:1.2)*k;g.stroke();g.globalAlpha=1}});
  K.ring([cx,cy],R,'aux','line',.55)}};

// 변화율만으로, 원래 곡선을 찾을까? : f′(x)=x²−1의 부호가 오르내림을, f가 그 길을 그린다
A['e-04-c']={pal:'plum',T:11,at:4.6,draw(K,t){const r=.6,B=[[0,0,K.W,K.H*r],[0,K.H*r,K.W,K.H]],d=x=>x*x-1,f=x=>x**3/3-x,M=K.fit(-2.35,2.35,-1.55,1.55,{box:B[0],pad:0}),D=K.fit(-2.35,2.35,-1.9,4.2,{box:B[1],pad:0}),x=lerp(-2.45,2.45,clamp((t-.3)/8.4)),fade=1-ease((t-9.6)/1),y0=B[1][1];K.bg();K.area([[0,y0],[K.W,y0],[K.W,K.H],[0,K.H]],'deep');
  const parts=[[-3,-1,'hot'],[-1,1,'alt'],[1,3,'hot']];K.clip(0,y0,K.W,K.H-y0,()=>{for(const[a,b,c]of parts){const e=min(b,x);if(e>a)K.area([...plot(d,max(a,-2.5),e,50),[e,0],[max(a,-2.5),0]].map(p=>D(...p)),c,.85*fade)}K.axis(D);K.fn(D,d)});
  K.clip(0,0,K.W,y0,()=>{K.fn(M,f,-2.5,2.5,'aux','line',{a:.25});for(const[a,b,c]of parts){const e=min(b,x);if(e>a)K.fn(M,f,max(a,-2.5),e,'hero',c,{a:fade})}});
  for(const s of[-1,1]){const on=clamp((x-s)/.08)*fade;if(on>0){K.line([M(s,f(s)),D(s,0)],'aux','line',{dash:[2,7],a:.8*on});K.dot(M(s,f(s)),'main','line',{a:on});K.dot(D(s,0),'main','line',{a:on,halo:'deep'})}}
  if(x<2.4){const m=d(x),l=.55/sqrt(1+(m*M.v/M.u)**2),c=m<0?'alt':'hot';K.line([M(x-l,f(x)-m*l),M(x+l,f(x)+m*l)],'main','line');K.dot(M(x,f(x)),'hero',c);K.dot(D(x,m),'hero',c,{halo:'deep'})}}};

// 도함수로, 원함수의 길을 찾다. : F=sin x+C. 어디서나 기울기가 같아 나란히 오르내린다
A['a-10-c']={pal:'pine',T:12,at:2.2,draw(K,time){const t=swing(time,0,6),x=lerp(-PI*1.08,PI*1.08,ease(t/6)),M=K.fit(-PI*1.12,PI*1.12,-3.7,3.7,{pad:0}),{H}=K,s=cos(x),up=s>=0;K.bg();
  K.area([M(-PI/2,9),M(PI/2,9),M(PI/2,-9),M(-PI/2,-9)],'soft',.9);const l=.62/sqrt(1+(s*M.v/M.u)**2);
  for(const C of range(7,i=>(i-3)*1.02))K.fn(M,v=>sin(v)+C,M.left,M.right,C?'main':'hero','line',{a:C?.55:1});for(const C of range(7,i=>(i-3)*1.02)){const y=sin(x)+C,c=up?'hot':'alt';K.line([M(x-l,y-s*l),M(x+l,y+s*l)],C?'aux':'main',c);K.dot(M(x,y),C?'aux':'hero',c)}}};

// 기울기는 같은데, 높이는 왜 다를까? : f′(x)=2x의 기울기밭. (1,3)을 지나는 것은 y=x²+2 하나
A['e-09-c']={pal:'haze',T:12,at:3.9,draw(K,t){const C=key([[.8,-2.4],[3.6,2],[7.4,2],[9.4,4.4],[10,4.4],[11.7,-2.4]],t),M=K.fit(-2.15,2.15,-2.2,6.6,{pad:0}),hit=t>3.55&&t<7.6;K.bg();
  const nx=K.wide?17:11,dx=(M.right-M.left)/nx,dy=dx*M.u/M.v;for(let i=0;i<nx;i++)for(let y=M.bottom+dy/2;y<M.top;y+=dy){const x=M.left+dx*(i+.5),m=2*x*M.v/M.u,l=dx*.36/sqrt(1+m*m);const near=clamp(1-abs(y-(x*x+C))/1.1);K.line([M(x-l,y-2*x*l),M(x+l,y+2*x*l)],'aux',near>0?'pale':'line',{a:.42+.5*near})}
  K.fn(M,x=>x*x+C,M.left,M.right,'hero','pale');K.dot(M(1,3),'hero','alt');if(hit)K.pulse(M(1,3),(t-3.6)/1.1,'alt')}};

// 닮아 보이는 예측, 오차를 펼쳐 보다. : 처음 값과 기울기가 같은 일차·지수·로지스틱 함수
export const MODELS=[['alt',x=>1+.5*x],['hot',x=>exp(.5*x)],['pale',x=>4/(1+3*exp(-2/3*x))]];
A['e-08-c']={pal:'night',T:11,at:5.2,draw(K,t){const x=key([[.5,.55],[6.6,4.35],[9.2,4.35]],t),fade=1-ease((t-9.6)/1),M=K.fit(-.25,4.6,0,9.4,{pads:[10,30,18,30]}),[l,e,s]=MODELS.map(m=>m[1]);K.bg();K.axis(M,0,.6);
  K.area([...plot(e,0,x),...plot(l,0,x).reverse()].map(p=>M(...p)),'soft',.95*fade);K.area([...plot(l,0,x),...plot(s,0,x).reverse()].map(p=>M(...p)),'alt',.4*fade);
  for(const q of range(9,i=>(i+1)*.5))if(q<=x)K.line([M(q,min(l(q),s(q))),M(q,e(q))],'hair','line',{a:.4*fade});K.line([M(x,s(x)),M(x,e(x))],'main','line',{a:fade});
  for(const[c,f]of MODELS)K.fn(M,f,0,x,'hero',c,{a:fade});K.dot(M(0,1),'main','line');for(const[c,f]of MODELS)K.dot(M(x,f(x)),'hero',c,{a:fade})}};

// 72라는 수는, 언제 잘 맞을까? : 딱 맞는 값 k(r)=r·ln2/ln(1+r/100)과 72의 차이
export const k72=r=>r*log(2)/log(1+r/100);
A['e-09-e']={pal:'ochre',T:16,at:4.5,draw(K,time){const t=swing(time,0,8),r=lerp(1,22,ease(t/8)),{W,H,k}=K,a=K.wide?min(W*.8,W-60*k):W-40*k,X=v=>W*(K.wide?.44:.42)+(v-72)*(K.wide?W*.075:W*.092),Y=q=>H*.17+(q-1)/21*H*.75;K.bg();
  const cur=range(60,i=>{const q=-1.5+i*.44;return[X(q>.01?k72(q):69.315+q*.3466),Y(q)]});K.area([...cur,[X(72),cur.at(-1)[1]],[X(72),cur[0][1]]],'pale',.28);K.line([[X(72),H*.125],[X(72),H]],'hero','line');K.line(cur,'hero','hot');
  const p=[X(k72(r)),Y(r)],q=[X(72),Y(r)],near=clamp(1-abs(k72(r)-72)/.35);K.line([q,p],'main','alt');K.dot(q,'main','line');K.dot(p,'hero','hot');if(near>0)K.ring(q,(12+10*near)*k,'aux','hot',near);
  K.word('72',X(72),H*.095,{size:40});{const lf=k72(r)>=72;K.word(`${Math.round(r)}%`,X(72)+(lf?-16:16)*k,Y(r)+11*k,{size:30,c:'line',al:lf?'right':'left'})}}};
export default A;
