import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {build}=createRequire(path.join(root,'games/cheonroe/source/package.json'))('esbuild');
const dir=path.join(root,'.dream-loop/cheonroe-v5/collision-tests');await mkdir(dir,{recursive:true});
await build({entryPoints:['games/cheonroe/source/src/engine.ts'],bundle:true,format:'esm',platform:'node',outfile:path.join(dir,'engine.mjs'),logLevel:'error'});
await build({entryPoints:['games/cheonroe/source/src/types.ts'],bundle:true,format:'esm',platform:'node',outfile:path.join(dir,'types.mjs'),logLevel:'error'});
const {Engine,hitCircles,TEMPO,enemyBank,muzzleOffset}=await import(pathToFileURL(path.join(dir,'engine.mjs'))),{PLAYER_R,ENEMIES}=await import(pathToFileURL(path.join(dir,'types.mjs')));
function fixture(){const e=new Engine(42);e.start('rin','normal');e.state.player.invulnerable=0;e.state.events=[];return e;}
test('all hostile bullet styles collide at the solid core, not the outer rim',()=>{
 for(const style of ['orb','rice','big','needle'])for(const inside of [false,true]){
  const e=fixture(),p=e.state.player,r=6;e.ctx.bullet(p.x+r+PLAYER_R+(inside?-.25:.25),p.y,0,0,{style,r});e.updateBullets(1/120);
  assert.equal(e.state.stats.damageTaken,inside?1:0,`${style} ${inside?'core':'rim'}`);
 }
});
test('fast hostile shots cannot tunnel through the player between fixed ticks',()=>{
 const e=fixture(),p=e.state.player;e.ctx.bullet(p.x+30,p.y,Math.PI,7200,{r:4});e.updateBullets(1/120);assert.equal(e.state.stats.damageTaken,1);
});
test('a fast near miss remains safe and grazes only once',()=>{
 const e=fixture(),p=e.state.player;e.ctx.bullet(p.x+30,p.y+15,Math.PI,7200,{r:4});e.updateBullets(1/120);assert.equal(e.state.stats.damageTaken,0);assert.equal(e.state.graze,1);e.updateBullets(1/120);assert.equal(e.state.graze,1);
});
test('laser warning stays harmless and its bright core becomes dangerous',()=>{
 const e=fixture(),p=e.state.player;e.ctx.laser(0,p.y,0,{warn:1.25,life:2,width:40});e.updateLasers(1);assert.equal(e.state.stats.damageTaken,0);e.updateLasers(.4);assert.equal(e.state.stats.damageTaken,1);
});
test('fast friendly shots hit the first intersected enemy, independent of spawn order',()=>{
 const e=fixture(),far=e.ctx.enemy('drone',650,360,{type:'line',speed:0},{hp:1000}),near=e.ctx.enemy('drone',420,360,{type:'line',speed:0},{hp:1000});
 const y=hitCircles(near)[0][1];e.state.shots.push({id:900000,kind:'shot',x:260,y,vx:12000,vy:0,r:4,damage:20,age:0,life:1,pierce:false});e.updateShots(.05);
 assert(near.hp<near.maxHp);assert.equal(far.hp,far.maxHp);assert.equal(e.state.shots.length,0);
});
test('empty space around an enemy sprite never becomes a rectangular hitbox',()=>{
 for(const kind of ['drone','wing','brute','boss1','boss8']){
  const e=fixture(),target=e.ctx.enemy(kind,700,360,{type:'line',speed:0},{hp:1000});
  const circles=hitCircles(target),r=2,w=ENEMIES[kind].w*target.scale;
  const x=target.x-w*.49,y=target.y-w*ENEMIES[kind].aspect*.49;
  assert(circles.every(([cx,cy,cr])=>Math.hypot(cx-x,cy-y)>cr+r),'test point must actually be empty');
  e.state.shots.push({id:900000,kind:'shot',x,y,vx:0,vy:0,r,damage:20,age:0,life:1,pierce:false});e.updateShots(1/120);assert.equal(target.hp,target.maxHp,kind);
 }
});
test('one piercing shot damages an enemy once even if several body circles overlap',()=>{
 const e=fixture(),target=e.ctx.enemy('brute',650,360,{type:'line',speed:0},{hp:1000});e.state.shots.push({id:900000,kind:'charge',x:target.x,y:target.y,vx:0,vy:0,r:80,damage:20,age:0,life:1,pierce:true});
 e.updateShots(1/120);const hp=target.hp;assert(hp<target.maxHp);e.updateShots(1/120);assert.equal(target.hp,hp);
});
test('a moving player cannot pass through a hostile core between fixed ticks',()=>{
 const e=fixture(),p=e.state.player;const fromX=p.x-30,fromY=p.y;e.ctx.bullet(p.x-15,p.y,0,0,{r:4});e.updateBullets(1/120,fromX,fromY);assert.equal(e.state.stats.damageTaken,1);
});
test('banking an enemy rotates its offset body circles with the drawn portrait',()=>{
 const e=fixture(),target=e.ctx.enemy('wing',700,360,{type:'line',speed:200,sineAmp:50,sineFreq:3},{hp:1000});target.age=.3;
 const angle=enemyBank(target);assert(Math.abs(angle)>.05);const def=ENEMIES[target.kind],w=def.w*target.scale,h=w*def.aspect;
 for(const [i,[x,y,r]] of hitCircles(target).entries()){
  const [fx,fy,fr]=def.hit[i],dx=(fx-.5)*w,dy=(fy-.5)*h;
  assert(Math.abs(x-(target.x+dx*Math.cos(angle)-dy*Math.sin(angle)))<1e-6);
  assert(Math.abs(y-(target.y+dx*Math.sin(angle)+dy*Math.cos(angle)))<1e-6);assert.equal(r,fr*w);
 }
});
test('all chapters increase authored opposition without saturating entities or enemy fire',()=>{
 const before=[47,42,42,30,23,14,29,22];
 for(let stage=0;stage<8;stage++){
  const e=new Engine(42);e.start('rin','story',stage);e.state.player.awakening=1;let spawned=0,peak=0,maxBullets=0;
  const spawn=e.ctx.enemy;e.ctx.enemy=(...args)=>{spawned++;return spawn(...args);};
  for(let t=0;e.state.stageTime<e.stageDef.bossAt-.1&&t<60;t+=1/30){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.state.player.missileTimer=999;e.step(1/30,{x:0,y:0,focus:false,charge:false,ultimate:false,dash:false});e.state.events=[];peak=Math.max(peak,e.state.enemies.length);maxBullets=Math.max(maxBullets,e.state.bullets.length);assert(e.state.enemies.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)));}
  assert(spawned>=before[stage]*1.25,`stage ${stage+1} needs more opposition than ${before[stage]}`);assert(peak<40);assert(maxBullets<500);
 }
});
test('banked hero fire starts at the same transformed muzzle as the portrait',()=>{
 for(const bank of [-.2,.2]){const e=new Engine();e.start('golem','normal');const p=e.state.player;p.bank=bank;const [x,y]=muzzleOffset('golem',bank);e.autoShoot();const shot=e.state.shots[0];assert(Math.abs(shot.x-(p.x+x))<1e-6);assert(Math.abs(shot.y-(p.y+y))<1e-6);}
 const e=fixture();e.updatePlayer(1/60,1/60,{x:0,y:1,focus:false,charge:false,ultimate:false,dash:false});assert(e.state.player.bank>0);
});
test('marked sources expose their scheduled salvo deadline for visible windup',()=>{
 const e=fixture();let found=false,advanced=false,last;
 for(let t=0;t<40;t+=1/60){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.state.player.missileTimer=999;e.step(1/60,{x:0,y:0,focus:false,charge:false,ultimate:false,dash:false});e.state.events=[];const src=e.state.enemies.find(v=>v.mid&&v.nextSalvoAt!==undefined);if(src){found=true;assert(Number.isFinite(src.nextSalvoAt));if(last!==undefined&&src.nextSalvoAt>last+.5)advanced=true;last=src.nextSalvoAt;}}
 assert(found);assert(advanced,'deadline must move on to the next scheduled shot');
});
