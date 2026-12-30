import { ENEMIES, type Enemy, type EnemyKind, type FirePattern } from './types';
import type { BulletOpts, Ctx, Wave } from './stages';

/** 마당마다 할 일이 하나씩 다르다. 글은 날면서 한눈에 읽을 만큼만 쓴다. */
export const STAGE_TACTICS = [
  { title:'멈추지 말고 뚫어라', hint:'붉은 예고선이 뜨면 옆으로 비켜요.', objective:'예고선 비키기 · 표식 적 격파' },
  { title:'포격 사이로 파고들어라', hint:'푸른 선이 꺼지는 순간 앞으로!', objective:'함포 예고선 사이 돌파' },
  { title:'가운데 길을 지켜라', hint:'광선은 바깥, 돌격대는 가운데예요.', objective:'광선 부적 격파 · 가운데 사수' },
  { title:'화로탑부터 꺼라', hint:'탑을 부수면 도는 광선이 사라져요.', objective:'화로탑 파괴' },
  { title:'별이 없는 길로', hint:'빈 세로 길이 계속 옆으로 움직여요.', objective:'움직이는 빈 길 따라가기' },
  { title:'눈문을 연달아 넘어라', hint:'다음 벽의 틈을 먼저 보세요.', objective:'눈벽의 틈 통과' },
  { title:'다시 노리는 탄을 떨쳐라', hint:'멈춘 탄은 다시 날아와요. 주인을 부수세요.', objective:'호위령 격파' },
  { title:'전부 한꺼번에', hint:'지금까지 넘은 길이 쉬지 않고 이어져요.', objective:'일곱 관문의 연속 돌파' },
] as const;

/** 세상 초. 화면이 비면 다음 물결로 바로 넘어가므로 잘하는 사람은 더 빨리 보스를 만난다. */
export const ENCOUNTER_BOSS_AT = [24,24.5,24.5,25,25,25.5,25.5,30] as const;
export const ENCOUNTER_LIMITS = {
  laserWarning:.95,
  minimumGap:170,
  starGap:248,
  snowGap:172,
  sourceLead:1,
  /** 돌격대: 예고선이 뜨고 이만큼 뒤에 날아든다. */
  lancerWarning:.72,
} as const;

const RED='#ff4767',ORANGE='#ff9a3c',VIOLET='#b779ff',BLUE='#58b4ff',CYAN='#3fe6d6',YELLOW='#ffd84a',PINK='#ff6fd8',WHITE='#e8f4ff';
const NONE:FirePattern={type:'none',every:10000};
type SourceFire=(e:Enemy,c:Ctx,index:number)=>void;
type SourceOptions={hp?:number;hold?:number;scale?:number;drop?:Enemy['drop'];kind?:EnemyKind};
const quick=(speed=330,color=RED,every=1.5,delay=.75):FirePattern=>({type:'aim',every,delay,speed,color,style:'rice'});

function timeline(build:(at:(time:number,run:(c:Ctx)=>void)=>void)=>void):Wave[] {
  const waves:Wave[]=[];build((t,run)=>waves.push({t,run}));return waves.sort((a,b)=>a.t-b.t);
}
function start(c:Ctx,index:number):void { const tactic=STAGE_TACTICS[index];c.announce(tactic.title,tactic.hint); }

/** 예약 사격은 쏘기 직전에 주인을 다시 확인한다. 쓰러졌거나 나간 주인은 쏘지 못한다. */
function sourceSalvos(c:Ctx,e:Enemy,count:number,period:number,fire:SourceFire,delay:number=ENCOUNTER_LIMITS.sourceLead):void {
  const first=c.time+delay;e.nextSalvoAt=first;
  for(let i=0;i<count;i++)c.later(delay+i*period,()=>{
    e.nextSalvoAt=i+1<count?first+(i+1)*period:undefined;
    if(e.hp<=0||e.x<=120||e.x>=c.W-40||e.y<30||e.y>c.H-30)return;
    fire(e,c,i);
  });
}
/** 위나 아래로 휘어 드는 다섯 기 편대. */
function escortFlight(c:Ctx,kind:EnemyKind,side:number,fire:FirePattern=NONE):void {
  const lane=side<0?.25:.76;
  for(let slot=0;slot<5;slot++){
    const bend=Math.sin(slot*Math.PI/4);
    c.later(slot*.24,()=>{
      const startY=c.H*(lane+side*(.063+.06*bend));
      c.enemy(kind,c.W+65,startY,{
        type:'arc',speed:0,sx:c.W+65,sy:startY,
        cx:c.W*.54,cy:c.H*(lane-side*(.17+.07*bend)),
        ex:-110,ey:c.H*(lane+side*(.06+.06*bend)),duration:3.1,
      },{scale:slot===0?1:.88,hp:ENEMIES[kind].hp*.6,fire:slot%2?NONE:fire});
    });
  }
}
function source(c:Ctx,x:number,y:number,o:SourceOptions={}):Enemy {
  return c.enemy(o.kind??'turret',c.W+120,y,
    {type:'dive',speed:7.5,stopX:x,stopY:y,hold:o.hold??6,exit:'back'},
    {hp:o.hp??260,fire:NONE,mid:true,scale:o.scale??1,drop:o.drop??'gauge'});
}
function aimed(c:Ctx,e:Enemy,n=3,speed=340,color=RED,spread=.2,o:BulletOpts={}):void {
  const x=e.x-60,y=e.y;
  // 바짝 붙은 사람에게는 쏘지 않는다. 붙는 것은 보상이지 함정이 아니다.
  if(x-c.player.x<180||Math.hypot(x-c.player.x,y-c.player.y)<240)return;
  c.fan(x,y,c.aim(x,y),n,spread,speed,{style:'rice',color,...o});
}
function train(c:Ctx,kind:EnemyKind,count:number,y:number,o:{speed?:number;sine?:number;gap?:number;fire?:FirePattern}={}):void {
  for(let i=0;i<count;i++)c.later(i*(o.gap??.2),()=>c.enemy(kind,c.W+80,y,
    {type:'line',speed:o.speed??470,sineAmp:o.sine??0,sineFreq:3},
    {hp:ENEMIES[kind].hp*.6,fire:o.fire??NONE}));
}
function arc(c:Ctx,kind:EnemyKind,count:number,top:boolean,depth=.58,fire:FirePattern=NONE):void {
  const sy=top?-65:c.H+65,cy=top?c.H*depth:c.H*(1-depth),ey=top?c.H*.2:c.H*.8;
  for(let i=0;i<count;i++)c.later(i*.2,()=>c.enemy(kind,c.W+60,sy,
    {type:'arc',speed:0,sx:c.W+60,sy,cx:c.W*.54,cy,ex:-140,ey,duration:2.7},
    {fire,hp:ENEMIES[kind].hp*.6}));
}
/** 돌격대: 노린 높이에 예고선이 먼저 뜨고, 그 선 위로만 곧게 날아든다. 선은 닿아도 아프지 않다. */
export function lancers(c:Ctx,kind:EnemyKind,count:number,o:{gap?:number;speed?:number;lanes?:number[]}={}):void {
  for(let i=0;i<count;i++)c.later(i*(o.gap??.42),()=>{
    const lane=o.lanes?.[i],y=lane===undefined?Math.max(70,Math.min(c.H-70,c.player.y)):c.H*lane;
    c.laser(c.W+40,y,Math.PI,{width:34,warn:ENCOUNTER_LIMITS.lancerWarning,life:0,color:RED,length:c.W+120});
    c.later(ENCOUNTER_LIMITS.lancerWarning-.16,()=>c.enemy(kind,c.W+150,y,{type:'line',speed:o.speed??1180},{hp:ENEMIES[kind].hp*.5,fire:NONE}));
  });
}

/** 부술 수 있는 포격함. 한 번 쏘면 잠깐 빈다. */
function cannonShip(c:Ctx,y:number,o:SourceOptions&{x?:number;cycles?:number;offset?:number}={}):Enemy {
  const e=source(c,o.x??c.W*.77,y,{hp:300,hold:6.5,...o});
  sourceSalvos(c,e,o.cycles??3,1.5,(ship,ctx)=>{
    ctx.laser(ship.x-65,ship.y,Math.PI,{owner:ship,width:44,warn:ENCOUNTER_LIMITS.laserWarning,life:.32,length:ctx.W+100,color:CYAN});
  },o.offset??1);
  return e;
}
function convoy(c:Ctx,offset=0):void {
  cannonShip(c,c.H*.25,{x:c.W*.8,hp:320,cycles:4});
  c.later(.5,()=>cannonShip(c,c.H*.75,{x:c.W*.7,hp:320,cycles:4,offset:1.2+offset}));
}

/** 가운데 띠는 가장 넓은 화면에서도 170 넘게 비어 있다. */
function bambooGates(c:Ctx,cycles=3,hold=7):void {
  for(const side of [-1,1]) {
    const y=c.H*(side<0?.15:.85),e=source(c,c.W*.8,y,{kind:'ember',hp:280,hold,scale:1.2});
    sourceSalvos(c,e,cycles,1.75,(gate,ctx,i)=>{
      for(const bend of [.025,.085])ctx.laser(gate.x-30,gate.y,Math.PI+side*bend,
        {owner:gate,width:30,warn:1,life:.5,length:ctx.W+120,color:i%2?PINK:CYAN});
    },1+(side>0?.25:0));
  }
}

/** 탑을 부수면 예약된 불씨와 광선이 함께 사라진다. */
function forgeTowers(c:Ctx,cycles=3,strong=false):void {
  for(const side of [-1,1]) {
    const e=source(c,c.W*.79,c.H*(side<0?.15:.85),{hp:strong?430:300,hold:8,scale:1.15,drop:side<0?'power':'gauge'});
    sourceSalvos(c,e,cycles,1.9,(tower,ctx,i)=>{
      const angle=Math.PI+side*(i%2?.11:.035);
      ctx.laser(tower.x-55,tower.y,angle,{owner:tower,width:48,warn:1.05,life:.62,spin:side*(i%2?-.09:.09),length:ctx.W+150,color:ORANGE});
      ctx.later(1.15,()=>{if(tower.hp>0)ctx.fan(tower.x-60,tower.y,Math.PI+side*.17,3,.08,290,{style:'orb',color:RED,owner:tower});});
    },1+(side>0?.5:0));
  }
}

const STAR_ROUTE=[.24,.32,.42,.52,.62,.7,.62,.52,.42,.32];
/** 위에서 쏟아지는 별비. 빈 세로 길이 옆으로 움직이며, 사람을 노리지 않는다. */
function starfall(c:Ctx,rows:number,startIndex=0,period=.72):void {
  for(let i=0;i<rows;i++)c.later(i*period,()=>{
    const centre=c.W*STAR_ROUTE[(i+startIndex)%STAR_ROUTE.length],half=ENCOUNTER_LIMITS.starGap/2;
    for(let x=30;x<c.W-15;x+=48)if(Math.abs(x-centre)>half)c.bullet(x,-18,Math.PI/2,245,
      {style:i%3===0?'rice':'orb',color:i%2?WHITE:YELLOW,r:5});
  });
}
function constellation(c:Ctx):void {
  const e=source(c,c.W*.83,c.H*.3,{kind:'storm',hp:460,hold:8,scale:1.25,drop:'gauge'});
  sourceSalvos(c,e,4,1.15,(star,ctx,i)=>{
    aimed(ctx,star,3+(i%2)*2,340,YELLOW,.17,{owner:star});
  },1);
}

/** 왼쪽으로 밀려오는 눈벽. 틈의 너비는 172로 늘 같다. */
function snowWalls(c:Ctx,rows:number,startIndex=0,period=1.12):void {
  const route=[.27,.5,.73,.5];
  for(let i=0;i<rows;i++)c.later(i*period,()=>{
    const gap=c.H*route[(i+startIndex)%route.length];
    for(let y=22;y<c.H;y+=29)if(Math.abs(y-gap)>ENCOUNTER_LIMITS.snowGap/2)c.bullet(c.W+18,y,Math.PI,350,
      {style:'needle',color:i%2?CYAN:WHITE,r:4});
  });
}
function thaw(c:Ctx,right=false):void {
  const safe=c.W*(right?.64:.3);
  c.announce(right?'오른쪽 빈 길로!':'왼쪽 빈 길로!','광선 기둥이 내려와요.');
  for(let x=c.W*.14;x<c.W*.95;x+=c.W*.18)if(Math.abs(x-safe)>125)c.laser(x,-20,Math.PI/2,
    {width:46,warn:1.3,life:.45,length:c.H+40,color:BLUE});
}

/** 호위령의 탄은 한 번 멈췄다가 다시 노린다. 주인이 쓰러지면 함께 사라진다. */
function ghostEscort(c:Ctx,y:number,o:SourceOptions&{cycles?:number;offset?:number}={}):Enemy {
  const ghost=source(c,c.W*.75,y,{kind:'ember',hp:300,hold:7,scale:1.22,...o});
  sourceSalvos(c,ghost,o.cycles??4,1.45,(e,ctx,i)=>{
    if(e.x-ctx.player.x<200)return;
    const a=ctx.aim(e.x-45,e.y);
    ctx.fan(e.x-45,e.y,a,5,.22,290,{style:'big',r:9,color:i%2?CYAN:VIOLET,accel:-420,wait:.85,reaim:1,reaimSpeed:360,owner:e});
  },o.offset??1);
  return ghost;
}
function pursuingGhosts(c:Ctx,count:number,top:boolean):void {
  for(let i=0;i<count;i++)c.later(i*.38,()=>c.enemy('ember',c.W+70,c.H*(top?.22:.78),
    {type:'chase',speed:240},{hp:36,fire:NONE}));
}
function commander(c:Ctx,y:number,color:string,hp=560,drop:Enemy['drop']='gauge'):Enemy {
  const e=source(c,c.W*.8,y,{kind:'brute',hp,hold:7,scale:1.2,drop});
  sourceSalvos(c,e,4,1.35,(unit,ctx,i)=>{
    aimed(ctx,unit,5,340,color,.17,{owner:unit});
    if(i%2)ctx.laser(unit.x-60,unit.y,Math.PI,{owner:unit,width:38,warn:.95,life:.35,color,length:ctx.W+80});
  },1);
  return e;
}

function valley():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,0));
  at(.5,c=>train(c,'drone',5,c.H*.36));
  at(1.7,c=>train(c,'drone',5,c.H*.64));
  at(3,c=>arc(c,'wing',4,true,.55));
  at(4,c=>arc(c,'wing',4,false,.55,quick(300)));
  at(5.6,c=>lancers(c,'drone',3,{gap:.75}));
  at(8.2,c=>{
    const e=source(c,c.W*.74,c.H*.5,{kind:'brute',hp:300,hold:6,drop:'power'});
    sourceSalvos(c,e,4,1.35,(unit,ctx)=>aimed(ctx,unit,3,300,RED,.2,{owner:unit}));
  });
  at(9.4,c=>{escortFlight(c,'drone',-1);escortFlight(c,'drone',1);});
  at(13,c=>lancers(c,'wing',4,{gap:.5}));
  at(15.4,c=>{
    for(const side of [-1,1]){
      const e=source(c,c.W*.76,c.H*(side<0?.25:.75),{hp:210,hold:5});
      sourceSalvos(c,e,3,1.2,(unit,ctx)=>aimed(ctx,unit,3,320,ORANGE,.2,{owner:unit}),1+(side>0?.5:0));
    }
  });
  at(18.6,c=>train(c,'drone',7,c.H*.5,{sine:120,speed:520}));
  at(20.4,c=>{arc(c,'wing',4,true,.7);arc(c,'wing',4,false,.7);});
});}

function clouds():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,1));
  at(.5,c=>cannonShip(c,c.H*.3,{cycles:3,hold:5}));
  at(1.2,c=>train(c,'kite',6,c.H*.7,{fire:quick(320,PINK,1.6,.9)}));
  at(4.6,c=>cannonShip(c,c.H*.7,{cycles:3,hold:5,x:c.W*.72}));
  at(5.2,c=>arc(c,'kite',5,true,.5,quick(320,PINK)));
  at(8.4,c=>lancers(c,'kite',4,{gap:.42}));
  at(10.6,c=>convoy(c));
  at(12.5,c=>train(c,'kite',6,c.H*.5,{sine:60,fire:quick(330,PINK,1.6,.9)}));
  at(16,c=>lancers(c,'kite',3,{gap:.4}));
  at(17.6,c=>{
    cannonShip(c,c.H*.2,{cycles:3,hold:5,x:c.W*.82});
    cannonShip(c,c.H*.8,{cycles:3,hold:5,x:c.W*.71,offset:1.7});
  });
  at(19.4,c=>{escortFlight(c,'kite',-1,quick(320,PINK));escortFlight(c,'kite',1);});
});}

function bamboo():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,2));
  at(.5,c=>bambooGates(c,3,6));
  at(2,c=>train(c,'kite',5,c.H*.5,{sine:30}));
  at(4.2,c=>lancers(c,'wing',3,{gap:.6,lanes:[.42,.58,.5]}));
  at(7,c=>{arc(c,'wing',5,true,.5,quick(330,CYAN));});
  at(8.4,c=>{arc(c,'wing',5,false,.5,quick(330,CYAN));});
  at(10.8,c=>bambooGates(c,4,8));
  at(12.4,c=>train(c,'ember',5,c.H*.5,{speed:420,sine:45,fire:quick(340,CYAN,1.6,.8)}));
  at(14.6,c=>lancers(c,'wing',4,{gap:.5,lanes:[.6,.4,.6,.4]}));
  at(18.4,c=>{escortFlight(c,'wing',-1);escortFlight(c,'wing',1,quick(330,PINK));});
  at(20,c=>commander(c,c.H*.5,CYAN,420));
});}

function forge():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,3));
  at(.5,c=>forgeTowers(c,3));
  at(2.4,c=>train(c,'ember',5,c.H*.5,{speed:420,sine:30}));
  at(5.2,c=>lancers(c,'ember',3,{gap:.45}));
  at(7.6,c=>{arc(c,'drone',6,true,.62,quick(340,ORANGE));});
  at(8.8,c=>{arc(c,'drone',6,false,.62,quick(340,ORANGE));});
  at(11,c=>forgeTowers(c,3,true));
  at(12.8,c=>lancers(c,'ember',4,{gap:.42}));
  at(16.4,c=>train(c,'ember',7,c.H*.45,{speed:480,sine:110,fire:quick(350,ORANGE,1.6,.8)}));
  at(18.6,c=>commander(c,c.H*.5,ORANGE,520,'life'));
  at(20,c=>{escortFlight(c,'ember',-1);escortFlight(c,'ember',1);});
});}

function night():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,4));
  at(.5,c=>starfall(c,7));
  at(2.4,c=>train(c,'kite',5,c.H*.68,{speed:420,sine:25}));
  at(6.6,c=>lancers(c,'storm',3,{gap:.5}));
  at(8.6,c=>constellation(c));
  at(9.6,c=>arc(c,'wing',5,true,.65));
  at(13,c=>starfall(c,5,4));
  at(17,c=>train(c,'storm',5,c.H*.6,{speed:430,sine:80}));
  at(18.4,c=>lancers(c,'kite',5,{gap:.34}));
  at(20.2,c=>{escortFlight(c,'kite',-1,quick(340,YELLOW));escortFlight(c,'kite',1,quick(340,YELLOW));});
  at(21.4,c=>starfall(c,3,1));
});}

function snow():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,5));
  at(.5,c=>snowWalls(c,4));
  at(2,c=>train(c,'frost',4,c.H*.5,{speed:420,fire:quick(330,CYAN,1.8,1)}));
  at(5.6,c=>thaw(c,false));
  at(7.4,c=>{arc(c,'frost',5,true,.58,quick(340,CYAN));});
  at(9,c=>lancers(c,'frost',4,{gap:.42}));
  at(11.4,c=>snowWalls(c,5,2));
  at(13,c=>commander(c,c.H*.5,CYAN,480,'power'));
  at(18,c=>thaw(c,true));
  at(19.6,c=>{escortFlight(c,'frost',-1);escortFlight(c,'frost',1,quick(340,WHITE));});
  at(21,c=>lancers(c,'frost',4,{gap:.38}));
});}

function underworld():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,6));
  at(.5,c=>ghostEscort(c,c.H*.33,{cycles:3,hold:5}));
  at(2,c=>pursuingGhosts(c,4,false));
  at(5,c=>lancers(c,'ember',3,{gap:.4}));
  at(6.8,c=>ghostEscort(c,c.H*.7,{cycles:4,hold:6}));
  at(8.4,c=>pursuingGhosts(c,4,true));
  at(10.8,c=>train(c,'storm',5,c.H*.4,{speed:420,sine:90,fire:quick(350,VIOLET,1.6)}));
  at(13.2,c=>{
    ghostEscort(c,c.H*.24,{cycles:4,hold:7,hp:340});
    c.later(.7,()=>ghostEscort(c,c.H*.76,{cycles:4,hold:7,hp:340}));
  });
  at(17,c=>lancers(c,'ember',5,{gap:.36}));
  at(19,c=>pursuingGhosts(c,6,true));
  at(20.6,c=>commander(c,c.H*.5,VIOLET,520));
});}

function palace():Wave[] {return timeline(at=>{
  at(.3,c=>start(c,7));
  at(.5,c=>{cannonShip(c,c.H*.28,{cycles:3,hold:5});cannonShip(c,c.H*.72,{cycles:3,hold:5,x:c.W*.7,offset:1.7});});
  at(2.6,c=>train(c,'storm',5,c.H*.5,{speed:430,fire:quick(360,YELLOW,1.5,.8)}));
  at(5.4,c=>starfall(c,6,1));
  at(7,c=>lancers(c,'wing',4,{gap:.4}));
  at(10,c=>bambooGates(c,3,6));
  at(11.6,c=>lancers(c,'wing',4,{gap:.45,lanes:[.42,.58,.42,.58]}));
  at(15.4,c=>snowWalls(c,4,1));
  at(20.6,c=>{commander(c,c.H*.5,YELLOW,620,'power');});
  at(22,c=>pursuingGhosts(c,5,false));
  at(24.4,c=>lancers(c,'storm',6,{gap:.3}));
  at(26.4,c=>{escortFlight(c,'wing',-1,quick(350,VIOLET));escortFlight(c,'wing',1,quick(350,VIOLET));});
});}

/** 쉬지 않고 밀려드는 잔챙이. 쏘지 않고 한두 발이면 터져서, 끊임없이 부수며 나아가는 맛을 낸다. */
const SWARM:EnemyKind[][]=[['drone','wing'],['kite','drone'],['kite','wing'],['drone','ember'],['kite','storm'],['frost','drone'],['ember','storm'],['storm','wing']];
const NARROW:[number,number][][]=[[[4.5,8.4]],[],[],[],[[0,5.4],[13,17]],[[0,6],[11,17.6]],[],[[5,9.6],[15,20.2]]];
function swarm(c:Ctx,index:number,k:number):void {
  const kind=SWARM[index][k%2],lane=[.3,.72,.5,.2,.82,.4,.62][(k*3+index)%7],n=5+(index>3?1:0);
  if(k%3===2){for(let i=0;i<n;i++)c.later(i*.13,()=>c.enemy(kind,c.W+80,c.H*lane,{type:'line',speed:560,sineAmp:95,sineFreq:3.4},{hp:ENEMIES[kind].hp*.34,fire:NONE,scale:.86}));}
  else{ // 쐐기꼴 편대
    for(let i=0;i<n;i++){const row=Math.ceil(i/2)*(i%2?-1:1);c.later(Math.abs(row)*.1,()=>c.enemy(kind,c.W+80,Math.max(60,Math.min(c.H-60,c.H*lane+row*62)),{type:'line',speed:590},{hp:ENEMIES[kind].hp*.34,fire:NONE,scale:.86}));}
  }
}
export function authoredChapter(index:number):Wave[] {
  const builders=[valley,clouds,bamboo,forge,night,snow,underworld,palace];
  if(!Number.isInteger(index)||index<0||index>=builders.length)throw new RangeError('Unknown authored chapter.');
  const waves=builders[index](),end=ENCOUNTER_BOSS_AT[index]-2.4;
  // 좁은 틈을 지나는 동안에는 잔챙이를 부르지 않는다. 틈 안에서 몸으로 막히면 피할 길이 없다.
  for(let k=0,t=2.6+index*.1;t<end;k++,t+=index===0?2.5:2.05)if(!NARROW[index].some(([a,b])=>t>a&&t<b))waves.push({t,run:c=>swarm(c,index,k)});
  return waves.sort((a,b)=>a.t-b.t);
}
