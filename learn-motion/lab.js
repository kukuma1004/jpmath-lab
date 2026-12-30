// 실험실. 손잡이를 움직이면 그림이 따라온다. 가만히 있을 때는 아무것도 돌리지 않는다.
// 실험 하나: {id,title,ctrls,draw(K,x,to),read(to)}. x는 따라가는 중인 값, to는 고른 값이다.
// 손잡이: 밀기 {k,name,min,max,step,v} · 정해진 값 {k,name,list,v} · 고르기 {k,name,opts:[[값,이름]],v} · 단추 {k,act}
import {kit,PAL} from './kit.js';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
document.head.append(Object.assign(el('link'),{rel:'stylesheet',href:new URL('lab.css',import.meta.url)}));
const fonts=s=>Promise.all([['italic 20px KaTeX_Math','abcdknprxyABCPRXZθμσ'],['20px KaTeX_Main','0123456789ABCDEFGπ+−×÷'],['600 16px "IBM Plex Sans KR"',[...new Set(s.draw.toString().match(/[가-힣]/g)??['가'])].join('')]].map(([f,t])=>document.fonts.load(f,t).catch(()=>0)));
export async function mountLab(host,subject,id){
  const s=(await import(`./lab-${subject}.js`)).default.find(s=>s.id==id);if(!s||!host.isConnected)return;
  const P=PAL[subject],box=el('div','lm-lab',`<div class="lm-lab-stage"><canvas role="img"></canvas></div><div class="lm-lab-read" aria-live="polite"></div><div class="lm-lab-ctrls"></div>`),c=box.querySelector('canvas'),g=c.getContext('2d'),read=box.querySelector('.lm-lab-read'),panel=box.querySelector('.lm-lab-ctrls');
  box.style.setProperty('--lm-bg',P.bg);box.style.setProperty('--lm-line',P.line);c.setAttribute('aria-label',s.title);box.dataset.jpKineticOwn='';
  const to={},x={},view={},put=(o,q,v)=>{if(!q.opts)return o[q.k]=v;o[q.k]=v;for(const[w]of q.opts)o[q.k+w]=+(w==v)};
  for(const q of s.ctrls){put(to,q,q.act?0:q.v);put(x,q,to[q.k]);if(q.act){const b=el('button','lm-lab-act',q.act);b.type='button';b.onclick=()=>set({[q.k]:to[q.k]+1});panel.append(b);continue}
    if(q.opts){const f=el('div','lm-lab-opts',q.name?`<span>${q.name}</span>`:'');f.setAttribute('role','group');view[q.k]=q.opts.map(([v,n])=>{const b=el('button','',n);b.type='button';b.onclick=()=>set({[q.k]:v});f.append(b);return[v,b]});panel.append(f);continue}
    const l=el('label','lm-lab-range',`<span>${q.name}</span><input type="range"><output></output>`),i=l.querySelector('input');if(q.list){i.min=0;i.max=q.list.length-1;i.step=1}else{i.min=q.min;i.max=q.max;i.step=q.step??1}i.oninput=()=>set({[q.k]:q.list?q.list[+i.value]:+i.value});view[q.k]=[i,l.querySelector('output')];panel.append(l)}
  let W=0,H=0,dpr=1,raf=0,last=0,grabs=[],held=null;
  // 고른 값을 범위 안으로 맞추고 손잡이와 식을 고친다
  function set(o){Object.entries(o).forEach(([k,v])=>put(to,s.ctrls.find(q=>q.k==k),v));s.fix?.(to,o);
    for(const q of s.ctrls){if(q.act)continue;if(q.opts){for(const[v,b]of view[q.k])b.setAttribute('aria-pressed',v==to[q.k]);continue}const[i,out]=view[q.k];if(q.list)i.value=q.list.indexOf(to[q.k]);else{const st=q.step??1,[a,b]=q.lim?.(to)??[q.min,q.max];to[q.k]=+Math.min(b,Math.max(a,Math.round((to[q.k]-a)/st)*st+a)).toFixed(6);i.min=a;i.max=b;i.value=to[q.k];i.style.setProperty('--p',(b>a?(to[q.k]-a)/(b-a)*100:100)+'%')}if(q.list)i.style.setProperty('--p',i.value/i.max*100+'%');out.innerHTML=q.show?q.show(to[q.k],to):String(to[q.k]).replace('-','−');i.setAttribute('aria-valuetext',out.textContent)}
    say();if(calm.matches)Object.assign(x,to);wake()}
  const say=()=>{const T=[s.read(to)].flat();read.replaceChildren(...T.map(t=>{const d=el('div');window.katex?katex.render(t,d,{throwOnError:false,strict:false}):d.textContent=t;return d}));for(const d of read.children){const w=d.firstElementChild?.getBoundingClientRect().width??0,m=read.clientWidth;if(m&&w>m)d.style.fontSize=Math.max(.6,m/w*.98)+'em'}};
  const paint=()=>{if(!W)return;g.setTransform(dpr,0,0,dpr,0,0);const K=kit(g,W,H,subject);K.bg();grabs=[];
    // 끌 수 있는 점에는 가는 고리를 두른다. tap은 상자 안을 눌러 고르는 곳
    K.grab=(p,f,c='line')=>{K.ring(p,15*K.k,'aux',c,.75);grabs.push({p,f,r:Math.max(26,18*K.k)})};K.tap=(a,b,f)=>grabs.push({a,b,f});s.draw(K,x,to)};
  const step=now=>{raf=0;const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;let more=false;const go=(k,sec)=>{const d=to[k]-x[k];if(!d)return;if(sec)x[k]=Math.abs(d)<=dt/sec?to[k]:x[k]+Math.sign(d)*dt/sec*Math.max(1,Math.abs(d));else x[k]=Math.abs(d)<.002*Math.max(1,Math.abs(to[k]))?to[k]:x[k]+d*(1-Math.exp(-dt*(held?26:13)));if(x[k]!=to[k])more=true};
    for(const q of s.ctrls){if(q.opts){x[q.k]=to[q.k];for(const[w]of q.opts)go(q.k+w)}else go(q.k,q.act?q.sec??1:0)}paint();if(more)raf=requestAnimationFrame(step);else last=0};
  const wake=()=>{if(!raf&&W)raf=requestAnimationFrame(step)};
  new ResizeObserver(()=>{const r=c.getBoundingClientRect();if(r.width<2)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);Object.assign(x,to);paint();say()}).observe(c);
  // 그림을 직접 끌기. 손잡이 가까이를 잡았을 때만 화면 넘김을 막는다
  const at=e=>{const r=c.getBoundingClientRect(),q=e.touches?.[0]??e;return[q.clientX-r.left,q.clientY-r.top]},hit=([u,v])=>{let b=null,d=1e9;for(const h of grabs){if(!h.p){if(!b&&u>=h.a[0]&&u<=h.b[0]&&v>=h.a[1]&&v<=h.b[1])b=h;continue}const m=Math.hypot(u-h.p[0],v-h.p[1]);if(m<h.r&&m<d){d=m;b=h}}return b&&grabs.indexOf(b)};
  c.addEventListener('touchstart',e=>{const i=hit(at(e));if(i!=null&&i>=0&&grabs[i].p)e.preventDefault()},{passive:false});
  const move=e=>{const h=grabs[held?.i];if(!h)return;const o=h.f(...at(e),to);if(o)set(o)};
  c.addEventListener('pointerdown',e=>{const i=hit(at(e));if(i==null||i<0)return;if(!grabs[i].p){const o=grabs[i].f(...at(e),to);if(o)set(o);return}held={i};c.setPointerCapture(e.pointerId);move(e)});
  c.addEventListener('pointermove',e=>{if(held)return move(e);const i=hit(at(e));c.style.cursor=i!=null&&i>=0?(grabs[i].p?'grab':'pointer'):''});
  for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{held=null});
  const h2=host.closest('.lesson-panel')?.querySelector('h2');if(h2)h2.textContent=s.title;host.replaceChildren(box);box.lab={to,x,set,get grabs(){return grabs},get busy(){return!!raf}};set({});fonts(s).then(paint)}
