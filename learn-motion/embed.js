// 배우기 화면에 움직이는 그림을 붙인다. jp-motion.js가 배우기 다섯 과목과 홈에서만 이 파일을 부른다.
// 단원: 첫 탭 위에 큰 액자 하나. 목록: 카드마다 그 단원의 작은 그림. 홈과 과목 첫 화면: 과목의 대표 장면.
import {PAL} from './kit.js';
import {mount,cards} from './player.js';
const here=new URL('.',import.meta.url),path=decodeURIComponent(location.pathname),query=new URLSearchParams(location.search),$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const DIR=[['미적분1','calculus'],['기하','geometry'],['경제수학','economy'],['대수','algebra'],['확률과통계','statistics']],subject=DIR.find(([d])=>path.includes(`/${d}/`))?.[1];
// 파일 이름으로 나뉜 두 과목은 이름으로 장면을 찾는다. 나머지 세 과목은 주소의 단원 이름이 곧 장면 이름이다
const FILE={'미적분1_극한':'limit','미적분1_함수의극한값':'ratio0','미적분1_로피탈정리':'lhopital','미적분1_연속':'continuity','미적분1_최대최소정리':'extreme','미적분1_사잇값정리':'ivt','미적분1_미분가능성':'differentiable','미적분1_미분계수계산':'secant','미적분1_도함수와미분법':'derivative','미적분1_곱의미분법':'product','미적분1_접선의방정식':'tangentline','미적분1_평균값정리':'mvt','미적분1_함수의증가감소':'monotone','미적분1_극대극소':'local','미적분1_삼차함수그래프':'cubic','미적분1_사차함수그래프':'quartic','미적분1_삼차이차비율관계':'cubicratio','미적분1_방정식실근개수':'roots','미적분1_롤러코스터':'coaster','미적분1_속도가속도':'velocity','미적분1_부정적분':'antiderivative','미적분1_정적분':'riemann','미적분1_정적분정의함수':'accumulate','미적분1_정적분넓이':'areafold','미적분1_속도이동거리':'distance',
  '기하_포물선':'parabola','기하_타원':'ellipse','기하_쌍곡선':'hyperbola','기하_이차곡선의접선':'conictangent','기하_공간에서의위치관계':'skew','기하_삼수선정리':'threeperp','기하_정사영':'projection','기하_공간좌표와내분점':'section','기하_구의방정식':'sphere','기하_벡터와연산':'vectoradd','기하_위치벡터와성분':'position','기하_벡터의내적':'dotproduct','기하_벡터로표현한직선':'vectorline','기하_벡터로표현한평면과구':'vectorplane'};
const idOf=url=>{const u=new URL(url,location.href),f=decodeURIComponent(u.pathname).split('/').pop();return f.endsWith('.html')?FILE[f.slice(0,-5)]??(/^(경제수학_)?학습\.html$/.test(f)?u.searchParams.get('id')??u.searchParams.get('topic'):null):null};
const load=async s=>(await import(`./${s}.js`)).default,el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const tint=(e,s)=>{const P=PAL[s];e.style.setProperty('--lm-bg',P.bg);e.style.setProperty('--lm-line',P.line);e.dataset.lmSubject=s;e.dataset.jpKineticOwn=''};
const ICON={play:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg>',pause:'<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg>'};

// 단원의 큰 액자
function frame(s){
  const f=el('section','lm-frame',`<div class="lm-stage"><canvas role="img"></canvas></div><input class="lm-seek" type="range" min="0" max="1000" value="0" aria-label="장면 넘겨 보기"><div class="lm-row"><button type="button" class="lm-go"></button><h2></h2><button type="button" class="lm-why" aria-expanded="false" aria-controls="lm-note">해설</button></div><p id="lm-note" hidden></p>`);
  tint(f,s.subject);f.setAttribute('aria-label',s.unit+' 움직이는 그림');const seek=$('.lm-seek',f),go=$('.lm-go',f),why=$('.lm-why',f),p=$('p',f),c=$('canvas',f);$('h2',f).textContent=s.title;p.textContent=s.note;c.setAttribute('aria-label',`${s.unit}. ${s.title}`);
  let icon,drag=false;const player=mount(c,s,{onstate({t,dur,playing}){if(!drag){seek.value=t/dur*1000;seek.style.setProperty('--p',t/dur*100+'%')}const k=playing?'pause':'play';if(k!=icon){icon=k;go.innerHTML=ICON[k];go.setAttribute('aria-label',playing?'멈추기':'돌려 보기')}}});
  const note=()=>{p.hidden=!p.hidden;why.setAttribute('aria-expanded',!p.hidden)};why.onclick=c.onclick=note;go.onclick=()=>player.toggle();seek.oninput=()=>{drag=true;seek.style.setProperty('--p',seek.value/10+'%');player.seek(seek.value/1000*s.dur)};seek.onchange=()=>{drag=false};
  f.lmPlayer=player;return f}
// 첫 탭(원리)의 제목 바로 아래. 제목이 탭 밖에 있는 과목은 탭의 맨 위
const HOST={calculus:'#page-theory,#topicApp main>section:first-of-type',geometry:'main.wrap>section:first-of-type,main>section:first-of-type',economy:'main section.panel',algebra:'[data-lesson-panel="theory"]',statistics:'[data-lesson-panel="theory"]'};
function place(f){const host=$(HOST[subject]);if(!host||f.parentNode==host)return;const heads=[...host.children].filter(e=>e.matches('.eyebrow,.title,.page-title,.desc,.page-desc,h1')&&!e.closest('.lm-frame'));let at=null;for(const e of host.children){if(heads.includes(e))at=e;else break}at&&(subject=='calculus'||subject=='geometry')?at.after(f):host.prepend(f)}
async function unit(id){const s=(await load(subject)).find(s=>s.id==id);if(!s)return;const f=frame(s);let q=0;const go=()=>{q=0;place(f)};go();new MutationObserver(()=>{if(!f.isConnected&&!q)q=requestAnimationFrame(go)}).observe(document.body,{childList:true,subtree:true})}

// 목록 카드
const CARD='a.card,.topic-card,ul.topic-grid li>a';
async function hub(){const all=await load(subject),done=new WeakSet,list=[];const fill=()=>{const now=[];for(const a of $$(CARD)){if(done.has(a)||!a.href)continue;const s=all.find(s=>s.id==idOf(a.href));if(!s)continue;done.add(a);const v=getComputedStyle(a),w=el('span','lm-card','<canvas aria-hidden="true"></canvas>');tint(w,s.subject);w.style.margin=`-${v.paddingTop} -${v.paddingRight} 16px -${v.paddingLeft}`;a.classList.add('lm-has');a.prepend(w);now.push({host:a,player:mount($('canvas',w),s,{mode:'card'})})}if(now.length){list.push(...now);cards(now)}};
  fill();let q=0;new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;fill()},120)}).observe(document.body,{childList:true,subtree:true});
  // 대수와 확률과 통계의 첫 화면: 뜻 없는 원 대신 과목의 대표 장면
  const hero=$('.subject-hero'),old=$('.hero-model',hero??document);if(hero&&old){const s=all.find(s=>s.id==LEAD[subject]),w=el('div','lm-hero','<canvas aria-hidden="true"></canvas>');tint(w,subject);old.replaceWith(w);hero.classList.add('lm-has-hero');mount($('canvas',w),s,{rounds:3})}}
const LEAD={calculus:'tangentline',geometry:'sphere',economy:'finance',algebra:'trig_graph',statistics:'confidence'},ROOM={calculus:'calculus',space:'geometry',economy:'economy',algebra:'algebra',statistics:'statistics'};
// 홈의 다섯 방
async function home(){const L=await Promise.all(Object.entries(ROOM).map(async([r,s])=>{const a=$('.room-card.room-'+r),art=$('.room-art',a??document);if(!a||!art)return;const w=el('span','lm-room','<canvas aria-hidden="true"></canvas>');tint(a,s);const scene=(await load(s)).find(x=>x.id==LEAD[s]);art.replaceChildren(w);art.classList.add('lm-art');a.classList.add('lm-has-room');return{host:a,player:mount($('canvas',w),scene,{mode:'card'})}}));cards(L.filter(Boolean))}

document.head.append(Object.assign(el('link'),{rel:'stylesheet',href:new URL('embed.css',here)}));
if(subject){const id=idOf(location.href);if(id)unit(id);else if(/\/(index\.html)?$|교과서학습\.html$/.test(path))hub()}else if($('.rooms-grid'))home();
