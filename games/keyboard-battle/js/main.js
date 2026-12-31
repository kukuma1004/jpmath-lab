import {chart,Battle,LEVELS} from './battle.js?v=6';
import {createGfx} from './gfx.js?v=5';
import {WORLDS,barAt} from './songs.js?v=3';
const $=i=>document.getElementById(i),mix=(a,b,u)=>a+(b-a)*u;
const cv=$('cv');let G;try{G=createGfx(cv)}catch(e){$('title').classList.add('off');$('note').textContent='이 기기에서는 3D 화면을 열 수 없어요. 다른 브라우저나 기기로 열어 주세요.';throw e}
let songs=[],song,W=WORLDS.star,beats=[],SF={},ctx=null,out=null,buf={},ready=null;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('jp_keybattle_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('jp_keybattle_'+k,JSON.stringify(v))}catch(e){}}};
let adj=Math.max(-.12,Math.min(.2,store.get('adj',0)));

// ---------- 소리 ----------
function audio(){
  if(!ctx){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});out=ctx.createGain();out.connect(ctx.destination)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
}
function shift(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.2|0);let m=0,at=0;for(let i=1;i<n;i++){const v=d[i-1]-d[i];if(v>m){m=v;at=i}}return m>.3?at/b.sampleRate-(.05+22/44100):0}
const raw={},cut={};const grab=n=>{if(raw[n])return raw[n];const c=cut[n]=window.AbortController?new AbortController():null,p=raw[n]=fetch('audio/'+n+'.mp3',c?{signal:c.signal}:{}).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>{if(cut[n]===c)delete cut[n];return b}).catch(e=>{if(raw[n]===p)delete raw[n];throw e});return p};
async function decode(n){if(buf[n])return buf[n];const a=(await grab(n)).slice(0);const b=await new Promise((ok,no)=>{const p=ctx.decodeAudioData(a,ok,no);if(p&&p.catch)p.catch(no)});return buf[n]={b,s:shift(b)}}
const live=new Set();
function playAt(B,at,off,dur,vol=1){const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=B.b;g.gain.value=vol;n.connect(g);g.connect(out);n.start(Math.max(ctx.currentTime,at),off+B.s,dur);live.add(n);n.onended=()=>live.delete(n);n.g=g;return n}
const sfx=(n,vol=1,at=0)=>{if(buf.sfx&&SF[n])playAt(buf.sfx,at,SF[n][0],SF[n][1],vol)};

// ---------- 한 판 ----------
let B=null,Ch=null,src=null,t0=0,mode='title',level='normal',paused=false,held=[null,null,null,null],holdSrc=[null,null,null,null],down=[0,0,0,0],autoI=0,run=0,demoT=0,hazard=null,fake=null,endAt=0;
const lat=()=>ctx?Math.min(.3,ctx.outputLatency||ctx.baseLatency||0):0;
const clock=()=>fake!==null?fake:mode==='play'||mode==='end'?ctx.currentTime-t0-lat()-adj:demoT;
async function begin(lv){
  const k=mid();if(k&&k.dataset.id!==song.id)pick(k.dataset.id,false); // 넘기자마자 눌러도 보이는 곡으로 시작한다
  audio();stopPreview();level=lv;const my=++run;show('load');
  try{await Promise.all([song.id+'-back',song.id+'-hits','sfx'].map(decode))}catch(e){show('title');$('note').textContent='소리를 못 불러왔어요. 다시 눌러 주세요.';return}
  if(my!==run)return;G.warm();audio();launch();
}
function launch(){
  stopAll();_hat=null;const my=run;Ch=chart(song,level,W.haz);B=new Battle(Ch,level);G.reset();held=[null,null,null,null];holdSrc=[null,null,null,null];down=[0,0,0,0];ptr.clear();autoI=0;hazard=null;paused=false;pops=[];
  if(fake===null){const bt=(song.bars[1]-song.bars[0])/4,b=bt<.36?bt*2:bt,at=ctx.currentTime+.6-Math.min(1-b*4-.12,-1);t0=at-.6;src=ctx.createBufferSource();src.buffer=buf[song.id+'-back'].b;src.connect(out);src.start(at,.6+buf[song.id+'-back'].s);
    for(let i=0;i<4;i++)sfx('stick',i===3?1:.8,t0+1-b*(4-i))}
  mode='play';show('play');hud(true);say(level==='sudden'?'한 번 틀리면 끝':'준비','go',1.2);
}
function stopAll(){if(src){try{src.stop()}catch(e){}src=null}for(const n of live){try{n.stop()}catch(e){}}live.clear()}
function quit(){run++;stopAll();if(ctx&&ctx.state==='suspended')ctx.resume();mode='title';B=null;paused=false;_hat=null;G.reset();demo();show('title');best()}
function pause(){if(mode!=='play'||paused||!B||B.over)return;paused=true;ctx.suspend();show('pause');$('adjv').textContent=Math.round(adj*1000)+''}
function resume(){if(!paused)return;let n=3;show('play');const my=run;const tick=()=>{if(my!==run||!paused)return;if(n){say(''+n,'go',.5);n--;setTimeout(tick,480)}else{paused=false;B.free=B.t+.8;ctx.resume()}};tick()}

// ---------- 치기 ----------
function press(l){
  down[l]=1;if(mode!=='play'||!B||paused)return;const t=clock(),n=B.press(l,t);if(!n){if(G.S.morph>.6)G.strike(l);return}
  if(fake===null){const H=buf[song.id+'-hits'],at=t0+n.t;if(n.twin!=null)playAt(H,at,hatTap().at,.09,.35);else{const s=playAt(H,at,n.at,n.dur);if(n.hold)holdSrc[l]=s}}
  if(n.hold)held[l]=n;
}
let _hat=null;const hatTap=()=>_hat||(_hat=song.hat?{at:song.hat[0]}:Ch.notes.find(n=>n.kind===1&&n.lane===0)||{at:0});
function release(l){down[l]=0;if(!B||mode!=='play')return;if(held[l])B.release(l,clock())}
const ptr=new Map();
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();const l=G.laneAt(e.clientX);ptr.set(e.pointerId,l);press(l)});
const up=e=>{if(ptr.has(e.pointerId)){const l=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(![...ptr.values()].includes(l))release(l)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
for(const k of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])stage.addEventListener(k,e=>{if(mode==='play')e.preventDefault()},{passive:false});
const KEYS={d:0,f:1,j:2,k:3,'ㅇ':0,'ㄹ':1,'ㅓ':2,'ㅏ':3},CODE={KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey)return;const l=CODE[e.code]??KEYS[e.key];if(l!=null){press(l);return}if(e.code==='Escape'){paused?resume():pause()}});
addEventListener('keyup',e=>{const l=CODE[e.code]??KEYS[e.key];if(l!=null)release(l)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopPreview()}});

// ---------- 글자 ----------
let pops=[],sayT=0,gradeT=0;
function say(txt,cls,sec=1){const e=$('say');e.textContent=txt;e.className='';void e.offsetWidth;e.className='on '+(cls||'');sayT=sec}
function grade(txt,cls){const e=$('grade');e.textContent=txt;e.className='';void e.offsetWidth;e.className='on '+cls;gradeT=.5}
const HZ={fog:'안개',double:'두 개씩',swap:'좌우 바꾸기'};
function hud(on){document.body.classList.toggle('playing',on)}
function show(p){for(const k of['title','load','pause','end'])$(k).hidden=k!==p;if(p==='title')place();$('pbtn').hidden=p!=='play';if(p==='title'||p==='end')hud(false)}
function handle(ev){
  for(const e of ev){
    if(e.type==='hit'){G.hit(e.n.lane,e.g,e.n.kind,e.n.kind===1&&e.n.lane===3);grade(e.g===2?'딱!':e.g?'좋아':'아슬',e.g===2?'p':e.g?'g':'o');bump($('combo'))}
    else if(e.type==='miss'){G.miss(e.n.lane);grade('놓침','m');if(held[e.n.lane]===e.n)held[e.n.lane]=null}
    else if(e.type==='stray')stray();
    else if(e.type==='holdEnd'){const l=e.n.lane;held[l]=null;const s=holdSrc[l];holdSrc[l]=null;if(!e.ok&&s&&ctx){try{s.g.gain.setTargetAtTime(0,ctx.currentTime,.03)}catch(x){}}else if(e.ok)G.hit(l,1,e.n.kind)}
    else if(e.type==='attack'){G.attack();if(fake===null)sfx('shot',.55);say(e.combo+' 연속!','atk',.9)}
    else if(e.type==='warn'){G.warn();if(fake===null)sfx('evil',.17);say('방해: '+HZ[e.h.type],'evil',1.5)}
    else if(e.type==='hazard')hazard=e.h.type;
    else if(e.type==='hazardEnd'){hazard=null;if(e.ok){G.guard();if(fake===null)sfx('guard',.3);say('되돌려주기!','atk',1.3)}}
    else if(e.type==='ko'){G.ko();if(fake===null)sfx('boom',.8);say('격파!','ko',2.2)}
    else if(e.type==='fail'){fail()}
    else if(e.type==='finish')finish(e.win);
  }
}
// 헛침: 빨간 글자와 화면 가장자리, 내 체력 막대가 한 번 번쩍. 마구 눌러도 초당 몇 번만 다시 그린다
let strayAt=-9;
function stray(){G.S.red=Math.max(G.S.red,.4);const t=clock();if(Math.abs(t-strayAt)<.16)return;strayAt=t;grade('헛침','m');$('mebar').parentNode.animate?.([{background:'#ff2a3a'},{background:'#0a0c1cb8'}],260)}
function bump(e){e.classList.remove('b');void e.offsetWidth;e.classList.add('b')}
function fail(){if(fake===null){sfx('down',.8);if(src){const r=src.playbackRate;r.setValueAtTime(1,ctx.currentTime);r.linearRampToValueAtTime(.05,ctx.currentTime+.9);const s=src;setTimeout(()=>{try{s.stop()}catch(e){}},950)}}finish(false,1.5)}
function finish(win,wait=win?2.6:1.2){mode='end';const my=run;learn();if(win&&fake===null)sfx('win',.6);if(!win&&B.me>0)say(W.foe+' 승리','evil',1.4);
  setTimeout(()=>{if(my!==run)return;const a=Math.round(B.acc()*1000)/10,[p,g,m]=B.n,st=!win?0:m===0?3:a>=88?2:1;
    $('endt').textContent=win?W.win:W.lose;$('stars').innerHTML='';for(let i=0;i<3;i++){const s=document.createElement('i');if(i<st)s.className='on';s.style.animationDelay=i*.18+'s';$('stars').append(s)}
    $('sc').textContent=B.score.toLocaleString();$('ac').textContent=a+'%';$('mc').textContent=B.best;$('ms').textContent=m;
    const k=bk(level),old=store.get(k,0),nw=B.score>old;if(nw)store.set(k,B.score);$('rec').textContent=nw&&old?'새 기록이에요':nw?'첫 기록이에요':'최고 '+old.toLocaleString();
    $('hint').textContent=win?'':B.by==='stray'?'노트가 없을 때 누르면 체력이 줄어요. 선에 닿을 때만 눌러 보세요.':B.me<=0?(level==='sudden'?'딱 한 번이었어요. 다시 해 봐요.':'놓치면 체력이 줄어요. 쉬움으로 몸을 풀어 보세요.'):'라이벌 체력이 '+Math.ceil(B.foe)+' 남았어요.';show('end')},wait*1000)}
// 치는 버릇에 맞춰 폰마다 다른 소리 늦음을 스스로 맞춘다
function learn(){const o=B.off.slice();if(o.length<24)return;o.sort((a,b)=>a-b);const m=o[o.length>>1];if(Math.abs(m)<.008)return;adj=Math.max(-.12,Math.min(.2,adj+m*.8));store.set('adj',adj)}
let learnN=0;function learnLive(){if(!B||B.off.length<20||B.off.length-learnN<20)return;learnN=B.off.length;const o=B.off.slice(-20).sort((a,b)=>a-b),m=o[10];if(Math.abs(m)>.018){const d=Math.max(-.02,Math.min(.02,m*.5));adj=Math.max(-.12,Math.min(.2,adj+d));B.off=B.off.map(x=>x-d);store.set('adj',adj)}}

// ---------- 매 장면 ----------
const EN={가락:.5,차오름:.72,터짐:1,쉼:.24,솔로:1,끝:.9};
function world(t){let en=.25,hot=0,drum=0,k=0;for(const [n,a,b] of song.sections){if(t>=a&&t<b){en=EN[n];if(n==='가락'&&a>20)en=.72;hot=n==='터짐'||n==='솔로'?1:0}if((n==='터짐'&&t>=a-1.0&&t<b-.25)||(n==='솔로'&&t>=a-1&&t<b+30))drum=1}
  let lo=0,hi=song.kicks.length;while(lo<hi){const m=lo+hi>>1;song.kicks[m]<=t?lo=m+1:hi=m}const d=lo?t-song.kicks[lo-1]:9;k=Math.exp(-d*7);const ph=((barAt(song,t)*4)%1+1)%1;if(d>.6)k=Math.max(k*.5,Math.exp(-ph*4)*.35);let b0=Math.max(0,Math.floor(barAt(song,t)*4)-1);return{energy:en,hot,drum,beat:t<.9?0:k,beats,beat0:b0}}
let dispS=0,dispMe=100,dispFoe=100;
function demo(at){Ch=chart(song,'normal',W.haz);demoT=at??song.sections[0][1]-.5;autoI=Ch.notes.findIndex(n=>n.t>=demoT);G.S.morph=0}
// 고른 곡을 들려주며 뒤에서 저절로 쳐 보인다
let prev=null;
function stopPreview(){if(!prev)return;const p=prev;prev=null;try{p.g.gain.cancelScheduledValues(ctx.currentTime);p.g.gain.setTargetAtTime(0,ctx.currentTime,.05);p.n.stop(ctx.currentTime+.3)}catch(e){}for(const n of live){try{n.stop()}catch(e){}}live.clear()}
function preview(){
  stopPreview();const a=song.bars[song.sections[1]?Math.max(0,barIdx(song.sections[2][1])-2):0],b=song.sections[2][2],at=ctx.currentTime+.12,n=ctx.createBufferSource(),g=ctx.createGain();
  n.buffer=buf[song.id+'-back'].b;n.connect(g);g.connect(out);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.85,at+.35);g.gain.setValueAtTime(.85,at+b-a-.5);g.gain.linearRampToValueAtTime(0,at+b-a);
  n.start(at,a+buf[song.id+'-back'].s,b-a);prev={n,g,t0:at-a,end:b};demo(a)}
const barIdx=t=>song.bars.findIndex(x=>x>t-1e-3);
let picking=0;
const awake=()=>ctx.state==='running'?null:new Promise(r=>{const f=()=>{if(ctx.state==='running'){ctx.removeEventListener('statechange',f);r()}};ctx.addEventListener('statechange',f)});
// ---------- 곡 카드: 옆으로 넘기면 가운데 온 곡이 골라진다 ----------
const row=$('songs'),still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;let at=[],settle=0,tick=0;
function cards(){
  row.innerHTML='';$('dots').innerHTML='';
  songs.forEach((s,i)=>{const b=document.createElement('button');b.className='card';b.dataset.id=s.id;
    const n=s.wave.length,d=s.wave.map((v,j)=>{const h=2+v*1.8;return`M${j*4+1} ${(20-h)/2}h2v${h}h-2z`}).join('');
    b.innerHTML=`<span class="in"><img src="cards/${s.id}.webp?v=1" alt="" width="640" height="800" draggable="false"${i>2?' decoding="async"':''}><strong></strong><span class="wv"></span></span>`;
    b.querySelector('strong').textContent=s.title;b.setAttribute('aria-label',s.title+', 라이벌 '+WORLDS[s.id].foe);b.style.setProperty('--gd',WORLDS[s.id].accent);b.style.setProperty('--ln',WORLDS[s.id].lanes[0]);
    const m=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${n*4} 20' preserveAspectRatio='none'><path d='${d}'/></svg>`)}")`,w=b.querySelector('.wv').style;w.webkitMaskImage=m;w.maskImage=m;
    b.onclick=()=>{if(mid()!==b){slide(b);return}audio();if(prev&&song.id===s.id)stopPreview();else pick(s.id)};
    row.append(b);$('dots').append(document.createElement('i'))})}
const measure=()=>{at=[...row.children].map(k=>[k,k.offsetLeft+k.offsetWidth/2,k.offsetWidth||1])};
const mid=()=>{const c=row.scrollLeft+row.clientWidth/2;let b=null,m=1e9;for(const [k,x] of at){const d=Math.abs(x-c);if(d<m){m=d;b=k}}return b};
const slide=k=>{const q=at.find(a=>a[0]===k);if(q)row.scrollTo({left:q[1]-row.clientWidth/2,behavior:still?'auto':'smooth'})};
const turn=d=>{const i=at.findIndex(a=>a[0]===mid())+d;if(at[i])slide(at[i][0])};
function mark(id){at.forEach(([k],i)=>{const on=k.dataset.id===id;if(on!==k.classList.contains('on')||!k.hasAttribute('aria-pressed')){k.classList.toggle('on',on);k.setAttribute('aria-pressed',on);$('dots').children[i].className=on?'on':''}})}
function lean(){tick=0;const c=row.scrollLeft+row.clientWidth/2;for(const [k,x,w] of at){const d=Math.max(-1.6,Math.min(1.6,(x-c)/w)),s=k.firstChild.style;s.transform=still?'':`perspective(760px) rotateY(${(-d*20).toFixed(1)}deg) scale(${(1-.13*Math.abs(d)).toFixed(3)})`;s.opacity=(1-.38*Math.min(1,Math.abs(d))).toFixed(2)}}
function place(){measure();const q=at.find(a=>song&&a[0].dataset.id===song.id);if(!q)return;row.scrollLeft=q[1]-row.clientWidth/2;lean()}
row.addEventListener('scroll',()=>{if(mode!=='title'||$('title').hidden)return;if(!tick)tick=requestAnimationFrame(lean);const k=mid();if(k)mark(k.dataset.id);clearTimeout(settle);
  settle=setTimeout(()=>{const k=mid();if(k&&mode==='title'&&!$('title').hidden&&k.dataset.id!==song.id)pick(k.dataset.id)},240)},{passive:true});
$('sl').onclick=()=>{audio();turn(-1)};$('sr').onclick=()=>{audio();turn(1)};
for(const k of['touchend','click'])$('title').addEventListener(k,()=>audio(),{passive:true});
addEventListener('keydown',e=>{if(mode!=='title'||$('title').hidden||e.repeat)return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();audio();turn(d)}});
let shownP=-1;const wave=()=>{const p=Math.round(demoT/song.length*100);if(p===shownP)return;shownP=p;const k=at.find(a=>a[0].dataset.id===song.id);if(k)k[0].style.setProperty('--pp',(prev?p:0)+'%')};
async function pick(id,sound=true){
  const my=++picking;stopPreview();song=songs.find(s=>s.id===id)||songs[0];W=WORLDS[song.id];store.set('song',song.id);_hat=null;
  beats=[];for(let i=0;i<song.bars.length-1;i++)for(let k=0;k<4;k++)beats.push(song.bars[i]+(song.bars[i+1]-song.bars[i])*k/4);
  document.documentElement.style.setProperty('--pk',W.lanes[1]);document.documentElement.style.setProperty('--gd',W.accent);
  mark(song.id);
  $('foeName').textContent=W.foe;$('tag').textContent='라이벌 '+W.foe+' · '+W.tag;best();
  for(const o of[buf,raw])for(const k in o)if(k!=='sfx'&&!k.startsWith(song.id+'-')){delete o[k];if(cut[k]){cut[k].abort();delete cut[k]}} // 폰 메모리를 아낀다
  G.setWorld(W);G.warm();G.reset();demo();
  if(!sound)return;audio();
  try{await Promise.all([song.id+'-back',song.id+'-hits','sfx'].map(decode))}catch(e){return}
  if(my!==picking){for(const k in buf)if(k!=='sfx'&&!k.startsWith(song.id+'-'))delete buf[k];return}
  await awake(); // 아이폰은 한 번 눌러야 소리가 열린다
  if(my===picking&&mode==='title'&&!$('title').hidden&&!document.hidden)preview();
}
function step(dt){
  const t=clock();let I;
  if(mode==='title'){
    if(prev){demoT=ctx.currentTime-prev.t0-lat();if(demoT>prev.end-.05){preview();demoT=ctx.currentTime-prev.t0-lat()}
      for(;autoI<Ch.notes.length&&Ch.notes[autoI].t<demoT+.2;autoI++){const n=Ch.notes[autoI];if(!n.dbl||n.twin==null)if(n.t<prev.end-.4)playAt(buf[song.id+'-hits'],prev.t0+n.t,n.at,n.dur,.85)}}
    else{demoT+=dt;if(demoT>song.sections[3][1]-.6)demo()}
    const w=world(demoT);for(const n of Ch.play)if(!n.done&&n.t<=demoT){n.done=1;if(n.t>demoT-.1)G.hit(n.lane,2,n.kind)}I={...w,energy:w.energy*.85,notes:Ch.play,pressed:[0,0,0,0],held:[null,null,null,null],haz:null,foe:100,me:100,combo:0,over:null,title:true};G.step(dt,demoT,I);wave();return}
  if(!B)return;
  if(!paused){B.update(t);handle(B.drain());if(mode==='play')learnLive();
    if(fake===null)for(;autoI<Ch.notes.length&&Ch.notes[autoI].t<t+.15;autoI++){const n=Ch.notes[autoI];if(n.auto&&!B.over&&t0+n.t>ctx.currentTime-.05){playAt(buf[song.id+'-hits'],t0+n.t,n.at,n.dur)}}}
  const w=world(t);G.step(paused?0:dt,t,{...w,energy:B.over==='lose'?.12:w.energy,hot:B.over==='lose'?0:B.over==='win'?1:w.hot,drum:w.drum,notes:Ch.play,pressed:down,held,haz:hazard,foe:B.foe,me:B.me,combo:B.combo,over:B.over,title:false,dark:B.over==='lose'});
  dispS+=(B.score-dispS)*Math.min(1,dt*14);dispMe+=(B.me-dispMe)*Math.min(1,dt*10);dispFoe+=(B.foe-dispFoe)*Math.min(1,dt*10);
  $('mebar').style.transform=`scaleX(${dispMe/100})`;$('foebar').style.transform=`scaleX(${dispFoe/100})`;$('score').textContent=Math.round(dispS).toLocaleString();
  const c=$('combo');c.style.opacity=B.combo>=4?1:0;c.firstChild.textContent=B.combo;
  $('lifes').classList.toggle('low',B.me<30);
  if((sayT-=dt)<0&&sayT>-1){$('say').className='';sayT=-2}if((gradeT-=dt)<0&&gradeT>-1){$('grade').className='';gradeT=-2}
}
let last=0,slow=0,frames=0,acc=0;
function frame(now){requestAnimationFrame(frame);if(window.__hold)return;const dt=Math.min(.05,(now-last)/1000||.016);const real=now-last;last=now;if(!song||document.hidden)return;step(dt);G.render();
  // 느린 기기에서는 해상도를 스스로 낮춘다
  if(real<250){acc+=real;if(++frames===45){const f=acc/45;if(f>21&&G.ratio>.8){slow++;if(slow>1){G.setRatio(Math.max(.8,G.ratio*.82));slow=0;store.set('ratio2',G.ratio)}}else slow=0;frames=0;acc=0}}}
const DPR=()=>Math.min(store.get('ratio2',9)||9,1.7,devicePixelRatio||1);
const size=()=>{const r=stage.getBoundingClientRect();if(r.width<2)return;G.resize(r.width,r.height,DPR(),parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb'))||0);const s=document.documentElement.style;s.setProperty('--hit',G.hitY+'px');s.setProperty('--H',r.height+'px');if(mode==='title'&&!$('title').hidden)place()};
new ResizeObserver(size).observe(stage);
const bk=l=>(l==='easy'||l==='normal'?'best2_':'best_')+(song.id==='star'?'':song.id+'_')+l;
function best(){for(const k in LEVELS){const v=store.get(bk(k),0);$('b_'+k).textContent=v?'최고 '+v.toLocaleString():''}}
$('easy').onclick=()=>begin('easy');$('normal').onclick=()=>begin('normal');$('hard').onclick=()=>begin('hard');$('sudden').onclick=()=>begin('sudden');
$('pbtn').onclick=pause;$('res').onclick=resume;$('re1').onclick=$('re2').onclick=()=>{run++;audio();ctx.resume().then(()=>launch())};$('q1').onclick=$('q2').onclick=quit;
$('am').onclick=()=>{adj=Math.max(-.12,adj-.01);store.set('adj',adj);$('adjv').textContent=Math.round(adj*1000)};$('ap').onclick=()=>{adj=Math.min(.2,adj+.01);store.set('adj',adj);$('adjv').textContent=Math.round(adj*1000)};
Promise.all([fetch('songs.json?v=4').then(r=>r.json()),fetch('audio/sfx.json').then(r=>r.json())]).then(([s,f])=>{songs=s;SF=f;cards();measure();pick(store.get('song','star'),false);size();show('title');requestAnimationFrame(frame);for(const n of[song.id+'-back','sfx',song.id+'-hits'])grab(n).catch(()=>{})}).catch(()=>{$('note').textContent='페이지를 못 불러왔어요. 새로고침해 주세요.'});
// 시험용: 시간을 손으로 넘기며 장면을 본다
window.__k={G,pick:id=>pick(id,false),pickReal:id=>pick(id),get prev(){return prev&&{t:ctx.currentTime-prev.t0,end:prev.end}},cont(to){const P=Ch.play,dt=1/60;while(fake<to){fake+=dt;for(const n of P)if(!n.done&&n.t<=fake&&n.t>fake-.05&&Math.random()<.9){press(n.lane);release(n.lane)}step(dt)}G.render()},get B(){return B},get mode(){return mode},get adj(){return adj},clock,press,release,
  sim(lv,to,acc=1,from=0){fake=from;level=lv;run++;launch();let i=0;const P=Ch.play,dt=1/60;while(fake<to&&!(B.over&&mode==='end'&&fake>to-.01)){fake+=dt;for(;i<P.length&&P[i].t<=fake;i++)if(Math.random()<acc){const n=P[i];if(!n.done){press(n.lane);const l=n.lane;setRel.push([fake+(n.hold||.07)+.02,l])}}for(let k=setRel.length-1;k>=0;k--)if(setRel[k][0]<=fake){release(setRel[k][1]);setRel.splice(k,1)}step(dt)}G.render();return{t:fake,foe:B.foe,me:B.me,combo:B.combo,over:B.over,n:B.n}},
  demoTo(t){demo();while(demoT<t)step(1/60);G.render()},real(){fake=null}};const setRel=[];
