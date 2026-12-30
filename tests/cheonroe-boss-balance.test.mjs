import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),out=path.join(root,'.dream-loop/cheonroe-boss-tuning/tests');await mkdir(out,{recursive:true});
const {build}=createRequire(path.join(root,'games/cheonroe/source/package.json'))('esbuild');
for(const name of ['engine','boss-balance','types'])await build({entryPoints:[`games/cheonroe/source/src/${name}.ts`],bundle:true,format:'esm',platform:'node',outfile:path.join(out,`${name}.mjs`),logLevel:'error'});
const {Engine,TEMPO}=await import(pathToFileURL(path.join(out,'engine.mjs'))),{bossContext,bossPressure}=await import(pathToFileURL(path.join(out,'boss-balance.mjs'))),{HEROES,PLAYER_R}=await import(pathToFileURL(path.join(out,'types.mjs')));
const idle={x:0,y:0,focus:false,charge:true,ultimate:false,dash:false};
test('later bosses increase density and cadence without changing ordinary encounter fire',()=>{
 let last=1;for(let stage=0;stage<8;stage++){const p=bossPressure(stage);assert(p.density>=last);last=p.density;assert(p.rate>=1);}
 const e=new Engine();e.start('rin','normal');e.ctx.ring(900,360,12,200);assert.equal(e.state.bullets.length,12);e.state.bullets=[];bossContext(e.ctx,7).ring(900,360,12,200);assert.equal(e.state.bullets.length,19);
});
test('denser fans retain cone edges and rings retain their authored angular opening',()=>{
 const e=new Engine();e.start('rin','normal');const c=bossContext(e.ctx,7);c.fan(900,360,Math.PI,5,.2,200);const a=e.state.bullets.map(b=>b.a).sort((a,b)=>a-b);assert.equal(a.length,8);assert(Math.abs(a[0]-(Math.PI-.4))<1e-8);assert(Math.abs(a.at(-1)-(Math.PI+.4))<1e-8);
 e.state.bullets=[];c.ring(900,360,20,200,{gap:4,gapAt:8});assert.equal(e.state.bullets.length,25);assert(e.state.bullets.every(b=>{const a=((b.a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);return a<Math.PI*2*8/20-1e-7||a>=Math.PI*2*12/20-1e-7;}));
});
test('hero portraits shrink around the same four-pixel core and unchanged movement speed',()=>{
 const before=[162,169,164,164,176],speed=[430,370,400,450,420];assert.equal(PLAYER_R,4);
 HEROES.forEach((h,i)=>{assert(h.spriteH/before[i]>=.8&&h.spriteH/before[i]<=.85);assert.equal(h.speed,speed[i]);});
});
function ice(difficulty='normal',width=1280){const e=new Engine(42);e.setWorld(width);e.start('golem','story',5);e.state.difficulty=difficulty;e.spawnBoss();e.waveIndex=e.stageDef.waves.length;e.pending=[];const b=e.state.enemies.find(v=>v.boss);Object.assign(b,{x:e.W-270,y:360,shield:0,phase:2,attack:0,attackTime:0,hp:1e8,maxHp:1e8});e.state.player.awakening=1;return e;}
test('sixth guardian advertises two opposite stable laser escape lanes with ample warning',()=>{
 for(const difficulty of ['normal','story'])for(const width of [1040,1280,1520]){
  const e=ice(difficulty,width),seen=[];const ids=new Set();
  for(let t=0;t<5.6/e.tempo;t+=1/120){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.state.player.missileTimer=999;e.step(1/120,idle);e.state.events=[];
   for(const l of e.state.lasers)if(l.guide&&!ids.has(l.id)){ids.add(l.id);seen.push(l.guide.side);assert(l.warn>=1.7);assert.equal(l.spin,0);assert(l.guide.maxY-l.guide.minY>=180);const movement=(l.guide.side==='up'?686-l.guide.maxY:l.guide.minY-34);assert(370*l.warn/e.tempo>movement+PLAYER_R,'가장 느린 전사도 예고 안에 통로로 들어간다');
    const same=e.state.lasers.filter(v=>Math.abs(v.age-l.age)<.01);assert.equal(same.length,3);for(const beam of same){assert.equal(beam.spin,0);const margin=beam.width*.3+PLAYER_R;assert(beam.y+margin<l.guide.minY||beam.y-margin>l.guide.maxY,'recommended band must stay clear of every beam');}
   }
  }
  assert.deepEqual(seen,['up','down']);
 }
});
test('guided escape stays unharmed when beams activate; standing in a beam still hurts',()=>{
 const e=ice();for(let t=0;t<1;t+=1/120){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.step(1/120,idle);e.state.events=[];}
 const guide=e.state.lasers.find(l=>l.guide).guide;e.state.player.y=(guide.minY+guide.maxY)/2;e.state.player.invulnerable=0;e.updateLasers(1);assert.equal(e.state.stats.damageTaken,0);
 e.state.player.y=e.state.lasers[0].y;e.state.player.invulnerable=0;e.updateLasers(.01);assert.equal(e.state.stats.damageTaken,1);
 e.state.player.y=(guide.minY+guide.maxY)/2;e.state.player.invulnerable=0;const n=e.state.stats.damageTaken;e.updateLasers(.01);assert.equal(e.state.stats.damageTaken,n);
});
test('every authored boss attack stays below the projectile cap on narrow and wide arenas',()=>{
 for(const width of [1040,1520])for(let stage=0;stage<8;stage++)for(let phase=0;phase<3;phase++){
  const p=new Engine();p.start('rin','story',stage);const attacks=p.stageDef.boss.phases[phase].attacks;
  for(let attack=0;attack<attacks.length;attack++){
   const e=new Engine(42);e.setWorld(width);e.start('rin','story',stage);e.spawnBoss();e.waveIndex=e.stageDef.waves.length;e.pending=[];e.state.player.awakening=1;
   const b=e.state.enemies.find(v=>v.boss);Object.assign(b,{x:e.W-270,y:360,shield:0,phase,attack,attackTime:0,hp:1e8,maxHp:1e8});
   for(let t=0;t<attacks[attack].dur/TEMPO;t+=1/30){e.state.player.invulnerable=999;e.state.player.shotTimer=999;e.state.player.missileTimer=999;e.step(1/30,idle);e.state.events=[];assert(e.state.bullets.length<500,`${width}/${stage+1}/${phase}/${attack} saturated`);assert(e.state.lasers.length<20);assert(e.state.bullets.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)));}
  }
 }
});
