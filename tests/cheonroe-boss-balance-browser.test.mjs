import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),{chromium}=createRequire(path.join(root,'games/cheonroe/source/package.json'))('@playwright/test');
const out=path.join(root,'.dream-loop/cheonroe-boss-tuning',process.env.CHEONROE_BOSS_CAPTURE_LABEL||'browser');await mkdir(out,{recursive:true});
const base=process.env.CHEONROE_TEST_URL||'http://127.0.0.1:5306/games/cheonroe/',errors=[],http=[],checks=[],results=[];
const browser=await chromium.launch({channel:'msedge',headless:true});
async function prepare(mobile){const context=await browser.newContext(mobile?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)http.push({url:r.url(),status:r.status()});});await page.addInitScript(()=>{Element.prototype.requestFullscreen=async()=>{throw Error('Fixed QA viewport');};});await page.goto(`${base}?qa=1`);await page.waitForFunction(()=>document.querySelector('#start')?.disabled===false);return{context,page};}
const check=(name,ok)=>{assert(ok,name);checks.push(name);console.log(`PASS ${name}`);};
try{
 const {context,page}=await prepare(false);
 for(const [hero,height] of Object.entries({rin:132,golem:138,ryu:134,hanui:134,arang:144})){
  await page.evaluate(async hero=>{const h=window.__THREE_GAME_TEST_HOOKS__;await h.setState('active-play',{hero,stage:0,seconds:6});h.setPausedForScreenshot(true);},hero);await page.waitForTimeout(100);
  check(`${hero} portrait is reduced with its true core still visible`,await page.evaluate(height=>window.__CHEONROE_VIEW__.hero.scale.y===height&&window.__CHEONROE_VIEW__.b.coreDot.mesh.count===1,height));await page.screenshot({path:path.join(out,`${hero}-smaller.png`)});
 }
 await context.close();
 for(const mobile of [false,true]){
  const {context,page}=await prepare(mobile),label=mobile?'mobile':'desktop';
  await page.evaluate(async()=>{const h=window.__THREE_GAME_TEST_HOOKS__;await h.setState('boss',{hero:'golem',stage:5,awakening:1,power:1,bossPhase:2,bossAttack:0});h.advance(.5,{},true);h.setPausedForScreenshot(true);});
  for(const side of ['up','down']){
   if(side==='down')await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.advance(6.2,{},true));await page.waitForTimeout(120);
   const state=await page.evaluate(()=>{const s=window.__THREE_GAME_TEST_HOOKS__.getState(),v=window.__CHEONROE_VIEW__;return {lasers:s.lasers,stage:s.stage,phase:s.enemies.find(e=>e.boss)?.phase,up:v.b['escape-up'].mesh.count,down:v.b['escape-down'].mesh.count,band:v.b.escapeBand.mesh.count};});
   check(`${label} ${side} arrow and band follow the actual laser guide`,state.stage===5&&state.phase===2&&state.lasers.filter(l=>l.guide?.side===side).length===1&&state[side]===1&&state[side==='up'?'down':'up']===0&&state.band===3&&state.lasers.every(l=>l.spin===0));
   await page.screenshot({path:path.join(out,`${label}-ice-${side}.png`)});results.push({mobile,side,...state});
  }
  await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.advance(8,{},true));await page.waitForTimeout(120);check(`${label} direction cue clears after the laser attack`,await page.evaluate(()=>window.__CHEONROE_VIEW__.b['escape-up'].mesh.count+window.__CHEONROE_VIEW__.b['escape-down'].mesh.count===0));await context.close();
 }
 {
  const {context,page}=await prepare(false);await page.evaluate(async()=>{await window.__THREE_GAME_TEST_HOOKS__.setState('boss',{hero:'golem',stage:5,awakening:1,power:1,bossPhase:2,bossAttack:0});});
  await page.waitForFunction(()=>window.__THREE_GAME_TEST_HOOKS__.getState().lasers.some(l=>l.guide?.side==='up'));
  await page.keyboard.down('ShiftLeft');await page.keyboard.down('ArrowUp');await page.waitForTimeout(1500);await page.keyboard.up('ArrowUp');
  await page.waitForFunction(()=>window.__THREE_GAME_TEST_HOOKS__.getState().lasers.some(l=>l.guide?.side==='up'&&l.age>l.warn+.15));await page.screenshot({path:path.join(out,'live-focus-up.png')});
  const up=await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.getState());const ug=up.lasers.find(l=>l.guide)?.guide;assert(ug&&up.player.y>=ug.minY&&up.player.y<=ug.maxY);assert.equal(up.stats.damageTaken,0);
  await page.waitForFunction(()=>window.__THREE_GAME_TEST_HOOKS__.getState().lasers.some(l=>l.guide?.side==='down'));
  await page.keyboard.down('ArrowDown');await page.waitForTimeout(2600);await page.keyboard.up('ArrowDown');
  await page.waitForFunction(()=>window.__THREE_GAME_TEST_HOOKS__.getState().lasers.some(l=>l.guide?.side==='down'&&l.age>l.warn+.15));await page.keyboard.up('ShiftLeft');await page.screenshot({path:path.join(out,'live-focus-down.png')});
  const down=await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.getState());const dg=down.lasers.find(l=>l.guide)?.guide;check('real focused keyboard movement reaches both lanes before the live beams',dg&&down.player.y>=dg.minY&&down.player.y<=dg.maxY&&down.stats.damageTaken===0&&down.stats.dashes===0&&down.stats.ultimates===0);
  results.push({liveInput:true,upY:up.player.y,downY:down.player.y,hits:down.stats.damageTaken});await context.close();
 }
 check('no runtime or HTTP errors',errors.length===0&&http.length===0);await writeFile(path.join(out,'results.json'),JSON.stringify({url:base,checks:checks.length,names:checks,results,errors,http,scope:'Actual authored ice attack, opt-in phase checkpoint and real focused keyboard input. Mobile emulation; no ranking writes.'},null,2));
}finally{await browser.close();}
