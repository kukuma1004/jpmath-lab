/* 첫 화면. 모의고사에서 사용 중인 계정 형식과 저장 충돌 처리를 공유한다. */
(()=>{
'use strict';
const CLEAN=(()=>{ const CUT=Date.parse('2026-12-23T20:12:00+09:00'),fresh=e=>!!e&&e.start>=CUT;
 const one=D=>{ if(D.cl)return D; let n=0; for(const s in D.s||{})if(!fresh(D.s[s])){delete D.s[s];n++} for(const s in D.past||{}){const q=(D.past[s]||[]).filter(fresh);n+=(D.past[s]||[]).length-q.length;if(q.length)D.past[s]=q;else delete D.past[s]}
  if(n||D.reset){delete D.reset;delete D.old;D.wiped=1} if(n&&D.sent){D.del=true;D.sent=''} /* 서버로 보낸 옛 기록도 지우게 한다. 새로 푼 것이 있으면 그 뒤에 다시 보낸다 */ D.cl=1; return D; };
 const all=()=>{try{Object.keys(localStorage).filter(k=>/^jpmath-mock-\d+$/.test(k)).forEach(k=>{let D=null;try{D=JSON.parse(localStorage.getItem(k))}catch{} if(D&&typeof D==='object'&&!D.cl)localStorage.setItem(k,JSON.stringify(one(D)))})}catch{}};
 return{one,all}; })();

const C={"key":"AIzaSyD9mHiQ8Cyh4zJKbyhW_oYZkcu3WPMYw3k","auth":"https://identitytoolkit.googleapis.com/v1/accounts:signUp","token":"https://securetoken.googleapis.com/v1/token","db":"https://jpmathlab-default-rtdb.asia-southeast1.firebasedatabase.app"},SK='jpmath-account',GK='jpmath-mock-guest',SK2='jpmath-mock-auth',RE=/^jpmath-mock-\d+$/,SUBS=['국어','수학','영어','통합사회','통합과학'],DOM='id.warureu.example';
 const H={before(){},after(){},busy:()=>false}; let REV={},LAST={},ST='',WORK=null,fail=0,lastPush=0;
 const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},wr=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),me=()=>rd(SK),rounds=()=>Object.keys(localStorage).filter(k=>RE.test(k)).map(k=>+k.slice(12)),es=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const stable=v=>Array.isArray(v)?'['+v.map(x=>stable(x===undefined?null:x)).join()+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join()+'}':JSON.stringify(v);
 const post=async(u,b,form)=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(b):JSON.stringify(b)}),j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error?.message||r.status),{code:r.status});return j};
 const au=m=>C.auth.replace(/signUp$/,m)+'?key='+C.key,fresh=async rt=>{const r=await post(`${C.token}?key=${C.key}`,{grant_type:'refresh_token',refresh_token:rt},true);return{uid:r.user_id,tok:r.id_token,rt:r.refresh_token,exp:Date.now()+r.expires_in*1000}};
 const need=()=>Object.assign(Error('다시 로그인'),{relog:true});
 async function tok(){const a=me();if(!a?.rt)throw need();if(a.exp>Date.now()+6e4)return a;try{const n={...a,...await fresh(a.rt)};if(me()?.uid!==a.uid)throw need();wr(SK,n);return n}catch(e){if(e.code===400&&me()?.uid===a.uid){wr(SK,{...a,rt:''});throw need()}throw e}}
 const db=(p,t)=>`${C.db}/${p}.json?${C.ns?`ns=${C.ns}&`:''}auth=${encodeURIComponent(t)}`;
 /* 합치기: 같은 응시는 더 나아간 쪽을, 다른 응시는 나중에 시작한 쪽을 지금 것으로 두고 나머지 낸 기록은 지난 기록으로 옮긴다 */
 const ky=e=>e.start||'e'+(e.end||0),fin=e=>!!(e.done||e.end),better=(p,e)=>fin(p)!==fin(e)?(fin(p)?p:e):fin(p)?(p.done?p:e):(e.left<p.left?e:p);
 const old=e=>({ed:e.ed||1,a:e.a||{},t:e.t||{},log:e.log||[],flag:e.flag||{},cut:e.cut||{},left:e.left||0,out:e.out||0,away:e.away||0,start:e.start||0,end:e.end||0});
 function merge(L,R,gid){ L=L||{}; const o={...L,s:{},past:{}},M=(R?.okAt||0)>(L.okAt||0)?R:L; R=R?CLEAN.one(R):{}; o.cl=1;
  for(const s of SUBS){ const lc=L.s?.[s],rc=R.s?.[s],P=[...(L.past?.[s]||[]),...(R.past?.[s]||[])],all=new Map(); [lc,rc,...P].forEach(e=>{if(e){const k=ky(e),p=all.get(k);all.set(k,p?better(p,e):e)}}); const dem=new Set(P.map(ky)),c=[lc,rc].filter(e=>e&&!dem.has(ky(e))).map(e=>all.get(ky(e))).sort((a,b)=>(b.start||0)-(a.start||0))[0];
   if(c){const m=lc&&ky(lc)===ky(c)?lc:{};o.s[s]={flag:{},cut:{},t:{},aud:{},log:[],...c,memo:m.memo||{},hl:m.hl||{}}} const q=[...all.values()].filter(e=>e!==c&&fin(e)).map(old).sort((a,b)=>a.end-b.end).slice(-3); if(q.length)o.past[s]=q; }
  o.ok=M.ok;o.okAt=M.okAt;o.del=M.del;o.id=gid||L.id; /* 더 나중에 보낸 쪽을 믿는다. 두 기기가 엇갈려 보냈으면 합친 것으로 한 번 더 보내게 된다 */ const S=R.id&&(L.id!==(gid||L.id)||(R.sentAt||0)>(L.sentAt||0))?R:L;o.sent=S.sent;o.sentAt=S.sentAt; for(const k in o)if(o[k]===undefined)delete o[k]; return o; }
 const pack=D=>{const g=rd(SK2),cut=e=>{const {memo,hl,off,...r}=e;return{...r,log:(r.log||[]).slice(0,1500)}},o={s:{},past:D.past||{},id:D.id,cl:1,ok:D.ok,okAt:D.okAt,del:D.del||undefined,sent:D.sent,sentAt:D.sentAt,ak:g?.rt?{uid:g.uid,rt:g.rt}:undefined};for(const s in D.s||{})o.s[s]=cut(D.s[s]);let d=stable(o);if(d.length>290000){const p={};for(const s in o.past)p[s]=o.past[s].slice(-1).map(e=>({...e,log:[]}));d=stable({...o,past:p})}return d};
 const has=D=>!!D&&(Object.keys(D.s||{}).length>0||Object.keys(D.past||{}).length>0||D.ok!==undefined);
 async function put(a,n,d){const r=await fetch(db(`jpAccountV1/${a.uid}/mock/${n}`,a.tok),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({v:1,rev:(REV[n]||0)+1,at:{'.sv':'timestamp'},d})});if(!r.ok)throw Object.assign(Error('저장 '+r.status),{clash:r.status===401});REV[n]=(REV[n]||0)+1;LAST[n]=d;lastPush=Date.now()}
 async function full(){ const a=await tok(),r=await fetch(db(`jpAccountV1/${a.uid}/mock`,a.tok),{cache:'no-store'}); if(!r.ok)throw Error('읽기 '+r.status); /* 서버는 1, 2 같은 숫자 자리를 배열로 돌려주기도 해서 빈 칸을 걷어 낸다 */ const j=Object.fromEntries(Object.entries(await r.json()||{}).filter(([,v])=>v?.d)),R={}; for(const n of Object.keys(j)){try{R[n]=JSON.parse(j[n].d)}catch{R[n]={}}}
  if(me()?.uid!==a.uid)throw need(); H.before(); const L={};rounds().forEach(n=>{L[n]=rd('jpmath-mock-'+n)||{}}); const rv=Object.values(R),gid=rv.find(x=>x.id)?.id||Object.values(L).find(x=>x.id)?.id,ak=rv.find(x=>x.ak)?.ak,g=rd(SK2),far=!!ak&&!!g&&g.uid!==ak.uid;
  /* 이 기기에서 다른 접수 번호로 보낸 기록은 지우고, 아이디의 접수 번호로 한 번만 남긴다 */
  if(g?.rt)for(const n in L)if(L[n].sent&&L[n].id&&(far||L[n].id!==gid)){const t=await fresh(g.rt),x=await fetch(db(`mockExamV1/${n}/${t.uid}/${L[n].id}`,t.tok),{method:'DELETE'});if(!x.ok)throw Error('옮기기 '+x.status);L[n].sent='';wr('jpmath-mock-'+n,{...rd('jpmath-mock-'+n),sent:''});H.after()}
  if(me()?.uid!==a.uid)throw need(); if(ak&&(!g||far))wr(SK2,{uid:ak.uid,rt:ak.rt,id:'',exp:0});
  H.before(); REV={};LAST={}; for(const n in j){REV[n]=j[n].rev;LAST[n]=j[n].d} const all=new Set([...rounds().map(String),...Object.keys(R)]); for(const n of all){const l=rd('jpmath-mock-'+n)||{},m=merge(l,R[n],gid);if(has(m)&&stable(m)!==stable(l))wr('jpmath-mock-'+n,m)} H.after();
  for(const n of all){const m=rd('jpmath-mock-'+n);if(!has(m))continue;const d=pack(m);if(d!==LAST[n])await put(a,n,d)} }
 /* 한 번에 하나씩. 다른 기기가 먼저 저장했으면 다시 읽어 합친 뒤 저장한다 */
 function run(all){ if(WORK)return all?WORK.catch(()=>{}).then(()=>run(true)):WORK; ST='저장하는 중';paint(); WORK=(async()=>{ if(!all&&Object.keys(REV).length){try{const a=await tok();H.before();for(const n of rounds()){const m=rd('jpmath-mock-'+n);if(!has(m))continue;const d=pack(m);if(d!==LAST[n])await put(a,n,d)}return}catch(e){if(!e.clash)throw e}} for(let i=0;;i++){try{return await full()}catch(e){if(!e.clash||i>3)throw e;await new Promise(r=>setTimeout(r,1700+800*i*Math.random()))}} })().then(()=>{fail=0;ST='저장했어요'},e=>{fail++;ST=e.relog?'다시 로그인해 주세요':'아직 저장하지 못했어요';throw e}).finally(()=>{WORK=null;paint()}); return WORK; }
 const dirty=()=>rounds().some(n=>{const m=rd('jpmath-mock-'+n);return has(m)&&pack(m)!==LAST[n]});
 function dlg(h){document.querySelector('.jp-user-dlg')?.close();const d=document.createElement('dialog');d.className='adl jp-user-dlg';d.innerHTML=h;
 const title=d.querySelector('h2');if(title){title.id='jp-user-title';d.setAttribute('aria-labelledby',title.id)}document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();return d}
 const ask=(t,h,B)=>new Promise(ok=>{const d=dlg(`<h2>${t}</h2>${h}<div class="r">${B.map((b,i)=>`<button class="btn ${i===B.length-1?'pri':''}" value="${i}">${b}</button>`).join('')}</div>`);let v=0;d.querySelectorAll('.r .btn').forEach(b=>b.onclick=()=>{v=+b.value;d.close()});d.addEventListener('close',()=>ok(v))});
 const MSG={EMAIL_EXISTS:'이미 쓰고 있는 아이디예요. 내 아이디라면 로그인해 주세요.',INVALID_LOGIN_CREDENTIALS:'아이디나 비밀번호를 다시 확인해 주세요.',INVALID_PASSWORD:'아이디나 비밀번호를 다시 확인해 주세요.',EMAIL_NOT_FOUND:'아이디나 비밀번호를 다시 확인해 주세요.',USER_DISABLED:'쓸 수 없는 아이디예요. 선생님께 알려 주세요.',TOO_MANY_ATTEMPTS_TRY_LATER:'여러 번 시도했어요. 잠시 뒤에 다시 해 주세요.'};
 const toast=document.createElement('div');toast.id='jp-user-note';toast.setAttribute('role','status');document.body.append(toast);
 let dismiss;
 // 관리자 인증은 이 창에서만 쓴다. 일반 계정 저장, 시험 기록 동기화와 연결하지 않는다.
 function modes(d,admin){
  const nav=document.createElement('div');
  nav.className='jp-auth-modes';
  nav.innerHTML='<button type="button" data-normal>일반 로그인</button><button type="button" data-admin>관리자 로그인</button>';
  const normal=nav.querySelector('[data-normal]'),manager=nav.querySelector('[data-admin]');
  (admin?manager:normal).setAttribute('aria-pressed','true');
  (admin?normal:manager).onclick=()=>{d.close();admin?profile():adminForm()};
  d.querySelector('h2').after(nav);
 }
 function adminForm(){
  const d=dlg('<h2>관리자 로그인</h2>'+
   '<p>로그인하면 모의고사 이용 현황판이 열립니다. 이 창을 닫으면 관리자 로그인이 종료됩니다.</p>'+
   '<form><label>관리자 아이디<input name="id" autocomplete="section-jpadmin username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="20" required></label>'+
   '<label>비밀번호<input name="pw" type="password" autocomplete="section-jpadmin current-password" minlength="8" maxlength="80" required></label>'+
   '<p class="er" role="alert"></p><div class="r"><button type="button" class="btn" data-c>닫기</button><button class="btn pri">로그인</button></div></form>');
  modes(d,true);
  const f=d.querySelector('form'),err=d.querySelector('.er'),submit=f.querySelector('.pri');
  d.querySelector('[data-c]').onclick=()=>d.close();
  f.elements.id.focus();
  f.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled)return;
   const id=f.elements.id.value.trim().toLowerCase();
   if(!/^[a-z0-9_]{3,20}$/.test(id)){err.textContent='아이디를 확인해 주세요.';return}
   submit.disabled=true;
   submit.textContent='확인 중…';
   err.textContent='';
   try{
    const [session,board]=await Promise.all([
     post(au('signInWithPassword'),{email:id+'@admin.jpmathlab.example',password:f.elements.pw.value,returnSecureToken:true}),
     import('./jp-dashboard.js?v=20261228-10')
    ]);
    if(!d.open)return;
    f.reset();d.close();
    board.showDashboard({token:session.idToken,db,done:message=>{
     trigger.focus({preventScroll:true});
     if(message)announce(message);
    }});
   }catch(error){
    if(!d.open)return;
    err.textContent=MSG[String(error.message).split(' ')[0]]||(error instanceof TypeError?'인터넷 연결을 확인한 뒤 다시 시도해 주세요.':'관리자 로그인을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    f.elements.pw.value='';
    f.elements.pw.focus();
   }finally{submit.disabled=false;submit.textContent='로그인'}
  };
 }


 function form(reg){ const a=me(),d=dlg(`<h2>${reg?'제이피매쓰랩 아이디 만들기':'제이피매쓰랩 로그인'}</h2><p>${reg?'만든 아이디는 와르르 온라인 대전에서도 그대로 써요.':'모의고사와 와르르에서 쓰던 아이디로 로그인하세요.'}</p><form><label>아이디<input name="id" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="20" required value="${es(a?.id||'')}"></label><label>비밀번호<input name="pw" type="password" autocomplete="${reg?'new':'current'}-password" minlength="8" maxlength="80" required></label>${reg?'<label>닉네임<input name="nick" autocomplete="off" minlength="2" maxlength="12" required></label><ul><li>아이디는 영문·숫자·밑줄 3~20자, 비밀번호는 8자 이상이에요.</li><li>실명, 학번, 전화번호는 아이디나 닉네임에 쓰지 마세요.</li><li>모의고사에서 고른 답, 문항별 시간, 푼 순서와 채점 기록을 아이디에 저장해요. 메모와 형광펜은 이 기기에만 남아요.</li><li>아이디를 운영하는 동안 보관해요. 기록을 지우고 싶거나 비밀번호를 잊었다면 선생님께 말해 주세요.</li><li>만 14세 미만이면 보호자와 함께 만들어 주세요.</li></ul>':''}<p class="er" role="alert"></p><div class="r"><button type="button" class="lk" data-t>${reg?'이미 아이디가 있어요':'아이디 만들기'}</button><button type="button" class="btn" data-c>닫기</button><button class="btn pri">${reg?'만들기':'로그인'}</button></div></form>`),f=d.querySelector('form'),er=d.querySelector('.er'),b=f.querySelector('.pri');
  if(!reg&&!a)modes(d,false);
  d.querySelector('[data-c]').onclick=()=>d.close(); const t=d.querySelector('[data-t]');if(a)t.remove();else t.onclick=()=>form(!reg);
  f.onsubmit=async ev=>{ev.preventDefault();const id=f.elements.id.value.trim().toLowerCase(),pw=f.elements.pw.value,nick=(f.elements.nick?.value||'').trim().normalize(); if(!/^[a-z0-9_]{3,20}$/.test(id))return er.textContent='아이디는 영문·숫자·밑줄 3~20자로 써 주세요.'; if(reg&&!/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{2,12}$/.test(nick))return er.textContent='닉네임은 한글·영문·숫자 2~12자로 써 주세요.'; if(b.disabled)return;b.disabled=true;er.textContent='';
   try{ const r=await post(au(reg?'signUp':'signInWithPassword'),{email:id+'@'+DOM,password:pw,returnSecureToken:true}),n={uid:r.localId,id,tok:r.idToken,rt:r.refreshToken,exp:Date.now()+r.expiresIn*1000}; if(a&&a.uid!==n.uid)throw Error('OTHER'); const pf=db('warureuFriendV1/profiles/'+n.uid,n.tok);
    if(reg){const w=await fetch(pf,{method:'PUT',body:JSON.stringify(nick)}).catch(()=>null);if(!w?.ok){await post(au('delete'),{idToken:n.tok}).catch(()=>{});throw Error('NICK')}n.nick=nick}else n.nick=await fetch(pf).then(x=>x.ok?x.json():null).catch(()=>null)||'';
    if(!d.open)return;
    if(me()?.uid!==a?.uid){d.close();paint();return}
    d.close(); H.before(); if(!a&&rounds().some(k=>has(rd('jpmath-mock-'+k)))){const v=await ask('이 기기에 있는 기록을 넣을까요?',`<p>이 기기에 먼저 푼 기록이 있어요. <b>${es(n.nick||n.id)}</b>의 기록이면 아이디에 넣고, 다른 사람 것이면 따로 두세요. 따로 둔 기록은 로그아웃하면 다시 보여요.</p>`,['로그인 취소','다른 사람 것이에요','내 기록이에요']);if(!v)return;if(v===1)stash()}
    if(me()?.uid!==a?.uid)return;
    wr(SK,n);ST='';REV={};LAST={};fail=0;H.after();paint();trigger.focus({preventScroll:true});
    if(!a)announce('로그인했어요. '+(n.nick||n.id)+'님');
    else announce('다시 로그인했어요.'); }catch(e){if(!d.open){restoreGuest();notice('이 기기에 계정을 저장하지 못했어요. 저장 공간을 확인해 주세요.');return}er.textContent=MSG[String(e.message).split(' ')[0]]||(e.message==='OTHER'?`이 기기에는 ${a.nick||a.id}의 기록이 있어요. 먼저 로그아웃해 주세요.`:e instanceof TypeError?'인터넷 연결을 확인해 주세요.':'지금은 처리하지 못했어요. 잠시 뒤에 다시 해 주세요.')}finally{b.disabled=false} }; }

 const announce=text=>{clearTimeout(dismiss);toast.textContent=text;dismiss=setTimeout(()=>toast.textContent='',3200)};
 function stash(){
  const records={};
  for(const k of Object.keys(localStorage))if(RE.test(k)||k===SK2)records[k]=localStorage.getItem(k);
  // 분리할 원본을 먼저 저장한다. 저장 공간이 부족하면 기존 기록을 유지한다.
  localStorage.setItem(GK,JSON.stringify(records));
  for(const k of Object.keys(records))localStorage.removeItem(k);
 }
 function restoreGuest(){
  const data=rd(GK);
  if(!data)return;
  for(const [k,v] of Object.entries(data))if(RE.test(k)||k===SK2)localStorage.setItem(k,v);
  localStorage.removeItem(GK);
 }
 async function logout(){
  const a=me();
  if(!a)return;
  const ok=await ask('로그아웃할까요?','<p>모의고사 기록은 아이디에 남아요. 이 기기에만 저장된 메모와 형광펜은 지워져요. 분리해 둔 다른 사람의 기록은 다시 표시돼요.</p>',['취소','로그아웃']);
  if(!ok||me()?.uid!==a.uid)return;
  if(dirty())try{await run(true)}catch{
   const discard=await ask('저장하지 못한 기록이 있어요','<p>지금 로그아웃하면 아직 저장하지 못한 답이 사라질 수 있어요. 다시 로그인하거나 연결 상태를 확인해 주세요.</p>',['취소','저장하지 않고 로그아웃']);
   if(!discard)return;
  }
  if(me()?.uid!==a.uid)return;
  for(const k of Object.keys(localStorage))if(RE.test(k)||k===SK2||k===SK)localStorage.removeItem(k);
  restoreGuest();REV={};LAST={};ST='';paint();announce('로그아웃했어요.');
 }
 const trigger=document.getElementById('jp-user');
 function paint(){
  const account=me(),name=account?.nick||account?.id;
  trigger.querySelector('span').textContent=account?(account.rt?(innerWidth<=480?'내 계정':name):'다시 로그인'):'로그인';
  trigger.setAttribute('aria-label',account?name+' 내 계정':'로그인');
  trigger.classList.toggle('signed',!!account);
  trigger.title=account?name+' · 내 계정':'제이피매쓰랩 로그인';
 }
 function profile(){
  const a=me();
  if(!a)return form(false);
  const d=dlg('<h2>내 계정</h2><p class="jp-me"><strong>'+es(a.nick||a.id)+'</strong>'+(a.nick?' · '+es(a.id):'')+'</p>'+
    '<p>'+(a.rt?'모의고사에서 이 아이디로 기록을 이어갈 수 있어요.':'다시 로그인하면 기록을 이어갈 수 있어요.')+'</p>'+
    '<p class="jp-tip">공용 기기에서는 이용을 마친 뒤 로그아웃해 주세요.</p>'+
    '<div class="r"><button class="lk" data-logout>로그아웃</button><button class="btn" data-close>닫기</button>'+
    (a.rt?'<a class="btn pri" href="모의고사/">모의고사로 이동</a>':'<button class="btn pri" data-again>다시 로그인</button>')+'</div>');
  const admin=document.createElement('button');
  admin.type='button';admin.className='lk jp-admin-link';admin.textContent='관리자 로그인';
  admin.onclick=()=>{d.close();adminForm()};
  d.querySelector('.r').before(admin);
  d.querySelector('[data-close]').onclick=()=>d.close();
  d.querySelector('[data-logout]').onclick=()=>{d.close();logout().catch(()=>notice('저장 공간과 연결 상태를 확인해 주세요.'))};
  const again=d.querySelector('[data-again]');
  if(again)again.onclick=()=>{d.close();form(false)};
 }
 function notice(message){
  const d=dlg('<h2>내 계정</h2><p role="status">'+es(message)+'</p><div class="r"><button class="btn pri">확인</button></div>');
  d.querySelector('button').onclick=()=>d.close();
 }
 trigger.onclick=()=>{
  try{localStorage.setItem('jp-login-test','1');localStorage.removeItem('jp-login-test')}
  catch{notice('이 기기에서 저장이 차단되어 있어요. 브라우저의 사이트 데이터 저장을 허용한 뒤 다시 로그인해 주세요.');return}
  profile();
 };
 addEventListener('storage',e=>{
   if(e.key===SK || e.key===null){
     let before;try{before=JSON.parse(e.oldValue||'null')}catch{}
     if(before?.uid!==me()?.uid)document.querySelector('.jp-user-dlg')?.close();
     paint();
   }
 });
 addEventListener('pageshow',paint);
 function adminLink(){
  if(location.hash==='#admin'&&!document.querySelector('.jp-board[open]'))adminForm();
 }
 addEventListener('hashchange',adminLink);
 adminLink();
 matchMedia('(max-width:480px)').addEventListener?.('change',paint);
 paint();


})();
