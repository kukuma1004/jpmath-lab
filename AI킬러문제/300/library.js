(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const lib=window.JP300Student;
  if(!lib||!window.katex){
    $('app').textContent='문제은행을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.';
    return;
  }
  const data=lib.banks;
  const labels={endgame:'끝번호급 도전',advanced:'상위 4점 연습',practice:'난도 보강 우선',killer:'기존 킬러',extreme:'기존 극킬러'};
  const requestedSubject=new URLSearchParams(location.search).get('subject');
  let subject=Object.hasOwn(data,requestedSubject)?requestedSubject:'calculus', active, visible=[];
  const maths=/\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g;
  const num=q=>Number(q.code.split('-').at(-1));
  const rank=q=>q.rank||q.difficulty;

  $('app').innerHTML=
    '<header><div class="top"><p class="level">JP MATH LAB · 문제은행</p>'+
    '<a href="../">← AI 킬러문제 홈</a></div>'+
    '<h1>수능 수학 300</h1><p class="lede">미적분Ⅰ 100 · 대수 100 · 확률과 통계 100 — 단원별로 골라 보는 단답형 연습</p></header>'+
    '<nav id="subjects" class="subject-tabs" aria-label="과목"></nav>'+
    '<div class="layout"><aside class="box index" aria-label="문항 찾기"><div class="filters">'+
    '<label>단원<select id="domain"></select></label><label>난도 표시<select id="rank"></select></label>'+
    '<label>문항 번호 또는 주제<input type="search" id="search" placeholder="예: 12, 접선, 표본"></label></div>'+
    '<p id="count" class="count" aria-live="polite"></p><nav class="question-grid" id="results" aria-label="문항"></nav></aside>'+
    '<article class="box" id="question"><p class="level" id="meta"></p><h2 id="title" tabindex="-1"></h2>'+
    '<div id="statement"></div><div id="explain" class="explanation"></div>'+
    '<footer class="navigation"><button id="previous" type="button">← 이전 문항</button><button id="next" type="button">다음 문항 →</button></footer></article>'+
    '<p id="empty" class="empty" hidden>조건에 맞는 문항이 없습니다.</p></div>'+
    '<footer class="small">직접 만든 연습문항입니다. 난도 표시는 연습용이며 실제 수능의 문항 난도를 뜻하지 않습니다.</footer>';

  function node(parent,tag,value,cls){
    const e=document.createElement(tag);
    if(cls) e.className=cls;
    if(value!==undefined) e.textContent=value;
    parent.append(e);
    return e;
  }
  function math(el,source){
    const s=String(source??'');
    let at=0;
    for(const m of s.matchAll(maths)){
      el.append(s.slice(at,m.index));
      const display=m[1]!==undefined;
      const wrap=node(el,display?'div':'span',undefined,display?'math-line':'math-part');
      katex.render(m[1]??m[2],wrap,{displayMode:display,throwOnError:false,strict:'ignore'});
      at=m.index+m[0].length;
    }
    el.append(s.slice(at));
  }
  function rich(parent,tag,source,cls){
    const el=node(parent,tag,undefined,cls);
    math(el,source);
    return el;
  }
  function renderList(){
    const list=$('results'), y=list.scrollTop;
    list.replaceChildren();
    $('count').textContent=visible.length+' / '+data[subject].length+'문항';
    for(const q of visible){
      const b=node(list,'button',num(q));
      b.type='button';b.title=q.title;b.setAttribute('aria-label',q.code+' '+q.title);
      if(q===active) b.setAttribute('aria-current','true');
      b.addEventListener('click',()=>pick(q,true));
    }
    list.scrollTop=y;
    const b=list.querySelector('[aria-current=true]');
    if(b){
      const inside=b.getBoundingClientRect(),outer=list.getBoundingClientRect();
      if(inside.top<outer.top) list.scrollTop-=outer.top-inside.top+4;
      if(inside.bottom>outer.bottom) list.scrollTop+=inside.bottom-outer.bottom+4;
    }
  }
  function pick(q,focus=false){
    active=q; renderList();
    $('question').hidden=!q;$('empty').hidden=!!q;
    if(!q) return;
    $('meta').textContent=[q.code,lib.domains[subject][q.domain],labels[rank(q)]].filter(Boolean).join(' · ');
    $('title').textContent=q.title;
    const statement=$('statement'), explain=$('explain');
    statement.replaceChildren();explain.replaceChildren();
    rich(statement,'div',q.stem);
    if(q.conds?.length){
      const cs=node(statement,'div',undefined,'conditions');
      q.conds.forEach(c=>rich(cs,'div',c));
    }
    rich(statement,'p',q.ask,'ask');
    const details=node(explain,'details');node(details,'summary','힌트 보기');
    rich(details,'p',q.hint||'문제에서 무엇이 고정되어 있는지 먼저 찾아보세요.');
    const i=visible.indexOf(q);
    $('previous').disabled=i<=0;$('next').disabled=i>=visible.length-1;
    if(focus) $('title').focus();
  }
  function apply(){
    const d=$('domain').value,r=$('rank').value,s=$('search').value.toLowerCase().trim();
    visible=data[subject].filter(q=>(!d||d===q.domain)&&(!r||r===rank(q))&&
      (!s||(/^\d+$/.test(s)?num(q)===Number(s):[q.code,q.title,q.group,lib.domains[subject][q.domain]].join(' ').toLowerCase().includes(s))));
    pick(visible.includes(active)?active:visible[0]);
  }
  function change(key){
    subject=key;active=null;
    for(const b of $('subjects').querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.subject===key));
    $('domain').replaceChildren(new Option('전체 단원',''),...Object.entries(lib.domains[key]).map(([id,title])=>new Option(title,id)));
    $('rank').replaceChildren(new Option('전체 문항',''),...[...new Set(data[key].map(rank))].map(v=>new Option(labels[v],v)));
    $('search').value='';$('results').scrollTop=0;
    apply();
  }
  for(const [key,label] of Object.entries(lib.subjectNames)){
    const b=node($('subjects'),'button',label+' 100');
    b.type='button';b.dataset.subject=key;
    b.addEventListener('click',()=>change(key));
  }
  $('search').addEventListener('input',apply);
  $('domain').addEventListener('change',apply);
  $('rank').addEventListener('change',apply);
  $('previous').addEventListener('click',()=>pick(visible[visible.indexOf(active)-1],true));
  $('next').addEventListener('click',()=>pick(visible[visible.indexOf(active)+1],true));
  change(subject);
})();
