/* 배우기 설명. 단원마다 질문 하나, 그림의 장면에 맞춘 문장, 식, 손으로 풀어 볼 문제 하나.
   글은 과목 파일(algebra.js 등)에 있고, 여기서는 화면에 놓고 learn-motion 의 그림과 맞춰 움직인다.
   화면에 단원 이름이 따로 없으면 unit 을 준다. 그때는 질문이 쪽의 큰 제목(h1)이 된다.
   단원 하나: {q 질문, say [[시작 초, 멈출 초, 문장], …], eq [식, …], note 식 옆 설명, ask [문제, 풀이]} */
(function(){
  'use strict';
  const data={},esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const slot=(m,j='')=>`<span class="say-nb"><span data-say-m="${esc(m)}"></span>${j}</span>`;
  // $식$ 바로 뒤의 조사까지 한 덩어리로 묶어 줄 끝에서 떨어지지 않게 한다
  const text=s=>s.replace(/\$([^$]+)\$([^\s<$]{0,9})/g,(_,m,j)=>slot(m,j));
  function html(subject,id,unit=''){
    const u=data[subject]&&data[subject][id];if(!u)return'';
    return `<div class="say-head">${unit?`<span class="say-unit">${unit}</span><h1 class="say-q">${text(u.q)}</h1>`:`<h2 class="say-q">${text(u.q)}</h2>`}</div><div class="say-body"><ol class="say-list">${u.say.map((s,i)=>`<li><button type="button" data-say="${i}">${text(s[2])}</button></li>`).join('')}</ol><div><div class="say-eq">${u.eq.map(e=>`<div>${slot(e)}</div>`).join('')}<p>${text(u.note)}</p></div><div class="say-ask"><p>${text(u.ask[0])}</p><button type="button" data-say-open>풀이 보기</button><p hidden>${text(u.ask[1])}</p></div></div></div>`;
  }
  function math(root){if(!window.katex){addEventListener('load',()=>window.katex&&math(root),{once:true});return}root.querySelectorAll('[data-say-m]').forEach(e=>{window.katex.render(e.dataset.sayM,e,{throwOnError:false,displayMode:false});e.removeAttribute('data-say-m')})}
  /* host 안을 새 설명으로 채운다. 그림은 learn-motion 이 나중에 host 안에 넣는다 */
  function mount(host,subject,id,unit){
    const u=data[subject]&&data[subject][id];if(!host||!u)return false;
    if(!host.querySelector('.say-body')){const box=document.createElement('div');box.innerHTML=html(subject,id,unit);host.prepend(...box.childNodes)}
    host.classList.add('say-page');math(host);
    const eqs=[...host.querySelectorAll('.say-eq>div')],fit=()=>eqs.forEach(e=>{e.style.fontSize='';const r=e.clientWidth/e.scrollWidth;if(r<1&&r>0)e.style.fontSize=Math.max(.7,r*.985)*parseFloat(getComputedStyle(e).fontSize)+'px'});
    // 좁은 화면에서 넘치는 식은 글자를 줄인다
    new ResizeObserver(fit).observe(host);document.fonts&&document.fonts.ready.then(fit);addEventListener('load',()=>setTimeout(fit,50),{once:true});
    const buttons=[...host.querySelectorAll('[data-say]')],open=host.querySelector('[data-say-open]');
    open.onclick=()=>{open.nextElementSibling.hidden=false;open.remove()};
    let stop=0,last=-1,frame=null;
    const player=()=>{const f=host.querySelector('.lm-frame');if(f&&f!==frame){frame=f;last=-1;
        // 그림을 누르면 멈추거나 이어서 돈다
        f.querySelector('.lm-stage').addEventListener('click',e=>{e.stopPropagation();stop=0;f.lmPlayer.toggle()},true);
        f.addEventListener('pointerdown',e=>{if(e.target.closest('.lm-seek,.lm-go'))stop=0},true);
        host.style.setProperty('--lm-bg',f.style.getPropertyValue('--lm-bg'))}
      return f&&f.lmPlayer};
    const tick=()=>{if(!host.isConnected)return;const p=player();
      if(p&&!document.hidden){const t=p.time;if(stop&&t>=stop){const at=stop;stop=0;p.seek(at)}
        if(t!==last){last=t;let on=0;u.say.forEach((s,i)=>{if(t>=s[0]+.05)on=i});buttons.forEach((b,i)=>b.classList.toggle('on',i===on))}}
      stop?requestAnimationFrame(tick):setTimeout(tick,p&&p.playing?60:160)};
    tick();
    buttons.forEach((b,i)=>b.onclick=()=>{const p=player();if(!p)return;const s=u.say[i],stage=frame.querySelector('.lm-stage');
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){stop=0;p.seek(s[1])}else{p.seek(s[0]+.06);p.play();stop=s[1]}
      if(stage.getBoundingClientRect().bottom<220)stage.scrollIntoView({behavior:'smooth',block:'center'})});
    return true;
  }
  window.JPSay={add:(subject,units)=>{data[subject]=Object.assign(data[subject]||{},units)},html,mount,data};
})();
