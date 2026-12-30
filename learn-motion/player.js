// 장면을 화면에 올리고 돌리는 부분. 화면 밖, 다른 탭, 움직임 줄이기에서는 멈춘다.
// frame: 단원의 큰 액자. 세 번 보여 주고 결론 장면에서 쉰다. 끌어서 시각을 옮길 수 있다.
// card: 목록의 작은 그림. 결론 장면에 멈춰 있다가 가리키거나(PC) 가운데 오면(폰) 한 바퀴 돌고 제자리에 선다.
import {kit} from './kit.js';
const live=new Set,calm=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,last=0;
const tick=now=>{raf=0;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;for(const p of live)p.step(dt);if(live.size&&!document.hidden)raf=requestAnimationFrame(tick);else last=0};
const wake=()=>{if(!raf&&live.size&&!document.hidden)raf=requestAnimationFrame(tick)};
document.addEventListener('visibilitychange',wake);
// 장면이 쓰는 한글만 골라 글꼴을 미리 받는다
const font=s=>{const h=[...new Set(s.draw.toString().match(/[가-힣]/g)??[])].join('');return Promise.all([['italic 20px KaTeX_Math','abcfgkruvxyABOPQθαβμσ'],['20px KaTeX_Main','0123456789ABCD+−×=%π'],...(h?[['600 16px "IBM Plex Sans KR"',h+'0123']]:[])].map(([f,t])=>document.fonts.load(f,t).catch(()=>0)))};
export function mount(canvas,scene,{mode='frame',rounds=3,onstate=()=>{}}={}){
  const g=canvas.getContext('2d');let W=0,H=0,dpr=1,home=mode=='card'?scene.poster??scene.still:scene.still,t=mode=='card'?home:0,loop=0,seen=false,want=mode=='frame'&&!calm.matches,left=rounds,settle=false;
  if(calm.matches)t=home;
  const paint=()=>{if(!W)return;g.setTransform(dpr,0,0,dpr,0,0);const K=kit(g,W,H,scene.subject);K.bg();scene.draw(K,t,loop);onstate({t,dur:scene.dur,playing:live.has(P)})};
  const P={step(dt){const t0=t;t+=dt;if((settle||left<=0)&&t0<home&&t>=home){t=home;settle=false;want=false;sync();paint();return}if(t>=scene.dur){t-=scene.dur;loop++;left--}paint()}};
  const sync=()=>{const on=want&&seen&&W>0;if(on!=live.has(P)){on?live.add(P):live.delete(P);if(on)wake();onstate({t,dur:scene.dur,playing:on})}};
  const size=()=>{const r=canvas.getBoundingClientRect();if(r.width<2)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);const w=Math.round(W*dpr),h=Math.round(H*dpr);if(canvas.width!=w||canvas.height!=h){canvas.width=w;canvas.height=h}paint();sync()};
  const ro=new ResizeObserver(size);ro.observe(canvas);
  const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()},{threshold:mode=='card'?.6:.25});io.observe(canvas);
  font(scene).then(paint);
  const api={play(){left=rounds;settle=false;if(mode=='frame'&&t==home&&left)t=0;want=true;sync()},pause(){want=false;sync();paint()},toggle(){live.has(P)?api.pause():api.play()},rest(){settle=true},seek(x){t=Math.max(0,Math.min(scene.dur-.001,x));want=false;sync();paint()},destroy(){live.delete(P);ro.disconnect();io.disconnect()},get playing(){return live.has(P)},get time(){return t}};
  return api}
// 목록 카드: PC는 가리킬 때, 폰은 화면 가운데에 가장 가까운 카드 하나만 움직인다
export function cards(list){if(calm.matches)return;const hover=matchMedia('(hover:hover)').matches;
  if(hover){for(const{host,player}of list){host.addEventListener('pointerenter',()=>player.play());host.addEventListener('pointerleave',()=>player.rest());host.addEventListener('focusin',()=>player.play());host.addEventListener('focusout',()=>player.rest())}return}
  let cur=null,q=0;const pick=()=>{q=0;let best=null,d=innerHeight*.38;for(const c of list){const r=c.host.getBoundingClientRect(),m=Math.abs(r.top+r.height/2-innerHeight/2);if(m<d-1){d=m;best=c}}if(best!=cur){cur?.player.rest();cur=best;cur?.player.play()}};
  addEventListener('scroll',()=>{if(!q)q=setTimeout(pick,140)},{passive:true});pick()}
