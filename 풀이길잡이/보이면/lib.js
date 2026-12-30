// 단원 그림이 함께 쓰는 도구. 좌표는 모두 그래프의 눈금(x, y)으로 쓴다.
// d(T,p,q,U): p는 손으로 끄는 만큼, q는 다 끈 뒤의 마무리. U는 위아래로 나눈 화면의 아래쪽 도구.
import {PI,sin,cos,abs,min,max,sqrt,floor,clamp,lerp,seg,range,ease} from './kit.js';
const round=Math.round;
export {PI,sin,cos,abs,min,max,sqrt,floor,round,clamp,lerp,seg,range,ease};
export const E=(q,a=0,b=.6)=>seg(q,a,b);
export const R=String.raw;
const PADS=[14,18,14,22];

export function tools(K,M){const k=K.k,out=y=>M.cut&&(y<M.bottom-1e-9||y>M.top),T={K,M,k,
  // 축과 눈금
  ax(a=.5,y=0){const Y=M(0,y)[1];K.line([[M.box[0],Y],[M.box[2],Y]],'aux','line',{a});return T},
  ay(a=.4,x=0){const X=M(x,0)[0];K.line([[X,M.box[1]],[X,M.box[3]]],'aux','line',{a});return T},
  tick(x,s,{a=1,c='line',dy=20,y=0,size=19,mark=true}={}){const P=M(x,y);if(mark)K.line([[P[0],P[1]-5*k],[P[0],P[1]+5*k]],'aux','line',{a});T.px(s,P[0],P[1]+dy*k,{size,a,c});return T},
  yt(y,s,{x=0,a=1,c='line',dx=-14,size=19}={}){const P=M(x,y);K.line([[P[0]-5*k,P[1]],[P[0]+5*k,P[1]]],'aux','line',{a});T.px(s,P[0]+dx*k,P[1],{size,a,c});return T},
  // 곡선. a, b 사이만, 화면 안에 드는 부분만
  f(f,{a=M.left,b=M.right,c='line',w='hero',al=1,dash,y0=M.bottom,y1=M.top}={}){if(al>0&&b>a)K.fnIn(M,f,a,b,y0,y1,w,c,{a:al,dash});return T},
  ln(m,n,o={}){return T.f(x=>m*x+n,{c:'alt',w:'main',...o})},
  // 점과 선
  s(x0,y0,x1,y1,{w='main',c='line',al=1,dash,butt}={}){if(al>0)K.line([M(x0,y0),M(x1,y1)],w,c,{a:al,dash,butt});return T},
  poly(P,{w='main',c='line',al=1,dash,close,fill,fa=1}={}){const Q=P.map(p=>M(...p));if(fill)K.area(Q,fill,fa);if(w)K.line(Q,w,c,{a:al,dash,close});return T},
  dot(x,y,{s='main',c='line',al=1}={}){if(out(y))return T;K.dot(M(x,y),s,c,{a:al});return T},
  hole(x,y,{c='line',s='main'}={}){K.hole(M(x,y),s,c);return T},
  drop(x,y,to=0,{c='line',al=.75}={}){K.drop(M,x,y,to,c,al);return T},
  lev(y,x0=M.left,x1=M.right,{c='line',al=.75}={}){K.level(M,y,x0,x1,c,al);return T},
  arrow(x0,y0,x1,y1,{w='main',c='line',al=1}={}){K.arrow(M(x0,y0),M(x1,y1),w,c,{a:al});return T},
  // 넓이: 세로 막대로 채운다
  area(a,b,lo,hi,{c='fill',al=1,n=24}={}){if(al<=0||abs(b-a)<1e-6)return T;if(b<a)[a,b]=[b,a];const L=typeof lo=='function'?lo:()=>lo,H=typeof hi=='function'?hi:()=>hi,m=max(1,round(n));
    for(let i=0;i<m;i++){const x0=a+(b-a)*i/m,x1=a+(b-a)*(i+1)/m,g=min(.55*k,(M(x1,0)[0]-M(x0,0)[0])*.2),P=[],Q=[];for(let j=0;j<=4;j++){const x=lerp(x0,x1,j/4),X=clamp(M(x,0)[0],M(x0,0)[0]+g,M(x1,0)[0]-g);P.push([X,M(0,H(x))[1]]);Q.unshift([X,M(0,L(x))[1]])}K.area([...P,...Q],c,al)}return T},
  solid(a,b,lo,hi,{c='soft',al=1}={}){if(al<=0||b<=a)return T;const L=typeof lo=='function'?lo:()=>lo,H=typeof hi=='function'?hi:()=>hi;K.area([...range(61,i=>{const x=a+(b-a)*i/60;return M(x,H(x))}),...range(61,i=>{const x=b-(b-a)*i/60;return M(x,L(x))})],c,al);return T},
  rect(x0,y0,x1,y1,{c='soft',al=1,line,w='aux',dash}={}){if(al<=0)return T;if(c)K.rect(M(x0,y0),M(x1,y1),c,al);if(line)K.box(M(x0,y0),M(x1,y1),w,line,{a:al,dash});return T},
  // 글자. dx, dy는 화면 쪽 거리
  px(s,X,Y,{size=22,c='line',a=1,al='center'}={}){K.sym(String(s),X,Y,{up:true,size,c,a,al,keep:true});return T},
  n(s,x,y,{dx=0,dy=0,size=22,c='line',a=1,al}={}){const P=M(x,y);return T.px(s,P[0]+dx*k,P[1]+dy*k,{size,c,a,al})},
  i(s,x,y,{dx=0,dy=0,size=23,c='line',a=1,al}={}){const P=M(x,y);K.sym(s,P[0]+dx*k,P[1]+dy*k,{size,c,a,al,keep:true});return T},
  w(s,x,y,{dx=0,dy=0,size=16,c='line',a=1,al}={}){const P=M(x,y);K.sym(s,P[0]+dx*k,P[1]+dy*k,{word:true,size,c,a,al,keep:true});return T},
  // 길이 재기. dy만큼 띄운다
  span(x0,x1,y,s,g=1,{c='hot',dy=0,ty=-16,size=26}={}){if(g<=0)return T;const A=M(x0,y),B=M(x1,y),Y=A[1]+dy*k,m=(A[0]+B[0])/2,h=(B[0]-A[0])/2*g-1,t=6*k;K.line([[m-h,Y],[m+h,Y]],'aux',c);for(const s of[-1,1])K.line([[m+s*h,Y-t],[m+s*h,Y+t]],'aux',c);if(s!=='')T.px(s,m,Y+ty*k,{size,c,a:clamp(g*2-1)});return T},
  vspan(x,y0,y1,s,g=1,{c='hot',dx=0,tx=16,size=26}={}){if(g<=0)return T;const A=M(x,y0),B=M(x,y1),X=A[0]+dx*k,m=(A[1]+B[1])/2,h=abs(A[1]-B[1])/2*g,t=6*k;K.line([[X,m-h],[X,m+h]],'aux',c);for(const s of[-1,1])K.line([[X-t,m+s*h],[X+t,m+s*h]],'aux',c);if(s!=='')T.px(s,X+tx*k,m,{size,c,a:clamp(g*2-1)});return T},
  // 원, 호, 부채꼴. 눈금이 같은 화면(eq)에서 쓴다
  circ(x,y,r,{w='main',c='line',al=1,fill,fa=1}={}){return T.arc(x,y,r,0,2*PI,{w,c,al,fill,fa})},
  arc(x,y,r,a,b,{w='aux',c='line',al=1,fill,fa=1,dash}={}){const n=max(8,Math.ceil(abs(b-a)*20)),P=range(n+1,i=>{const t=a+(b-a)*i/n;return M(x+r*cos(t),y+r*sin(t))});if(fill)K.area([...P,...(abs(b-a)>6.28?[]:[M(x,y)])],fill,fa);if(w)K.line(P,w,c,{a:al,dash});return T},
  // 글자가 든 칸. 가운데가 (x, y)
  cell(x,y,w,h,{c='soft',line='line',s,size=22,tc='line',al=1,ta=1}={}){if(al<=0)return T;T.rect(x-w/2,y-h/2,x+w/2,y+h/2,{c,al,line:al>.5?line:null});if(s!=null)T.n(s,x,y,{size,c:tc,a:al*ta});return T},
  pulse(x,y,g){K.pulse(M(x,y),g);return T},
  // 접선: (x, f(x))를 지나는 기울기 m, 화면에서 L만큼
  tan(x,y,m,L=70,{c='alt',w='main',al=1}={}){if(out(y))return T;const u=M.u,v=-m*M.v,h=Math.hypot(u,v),P=M(x,y);K.line([[P[0]-u/h*L*k,P[1]-v/h*L*k],[P[0]+u/h*L*k,P[1]+v/h*L*k]],w,c,{a:al});return T},
  // 가운데 (cx, cy)를 두고 반 바퀴 가운데 p만큼 돌린 자리(화면에서 그대로 도는 회전)
  spin(cx,cy,p,dir=1){const c=M(cx,cy),a=-PI*p*dir;return(x,y)=>{const q=M(x,y),u=q[0]-c[0],v=q[1]-c[1];return[c[0]+u*cos(a)-v*sin(a),c[1]+u*sin(a)+v*cos(a)]}}
};return T}

const fitOf=(K,v,o,box)=>K.fit(...v,{eq:o.eq,pads:o.pads??PADS,...(box?{box}:{})});
// 문제 하나를 만든다. v는 [x0,x1,y0,y1] 또는 p의 함수. o.v2가 있으면 위아래로 나눈다
export function make(idea,id,t,v,h,d,o={}){
  const V=(K,p)=>{const w=typeof v=='function'?v(p):v;if(!o.v2)return[fitOf(K,w,o)];const c=K.H*(o.cut??.55),u=typeof o.v2=='function'?o.v2(p):o.v2;const A=fitOf(K,w,{...o,pads:o.pads??[14,12,14,14]},[0,0,K.W,c]),B=fitOf(K,u,{eq:o.eq2,pads:o.pads2??[14,14,14,14]},[0,c,K.W,K.H]);A.cut=B.cut=true;A.bottom+=9*K.k/A.v;B.top-=9*K.k/B.v;return[A,B]};
  const[name,q,ask,drag,line,f,a,write]=t;
  return{idea,id,name,q,ask,drag,line,f,a,write,secs:o.secs??2.1,still:o.still,
    at(K,p){const L=V(K,p),M=o.low?L[1]:L[0];return o.spin?tools(K,M).spin(...o.spin,p,o.dir)(...h(0)):M(...h(p))},
    draw(K,p,q){const L=V(K,p).map(M=>tools(K,M));d(L[0],p,q,L[1])}}}
