import {ideas as RI,default as RATIO} from './units/calc-ratio.js';
import {stage,still,md} from './stage.js';
import {PAL,go} from './kit.js';
import {TINT,palOf,vars} from './theme.js';
import {mount,cards} from '../../learn-motion/player.js';
import {BOOK,READY} from './book.js';
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],OLD='책/';
const home=$('#home'),unit=$('#unit'),flow=$('.flow'),bar=$('.ticks');
const ALL=BOOK.flatMap(b=>b[3]),NUM=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두','열세','열네','열다섯'];
// 같은 발상끼리 모아 세우고, 발상마다 바탕을 하나씩 준다
const paint=(S,ideas)=>{const at=s=>ideas.findIndex(d=>d[0]==s.idea);S.sort((a,b)=>at(a)-at(b));for(const s of S)s.tint=at(s)%TINT.length};
paint(RATIO,RI);

// 첫 화면: 바로 만질 수 있는 문제 하나
{const s=stage(RATIO[0],{auto:true,wait:1.6});s.id='lead';$('.hold').append(s)}
$('.wall').innerHTML=BOOK.map(([name,sub,,list])=>`<section data-sub="${sub}"><h2>${name}</h2><div class="tiles">${list.map(([id,f,t,q])=>{const on=READY.has(id);return`<a href="${on?'#'+id:OLD+f+'.html'}" data-id="${id}"${on?'':' class="old" target="_blank" rel="noopener"'}><span class="thumb"><canvas aria-hidden="true"></canvas></span><b>${md(q)}</b><small>${t}</small></a>`}).join('')}</div></section>`).join('');
// 비율과 넓이의 작은 그림은 첫 문제를 그대로 줄인 것이다
const LAY={subject:'calculus',dur:6.4,still:1,poster:1,draw(K,t){RATIO[0].draw(K,go(t,6.4,[[1,0],[3.1,1],[5.7,1]]),0)}};
{const L=[];$$('.wall section').forEach((sec,i)=>{vars(sec,PAL['c-'+sec.dataset.sub]);$$('a',sec).forEach((a,j)=>{const sc={...(a.dataset.id=='calc-ratio'?LAY:BOOK[i][2][BOOK[i][3][j][4]])};sc.subject='c-'+sc.subject;L.push({host:a,player:mount($('canvas',a),sc,{mode:'card'})})})});cards(L)}

// 단원: 문제마다 한 화면. 발상이 바뀔 때만 저절로 움직이고, 같은 발상의 다음 문제는 학생이 먼저 끌어 본다
let now='',io,ro;
const build=async id=>{if(now==id)return;now=id;const{default:S,ideas}=await import(`./units/${id}.js`);if(now!=id)return;paint(S,ideas);io?.disconnect();ro?.disconnect();flow.innerHTML='';bar.innerHTML='';
  const at=ALL.findIndex(u=>u[0]==id),[,file,title]=ALL[at],to=x=>$('#'+x).scrollIntoView({behavior:'smooth'});let prev='';
  S.forEach((s,i)=>{const first=s.idea!=prev;prev=s.idea;const e=stage(s,{auto:first,wait:3});flow.append(e);if(i)e.style.setProperty('--from',PAL[palOf(S[i-1])].bg);const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${i+1}번 ${s.name}`);if(first)b.className='head';b.onclick=()=>to(s.id);bar.append(b)});
  io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){const i=S.findIndex(s=>s.id==e.target.id);[...bar.children].forEach((b,j)=>b.classList.toggle('now',j==i));$('.idea').textContent=i<0?'':ideas.find(d=>d[0]==S[i].idea)[1]}},{rootMargin:'-45% 0px -45% 0px'});$$('.scene',flow).forEach(e=>io.observe(e));io.observe($('#all'));
  $('#all h2').textContent=`${NUM[S.length]} 문제, 발상은 ${NUM[ideas.length]} 가지`;
  const all=$('.ideas');all.innerHTML=ideas.map(([d,t])=>{const L=S.filter(s=>s.idea==d);return`<a href="#${L[0].id}" data-go="${L[0].id}"><canvas aria-hidden="true"></canvas><b>${t}</b><small>${L.map(s=>s.name).join(', ')}</small></a>`}).join('');
  $$('a',all).forEach(a=>a.onclick=v=>{v.preventDefault();to(a.dataset.go)});
  $('.paperbook').href=OLD+file+'.html';
  const nx=ALL.slice(at+1).concat(ALL).find(u=>READY.has(u[0])&&u[0]!=id),n=$('.more');n.hidden=!nx;if(nx){n.href='#'+nx[0];$('span',n).textContent=nx[2]}
  const pics=()=>$$('a',all).forEach(a=>{const s=S.find(s=>s.id==a.dataset.go);still($('canvas',a),s,...(s.still??[.5,0]))});ro=new ResizeObserver(pics);ro.observe(all);document.fonts.ready.then(pics);document.title=title+' · 보이면 풀린다'};
const show=async()=>{let h=decodeURIComponent(location.hash.slice(1));if(h=='ratio')h='calc-ratio';const[u,s]=h.split('/'),on=READY.has(u);home.hidden=on;unit.hidden=!on;document.body.classList.toggle('in',on);if(on){scrollTo(0,0);await build(u);ask();if(s)$('#'+s)?.scrollIntoView()}else{scrollTo(0,back);document.title='보이면 풀린다'}};
// 위쪽 줄은 그 자리 바탕과 같은 색으로 칠한다. 지나가는 그림이 제목에 겹치지 않는다
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rail=$('.rail');let tick=0;
const under=y=>{for(const e of flow.children){const r=e.getBoundingClientRect();if(r.top<=y&&r.bottom>y){const B=rgb(e.style.getPropertyValue('--bg')),A=rgb(e.style.getPropertyValue('--from')||e.style.getPropertyValue('--bg')),u=Math.min(1,(y-r.top)/200);return`rgb(${A.map((a,i)=>a+(B[i]-a)*u)})`}}return scrollY<200&&flow.firstChild?flow.firstChild.style.getPropertyValue('--bg'):'#fbf8f1'};
const tone=()=>{tick=0;if(!unit.hidden&&flow.firstChild)rail.style.background=`linear-gradient(${under(0)},${under(56)})`};
const ask=()=>tick||=requestAnimationFrame(tone);addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
// 목록으로 돌아오면 보던 자리로 온다
let back=0;$('.wall').addEventListener('click',()=>back=scrollY,true);
addEventListener('hashchange',show);show();
$('.next').onclick=()=>{back=0;location.hash='calc-ratio'};$('.back').onclick=()=>{location.hash=''};

