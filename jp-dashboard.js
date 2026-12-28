/* 관리자 로그인 후에만 불러온다. 집계용 인증은 일반 계정과 분리하고 이 창 안에서만 유지한다. */
const labels=['국어','수학','영어','통합사회','통합과학'];
const fmt=v=>v.toLocaleString('ko-KR');
const stamp=date=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);

// 공개한 회차 수는 모의고사 첫 화면의 회차 목록에서 읽는다. 새 회차를 올리면 표의 줄도 함께 늘어난다.
export function countRounds(page){
 const list=JSON.parse(/const RD=(\[.*?\])[,;]/.exec(page)?.[1]||'[]');
 if(!list.length||list.length>99||!list.every((r,i)=>r.n===i+1))throw Error('rounds');
 return list.length;
}
async function publishedRounds(signal){
 const res=await fetch(new URL('./모의고사/index.html',import.meta.url),{signal,cache:'no-store'});
 if(!res.ok)throw Error('rounds');
 return countRounds(await res.text());
}

// 여러 회차에서 활동했어도 전체 이용 브라우저는 한 번만 센다.
export function aggregate(states,now,total){
 const out={visits:0,today:0,started:0,submitted:0,completed:0,
  rounds:Array.from({length:total},()=>[0,0,0,0]),bySubject:labels.map(()=>[0,0])};
 const today=Math.floor((now+32400000)/86400000);
 for(const state of Object.values(states||{})){
  if(!Number.isInteger(state?.day))throw Error('invalid');
  out.visits++;
  if(state.day===today)out.today++;
  let started=false,submitted=false,complete=false;
  out.rounds.forEach((row,i)=>{
   const round=state['r'+(i+1)];
   if(!round?.v)return;
   row[0]++;
   let start=0,done=0;
   out.bySubject.forEach((pair,j)=>{
    const stage=round['s'+(j+1)];
    if(stage===1||stage===2){pair[0]++;start++}
    if(stage===2){pair[1]++;done++}
   });
   if(start){row[1]++;started=true}
   if(done){row[2]++;submitted=true}
   if(done===5){row[3]++;complete=true}
  });
  if(started)out.started++;
  if(submitted)out.submitted++;
  if(complete)out.completed++;
 }
 return out;
}

function render(view,metrics,legacy,now){
 view.innerHTML=template;
 const id=v=>view.querySelector('#'+v);
 id('at').textContent=stamp(now);
 id('visits').textContent=fmt(metrics.visits);
 id('started').textContent=fmt(metrics.started);
 id('submitted').textContent=fmt(metrics.submitted);
 const pct=(a,b)=>b?(100*a/b).toLocaleString('ko-KR',{maximumFractionDigits:1})+'%':'–';
 id('today').textContent='오늘 방문 '+fmt(metrics.today);
 id('rate').textContent=pct(metrics.completed,metrics.started);
 id('fraction').textContent='시작 '+fmt(metrics.started)+' · 완주 '+fmt(metrics.completed);
 function line(key,head,values){
  const row=document.createElement('tr'),title=document.createElement('th');
  title.scope='row';title.textContent=head;row.append(title);
  for(const x of values){const cell=row.insertCell();if(x===0)cell.className='zero';cell.textContent=fmt(x)}
  id(key).append(row);
 }
 metrics.rounds.forEach((r,i)=>line('per-round',(i+1)+'회',[...r,pct(r[3],r[1])]));
 metrics.bySubject.forEach((r,i)=>line('per-subj',labels[i],[...r,pct(r[1],r[0])]));
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 if(!legacy||!count(legacy.at)||legacy.at>8640000000000000||!count(legacy.unique)||!count(legacy.repeat)||
   !Array.isArray(legacy.rows)||!legacy.rows.length||legacy.rows.length>99||!legacy.rows.every(r=>Array.isArray(r)&&r.length===7&&r.every(count))){
  id('legacy-time').textContent='기존 제출 집계를 불러오지 못했습니다. 선생님 PC에서 이용현황을 갱신한 뒤 다시 시도해 주세요.';
  id('legacy-stats').remove();
  return;
 }
 id('legacy-time').textContent='1~'+legacy.rows.length+'회 제출 기록을 '+stamp(legacy.at)+'에 집계했습니다. 선생님 PC에서 이용현황을 갱신하면 이 표에도 반영됩니다.';
 id('unique').textContent=fmt(legacy.unique);
 id('repeat').textContent=fmt(legacy.repeat);
 const sum=Array(7).fill(0);
 legacy.rows.forEach((r,i)=>{
  line('rounds',(i+1)+'회',r);
  r.forEach((n,j)=>sum[j]+=n);
 });
 line('sums','합계',sum);
 id('all').textContent=fmt(sum[6]);
}

export function showDashboard({token,db,done}){
 const panel=document.createElement('dialog');
 panel.className='jp-board';
 panel.setAttribute('aria-label','관리자 현황판');
 panel.innerHTML='<div class="jp-controls"><strong>관리자 현황판</strong><button type="button" data-reload>새로고침</button><button type="button" data-exit>로그아웃</button></div><p class="jp-status" role="status"></p><div class="jp-content"></div>';
 const view=panel.querySelector('.jp-content').attachShadow({mode:'open'});
 const msg=panel.querySelector('.jp-status'),reload=panel.querySelector('[data-reload]');
 let idle,expires,active=true;
 const controller=new AbortController(),signal=controller.signal;
 function finish(message){
  if(!active)return;
  active=false;
  token=null;
  clearTimeout(idle);
  controller.abort();
  view.replaceChildren();
  panel.close();
  panel.remove();
  done(message);
 }
 function expired(){
  if(Date.now()<expires)return false;
  finish('15분 동안 사용하지 않아 관리자 로그인을 종료했어요.');
  return true;
 }
 function touch(){
  if(expires&&expired())return;
  clearTimeout(idle);
  expires=Date.now()+900000;
  idle=setTimeout(expired,900000);
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)expired()},{signal});
 async function read(path){
  const res=await fetch(db(path,token),{signal,cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'});
  if(res.status===401||res.status===403)throw Error('denied');
  if(!res.ok)throw Error('network');
  return res.json();
 }
 async function load(){
  if(!active||reload.disabled)return;
  reload.disabled=true;
  msg.textContent='모의고사 이용 현황을 불러오는 중입니다.';
  view.replaceChildren();
  const timeout=setTimeout(()=>finish('연결이 지연되어 현황판을 닫았습니다. 다시 로그인해 주세요.'),25000);
  try{
   const [total,states,legacy]=await Promise.all([publishedRounds(signal),read('mockUsageV1'),read('mockDashboardV1/legacy').catch(e=>{if(e.message==='denied')throw e;return null})]);
   if(!active)return;
   const now=Date.now();
   render(view,aggregate(states,now,total),legacy,now);
   msg.textContent='';
   panel.scrollTop=0;
  }catch(e){
   if(!active)return;
   view.replaceChildren();
   if(e.message==='denied')finish('관리자 권한을 확인할 수 없습니다. 다시 로그인해 주세요.');
   else msg.textContent='현황을 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침을 눌러 주세요.';
  }finally{clearTimeout(timeout);reload.disabled=false}
 }
 panel.querySelector('[data-exit]').onclick=()=>finish('관리자 계정에서 로그아웃했어요.');
 panel.addEventListener('cancel',e=>{e.preventDefault();finish('관리자 계정에서 로그아웃했어요.')});
 panel.addEventListener('close',()=>finish());
 reload.onclick=load;
 for(const name of ['pointerdown','keydown','scroll'])panel.addEventListener(name,touch,{signal,passive:true});
 window.addEventListener('pagehide',()=>finish(),{signal});
 window.addEventListener('storage',e=>{if(!e.key||e.key==='jpmath-account')finish()},{signal});
 document.body.append(panel);
 panel.showModal();
 touch();load();
}

const template=`<style>
*{box-sizing:border-box}
:host{display:block;margin:0;background:#f5f2e9;color:#1d3430;word-break:keep-all;font:15px/1.65 "Malgun Gothic",sans-serif}
main{max-width:1010px;margin:0 auto;padding:12px 28px 32px}
.heading,.summary,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.heading{margin:23px 0 20px;align-items:end}
h1{font:700 34px/1.3 Batang,serif;letter-spacing:-.055em;margin:0}
small{font-size:13px;color:#52635f}
#at{font-weight:600}
.summary{display:grid;grid-template-columns:1.32fr 1fr 1fr}
.card,.grid{border:1px solid #ddd8c9;background:#fffdf8;border-radius:12px}
.card{padding:17px 22px;min-height:150px}
.card b{font-weight:700}
.card strong{font:500 45px/1.3 Georgia,serif;margin-right:5px;font-variant-numeric:lining-nums}
.card small{display:block}
.card:first-child{color:white;background:#173f38;border-color:#173f38}
.card:first-child strong{color:#ffcf94}
.card:first-child small{color:#d6e7df}
h2{font-size:19px;margin:24px 0 10px;letter-spacing:-.04em}
.grid{overflow:hidden}
table{width:100%;border-collapse:collapse;text-align:center;font-variant-numeric:tabular-nums}
th,td{padding:9px 10px;font-size:14px}
thead th{font-size:13px;font-weight:600;background:#eae6db}
thead th:nth-child(2),td:nth-child(2){background:#e6eee6;color:#153930;font-weight:700}
tbody th,tbody td,tfoot th,tfoot td{border-top:1px solid #e3dfd4}
td.zero{color:#868e8b}
tfoot{background:#f4f0e7;font-weight:bold}
td:nth-child(2){min-width:80px}
.hint{font-size:13px;color:#475d57;margin:10px 0 0}
details{margin-top:15px;padding:14px 17px;border:1px solid #d3cfbf;border-radius:10px;background:#f9f7f0}
summary{cursor:pointer;font-weight:700}
details p{margin:8px 0 0;font-size:14px}
footer{margin-top:20px}
.mini{display:none}
@media(max-width:720px){main{padding:18px 14px}
.heading{margin:17px 0;gap:6px}
h1{font-size:28px}
.summary{grid-template-columns:1fr 1fr;gap:8px}
.card{min-height:0;padding:12px}
.card:first-child{grid-column:span 2}
.card strong{font-size:36px}
.card small{font-size:12px}
.card b{font-size:14px}
th,td,thead th{font-size:12px;padding:9px 1px}
td:nth-child(2){min-width:0}
.mini{display:inline}
.wide{display:none}
.hint{font-size:12px}
table{table-layout:fixed}}

#overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
#overview .card{padding:17px 18px;min-height:150px;display:flex;flex-direction:column;justify-content:space-between}
#overview strong{display:block;font-size:43px;margin:4px 0}
#overview .card:last-child strong{color:#854821}
#overview b{font-size:15px}
.over{margin:0 0 11px;color:#804820;font-weight:bold;font-size:13px;letter-spacing:.04em}
#ux-rounds td:nth-child(2),#ux-subjects td:nth-child(2){min-width:0}
#ux-rounds td:nth-last-child(1),#ux-subjects td:nth-last-child(1){font-weight:700;color:#834722}
#scope{color:#415750;border-left:3px solid #7b9c88;padding:0 12px;margin:16px 0 20px;font-size:14px}
.legacy{margin-top:25px;border-top:1px solid #c8c9b9;background:none}
.legacy summary{font-size:17px}
.legacy .summary{margin:12px 0}
@media(max-width:750px){#overview{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#overview .card:first-child{grid-column:auto}
#overview .card{padding:12px;min-height:122px}
#overview strong{font-size:35px}
.legacy{padding:8px 0}
.legacy summary{font-size:15px}
#ux-rounds td,#ux-rounds th,#ux-subjects td,#ux-subjects th{overflow-wrap:anywhere;font-size:12px}
#ux-rounds thead th{font-size:11px}
#ux-rounds th:nth-child(6){width:19%}}
#legacy-time{font-size:13px;color:#794822;margin:12px 0 6px}
.card strong{overflow-wrap:anywhere}
@media(max-width:820px){.card{padding:12px}
.card strong,#overview strong{font-size:31px}}
@media(max-width:500px){main{padding:4px 12px 22px}
.heading h1{font-size:25px}
#overview b{font-size:14px}
#overview .card{min-height:112px}
.legacy td,.legacy th,.legacy thead th{font-size:11px;overflow-wrap:anywhere}}
</style>
<main>
<div class="heading"><h1>모의고사 이용 현황</h1><small><time id="at"></time> 기준 · 한국 시간</small></div>
<p class="over">이용 통계 참여 브라우저 · 2026년 12월 27일부터</p>
<div id="overview">
<div class="card"><b>누적 방문</b><strong id="visits"></strong><small id="today"></small></div>
<div class="card"><b>시험 시작</b><strong id="started"></strong><small>한 과목 이상 시작</small></div>
<div class="card"><b>시험 제출</b><strong id="submitted"></strong><small>한 과목 이상 제출</small></div>
<div class="card"><b>5과목 완주율</b><strong id="rate"></strong><small id="fraction"></small></div></div>
<p id="scope">통계에 동의한 브라우저만 집계합니다. 여러 회차를 풀어도 위 숫자에는 한 번만 포함합니다. 한 회차에서 5과목을 모두 제출하면 완주로 봅니다. 시작자가 없을 때 완주율은 ‘–’로 표시합니다.</p>
<h2>회차별 참여</h2>
<div class="grid"><table id="ux-rounds" aria-label="회차별 참여 브라우저 수"><thead><tr><th>회차</th><th>방문</th><th>시작</th><th>제출</th><th>완주</th><th>완주율</th></tr></thead><tbody id="per-round"></tbody></table></div>
<p class="hint">회차별 완주율은 해당 회차를 시작한 브라우저 중 5과목을 모두 제출한 비율입니다. 모의고사 첫 화면만 본 경우는 회차별 방문에서 빠집니다.</p>
<h2>과목별 시작과 제출</h2>
<div class="grid"><table id="ux-subjects" aria-label="과목별 응시 건수"><thead><tr><th>과목</th><th>시작</th><th>제출</th><th>제출률</th></tr></thead><tbody id="per-subj"></tbody></table></div>
<p class="hint">브라우저마다 같은 회차의 같은 과목은 한 번만 셉니다. 다른 회차에서 같은 과목을 풀면 한 건씩 더합니다. 재시작과 재제출로는 늘어나지 않습니다.</p>
<details class="legacy" open><summary>별도 집계 · 선생님께 기록을 보낸 응시자</summary>
<p id="legacy-time"></p><div id="legacy-stats">
<p class="hint">기존 기록 전송에 동의한 접수번호 기준입니다. 이용 통계 동의와 별개이므로 위 수치에 더하지 않습니다.</p>
<div class="summary">
<div class="card"><b>제출한 접수번호</b><div><strong id="unique"></strong>개</div><small>제출 집계에 포함된 회차에서 같은 번호는 한 번만 집계</small></div>
<div class="card"><b>여러 회차에 참여</b><div><strong id="repeat"></strong>개</div><small>두 회차 이상 제출한 번호</small></div>
<div class="card"><b>5과목 모두 제출</b><div><strong id="all"></strong>건</div><small>회차별 완주 건수의 합</small></div></div>
<h2>회차별 제출 현황</h2>
<div class="grid"><table aria-label="회차별 제출 접수번호와 과목별 제출 현황"><thead><tr><th scope="col">회차</th><th scope="col">제출<span class="wide"> 번호 수</span></th><th scope="col">국어</th><th scope="col">수학</th><th scope="col">영어</th><th scope="col"><span class="wide">통합</span>사회</th><th scope="col"><span class="wide">통합</span>과학</th><th scope="col">완주</th></tr></thead><tbody id="rounds"></tbody><tfoot id="sums"></tfoot></table></div>
<p class="hint">기록 전송에 동의하고 한 과목 이상 제출한 접수번호만 포함합니다. 한 번호가 여러 회차에 참여하면 각 회차에 한 번씩 표시됩니다.</p>
</div></details>
<details><summary>집계 기준과 주의점</summary>
<p>오늘 방문은 한국 시간 기준 오늘 접속한 참여 브라우저입니다. 컴퓨터와 휴대폰을 함께 사용하면 각각 세고, 여러 사람이 같은 브라우저를 쓰면 한 번만 셉니다. 기기 시각이 잘못되었거나 통계 전송이 지연된 경우 차이가 생길 수 있습니다.</p>
<p>이용 통계에는 동의 후의 활동만 들어갑니다. 참여를 취소하고 서버에서 삭제하면 집계에서도 제외됩니다. 화면에 표시된 수치에는 시험용 기록이 포함될 수 있습니다. 현황판을 닫으면 관리자 로그인이 종료됩니다.</p></details>
<footer><small>15분간 사용하지 않으면 자동으로 로그아웃됩니다.</small></footer></main>`;
