/* 공통 디자인(jp-one.css). 머리에서 기다리지 않는 꼴(defer 없이)로 부른다. */
(() => {
  'use strict';
  const src=document.currentScript?.src;if(!src||document.documentElement.classList.contains('jp-one'))return;
  const href=new URL('jp-one.css?v=1',src).href,make=()=>Object.assign(document.createElement('link'),{rel:'stylesheet',href}),path=decodeURIComponent(location.pathname);
  const root=document.documentElement;root.classList.add('jp-one');
  root.dataset.one=[['미적분1','calculus'],['수능문제','calculus'],['기하','geometry'],['경제수학','economy'],['대수','algebra'],['확률과통계','statistics']].find(([d])=>path.includes('/'+d+'/'))?.[1]??'common';
  root.dataset.place=[['수업창고','store'],['모의고사','mock'],['수능문제','csat'],['AI킬러문제','killer'],['주제탐구/gallery','gallery'],['주제탐구','topic'],['풀이길잡이','guide'],['경제수학','economy']].find(([d])=>path.includes('/'+d+'/'))?.[1]??'';
  // 머리에서 바로 써 넣어 첫 그림부터 새 모습으로 나온다. 옛 스타일이 늦게 들어오면 맨 뒤에 한 벌 더 두고, 앞의 것은 그대로 둬 깜박이지 않게 한다
  if(document.readyState==='loading'&&!document.body)document.write(`<link rel="stylesheet" href="${href}">`);else document.head.append(make());
  let tail=null;
  new MutationObserver(()=>{const last=[...document.head.querySelectorAll('link[rel=stylesheet],style')].pop();if(last&&last.href!==href)document.head.append(tail??=make())}).observe(document.head,{childList:true});
  // 모의고사는 고르는 화면만 맞춘다. 시험지, 답안, 성적표 화면에서는 틀을 걷어 원래 모습 그대로 둔다
  if(root.dataset.place==='mock'){const f=()=>root.classList.toggle('jp-one',!document.body||!!document.querySelector('.wrap.home'));document.addEventListener('DOMContentLoaded',()=>{f();new MutationObserver(f).observe(document.body,{childList:true,subtree:true})})}
})();
