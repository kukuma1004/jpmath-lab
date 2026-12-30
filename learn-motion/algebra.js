// 대수 12개 단원의 장면
import {PI,TAU,sin,cos,abs,min,max,sqrt,floor,exp,log,hypot,atan2,clamp,ease,out,lerp,key,range,plot,seg,fade,go,mid,BACK} from './kit.js';
const S=[],add=(id,unit,title,dur,still,note,draw)=>S.push({id,subject:'algebra',unit,title,dur,still:still[0]??still,poster:still[1]??still,note,draw});
const lab=(K,s,x,y,o={})=>K.sym(s,x,y,{word:true,size:14,...o}),num=(K,s,x,y,o={})=>K.sym(s,x,y,{up:true,size:19,...o});
// 밑과 지수를 함께 쓴다
const sub=(K,b,i,x,y,{size=21,c='line',a=1,up=false}={})=>{K.sym(b,x-3*K.k,y,{size,c,a});K.sym(i,x+size*.36*K.k,y+size*.26*K.k,{size:size*.68,c,a,up:up||/\d/.test(i)})};
const pow=(K,b,e,x,y,{size=22,c='line',a=1}={})=>{const k=K.k,w=String(b).length*size*.25*k;num(K,String(b),x-size*.12*k,y,{size,c,a});num(K,String(e),x-size*.12*k+w+size*.2*k,y-size*.36*k,{size:size*.68,c,a})};

add('exponent','지수의 확장과 법칙','곱할수록 두 배씩',12.6,[10.8,10.8],'한 칸을 두 배로 늘리는 일을 세 번 하면 2³, 이어서 두 번 더 하면 2⁵이에요. 두 배로 늘린 횟수가 지수라서, 곱하면 지수끼리 더해져요.',function(K,t){
  // 2배씩 늘어나는 칸. 가로와 세로로 번갈아 접어 편다
  const D=this.dur,{k,W,H}=K,o=fade(t,D),T=[.9,2.2,3.5,5.7,7],sh=[[1,1],[2,1],[2,2],[4,2],[4,4],[8,4]],n=T.filter(x=>t>=x).length,u=min((W-44*k)/8,(H-(K.small?20:92)*k)/4),x0=W/2-4*u,y0=K.small?H/2-2*u:H*.5-2*u-20*k,g=1.4*k,box=(x,y,c,a=1)=>K.rect([x0+x*u+g,y0+y*u+g],[x0+(x+1)*u-g,y0+(y+1)*u-g],c,a);
  K.box([x0,y0],[x0+8*u,y0+4*u],'hair','line',{a:.35,dash:[4,5]});const al=n?o:1;box(0,0,'line');
  for(let j=0;j<n;j++){const[w,h]=sh[j],[w2]=sh[j+1],dx=w2>w?w:0,dy=w2>w?0:h,s=ease((t-T[j])/.85),hot=j>=3;for(let a=0;a<w;a++)for(let b=0;b<h;b++){box(a+dx*s,b+dy*s,s<1?'hot':hot?'hot':'line',al*(s>0?1:0))}}
  if(n>=3&&t>5.7)K.box([x0,y0],[x0+4*u,y0+2*u],'main','alt',{a:seg(t,5.7,6.2)*o});
  // 두 배로 늘린 횟수
  if(!K.small){const y=y0+4*u+22*k,dx=26*k;for(let j=0;j<5;j++){const p=[W/2+(j-2)*dx+(j>=3?7:-7)*k,y];j<n?K.dot(p,'main',j>=3?'hot':'line',{a:o,halo:null}):K.ring(p,4.6*k,'aux','line',.45)}const Y=y+27*k,a=seg(t,4.4,4.9)*o,b=seg(t,7.9,8.5)*o,e=seg(t,8.7,9.4)*o;pow(K,2,3,W/2-66*k,Y,{a});num(K,'×',W/2-37*k,Y,{a:b,size:20});pow(K,2,2,W/2-9*k,Y,{a:b,c:'hot'});num(K,'=',W/2+24*k,Y,{a:e,size:20});pow(K,2,5,W/2+56*k,Y,{a:e})}});

add('logarithm','로그의 뜻과 성질','곱셈이 길이 더하기로',13,[10.8,10.8],'1에서 2까지, 2에서 4까지처럼 두 배가 되는 걸음을 모두 같은 길이로 바꾼 자가 로그 눈금이에요. 이 자에서는 4의 길이 뒤에 8의 길이를 이으면 32에 닿아요. 곱셈이 길이의 덧셈이 된 거예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),s=go(t,D,[[0,0],[1.2,0],[4,1]]),l=22*k,w=W-46*k,P=v=>l+w*lerp((v-1)/31,log(v)/log(32),s),y=H*(K.wide?.66:.6),v=[1,2,4,8,16,32];
  K.line([[l-8*k,y],[l+w+8*k,y]],'main','line');for(let i=1;i<=32;i++){const big=v.includes(i),X=P(i);K.line([[X,y],[X,y+(big?16:8)*k]],big?'main':'hair','line',{a:big?1:.55,butt:true})}
  const sp=(P(2)-P(1))/k;for(const q of v){const a=q==1||q>=8?1:clamp((sp*(q==2?1:2)-13)/8);num(K,String(q),P(q),y+32*k,{size:21,a})}
  // 두 배마다 한 걸음
  const st=clamp(1-seg(t,5.3,5.9))+(1-o);for(let i=0;i<5;i++){const a=P(v[i]),b=P(v[i+1]),h=min((b-a)*.5,58*k);K.line(range(25,j=>[a+(b-a)*j/24,y-6*k-h*sin(PI*j/24)]),'main','alt',{a:min(1,st)*.95})}
  // 길이 이어 붙이기
  const a=seg(t,5.6,6.4)*o,b=seg(t,6.9,7.6)*o,mv=seg(t,7.6,8.9),h=(K.small?24:38)*k,Y=y-12*k-h;if(a>0)K.rect([P(1),Y],[lerp(P(1),P(4),a),Y+h],'hot');if(b>0){const L=P(8)-P(1),x=lerp(P(1),P(4),mv),yy=lerp(Y-h*1.45,Y,mv);K.rect([x,yy],[x+L*b,yy+h],'alt',.96);K.sym('8',x+L/2,yy+h/2+k,{up:true,size:23,c:'pale',a:b});}K.sym('4',(P(1)+P(4))/2,Y+h/2+k,{up:true,size:23,c:'pale',a});
  const e=seg(t,8.8,9.3)*o;K.line([[P(32),Y-6*k],[P(32),y]],'main','line',{a:e});K.pulse([P(32),y],(t-8.9)/.9);if(e>0)K.dot([P(32),y],'main','hot',{a:e});num(K,'4 × 8 = 32',W/2,Y-(K.wide?38:50)*k,{size:28,a:e})});

add('exponential','지수함수의 그래프','모두 한 점을 지난다',12.4,[9.4,9.4],'밑이 1보다 크면 오른쪽으로 갈수록 치솟고, 1보다 작으면 점점 0에 가까워져요. 밑을 어떻게 바꾸어도 a의 0제곱은 1이라서 모든 곡선이 (0, 1)을 지나요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),la=go(t,D,[[0,log(2)],[.6,log(2)],[2.4,log(3.2)],[3,log(3.2)],[5.6,0],[6,0],[8.4,-log(2.6)],[9.8,-log(2.6)]]),a=exp(la),M=K.fit(-3.1,3.1,-.75,5.6,{pads:[8,10,8,10]}),f=b=>x=>b**x;
  K.axis(M,0,.75);K.axisY(M,0,.75);for(const[b,at]of[[2,1],[3.2,2.6],[1,5.9],[1/2.6,8.5]]){const n=seg(t,at,at+.5)*o;if(n>0)K.fnIn(M,f(b),M.left,M.right,M.bottom,M.top,'aux','line',{a:.32*n})}
  K.fnIn(M,f(a),M.left,M.right,M.bottom,M.top,'hero',a>1.02?'hot':a<.98?'alt':'line');K.drop(M,1,min(a,M.top),0,'line',.9);K.dot(M(1,a),'main',a>1.02?'hot':a<.98?'alt':'line');K.dot(M(0,1),'hero','line');for(const at of[2.5,5.7,8.5])K.pulse(M(0,1),(t-at)/.9,'line');
  num(K,'1',M(0,1)[0]-15*k,M(0,1)[1]+(la>0?-13:16)*k,{a:clamp(abs(la)*8)});const p=M(1,a);num(K,'1',p[0],M(0,0)[1]+15*k,{size:17});K.sym('a',p[0]+16*k,p[1]+(a<1?-13:3)*k,{size:22,c:a>1.02?'hot':a<.98?'alt':'line'});num(K,'a = '+a.toFixed(1),W-16*k,H-17*k,{al:'right',size:18,a:.95})});

add('log_function','로그함수와 역함수','거꾸로 읽으면 뒤집힌다',12.6,[10.2,10.2],'지수함수에서 x와 y의 자리를 바꾼 것이 로그함수예요. 점 (p, q)가 (q, p)로 가니까 두 그래프는 직선 y=x에 대해 접으면 꼭 겹쳐요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),M=K.wide?K.fit(-3.4,4.6,-2.4,3.4,{eq:true,pads:[4,4,4,4]}):K.fit(-2.6,3.6,-2.9,3.9,{eq:true,pads:[4,4,4,4]}),q=t>D-BACK?1:seg(t,1,4.6),f=x=>2**x,top=M.top,al=t>D-BACK?o:1;
  K.axis(M,0,.7);K.axisY(M,0,.7);const a=max(M.left,M.bottom),b=min(M.right,M.top);K.line([M(a,a),M(b,b)],'aux','line',{dash:[5,6],a:.75});K.fnIn(M,f,M.left,3,M.bottom,top,'hero','line');
  // 곡선 전체를 y=x에 접는다
  const F=n=>([x,y])=>{const m=(x+y)/2,d=(x-y)/2;return M(m+d*cos(PI*n),m-d*cos(PI*n))},pts=plot(f,-4.5,log(M.right+1)/log(2),140);if(q>0&&q<1)K.line(pts.map(F(q)),'hero','hot',{a:.95});if(q>=1)K.line(pts.map(F(1)),'hero','hot',{a:al});
  // 짝이 되는 점
  const s=key([[5,-1.3],[7.6,1.45],[9,1]],t),e=seg(t,4.8,5.2)*al;if(e>0){const A=[s,f(s)],B=[f(s),s];K.line([M(...A),M(...B)],'main','alt',{a:e});const m=(s+f(s))/2,l=min(7,abs(M(...A)[0]-M(m,m)[0])/k*.8);K.right(M(m,m),[1,-1],[-1,-1],8,'alt',e);K.dot(M(...A),'hero','line',{a:e});K.dot(M(...B),'hero','hot',{a:e});K.dot(M(m,m),'aux','alt',{a:e})}
  else{K.dot(M(0,1),'main','line');}if(q>=1&&t<5)K.dot(M(1,0),'main','hot',{a:al*(1-e)});K.sym('y=x',M(b,b)[0]+(K.wide?24:-20)*k,M(b,b)[1]+(K.wide?20:44)*k,{size:17,a:.9})});

add('angle','일반각과 호도법','반지름을 둘레에 감으면',12.8,[10.6,10.6],'반지름과 길이가 같은 실을 원둘레에 감으면 그 각이 1라디안이에요. 반 바퀴를 채우려면 세 번하고 조금 더, 약 3.14번이 필요해요. 그 수가 π예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),R=min(W*.36,H*.60),c=[W/2,H*.5+R*.42],P=(a,r=R)=>[c[0]+r*cos(a),c[1]-r*sin(a)];
  K.line(range(61,i=>P(PI*i/60)),'main','line',{a:.45});K.line([P(PI),P(0)],'aux','line',{a:.7});
  const T=[.8,2.9,5],cs=['hot','alt','hot'];for(let j=0;j<4;j++){const a0=j,len=j<3?1:PI-3,t0=j<3?T[j]:7.1,z=t-t0;if(z<0)break;const w=j<3?seg(z,.55,1.7):seg(z,.2,.8),al=o;if(w>0||j==3){
      // 곧은 실이 끝에서부터 원둘레에 감긴다
      const L=len,b=j==3?w*L:w*L,arc=range(31,i=>P(a0+b*i/30)),e=P(a0+b),tan=[-sin(a0+b),-cos(a0+b)],rest=(j==3?0:L-b)*R;K.line([...arc,[e[0]+tan[0]*rest,e[1]+tan[1]*rest]],'hero',j==3?'line':cs[j],{a:al,butt:false})}
    else{const e=P(a0),q=seg(z,0,.5),tan=[-sin(a0),-cos(a0)];const p=mid(c,e,0),r=mid(e,[e[0],e[1]],0);// 반지름이 접점에서 일어선다
      const base=lerp(a0+PI,a0+PI/2,q);K.line([e,[e[0]+R*cos(base),e[1]-R*sin(base)]],'hero',cs[j],{a:al})}
    const f=j<3?seg(z,1.6,2):seg(z,.7,1.1);if(f>0){K.area([c,...range(21,i=>P(a0+len*i/20,R))],j%2?'alt':j==3?'line':'hot',.16*f*al);K.line([c,P(a0+len)],'main','line',{a:f*al});if(j<3){const p=P(a0+.5,R*.58);num(K,String(j+1),p[0],p[1],{size:22,a:f*al})}}}
  K.line([c,P(0)],'main','line');K.dot(c,'main','line');K.dot(P(0),'main','line');for(let j=1;j<4;j++)if(t>T[j-1]+1.7)K.dot(P(j),'main','line',{a:o});const e=seg(t,8,8.6)*o;K.dot(P(PI),'main','line');K.pulse(P(PI),(t-7.9)/.9);num(K,'3.14… = π',c[0],c[1]+27*k,{size:23,a:e});lab(K,'반지름',(c[0]+P(0)[0])/2,c[1]+17*k,{a:(1-seg(t,7.4,7.9))+(1-o)})});

add('trig','삼각함수와 단위원','한 점의 두 그림자',13,[3.75,3.75],'원 위의 점에서 가로축으로 내린 자리가 cos, 세로축으로 옮긴 자리가 sin이에요. 점이 왼쪽으로 가면 cos이 음수, 아래로 가면 sin이 음수가 돼요. 원을 벗어나지 않으니 둘 다 −1과 1 사이예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),z=clamp((t-.6)/9.8),e=.08,q=(z<e?z*z/2/e:z>1-e?1-e-(1-z)**2/2/e:z-e/2)/(1-e),th=.45+TAU*q,R=min(W*.33,H*.34),c=[W/2-(K.wide?0:4*k),H/2],x=cos(th),y=sin(th),P=[c[0]+R*x,c[1]-R*y],gy=c[0]-R-(K.wide?44:20)*k,gx=c[1]+R+(K.wide?20:44)*k;
  K.area(range(73,i=>[c[0]+R*cos(i/72*TAU),c[1]+R*sin(i/72*TAU)]),'soft',.7);K.line([[c[0]-R-10*k,c[1]],[c[0]+R+10*k,c[1]]],'aux','line',{a:.55});K.line([[c[0],c[1]-R-10*k],[c[0],c[1]+R+10*k]],'aux','line',{a:.55});K.ring(c,R,'main','line');
  // 그림자가 떨어지는 두 축
  K.line([[c[0]-R,gx],[c[0]+R,gx]],'main','line',{a:.45});K.line([[gy,c[1]-R],[gy,c[1]+R]],'main','line',{a:.45});K.line([[c[0],gx-5*k],[c[0],gx+5*k]],'aux','line');K.line([[gy-5*k,c[1]],[gy+5*k,c[1]]],'aux','line');
  K.line([P,[P[0],gx]],'hair','line',{dash:[4,5],a:.8});K.line([P,[gy,P[1]]],'hair','line',{dash:[4,5],a:.8});const cx=x>=0?'hot':'alt',cy=y>=0?'hot':'alt';
  K.bar([c[0],c[1]],[P[0],c[1]],cx);K.bar([P[0],c[1]],P,cy);K.bar([c[0],gx],[P[0],gx],cx);K.bar([gy,c[1]],[gy,P[1]],cy);K.line([c,P],'main','line');const r=R*.24,tt=th%TAU;K.line(range(41,i=>[c[0]+r*cos(tt*i/40),c[1]-r*sin(tt*i/40)]),'aux','line');
  K.dot(c,'aux','line');K.dot([P[0],gx],'main',cx);K.dot([gy,P[1]],'main',cy);K.dot(P,'hero','line');num(K,'cos',c[0]+R+24*k,gx,{size:19});num(K,'sin',gy+(K.wide?0:4*k),c[1]-R-15*k,{size:19});const m=tt/2;K.sym('θ',c[0]+r*1.7*cos(m),c[1]-r*1.7*sin(m),{size:19});});

add('trig_graph','삼각함수의 그래프','회전이 파도가 되는 순간',14.6,12.6,'원 위를 도는 점의 높이만 옆으로 옮겨 적으면 사인 곡선이 돼요. 한 바퀴를 돌면 점이 제자리로 오니까 같은 모양이 2π마다 되풀이돼요.',function(K,t){const D=this.dur,{W,H,k}=K,o=fade(t,D),T0=.7,T1=9.7,z=clamp((t-T0)/(T1-T0)),e=.09,th=2*TAU*(z<e?z*z/2/e:z>1-e?1-e-(1-z)**2/2/e:z-e/2)/(1-e),ret=t>D-BACK?1-o:0;
    const wide=K.wide,R=wide?min(H*.34,W*.165):min(W*.25,H*.2),c=wide?[24*k+R,H*.5]:[W/2,24*k+R],x0=wide?c[0]+R+26*k:18*k,x1=W-34*k,y0=wide?H*.5:H-28*k-R,X=q=>x0+q/(2*TAU)*(x1-x0),Y=s=>y0-s*R;
    const P=[c[0]+R*cos(th),c[1]-R*sin(th)],F=[P[0],c[1]],pen=[X(th),Y(sin(th))];
    K.area(range(73,i=>[c[0]+R*cos(i/72*TAU),c[1]+R*sin(i/72*TAU)]),'soft',.7);K.line([[c[0]-R-9*k,c[1]],[wide?W-10*k:c[0]+R+9*k,c[1]]],'aux','line',{a:.6});if(!wide)K.line([[x0-8*k,y0],[W-10*k,y0]],'aux','line',{a:.6});
    K.ring(c,R,'main','line');
    for(let i=1;i<=4;i++){K.line([[X(i*PI),y0-4*k],[X(i*PI),y0+4*k]],'aux','line',{a:.7});if(i%2==0){K.sym(i==2?'2π':'4π',X(i*PI)+17*k,y0+17*k,{up:true,size:17})}}
    // 처음 한 바퀴의 모양을 다음 자리로 옮겨 보면 꼭 겹친다
    const g=seg(t,10.2,11.9);
    if(th>.01)K.line(plot(sin,0,th,170).map(([q,s])=>[X(q),Y(s)]),'hero','line',{a:o});
    if(t>10&&o>0){const q=seg(t,10,10.3)*o;K.line(plot(sin,0,TAU,110).map(([x,s])=>[X(x+TAU*g),Y(s)]),'hero','hot',{a:q});K.line([[X(TAU*g),y0+R+11*k],[X(TAU*(1+g)),y0+R+11*k]],'aux','hot',{a:q});for(const j of[0,1])K.line([[X(TAU*(g+j)),y0+R+7*k],[X(TAU*(g+j)),y0+R+15*k]],'aux','hot',{a:q})}
    // 각만큼 지나온 호와 높이
    const turn=th%TAU,ar=R*.27;if(turn>.03)K.line(range(41,i=>[c[0]+ar*cos(turn*i/40),c[1]-ar*sin(turn*i/40)]),'main','alt',{a:o});
    K.line([c,P],'main','line');const live=1-seg(t,T1,T1+.5);
    if(wide){if(live>0)K.line([P,pen],'hair','hot',{dash:[4,5],a:.9*live*o})}
    if(abs(P[1]-F[1])>1){K.line([F,P],'hero','hot');K.line([[pen[0],y0],pen],'hero','hot',{a:live*o})}
    for(const[q,at]of[[PI/2,1],[1.5*PI,-1]]){const tt=T0+(T1-T0)*(e/2+q/(2*TAU)*(1-e));K.pulse([X(q),Y(at)],(t-tt)/.9)}
    K.dot(c,'aux','line');K.dot(P,'hero','hot');K.dot(pen,'main','hot',{a:live*o*seg(t,.05,.6)});
    K.sym('θ',c[0]+ar*1.75*cos(max(.35,min(turn,TAU)/2)),c[1]-ar*1.75*sin(max(.35,min(turn,TAU)/2)),{c:'alt',a:o*clamp((turn-.2)*6),size:19})});

add('cosine_law','사인법칙과 코사인법칙','각이 벌어지면 마주 보는 변도',12.8,[10.2,10.2],'두 변의 길이는 그대로 두고 사이의 각만 벌려요. 직각일 때 c²은 a²+b²과 꼭 같고, 각이 작으면 짧고 크면 길어요. 그 차이를 채우는 것이 −2ab cos C예요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),C=go(t,D,[[0,.75],[.7,.75],[3.6,PI/2],[4.8,PI/2],[7.4,2.25]]),a=2.6,b=2,c2=a*a+b*b-2*a*b*cos(C),sum=a*a+b*b,wide=K.wide,bh=wide?0:0,M=K.fit(-1.5,2.85,-.35,2.2,{eq:true,box:[0,0,W,H*(K.small?.70:.66)],pads:[20,22,20,wide?12:6]}),O=M(0,0),A=M(a,0),B=M(b*cos(C),b*sin(C)),c=abs(C-PI/2)<.02?'line':C<PI/2?'alt':'hot';
  K.line(range(61,i=>M(b*cos(PI*i/60),b*sin(PI*i/60))),'hair','line',{a:.5});K.area([O,A,B],'soft',.8);K.line([O,A],'main','line');K.line([O,B],'main','line');K.line([A,B],'hero',c);if(c=='line')K.right(O,[1,0],[0,-1],13,'line');else K.line(range(31,i=>M(.36*cos(C*i/30),.36*sin(C*i/30))),'main',c);K.pulse(O,(t-3.6)/.9,'line');
  K.dot(O,'main','line');K.dot(A,'main','line');K.dot(B,'hero',c);const m=(p,q)=>mid(p,q,.5),ab=m(A,B);K.sym('a',m(O,A)[0],O[1]+15*k);K.sym('b',m(O,B)[0]-14*k*sin(C),m(O,B)[1]-13*k*cos(C)*(C>PI/2?1:1)+(C>PI/2?-0:-0)*k);{const l=hypot(A[0]-B[0],A[1]-B[1]);K.sym('c',ab[0]-(B[1]-A[1])/l*15*k,ab[1]+(B[0]-A[0])/l*15*k,{c})}
  // 제곱끼리 길이로 견준다
  const x0=(K.small?14:78)*k,u=(W-x0-18*k)/19.2,y1=H*(K.small?.82:.79),y2=H*(K.small?.93:.91),h=(K.small?9:15);K.line([[x0,y1],[x0+a*a*u,y1]],h,'line',{butt:true,a:.95});K.line([[x0+a*a*u+1.5*k,y1],[x0+sum*u,y1]],h,'deep',{butt:true});K.line([[x0,y2],[x0+c2*u,y2]],h,c=='line'?'line':c,{butt:true});K.line([[x0+sum*u,y1-13*k],[x0+sum*u,y2+13*k]],'aux','line',{dash:[4,4]});num(K,'a²+b²',x0-10*k,y1+k,{al:'right',size:0});const tx=(s,y,cc)=>{let x=x0-10*k;for(const[z,e]of s.reverse()){if(e){num(K,'2',x,y-6*k,{al:'right',size:12,c:cc});x-=7*k}K.sym(z,x,y,{al:'right',size:19,c:cc,up:z=='+'});x-=(z=='+'?15:10.5)*k}};tx([['a',1],['+',0],['b',1]],y1,'line');tx([['c',1]],y2,c)});

add('arithmetic','등차수열','같은 만큼씩 오르는 점',13,[11.2,11.2],'항마다 똑같은 만큼 d를 더하면 꼭대기 점들이 한 직선 위에 놓여요. d가 커지면 가파르게 오르고, d가 음수이면 내려가요. 그래서 등차수열은 일차함수와 닮았어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),n=7,d=go(t,D,[[0,.85],[5,.85],[6.4,1.3],[7,1.3],[8.6,-.24],[9.3,-.24],[10.6,.85]]),a1=2,M=K.fit(.3,7.7,0,10.3,{pads:[10,14,10,K.small?10:28]}),T=i=>.4+i*.62;
  K.line([M(.3,0),M(7.7,0)],'aux','line',{a:.75});for(let i=0;i<n;i++){const s=clamp((t-T(i))/.5);if(s<=0)break;const v=a1+d*i,g=out(s),al=i?o:1,w=.34;const pv=i?a1+d*(i-1):0;K.rect(M(i+1-w,0),M(i+1+w,i?min(pv,v):v*g),'pale',al);if(i){K.rect(M(i+1-w,min(pv,pv+d*g)),M(i+1+w,max(pv,pv+d*g)),d<0?'alt':'hot',al*(d<0?.8:1))}}
  const e=seg(t,4.6,5.4)*o;if(e>0)K.line([M(.45,a1+d*-.55),M(lerp(.45,7.6,e),a1+d*(lerp(.45,7.6,e)-1))],'main','line');for(let i=0;i<n;i++){const s=seg(t,T(i)+.3,T(i)+.6);if(s>0)K.dot(M(i+1,a1+d*i),'main','line',{a:i?o:1,scale:max(.01,s)})}
  for(let i=1;i<n;i++){const s=seg(t,T(i)+.2,T(i)+.6);K.level(M,a1+d*(i-1),i+.34,i+.66,'line',.9*s*o)}K.sym('d',M(7.34,0)[0]+8*k,M(0,a1+d*5.5)[1],{c:d<0?'alt':'hot',size:21,a:seg(t,T(6)+.4,T(6)+.9)*o});for(let i=0;i<n;i++)num(K,String(i+1),M(i+1,0)[0],M(0,0)[1]+15*k,{size:16,a:i?seg(t,T(i),T(i)+.3)*o:1})});

add('geometric','등비수열','같은 비로 커지는 정사각형',12.6,[4.85,4.85],'다음 정사각형의 한 변은 늘 앞 변의 r배예요. 그래서 꼭짓점들이 한 직선 위에 줄지어 서고, 모양은 그대로인 채 커져요. r가 1보다 작으면 점점 줄어들어요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),r=go(t,D,[[0,1.5],[5,1.5],[7.6,1],[8,1],[10,.72]]),n=6,len=range(n,i=>r**i),tot=len.reduce((a,b)=>a+b),big=max(...len),l=20*k,w=W-40*k,u=min(w/tot,(H-(K.small?20:52)*k)/big),x0=(W-tot*u)/2,y0=K.small?H-10*k:H-(H-big*u)/2+10*k-(K.wide?0:0),T=i=>.4+i*.6;let x=x0;
  const base=min(y0,H-24*k);K.line([[l*.6,base],[W-l*.6,base]],'aux','line',{a:.75});const tops=[];for(let i=0;i<n;i++){const s=len[i]*u,g=out((t-T(i))/.55),al=i?o:1;if(t>T(i)){const p=i?lerp(len[i-1]*u,s,g):s*g,x1=i?lerp(x-len[i-1]*u,x,g):x;K.rect([x1+k,base-p],[x1+p-k,base],i%2?'hot':'pale',al);tops.push([x1,base-p])}x+=s}
  // 왼쪽 위 꼭짓점이 놓이는 직선
  const e=seg(t,3.9,4.7)*o;if(e>0&&tops.length==n){const a=tops[0],b=tops[n-1],p=q=>[lerp(a[0],b[0],q),lerp(a[1],b[1],q)];K.line([p(-.05),p(lerp(-.05,1.05,e))],'main','line');for(const q of tops)K.dot(q,'main','line',{a:e})}
  num(K,'r = '+r.toFixed(1),16*k,24*k,{al:'left',size:20,a:.95,c:r>1.02?'hot':r<.98?'alt':'line'})});

add('series','수열의 합','뒤집어 붙이면 직사각형',12.8,[10.4,10.4],'들쭉날쭉한 막대를 하나 더 만들어 뒤집어 얹으면 모든 줄의 높이가 첫째항과 끝항의 합으로 같아져요. 넓이는 개수 곱하기 그 높이이고, 우리가 구하는 합은 그 절반이에요.',function(K,t){
  const D=this.dur,{k,W,H}=K,o=fade(t,D),A=[2,3.2,4.4,5.6,6.8,8,9.2],n=7,s=A[0]+A[6],M=K.fit(-.5,7.5,0,s+.2,{pads:[18,14,K.small?18:66,K.small?10:30]}),rv=seg(t,3.8,5.6),dn=seg(t,5.7,7.2),g=1.2*k,al=o;
  K.line([M(-.4,0),M(7.4,0)],'aux','line',{a:.75});for(let i=0;i<n;i++){const z=i?out((t-.3-i*.25)/.5)*o:1;if(z>0){const p=M(i,0),q=M(i+1,A[i]*z);K.rect([p[0]+g,p[1]],[q[0]-g,q[1]],'pale')}}
  if(t>2.5&&al>0){const a=seg(t,2.6,3.2)*al;for(let i=0;i<n;i++){// 사본의 i번째 막대가 반대쪽 자리로 간다
      const j=n-1-i,x=lerp(i,j,rv),lift=sin(PI*rv)*(i<j?1:-.0)*.0,b=lerp(0,A[j],dn),h=A[i],from=rv>=1?b:0;const top=t<5.7?0:b,p=M(x,top),q=M(x+1,top+h);K.rect([p[0]+g,p[1]],[q[0]-g,q[1]],'hot',a*(t<5.7?.62:lerp(.62,1,dn)))}}
  const e=seg(t,7.3,8)*o;K.box(M(0,0),M(7,s),'hero','line',{a:e});const q=M(7,s/2);for(const z of[0,s])K.line([[M(7,0)[0]+9*k,M(0,z)[1]],[M(7,0)[0]+17*k,M(0,z)[1]]],'aux','line',{a:e*!K.small});if(!K.small)K.line([[q[0]+13*k,M(0,0)[1]],[q[0]+13*k,M(0,s)[1]]],'aux','line',{a:e});sub(K,'a','1',q[0]+31*k,q[1]-23*k,{a:e});num(K,'+',q[0]+33*k,q[1],{a:e});sub(K,'a','n',q[0]+31*k,q[1]+22*k,{a:e});K.sym('n',M(3.5,0)[0],M(0,0)[1]+16*k,{a:e});const w=M.u>34*k?1:.8;sub(K,'a','1',M(.5,0)[0],M(0,1)[1],{size:19*w});sub(K,'a','n',M(6.5,0)[0],M(0,4.4)[1],{size:19*w,a:seg(t,2,2.4)*o})});

add('induction','수학적 귀납법','하나가 넘어지면 다음도',12.6,[5,2.2],'첫 번째가 넘어지고, 하나가 넘어질 때마다 다음도 넘어진다면 모두 넘어져요. 중간에 하나만 빠져도 거기서 멈춰요. 그래서 두 가지를 모두 확인해야 해요.',function(K,t){
  const D=this.dur,{k,W,H}=K,n=9,r=t<6.6?0:1,z=r?t-6.6:t,o=fade(t,D),gone=5,l=30*k,gap=(W-l-12*k)/(n-1+.32+1.75),h=gap*1.75,th=gap*.3,y=H/2+h*.62,go0=.7,st=.35,back=r?1-o:0,pre=r?0:seg(t,6.05,6.55);
  // 앞의 것이 닿는 순간 다음 것이 넘어가기 시작한다. 하나가 빠지면 그 뒤는 그대로 서 있다
  // 저마다 넘어지되, 앞의 토막을 뚫지 못하고 그 면에 기댄다
  const A=Array(n).fill(0);for(let i=n-1;i>=0;i--){if(r&&i>=gone)continue;const q=clamp((z-go0-i*st)/.62),free=q*q*PI/2,b=i+1<n?A[i+1]:0,cut=a=>{const x=th+h*sin(a)-gap-th,yy=h*cos(a);return x*cos(b)-yy*sin(b)>-th};let a=free;if(i<n-1&&!(r&&i==gone-1)&&cut(a)){let lo=0,hi=a;for(let m=0;m<24;m++){const c=(lo+hi)/2;cut(c)?hi=c:lo=c}a=lo}A[i]=a}
  const lean=i=>A[i]*(1-pre)*(1-back);
  K.line([[8*k,y],[W-8*k,y]],'aux','line',{a:.8});for(let i=n-1;i>=0;i--){const x=l+i*gap;if(r&&i==gone){const m=max(back,1-seg(t,6.6,7));K.box([x,y-h],[x+th,y],'aux','line',{dash:[4,4],a:.8*(1-m)});K.rect([x,y-h],[x+th,y],'line',m);continue}
    const a=lean(i),c=cos(a),s=sin(a),R=(u,v)=>[x+th+u*c+v*s,y+u*s-v*c],f=clamp(a/.12);const P=[R(-th,0),R(0,0),R(0,h),R(-th,h)];K.area(P,'line');K.area(P,i?'hot':'alt',f);K.line(P,'hair','bg',{close:true})}
  const push=clamp((z-.1)/.6);if(push>0&&push<1)K.arrow([l-24*k,y-h*.84],[l-3*k-(1-out(push))*10*k,y-h*.84],'main','alt',{a:sin(PI*push)});
  for(const i of[0,1,2])num(K,String(i+1),l+i*gap+th/2,y+19*k,{size:18});K.sym('n',l+4*gap+th/2,y+19*k,{size:19});K.sym('n+1',l+5*gap+th/2,y+19*k,{size:19,c:r?'hot':'line'})});

export default S;
