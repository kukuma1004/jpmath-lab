import {ENEMIES,HEROES,type HeroId,type Difficulty} from './types';
import {STAGES,bossTempo} from './stages';

export interface PracticeSelection {stage:number;phase:number;attack:number;awakening:number;power:number;hero:HeroId;speed:Difficulty}
const options=(labels:string[],offset=0)=>labels.map((label,i)=>`<option value="${i+offset}">${label}</option>`).join('');
export function bindPractice(asset:(name:string)=>string,start:(settings:PracticeSelection)=>void){
  const charges:Record<HeroId,string>={rin:'부채 확산',golem:'직선 관통',ryu:'근접 충격',hanui:'정밀 저격',arang:'분산 추적'};
  const chargeTips:Record<HeroId,string>={
    rin:'편대가 퍼지면 부채꼴로 쓸어내세요.',golem:'적 여럿을 한 줄에 놓고 관통시키세요.',
    ryu:'공격이 멎을 때 바짝 붙어 충격을 주세요.',hanui:'강한 적 하나와 높이를 맞추고 쏘세요.',
    arang:'서로 떨어진 적들을 한 번에 추적하세요.'
  };
  const evasion:Record<keyof typeof bossTempo,string>={
    volley:'탄줄기 사이로 이동',rain:'낙하탄 사이 빈 곳으로 이동',orbit:'탄환 고리의 틈으로 이동',
    rush:'돌진 경로 밖으로 이동',beam:'광선 예고선 밖으로 이동',summon:'편대 사이의 틈 확보',aurora:'화살표가 가리키는 위·아래 통로로 이동'
  };
  const paths:Record<HeroId,string>={
    rin:'M4 16Q18 4 43 3 M4 16Q24 9 49 10 M4 16H52 M4 16Q24 22 48 24 M4 16Q20 28 41 30',
    golem:'M2 16H52L43 12 M52 16L43 20 M8 12H35 M8 20H35',
    ryu:'M2 16H26L19 9L33 13L34 4L39 12L50 7L45 15L54 19L43 20L45 29L36 23L28 29L30 21L18 23',
    hanui:'M2 17L51 12L44 17 M51 12L42 11 M8 12L17 16L9 22',
    arang:'M3 15Q16 21 24 10T48 7 M3 15Q17 15 25 22T51 23 M44 5L49 7L45 9 M47 20L52 23L48 25'
  };
  const dialog=document.createElement('dialog');
  dialog.id='practice-dialog';dialog.setAttribute('aria-labelledby','practice-title');
  dialog.innerHTML=`<header><h2 id="practice-title">보스 패턴 수련</h2><button class="icon-btn" aria-label="닫기">×</button></header>
  <div class="practice-grid"><div class="practice-guardian"><label>수호신<select id="practice-stage">${options(STAGES.map(s=>s.chapter+' · '+s.boss.name))}</select></label><figure><img alt=""><figcaption><b></b><span id="practice-evasion"></span></figcaption></figure></div>
  <div class="practice-settings"><div class="practice-pair"><label>형태<select id="practice-phase"></select></label><label>공격<select id="practice-attack"></select></label></div>
  <div class="practice-fighter"><label>전사<select id="practice-hero">${HEROES.map(h=>`<option value="${h.id}">${h.name}</option>`).join('')}</select></label><p id="practice-charge-tip"></p></div>
  <div class="practice-values"><label>속도<select id="practice-speed"><option value="normal">보통</option><option value="story">느리게</option></select></label>
  <label>각성<select id="practice-awakening">${options(Array.from({length:8},(_,i)=>`${i+1}단`),1)}</select></label><label>사격 강화<select id="practice-power">${options(['1단','2단','3단','4단'],1)}</select></label></div>
  <footer><small>랭킹 미등록 · R로 같은 패턴 재시작</small><button id="practice-start" class="primary">수련 시작 →</button></footer></div></div>
  <nav class="charge-picker" aria-label="전사별 차지 선택">${HEROES.map(h=>`<button type="button" data-hero="${h.id}" style="--tone:${h.color}" aria-label="${h.name} · ${charges[h.id]}"><svg viewBox="0 0 56 32" aria-hidden="true"><path d="${paths[h.id]}"/></svg><span>${charges[h.id]}</span></button>`).join('')}</nav>`;
  document.body.append(dialog);
  const field=(key:string)=>dialog.querySelector<HTMLSelectElement>('#practice-'+key)!;
  const value=(key:string)=>Number(field(key).value);
  const boss=()=>STAGES[value('stage')].boss;
  function previewAttack(){
    const attack=boss().phases[value('phase')].attacks[value('attack')];
    dialog.querySelector('#practice-evasion')!.textContent=attack.hint??evasion[attack.tempo];
  }
  function attacks(){field('attack').innerHTML=options(boss().phases[value('phase')].attacks.map(a=>a.name));previewAttack();}
  function stages(){field('phase').innerHTML=options(boss().phases.map((_,i)=>`${i+1}형태`));dialog.querySelector('img')!.src=asset(ENEMIES[boss().kind].asset);dialog.querySelector('b')!.textContent=boss().title;attacks();}
  const chargeButtons=dialog.querySelectorAll<HTMLButtonElement>('.charge-picker button');
  function selectHero(){dialog.querySelector('#practice-charge-tip')!.textContent=chargeTips[field('hero').value as HeroId];chargeButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.hero===field('hero').value)));}
  chargeButtons.forEach(button=>button.onclick=()=>{field('hero').value=button.dataset.hero!;selectHero();});
  field('hero').onchange=selectHero;
  stages();field('stage').onchange=stages;field('phase').onchange=attacks;field('attack').onchange=previewAttack;
  dialog.querySelector('header button')!.addEventListener('click',()=>dialog.close());
  dialog.querySelector('#practice-start')!.addEventListener('click',()=>{
    dialog.close();start({stage:value('stage'),phase:value('phase'),attack:value('attack'),awakening:value('awakening'),power:value('power'),hero:field('hero').value as HeroId,speed:field('speed').value as Difficulty});
  });
  return {dialog,open(hero:HeroId){field('hero').value=hero;selectHero();dialog.showModal();}};
}
