import {PIECES,ROOMS} from './motion.js';
import {drawStage,layout} from './stage.js';
import {segments} from './mathtext.js';
// 매쓰랩으로 옮길 때 바꿀 곳은 여기뿐이다
const DATA='data/works.json';
const $=id=>document.getElementById(id),el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(k=>k!=null));return e};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),still=matchMedia('(prefers-reduced-motion: reduce)'),cv=$('view'),g=cv.getContext('2d'),N=PIECES.length-1;
let works={},W=1,H=1,dpr=1,p=0,goal=0,vel=0,last=0,shown=-1,open=false,inset={b:0,r:0},want={b:0,r:0},drag=null,scale=1,slow=0,frames=0,dirty=true,play=!still.matches;
const clocks=PIECES.map(q=>q.at),clock=i=>clocks[i];
const wide=()=>innerWidth>=760;

// ── 화면 ──
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(W*H)))*scale;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);if(open)room();dirty=true}
function frame(now){requestAnimationFrame(frame);const raw=now-last,dt=clamp(raw/1000,0,.05);last=now;if(document.hidden||!$('record').hidden||!$('list').hidden)return;
  // 임계 감쇠 스프링으로 다음 액자 앞까지 걷는다
  if(!drag){const w=5.2,x=p-goal,c=vel+w*x,e=Math.exp(-w*dt);p=goal+(x+c*dt)*e;vel=(vel-w*c*dt)*e;if(Math.abs(p-goal)<5e-4&&Math.abs(vel)<5e-3){if(p!==goal)dirty=true;p=goal;vel=0}}
  for(const k of['b','r']){const d=want[k]-inset[k];if(Math.abs(d)>.4){inset[k]+=d*(1-Math.exp(-dt*11));dirty=true}else inset[k]=want[k]}
  PIECES.forEach((q,i)=>{const d=Math.abs(i-p);if(d<.6&&play)clocks[i]+=dt;else if(d>=1)clocks[i]=q.at});
  const still_=!play&&p===goal&&!drag;if(still_&&!dirty)return;dirty=false;
  g.setTransform(dpr,0,0,dpr,0,0);drawStage(g,{W,H,p,inset,clock});label();
  // 느린 기기에서는 해상도를 낮춘다
  if(raw<200){slow=slow*.95+raw*.05;if(++frames>70&&slow>25&&scale>.5){scale*=.75;frames=0;size()}}}
function label(){const i=clamp(Math.round(p),0,N),far=Math.abs(p-i)>.22;$('label').classList.toggle('away',far||open&&!wide());$('more').classList.toggle('away',far||open);if(i===shown)return;shown=i;const w=works[PIECES[i].id];
  $('title').textContent=w.title;$('name').textContent=w.name;$('count').textContent=`${i+1} / ${N+1}`;$('all').setAttribute('aria-label',`작품 목록 열기, 지금 ${N+1}점 가운데 ${i+1}번`);$('prev').disabled=i===0;$('next').disabled=i===N;
  try{history.replaceState(null,'','#'+w.id)}catch{}if(open)fill()}
function go(i){goal=clamp(i,0,N);if(Math.abs(goal-p)>2.2)p=goal-Math.sign(goal-p)*1.15; // 먼 액자는 바로 앞에서부터 걷는다
  if(still.matches){p=goal;vel=0}dirty=true}

// ── 해설: 두세 문장, 그 안에서 한 번 더 누르면 학생 기록 ──
function fill(){const w=works[PIECES[shown].id];$('noteText').textContent=w.note;$('acts').replaceChildren(el('button',{type:'button',className:'act',onclick:()=>record(w)},'학생 기록 읽기'),...(w.app?[el('a',{className:'act alt',href:w.app.url,target:'_blank',rel:'noopener'},'웹앱 해 보기')]:[]));room()}
function room(){const n=$('note');want=wide()?{b:0,r:n.offsetWidth}:{b:n.offsetHeight,r:0}}
function note(on){if(on===open)return;open=on;document.body.classList.toggle('open',on);$('note').hidden=!on;$('more').setAttribute('aria-expanded',String(on));if(on){fill();$('noteClose').focus({preventScroll:true})}else{want={b:0,r:0};$('more').focus({preventScroll:true})}dirty=true}
const tex=(s,displayMode=false)=>{try{return window.katex?.renderToString(s,{throwOnError:true,strict:'ignore',trust:false,displayMode})}catch{return null}};
const math=(node,text)=>{for(const q of segments(text,s=>tex(s)))if(q.html){const m=el('span');m.innerHTML=q.html;node.append(m)}else node.append(q.s);return node};
const FIELDS=[['처음 세운 예상','hypothesis'],['탐구 계획','plan'],['바꿀 조건과 자료','conditions'],['수행 과정','process'],['실패와 수정','revision'],['결과와 근거','evidence'],['수학적 해석','interpretation'],['결론','conclusion'],['한계와 주의할 점','limits'],['새로운 질문','next']];
function record(w){const fx=el('div',{className:'fx'}),h=tex(w.math,true);if(h){const m=el('div');m.innerHTML=h;fx.append(m)}else fx.append(w.math);fx.append(el('p',{},w.mathLabel));
  const a=el('article',{},el('h2',{tabIndex:-1},w.title),el('p',{className:'who'},`${w.name} · ${w.subject}`),el('h3',{},'탐구 질문'),math(el('p',{className:'q'}),w.question),fx);
  for(const[t,k]of FIELDS)if(w.raw[k])a.append(el('h3',{},`학생 기록 · ${t}`),math(el('p',{className:'raw'}),w.raw[k]));
  a.append(el('div',{className:'side'},el('h3',{},'전시 설명'),el('p',{},w.readingNote),w.recordNote?el('p',{},w.recordNote):null));
  $('record').replaceChildren(el('div',{className:'bar'},el('button',{type:'button',onclick:shut},'닫기')),a);$('record').hidden=false;$('record').scrollTop=0;a.firstChild.focus({preventScroll:true})}
function shut(){$('record').hidden=true;$('record').replaceChildren();dirty=true;$('acts').firstChild?.focus({preventScroll:true})}

// ── 작품 목록: 방마다 작은 그림을 걸어 둔다 ──
let made=null;
function list(on){$('list').hidden=!on;if(!on){dirty=true;$('all').focus({preventScroll:true});return}if(open)note(false);
  if(!made){made=[];let n=0;const box=el('div',{className:'rooms'});for(const[name,ids]of ROOMS){const row=el('div',{className:'row'});for(const id of ids){const i=n++,c=el('canvas',{width:168,height:252}),b=el('button',{type:'button',onclick:()=>{$('list').hidden=true;go(i);dirty=true;$('more').focus({preventScroll:true})}},c,el('span',{},works[id].name));b.setAttribute('aria-label',`${i+1}번 ${works[id].title.replace(/\n/g,' ')}, ${works[id].name}`);made.push({b,c,i});row.append(b)}box.append(el('section',{},el('h2',{},name),row))}
    $('list').append(box);let k=0;(function paint(){for(let j=0;j<5&&k<made.length;j++,k++){const m=made[k];PIECES[m.i].draw(m.c.getContext('2d'),PIECES[m.i].face??PIECES[m.i].at,168,252)}if(k<made.length)requestAnimationFrame(paint)})()}
  made.forEach(m=>m.b.setAttribute('aria-current',String(m.i===shown)));const m=made[shown];m.b.focus({preventScroll:true});m.b.scrollIntoView?.({block:'center'})}

// ── 걷기 ──
cv.addEventListener('pointerdown',e=>{if(drag||e.button)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,p,t:e.timeStamp,l:0,v:0,axis:0};vel=0;cv.setPointerCapture?.(e.pointerId)});
cv.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.axis){if(Math.hypot(dx,dy)<9)return;d.axis=Math.abs(dx)>=Math.abs(dy)?1:2}
  const m=(d.axis===1?dx:dy)/(d.axis===1?layout(W,H,inset).gap*.9:H*.7),dt=Math.max(1,e.timeStamp-d.t);d.v=.6*d.v+.4*(m-d.l)/dt*1000;d.l=m;d.t=e.timeStamp;let q=d.p-m;if(q<0)q*=.3;if(q>N)q=N+(q-N)*.3;p=q;dirty=true});
const lift=(e,cancel)=>{const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;dirty=true;if(!d.axis){goal=Math.round(goal);if(cancel)return;const L=layout(W,H,inset),x=e.clientX;if(x<L.x-L.edge)go(goal-1);else if(x>L.x+L.w+L.edge)go(goal+1);else if(still.matches&&!play){play=true}else note(!open);return}
  const base=Math.round(d.p);vel=-clamp(d.v,-6,6);const m=-(d.l+d.v*.2);go(base+(Math.abs(m)>.16?Math.sign(m):0))};
cv.addEventListener('pointerup',e=>lift(e,false));cv.addEventListener('pointercancel',e=>lift(e,true));
let rest=0;cv.addEventListener('wheel',e=>{e.preventDefault();const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX,n=performance.now();if(n<rest||Math.abs(d)<6)return;rest=n+650;go(Math.round(goal)+Math.sign(d))},{passive:false});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='Escape'){if(!$('record').hidden)shut();else if(!$('list').hidden)list(false);else note(false);return}if(!$('record').hidden||!$('list').hidden)return;const s={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(s){e.preventDefault();go(Math.round(goal)+s)}else if(e.key==='Home')go(0);else if(e.key==='End')go(N);else if(e.key==='Enter'&&e.target===document.body)note(!open)});
$('prev').onclick=()=>go(goal-1);$('next').onclick=()=>go(goal+1);$('more').onclick=()=>note(true);$('noteClose').onclick=()=>note(false);$('all').onclick=()=>list(true);$('listClose').onclick=()=>list(false);
addEventListener('resize',size);addEventListener('hashchange',()=>{const i=PIECES.findIndex(q=>'#'+q.id===location.hash);if(i>=0&&i!==shown)go(i)});

async function boot(){const d=await(await fetch(DATA)).json();works=Object.fromEntries(d.works.map(w=>[w.id,w]));
  document.fonts?.load('800 40px Hahmlet','123원타포물선쌍곡').then(()=>{dirty=true}).catch(()=>{});
  const i=PIECES.findIndex(q=>'#'+q.id===location.hash);p=goal=Math.max(0,i);
  // 첫 화면에서 옆 액자를 살짝 보여 주어 옆으로 걸을 수 있음을 알린다
  if(p===0&&!still.matches)p=.16;size();last=performance.now();requestAnimationFrame(frame)}
boot().catch(e=>{console.error(e);$('title').textContent='전시를 불러오지 못했습니다.\n새로 고쳐 주세요.'});
