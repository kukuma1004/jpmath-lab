import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'.dream-loop/cheonroe-v6/tests');await mkdir(out,{recursive:true});
const {build}=createRequire(path.join(root,'games/cheonroe/source/package.json'))('esbuild');
for(const name of ['engine','ranking-model','stages'])await build({entryPoints:[path.join(root,`games/cheonroe/source/src/${name}.ts`)],bundle:true,format:'esm',platform:'node',outfile:path.join(out,`${name}.mjs`),logLevel:'error'});
const {Engine,TEMPO}=await import(pathToFileURL(path.join(out,'engine.mjs'))),{fromState}=await import(pathToFileURL(path.join(out,'ranking-model.mjs'))),{STAGES,bossTempo}=await import(pathToFileURL(path.join(out,'stages.mjs')));
const idle={x:0,y:0,focus:false,charge:true,ultimate:false,dash:false};
const selection=(stage,phase=0,attack=0)=>({stage,phase,attack,awakening:6,power:3});
function advance(e,seconds){for(let t=0;t<seconds;t+=1/120){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.state.player.missileTimer=999;e.state.player.supportTimer=999;e.state.player.signatureTimer=999;e.step(1/120,idle);e.state.events=[];}}

test('every selectable boss attack starts directly in the chosen production checkpoint',()=>{
 let count=0;
 for(let stage=0;stage<8;stage++){
  const e=new Engine(42);e.start('rin','story',stage);
  const phases=e.stageDef.boss.phases;
  for(let phase=0;phase<phases.length;phase++)for(let attack=0;attack<phases[phase].attacks.length;attack++)for(const speed of ['normal','story']){
   e.start('golem',speed,stage,selection(stage,phase,attack));const s=e.state,b=s.enemies.find(v=>v.boss);
   assert.equal(s.stage,stage);assert.equal(s.hero,'golem');assert.equal(s.difficulty,speed);assert.equal(b.phase,phase);assert.equal(b.attack,attack);assert.equal(s.attackName,phases[phase].attacks[attack].name);assert.equal(s.player.awakening,6);assert.equal(s.player.power,3);assert.equal(s.enemies.length,1);assert.equal(s.bullets.length,0);count++;
  }
 }
 assert(count>120);
});

test('same seed retry restores the selected attack and deterministic moving hazards',()=>{
 for(const stage of [0,2,5,7]){
  const e=new Engine(20261206),opts=selection(stage,2,0);
  const run=()=>{e.start('golem','normal',stage,opts);advance(e,5);return structuredClone(e.state);};
  const first=run();assert(first.bullets.length+first.lasers.length>0);assert.deepEqual(run(),first);
 }
});

test('practice keeps its selected phase under damage and retry returns to clean full resources',()=>{
 const e=new Engine(11),opts=selection(5,1,1);e.start('ryu','normal',5,opts);const b=e.state.enemies.find(v=>v.boss);b.shield=0;
 e.damageEnemy(b,b.maxHp*.8,false,b.x,b.y);assert.equal(b.phase,1);
 e.state.player.hp=1;e.state.player.gauge=0;e.state.player.dashCharges=0;advance(e,2);e.start('ryu','normal',5,opts);
 assert.equal(e.state.time,0);assert.equal(e.state.player.hp,e.state.player.maxHp);assert(e.state.player.gauge>=100);assert.equal(e.state.player.dashCharges,2);assert.equal(e.state.shots.length,0);assert.equal(e.state.bullets.length,0);
 e.start('ryu','normal',7);assert.equal(e.state.stage,0);assert.equal(e.practice,null);
});

test('practice state cannot become a ranked run even after long high scoring success or failure',()=>{
 const e=new Engine();e.start('rin','normal',5,selection(5));
 for(const phase of ['victory','gameover']){Object.assign(e.state,{phase,time:70,score:900000,graze:50});e.state.stats.kills=30;assert.equal(fromState(e.state),null);}
 e.start('rin','normal');Object.assign(e.state,{phase:'gameover',time:70,score:900000});e.state.stats.kills=30;assert(fromState(e.state));
});

const metrics=[];
function fire(hero,positions,rank=6){
 const e=new Engine(42);e.start(hero,'normal');Object.assign(e.state.player,{x:180,y:360,power:3,awakening:rank,charge:1.2});
 const targets=positions.map(([x,y])=>e.ctx.enemy('drone',x,y,{type:'line',speed:0},{hp:1e6,fire:{type:'none'}}));
 e.chargeShot();for(let t=0;t<4.2;t+=1/120){e.updateShots(1/120);e.flushClears();}
 const damage=targets.map(t=>Math.round(t.maxHp-t.hp));return damage;
}
test('five equal-growth charges reward different enemy formations',async()=>{
 const spread=[[660,150],[660,255],[660,360],[660,465],[660,570]],line=[[420,350],[650,350],[890,350]],near=[[360,285],[360,350],[360,415]],far=[[1030,350]],offAxis=[[700,160],[860,570]];
 const rin=fire('rin',spread),golem=fire('golem',line),ryuNear=fire('ryu',near),ryuFar=fire('ryu',far),hanuiSpread=fire('hanui',spread),hanuiLine=fire('hanui',line),hanuiFar=fire('hanui',far),arang=fire('arang',offAxis);
 assert(rin.filter(v=>v>0).length>=4,'Rin reaches a broad formation');assert(golem.every(v=>v>0),'Golem reaches every aligned target');assert(ryuNear.every(v=>v>0));assert.equal(ryuFar[0],0,'Mujin must approach for charge damage');assert.equal(hanuiSpread.filter(v=>v>0).length,1);assert.equal(hanuiLine.filter(v=>v>0).length,1);assert(hanuiFar[0]>0);assert(arang.every(v=>v>0),'Arang divides homing fire across separated targets');assert(ryuNear[1]>hanuiFar[0],'risky close impact rewards commitment');
 metrics.push({rin,golem,ryuNear,ryuFar,hanuiSpread,hanuiLine,hanuiFar,arang});await writeFile(path.join(out,'charge-roles.json'),JSON.stringify(metrics,null,2));
});

test('close impact never buys passive invulnerability or deletes hostile cores',()=>{
 const e=new Engine();e.start('ryu','normal');Object.assign(e.state.player,{invulnerable:0,charge:1.2});e.ctx.enemy('brute',420,360,{type:'line',speed:0},{hp:1e6});e.ctx.bullet(300,360,Math.PI,80);const n=e.state.bullets.length;e.chargeShot();e.flushClears();assert.equal(e.state.bullets.length,n);assert.equal(e.state.player.invulnerable,0);
});

test('authored attack anticipation stays harmless and recovery leaves the boss vulnerable',()=>{
 const families=new Set();let count=0;
 for(let stage=0;stage<8;stage++)for(let phase=0;phase<STAGES[stage].boss.phases.length;phase++)for(let attack=0;attack<STAGES[stage].boss.phases[phase].attacks.length;attack++){
  const e=new Engine(42);e.start('rin','normal',stage,selection(stage,phase,attack));const b=e.state.enemies.find(v=>v.boss),def=e.stageDef.boss.phases[phase].attacks[attack],tempo=bossTempo[def.tempo];families.add(def.tempo);b.shield=0;
  const warning=tempo.warning+(stage===0?.22:0),recovery=tempo.recovery+(stage===0?.22:0);assert(recovery>0&&def.dur-warning-recovery>3);
  if(warning>0){for(let t=0;t<warning*.8;t+=1/120)e.updateBoss(b,1/120);assert.equal(e.state.bullets.length+e.state.lasers.length,0,`${stage}/${phase}/${attack} fires inside anticipation`);}
  b.attackTime=def.dur-recovery+.02;const before=b.hp;e.updateBoss(b,.01);assert.equal(b.shield,0);e.damageEnemy(b,100,false,b.x,b.y);assert(b.hp<before,`${stage}/${phase}/${attack} recovery must accept damage`);count++;
 }
 assert(families.size>=6);assert(count>60);
});
