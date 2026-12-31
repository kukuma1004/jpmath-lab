// 대결 규칙. 화면과 소리를 모르는 순수한 계산이라 노드에서도 돌려 볼 수 있다
import {barAt} from './songs.js?v=3';
export const PERFECT=.055,GOOD=.12,MISS=.14;
export const LEVELS={
  easy:{name:'쉬움',pow:.62,miss:3,stray:2.5,heal:1.25,sudden:false},
  normal:{name:'보통',pow:.76,miss:4.5,stray:2.5,heal:1.2,sudden:false},
  hard:{name:'어려움',pow:.76,miss:3.6,stray:2.5,heal:1,sudden:false},
  sudden:{name:'한 번에 끝',pow:.76,miss:100,stray:5,heal:0,sudden:true}};
export function chart(song,level,HAZ){
  const bar=b=>{const i=Math.floor(b);return song.bars[i]+(b-i)*((song.bars[i+1]??song.bars[i]+1.36)-song.bars[i])};
  const haz=HAZ.filter(h=>level!=='easy'||h.type!=='swap').map((h,i)=>({...h,id:i,t0:bar(h.a),t1:bar(h.b),missed:0,total:0,state:0}));
  let last=-9;const notes=[];
  song.taps.forEach(([t,lane,kind,len,at,dur])=>{
    const n={id:notes.length,t,lane,kind,at,dur,hold:kind!==1&&len>=.5?len-.06:0,auto:false,done:0};
    // 난이도마다 치는 노트 수가 다르다. 빠진 음은 저절로 울린다
    const b4=barAt(song,t)*4,gap=t-last,on=Math.abs(((b4%1+1)%1)-.5)>.45;
    if(level==='easy'){if(gap<(on&&Math.round(b4)%2===0?.32:.5)-1e-3)n.auto=true;else last=t} // 큰 박만
    if(level==='normal'){if(gap<.24&&!on&&Math.floor(b4+.02)%2===1)n.auto=true;else last=t} // 잇달아 나오는 음은 넷에 하나씩 쉬어 간다
    notes.push(n)});
  if(level==='hard')more(song,notes);
  for(const h of haz){
    if(h.type==='double')for(const n of notes.slice()){
      if(n.auto||n.kind||n.hold||n.pair||n.twin!=null||n.t<h.t0||n.t>=h.t1)continue;
      const p=((barAt(song,n.t)*2)%1+1)%1;if(Math.min(p,1-p)>.04)continue; // 마디의 반마다 짝 노트
      const m={...n,id:notes.length,lane:n.lane<2?n.lane+2:n.lane-2,twin:n.id,dbl:true};n.dbl=true;notes.push(m)}
    for(const n of notes)if(!n.auto&&n.t>=h.t0-1e-6&&n.t<h.t1-1e-6){h.total++;n.haz=h.id;if(h.type==='swap'){n.from=n.lane;n.lane=3-n.lane}}
  }
  notes.sort((a,b)=>a.t-b.t||a.lane-b.lane);
  const play=notes.filter(n=>!n.auto);
  return {notes,play,haz,solo:song.sections.find(s=>s[0]==='솔로'),end:song.bars[song.bars.length-1]};
}
// 어려움: 센 박에는 짝 노트를, 곡이 달리는 곳의 빈 박에는 하이햇 노트를 더한다
function more(song,notes){
  const base=notes.slice().sort((a,b)=>a.t-b.t),busy=(l,t)=>notes.some(n=>n.lane===l&&(Math.abs(n.t-t)<.2||(n.hold&&t>n.t&&t<n.t+n.hold+.12))),run=t=>song.sections.find(s=>t>=s[1]-1e-3&&t<s[2]);
  const put=(t,l,n,o)=>notes.push({...n,id:notes.length,t,lane:l,hold:0,twin:n.id,...o});
  for(const n of base){const s=run(n.t),b=barAt(song,n.t)*4,near=Math.abs(b-Math.round(b))<.04,k=((Math.round(b)%4)+4)%4;if(!s||s[0]==='쉼'||!near)continue;
    if(k===0||(k===2&&s[0]!=='가락')){const l=n.lane<2?n.lane+2:n.lane-2;if(!busy(l,n.t)){n.pair=true;put(n.t,l,n,{pair:true})}}}
  for(let i=0;i<base.length-1;i++){const n=base[i],m=base[i+1],s=run(n.t),g=m.t-n.t;if(!s||s[0]==='쉼'||n.hold||g<.32||g>.8)continue;
    const c=barAt(song,(n.t+m.t)/2)*8,j=Math.round(c);if(Math.abs(c-j)>.06)continue;const l=n.lane===m.lane?(n.lane+2)%4:[0,1,2,3].find(q=>q!==n.lane&&q!==m.lane);if(!busy(l,(n.t+m.t)/2))put((n.t+m.t)/2,l,n,{})}
}
export class Battle{
  constructor(c,level){Object.assign(this,{c,L:LEVELS[level],me:100,foe:100,combo:0,best:0,score:0,n:[0,0,0],i:0,over:null,ev:[],t:0,held:[null,null,null,null],off:[],strays:0,by:null,free:-9,last:[null,null,null,null],au:c.notes.filter(n=>n.auto),ai:0});
    this.dmg=100/(this.L.pow*c.play.length);this.floor=12}
  inSolo(t){return t>=this.c.solo[1]-.2}
  hurt(d,t){if(this.ko)return;const lim=t>=this.c.end-.2?(this.foe<=6?-9:0):this.inSolo(t)?1:this.floor+40*Math.max(0,1-(t-1)/(this.c.solo[1]-1));if(t>=this.c.end-.2&&this.foe<=6)d=99;this.foe=Math.max(Math.min(this.foe,lim),this.foe-d);
    if(this.foe<=0)this.foe=0;if(this.foe<=0&&!this.ko){this.ko=true;this.emit('ko')}}
  emit(type,o={}){this.ev.push({type,...o})}
  press(lane,t){
    if(this.over)return null;let best=null,bd=MISS;
    for(let i=this.i;i<this.c.play.length;i++){const n=this.c.play[i];if(n.t>t+MISS)break;
      if(n.done||n.lane!==lane)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n;break}}
    if(!best){this.stray(lane,t);return null}
    const g=bd<=PERFECT?2:bd<=GOOD?1:0;best.done=1;best.pt=t;this.last[lane]=best;this.off.push(t-best.t);
    this.n[g===2?0:1]++;this.combo++;this.best=Math.max(this.best,this.combo);
    const q=g===2?1:g?.7:.45;this.score+=Math.round(100*q*(1+Math.min(this.combo,100)/100));
    this.me=Math.min(100,this.me+this.L.heal*q);
    this.emit('hit',{n:best,g,dt:t-best.t});
    this.hurt(this.dmg*q*(this.inSolo(t)?2.1:1),t);
    if(best.hold)this.held[lane]=best;
    if(this.combo%25===0){this.hurt(3,t);this.score+=1000;this.emit('attack',{combo:this.combo})}
    return best;
  }
  // 노트가 판정에 없는데 누르면 체력이 준다. 제대로 치다 생기는 손실수는 봐준다
  stray(lane,t){
    const P=this.c.play,z=P[P.length-1];if(this.ko||t<this.free||t<P[0].t-MISS||t>z.t+z.hold+.3||this.held[lane])return;
    const h=this.last[lane];if(h&&!h.re&&(t-h.pt<.1||Math.abs(t-h.t)<=.09||h.hold&&t<h.t+h.hold+.15)){h.re=1;return} // 방금 친 노트에 손가락이 한 번 더 닿음
    for(let j=Math.min(this.i+3,P.length-1);j>=0&&P[j].t>t-.3;j--)if(P[j].done===2&&!P[j].ex){P[j].ex=1;return} // 늦어서 이미 '놓침'으로 깎인 노트
    while(this.ai<this.au.length&&this.au[this.ai].t<t-.1)this.ai++;
    for(let j=this.ai;j<this.au.length&&this.au[j].t<=t+.1;j++)if(!this.au[j].ex){this.au[j].ex=1;return} // 쉬움에서 저절로 울리는 음을 따라 침
    // 곧 올 노트를 잘못 친 것이면 그 노트를 놓쳐도 합쳐서 한 번 놓친 만큼만 깎는다
    let b=null,bd=.3;for(let j=Math.max(0,this.i-3);j<P.length&&P[j].t<=t+.3;j++){const n=P[j],d=Math.abs(n.t-t);if(!n.done&&!n.paid&&n.t>t-.2&&d<bd){bd=d;b=n}}if(b)b.paid=this.L.stray;
    this.strays++;this.me=Math.max(0,this.me-this.L.stray);this.emit('stray',{lane});
    if(this.me<=0){this.over='lose';this.by='stray';this.emit('fail')}}
  release(lane,t){const n=this.held[lane];if(!n)return;this.held[lane]=null;const ok=t>=n.t+n.hold-.16;
    if(ok){this.score+=200;this.hurt(this.dmg*.6,t)}this.emit('holdEnd',{n,ok})}
  miss(n,t){n.done=2;this.n[2]++;const had=this.combo;this.combo=0;this.me=Math.max(0,this.me-this.L.miss+(n.paid||0));if(!this.ko)this.foe=Math.min(100,this.foe+.25);
    if(n.haz!=null)this.c.haz[n.haz].missed++;this.emit('miss',{n,had});
    if(this.me<=0&&!this.over){this.over='lose';this.emit('fail')}}
  update(t){
    this.t=t;if(this.over)return;
    for(let i=this.i;i<this.c.play.length;i++){const n=this.c.play[i];if(n.t>t-MISS)break;if(!n.done){this.miss(n,t);if(this.over)return}}
    while(this.i<this.c.play.length&&this.c.play[this.i].t<t-MISS)this.i++;
    for(let l=0;l<4;l++){const n=this.held[l];if(n&&t>=n.t+n.hold)this.release(l,t)}
    for(const h of this.c.haz){
      if(!h.state&&t>=h.t0-1.5){h.state=1;this.emit('warn',{h})}
      if(h.state===1&&t>=h.t0-.35){h.state=2;this.emit('hazard',{h})}
      if(h.state===2&&t>=h.t1+MISS){h.state=3;const ok=!h.missed;if(ok){if(!this.ko)this.hurt(8,t);this.score+=3000}this.emit('hazardEnd',{h,ok})}
    }
    if(t>=this.c.end+.25){if(!this.ko&&this.foe<=6){this.foe=0;this.ko=true;this.emit('ko')}this.over=this.ko?'win':'lose';this.emit('finish',{win:this.over==='win'})}
  }
  drain(){const e=this.ev;this.ev=[];return e}
  acc(){const [p,g,m]=this.n,s=p+g+m;return s?(p+g*.6)/s:0}
}
