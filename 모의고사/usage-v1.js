/* 모의고사 이용 통계. 로그인·답안 전송과 별개의 브라우저 단위 선택이다. */
(() => {
  'use strict';
  const config = window.ACC_CFG;
  const round = Number(document.currentScript.dataset.round);
  const subjects = ['국어','수학','영어','통합사회','통합과학'];
  if (!config || !Number.isInteger(round) || round < 0 || round > 99 || window.jpExamUsage) return;
  const prefix = 'jp-exam-usage-v1.';
  const read = k => localStorage.getItem(prefix+k);
  const write = (k,v) => localStorage.setItem(prefix+k,String(v));
  const remove = k => localStorage.removeItem(prefix+k);
  const day = () => Math.floor((Date.now()+32400000)/86400000);
  let busy=false, again=false, retry=0, timer, failed=false;
  const safe = fn => (...args) => { try { return fn(...args); } catch { /* 저장이 막혀도 응시는 계속한다. */ } };
  const snapshot = () => {
    const data={day:day()};
    for (let i=1;i<=99;i++){
      const k='r'+i;
      if (!read(k)) continue;
      data[k+'/v']=true;
      for (let j=1;j<=5;j++){
        const key=k+'/s'+j, v=Number(read(key));
        if (v===1 || v===2) data[key]=v;
      }
    }
    return data;
  };
  async function request(url,options){
    const ctl=new AbortController(), timeout=setTimeout(()=>ctl.abort(),13000);
    try {
      const r=await fetch(url,{...options,signal:ctl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!r.ok)throw Error('요청을 마치지 못했습니다.');
      return r.status===204?null:await r.json();
    } finally {clearTimeout(timeout)}
  }
  // 이용 통계만을 위한 익명 인증. 로그인 아이디, 접수번호, 답안 데이터는 읽지 않는다.
  async function session(){
    const a=JSON.parse(read('session')||'null');
    if(a && a.exp>Date.now()+90000)return a;
    if(!a && read('choice')!=='yes')return null;
    const key='?key='+encodeURIComponent(config.key);
    const reply=a
      ? await request(config.token+key,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:a.refresh})})
      : await request(config.auth+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
    const next={uid:reply.localId||reply.user_id,token:reply.idToken||reply.id_token,refresh:reply.refreshToken||reply.refresh_token,exp:Date.now()+Number(reply.expiresIn||reply.expires_in)*1000};
    if(!next.uid||!next.refresh||!next.token||(a && a.uid!==next.uid)) throw Error('인증 오류');
    write('session',JSON.stringify(next));
    return next;
  }
  function clearLocal(){
    for(const k of Object.keys(localStorage))if(k.startsWith(prefix)&&k!==prefix+'choice')localStorage.removeItem(k);
    write('choice','no');
  }
  async function send(){
    const choice=read('choice');
    if(choice!=='yes' && choice!=='removing')return;
    if(choice==='yes' && read('sent')===JSON.stringify(snapshot()))return;
    const a=await session();
    const endpoint=a && config.db+'/mockUsageV1/'+encodeURIComponent(a.uid)+'.json?'+(config.ns?'ns='+encodeURIComponent(config.ns)+'&':'')+'print=silent&auth='+encodeURIComponent(a.token);
    if(read('choice')==='removing'){
      if(endpoint)await request(endpoint,{method:'DELETE',keepalive:true});
      clearLocal();
      return;
    }
    if(read('choice')!=='yes'||!endpoint)return;
    const data=JSON.stringify(snapshot());
    await request(endpoint,{method:'PATCH',body:data,headers:{'Content-Type':'application/json'},keepalive:true});
    write('sent',data);
    if(read('choice')==='removing'||data!==JSON.stringify(snapshot()))again=true;
  }
  async function sync(){
    if(busy){again=true;return}
    busy=true;
    clearTimeout(timer);
    try{
      if(navigator.locks)await navigator.locks.request(prefix+'sync',send);
      else await send();
      retry=0;failed=false;
    }catch{
      failed=true;
      if(retry<5)timer=setTimeout(sync,3000*2**retry++);
    }finally{
      busy=false;safe(paint)();
      if(again){again=false;void sync()}
    }
  }
  const mark=safe((subject,state)=>{
    if(read('choice')==='removing'){void sync();return}
    if(read('choice')!=='yes')return;
    if(round){
      write('r'+round,1);
      const j=subjects.indexOf(subject)+1;
      if(j && (state===1||state===2)){
        const key='r'+round+'/s'+j;
        if(Number(read(key))<state)write(key,state);
      }
    }
    void sync();
  });
  const panel=document.createElement('aside');
  panel.className='jp-usage';panel.setAttribute('aria-label','이용 통계 선택');
  panel.innerHTML='<div><strong>이용 통계에 참여할까요?</strong> <span>선택 사항</span><p>같은 브라우저는 한 번만 세요. 로그인이나 답안 전송과 별개예요. 만 14세 미만은 참여하지 마세요.</p>'
    +'<details><summary>어떤 정보를 보내나요?</summary><p>이용 현황을 파악하기 위해 무작위 통계 번호, 마지막 방문일, 방문 회차와 과목별 시작·제출 여부를 저장해요. 이름, 아이디, 답안, 점수는 통계에 넣지 않아요. 참여하지 않아도 모든 기능을 쓸 수 있어요.</p>'
    +'<p>운영 기간 동안 보관해요. 이 브라우저에서 이용 통계 설정을 열고 참여를 취소하면 서버 통계도 지워요. 브라우저 데이터를 지우기 전에 취소해 주세요.</p></details></div>'
    +'<div class="jp-usage-actions"><button type="button" data-no>참여 안 함</button><button type="button" data-yes>참여하기</button></div>';
  const tools=document.createElement('div');tools.className='jp-usage-tools';
  tools.innerHTML='<button type="button" aria-expanded="false">이용 통계 설정</button><span role="status"></span>';
  const btn=tools.querySelector('button'),status=tools.querySelector('span'),no=panel.querySelector('[data-no]'),yes=panel.querySelector('[data-yes]');
  let expanded=false;
  function paint(){
    const home=document.querySelector('.home'),rules=home?.querySelector('.rules');
    if(!rules)return;
    if(tools.parentNode!==rules)rules.append(tools);
    const c=read('choice'), on=c==='yes', moving=c==='removing';
    const show=!moving && (!c||expanded);
    if(show){
      const anchor=c?tools:home.querySelector('.hero');
      if(anchor && anchor.nextElementSibling!==panel)anchor.after(panel);
      no.textContent=on?'참여 취소 및 삭제':'참여 안 함';
      yes.textContent=on?'계속 참여':'참여하기';
      panel.querySelector('strong').textContent=on?'이용 통계에 참여하고 있어요.':'이용 통계에 참여할까요?';
    }else panel.remove();
    btn.setAttribute('aria-expanded',String(show));
    btn.textContent=moving?'삭제 다시 시도':'이용 통계 설정';
    const label=moving?(failed?'연결되면 삭제를 다시 시도해요.':'통계를 삭제하는 중이에요.'):on?(failed?'참여 중 · 연결 대기':'참여 중'):c?'참여 안 함':'';
    if(status.textContent!==label)status.textContent=label;
  }
  btn.onclick=safe(()=>{
    if(read('choice')==='removing'){void sync();return}
    if(!read('choice')){panel.scrollIntoView({block:'center'});no.focus();return}
    expanded=!expanded;paint();if(expanded)no.focus();
  });
  const choose=safe(on=>{
    const current=read('choice');
    if(current==='removing')return;
    if(current!=='yes' && on)write('choice','yes');
    if(!on)write('choice',current==='yes'?'removing':'no');
    expanded=false;paint();mark();
  });
  no.onclick=()=>choose(false);yes.onclick=()=>choose(true);
  try{read('choice');write('test','1');remove('test')}catch{return}
  window.jpExamUsage=Object.freeze({mark});
  const app=document.getElementById('app');
  if(app)new MutationObserver(safe(paint)).observe(app,{childList:true});
  addEventListener('storage',safe(e=>{if(e.key===prefix+'choice'||e.key===null){expanded=false;paint();mark()}}));
  addEventListener('pageshow',safe(()=>{paint();mark()}));
  addEventListener('online',()=>{retry=0;mark()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)mark()});
  safe(paint)();mark();
})();
