export type HeroId = 'rin' | 'golem' | 'ryu' | 'hanui' | 'arang';
export type Phase = 'menu' | 'playing' | 'paused' | 'gameover' | 'victory';
export type Difficulty = 'normal' | 'story';
export type EnemyKind = 'drone' | 'wing' | 'turret' | 'brute' | 'kite' | 'ember' | 'frost' | 'storm'
  | 'boss1' | 'boss2' | 'boss3' | 'boss4' | 'boss5' | 'boss6' | 'boss7' | 'boss8';
export type BulletStyle = 'orb' | 'rice' | 'big' | 'needle';
export type ShotKind = 'shot' | 'charge' | 'homing' | 'wave';

export interface InputIntent { x:number; y:number; focus:boolean; charge:boolean; ultimate:boolean; dash:boolean; drag?:{dx:number;dy:number}; }

export interface Player {
  /** Run-long growth, preserved on damage; temporary weapon power remains separate. */
  awakening:number; supportTimer:number; signatureTimer:number;
  x:number; y:number; bank:number; hp:number; maxHp:number; invulnerable:number; charge:number; power:number; shotTimer:number;
  gauge:number; ultimateTimer:number; nearTimer:number;
  dashCharges:number; dashRecharge:number; dashTime:number; dashVX:number; dashVY:number; dashIframes:number; perfectThisDash:boolean;
  faceX:number; faceY:number; moving:number; missileTimer:number;
}

export interface EnemyPath {
  type:'line'|'dive'|'arc'|'chase'|'ground'|'boss';
  speed:number; sineAmp?:number; sineFreq?:number; stopX?:number; stopY?:number; hold?:number; exit?:'up'|'down'|'left'|'back';
  sx?:number; sy?:number; cx?:number; cy?:number; ex?:number; ey?:number; duration?:number;
}
export interface FirePattern {
  type:'aim'|'fan'|'ring'|'spiral'|'stream'|'none';
  n?:number; spread?:number; speed?:number; style?:BulletStyle; color?:string; every?:number; delay?:number; count?:number; gap?:number;
}
export interface Enemy {
  id:number; kind:EnemyKind; x:number; y:number; vx:number; vy:number; hp:number; maxHp:number; age:number;
  shotTimer:number; flash:number; seed:number; tint:string; boss:boolean; mid:boolean; scale:number;
  path:EnemyPath; fire?:FirePattern; fireCount:number; drop?:'power'|'life'|'gauge';
  nextSalvoAt?:number;
  // Boss bookkeeping (unused on small enemies).
  phase:number; attack:number; attackTime:number; tx:number; ty:number; shield:number; spin:number;
}

/** Enemy bullet in polar motion (angle a, speed v) plus an optional falling component gy. */
export interface Bullet {
  /** Optional destructible source: its bullets clear when it is defeated. */
  owner?:number;
  id:number; x:number; y:number; a:number; v:number; gy:number; r:number; style:BulletStyle; color:string; age:number; grazed:boolean;
  accel:number; turn:number; maxSpeed:number; gravity:number; wait:number; reaim:number; reaimSpeed:number; split:number; splitSpeed:number;
}
export interface Shot {chargedSeeker?:boolean; targetId?:number; id:number; kind:ShotKind; x:number; y:number; vx:number; vy:number; r:number; damage:number; age:number; life:number; pierce:boolean;}
export interface LaserGuide {side:'up'|'down'; minY:number; maxY:number;}
export interface Laser {id:number; x:number; y:number; angle:number; length:number; width:number; warn:number; life:number; age:number; color:string; spin:number; owner?:number; ox:number; oy:number; grazeTick:number; guide?:LaserGuide;
  /** 돌진이 지나갈 띠의 위아래 끝(화면에 붉게 칠한다). 닿아도 아프지 않은 예고다. */
  band?:[number,number];}
export interface Pickup {id:number; kind:'power'|'gold'|'life'|'gauge'; x:number; y:number; vx:number; vy:number; age:number; magnet:boolean;}

export type EventKind = 'shot'|'hit'|'kill'|'hurt'|'graze'|'pickup'|'charge'|'ultimate'|'boss'|'victory'|'gameover'|'near'
  |'dash'|'perfect'|'phase'|'attack'|'stage'|'stageclear'|'cancel'|'strike'|'extend'|'explode'|'warning'|'bloom'|'awaken'|'encounter'|'rage';
export interface GameEvent {kind:EventKind; x:number; y:number; value?:number; text?:string; sub?:string; enemy?:EnemyKind; big?:boolean;}

export interface GameState {
  practice:boolean;
  /** 기세 0~1. 격파와 스침으로 차고, 맞으면 꺼진다. */
  rush:number;
  /** 보스가 폭주했는지. 폭주하면 더 빨리 쏘고 더 크게 다친다. */
  bossRage:boolean;
  phase:Phase; hero:HeroId; difficulty:Difficulty; time:number; score:number; combo:number; comboTimer:number; graze:number;
  stage:number; stageTime:number; startStage:number; bossActive:boolean; bossDefeated:boolean; clearTimer:number; transition:number;
  attackName:string; attackTime:number; bossName:string; bossTitle:string; bossPhases:number;
  player:Player; enemies:Enemy[]; shots:Shot[]; bullets:Bullet[]; lasers:Laser[]; pickups:Pickup[]; events:GameEvent[];
  slow:number; hitstop:number; worldW:number; nextExtend:number;
  stats:{kills:number;shots:number;damageTaken:number;ultimates:number;chargeShots:number;nearKills:number;perfects:number;dashes:number;cancels:number;stagesCleared:number};
}

/** World height. The camera always shows exactly this height, so a smaller world is a closer view. */
export const HEIGHT=720;
/** World clock relative to real time: bullets, enemies, stage timeline and boss attacks. The player keeps real time. */
export const TEMPO=1.06;
/** 수련은 세상이 느리게 돈다. 기세가 차면 세상이 조금 더 빨라진다. */
export const STORY_TEMPO=.76, RUSH_TEMPO=.14;
/** 기세 단계의 경계. 화면과 소리가 같은 값을 쓴다. */
export const RUSH_STEPS=[.3,.6,.9] as const;
export const rushLevel=(rush:number)=>RUSH_STEPS.filter(x=>rush>=x).length;
export const GAUGE_PER_STOCK=100, GAUGE_MAX=300;
/** Real hit radius of the player core. The drawn white core is exactly this size. */
export const PLAYER_R=4, GRAZE_R=30;
export const SCORE_CAP=9999999;

export interface HeroDefinition {
  id:HeroId; name:string; epithet:string; english:string; role:string; weapon:string; ultimate:string; ultimateEn:string;
  description:string; ability:string; color:string; glow:string; asset:string; speed:number;
  /** Sprite height in world pixels and the normalized image point that is the real hit core. */
  spriteH:number; core:[number,number]; muzzle:[number,number];
  /** Sprite width / height of the art, so the muzzle lands on the drawn weapon. */
  aspect?:number;
}
export const HEROES:HeroDefinition[]=[
 {id:'rin',name:'린',epithet:'홍련의 무녀',english:'홍련 무녀',role:'광역 · 기동형',weapon:'홍련 부채',ultimate:'홍련만개',ultimateEn:'붉은 연꽃이 하늘을 덮는다',
  description:'흩날리는 꽃잎처럼, 피할 틈 없이.',ability:'넓게 퍼지는 부채탄 · 따라가는 꽃잎 · 전장을 뒤덮는 꽃잎 폭풍',color:'#ff7d72',glow:'#ffb3a6',asset:'rin.webp',speed:430,
  spriteH:132,core:[.47,.27],muzzle:[.86,.13],aspect:1},
 {id:'golem',name:'철귀',epithet:'깨어난 전쟁 병기',english:'철갑 장수',role:'관통 · 중장갑형',weapon:'천공 광선포',ultimate:'천공멸살포',ultimateEn:'하늘을 가르는 한 줄기 빛',
  description:'천 년의 침묵을 깨는 한 발.',ability:'적을 꿰뚫는 직선탄 · 유도 미사일 · 화면을 가르는 거대 광선',color:'#6fe3ee',glow:'#c4fbff',asset:'golem.webp',speed:370,
  spriteH:138,core:[.45,.28],muzzle:[.94,.22],aspect:1},
 {id:'ryu',name:'무진',epithet:'폭뢰의 권왕',english:'벼락 권사',role:'근접 · 폭발형',weapon:'폭뢰 권갑',ultimate:'패왕뇌격',ultimateEn:'적마다 벼락이 내리꽂힌다',
  description:'길이 없다면, 주먹으로 연다.',ability:'묵직한 파동탄 · 강력한 근접 연타 · 적마다 내리꽂는 낙뢰',color:'#f5bd62',glow:'#fff0b8',asset:'ryu.webp',speed:400,
  spriteH:134,core:[.43,.27],muzzle:[.9,.2],aspect:1},
 {id:'hanui',name:'하늬',epithet:'바람의 신궁',english:'바람 궁수',role:'관통 · 저격형',weapon:'각궁',ultimate:'천궁 화살비',ultimateEn:'하늘이 화살로 덮인다',
  description:'바람을 읽고, 한 발로 꿰뚫는다.',ability:'적을 꿰뚫는 화살 · 집중하면 한 줄로 모이는 화살 · 조준선의 한 적에 집중하는 차지',color:'#9ad86a',glow:'#e4ffc8',asset:'hanui.webp',speed:450,
  spriteH:134,core:[.52,.34],muzzle:[.94,.29],aspect:.99},
 {id:'arang',name:'아랑',epithet:'원혼의 처녀',english:'처녀귀신',role:'유도 · 원혼형',weapon:'도깨비불',ultimate:'한의 곡성',ultimateEn:'원한의 울음이 탄막을 삼킨다',
  description:'억울함이 불꽃이 되어, 끝까지 쫓아간다.',ability:'적을 쫓아가는 도깨비불 · 머리카락 채찍 근접 · 흩어진 적을 나눠 쫓는 혼불 차지',color:'#9db4ff',glow:'#e8eeff',asset:'arang.webp',speed:420,
  spriteH:144,core:[.56,.33],muzzle:[.9,.2],aspect:1.04}
];
export const heroDef=(id:HeroId)=>HEROES.find(h=>h.id===id)!;

export interface EnemyDefinition {
  hp:number; score:number; w:number; asset:string; aspect:number;
  /** Hit circles: normalized centre inside the drawn sprite and radius as a fraction of the drawn width. */
  hit:[number,number,number][];
}
export const ENEMIES:Record<EnemyKind,EnemyDefinition>={
  drone:{hp:48,score:200,w:118,asset:'drone.webp',aspect:.75,hit:[[.3,.52,.1],[.5,.52,.13],[.69,.48,.1]]},
  wing:{hp:75,score:300,w:142,asset:'wing.webp',aspect:.667,hit:[[.42,.5,.11],[.58,.52,.09],[.24,.34,.08],[.74,.32,.08]]},
  turret:{hp:260,score:900,w:196,asset:'turret.webp',aspect:.75,hit:[[.6,.6,.21],[.36,.58,.12],[.2,.26,.07]]},
  brute:{hp:600,score:1800,w:214,asset:'brute.webp',aspect:.75,hit:[[.5,.56,.27],[.24,.62,.1],[.76,.62,.1]]},
  kite:{hp:44,score:220,w:120,asset:'kite.webp',aspect:.75,hit:[[.22,.58,.08],[.42,.5,.13],[.6,.3,.09]]},
  ember:{hp:88,score:350,w:116,asset:'ember.webp',aspect:1,hit:[[.44,.52,.21]]},
  frost:{hp:100,score:380,w:116,asset:'frost.webp',aspect:1,hit:[[.46,.5,.2],[.25,.5,.09]]},
  storm:{hp:120,score:420,w:124,asset:'storm.webp',aspect:1,hit:[[.49,.51,.24]]},
  boss1:{hp:3800,score:30000,w:560,asset:'boss.webp',aspect:.667,hit:[[0.5,0.083,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.833,0.25,0.083],[0.056,0.417,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083]]},
  boss2:{hp:4600,score:40000,w:560,asset:'boss2.webp',aspect:.667,hit:[[0.389,0.25,0.083],[0.5,0.25,0.083],[0.722,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.833,0.417,0.083],[0.167,0.583,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.833,0.75,0.083]]},
  boss3:{hp:5200,score:50000,w:560,asset:'boss3.webp',aspect:.667,hit:[[0.278,0.25,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.167,0.583,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.167,0.75,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.833,0.75,0.083],[0.389,0.917,0.083]]},
  boss4:{hp:5800,score:60000,w:560,asset:'boss4.webp',aspect:.667,hit:[[0.167,0.25,0.083],[0.278,0.25,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.833,0.417,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.611,0.583,0.083],[0.833,0.583,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.833,0.75,0.083]]},
  boss5:{hp:7000,score:90000,w:560,asset:'boss5.webp',aspect:.667,hit:[[0.167,0.25,0.083],[0.278,0.25,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.833,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.833,0.417,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.167,0.75,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.5,0.917,0.083],[0.611,0.917,0.083]]},
  boss6:{hp:6000,score:70000,w:560,asset:'boss6.webp',aspect:.667,hit:[[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.833,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.833,0.417,0.083],[0.167,0.583,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.833,0.75,0.083]]},
  boss7:{hp:6000,score:75000,w:560,asset:'boss7.webp',aspect:.667,hit:[[0.722,0.083,0.083],[0.833,0.083,0.083],[0.167,0.25,0.083],[0.278,0.25,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.833,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.833,0.417,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.833,0.75,0.083]]},
  boss8:{hp:6000,score:80000,w:560,asset:'boss8.webp',aspect:.667,hit:[[0.389,0.083,0.083],[0.389,0.25,0.083],[0.5,0.25,0.083],[0.611,0.25,0.083],[0.722,0.25,0.083],[0.167,0.417,0.083],[0.278,0.417,0.083],[0.389,0.417,0.083],[0.5,0.417,0.083],[0.611,0.417,0.083],[0.722,0.417,0.083],[0.167,0.583,0.083],[0.278,0.583,0.083],[0.389,0.583,0.083],[0.5,0.583,0.083],[0.611,0.583,0.083],[0.722,0.583,0.083],[0.833,0.583,0.083],[0.278,0.75,0.083],[0.389,0.75,0.083],[0.5,0.75,0.083],[0.611,0.75,0.083],[0.722,0.75,0.083],[0.833,0.75,0.083],[0.389,0.917,0.083],[0.5,0.917,0.083]]}
};
export const enemyHeight=(kind:EnemyKind)=>ENEMIES[kind].w*ENEMIES[kind].aspect;
