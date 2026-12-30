// 문제 하나를 화면에 올린다. 손잡이를 끌면 그림이 움직이고, 끝까지 가면 발상 한 줄과 식이 나온다.
import {kit,PAL,clamp,ease,out} from './kit.js';
import {palOf,vars} from './theme.js';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),live=new Set;let raf=0,last=0;
const loop=now=>{raf=0;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;for(const s of live)s.step(dt);if(live.size)raf=requestAnimationFrame(loop);else last=0};
const run=s=>{live.add(s);if(!raf)raf=requestAnimationFrame(loop)};
const FONTS=Promise.all([['italic 20px KaTeX_Math','fαβd'],['20px KaTeX_Main','0123456789−'],['600 16px "IBM Plex Sans KR"','가']].map(([f,t])=>document.fonts.load(f,t).catch(()=>0)));
const el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};
const tex=(s,display)=>katex.renderToString(s,{throwOnError:false,strict:false,displayMode:!!display});
// 수식과 바로 붙은 조사는 줄이 갈리지 않게 묶는다
export const md=s=>s.replace(/\$([^$]+)\$([^\s$]*)/g,(_,t,j)=>j||t.length<46?`<span class="nb">${tex(t)}${j}</span>`:tex(t));

// 한 장면을 멈춘 그림으로 그린다(발상 모아 보기에 쓴다)
export function still(canvas,s,p=1,q=1){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(r.width<2)return;canvas.width=r.width*d;canvas.height=r.height*d;const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);const K=kit(g,r.width,r.height,palOf(s));g.fillStyle=PAL[palOf(s)].bg;g.fillRect(0,0,r.width,r.height);s.draw(K,p,q)}

export function stage(s,{auto=false,wait=2.6}={}){
  const e=el('article','scene');e.id=s.id;
  e.innerHTML=`<div class="ask"><p>${md(s.q)}</p><h2>${md(s.ask)}</h2></div>
  <div class="pic"><canvas role="img" aria-label="${s.name}"></canvas><button type="button" class="grab" role="slider" aria-label="${s.drag}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></button></div>
  <div class="tell"><div class="hint"><span>${s.drag}</span><button type="button" class="go">그냥 보기</button></div>
  <div class="got"><p class="line">${md(s.line)}</p><p class="calc${s.f.length>36?" long":""}">${tex(s.f)}<button type="button" class="blank" aria-label="답 보기"><b>?</b><span>${tex(s.a)}</span></button></p><button type="button" class="paper" aria-expanded="false">답안지에는 이렇게</button><div class="write" hidden>${s.write.map(w=>`<p>${md(w)}</p>`).join('')}</div></div></div>`;
  const $=q=>e.querySelector(q),c=$('canvas'),g=c.getContext('2d'),h=$('.grab');let W=0,H=0,K=null,p=0,q=0,to=null,from=0,clock=0,span=1,move=ease,held=false,touched=false,seen=false,timer=0;
  const paint=()=>{if(!K)return;g.clearRect(0,0,W,H);s.draw(K,p,q);const[x,y]=s.at(K,p);h.style.transform=`translate(${x}px,${y}px)`;h.setAttribute('aria-valuenow',Math.round(p*100))};
  const done=()=>e.classList.toggle('done',p>=1);
  const size=()=>{const r=$('.pic').getBoundingClientRect();if(r.width<2)return;const d=Math.min(devicePixelRatio||1,2);if(W==r.width&&H==r.height)return;W=r.width;H=r.height;c.width=Math.round(W*d);c.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0);K=kit(g,W,H,palOf(s));paint()};
  const me={step(dt){
      if(to!=null&&!held){clock+=dt/span;p=clamp(from+(to-from)*move(clock));if(clock>=1){p=to;to=null}}
      const Q=p>=1&&!held?1:0;if(q!=Q)q=Q?Math.min(1,q+dt/1.5):Math.max(0,q-dt/.25);
      done();paint();if(to==null&&!held&&q==Q)live.delete(me)},el:e,
    // 처음부터 끝까지 움직인다
    play(){clearTimeout(timer);touched=true;e.classList.add('touched');if(calm.matches){p=1;q=1;done();paint();return}from=p>=1?0:p;p=from;q=0;clock=0;to=1;span=s.secs*Math.max(.35,1-p);move=ease;done();run(me)},
    set(P,Q){p=P;q=Q;to=null;live.delete(me);done();paint()},get p(){return p}};
  // 손을 떼면 가까운 끝으로 곧바로 자리를 잡는다
  const slide=x=>{to=x>.5?1:0;from=p;clock=0;span=.2+.6*Math.abs(to-p);move=out;run(me)};
  // 손가락에서 가장 가까운 길 위의 자리를 찾는다. 갑자기 건너뛰지 않게 지금 자리 둘레만 본다
  const near=(x,y)=>{let b=p,d=1e9;for(let i=-24;i<=24;i++){const t=clamp(p+i*.0125),a=s.at(K,t),D=(a[0]-x)**2+(a[1]-y)**2;if(D<d-.01){d=D;b=t}}return b};
  h.addEventListener('pointerdown',v=>{v.preventDefault();h.setPointerCapture(v.pointerId);held=true;touched=true;clearTimeout(timer);to=null;e.classList.add('touched','held')});
  h.addEventListener('pointermove',v=>{if(!held)return;const r=c.getBoundingClientRect();p=near(v.clientX-r.left,v.clientY-r.top);done();paint()});
  const up=()=>{if(!held)return;held=false;e.classList.remove('held');slide(p)};h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);h.addEventListener('lostpointercapture',up);
  h.addEventListener('keydown',v=>{const d={ArrowRight:.08,ArrowUp:.08,ArrowLeft:-.08,ArrowDown:-.08}[v.key];if(d){v.preventDefault();clearTimeout(timer);touched=true;e.classList.add('touched');to=null;p=clamp(p+d);if(p<1)q=0;done();run(me)}else if(v.key=='Enter'||v.key==' '){v.preventDefault();me.play()}});
  $('.go').onclick=()=>me.play();c.onclick=()=>me.play();
  $('.blank').onclick=v=>v.currentTarget.classList.add('open');
  const w=$('.write'),b=$('.paper');b.onclick=()=>{w.hidden=!w.hidden;b.setAttribute('aria-expanded',!w.hidden)};
  new ResizeObserver(size).observe($('.pic'));
  new IntersectionObserver(([x])=>{seen=x.isIntersecting;clearTimeout(timer);if(seen&&auto&&!touched&&!calm.matches)timer=setTimeout(()=>{if(!touched)me.play()},wait*1000)},{threshold:.55}).observe($('.pic'));
  vars(e,PAL[palOf(s)]);
  FONTS.then(paint);e.stage=me;return e}
