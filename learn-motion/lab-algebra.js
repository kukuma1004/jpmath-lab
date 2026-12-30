// 대수 12개 단원의 실험
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,log,hypot,atan2,clamp,ease,lerp,range,plot,mid} from './kit.js';
const L=[],add=(id,title,ctrls,draw,read,more={})=>L.push({id,title,ctrls,draw,read,...more});
const num=(K,s,x,y,o={})=>K.sym(String(s),x,y,{up:true,size:19,...o}),lab=(K,s,x,y,o={})=>K.sym(s,x,y,{word:true,size:14,...o}),it=s=>`<i>${s}</i>`;
export const minus=v=>String(v).replace('-','−'),near=(v,d=2)=>{const r=+v.toFixed(d);return[abs(r-v)<1e-9?'=':'\\approx',r]};
const gcd=(a,b)=>b?gcd(b,a%b):abs(a);
// 분모가 2의 거듭제곱인 수, 또는 분수 [분자, 분모]를 식으로
export const frac=(p,q=1)=>{while(abs(p-Math.round(p))>1e-9&&q<1e7){p*=2;q*=2}p=Math.round(p);const g=gcd(p,q)||1;p/=g;q/=g;return q==1?String(p):`${p<0?'-':''}\\dfrac{${abs(p)}}{${q}}`};
const pow=(K,b,e,x,y,{size=22,c='line'}={})=>{const k=K.k,w=String(b).length*size*.25*k;num(K,b,x-size*.12*k,y,{size,c});num(K,minus(e),x-size*.12*k+w+size*.1*k,y-size*.36*k,{size:size*.68,c,al:'left'})};
const paren=v=>v<0?`(${v})`:String(v);

add('exponent','나누기는 곱하기를 지워요',[{k:'a',name:it('a'),min:2,max:5,v:2},{k:'m',name:it('m'),min:-4,max:4,v:4},{k:'n',name:it('n'),min:-4,max:4,v:-2}],function(K,{m,n},to){
  const{k,W,H}=K,l=52*k,r=54*k,u=min((W-l-r)/8,H*.21),x0=l+(W-l-r-8*u)/2,Y=[.19,.45,.80].map(v=>v*H),M=abs(m),N=abs(n),opp=m*n<0,s=opp?max(0,M-N):M,g=u*.06,v=e=>e<0?'1/'+to.a**-e:String(to.a**e);
  const tile=(i,y,neg,c,a)=>{if(a<=.01)return;const p=[x0+i*u+g,y-u/2+g],q=[x0+(i+1)*u-g,y+u/2-g];if(neg){K.rect(p,q,'bg',a);K.box([p[0]+1.2*k,p[1]+1.2*k],[q[0]-1.2*k,q[1]-1.2*k],'main',c,{a})}else K.rect(p,q,c,a);num(K,(neg?'÷':'×')+to.a,(p[0]+q[0])/2,y+k*.5,{size:min(15,u/k*.44),c:neg?c:'bg',a})};
  // 곱하기와 나누기가 한 칸씩 짝을 지으면 둘 다 1이 되어 사라진다
  const z=opp?min(M,N):0;for(let i=0;i<4;i++){const a=clamp(M-i),gone=opp?clamp(i+1-(M-N)):0;tile(i,Y[0],m<0,'line',a*(1-.62*gone));tile(i,Y[2],m<0,'line',a*(1-gone));const b=clamp(N-i),j=s+i,off=opp?clamp(M-j):0;tile(j,Y[1],n<0,'hot',b*(1-.62*off));tile(j,Y[2],n<0,'hot',b*(1-off))}
  if(z>0)for(let i=0;i<z-.01;i++){const x=x0+(max(M,N)==N&&N>M?i+.5:M-z+i+.5)*u;K.line([[x,Y[0]-u*.42],[x,Y[1]+u*.42]],'main','alt',{a:.9*clamp(z-i)})}
  K.line([[12*k,(Y[1]+Y[2])/2],[W-12*k,(Y[1]+Y[2])/2]],'aux','line',{a:.6});pow(K,to.a,to.m,20*k,Y[0]);pow(K,to.a,to.n,20*k,Y[1],{c:'hot'});pow(K,to.a,to.m+to.n,20*k,Y[2]);const e=to.m+to.n;const val=(e,y,c)=>num(K,v(e),W-10*k,y,{al:'right',size:18*min(1,6.4/v(e).length),c});val(to.m,Y[0],'line');val(to.n,Y[1],'hot');val(e,Y[2],'line');if(!e)num(K,'1',W/2,Y[2],{size:26})
},({a,m,n})=>[`${a}^{${m}}\\times${a}^{${n}}=${a}^{${m}${n<0?n:'+'+n}}=${a}^{${m+n}}`]);

add('logarithm','자 두 개를 이으면 곱셈이 돼요',[{k:'x',name:it('x'),min:1,max:10,v:4},{k:'y',name:it('y'),min:1,max:10,v:8},{k:'a',name:'밑',opts:[[2,'2'],[3,'3'],[10,'10']],v:2}],function(K,x,to){
  const{k,W,H}=K,l=20*k,w=W-40*k,lg=v=>log(v)/log(100),P=v=>l+w*lg(v),y=H*(K.wide?.52:.5),h=46*k,X=P(x.x),Z=P(x.x*x.y),V=[1,2,3,4,5,6,7,8,9,10];
  K.rect([P(1)-10*k,y],[P(100)+10*k,y+h],'pale');K.rect([X-10*k,y-h],[X+w/2+10*k,y],'pale',.72);K.line([[P(1)-10*k,y],[P(100)+10*k,y]],'aux','line');
  for(const d of[1,10])for(const v of V){const p=P(v*d);K.line([[p,y],[p,y+(v==1||v==5||v==10?14:9)*k]],'aux','line',{butt:true});if([1,2,3,5].includes(v)||v*d==100)num(K,v*d,p,y+29*k,{size:16})}
  for(const v of V){const p=X+w*lg(v);K.line([[p,y],[p,y-(v==1||v==5||v==10?14:9)*k]],'aux','line',{butt:true});if(v<6||v==10)num(K,v,p,y-28*k,{size:16})}
  // 두 길이
  const Y=y-h-18*k;K.line([[P(1),Y],[X,Y]],'hero','alt',{butt:true});K.line([[X,Y],[Z,Y]],'hero','hot',{butt:true});for(const p of[P(1),X,Z])K.line([[p,Y-7*k],[p,p==P(1)?y:Y+7*k]],'aux','line');if(X-P(1)>34*k)K.sym('log x',(P(1)+X)/2,Y-17*k,{c:'alt',size:18});if(Z-X>34*k)K.sym('log y',(X+Z)/2,Y-17*k,{c:'hot',size:18});
  K.line([[Z,Y],[Z,y+h]],'main','hot');
  // 밑을 한 번 곱할 때마다 한 걸음
  const b=x.a,st=w*lg(b),y2=y+h+8*k,hh=min(st*.75,H-y2-14*k);for(let i=0;(i+1)*st<w+2;i++){const on=clamp((Z-P(1)-i*st)/st),A=P(1)+i*st;const arc=n=>range(25,j=>[A+st*j/24*n,y2+hh*sin(PI*j/24*n)]);K.line(arc(1),'aux','line',{a:.35});if(on>.02)K.line(arc(on),'main','line')}
  K.grab([X,y],(u)=>({x:100**((u-l)/w)}),'alt');K.dot([X,y],'main','alt');K.grab([Z,y],(u,v,t)=>({y:100**((u-P(t.x))/w)}),'hot');K.dot([Z,y],'main','hot')
},({x,y,a})=>{const f=v=>{const[e,r]=near(log(v)/log(a),3);return[e,r]},[e1,p]=f(x),[e2,q]=f(y),[e3,s]=f(x*y);return[`\\log_{${a}}${x}+\\log_{${a}}${y}=\\log_{${a}}${x*y}`,[e1,e2,e3].every(e=>e=='=')?`${p}+${q}=${s}`:`${p}+${q}\\approx${s}`]});

add('exponential','오른쪽으로 한 칸, 높이는 몇 배?',[{k:'a',name:'밑 '+it('a'),min:.4,max:3,step:.1,v:2},{k:'x',name:it('x'),min:-2,max:1,step:.5,v:.5}],function(K,{a,x},to){
  const{k,W,H}=K,M=K.fit(-2.5,2.6,-.9,9.6,{pads:[8,12,8,8]}),f=t=>a**t,c=a>1.005?'hot':a<.995?'alt':'line',p=M(x,f(x)),q=M(x+1,f(x+1)),w=7*k;
  K.axis(M,0,.75);K.axisY(M,0,.75);for(const i of[-2,-1,1,2])num(K,minus(i),M(i,0)[0],M(0,0)[1]+15*k,{size:16,a:.9});K.rect([p[0]-w,p[1]],[p[0]+w,M(0,0)[1]],'pale');K.rect([q[0]-w,q[1]],[q[0]+w,M(0,0)[1]],c,.85);
  // 앞의 높이를 다음 자리에 옮겨 겹쳐 본다
  K.line([p,[q[0]+w,p[1]]],'hair','line',{dash:[4,5]});K.fnIn(M,f,M.left,M.right,M.bottom,M.top,'hero','line');
  const t=min(p[1],q[1])-24*k,A=[p[0],p[1]-13*k],B=[q[0],q[1]-13*k];K.line(range(25,i=>{const s=i/24;return[lerp(A[0],B[0],s),(1-s)**2*A[1]+2*s*(1-s)*t+s*s*B[1]]}),'main',c);K.sym('× a',(A[0]+B[0])/2-(a>1?10*k:-14*k),(A[1]+2*t+B[1])/4-15*k,{c,size:21});
  K.dot(M(0,1),'main','line');if(abs(x)>.3&&abs(x+1)>.3)num(K,'1',M(0,1)[0]+(a>1?-14:14)*k,M(0,1)[1]-13*k,{size:17});K.dot(q,'main',c);K.grab(p,u=>({x:(u-M(0,0)[0])/M.u}));K.dot(p,'hero','line')
},({a,x})=>{const y=near(a**x),z=near(a**(x+1));return a==1?[`1^{x}=1`,`\\text{밑이 1이면 언제나 1이라 지수함수로 보지 않아요}`]:[`${a}^{${x+1}}=${a}\\times${a}^{${x}}`,`${z[1]}${y[0]=='='&&z[0]=='='?'=':'\\approx'}${a}\\times${y[1]}`]});

const BASES=[1/3,1/2,2,3],bn=a=>a==1/3?'1/3':a==1/2?'1/2':a,bt=a=>a==1/3?'\\frac13':a==1/2?'\\frac12':a;
add('log_function','한 점을 끌면 짝도 함께 움직여요',[{k:'a',name:'밑 '+it('a'),list:BASES,v:2,show:bn},{k:'p',name:it('p'),min:-3,max:3,step:.5,v:1.5,lim:({a})=>{const m=floor(log(4.6)/abs(log(a))*2)/2;return a>1?[-3,min(3,m)]:[-min(3,m),3]}}],function(K,{a,p},to){
  const{k,W,H}=K,M=K.wide?K.fit(-5.6,7.6,-3.6,5,{eq:true,pad:4}):K.fit(-3.6,5,-3.6,5,{eq:true,pad:4}),f=t=>a**t,lo=max(M.left,M.bottom),hi=min(M.right,M.top),q=f(p),A=M(p,q),B=M(q,p),m=(p+q)/2;
  K.axis(M,0,.7);K.axisY(M,0,.7);K.line([M(lo,lo),M(hi,hi)],'aux','line',{dash:[5,6],a:.8});const E=plot(f,-9,9,360).filter(([u,v])=>v<14&&u>M.left-2&&u<M.right+2);K.line(E.map(z=>M(...z)),'hero','line');K.line(plot(f,-9,9,360).filter(([u,v])=>v<14).map(([u,v])=>M(v,u)),'hero','hot');
  K.line([A,B],'main','alt');if(abs(p-q)>.4)K.right(M(m,m),[1,-1],p>q?[-1,-1]:[-1,-1],8,'alt');K.dot(M(m,m),'aux','alt');K.drop(M,p,q,0);K.level(M,p,0,q);
  K.dot(B,'hero','hot');K.grab(A,(u,v,t)=>({p:range(25,i=>i/4-3).reduce((b,z)=>{const q=M(z,t.a**z),d=hypot(q[0]-u,q[1]-v);return d<b[1]?[z,d]:b},[0,1e9])[0]}));K.dot(A,'hero','line');K.sym('p',A[0]+(p<.2&&p>-.2?14*k:0),M(0,0)[1]+(q>0?16:-16)*k,{size:19});K.sym('p',M(0,0)[0]+(p<0?13:-13)*k,B[1]+(p<0?13*k:0),{size:19,c:'hot'});K.sym('y=x',M(hi,hi)[0]-(K.wide?-26:34)*k,M(hi,hi)[1]+(K.wide?16:14)*k,{size:17,a:.9})
},({a,p})=>{const[e,q]=near(a**p,2),g=/frac/.test(bt(a))?`\\left(${bt(a)}\\right)`:bt(a);return[`${g}^{${p}}${e}${q}\\quad\\Longleftrightarrow\\quad\\log_{${bt(a)}}${q}${e}${p}`]});

const piT=d=>{const g=gcd(d,180)||1,a=d/g,b=180/g;return d==0?'0':`${a<0?'-':''}${b==1?(abs(a)==1?'':abs(a))+'\\pi':`\\dfrac{${abs(a)==1?'':abs(a)}\\pi}{${b}}`}`},quad=d=>['제1사분면의 각','제2사분면의 각','제3사분면의 각','제4사분면의 각'][floor(d/90)];
const turnTo=(c,u,v,now,st)=>{let a=atan2(c[1]-v,u-c[0])*180/PI,d=((a-now)%360+540)%360-180;return now+(abs(d)<st/2?0:d)};
add('angle','한 바퀴를 넘겨 돌려 보세요',[{k:'d',name:it('θ'),min:-360,max:720,step:15,v:495,show:v=>minus(v)+'°'}],function(K,{d},to){
  const{k,W,H}=K,wide=K.wide,th=d*PI/180,R=wide?min(H*.40,W*.2):min(W*.33,H*.33),c=wide?[W*.25,H/2]:[W/2,H*.385],P=(a,r=R)=>[c[0]+r*cos(a),c[1]-r*sin(a)],col=d<0?'alt':'hot';
  K.area(range(73,i=>P(i/72*TAU)),'soft',.7);K.line([P(PI,R+9*k),P(0,R+9*k)],'aux','line',{a:.6});K.line([P(PI/2,R+9*k),P(-PI/2,R+9*k)],'aux','line',{a:.6});K.ring(c,R,'main','line');
  // 돌아온 만큼 겹겹이 감기는 줄
  const n=max(2,floor(abs(d)/4)),sp=range(n+1,i=>P(th*i/n,R*(.27+.052*abs(th*i/n))));K.line([c,P(0)],'main','line');K.line([c,P(th)],'main','line');if(abs(d)>2){K.line(sp,'main',col);const e=sp.at(-1),dir=th>0?1:-1,t=th;K.arrow([e[0]+sin(t)*dir*9*k,e[1]+cos(t)*dir*9*k],[e[0]-sin(t)*dir*3*k,e[1]-cos(t)*dir*3*k],'main',col)}
  K.dot(c,'main','line');K.grab(P(th),(u,v,t)=>({d:turnTo(c,u,v,t.d,15)}),'line');K.dot(P(th),'hero',col);
  // 둘레를 편 자. 반지름 하나가 한 눈금
  const x0=wide?W*.51:22*k,x1=W-24*k,y=wide?H*.52:H*.84,X=r=>x0+(r+TAU)/(3*TAU)*(x1-x0);K.line([[X(-TAU)-6*k,y],[X(2*TAU)+6*k,y]],'aux','line');for(let i=-6;i<=12;i++)K.line([[X(i),y-5*k],[X(i),y]],'hair','line',{a:.8,butt:true});
  for(let i=-2;i<=4;i++){K.line([[X(i*PI),y],[X(i*PI),y+9*k]],'main','line',{butt:true});const s=i==0?'0':(i<0?'−':'')+(abs(i)==1?'':abs(i))+'π';num(K,s,X(i*PI),y+22*k,{size:17})}
  K.line([[X(0),y-15*k],[X(th),y-15*k]],'hero',col,{butt:true});K.grab([X(th),y-15*k],u=>({d:((u-x0)/(x1-x0)*3-1)*360}),'line');K.dot([X(th),y-15*k],'main',col)
},({d})=>{const p=((d%360)+360)%360,n=(d-p)/360;return[`${d}^\\circ=${piT(d)}`,`360^\\circ\\times${paren(n)}+${p}^\\circ\\quad\\text{${p%90?quad(p):'축 위의 각'}}`]});

const SIN={0:'0',15:'\\frac{\\sqrt6-\\sqrt2}{4}',30:'\\frac12',45:'\\frac{\\sqrt2}{2}',60:'\\frac{\\sqrt3}{2}',75:'\\frac{\\sqrt6+\\sqrt2}{4}',90:'1'},TAN={0:'0',15:'2-\\sqrt3',30:'\\frac{\\sqrt3}{3}',45:'1',60:'\\sqrt3',75:'2+\\sqrt3'};
export const sinT=d=>{d=((d%360)+360)%360;const s=d>180?'-':'',r=d%180,q=r>90?180-r:r;return q==0?'0':s+SIN[q]},tanT=d=>{const r=((d%180)+180)%180;if(r==90)return null;return r>90?(180-r==15||180-r==75?`-(${TAN[180-r]})`:'-'+TAN[180-r]):TAN[r]};
add('trig','점 하나에서 세 값을 읽어요',[{k:'d',name:it('θ'),min:0,max:360,step:15,v:60,show:v=>v+'°'}],function(K,{d}){
  const{k,W,H}=K,R=min(W*.33,H*.38),c=[W/2-(K.wide?R*.4:14*k),H/2],a=d*PI/180,P=[c[0]+R*cos(a),c[1]-R*sin(a)],T=c[0]+R,tan=sin(a)/cos(a),ty=clamp(c[1]-R*tan,-200*k,H+200*k),out=ty<4*k||ty>H-4*k;
  K.area(range(73,i=>[c[0]+R*cos(i/72*TAU),c[1]+R*sin(i/72*TAU)]),'soft',.7);K.line([[c[0]-R-12*k,c[1]],[c[0]+R+(K.wide?60:26)*k,c[1]]],'aux','line',{a:.6});K.line([[c[0],c[1]-R-12*k],[c[0],c[1]+R+12*k]],'aux','line',{a:.6});K.line([[T,0],[T,H]],'aux','line',{a:.6});K.ring(c,R,'main','line');
  // 반지름을 늘여 접선과 만나는 높이가 tan
  if(abs(cos(a))>.004){K.line([cos(a)<0?P:c,[T,c[1]-R*tan]],'hair','line',{dash:[4,5]});K.line([[T,c[1]],[T,c[1]-R*tan]],'hero','pale',{butt:true});if(!out)K.dot([T,c[1]-R*tan],'main','pale')}
  K.bar([c[0],c[1]],[P[0],c[1]],'hot');K.bar([P[0],c[1]],P,'alt');K.line([c,P],'main','line');const r=R*.22;K.line(range(41,i=>[c[0]+r*cos(a*i/40),c[1]-r*sin(a*i/40)]),'aux','line');K.dot(c,'aux','line');
  if(abs(cos(a))>.24)num(K,'cos',(c[0]+P[0])/2,c[1]+(sin(a)>=0?16:-15)*k,{size:18,c:'hot'});if(abs(sin(a))>.24)num(K,'sin',P[0]+(cos(a)>=0&&(1-cos(a))*R>34*k?21:-21)*k,(c[1]+P[1])/2,{size:18,c:'alt'});if(abs(cos(a))>.004)num(K,'tan',T+20*k,clamp(c[1]-R*tan/2,18*k,H-18*k),{size:18,c:'pale'});
  K.grab(P,(u,v,t)=>{const n=turnTo(c,u,v,t.d,15);return{d:n<-7?n+360:n>367?n-360:n}});K.dot(P,'hero','line')
},({d})=>[`\\cos${d}^\\circ=${sinT(d+90)}\\qquad\\sin${d}^\\circ=${sinT(d)}`,tanT(d)==null?`\\tan${d}^\\circ\\text{의 값은 없어요}`:`\\tan${d}^\\circ=${tanT(d)}`]);

const p6=n=>{const g=gcd(n,6)||1,a=abs(n/g),b=6/g;return b==1?(a==1?'':a)+'\\pi':`\\frac{${a==1?'':a}\\pi}{${b}}`},p6u=n=>{const g=gcd(n,6)||1,a=abs(n/g),b=6/g;return n==0?'0':(n<0?'−':'')+(a==1?'':a)+'π'+(b==1?'':'/'+b)};
add('trig_graph','늘이고, 줄이고, 옮기고',[{k:'a',name:it('a'),min:.5,max:3,step:.5,v:2},{k:'b',name:it('b'),min:.5,max:3,step:.5,v:1.5},{k:'p',name:it('p'),min:-6,max:6,step:1,v:2,show:p6u},{k:'f',name:'',opts:[['s','sin'],['c','cos']],v:'s'}],function(K,x,to){
  const{k,W,H}=K,M=K.fit(-1.25*PI,5.15*PI,-4.1,3.5,{pads:[4,8,4,4]}),p=x.p*PI/6,ph=x.fc*PI/2,f=t=>x.a*sin(x.b*(t-p)+ph),T=TAU/x.b,top=p+(1-x.fc)*PI/2/x.b,O=M(0,0);
  K.area([M(M.left,x.a),M(M.right,x.a),M(M.right,-x.a),M(M.left,-x.a)],'soft',.55);K.axis(M,0,.75);K.axisY(M,0,.75);for(const i of[-1,1,2,3,4,5]){const q=M(i*PI,0);K.line([[q[0],q[1]-4*k],[q[0],q[1]+4*k]],'aux','line',{a:.8})}num(K,'π',M(PI,0)[0],O[1]+16*k,{size:17});num(K,'2π',M(2*PI,0)[0],O[1]+16*k,{size:17});num(K,'4π',M(4*PI,0)[0],O[1]+16*k,{size:17});
  K.fn(M,t=>sin(t+ph),M.left,M.right,'aux','line',{a:.55,dash:[4,5],n:260});K.fn(M,f,M.left,M.right,'hero','hot',{n:420});
  // 한 주기
  const y=M(0,-3.75)[1],u=M(p,0)[0],v=M(p+T,0)[0];K.line([[u,y],[v,y]],'main','line');for(const[q,s]of[[u,f(p)],[v,f(p+T)]]){K.line([[q,y-6*k],[q,y+6*k]],'main','line');K.line([[q,y],M((q-O[0])/M.u,s)],'hair','line',{dash:[4,5],a:.8})}
  K.line([M(top,0),M(top,x.a)],'main','alt');K.grab(M(top,x.a),(X,Y)=>({a:(O[1]-Y)/M.v}),'line');K.dot(M(top,x.a),'main','alt');K.grab([u,y],X=>({p:(X-O[0])/M.u/PI*6}),'line');K.dot([u,y],'main','line');K.dot(M(p,f(p)),'main','hot');K.dot(M(p+T,f(p+T)),'main','hot')
},({a,b,p,f})=>{const n=Math.round(b*2),g=gcd(4,n);return[`y=${a==1?'':a}\\${f=='s'?'sin':'cos'}${p==0?(b==1?'':b)+' x':`${b==1?'':b}\\left(x${p<0?'+':'-'}${p6(p)}\\right)`}`,`\\text{최댓값 }${a}\\quad\\text{최솟값 }{${-a}}\\quad\\text{주기 }${n/g==1?(4/g==1?'':4/g)+'\\pi':`\\frac{${4/g==1?'':4/g}\\pi}{${n/g}}`}`]});

add('cosine_law','꼭짓점을 끌어 삼각형을 바꿔요',[{k:'a',name:it('a'),min:2,max:6,v:5},{k:'b',name:it('b'),min:2,max:6,v:4},{k:'C',name:it('C'),min:30,max:135,step:15,v:60,show:v=>v+'°'}],function(K,{a,b,C}){
  const{k,W,H}=K,t=C*PI/180,c=sqrt(a*a+b*b-2*a*b*cos(t)),R=c/2/sin(t),cy=(b-a*cos(t))/2/sin(t),u=min(W*.43,H*.42)/max(R,2.5),M=(x,y)=>[W/2+(x-a/2)*u,H/2-(y-cy)*u],O=M(0,0),A=M(a,0),B=M(b*cos(t),b*sin(t)),mt=[W/2,H/2];
  K.ring(mt,R*u,'aux','line',.65);K.area([O,A,B],'soft',.85);const F=[A[0]-(mt[0]-A[0])*-2,A[1]+(mt[1]-A[1])*2];
  // 지름은 늘 c / sin C
  K.line([A,F],'aux','line',{dash:[5,5],a:.8});K.dot(mt,'aux','line');K.line([O,A],'main','line');K.line([O,B],'main','line');K.line([A,B],'hero','hot');const r=min(.8,b*.3,a*.3)*u;if(abs(C-90)<.6)K.right(O,[1,0],[0,-1],13,'hot');else K.line(range(31,i=>[O[0]+r*cos(t*i/30),O[1]-r*sin(t*i/30)]),'main','hot');
  const side=(p,q,s,col,z)=>{const m=mid(p,q,.5),l=hypot(q[0]-p[0],q[1]-p[1])||1,n=[(q[1]-p[1])/l,-(q[0]-p[0])/l];K.sym(s,m[0]+n[0]*z*k,m[1]+n[1]*z*k,{c:col})};side(O,A,'a','line',-15);side(O,B,'b','line',15);side(A,B,'c','hot',-15);K.sym('C',O[0]+(r+13*k)*cos(t/2),O[1]-(r+13*k)*sin(t/2),{c:'hot',size:19});K.sym('2R',lerp(A[0],F[0],C<68?.52:.74)+13*k,lerp(A[1],F[1],C<68?.52:.74)-10*k,{size:18,a:.9});
  K.dot(O,'main','line');K.grab(A,(x)=>({a:(x-O[0])/u}));K.dot(A,'main','line');K.grab(B,(x,y)=>({b:hypot(x-O[0],O[1]-y)/u,C:atan2(max(1,O[1]-y),x-O[0])*180/PI}),'line');K.dot(B,'hero','hot')
},({a,b,C})=>{const c2=a*a+b*b-2*a*b*cos(C*PI/180),[e,r]=near(c2),d=near(sqrt(c2)/sin(C*PI/180));return[`c^2=${a}^2+${b}^2-2\\cdot${a}\\cdot${b}\\cos${C}^\\circ${e}${r}`,`\\frac{c}{\\sin C}=2R${d[0]}${d[1]}`]});

add('arithmetic','n번째까지 몇 번 올라갈까요?',[{k:'a',name:it('a')+'<sub>1</sub>',min:-3,max:6,v:2,show:minus},{k:'d',name:'공차 '+it('d'),min:-3,max:3,v:2,show:minus},{k:'n',name:it('n'),min:1,max:8,v:6}],function(K,{a,d,n},to){
  const{k,W,H}=K,e=a+7*d,lo=min(0,a,e),hi=max(0,a,e),s=max(hi-lo,6),M=K.fit(.35,8.65,lo-s*.13,hi+s*.12,{pads:[8,16,8,14]}),f=i=>a+(i-1)*d,col=d<0?'alt':'hot',y0=M(0,0)[1];
  K.line([M(.35,0),M(8.65,0)],'aux','line',{a:.8});for(let i=1;i<=8;i++){const on=clamp(n-i+1),p=M(i,f(i));K.line([p,M(i,0)],'aux','line',{a:.25+.35*on});num(K,i,M(i,0)[0],y0+(f(i)<-.01||(f(i)<=0&&d<0)?-14:15)*k,{size:16,a:.45+.55*on,c:i==to.n?col:'line'});if(i<8){const w=clamp(n-i),q=M(i+1,f(i)),r=M(i+1,f(i+1));if(w<1)K.line([p,r],'hair','line',{a:.35,dash:[4,5]});if(w>0){K.line([p,q],'aux','line',{a:w});K.line([q,r],'hero',col,{a:w,butt:true})}}}
  for(let i=8;i>0;i--){const on=clamp(n-i+1),p=M(i,f(i));if(i!=to.n)K.dot(p,on>.5?'main':'aux','line',{a:.4+.6*on})}
  const p=M(n,f(n));K.grab(p,u=>({n:(u-M(0,0)[0])/M.u}));K.dot(p,'hero',col);const F=f(to.n),up=F>=0,side=to.n>1&&(up?d<-.1:d>.1);num(K,minus(F),p[0]+(side?17*k:0),p[1]+(side?21:26)*k*(up?-1:1),{size:22});if(to.n>1&&abs(d)>.2){const q=M(2,f(1)+d/2);K.sym('d',q[0]-13*k,q[1],{c:col,size:20})}
},({a,d,n})=>[`a_{${n}}=${a}+(${n}-1)\\times${paren(d)}=${a+(n-1)*d}`]);

const RS=[-2,-1,-.5,.5,1,1.5,2];
add('geometric','공비를 음수로도 바꿔 보세요',[{k:'a',name:it('a')+'<sub>1</sub>',min:1,max:4,v:2},{k:'r',name:'공비 '+it('r'),list:RS,v:2,show:v=>minus({'-0.5':'-1/2','0.5':'1/2','1.5':'3/2'}[v]??v)},{k:'n',name:it('n'),min:1,max:7,v:5}],function(K,{a,r,n},to){
  const{k,W,H}=K,v=range(7,i=>a*(abs(r)<1e-6?+(i==0):r**i)),hi=max(...v,1),lo=min(0,...v),M=K.fit(.4,7.6,lo,hi,{pads:[8,K.small?20:74,8,24]}),y=M(0,0)[1],col=r<0?'alt':'hot',Y=44*k;
  K.line([M(.4,0),M(7.6,0)],'aux','line',{a:.8});v.forEach((h,i)=>{const on=clamp(n-i),w=.3,last=clamp(1-abs(n-1-i));K.rect(M(i+1-w,0),M(i+1+w,h),'pale',.28+.72*on);K.rect(M(i+1-w,0),M(i+1+w,h),col,last);K.line([M(i+1-w,h),M(i+1+w,h)],'main','line',{butt:true,a:.35+.65*on});num(K,i+1,M(i+1,0)[0],y+(h<0?-14:15)*k,{size:16,a:.45+.55*on,c:i+1==to.n?col:'line'})});
  // 곱하는 횟수는 n−1번
  for(let i=1;i<7;i++){const w=clamp(n-i),A=M(i,0)[0]+3*k,B=M(i+1,0)[0]-3*k,arc=q=>range(21,j=>[lerp(A,B,j/20*q),Y-(B-A)*.42*sin(PI*j/20*q)]);K.line(arc(1),'hair','line',{a:.35});if(w>0){K.line(arc(w),'main',col);if(w>.9)K.dot([B,Y],'aux',col)}}
  if(to.n>1)K.sym('× r',M(1.5,0)[0],Y+13*k,{c:col,size:18});const p=[M(n,0)[0],M(0,v[to.n-1])[1]];K.grab([p[0],Y],u=>({n:(u-M(0,0)[0])/M.u}));K.dot([p[0],Y],'main','line')
},({a,r,n})=>[`a_{${n}}=${a}\\times${r<0||r%1?`\\left(${frac(r)}\\right)`:r}^{${n}-1}=${frac(a*r**(n-1))}`]);

add('series','튀어나온 곳을 잘라 빈 곳에',[{k:'a',name:it('a')+'<sub>1</sub>',min:1,max:6,v:2},{k:'d',name:'공차 '+it('d'),min:0,max:3,v:2},{k:'n',name:it('n'),min:2,max:10,v:7},{k:'s',name:'고르게',min:0,max:100,step:5,v:35,show:v=>v+'%'}],function(K,{a,d,n,s},to){
  const{k,W,H}=K,N=to.n,f=i=>a+i*d,top=a+(n-1)*d,m=a+(N-1)*d/2,q=s/100,M=K.fit(-.2,n+.2,0,max(top,4),{pads:[16,26,K.small?16:58,28]}),g=1.3*k,R=(x,y0,y1,c,al=1)=>{const A=M(x,y0),B=M(x+1,y1);K.rect([A[0]+g,A[1]],[B[0]-g,B[1]],c,al)};
  K.line([M(-.2,0),M(n+.2,0)],'aux','line',{a:.8});for(let i=0;i<N;i++){R(i,0,min(f(i),m),'pale');if(f(i)<m-1e-6){const A=M(i,f(i)),B=M(i+1,m);K.box([A[0]+g+k,A[1]-k],[B[0]-g-k,B[1]+k],'hair','line',{dash:[4,4],a:.7})}}
  // 큰 항의 남는 조각이 짝이 되는 작은 항으로 간다
  const P=floor(N/2);for(let i=P-1;i>=0;i--){const j=N-1-i,h=f(j)-m;if(h<.01)continue;const z=ease(clamp(q*(1+.45*(P-1))-.45*i)),x=lerp(j,i,z),y=lerp(m,f(i),z)+sin(PI*z)*top*.12;R(x,y,y+h,'hot');const A=M(x,y),B=M(x+1,y+h);K.box([A[0]+g,A[1]],[B[0]-g,B[1]],'hair','bg')}
  K.line([M(0,m),M(n,m)],'main','alt',{dash:[7,6]});if(q>.98)K.box(M(0,0),M(N,m),'hero','line');if(!K.small){const x=M(n,0)[0]+14*k;K.line([[x-4*k,M(0,0)[1]],[x+4*k,M(0,0)[1]],[x,M(0,0)[1]],[x,M(0,m)[1]],[x-4*k,M(0,m)[1]],[x+4*k,M(0,m)[1]]],'aux','alt');num(K,+m.toFixed(1),x+(20)*k,M(0,m/2)[1],{c:'alt',size:19})}
  num(K,to.a,M(.5,0)[0],M(0,min(to.a,m))[1]+14*k,{size:16,a:min(1,M.u/(22*k))});K.sym('n = '+N,M(n/2,0)[0],M(0,0)[1]+15*k,{size:18,up:false});num(K,to.a+(N-1)*to.d,M(N-.5,0)[0],M(0,top)[1]-13*k,{size:17,a:to.d?1-clamp(q*6):0})
},({a,d,n})=>{const l=a+(n-1)*d;return[`S_{${n}}=\\frac{${n}(${a}+${l})}{2}=${n}\\times${(a+l)/2}=${n*(a+l)/2}`]});

add('induction','다음 조각을 붙여 보세요',[{k:'n',name:it('k'),min:1,max:8,v:3},{k:'s',name:'붙이기',min:0,max:100,step:5,v:40,show:v=>v+'%'}],function(K,{n,s},to){
  const{k,W,H}=K,q=1-s/100,N=to.n,gap=q*1.5,u=min(W-56*k,H-64*k)/(n+2.5),L=(n+1)*u,x0=W/2-(L+1.5*u)/2+10*k,y0=H/2+(L+1.5*u)/2,c=(x,y,col,o=0,a=1)=>K.rect([x0+(x+o)*u+k,y0-(y+o)*u-k],[x0+(x+1+o)*u-k,y0-(y+1+o)*u+k],col,a);
  // 지금까지 놓은 1, 3, 5, …
  for(let j=0;j<N;j++)for(let i=0;i<=j;i++){const col=j==0?'alt':j%2?'line':'pale';c(j,i,col);if(i<j)c(i,j,col)}for(let i=0;i<=N;i++){c(N,i,'hot',gap);if(i<N)c(i,N,'hot',gap)}
  const m=x0+N*u/2,y=y0+14*k;K.line([[x0+k,y0+6*k],[x0+N*u-k,y0+6*k]],'aux','line');K.sym('k',m,y+6*k,{size:20});K.line([[x0-6*k,y0-k],[x0-6*k,y0-N*u+k]],'aux','line');K.sym('k',x0-18*k,y0-N*u/2,{size:20});
  const p=[x0+(N+.5+gap)*u,y0-(N+.5+gap)*u];K.grab(p,(X,Y)=>({s:100-(((X-x0)/u+(y0-Y)/u)/2-N-.5)/1.5*100}));K.dot(p,'main','line');if(s>99)K.box([x0,y0],[x0+L,y0-L],'main','line');K.sym('2k+1',p[0]+(K.wide?44:-8)*k,p[1]-(K.wide?0:u/k*.5+11)*k,{c:'hot',size:20})
},({n,s})=>[`${n==1?'1':n==2?'1+3':n==3?'1+3+5':`1+3+\\cdots+${2*n-1}`}=${n}^2`,`${n}^2+(2\\cdot${n}+1)=${n+1}^2`]);
export default L;
