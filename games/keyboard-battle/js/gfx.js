// 공연장: 어두운 무대, 조명, 노트, 건반과 드럼 세트, 라이벌 별. 모두 코드로 만든 모양이다
import * as T from 'three';
import {EffectComposer} from '../lib/postprocessing/EffectComposer.js';
import {RenderPass} from '../lib/postprocessing/RenderPass.js';
import {ShaderPass} from '../lib/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from '../lib/postprocessing/UnrealBloomPass.js';
import {mergeGeometries} from '../lib/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from '../lib/geometries/RoundedBoxGeometry.js';
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u,sm=u=>{u=clamp(u);return u*u*(3-2*u)};
export const SPEED=19,LEN=38;
let LC=['#19e3ff','#ff3f8e','#ff3f8e','#19e3ff'].map(C),DC=['#ffc247','#ff4a3d','#a05bff','#ffc247'].map(C),GOLD=C('#ffd45e'),WHITE=C('#ffffff');
const lx=l=>l-1.5;

export function createGfx(canvas){
  const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false});
  R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.autoClear=true;R.setClearColor(0x020206,1);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,140);
  const U={t:{value:0},beat:{value:0},en:{value:.2},hot:{value:0},flash:{value:0},hz:{value:.5},asp:{value:1},kind:{value:0},cA:{value:C('#19e3ff')},cB:{value:C('#ff3f8e')},cG:{value:C('#ffc368')},kC:{value:V(.03,.22,.42)},kP:{value:V(.55,.05,.28)},kG:{value:V(.95,.16,.03)},fog:{value:0},evil:{value:0},press:{value:new T.Vector4()},drum:{value:0},burst:{value:new T.Vector4()}};
  const add=(m,p=scene)=>(p.add(m),m);
  const shader=(vs,fs,o={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...(o.uniforms||{})},transparent:true,depthWrite:false,blending:T.AdditiveBlending,...o,uniforms:{...U,...(o.uniforms||{})}});
  const NOISE=`float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}`;

  // ---------- 금속에 비치는 조명 ----------
  {const e=new T.Scene();const bx=(c,k,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:C(c).multiplyScalar(k)}));m.position.set(x,y,z);e.add(m)};
    bx('#0a0a14',1,0,-6,0,30,.1,30);bx('#19e3ff',9,-8,3,-2,.4,7,3);bx('#ff3f8e',9,8,3,-2,.4,7,3);bx('#fff3d8',14,0,8,2,7,.3,1.2);bx('#fff3d8',7,-3,6,-7,1,.3,1);bx('#a05bff',6,3,5,-8,4,1,.3);bx('#ffffff',4,0,1.5,9,8,.7,.3);
    const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(e,.03).texture;scene.environmentIntensity=.75;}
  const key=add(new T.PointLight('#fff1d6',15,13,1.7));key.position.set(0,5.4,1.6);
  const hitL=add(new T.PointLight('#ffffff',0,9,1.4));hitL.position.set(0,1.6,.8);

  // ---------- 뒤쪽: 영상 벽과 안개 ----------
  const back=add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,
    fragmentShader:`varying vec2 v;uniform float t,beat,en,hot,flash,hz,asp,evil,kind;uniform vec3 cA,cB,cG,kC,kP,kG;${NOISE}
    void main(){vec2 p=vec2(v.x*asp,v.y-hz);float r=length(p),a=atan(p.y,p.x);vec3 cool=kC,pink=kP,gold=kG;
      vec3 c=vec3(.004,.004,.012);
      // 별에서 퍼지는 빛살
      float ray=pow(max(0.,.5+.5*sin(a*9.+t*.35)),6.)*.5+pow(max(0.,.5+.5*sin(a*17.-t*.5+2.)),10.)*.5;
      vec3 tint=mix(mix(cool,pink,.5+.5*sin(a*2.+t*.3)),gold,hot*.55);tint=mix(tint,vec3(.75,.02,.05),evil*.8);
      c+=tint*ray*exp(-r*2.3)*(.22+en*.62)*(.6+beat*.7);
      c+=tint*exp(-r*4.6)*(.45+en*.55+beat*.4);
      // 소리 막대 벽
      if(v.y>hz-.02&&kind<.5){float x=abs(p.x)*13.,i=floor(x),f=abs(fract(x)-.5);float tall=(.03+.34*en*pow(max(0.,h1(i*3.1+floor(t*11.7)*.37)),1.6)*(.5+.6*beat)+.05*sin(i*.7+t*3.))*smoothstep(.05,.5,abs(p.x));
        float y=p.y,seg=step(.25,fract(y*46.));float on=step(y,tall)*step(f,.36)*seg*step(0.,y);
        c+=on*mix(vec3(.05,.55,.9),vec3(1.,.12,.45),clamp(y*4.,0.,1.))*(.22+.5*en)*mix(1.,.6,hot);}
      // 달밤과 겹겹의 산
      if(kind>.5&&kind<1.5){vec2 m=p-vec2(0.,.40*(1.-hz));float md=length(m),R=.30*(1.-hz)+.02;c+=vec3(1.,.78,.42)*(smoothstep(R,R-.012,md)*(.20+.10*fb(m*14.))+exp(-max(md-R,0.)*7.)*.16)*(.75+.35*beat);
        for(int i=0;i<3;i++){float k=float(i),y=.20-k*.065+.10*(fb(vec2(p.x*(1.5+k*.9)+k*9.,k*3.))-.45)+.05*abs(p.x);y*=(1.-hz)*1.25;float in1=smoothstep(y+.004,y-.004,p.y);vec3 mc=mix(vec3(.035,.03,.10),vec3(.008,.006,.02),k*.5);c=mix(c,mc+vec3(.35,.10,.05)*exp(-abs(p.y-y)*70.)*(.35+.5*en*beat)+kP*.5*exp(-abs(p.y)*16.),in1*smoothstep(-.16,.02,p.y));}}
      // 산속 동굴: 위아래 바위와 빛나는 틈
      if(kind>1.5&&kind<2.5){float up=1.-hz;float a1=abs(p.x);float tooth=up*(.98-.10*a1)-up*(.30*pow(abs(fract(p.x*2.3+.13)-.5)*2.,3.)*h1(floor(p.x*2.3+.13))+.16*fb(vec2(p.x*5.,1.)));float side=.42*asp+.25-.30*fb(vec2(p.y*3.+4.,sign(p.x)*3.))-p.y*.22;
        float rock=max(smoothstep(tooth-.006,tooth+.006,p.y),smoothstep(side-.006,side+.006,a1)*step(0.,p.y));float cr=fb(p*7.+3.);float vein=exp(-abs(cr-.5)*46.);c=mix(c,vec3(.010,.013,.018)+mix(cA,cG,smoothstep(.3,.8,fb(p*1.7)))*vein*(.10+.55*en*beat+.12*en),rock);
        c+=mix(kC,kG,hot)*exp(-abs(p.y)*9.)*(.35+.5*en);}
      // 번개 치는 밤 구름과 도시
      if(kind>2.5&&kind<3.5){float up=1.-hz,q=p.y/up,cl=fb(vec2(p.x*1.7+t*.03,q*2.6-t*.02)),fl=step(.80,h1(floor(t*2.7)))*exp(-fract(t*2.7)*5.)*(.35+.65*en);
        c+=mix(vec3(.03,.035,.10),kP*.5,.35*cl)*smoothstep(.28,.75,cl)*smoothstep(-.05,.5,q)*(.8+fl*5.);
        float bx=(h1(floor(t*2.7)+3.)-.5)*1.7*asp,z0=bx+(ns(vec2(q*7.,floor(t*2.7)))-.5)*.34+(ns(vec2(q*23.,2.+floor(t*2.7)))-.5)*.09;c+=vec3(.75,.8,1.)*fl*(exp(-abs(p.x-z0)*150.)*1.6+exp(-abs(p.x-z0)*16.)*.22)*step(.02,q);
        float bi=floor(p.x*9.),bh=(.05+.17*h1(bi+4.))*smoothstep(.10,.55,abs(p.x))*up,ib=step(p.y,bh)*step(0.,p.y);vec2 w=vec2(fract(p.x*9.)*4.,p.y*70.);float on=step(.62,h2(floor(w)+bi*7.))*step(.25,fract(w.x))*step(.35,fract(w.y));c=mix(c,vec3(.006,.006,.018)+on*mix(kG,cA,h1(bi))*(.20+.35*beat*en),ib);}
      // 오락실: 줄무늬 해와 네모난 산, 떠다니는 네모
      if(kind>3.5&&kind<4.5){float up=1.-hz;vec2 m=p-vec2(0.,.30*up);float md=length(m),R=.40*up;float st=step(.28+.5*clamp((-m.y/R)*.5+.4,0.,1.),fract((m.y/R)*7.+t*.25)+step(0.,m.y));c+=mix(kP,kG*1.2,clamp(m.y/R*.5+.5,0.,1.))*smoothstep(R,R-.008,md)*st*(.55+.35*beat)+kP*exp(-max(md-R,0.)*6.)*.25;
        float px=floor(p.x*16.),h=floor((.05+.20*h1(px*1.7+2.))*smoothstep(.05,.7,abs(p.x))*up*32.)/32.;float inn=step(p.y,h)*step(0.,p.y);c=mix(c,vec3(.006,.008,.03)+cA*(step(h-.012,p.y)*.9+.10*step(.86,fract(p.y*32.)))*(.4+.6*beat*en),inn);
        vec2 g4=vec2(p.x*9.,p.y*9.-t*.35),i4=floor(g4),f4=abs(fract(g4)-.5);float o4=step(.90,h2(i4))*step(max(f4.x,f4.y),.16)*step(.04,max(f4.x,f4.y)-.05)*step(h,p.y);c+=mix(cA,cB,h2(i4+3.))*o4*(.35+.65*beat*en);}
      // 폭풍 치는 바다와 비
      if(kind>4.5&&kind<5.5){float up=1.-hz,q=p.y/up,cl=fb(vec2(p.x*1.3-t*.07,q*2.2+t*.03)+fb(p*2.+t*.05)*.6),fl=step(.86,h1(floor(t*2.1)))*exp(-fract(t*2.1)*5.)*(.4+.6*en);c+=mix(vec3(.01,.03,.05),kC*.9,cl)*smoothstep(.30,.85,cl)*smoothstep(-.05,.4,q)*(.9+fl*4.);
        for(int i=0;i<3;i++){float k=float(i),y=(.17-k*.055)*up*(.6+.9*abs(p.x))*(.75+.5*ns(vec2(p.x*(3.+k)+t*(.5+.3*k)*(k-.5>0.?1.:-1.),k*5.)))+.012*sin(p.x*22.+t*2.+k*2.);float in1=smoothstep(y+.003,y-.003,p.y)*step(0.,p.y);c=mix(c,vec3(.004,.012,.022)*(1.+k)+kC*.22*exp(-abs(p.y-y)*26.)*(.5+beat*en)+vec3(.6,.85,.9)*exp(-abs(p.y-y)*180.)*(.25+.35*en),in1);}
        vec2 r5=vec2(p.x*46.+p.y*9.,p.y*2.6+t*3.4);float dr=step(.93,h2(floor(r5)))*exp(-abs(fract(r5.x)-.5)*9.)*smoothstep(0.,.5,fract(r5.y))*smoothstep(1.,.6,fract(r5.y));c+=vec3(.45,.65,.75)*dr*(.10+.16*en)*step(-.02,p.y);}
      // 해 지는 바닷가 카니발: 관람차와 알전구
      if(kind>5.5){float up=1.-hz,q=p.y/up;c+=mix(kG*.55,kP*.35,clamp(q*1.4,0.,1.))*exp(-max(q,0.)*1.7)*(.30+.12*beat);vec2 w=p-vec2(-.30*asp-.04,.30*up);float r=length(w),R=.26*up,an=atan(w.y,w.x)+t*.18;float sp6=abs(fract(an*1.90986)-.5)/1.90986*r;
        c+=cG*(exp(-abs(r-R)*160.)*.7+exp(-abs(r-R*.86)*200.)*.35+exp(-sp6*210.)*step(r,R)*.35)*(.4+.5*beat*en);vec2 pa=vec2(fract(an*1.90986+.5)-.5,r-R*1.02);float bl=smoothstep(.022*up,.012*up,length(vec2(pa.x/1.90986*r,pa.y)));c+=mix(cA,cB,step(.5,fract(floor(an*1.90986+.5)*.5)))*bl*(.7+.8*beat*en);
        for(int i=0;i<2;i++){float k=float(i),x=p.x*(1.6-k*.4)+k*.4,sg=fract(x)-.5,y=(.80-k*.16)*up+sg*sg*.42*up;c+=vec3(.25,.16,.08)*exp(-abs(p.y-y)*300.)*.6;float bx=abs(fract(x*9.)-.5)/9./(1.6-k*.4);float id=floor(x*9.);c+=mix(mix(cA,cB,step(.33,fract(id*.334+.01))),cG,step(.66,fract(id*.334+.01)))*exp(-length(vec2(bx,p.y-y+.008))*95.)*1.5*(.45+.55*step(.5,fract(id*.5+floor(t*2.2)*.5))+.3*beat);}
        float hh=(.03+.05*fb(vec2(p.x*4.,2.)))*up*smoothstep(.02,.3,abs(p.x));c=mix(c,vec3(.02,.006,.012),step(p.y,hh)*step(0.,p.y));}
      // 연기
      float s=fb(vec2(p.x*1.6+t*.05,p.y*2.4-t*.09));c+=tint*s*s*.14*(.4+en*.7)*smoothstep(-.9,.3,v.y);
      // 먼 별빛
      vec2 g=vec2(p.x,p.y)*26.;vec2 gi=floor(g);float q=h2(gi);c+=step(.965,q)*smoothstep(.22,.0,length(fract(g)-.5))*step(.5,abs(kind-2.))*step(kind,4.5)*(.25+.5*sin(t*3.+q*90.))*step(0.,p.y)*vec3(.7,.8,1.)*.6;
      c+=flash*vec3(1.,.62,.3)*.30*exp(-r*1.5);
      gl_FragColor=vec4(c,1.);}`})));back.frustumCulled=false;back.renderOrder=-10;

  // ---------- 바닥 길 ----------
  const HALF=2.04,floor=add(new T.Mesh(new T.PlaneGeometry(HALF*2,LEN+3.4).rotateX(-Math.PI/2).translate(0,0,-LEN/2+1.7),shader(`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    `varying vec3 w;uniform float t,beat,en,hot,evil,drum;uniform vec3 cA,cB,cG;uniform vec4 press,burst;
    void main(){float x=w.x+2.,z=-w.z;float l=floor(clamp(x,0.,3.999)),f=x-l;vec3 cy=cA,pk=cB,gd=cG;
      float outer=step(.5,l)*step(l,2.5);vec3 lc=mix(mix(cy,pk,outer),gd,drum*.8);
      float far=exp(-max(z,0.)*.055);vec3 c=vec3(.003,.0035,.009)+lc*.004;
      // 줄 사이 빛나는 선
      float d=min(f,1.-f);if(x<.5&&f<.5)d=f;float line=exp(-d*70.)*.55+exp(-d*13.)*.07;
      c+=mix(lc,vec3(.6,.8,1.),.35)*line*(.35+.35*en+.25*beat);
      // 가장자리 네온
      float e=2.04-abs(w.x);c+=mix(mix(cy,pk,step(0.,w.x)),gd,hot*.6)*(exp(-e*26.)*2.6+exp(-e*5.)*.25)*(.7+.7*beat*en+.3*en);
      // 거울처럼 비친 조명
      c+=lc*pow(max(0.,.5+.5*sin(z*.55-t*6.*(0.4+en))),18.)*.10*en;
      // 누른 줄
      float pr=l<.5?press.x:l<1.5?press.y:l<2.5?press.z:press.w,bu=l<.5?burst.x:l<1.5?burst.y:l<2.5?burst.z:burst.w;
      c+=lc*(pr*.30*exp(-max(z,0.)*.14)+bu*mix(.62,.30,drum)*exp(-max(z,0.)*.22)*(1.-drum*smoothstep(.0,.9,-z)*.85))*(1.-pow(abs(f-.5)*2.,4.)*.6);
      // 치는 선
      c+=mix(vec3(.8,.95,1.),gd*1.3,drum)*(exp(-abs(z)*24.)*1.5+exp(-abs(z)*4.)*.16)*(.75+.5*beat);
      c=mix(c,c*vec3(1.5,.35,.4),evil*.6);
      float a=mix(.93,.0,smoothstep(${(LEN*.62).toFixed(1)},${LEN.toFixed(1)},z));gl_FragColor=vec4(c*a*mix(.55,1.,far),a);}`,{blending:T.NormalBlending})));floor.renderOrder=0;
  // 다가오는 박과 마디 줄: 빠르기가 변해도 맞게 하나씩 놓는다
  const beatL=new T.InstancedMesh(new T.PlaneGeometry(4.06,1).rotateX(-Math.PI/2),shader(`varying float y;varying vec3 col;void main(){y=position.z;col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,`varying float y;varying vec3 col;void main(){gl_FragColor=vec4(col*exp(-abs(y)*14.),1.);}`),18);beatL.setColorAt(0,WHITE);beatL.count=0;beatL.frustumCulled=false;beatL.renderOrder=1;add(beatL);

  // ---------- 무대 조명 ----------
  const beamG=new T.PlaneGeometry(1,1).translate(0,-.5,0);{const p=beamG.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>-.5)p.setX(i,p.getX(i)*.05)}
  const beams=[];const beamM=(c,k)=>shader(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    `varying vec2 u;uniform vec3 col;uniform float k,t;void main(){float w=mix(1.,.05,u.y);float x=abs(u.x-.5)*2.;float s=pow(max(0.,1.-x),1.8);gl_FragColor=vec4(col*k*s*pow(max(0.,u.y),1.6)*(.85+.15*sin(u.y*40.-t*7.)),1.);}`,{uniforms:{col:{value:C(c)},k:{value:k}},side:T.DoubleSide,depthTest:true});
  for(let i=0;i<10;i++){const s=i%2?1:-1,j=i>>1,m=new T.Mesh(beamG,beamM(i%2?'#ff3f8e':'#19c8ff',.5));m.position.set(s*(3.2+j*2.6),13.5+j*.3,-13-j*5);m.scale.set(4.2,26,1);m.userData={s,j};beams.push(add(m))}
  const lasers=[];for(let i=0;i<14;i++){const m=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),shader(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform vec3 col;uniform float k;void main(){float x=abs(u.x-.5)*2.;gl_FragColor=vec4(col*k*(exp(-x*9.)*1.6+exp(-x*2.5)*.12*(1.-x))*pow(max(0.,1.-u.y),.6),1.);}`,{uniforms:{col:{value:C(i%2?'#ff3f8e':'#22ffd5')},k:{value:0}},side:T.DoubleSide}));m.position.set(0,5.2,-37);m.scale.set(.55,44,1);lasers.push(add(m))}

  // ---------- 객석의 응원봉 ----------
  const NC=420,crowd=add(new T.InstancedMesh(new T.CapsuleGeometry(.032,.34,2,5),new T.MeshBasicMaterial(),NC));const cr=[];{const m=new T.Matrix4();for(let i=0;i<NC;i++){const s=i%2?1:-1,z=-5-Math.pow(Math.random(),.75)*33,x=s*(2.75+Math.random()*(4+Math.abs(z)*.42));cr.push({x,z,y:-1.15+Math.random()*.25+Math.max(0,Math.abs(x)-3)*.08,p:Math.random()*6.28,a:.25+Math.random()*.3});m.makeTranslation(x,0,z);crowd.setMatrixAt(i,m)}}crowd.setColorAt(0,WHITE);crowd.frustumCulled=false;

  // ---------- 노트 ----------
  const MAXN=72,D=new T.Object3D(),inst=(g,m,n=MAXN,o=1)=>{const q=new T.InstancedMesh(g,m,n);q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.setColorAt(0,WHITE);q.frustumCulled=false;q.count=0;q.renderOrder=o;return add(q)};
  const NV=`varying vec3 q,nn;varying vec3 col;void main(){q=position;nn=normal;col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`;
  const tile=inst(new RoundedBoxGeometry(.88,.16,.62,3,.07),new T.ShaderMaterial({uniforms:U,vertexShader:NV,fragmentShader:`varying vec3 q,nn,col;uniform float t;void main(){float ex=.44-abs(q.x),ez=.31-abs(q.z),e=min(ex,ez);float rim=exp(-e*24.),top=smoothstep(.3,.9,nn.y);
    float core=exp(-abs(q.z)*13.)*smoothstep(.0,.12,ex-.05);vec3 c=col*(.16+.10*q.z)+col*rim*1.55+vec3(1.)*core*.95+col*core*.8;c*=mix(.55,1.,top);c+=vec3(1.)*pow(max(0.,1.-abs(q.x*1.2+q.z-.35)*5.),2.)*.22*top;gl_FragColor=vec4(c,1.);}`}),MAXN,3);
  const glowG=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),glow=inst(glowG,shader(`varying vec2 u;varying vec3 col;void main(){u=uv*2.-1.;col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,`varying vec2 u;varying vec3 col;void main(){float d=length(u);gl_FragColor=vec4(col*pow(max(0.,1.-d),2.2),1.);}`),MAXN*2,2);
  const tail=inst(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,-.5),shader(`varying vec2 u;varying vec3 col;void main(){u=uv;col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,`varying vec2 u;varying vec3 col;uniform float t;void main(){float x=abs(u.x-.5)*2.;gl_FragColor=vec4(col*(exp(-(1.-x)*14.)*.9+.22+.18*sin(u.y*26.+t*16.)+exp(-x*7.)*.5),1.);}`),12,2);
  // 드럼 노트: 북은 빛나는 원판, 심벌은 금빛 고리
  const puck=inst(new T.CylinderGeometry(.4,.4,.11,36),new T.ShaderMaterial({uniforms:U,vertexShader:NV,fragmentShader:`varying vec3 q,nn,col;void main(){float r=length(q.xz)/.4,top=step(.5,nn.y);vec3 c=mix(col*1.25,col*.10+vec3(1.)*exp(-abs(r-.82)*26.)*1.3+col*exp(-abs(r-.82)*7.)*1.1+col*exp(-r*5.)*1.5+vec3(1.)*exp(-r*11.)*.9,top);gl_FragColor=vec4(c,1.);}`}),MAXN,3);
  const ringN=inst(new T.TorusGeometry(.36,.055,10,40).rotateX(Math.PI/2),new T.ShaderMaterial({uniforms:U,vertexShader:NV,fragmentShader:`varying vec3 q,nn,col;void main(){gl_FragColor=vec4(col*(1.1+.7*nn.y)+vec3(1.)*pow(max(0.,nn.y),5.)*.8,1.);}`}),MAXN,3);
  const cymN=inst(new T.CylinderGeometry(.08,.34,.07,32),new T.ShaderMaterial({uniforms:U,vertexShader:NV,fragmentShader:`varying vec3 q,nn,col;void main(){float r=length(q.xz);gl_FragColor=vec4(col*(.35+.25*sin(r*120.))+vec3(1.,.9,.7)*pow(abs(sin(atan(q.z,q.x)+.6)),14.)*.8,1.);}`}),MAXN,3);

  // 기타 노트: 빛나는 피크
  const pickN=inst((()=>{const s=new T.Shape();s.moveTo(0,-.40);s.bezierCurveTo(.16,-.38,.44,.08,.42,.22);s.bezierCurveTo(.40,.36,.18,.37,0,.37);s.bezierCurveTo(-.18,.37,-.40,.36,-.42,.22);s.bezierCurveTo(-.44,.08,-.16,-.38,0,-.40);const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:10});g.rotateX(-Math.PI/2);return g})(),new T.ShaderMaterial({uniforms:U,vertexShader:NV,fragmentShader:`varying vec3 q,nn,col;void main(){float top=step(.5,nn.y);vec2 p=vec2(q.x,q.z);float r=length(p*vec2(1.,.95)-vec2(0.,-.04))/.42;vec3 c=mix(col*1.5,col*(.22+.35*smoothstep(.2,1.,r))+col*smoothstep(.70,.98,r)*1.2+vec3(1.)*exp(-abs(r-.62)*20.)*.9+vec3(1.)*exp(-r*7.)*.9,top);c+=vec3(1.)*pow(max(0.,1.-abs(p.x*1.3+p.y-.12)*6.),2.)*.25*top;gl_FragColor=vec4(c,1.);}`}),MAXN,3);

  // ---------- 건반 ----------
  const keys=add(new T.Group()),keyM=[];for(let l=0;l<4;l++){const g=new T.Group();g.position.set(lx(l),0,0);
    const body=new T.Mesh(new RoundedBoxGeometry(.955,.5,5.2,4,.06),new T.MeshStandardMaterial({color:'#5d6478',metalness:.1,roughness:.13,envMapIntensity:.5,emissive:LC[l],emissiveIntensity:0}));body.position.set(0,-.20,2.42);
    const lip=new T.Mesh(new T.PlaneGeometry(.91,5.1).rotateX(-Math.PI/2),shader(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform vec3 col;uniform float k,beat;void main(){vec2 p=abs(u-.5)*2.;float e=min((1.-p.x)*.455,(1.-u.y)*5.1);float n=(1.-u.y)*5.1;gl_FragColor=vec4(col*(exp(-e*34.)*(.8+k*2.2)+k*(.12+.95*exp(-n*1.1))+exp(-n*2.4)*(.16+.16*beat)+exp(-e*8.)*.07),1.);}`,{uniforms:{col:{value:LC[l]},k:{value:0}}}));lip.position.set(0,.062,2.42);lip.renderOrder=4;
    g.add(body,lip);g.userData={y:0,k:0,body,lip};keys.add(g);keyM.push(g)}

  // ---------- 드럼 세트 ----------
  // 같은 재질인 부품을 한 덩어리로 합친다. 넘어갈 때와 드럼 구간에서 그리는 횟수가 줄어든다
  function fuse(root,mat){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),L=[],del=[];root.traverse(m=>{if(m.isMesh&&m.material===mat){let g=m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld));if(!g.index)g=g;else g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);L.push(g);del.push(m)}});
    if(L.length<2)return;for(const m of del)m.parent.remove(m);const q=new T.Mesh(mergeGeometries(L),mat);q.frustumCulled=false;root.add(q)}
  const kit=add(new T.Group());kit.visible=false;const kits={drum:new T.Group(),samul:new T.Group(),guitar:new T.Group(),pad:new T.Group()},padSets={drum:[],samul:[],guitar:[],pad:[]};kit.add(kits.drum,kits.samul,kits.guitar,kits.pad);let kt='drum';let pads=padSets.drum;
  const chrome=new T.MeshStandardMaterial({color:'#dfe6f2',metalness:1,roughness:.16}),gold=()=>new T.MeshStandardMaterial({color:'#ffc04a',metalness:1,roughness:.24,emissive:'#ff9a1f',emissiveIntensity:.05,side:T.DoubleSide});
  const cymG=(r,h)=>{const p=[];p.push(new T.Vector2(.018,h));p.push(new T.Vector2(r*.10,h));p.push(new T.Vector2(r*.19,h*.62));p.push(new T.Vector2(r*.24,h*.5));for(let i=1;i<=8;i++)p.push(new T.Vector2(r*(.24+.76*i/8),h*.5*(1-i/8)**1.2));return new T.LatheGeometry(p,64)};
  const groove=(()=>{const c=document.createElement('canvas');c.width=8;c.height=256;const g=c.getContext('2d');for(let y=0;y<256;y++){const v=128+Math.sin(y*1.9)*46+Math.sin(y*.37)*26;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,y,8,1)}const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;return t})();
  function drum(l,rad,h,col,y,name){
    const g=new T.Group();g.position.set(lx(l),y,.34);const shell=new T.Mesh(new T.CylinderGeometry(rad,rad*.98,h,48,1,true),new T.MeshStandardMaterial({color:col,metalness:.65,roughness:.22,emissive:col,emissiveIntensity:.22,side:T.DoubleSide}));shell.position.y=-h/2;
    const hoop=y0=>{const m=new T.Mesh(new T.TorusGeometry(rad*1.02,.032,10,56).rotateX(Math.PI/2),chrome);m.position.y=y0;return m};
    const head=new T.Mesh(new T.CircleGeometry(rad*.99,48).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{...U,col:{value:C(col)},k:{value:0},w:{value:1}},vertexShader:`varying vec2 p;uniform float k,w;void main(){p=position.xz;vec3 q=position;float r=length(p)/${rad.toFixed(3)};q.y+=-.07*k*(1.-r*r)*cos(w*20.);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader:`varying vec2 p;uniform vec3 col;uniform float k,w,beat;void main(){float r=length(p)/${rad.toFixed(3)};vec3 c=vec3(.60,.62,.68)*(.50+.22*(1.-r))+vec3(.10)*smoothstep(.62,.60,r)*.6;c*=.62;c+=col*exp(-abs(r-.9)*22.)*(.8+.5*beat);c+=col*k*(1.4*(1.-r)+.5)+vec3(1.)*k*exp(-r*4.)*1.3;c+=vec3(1.)*exp(-abs(r-w)*14.)*max(0.,1.-w)*1.2;c+=vec3(.6)*smoothstep(.0,.6,p.y*-1.2+p.x*.6)*.10;gl_FragColor=vec4(c,1.);}`}));head.position.y=.012;
    g.add(shell,hoop(0),hoop(-h),head);for(let i=0;i<8;i++){const a=i/8*6.283+.2,m=new T.Mesh(new T.CapsuleGeometry(.022,h*.5,2,6),chrome);m.position.set(Math.cos(a)*rad*1.02,-h*.5,Math.sin(a)*rad*1.02);g.add(m)}
    g.userData={l,kind:'drum',head,shell,y,top:y,k:0,w:1,name};pads[l]=g;kits.drum.add(g);return g}
  function cymbal(l,rad,y,tiltx,tiltz,hh){
    const g=new T.Group();g.position.set(lx(l)+(l?.06:-.02),y,.2);const piv=new T.Group();piv.rotation.set(tiltx,0,tiltz);const mt=gold();mt.bumpMap=groove;mt.bumpScale=1.2;const top=new T.Mesh(cymG(rad,.13),mt);piv.add(top);let low=null;
    if(hh){low=new T.Mesh(cymG(rad,.13),mt);low.rotation.x=Math.PI;low.position.y=-.10;piv.add(low);top.position.y=.05}
    const nut=new T.Mesh(new T.CylinderGeometry(.045,.045,.09,12),chrome);nut.position.y=.19;piv.add(nut);
    const rod=new T.Mesh(new T.CylinderGeometry(.026,.026,1.6,10),chrome);rod.position.y=-.8;
    const halo=new T.Mesh(new T.RingGeometry(rad*.96,rad*1.10,64).rotateX(-Math.PI/2),shader(`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 p;uniform float k,beat;void main(){float r=length(p)/${rad.toFixed(3)};gl_FragColor=vec4(vec3(1.,.62,.18)*exp(-abs(r-1.)*26.)*(.55+.4*beat+k*3.),1.);}`,{uniforms:{k:{value:0}},side:T.DoubleSide}));piv.add(halo);
    g.add(rod,piv);g.userData={l,kind:'cym',piv,top:y+.12,topM:top,low,mt,halo,hh,k:0,vx:0,vz:0,ax:0,az:0,tx:tiltx,tz:tiltz,y};pads[l]=g;kits.drum.add(g);return g}
  cymbal(0,.56,.98,.20,-.05,true);drum(1,.49,.36,'#ff3b30',.62,'snare');drum(2,.49,.56,'#8d4bff',.80,'tom');cymbal(3,.66,1.28,.30,.16,false);
  for(const l of[1,2])for(let i=0;i<3;i++){const a=i/3*6.283+.5,m=new T.Mesh(new T.CylinderGeometry(.02,.02,1.1,8),chrome);m.position.set(Math.cos(a)*.3,-.85,Math.sin(a)*.3);m.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);pads[l].add(m)}
  const kick=new T.Group();{const r=.56,sh=new T.Mesh(new T.CylinderGeometry(r,r,.9,56,1,true).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#0f6cff',metalness:.7,roughness:.22,emissive:'#0a55ff',emissiveIntensity:.25,side:T.DoubleSide}));sh.position.z=-.45;const hp=new T.Mesh(new T.TorusGeometry(r*1.02,.05,10,64),chrome);
    const hd=new T.Mesh(new T.CircleGeometry(r*.99,56),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform float beat,t;void main(){float r=length(p)/${r},a=atan(p.x,p.y);float an=6.28318/5.;float aa=mod(a+an*.5,an)-an*.5;vec2 q=r*vec2(cos(aa),abs(sin(aa)));float st=(q.x*cos(.63)+q.y*sin(.63)-.62*cos(.63)+ .0)*1.;vec2 A=vec2(.62,0.),B2=.27*vec2(cos(an*.5),sin(an*.5));vec2 e=B2-A,w=q-A;float sd=(e.x*w.y-e.y*w.x)/length(e);st=-sd;vec3 c=vec3(.012,.014,.03);c+=vec3(.15,.75,1.)*exp(-abs(r-.88)*30.)*(.7+beat*1.2);c+=mix(vec3(1.,.72,.2),vec3(1.),.3*beat)*(smoothstep(-.012,.012,st)*0.+smoothstep(.012,-.012,st)*(.30+.7*beat)+exp(-abs(st)*34.)*.8);c+=vec3(.15,.6,1.)*beat*(1.-r)*.4;gl_FragColor=vec4(c,1.);}`}));hd.position.z=.01;kick.add(sh,hp,hd);kick.position.set(0,.36,2.2);kick.rotation.x=-.42;kits.drum.add(kick)}
  for(const g of pads)fuse(g,chrome);
  // ---------- 사물: 꽹과리, 장구, 북, 징 ----------
  {const P=padSets.samul,G2=kits.samul,wood=new T.MeshStandardMaterial({color:'#7d1c12',metalness:.25,roughness:.38,emissive:'#ff3a10',emissiveIntensity:.05}),rope=new T.MeshStandardMaterial({color:'#f4ead2',roughness:.7,emissive:'#ffcf8a',emissiveIntensity:.16}),brass=()=>new T.MeshStandardMaterial({color:'#e9a63a',metalness:1,roughness:.27,emissive:'#ff9420',emissiveIntensity:.06,side:T.DoubleSide,bumpMap:groove,bumpScale:1.6});
    const rod=(a,b,r,m)=>{const d=b.clone().sub(a),q=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),m);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
    const dish=(rad,dep)=>{const p=[[0.001,.012],[rad*.3,.012],[rad*.32,0],[rad*.80,0],[rad*.93,-dep*.10],[rad,-dep*.32],[rad*1.02,-dep]].map(a=>new T.Vector2(a[0],a[1]));return new T.LatheGeometry(p,56)};
    const gong=(l,rad,dep,x,y,z,tilt,yaw,big)=>{const g=new T.Group();g.position.set(x,y,z);const piv=new T.Group();piv.rotation.set(tilt,0,yaw);const mt=brass(),top=new T.Mesh(dish(rad,dep),mt);piv.add(top);
      const halo=new T.Mesh(new T.RingGeometry(rad*.97,rad*1.14,64).rotateX(-Math.PI/2),shader(`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 p;uniform float k,beat;void main(){float r=length(p)/${rad.toFixed(3)};gl_FragColor=vec4(vec3(1.,.55,.14)*exp(-abs(r-1.03)*24.)*(.6+.4*beat+k*3.),1.);}`,{uniforms:{k:{value:0}},side:T.DoubleSide}));piv.add(halo);g.add(piv);
      g.userData={l,kind:'cym',piv,top:y+(big?.30:.14),topM:top,low:null,mt,halo,hh:false,small:!big,k:0,vx:0,vz:0,ax:0,az:0,tx:tilt,tz:yaw,y};P[l]=g;G2.add(g);return g};
    const k=gong(0,.40,.13,lx(0),.86,.26,.62,-.10,false);k.add(rod(V(0,-.05,-.06),V(0,-1.6,-.1),.03,wood));
    for(let i=0;i<5;i++){const m=rod(V(-.36+i*.012,-.04,.06),V(-.40+i*.022,-.46,.14),.011,new T.MeshStandardMaterial({color:'#ff2f3c',emissive:'#ff2030',emissiveIntensity:.45}));k.add(m)}
    const j=gong(3,.47,.17,lx(3)+.05,1.12,.12,1.02,.0,true);{const x=.56,t=.76;j.add(rod(V(-x,-1.7,-.12),V(-x,t,-.12),.036,wood),rod(V(x,-1.7,-.12),V(x,t,-.12),.036,wood),rod(V(-x-.10,t,-.12),V(x+.10,t,-.12),.045,wood),rod(V(-.22,t,-.12),V(-.16,.30,-.10),.012,rope),rod(V(.22,t,-.12),V(.16,.30,-.10),.012,rope))}
    // 장구: 가운데가 잘록한 통, 흰 줄, 빛나는 양쪽 가죽
    {const g=new T.Group();g.position.set(lx(1),.60,.30);const b=new T.Group();b.rotation.set(.0,-.30,.0);g.add(b);const pr=[[.30,-.43],[.31,-.36],[.26,-.24],[.14,-.10],[.10,0],[.14,.10],[.26,.24],[.31,.36],[.30,.43]].map(a=>new T.Vector2(a[0],a[1]));
      const sm0=new T.MeshStandardMaterial({color:'#b02414',metalness:.35,roughness:.25,emissive:'#ff4a14',emissiveIntensity:.12,side:T.DoubleSide}),shell=new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(28),40).rotateZ(Math.PI/2),sm0);
      const hm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,col:{value:C('#ff7a35')},k:{value:0},w:{value:1}},vertexShader:`varying vec2 p;void main(){p=position.yz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform vec3 col;uniform float k,w,beat;void main(){float r=length(p)/.375;vec3 c=vec3(.52,.46,.36)*(1.-.25*r)+col*exp(-abs(r-.9)*18.)*(.7+.5*beat)+col*k*1.6+vec3(1.)*k*exp(-r*3.)*1.2+vec3(1.)*exp(-abs(r-w)*12.)*max(0.,1.-w);gl_FragColor=vec4(c,1.);}`});
      const h1=new T.Mesh(new T.CircleGeometry(.375,40).rotateY(Math.PI/2).translate(.445,0,0),hm),h2=new T.Mesh(new T.CircleGeometry(.375,40).rotateY(-Math.PI/2).translate(-.445,0,0),hm);b.add(shell,h1,h2);
      for(const s of[-1,1])b.add(new T.Mesh(new T.TorusGeometry(.378,.026,8,48).rotateY(Math.PI/2).translate(s*.44,0,0),rope));for(let i=0;i<14;i++){const a=i/14*6.283,c=(i+(i%2?.55:-.55))/14*6.283;b.add(rod(V(-.44,Math.cos(a)*.378,Math.sin(a)*.378),V(.44,Math.cos(c)*.378,Math.sin(c)*.378),.0095,rope))}
      fuse(b,rope);for(const s of[-1,1]){g.add(rod(V(s*.30,-.26,.12),V(s*.36,-1.3,.2),.028,wood))}
      g.userData={l:1,kind:'drum',head:h1,shell,y:.60,top:1.0,k:0,w:1};P[1]=g;G2.add(g)}
    // 북: 태극을 그린 가죽
    {const g=new T.Group();g.position.set(lx(2),.80,.32);const b=new T.Group();b.rotation.x=.30;g.add(b);const pr=[[.445,0],[.485,-.14],[.49,-.28],[.485,-.42],[.445,-.56]].map(a=>new T.Vector2(a[0],a[1])),shell=new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(16),48),new T.MeshStandardMaterial({color:'#8c1f12',metalness:.3,roughness:.3,emissive:'#ff3a14',emissiveIntensity:.12,side:T.DoubleSide}));
      const head=new T.Mesh(new T.CircleGeometry(.455,48).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{...U,col:{value:C('#ff2e3c')},k:{value:0},w:{value:1}},vertexShader:`varying vec2 p;uniform float k,w;void main(){p=vec2(position.x,-position.z);vec3 q=position;float r=length(p)/.455;q.y+=-.07*k*(1.-r*r)*cos(w*20.);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
        fragmentShader:`varying vec2 p;uniform vec3 col;uniform float k,w,beat;void main(){float r=length(p)/.455;vec3 c=vec3(.50,.45,.36)*(1.-.2*r);float R=.26,d=length(p);vec2 q=mat2(.87,.5,-.5,.87)*p;float red=step(0.,q.y);if(length(q-vec2(-R*.5,0.))<R*.5)red=1.;if(length(q-vec2(R*.5,0.))<R*.5)red=0.;vec3 tg=mix(vec3(.03,.16,.75),vec3(.85,.05,.06),red);c=mix(c,tg*(1.+.5*beat),smoothstep(R+.006,R-.006,d));
        c+=vec3(1.,.55,.2)*exp(-abs(r-.92)*24.)*(.7+.5*beat);c+=col*k*(1.2*(1.-r)+.4)+vec3(1.)*k*exp(-r*4.)*1.1+vec3(1.)*exp(-abs(r-w)*14.)*max(0.,1.-w)*1.2;gl_FragColor=vec4(c,1.);}`}));head.position.y=.012;b.add(shell,head);
      for(const y of[0,-.56])b.add(new T.Mesh(new T.TorusGeometry(.452,.028,8,52).rotateX(Math.PI/2).translate(0,y,0),rope));for(let i=0;i<18;i++){const a=i/18*6.283,c=(i+(i%2?.5:-.5))/18*6.283;b.add(rod(V(Math.cos(a)*.47,0,Math.sin(a)*.47),V(Math.cos(c)*.505,-.28,Math.sin(c)*.505),.009,rope),rod(V(Math.cos(c)*.505,-.28,Math.sin(c)*.505),V(Math.cos(a)*.47,-.56,Math.sin(a)*.47),.009,rope))}
      fuse(b,rope);for(let i=0;i<3;i++){const a=i/3*6.283+.5;g.add(rod(V(Math.cos(a)*.34,-.45,Math.sin(a)*.34),V(Math.cos(a)*.42,-1.6,Math.sin(a)*.42),.03,wood))}
      g.userData={l:2,kind:'drum',head,shell,y:.80,top:.82,k:0,w:1};P[2]=g;G2.add(g)}
    for(const g of P)fuse(g,wood)}
  // ---------- 전기기타: 길을 따라 뻗은 네 줄, 픽업, 브리지 ----------
  const strU={k:{value:new T.Vector4()},cs:{value:DC}};let plec,bow;
  {const G3=kits.guitar,bodyM=new T.MeshStandardMaterial({color:'#7a0f1c',metalness:.35,roughness:.12,emissive:'#ff2a3a',emissiveIntensity:.05,envMapIntensity:.9}),blk=new T.MeshStandardMaterial({color:'#0b0c12',metalness:.5,roughness:.3});
    const b=new T.Mesh(new RoundedBoxGeometry(4.3,.5,5.6,4,.16),bodyM);b.position.set(0,-.26,3.15);G3.add(b);G3.userData.body=bodyM;
    // 줄 하나하나를 네모 띠로 그리고, 치면 그 줄만 떨린다. 네 줄을 한 번에 그린다
    const L=LEN+4.6,NS=48,P=[],U2=[],X=[];for(let l=0;l<4;l++)for(let i=0;i<=NS;i++){const z=4.6-L*i/NS;for(const s of[-1,1]){P.push(lx(l),.13,z);U2.push(s,l)}if(i<NS){const a=l*(NS+1)*2+i*2;X.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U2,2));g.setIndex(X);
    const str=new T.Mesh(g,shader(`varying float s,z,kk;varying vec3 c;uniform vec4 k;uniform vec3 cs[4];uniform float t;void main(){float l=uv.y;kk=l<.5?k.x:l<1.5?k.y:l<2.5?k.z:k.w;c=l<.5?cs[0]:l<1.5?cs[1]:l<2.5?cs[2]:cs[3];s=uv.x;z=-position.z;vec3 q=position;float far=max(0.,z)*.10;q.x+=uv.x*(.055+.012*far+kk*.05)+sin(z*1.3+t*70.)*kk*.10*smoothstep(-3.,1.,z)*exp(-max(z,0.)*.10);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      `varying float s,z,kk;varying vec3 c;uniform float beat;void main(){float x=abs(s);float core=exp(-x*x*22.);gl_FragColor=vec4((vec3(1.,.95,.85)*core*(.42+.12*beat+kk*1.4)+c*exp(-x*3.4)*(.16+kk*1.3))*exp(-max(z,0.)*.035)*(1.-x),1.);}`,{uniforms:strU,side:T.DoubleSide}));str.frustumCulled=false;str.renderOrder=2;G3.add(str);
    // 픽업 두 개와 자석, 브리지
    const poles=[];for(const z of[.62,1.75]){const m=new T.Mesh(new RoundedBoxGeometry(4.0,.14,.56,3,.06),blk);m.position.set(0,.03,z);G3.add(m);for(let l=0;l<4;l++)for(const o of[-.12,.12]){const c=new T.CylinderGeometry(.065,.065,.06,16);c.translate(lx(l)+o*0,.115,z+o);poles.push(c)}}
    for(let l=0;l<4;l++){const c=new T.BoxGeometry(.34,.16,.42);c.translate(lx(l),.05,3.0);poles.push(c)}
    const pm=new T.Mesh(mergeGeometries(poles.map(p=>{const q=p.toNonIndexed();q.deleteAttribute('uv');return q})),chrome);pm.frustumCulled=false;G3.add(pm);
    for(let l=0;l<4;l++){const h=new T.Object3D();h.userData={l,kind:'str',top:.13,y:0,k:0};padSets.guitar[l]=h}
    plec=new T.Mesh(pickN.geometry,new T.MeshStandardMaterial({color:'#3a2a10',metalness:.2,roughness:.25,emissive:'#ffb63a',emissiveIntensity:.42}));plec.scale.setScalar(.5);plec.userData={x:0,tx:0,k:0,d:1};G3.add(plec);
    // 바이올린일 때는 피크 대신 활
    bow=new T.Group();const wd=new T.MeshStandardMaterial({color:'#5a2210',roughness:.35,metalness:.1,emissive:'#ff7a30',emissiveIntensity:.08}),a=new T.Mesh(new T.CylinderGeometry(.035,.05,6.4,8).rotateZ(Math.PI/2),wd),hr=new T.Mesh(new T.BoxGeometry(6.0,.02,.09),new T.MeshBasicMaterial({color:C('#fff2d8').multiplyScalar(.85)})),fr=new T.Mesh(new T.BoxGeometry(.34,.24,.13),blk);a.position.y=.22;fr.position.set(2.75,.1,0);bow.add(a,hr,fr);bow.userData={x:0,v:1};G3.add(bow)}
  // ---------- 오락실 단추 ----------
  {const G4=kits.pad,deck=new T.Mesh(new RoundedBoxGeometry(4.3,.4,5.6,3,.12),new T.MeshStandardMaterial({color:'#14162a',metalness:.5,roughness:.25,envMapIntensity:.7}));deck.position.set(0,-.24,3.0);G4.add(deck);const rg=[];
    for(let l=0;l<4;l++){const c=new T.TorusGeometry(.43,.05,10,44);c.rotateX(Math.PI/2);c.translate(lx(l),.03,.42);rg.push(c.toNonIndexed());const m=new T.Mesh(new T.SphereGeometry(.41,32,12,0,6.2832,0,1.5708).scale(1,.42,1),new T.ShaderMaterial({uniforms:{...U,col:{value:DC[l]},k:{value:0}},vertexShader:`varying vec3 n,q;void main(){n=normalize(normal);q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n,q;uniform vec3 col;uniform float k,beat;void main(){float r=length(q.xz)/.41;vec3 c=col*(.30+.12*beat+.35*r*r)+col*exp(-abs(r-.93)*18.)*.5+col*k*1.5+vec3(1.)*k*exp(-r*3.)*.9;c+=vec3(1.)*pow(max(0.,dot(n,normalize(vec3(-.35,.8,-.45)))),26.)*.75;gl_FragColor=vec4(c,1.);}`}));
      m.position.set(lx(l),.02,.42);G4.add(m);const h=m;h.userData={l,kind:'btn',top:.22,y:.02,k:0};padSets.pad[l]=h}
    for(const g of rg)g.deleteAttribute('uv');const q=new T.Mesh(mergeGeometries(rg),chrome);q.frustumCulled=false;G4.add(q)}
  const sticks=[-1,1].map(s=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#f2c78d',roughness:.45,metalness:0,emissive:'#ffb060',emissiveIntensity:.25});const b=new T.Mesh(new T.CylinderGeometry(.022,.036,1.5,10).rotateX(-Math.PI/2).translate(0,0,-.75),m),tip=new T.Mesh(new T.SphereGeometry(.042,12,10),m);tip.position.z=-1.5;g.add(b,tip);g.userData={s,x:s*.8,y:1.6,z:.3,tx:s*.8,ty:1.6,k:0};kit.add(g);return g});

  // ---------- 라이벌 별 ----------
  const foe=add(new T.Group());foe.position.set(0,6.4,-33);
  const sp=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?2.35:4.3;sp.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r))}
  const shp=new T.Shape();sp.forEach((p,i)=>{const a=sp[(i+9)%10],b=sp[(i+1)%10],k=i%2?.12:.26;const p0=p.clone().lerp(a,k),p1=p.clone().lerp(b,k);i?shp.lineTo(p0.x,p0.y):shp.moveTo(p0.x,p0.y);shp.quadraticCurveTo(p.x,p.y,p1.x,p1.y)});shp.closePath();
  const starM=new T.MeshStandardMaterial({color:'#23263c',metalness:.95,roughness:.3,emissive:'#ff8a1f',emissiveIntensity:.02}),star=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:1.1,bevelEnabled:true,bevelSize:.32,bevelThickness:.42,bevelSegments:4,curveSegments:8}),starM);star.position.z=-.6;
  const pts=shp.getSpacedPoints(160).map(p=>V(p.x*1.035,p.y*1.035,1.0)),neonM=new T.MeshBasicMaterial({color:GOLD.clone().multiplyScalar(1.6)}),neon=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0,-1),true),220,.10,6,true),neonM);
  const fc=document.createElement('canvas');fc.width=fc.height=128;const fx=fc.getContext('2d'),ftex=new T.CanvasTexture(fc);ftex.minFilter=ftex.magFilter=T.LinearFilter;
  const face=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,map:{value:ftex},col:{value:GOLD.clone()}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform sampler2D map;uniform vec3 col;void main(){vec2 g=fract(u*34.)-.5;vec2 s=(floor(u*34.)+.5)/34.;float m=texture2D(map,s).r;gl_FragColor=vec4(col*m*(smoothstep(.46,.2,length(g))*1.9+.25),1.);}`}));face.position.set(0,-.1,1.12);
  const phones=new T.Group();for(const s of[-1,1]){const cup=new T.Mesh(new T.CylinderGeometry(1.02,1.02,.8,28).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:'#10121c',metalness:.8,roughness:.3}));cup.position.set(s*2.75,.55,.1);const rg=new T.Mesh(new T.TorusGeometry(.8,.09,8,36).rotateY(Math.PI/2),new T.MeshBasicMaterial({color:C('#19e3ff').multiplyScalar(1.7)}));rg.position.set(s*3.18,.55,.1);phones.add(cup,rg)}
  const band=new T.Mesh(new T.TorusGeometry(3.25,.2,8,40,2.2).rotateZ((Math.PI-2.2)/2),new T.MeshStandardMaterial({color:'#10121c',metalness:.8,roughness:.3}));band.position.set(0,.2,-.2);phones.add(band);
  const crown=add(new T.Mesh(new T.PlaneGeometry(26,26),shader(`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform float t,beat,en,hot,evil;uniform vec3 cB,cG;void main(){float r=length(u),a=atan(u.y,u.x);vec3 c=mix(mix(cG,cB,.4+.4*sin(a*3.+t)),vec3(1.,.05,.05),evil);float g=exp(-r*4.2)*(.5+.5*en+.4*beat);g+=exp(-abs(r-.52-beat*.05)*42.)*.55*step(.5,fract(a*7.6394+t*.25))*(.3+en);g+=exp(-abs(r-.62)*60.)*.4*(.2+en);gl_FragColor=vec4(c*g*smoothstep(1.,.7,r),1.);}`)),foe);crown.position.z=-1.6;
  const gS=new T.Group();gS.add(star,neon,phones);foe.add(gS,face);
  const tube=(P3,r0,closed=false,n=60)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P3,closed),n,r0,6,closed),neonM);
  // 탈광대: 붉은 나무탈, 벙거지, 돌아가는 상모
  const maskM=new T.MeshStandardMaterial({color:'#b3200f',metalness:.05,roughness:.42,emissive:'#ff3a14',emissiveIntensity:.05}),gM=new T.Group();let ribbon,ribP,brows=[],jaw2;{
    const h=new T.Shape();h.moveTo(-3.0,2.5);h.bezierCurveTo(-3.6,.6,-3.2,-1.8,-1.7,-3.3);h.bezierCurveTo(-.9,-4.1,.9,-4.1,1.7,-3.3);h.bezierCurveTo(3.2,-1.8,3.6,.6,3.0,2.5);h.bezierCurveTo(1.6,3.3,-1.6,3.3,-3.0,2.5);
    const m=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.7,bevelEnabled:true,bevelSize:.5,bevelThickness:.85,bevelSegments:6,curveSegments:20}),maskM);m.position.z=-.7;
    const lite=new T.MeshStandardMaterial({color:'#e2452a',metalness:.05,roughness:.32,emissive:'#ff4a1c',emissiveIntensity:.07}),blk=new T.MeshStandardMaterial({color:'#0d0c12',metalness:.55,roughness:.3});
    const nose=new T.Mesh(new T.SphereGeometry(.62,20,14),lite);nose.scale.set(1.15,.85,1.15);nose.position.set(0,-.55,1.35);const br=new T.Mesh(new T.CapsuleGeometry(.36,1.5,4,12),lite);br.position.set(0,.45,1.05);br.rotation.x=.12;
    const chk=[-1,1].map(q=>{const c=new T.Mesh(new T.SphereGeometry(.68,18,12),lite);c.scale.set(1,.86,.42);c.position.set(q*1.95,-.75,.92);return c});
    const dot=[[-1.95,-.75],[1.95,-.75],[0,2.15]].map(([x,y])=>{const c=new T.Mesh(new T.CircleGeometry(.30,24),neonM);c.position.set(x,y,y>0?1.06:1.24);return c});
    brows=[-1,1].map(q=>{const g=new T.Group();g.position.set(q*1.45,1.55,1.05);const c=new T.Mesh(new T.TorusGeometry(1.05,.20,10,22,2.0).rotateZ((Math.PI-2.0)/2).translate(0,-.95,0),blk);g.add(c);g.userData.q=q;return g});
    const out=h.getSpacedPoints(120).slice(0,-1).map(p=>V(p.x*1.10,p.y*1.08,.55));const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(out,true),180,.09,6,true),neonM);
    const brim=new T.Mesh(new T.CylinderGeometry(3.55,3.75,.28,44),blk);brim.position.set(0,3.05,-.1);const bowl=new T.Mesh(new T.SphereGeometry(2.45,32,16,0,6.3,0,1.57),blk);bowl.scale.y=.82;bowl.position.set(0,3.15,-.1);const bandN=new T.Mesh(new T.TorusGeometry(2.46,.10,8,60).rotateX(Math.PI/2),neonM);bandN.position.set(0,3.40,-.1);
    const pole=new T.Mesh(new T.CylinderGeometry(.09,.09,.9,8),blk);pole.position.set(0,5.5,-.1);
    const NR=64;ribP=new Float32Array((NR+1)*6);const ix=[];for(let i=0;i<NR;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(ribP,3).setUsage(T.DynamicDrawUsage));const ru=new Float32Array((NR+1)*4);for(let i=0;i<=NR;i++){ru[i*4]=ru[i*4+2]=i/NR;ru[i*4+1]=0;ru[i*4+3]=1}rg.setAttribute('uv',new T.BufferAttribute(ru,2));rg.setIndex(ix);
    ribbon=new T.Mesh(rg,shader(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform float beat;uniform vec3 cG;void main(){float e=abs(u.y-.5)*2.;gl_FragColor=vec4((vec3(1.,.95,.85)*(.55+.35*beat)+cG*exp(-(1.-e)*5.)*.7)*smoothstep(0.,.05,u.x)*(1.-u.x*.45),1.);}`,{side:T.DoubleSide}));ribbon.frustumCulled=false;ribbon.userData.n=NR;
    gM.add(m,nose,br,...chk,...dot,...brows,line,brim,bowl,bandN,pole,ribbon);gM.scale.setScalar(.80);gM.position.y=-1.15}
  // 산왕: 바위 거인, 수정 왕관, 용암 금
  const rockM=new T.MeshStandardMaterial({color:'#54655c',metalness:.05,roughness:.8,flatShading:true,emissive:'#2fff9a',emissiveIntensity:.02}),gT=new T.Group(),jaw=new T.Group(),crys=[];{
    const rock=(rx,ry,rz,d,seed,k=.16)=>{let g=new T.IcosahedronGeometry(1,d);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=Math.sin(x*5.1+seed)*Math.sin(y*4.3+seed*2.)*Math.sin(z*4.7+seed*3.)+.5*Math.sin(x*11+seed)*Math.sin(y*9.7);const f=1+k*n;a.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),.8)*rx*f,Math.sign(y)*Math.pow(Math.abs(y),.8)*ry*f,z*rz*f)}g.computeVertexNormals();return new T.Mesh(g,rockM)};
    const skull=rock(3.5,2.75,2.0,3,1.3,.12);skull.position.set(0,.75,-.5);const brow=rock(3.0,.62,.95,2,4.,.2);brow.position.set(0,1.55,1.05);brow.rotation.z=.03;const nose=rock(.78,.95,.95,2,7.,.18);nose.position.set(0,-.25,1.75);
    const ears=[-1,1].map(q=>{const e=rock(.9,1.35,.6,2,9+q,.2);e.position.set(q*3.55,.75,-.4);e.rotation.z=-q*.5;return e}),chk=[-1,1].map(q=>{const e=rock(1.1,.85,.8,2,12+q,.2);e.position.set(q*2.0,-.75,.95);return e});
    const jw=rock(2.75,1.15,1.7,3,5.,.14);jw.position.set(0,-2.75,.1);jaw.add(jw);const bone=new T.MeshStandardMaterial({color:'#e8e2c8',roughness:.5,emissive:'#ffd9a0',emissiveIntensity:.18});for(const q of[-1,1]){const t0=new T.Mesh(new T.ConeGeometry(.36,1.5,7),bone);t0.position.set(q*1.65,-1.75,1.5);t0.rotation.z=-q*.16;jaw.add(t0)}for(const x of[-.75,0,.75]){const t0=new T.Mesh(new T.ConeGeometry(.26,.62,6),bone);t0.position.set(x,-2.0,1.65);jaw.add(t0)}
    const mouth=new T.Mesh(new T.PlaneGeometry(4.9,2.6),shader(`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform float t,beat,en;uniform vec3 cG;void main(){float a=smoothstep(1.,.3,length(u));gl_FragColor=vec4(cG*a*(.7+.6*beat+.2*sin(t*13.+u.x*6.)),1.);}`));mouth.position.set(0,-1.75,.95);
    const cm=new T.MeshStandardMaterial({color:'#0c3a28',metalness:.2,roughness:.12,flatShading:true,emissive:'#3dff9a',emissiveIntensity:.8});for(let i=0;i<9;i++){const a=(i/8-.5)*2.5,hh=[1.3,1.9,1.5,2.5,3.3,2.5,1.5,1.9,1.3][i],c=new T.Mesh(new T.ConeGeometry(.46,hh,5),cm);c.position.set(Math.sin(a)*3.0,2.9+Math.cos(a)*.55+hh*.36,-.35+Math.cos(a)*.7);c.rotation.z=-a*.42;crys.push(c);gT.add(c)}gT.userData.cm=cm;
    const cr=[[[-2.6,2.6],[-1.7,2.35],[-1.9,1.95]],[[2.7,2.2],[1.9,2.5],[1.2,2.3],[1.0,2.75]],[[-3.1,-.2],[-2.5,-.5],[-2.7,-1.1],[-2.1,-1.4]],[[3.2,.1],[2.7,-.35],[2.75,-.9]]].map(L=>tube(L.map(([x,y])=>V(x,y,Math.max(.3,2.05-Math.abs(x)*.42-Math.abs(y-.7)*.18))),.06,false,18));
    gT.add(skull,brow,nose,...ears,...chk,mouth,jaw,...cr);gT.scale.setScalar(.82);gT.position.y=-.7}
  // 천둥 악마(굽은 뿔)와 번개 고양이(뾰족 귀, 수염)
  const flat=(draw,col,em)=>{const h=new T.Shape();draw(h);const m=new T.MeshStandardMaterial({color:col,metalness:.6,roughness:.3,emissive:em,emissiveIntensity:.03}),e=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.8,bevelEnabled:true,bevelSize:.34,bevelThickness:.5,bevelSegments:4,curveSegments:14}),m);e.position.z=-.6;const o=h.getSpacedPoints(170).slice(0,-1).map(p=>V(p.x*1.05,p.y*1.05,.72)),n=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(o,true),220,.095,6,true),neonM),g=new T.Group();g.add(e,n);return{g,m}};
  const fH=flat(h=>{h.moveTo(-2.7,1.9);h.bezierCurveTo(-3.3,.2,-2.6,-2.0,-1.3,-3.0);h.lineTo(0,-4.1);h.lineTo(1.3,-3.0);h.bezierCurveTo(2.6,-2.0,3.3,.2,2.7,1.9);h.bezierCurveTo(1.6,2.9,-1.6,2.9,-2.7,1.9)},'#34101c','#ff3a24');
  for(const q of[-1,1]){const c=new T.CatmullRomCurve3([V(q*1.7,2.2,.1),V(q*2.9,3.2,.2),V(q*3.9,4.4,.1),V(q*3.7,5.9,-.1),V(q*2.7,6.7,-.2)]),gm=new T.TubeGeometry(c,26,.62,12,false),a=gm.attributes.position,n=27,m=13;for(let i=0;i<n;i++){const p=c.getPointAt(i/26),k=1-.93*(i/26);for(let j=0;j<m;j++){const x=i*m+j;a.setXYZ(x,p.x+(a.getX(x)-p.x)*k,p.y+(a.getY(x)-p.y)*k,p.z+(a.getZ(x)-p.z)*k)}}gm.computeVertexNormals();const horn=new T.Mesh(gm,new T.MeshStandardMaterial({color:'#f0dcc0',metalness:.1,roughness:.35,emissive:'#ff9a4a',emissiveIntensity:.14}));fH.g.add(horn);
    const br=new T.Mesh(new T.CapsuleGeometry(.24,1.5,4,10).rotateZ(Math.PI/2),fH.m);br.position.set(q*1.35,1.15,.75);br.rotation.z=q*.42;fH.g.add(br)}
  fH.g.scale.setScalar(.84);fH.g.position.y=-.9;
  const fC=flat(h=>{h.moveTo(-3.1,4.2);h.lineTo(-1.35,2.35);h.quadraticCurveTo(0,2.65,1.35,2.35);h.lineTo(3.1,4.2);h.bezierCurveTo(3.55,2.2,3.7,.9,3.3,-.6);h.bezierCurveTo(2.7,-2.5,1.3,-3.1,0,-3.1);h.bezierCurveTo(-1.3,-3.1,-2.7,-2.5,-3.3,-.6);h.bezierCurveTo(-3.7,.9,-3.55,2.2,-3.1,4.2)},'#171a3c','#6a5bff');
  {const zz=(x,y,q)=>tube([V(x,y,.9),V(x+q*1.3,y+.22,.8),V(x+q*1.1,y-.05,.8),V(x+q*2.7,y+.18,.6)],.055,false,30);for(const q of[-1,1]){fC.g.add(zz(q*2.3,-.75,q),zz(q*2.2,-1.35,q));const ie=new T.Shape();ie.moveTo(q*2.72,3.35);ie.lineTo(q*1.75,2.35);ie.lineTo(q*2.95,2.0);ie.closePath();const m=new T.Mesh(new T.ShapeGeometry(ie),new T.MeshBasicMaterial({color:C('#ff7ad0').multiplyScalar(.8),side:T.DoubleSide}));m.position.z=.74;fC.g.add(m)}
    const nz=new T.Shape();nz.moveTo(-.3,.15);nz.lineTo(.3,.15);nz.lineTo(0,-.2);nz.closePath();const m=new T.Mesh(new T.ShapeGeometry(nz),neonM);m.position.set(0,-.55,.86);fC.g.add(m)}
  fC.g.scale.setScalar(.92);fC.g.position.y=-.35;
  // 고물 로봇: 네모난 머리, 안테나, 귀 볼트
  const roM=new T.MeshStandardMaterial({color:'#2b3f66',metalness:.75,roughness:.28,emissive:'#26d0ff',emissiveIntensity:.03}),gR=new T.Group();{const hd=new T.Mesh(new RoundedBoxGeometry(6.0,4.8,1.8,4,.45),roM);const sc=new T.Mesh(new RoundedBoxGeometry(5.0,3.7,.3,3,.14),new T.MeshStandardMaterial({color:'#05070f',metalness:.3,roughness:.2}));sc.position.z=.85;
    const rr=(w,h,r,z)=>{const p=[];for(const [x,y,a] of[[w-r,h-r,0],[-w+r,h-r,1],[-w+r,-h+r,2],[w-r,-h+r,3]])for(let i=0;i<=5;i++){const b=(a+i/5)*Math.PI/2;p.push(V(x+Math.cos(b)*r,y+Math.sin(b)*r,z))}return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p,true,'centripetal'),120,.10,6,true),neonM)};
    gR.add(hd,sc,rr(3.12,2.52,.5,.35),rr(2.52,1.88,.2,1.02));for(const q of[-1,1]){const e=new T.Mesh(new T.CylinderGeometry(.75,.9,.6,8).rotateZ(Math.PI/2),roM);e.position.set(q*3.3,.1,0);const r=new T.Mesh(new T.TorusGeometry(.45,.09,8,24).rotateY(Math.PI/2),neonM);r.position.set(q*3.66,.1,0);const s=new T.Mesh(new T.CylinderGeometry(.07,.09,1.7,8),roM);s.position.set(q*1.5,3.1,0);s.rotation.z=-q*.25;const b=new T.Mesh(new T.SphereGeometry(.32,16,12),neonM);b.position.set(q*1.74,4.0,0);gR.add(e,r,s,b)}
    for(let i=0;i<5;i++){const b=new T.Mesh(new T.BoxGeometry(.5,.16,.2),neonM);b.position.set((i-2)*.8,-2.15,.92);gR.add(b)}gR.scale.setScalar(.92);gR.position.y=-.2}
  // 폭풍 올빼미: 둥근 몸, 귀깃, 큰 눈테, 깃털 날개
  const fB=flat(h=>{h.moveTo(-2.35,3.5);h.quadraticCurveTo(-1.5,2.7,0,2.7);h.quadraticCurveTo(1.5,2.7,2.35,3.5);h.bezierCurveTo(2.75,2.4,3.05,1.2,2.95,-.2);h.bezierCurveTo(2.8,-2.2,1.5,-3.3,0,-3.4);h.bezierCurveTo(-1.5,-3.3,-2.8,-2.2,-2.95,-.2);h.bezierCurveTo(-3.05,1.2,-2.75,2.4,-2.35,3.5)},'#1c3f4e','#1fd6c0'),wings=[];
  for(const q of[-1,1]){const h=new T.Shape();h.moveTo(0,1.1);h.bezierCurveTo(q*1.5,2.7,q*3.9,2.9,q*5.3,1.7);const F=[[5.3,1.7,5.7,-.9,4.5,-.5],[4.5,-.5,4.6,-2.4,3.3,-1.7],[3.3,-1.7,3.1,-3.3,2.0,-2.3],[2.0,-2.3,1.5,-3.4,.7,-2.2]];for(const f of F)h.bezierCurveTo(q*(f[0]+.35),f[1]-.6,q*f[2],f[3],q*f[4],f[5]);h.lineTo(0,-1.4);h.closePath();const m=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:2,curveSegments:12}),fB.m),g=new T.Group();const ol=h.getSpacedPoints(130).slice(0,-1).map(p=>V(p.x*1.02,p.y*1.02,.38));g.add(m,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ol,true),170,.065,5,true),neonM));g.position.set(q*2.3,.3,-1.0);g.userData.q=q;fB.g.add(g);wings.push(g)}
  {const dm=new T.MeshStandardMaterial({color:'#04070d',roughness:.35,metalness:.2}),r=[];for(const q of[-1,1]){const d=new T.Mesh(new T.CircleGeometry(1.2,40),dm);d.position.set(q*1.24,.95,1.0);fB.g.add(d);r.push(new T.TorusGeometry(1.2,.12,8,44).translate(q*1.24,.95,1.02))}fB.g.add(new T.Mesh(mergeGeometries(r),neonM));
    const bk=new T.Mesh(new T.ConeGeometry(.5,1.25,4).rotateY(Math.PI/4).rotateX(Math.PI),new T.MeshStandardMaterial({color:'#ffb63a',metalness:.2,roughness:.3,emissive:'#ff9a1f',emissiveIntensity:.35,flatShading:true}));bk.position.set(0,-.35,1.25);fB.g.add(bk);
    const ch=[];for(let j=0;j<3;j++)for(let i=0;i<3-j%2;i++){const x=(i-(2-j%2)/2)*.95,y=-1.45-j*.6;ch.push(new T.TorusGeometry(.32,.055,6,14,Math.PI).rotateZ(Math.PI).translate(x,y,1.0))}fB.g.add(new T.Mesh(mergeGeometries(ch),neonM))}fB.g.scale.setScalar(.84);fB.g.position.y=.05;
  // 문어 대장: 둥근 머리, 춤추는 다리
  const ocM=new T.MeshStandardMaterial({color:'#c22a4e',metalness:.05,roughness:.32,emissive:'#ff4a5e',emissiveIntensity:.05}),gO=new T.Group(),legs=[];{const h=new T.Mesh(new T.SphereGeometry(3.05,36,24),ocM);h.scale.set(1.04,1.0,.62);h.position.y=1.1;gO.add(h);const pts2=[];for(let i=0;i<60;i++){const a=i/60*6.2832;pts2.push(V(Math.cos(a)*3.32,1.1+Math.sin(a)*3.18,.1))}gO.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts2,true),150,.10,6,true),neonM));
    for(let i=0;i<8;i++){const x=(i-3.5)/3.5,q=x<0?-1:1,c=new T.CatmullRomCurve3([V(0,0,0),V(x*.9,-1.3,.3),V(x*2.2,-2.2,.4),V(x*3.0+q*.5,-1.8,.3),V(x*3.1+q*.9,-1.1,.2)]),gm=new T.TubeGeometry(c,22,.46,9,false),a=gm.attributes.position;for(let j=0;j<23;j++){const p=c.getPointAt(j/22),k=1-.8*(j/22);for(let u=0;u<10;u++){const y=j*10+u;a.setXYZ(y,p.x+(a.getX(y)-p.x)*k,p.y+(a.getY(y)-p.y)*k,p.z+(a.getZ(y)-p.z)*k)}}gm.computeVertexNormals();const m=new T.Mesh(gm,ocM);m.position.set(x*1.9,-1.0,-.1+(i%2)*.5);m.userData.i=i;gO.add(m);legs.push(m)}
    const hat=new T.Mesh(new T.CylinderGeometry(1.15,1.3,.95,30),new T.MeshStandardMaterial({color:'#ffe2a0',roughness:.6,emissive:'#ffb84a',emissiveIntensity:.18}));hat.position.set(.7,4.35,.1);hat.rotation.z=-.2;const br=new T.Mesh(new T.CylinderGeometry(2.0,2.0,.16,36),hat.material);br.position.set(.6,3.9,.1);br.rotation.z=-.2;const bd=new T.Mesh(new T.TorusGeometry(1.29,.12,8,36).rotateX(Math.PI/2),neonM);bd.position.set(.62,4.08,.1);bd.rotation.z=-.2;gO.add(hat,br,bd);gO.scale.setScalar(.80);gO.position.y=-.35}
  const foeL=new T.PointLight('#ffe2bd',0,30,1.2);foeL.position.set(2.5,4.5,9);foe.add(foeL);foe.add(gM,gT,fH.g,fC.g,gR,fB.g,gO);const SH={star:{g:gS,m:starM,em:'#ff8a1f',f:[0,-.1,1.12,1]},mask:{g:gM,m:maskM,em:'#ff3a14',f:[0,-1.60,1.80,.97]},troll:{g:gT,m:rockM,em:'#2fff9a',f:[0,-.05,2.0,.84]},horn:{g:fH.g,m:fH.m,em:'#ff3a24',f:[0,-1.05,.95,.86]},cat:{g:fC.g,m:fC.m,em:'#6a5bff',f:[0,-.35,1.0,.98]},robot:{g:gR,m:roM,em:'#26d0ff',f:[0,-.05,1.25,.92]},owl:{g:fB.g,m:fB.m,em:'#1fd6c0',f:[0,.31,1.15,1.32]},octo:{g:gO,m:ocM,em:'#ff4a5e',f:[0,.35,1.75,.86]}};let shape='star';
  // ---------- 곡마다 다른 소품 ----------
  // 청사초롱: 위는 붉고 아래는 푸른 등
  const NL0=12,lanG=new T.LatheGeometry([[.16,-.98],[.34,-.85],[.60,-.45],[.66,0],[.60,.45],[.34,.85],[.16,.98]].map(a=>new T.Vector2(a[0],a[1])),16),lan=new T.InstancedMesh(lanG,new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 q,n;varying float s;void main(){q=position;n=normal;s=instanceMatrix[3][0];gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 q,n;varying float s;uniform float beat,en,t;void main(){float y=q.y/.95;vec3 red=vec3(1.,.10,.05),blue=vec3(.04,.20,1.);vec3 c=mix(blue,red,smoothstep(-.14,-.10,y));float g=exp(-y*y*2.2)*(.55+.45*beat)*(.5+.6*en);c*=(.16+g*.9)*(.72+.28*abs(sin(atan(q.z,q.x)*4.)));c+=vec3(1.,.62,.25)*g*.55*smoothstep(.1,1.,abs(n.z));c=mix(c,vec3(.02),step(.93,abs(y)));c+=vec3(1.,.8,.35)*step(abs(y+.12),.035)*.7;gl_FragColor=vec4(c,1.);}`}),NL0);lan.frustumCulled=false;add(lan);
  // 수정: 길가에 솟은 돌
  const NK=30,cg=new T.ConeGeometry(.5,1,5,1);cg.translate(0,.5,0);const cryI=new T.InstancedMesh(cg.toNonIndexed(),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 q,n,col;void main(){q=position;n=normalize(mat3(instanceMatrix)*normal);col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 q,n,col;uniform float beat,en;void main(){vec3 m=normalize(n);float l=pow(max(0.,dot(m,normalize(vec3(.35,.25,.9)))),2.);float up=q.y;vec3 c=col*(.02+l*.20*(.3+up))+col*pow(up,2.4)*(.35+1.1*beat*en)+vec3(1.)*pow(up,9.)*.5*(.3+beat);gl_FragColor=vec4(c,1.);}`}),NK);cryI.frustumCulled=false;add(cryI);{const m=new T.Object3D();for(let i=0;i<NK;i++){const q=i%2?1:-1,z=-3-Math.pow(((i*.618)%1),.8)*33,x=q*(2.9+((i*.377)%1)*(2.4+Math.abs(z)*.20)),h=1.1+((i*.731)%1)*2.6+Math.abs(z)*.05;m.position.set(x,-1.0,z);m.scale.set(.75+h*.24,h*1.1,.75+h*.24);m.rotation.set(((i*.29)%1-.5)*.4,i,-q*(.1+((i*.53)%1)*.35));m.updateMatrix();cryI.setMatrixAt(i,m.matrix);cryI.setColorAt(i,C(i%9===0?'#ff7a2a':i%3===0?'#a05bff':'#2fff95'))}}
  // 앰프 벽: 길 양쪽에 쌓은 스피커통이 박에 맞춰 울린다
  const NA=20,ampI=new T.InstancedMesh(new T.BoxGeometry(1.9,1.5,1.0),new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 q,n;varying float s;void main(){q=position;n=normal;s=instanceMatrix[3][0]+instanceMatrix[3][1]*3.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 q,n;varying float s;uniform float beat,en;uniform vec3 cA,cB,cG;void main(){vec3 c=vec3(.016,.016,.024)*(1.+n.y);if(n.z>.5){vec2 p=q.xy;float e=min(.95-abs(p.x),.75-abs(p.y));c+=mix(cA,cB,step(0.,s))*exp(-e*20.)*(.5+.6*beat*en);vec2 u=vec2(abs(p.x)-.45,p.y+.12);float r=length(u)/.42;c+=vec3(.05,.05,.07)*smoothstep(1.,.96,r)*(.5+.5*sin(r*22.))+cG*exp(-abs(r-1.)*16.)*(.14+.55*beat*en)+cG*exp(-r*r*9.)*(.08+.9*beat*en);c+=cG*step(abs(p.y-.55),.05)*step(abs(p.x),.7)*step(.5,fract(p.x*7.))*(.5+.5*en);}gl_FragColor=vec4(c,1.);}`}),NA);ampI.frustumCulled=false;ampI.visible=false;add(ampI);{const m=new T.Object3D();for(let i=0;i<NA;i++){const q=i%2?1:-1,j=(i>>1)%5,h=i>=10?1:0;m.position.set(q*(3.75+j*.75),-.35+h*1.56,-5.5-j*5.2);m.rotation.set(0,-q*.38,0);m.updateMatrix();ampI.setMatrixAt(i,m.matrix)}}
  function setWorld(w){
    [w.lanes[0],w.lanes[1],w.lanes[1],w.lanes[0]].forEach((c,i)=>{LC[i].set(c);keyM[i].userData.body.material.emissive.set(c)});w.pads.forEach((c,i)=>DC[i].set(c));GOLD.set(w.accent);
    U.cA.value.set(w.lanes[0]);U.cB.value.set(w.lanes[1]);U.cG.value.set(w.hot);U.kC.value.fromArray(w.cool);U.kP.value.fromArray(w.pink);U.kG.value.fromArray(w.gold);U.kind.value=w.back;
    kt=w.kit==='violin'?'guitar':w.kit;pads=padSets[kt];for(const k in kits)kits[k].visible=k===kt;plec.visible=w.kit==='guitar';bow.visible=w.kit==='violin';if(w.kit==='drum')for(const l of[1,2]){const u=pads[l].userData;u.shell.material.color.set(w.pads[l]);u.shell.material.emissive.set(w.pads[l]);u.head.material.uniforms.col.value.set(w.pads[l])}
    lasers.forEach((l,i)=>l.material.uniforms.col.value.set(w.laser[i%2]));for(let i=0;i<NC;i++)crowd.setColorAt(i,C(i%5===0?w.accent:w.lanes[i%3?0:1]).multiplyScalar(.9));crowd.instanceColor.needsUpdate=true;
    shape=w.shape;for(const k in SH)SH[k].g.visible=k===shape;const f=SH[shape].f;face.position.set(f[0],f[1],f[2]);face.scale.setScalar(f[3]);foeL.intensity=w.shape==='star'?0:w.shape==='mask'?46:w.shape==='troll'?60:34;foeL.color.set(w.shape==='troll'?'#d6ffe9':'#ffe2bd');ampI.visible=w.kit==='guitar';if(kt==='guitar'){const b=kits.guitar.userData.body;w.kit==='violin'?b.color.set('#7a3212'):b.color.set(w.lanes[1]).multiplyScalar(.42);b.emissive.set(w.kit==='violin'?'#ff7a30':w.lanes[1])}for(const s of sticks)s.visible=kt==='drum'||kt==='samul';lan.visible=w.back===1;cryI.visible=w.back===2;mood='';drawFace('smug')}
  let mood='',ribA=0;const TC=new T.Color();function drawFace(m){if(m===mood)return;mood=m;const g=fx;g.fillStyle='#000';g.fillRect(0,0,128,128);g.fillStyle=g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';
    const eye=(x,f)=>{g.save();g.translate(x,52);f();g.restore()},arc=(x,y,r,a,b)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()},ln=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
    if(shape==='mask'){const ex=33,ey=38;g.lineWidth=8; // 웃는 눈과 큰 입
      for(const s of[-1,1])eye(64+s*ex,()=>{g.translate(0,ey-52);if(m==='evil'){g.beginPath();g.moveTo(-16,s>0?6:-9);g.lineTo(16,s>0?-9:6);g.lineTo(s>0?-6:6,13);g.fill()}else if(m==='ko'){ln(-10,-9,10,9);ln(10,-9,-10,9)}else if(m==='hurt'){ln(s*13,-8,-s*8,1);ln(-s*8,1,s*13,9)}else{arc(0,10,15,Math.PI*1.12,Math.PI*1.88);g.lineWidth=4;ln(s*17,2,s*24,-3);ln(s*18,8,s*26,8);g.lineWidth=8}});
      const mo=(w,h,y)=>{g.beginPath();g.moveTo(64-w,y);g.quadraticCurveTo(64,y+h*.35,64+w,y);g.quadraticCurveTo(64,y+h*2,64-w,y);g.fill();g.fillStyle='#000';for(let i=-2;i<=2;i++)g.fillRect(64+i*w*.36-1,y,2.5,h*.5);g.fillStyle='#fff'};
      if(m==='sing'||m==='laugh')mo(34,26,88);else if(m==='evil'){g.lineWidth=7;g.beginPath();g.moveTo(32,94);for(let i=0;i<=8;i++)g.lineTo(32+i*8,i%2?106:94);g.stroke()}else if(m==='hurt'||m==='ko')arc(64,118,20,Math.PI*1.15,Math.PI*1.85);else mo(32,15,90)}
    else if(shape==='troll'){for(const s of[-1,1])eye(64+s*31,()=>{g.translate(0,12);if(m==='ko'){ln(-9,-9,9,9);ln(9,-9,-9,9)}else if(m==='hurt'){ln(s*12,-8,-s*6,1);ln(-s*6,1,s*12,9)}else if(m==='laugh'){arc(0,6,11,Math.PI,0)}else{const k=m==='evil'?1.25:m==='sing'?1.1:.9;g.beginPath();g.moveTo(-15*k,(s>0?5:-7)*k);g.quadraticCurveTo(0,-2,15*k,(s>0?-7:5)*k);g.quadraticCurveTo(s*4,17*k,-15*k,(s>0?5:-7)*k);g.fill()}})}
    else
    if(m==='smug'){for(const s of[-1,1])eye(64+s*22,()=>{g.fillRect(-10,-3,20,11);ln(-s*-11,-13+(s>0?0:0),s*-9+0,-8)});arc(68,74,17,.15,1.9)}
    else if(m==='sing'){for(const s of[-1,1])eye(64+s*22,()=>arc(0,6,10,Math.PI,0));g.beginPath();g.ellipse(64,86,15,13,0,0,7);g.fill()}
    else if(m==='evil'){for(const s of[-1,1])eye(64+s*22,()=>{g.beginPath();g.moveTo(-12,s>0?6:-10);g.lineTo(12,s>0?-10:6);g.lineTo(10*(s>0?1:-1)*-1+0,12);g.fill()});g.beginPath();g.moveTo(40,80);for(let i=0;i<=6;i++)g.lineTo(40+i*8,i%2?92:80);g.stroke()}
    else if(m==='hurt'){for(const s of[-1,1])eye(64+s*22,()=>{ln(s*9,-9,-s*6,1);ln(-s*6,1,s*9,11)});arc(64,96,13,Math.PI*1.1,Math.PI*1.9)}
    else if(m==='ko'){for(const s of[-1,1])eye(64+s*22,()=>{ln(-9,-9,9,9);ln(9,-9,-9,9)});g.beginPath();g.moveTo(44,90);for(let i=0;i<=5;i++)g.lineTo(44+i*8,i%2?84:93);g.stroke()}
    else if(m==='laugh'){for(const s of[-1,1])eye(64+s*22,()=>{ln(-9,6,0,-6);ln(0,-6,9,6)});g.beginPath();g.arc(64,76,20,0,Math.PI);g.fill()}
    else{for(const s of[-1,1])eye(64+s*22,()=>{g.beginPath();g.ellipse(0,0,8,12,0,0,7);g.fill()});arc(64,78,14,.2,Math.PI-.2)}
    if(shape==='owl')g.clearRect(0,70,128,58);  // 올빼미는 입 대신 부리
    ftex.needsUpdate=true}
  drawFace('smug');

  // ---------- 튀는 빛 ----------
  const NP=1400,pp=new Float32Array(NP*3),pc=new Float32Array(NP*3),ps=new Float32Array(NP),pv=new Float32Array(NP*3),pl=new Float32Array(NP),pm=new Float32Array(NP),pg=new Float32Array(NP),pb=new Float32Array(NP*3);let pi=0;
  const pgG=new T.BufferGeometry();pgG.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pgG.setAttribute('color',new T.BufferAttribute(pc,3).setUsage(T.DynamicDrawUsage));pgG.setAttribute('size',new T.BufferAttribute(ps,1).setUsage(T.DynamicDrawUsage));
  const ptsM=add(new T.Points(pgG,shader(`attribute float size;varying vec3 c;uniform float px;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(90.,size*px/-m.z);}`,`varying vec3 c;void main(){vec2 u=gl_PointCoord*2.-1.;float d=length(u);if(d>1.)discard;gl_FragColor=vec4(c*(pow(1.-d,2.)*1.4+exp(-d*9.)*2.),1.);}`,{vertexColors:true,uniforms:{px:{value:600}}})));ptsM.frustumCulled=false;ptsM.renderOrder=9;
  function spark(x,y,z,vx,vy,vz,col,size,life,grav=9){const i=pi=(pi+1)%NP;pp.set([x,y,z],i*3);pv.set([vx,vy,vz],i*3);pb.set([col.r,col.g,col.b],i*3);pl[i]=pm[i]=life;ps[i]=size;pg[i]=grav}
  // 퍼지는 고리와 솟는 빛기둥
  const mkFx=(n,geo,fs,o)=>Array.from({length:n},()=>{const m=new T.Mesh(geo,shader(`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fs,{uniforms:{col:{value:C('#fff')},a:{value:0}},side:T.DoubleSide,depthTest:false}));m.visible=false;m.renderOrder=o;m.userData={l:0,d:1};return add(m)});
  const rings=mkFx(16,new T.PlaneGeometry(1,1),`varying vec2 u;uniform vec3 col;uniform float a;void main(){float r=length(u);float e=1.-a;gl_FragColor=vec4((col*exp(-abs(r-.86)*(14.+20.*a))*2.+vec3(1.)*exp(-abs(r-.86)*46.)*1.2+col*pow(max(0.,1.-r),2.)*e*.9)*e*e,1.);}`,7);
  const pillars=mkFx(10,new T.PlaneGeometry(1,1).translate(0,.5,0),`varying vec2 u;uniform vec3 col;uniform float a;void main(){float x=abs(u.x),y=u.y*.5+.5;gl_FragColor=vec4((col*exp(-x*4.5)*.8+vec3(1.)*exp(-x*18.)*.8)*pow(max(0.,1.-y),1.7)*max(0.,1.-x)*(1.-a)*(1.-a)*1.2,1.);}`,8);
  const stars4=mkFx(10,new T.PlaneGeometry(1,1),`varying vec2 u;uniform vec3 col;uniform float a;void main(){float e=1.-a;vec2 p=abs(u);float s=exp(-p.x*30.)*exp(-p.y*3.)+exp(-p.y*30.)*exp(-p.x*3.);gl_FragColor=vec4((mix(col,vec3(1.),.6)*s*2.2+col*exp(-length(u)*6.)*1.2)*e*smoothstep(1.,.6,max(p.x,p.y)),1.);}`,8);
  const pop=(arr,x,y,z,sx,sy,col,d,rot=0,grow=.6)=>{const m=arr.find(m=>!m.visible)||arr[0];m.visible=true;m.position.set(x,y,z);m.userData={l:0,d,sx,sy,grow};m.rotation.set(rot,0,0);m.material.uniforms.col.value=col;m.material.uniforms.a.value=0;m.scale.set(sx*(1-grow),sy,1)};
  // 서로에게 날리는 공격
  const bolts=[];const boltG=new T.SphereGeometry(.34,14,10);function bolt(mine,power=1){const col=mine?C('#7ff3ff'):C('#ff2a3a'),m=add(new T.Mesh(boltG,new T.MeshBasicMaterial({color:col.clone().multiplyScalar(2.4)})));m.userData={l:0,d:mine?.42:.5,mine,col,power,x:(Math.random()-.5)*2.4};bolts.push(m)}
  // 안개 방해
  const fogs=[0,1,2].map(i=>{const m=add(new T.Mesh(new T.PlaneGeometry(7.4,3.3),shader(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;uniform float t,fog,s;${NOISE}void main(){vec2 p=abs(u-.5)*2.;float n=fb(u*vec2(4.,2.2)+vec2(t*.5+s*3.,-t*.25));float a=smoothstep(1.,.25,p.x)*smoothstep(1.,.15,p.y)*smoothstep(.02,.34,n)*fog;float li=step(.985,fract(sin(floor(t*14.)+s*7.)*431.))*exp(-abs(u.x-.5-.2*sin(u.y*9.+s))*30.);gl_FragColor=vec4(vec3(.05,.01,.05)+vec3(.62,.05,.22)*n*n*1.3+vec3(1.,.5,.6)*li*2.,a*.98);}`,{blending:T.NormalBlending,uniforms:{s:{value:i}},depthTest:false})));m.position.set(0,1.05,-5.6-i*2.5);m.renderOrder=5+i*.1;m.visible=false;return m});

  // ---------- 후처리 ----------
  const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:0}));comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new T.Vector2(4,4),.52,.5,.72);comp.addPass(bloom);{const m=bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );','vec4 texel = texture2D( tDiffuse, vUv ); texel.rgb = clamp( texel.rgb, 0.0, 12.0 ); if ( !( dot( texel.rgb, vec3( 1.0 ) ) < 100.0 ) ) texel = vec4( 0.0 );');if(!m.fragmentShader.includes('< 100.0'))console.error('bloom guard missing')}
  const fin=new ShaderPass({uniforms:{tDiffuse:{value:null},ca:{value:0},t:{value:0},low:{value:0},red:{value:0},grey:{value:0},asp:{value:1}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float ca,t,low,red,grey,asp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
    void main(){vec2 d=u-.5;float r=dot(d,d);vec2 o=d*(.0012+ca*.022)*(1.+r*3.);vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);
      if(!(dot(c,vec3(1.))<9999.))c=vec3(0.);c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.62);c*=1.-r*.55;float g=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(g)*vec3(.7,.75,.95),grey);c+=vec3(.9,.02,.06)*(red*r*2.2+low*r*1.1*(.7+.3*sin(t*9.)));
      c=pow(c,vec3(1./1.5));c=clamp(c*1.2-.045,0.,1.);c=mix(c,c*c*(3.-2.*c),.35);c+=(h(u+fract(t))-.5)*.018;gl_FragColor=vec4(c,1.);}`});comp.addPass(fin);

  // ---------- 화면 크기에 맞춘 시점 ----------
  const KEYH=.095;let fy=6.5,fs0=1,W=1,H=1,ratio=1,base={y:0,z:0,rx:0,fov:60},halfN=1,hitY=0;
  function resize(w,h,dpr,sb=0){W=w;H=h;const asp=w/h;const fov=asp<.75?64:asp<1.3?56:48,tf=Math.tan(fov*Math.PI/360),ny0=asp<.75?-.56:-.60,
      nyHit=-1+2*(Math.max(h*KEYH,44)+sb*.6)/h; // 건반은 화면 맨 아래에 낮게 붙인다. sb: 아이폰 아래 막대 자리
    halfN=asp<.8?.995:clamp(.80/asp**.72,.40,.95);const dep=2.06/(halfN*tf*asp),below=Math.atan(-nyHit*tf),th=(asp<.75?.60:asp<1.3?.50:.42)-Math.atan(-ny0*tf)+below; // th: 카메라가 치는 선을 내려다보는 각. 지평선 높이는 그대로 두고 길만 아래로 늘인다
    const dist=dep/Math.cos(below);base={y:Math.sin(th)*dist,z:Math.cos(th)*dist,rx:-(th-below),fov};cam.fov=fov;cam.aspect=asp;cam.updateProjectionMatrix();
    U.asp.value=asp;U.hz.value=Math.tan(th-below)/tf;hitY=(1-(nyHit*.5+.5))*h;
    // 큰북은 별 그린 앞면 윗부분이 치는 선과 화면 끝 사이에 보이게 올리고 카메라 쪽으로 눕힌다
    {const c=Math.cos(base.rx),n=Math.sin(base.rx),a=-.42-(below-Math.atan(-ny0*tf))*1.6,u=.6*Math.cos(a),dz=2.2+.6*Math.sin(a)-base.z,top=y=>{const dy=y+u-base.y;return(dy*c+dz*n)/((dy*n-dz*c)*tf)};let y=.36;while(y<1.2&&top(y)<mix(nyHit,-1,.4))y+=.02;kick.position.y=y;kick.rotation.x=a}
    {const hz=U.hz.value,av=1-hz,c=hz+av*(asp<.75?.46:.44),D=base.z+33;fy=base.y+Math.tan(base.rx+Math.atan(c*tf))*D;fs0=Math.min(1.15,av*(asp<.75?.40:.40)*tf*D/4.3)}setRatio(dpr)}
  function setRatio(r){ratio=r;{const n=(devicePixelRatio||1)<1.6?4:0;if(comp.renderTarget1.samples!==n){comp.renderTarget1.samples=comp.renderTarget2.samples=n;comp.renderTarget1.dispose();comp.renderTarget2.dispose()}}R.setPixelRatio(r);R.setSize(W,H,false);comp.setPixelRatio(r);comp.setSize(W,H);bloom.setSize(W*r*.5,H*r*.5);ptsM.material.uniforms.px.value=H*r*.9;fin.uniforms.asp.value=W/H}

  // ---------- 움직임 ----------
  const S={shake:0,ca:0,red:0,evil:0,foeHurt:0,foeX:0,ko:0,morph:0,swapT:0,punch:0,laugh:0,sing:0,next:0,titleT:0},tmpM=new T.Matrix4();
  const padTop=l=>S.morph>.5?pads[l].userData.top:.06;
  function hit(l,g,kind,big){const col=kind?DC[l]:LC[l],x=lx(l),y=kind?pads[l].userData.top:.08,z=kind===1?.3:0;U.burst.value.setComponent(l,g?1:.5);hitL.color.copy(col);hitL.intensity=g===2?16:8;hitL.position.set(x,1.5,.7);
    if(kind){strike(l)}else keyM[l].userData.k=1;
    pop(rings,x,y+.02,z,g===2?2.5:1.8,g===2?2.5:1.8,col,.34,-Math.PI/2,.75);if(g){pop(pillars,x,y,z,1.25,g===2?6.2:3.4,col,.30,0,.0)}
    if(g===2)pop(stars4,x,y+.25,z+.1,2.3,2.3,col,.22,0,.35);
    const n=g===2?20:g?9:4;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=1.6+Math.random()*(g===2?5.2:3);spark(x+(Math.random()-.5)*.5,y+.08,z,Math.cos(a)*s*.75,2.2+Math.random()*(g===2?6.6:3.6),Math.sin(a)*s*.5+.6,Math.random()<.35?WHITE:col,.10+Math.random()*.13,.35+Math.random()*.45,13)}
    S.punch=Math.max(S.punch,g===2?.55:.25);if(big)S.shake=Math.max(S.shake,.12)}
  let hand=0;function strike(l){const p=pads[l].userData;p.k=1;p.w=0;if(p.kind==='btn')return;if(p.kind==='str'){bow.userData.v*=-1;const u=plec.userData;u.tx=lx(l);u.k=1;u.d=-u.d;return}if(p.kind==='cym'){p.vx+=p.hh?1.5:p.small?2.6:5.2;p.vz+=(Math.random()-.5)*(p.small?2:5);if(!p.hh&&!p.small)S.shake=Math.max(S.shake,.10)}
    const s=l<1?sticks[0]:l>2?sticks[1]:sticks[hand^=1];const u=s.userData;u.x=u.tx=lx(l);u.k=1;u.ty=u.y=p.top;}
  function miss(l){U.press.value.setComponent(l,0);S.red=Math.max(S.red,.5);S.ca=Math.max(S.ca,.22);S.laugh=.7}
  function attack(){bolt(true)}
  function guard(){for(let i=0;i<3;i++)setTimeout(()=>bolt(true,1.6),i*90);S.shake=.25}
  function warn(){S.evil=1;setTimeout(()=>bolt(false),420)}
  function ko(){S.ko=.001;S.shake=1;S.ca=1;U.flash.value=2.2;for(let k=0;k<260;k++){const a=Math.random()*6.283,b=Math.random()*2-1,s=4+Math.random()*17;spark(foe.position.x,foe.position.y,foe.position.z+1,Math.cos(a)*s,b*s,Math.sin(a)*s*.6+4,Math.random()<.5?GOLD:Math.random()<.5?LC[1]:LC[0],.5+Math.random()*.8,1+Math.random()*1.5,4)}}
  function firework(){const x=(Math.random()-.5)*16,y=6+Math.random()*6,z=-24+Math.random()*8,col=[GOLD,LC[0],LC[1],WHITE][Math.random()*4|0];for(let k=0;k<70;k++){const a=Math.random()*6.283,c=Math.random()*2-1,s=5+Math.random()*2,q=Math.sqrt(1-c*c);spark(x,y,z,Math.cos(a)*q*s,c*s,Math.sin(a)*q*s,col,.34,.9+Math.random()*.7,3)}}

  const c4=['x','y','z','w'];
  /* 한 장면: t 곡 시간, info {notes, beat, energy, drum(0~1 목표), hot, foe, me, combo, pressed[], held[], haz, over, title} */
  function step(dt,t,I){
    const dec=(k)=>Math.exp(-dt*k);U.t.value+=dt;fin.uniforms.t.value=U.t.value%10;U.beat.value=I.beat;U.en.value+=(I.energy-U.en.value)*(1-dec(5));U.hot.value+=(I.hot-U.hot.value)*(1-dec(6));U.flash.value*=dec(5);
    S.shake*=dec(6);S.ca*=dec(5);S.red*=dec(4);S.evil*=dec(1.5);S.punch*=dec(12);S.foeHurt*=dec(3.4);S.laugh=Math.max(0,S.laugh-dt);hitL.intensity*=dec(11);
    U.evil.value+=((I.haz?.55:0)+S.evil*.6-U.evil.value)*(1-dec(5));const fogOn=I.haz==='fog'?1:0;U.fog.value+=(fogOn-U.fog.value)*(1-dec(4));for(const f of fogs)f.visible=U.fog.value>.02;
    for(let l=0;l<4;l++){const c=['x','y','z','w'][l];U.press.value[c]+=((I.pressed[l]?1:0)-U.press.value[c])*(1-dec(I.pressed[l]?40:14));U.burst.value[c]*=dec(9)}
    // 건반 ↔ 드럼
    const mt=I.drum;S.morph+=clamp(mt-S.morph,-dt*2.2,dt*2.2);const m=S.morph,kd=sm(m*2),ku=sm(m*2-1);U.drum.value=m;keys.visible=kd<.999;keys.position.y=-kd*2.6;kit.visible=m>.45;kit.position.y=-(1-ku)*3.4+Math.sin(ku*Math.PI)*.25;
    if(m>.4&&m<1&&mt)for(let i=0;i<3;i++)spark((Math.random()-.5)*4,.1,.3+Math.random()*.6,(Math.random()-.5),3+Math.random()*5,0,GOLD,.16,.6,6);
    for(let l=0;l<4;l++){const u=keyM[l].userData;u.k*=dec(I.held[l]?1:10);const tgt=I.pressed[l]?-.10:0;u.y+=(tgt-u.y)*(1-dec(38));keyM[l].position.y=u.y;u.body.material.emissiveIntensity=u.k*.9+(I.pressed[l]?.35:0);u.lip.material.uniforms.k.value=u.k+(I.pressed[l]?.4:0)+(I.held[l]?.8:0);
      const p=pads[l].userData;p.k*=dec(p.kind==='str'?(I.held[l]?.4:4.5):8);if(p.kind==='str'){strU.k.value[c4[l]]=p.k+(I.pressed[l]?.12:0)+(I.held[l]?.25:0)}else if(p.kind==='btn'){pads[l].material.uniforms.k.value=p.k+(I.held[l]?.5:0);p.y+=((I.pressed[l]||p.k>.8?-.07:.02)-p.y)*(1-dec(40));pads[l].position.y=p.y}else if(p.kind==='drum'){p.w=Math.min(1.2,p.w+dt*3.6);p.head.material.uniforms.k.value=p.k+(I.pressed[l]?.15:0);p.head.material.uniforms.w.value=p.w;p.shell.material.emissiveIntensity=.22+p.k*1.3+I.beat*.12;pads[l].position.y=p.y-p.k*.05}
      else{p.vx+=(-p.ax*(p.hh?190:70)-p.vx*(p.hh?11:2.6))*dt;p.vz+=(-p.az*70-p.vz*2.6)*dt;p.ax+=p.vx*dt;p.az+=p.vz*dt;p.piv.rotation.set(p.tx+clamp(p.ax,-.7,.7),0,p.tz+clamp(p.az,-.5,.5));if(p.hh)p.topM.position.y=.05+.05*Math.max(0,p.k)*Math.abs(Math.sin(U.t.value*60));p.mt.emissiveIntensity=.05+p.k*.55;p.halo.material.uniforms.k.value=p.k}}
    if(kits.guitar.visible){const u=plec.userData;u.k*=dec(10);u.x+=(u.tx-u.x)*(1-dec(34));plec.position.set(u.x+u.d*.17*(1-u.k*2.),.34+.30*(1-u.k),.72);plec.rotation.set(.55-.5*u.k,0,u.d*(.25-.6*u.k));if(bow.visible){const b=bow.userData,sp=1.1+3.2*u.k+(I.held.some(Boolean)?1.2:0);b.x+=b.v*dt*sp;if(Math.abs(b.x)>1.3)b.v=-Math.sign(b.x);b.x=clamp(b.x,-1.35,1.35);bow.position.set(b.x,.20+.10*(1-u.k),.36);bow.rotation.set(.35,.05,(u.x)*-.035)}}
    else for(const s of sticks){const u=s.userData;u.k*=dec(9);u.x+=(u.tx-u.x)*(1-dec(30));const up=sm(1-u.k);u.y+=(u.ty-u.y)*(1-dec(30));s.position.set(u.x+u.s*.42,u.y+.34+up*.12,1.72);s.rotation.set(mix(-.21,.62,up),u.s*.28,0,'YXZ')}
    // 노트
    let nt=0,ng=0,nl=0,np=0,nr=0,nc=0,nk=0;const put=(q,i,x,y,z,sx,sy,sz,col,ry=0)=>{D.position.set(x,y,z);D.scale.set(sx,sy,sz);D.rotation.set(0,ry,0);D.updateMatrix();q.setMatrixAt(i,D.matrix);q.setColorAt(i,col)};
    for(const n of I.notes){const dz=(n.t-t)*SPEED;if(dz>LEN*.93)break;const heldNow=n.done===1&&n.hold&&I.held[n.lane]===n;if((n.done===1&&!heldNow)||dz<-3.2-(n.hold||0)*SPEED)continue;if(nt+np+nr+nc+nk>MAXN-4)break;
      let l=n.lane;if(n.from!=null){const u=sm((dz-SPEED*.42)/(SPEED*.42));l=mix(n.lane,n.from,u)}
      const x=lx(l),dead=n.done===2,fadeIn=clamp((LEN*.93-dz)/6),col=(n.kind?DC:LC)[n.lane].clone();if(n.dbl)col.copy(GOLD);if(n.from!=null)col.lerp(C('#5dff8f'),.75);col.multiplyScalar((dead?.18:1)*fadeIn);
      const z=heldNow?0:-dz;if(!n.kind){const y=.10+(z>0?-z*.12:0);if(!heldNow)put(tile,nt++,x,y,z,1,1,1.0,col);put(glow,ng++,x,.03,z,2.1,1,1.9,col.clone().multiplyScalar(.55));if(n.hold){const L=Math.max(0,(heldNow?(n.t+n.hold-t):n.hold)*SPEED);if(nl<12)put(tail,nl++,x,.05,z,.62,1,L,col.clone().multiplyScalar(heldNow?1.6:.8))}}
      else if(n.kind===2){const y=.24+(z>0?-z*.10:0);if(!heldNow){if(kt==='pad')put(puck,np++,x,y,z,1.05,1,1.05,col);else put(pickN,nk++,x,y,z,1.02,1,1.02,col)}put(glow,ng++,x,.03,z,2.0,1,2.0,col.clone().multiplyScalar(.5));if(n.hold){const L=Math.max(0,(heldNow?(n.t+n.hold-t):n.hold)*SPEED);if(nl<12)put(tail,nl++,x,.07,z,.5,1,L,col.clone().multiplyScalar(heldNow?1.7:.85))}}
      else{const top=pads[n.lane].userData.top,y=mix(top+.08,.22,sm(dz/12))+(z>0?-z*.6:0),zz=z+.28;put(glow,ng++,x,.03,zz,1.9,1,1.9,col.clone().multiplyScalar(.5));if(n.lane===1||n.lane===2)put(puck,np++,x,y,zz,1,1,1,col);else{put(ringN,nr++,x,y,zz,1.12,1,1.12,col);put(cymN,nc++,x,y,zz,1,1,1,col,U.t.value*3)}}}
    tile.count=nt;glow.count=ng;tail.count=nl;puck.count=np;ringN.count=nr;cymN.count=nc;pickN.count=nk;for(const q of[tile,glow,tail,puck,ringN,cymN,pickN]){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
    for(let l=0;l<4;l++)if(I.held[l]&&Math.random()<dt*70)spark(lx(l)+(Math.random()-.5)*.6,.1,0,(Math.random()-.5)*2,3+Math.random()*4,0,Math.random()<.4?WHITE:(I.held[l].kind?DC:LC)[l],.13,.45,9);
    // 조명
    const e=U.en.value,T0=U.t.value;for(const b of beams){const {s,j}=b.userData;b.rotation.z=s*(-.12+.42*Math.sin(T0*(.5+e*1.3)+j*1.1+(s>0?0:1.7)))+s*.12;b.rotation.x=.12;b.material.uniforms.k.value=(.05+.34*e*(.35+.65*I.beat))*(I.dark?.25:1);b.material.uniforms.col.value.copy(I.haz?C('#ff1f35'):I.hot>.5&&j%2?GOLD:s>0?LC[1]:LC[0])}
    for(let i=0;i<lasers.length;i++){const l=lasers[i],on=I.hot>.5?1:0;l.material.uniforms.k.value+=((on*(.30+.85*I.beat))-l.material.uniforms.k.value)*(1-dec(9));l.visible=l.material.uniforms.k.value>.01;l.rotation.z=(i-(lasers.length-1)/2)*(.17+.05*Math.sin(T0*1.7))+.35*Math.sin(T0*.9+(i%2)*3.1)}
    for(let i=0;i<NC;i++){const c=cr[i],w=Math.sin(T0*4.6+c.p*.4+c.x*.3);D.position.set(c.x+w*.10,c.y+c.a*(I.beat*.6+.4*Math.abs(w))*(.4+e),c.z);D.rotation.set(0,0,w*.42*(.4+e));D.scale.setScalar(1);D.updateMatrix();crowd.setMatrixAt(i,D.matrix)}crowd.instanceMatrix.needsUpdate=true;
    // 라이벌
    const hurt=S.foeHurt;if(S.ko)S.ko+=dt;const kq=S.ko;foe.visible=kq<2.2;foe.position.set(Math.sin(T0*.8)*.7+(Math.random()-.5)*hurt*1.6,fy+Math.sin(T0*1.6)*.25+I.beat*.35*e-(kq?kq*kq*3.2:0),-33+(S.evil>.5?S.evil*3:0)-hurt*2.5);foe.rotation.set(-.06-hurt*.35,Math.sin(T0*.7)*.22+(kq?kq*7:0),Math.sin(T0*1.1)*.08+(kq?kq*2.4:0));const fs=fs0*(1+I.beat*.05*e)*(I.title?1.1:1);foe.scale.setScalar(fs);
    const ev=clamp(U.evil.value*1.6),bl=hurt>.25&&Math.sin(T0*60)>0;neonM.color.copy(GOLD).lerp(C('#ff2030'),ev).multiplyScalar((1.2+I.beat*.8*e)*(bl?.25:1)*(I.foe<30&&!I.title&&Math.sin(T0*23)>.6?.35:1));face.material.uniforms.col.value.copy(GOLD).lerp(C('#ff2030'),ev);{const q=SH[shape];q.m.emissive.set(ev>.3?'#ff1020':q.em);q.m.emissiveIntensity=.03+hurt*.9+ev*.14}
    if(shape==='mask'){for(const b of brows){const q=b.userData.q;b.rotation.z=q*(ev*.42-hurt*.35-.05*Math.sin(T0*3.));b.position.y=1.55+I.beat*.22*e-ev*.25}
      const n=ribbon.userData.n,R0=5.2+1.2*e,w=1.4+e*2.6;ribA+=dt*w;for(let i=0;i<=n;i++){const k=i/n,a=ribA-k*(3.6+e*1.2),rr=R0*Math.pow(Math.sin(Math.min(1,k*1.5)*1.571),.8)*(1-.12*k),x=Math.cos(a)*rr,z=Math.sin(a)*rr*.62,y=5.9+Math.sin(a*2.+T0*2.)*.35-k*k*2.2+Math.sin(k*3.1)*1.1,h=.24+.10*Math.sin(k*9.-T0*5.);ribP.set([x,y+h,z,x,y-h,z],i*6)}ribbon.geometry.attributes.position.needsUpdate=true}
    if(shape==='owl')for(const w of wings){const q=w.userData.q;w.rotation.z=q*(.10+.20*Math.sin(T0*2.6)+I.beat*.22*e);w.rotation.y=-q*(.25+.2*Math.sin(T0*2.6+1.))}
    if(shape==='octo')for(const m of legs){const i=m.userData.i;m.rotation.z=.20*Math.sin(T0*3.1+i*1.1)*(1+e);m.position.y=-1.0+.22*I.beat*e*(i%2?1:-1)}
    if(shape==='troll'){jaw.position.y=-.10-I.beat*.75*e-(S.laugh>0?.3*Math.abs(Math.sin(T0*18)):0);jaw.rotation.x=I.beat*.10;gT.userData.cm.emissiveIntensity=.45+I.beat*1.1*e+hurt;gT.userData.cm.emissive.copy(GOLD).lerp(C('#ff2030'),ev)}
    if(lan.visible){for(let i=0;i<NL0;i++){const q=i%2?1:-1,j=i>>1;D.position.set(q*(3.15+j*.85),2.5+j*.50+.10*Math.sin(T0*1.3+i),-4.2-j*5.4);D.rotation.set(0,0,Math.sin(T0*1.7+i*1.9)*.10*(1+e)+q*I.beat*.05);D.scale.setScalar(.70+j*.06);D.updateMatrix();lan.setMatrixAt(i,D.matrix)}lan.instanceMatrix.needsUpdate=true}
    {let i=0;const bb=I.beats||[];for(let a=I.beat0||0;a<bb.length&&i<18;a++){const dz=(bb[a]-t)*SPEED;if(dz<-3)continue;if(dz>LEN*.9)break;D.position.set(0,.012,-dz);D.rotation.set(0,0,0);D.scale.set(1,1,1);D.updateMatrix();beatL.setMatrixAt(i,D.matrix);const k=a%4?.10:.34,fd=clamp((LEN*.9-dz)/12);beatL.setColorAt(i,TC.setRGB(.55*k*fd,.78*k*fd,k*fd));i++}beatL.count=i;beatL.instanceMatrix.needsUpdate=true;beatL.instanceColor.needsUpdate=true}
    drawFace(kq?'ko':hurt>.2?'hurt':U.evil.value>.45?'evil':S.laugh>0||I.over==='lose'?'laugh':I.foe<30&&!I.title?'hurt':I.beat>.55&&e>.6?'sing':I.title?'plain':'smug');
    // 공격
    for(let i=bolts.length-1;i>=0;i--){const b=bolts[i],u=b.userData;u.l+=dt/u.d;const k=Math.min(1,u.l),q=u.mine?k:1-k,arc=Math.sin(k*Math.PI);b.position.set(mix(0,foe.position.x,q)+u.x*arc,mix(.8,foe.position.y,q)+arc*2,mix(.5,foe.position.z+1.5,q));b.scale.setScalar(mix(.6,2.2,q));for(let s=0;s<4;s++)spark(b.position.x,b.position.y,b.position.z,(Math.random()-.5)*2,(Math.random()-.5)*2,(Math.random()-.5)*2,u.col,mix(.35,1.1,q),.35,0);
      if(k>=1){scene.remove(b);b.material.dispose();bolts.splice(i,1);if(u.mine){S.foeHurt=Math.min(1.4,S.foeHurt+.75*u.power);U.flash.value=.8;S.shake=Math.max(S.shake,.3);for(let j=0;j<44;j++){const a=Math.random()*6.283,s=5+Math.random()*9;spark(foe.position.x,foe.position.y,foe.position.z+2,Math.cos(a)*s,Math.sin(a)*s,3+Math.random()*5,Math.random()<.5?GOLD:u.col,.6,.7,3)}}else{S.shake=.55;S.ca=.8;S.red=.9;for(let j=0;j<60;j++)spark((Math.random()-.5)*4,.2,(Math.random()-.5)*2,(Math.random()-.5)*7,2+Math.random()*6,(Math.random()-.5)*5,u.col,.2,.6,9)}}}
    for(const arr of[rings,pillars,stars4])for(const f of arr){if(!f.visible)continue;const u=f.userData;u.l+=dt/u.d;if(u.l>=1){f.visible=false;continue}const k=1-(1-u.l)**3;f.material.uniforms.a.value=u.l;f.scale.set(u.sx*(1-u.grow+u.grow*k),arr===pillars?u.sy*(.5+.5*k):u.sy*(1-u.grow+u.grow*k),1)}
    for(let i=0;i<NP;i++){if(pl[i]<=0){if(ps[i]){ps[i]=0;pc[i*3]=pc[i*3+1]=pc[i*3+2]=0}continue}pl[i]-=dt;const j=i*3,k=Math.max(0,pl[i]/pm[i]);pv[j+1]-=pg[i]*dt;const dr=dec(1.2);pv[j]*=dr;pv[j+2]*=dr;pp[j]+=pv[j]*dt;pp[j+1]+=pv[j+1]*dt;pp[j+2]+=pv[j+2]*dt;if(pp[j+1]<.04&&Math.abs(pp[j])<2&&pv[j+1]<0){pp[j+1]=.04;pv[j+1]*=-.4}const b=k*k*1.5;pc[j]=pb[j]*b;pc[j+1]=pb[j+1]*b;pc[j+2]=pb[j+2]*b}
    pgG.attributes.position.needsUpdate=pgG.attributes.color.needsUpdate=pgG.attributes.size.needsUpdate=true;
    if(kq&&I.over==='win'){S.next-=dt;if(S.next<0){S.next=.32;firework()}}
    // 카메라
    const sh=S.shake*.35,sx=(Math.random()-.5)*sh,sy=(Math.random()-.5)*sh,tl=I.title?1:0;S.titleT+=(tl-S.titleT)*(1-dec(3));const q=S.titleT;
    cam.position.set(sx+Math.sin(T0*.4)*.05+q*Math.sin(T0*.35)*.9,base.y+sy-S.punch*.03+q*.4,base.z-S.punch*.06+q*1.2);cam.rotation.set(base.rx+q*.10,q*Math.sin(T0*.35)*.10,Math.sin(T0*.5)*.004+sx*.03);const fv=base.fov-I.beat*e*.55;if(Math.abs(cam.fov-fv)>.001){cam.fov=fv;cam.updateProjectionMatrix()}
    fin.uniforms.ca.value=S.ca;fin.uniforms.red.value=S.red;fin.uniforms.low.value=I.me<30&&!I.title?1:0;fin.uniforms.grey.value+=((I.over==='lose'?.75:0)-fin.uniforms.grey.value)*(1-dec(3));
  }
  // 처음 보일 때 끊기지 않도록 모든 모양과 빛을 시작 전에 한 번 그려 둔다
  function warm(){
    const all=[kit,keys,...fogs,...lasers,...rings,...pillars,...stars4],was=all.map(o=>o.visible),b=new T.Mesh(boltG,new T.MeshBasicMaterial({color:WHITE}));scene.add(b);all.forEach(o=>o.visible=true);
    const cull=[];scene.traverse(o=>{if(o.isMesh||o.isPoints){cull.push([o,o.frustumCulled]);o.frustumCulled=false}});
    const cnt=[tile,glow,tail,puck,ringN,cymN,pickN];D.position.set(0,-50,0);D.scale.setScalar(.01);D.updateMatrix();for(const q of cnt){q.setMatrixAt(0,D.matrix);q.setColorAt(0,WHITE);q.count=1;q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
    for(const m of['smug','sing','evil','hurt','ko','laugh','plain'])drawFace(m);comp.render();const px=new Uint8Array(4),gl=R.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);comp.render();
    cull.forEach(([o,c])=>o.frustumCulled=c);all.forEach((o,i)=>o.visible=was[i]);scene.remove(b);for(const q of cnt)q.count=0;comp.render()}
  function reset(){S.ko=0;S.foeHurt=S.evil=S.shake=S.ca=S.red=S.laugh=0;S.morph=0;for(const b of bolts)scene.remove(b);bolts.length=0;pl.fill(0)}
  const laneAt=(x,y)=>{const n=(x/W*2-1)/halfN*2.06+2;return Math.max(0,Math.min(3,Math.floor(n)))};
  return {resize,setRatio,warm,setWorld,step,render:()=>comp.render(),reset,hit,miss,attack,guard,warn,ko,strike,laneAt,flash:v=>{U.flash.value=Math.max(U.flash.value,v)},shake:v=>{S.shake=Math.max(S.shake,v)},get ratio(){return ratio},get hitY(){return hitY},get halfN(){return halfN},info:R.info,S};
}
