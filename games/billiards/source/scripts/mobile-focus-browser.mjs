import {launchBrowser} from './browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {PNG} from 'pngjs';

const url=process.env.BILLIARDS_URL??'http://127.0.0.1:5199/games/billiards/?qa=1';
const out=path.resolve(process.env.BILLIARDS_EVIDENCE??'../artifacts/dream-20261203/mobile-focus');
await mkdir(out,{recursive:true});
const browser=await launchBrowser(),checks=[],errors=[],writes=[],layouts=[];
const check=(name,ok,data)=>{if(!ok)throw Error(`${name}: ${JSON.stringify(data)}`);checks.push(name);console.log(`PASS ${name}`);};
const diag=p=>p.evaluate(()=>window.__THREE_GAME_DIAGNOSTICS__);
const visibleRect=async(p,id)=>p.locator(id).evaluate(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const p=await context.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
 await p.goto(url);await p.waitForFunction(()=>!!window.__THREE_GAME_TEST_HOOKS__);
 for(const [width,height,minimum]of[[390,844,360],[360,740,300]]){
  await p.setViewportSize({width,height});
  for(const state of ['easy-pool','eight-choice']){
   await p.evaluate(s=>window.__THREE_GAME_TEST_HOOKS__.setState(s),state);await p.waitForTimeout(450);
   const canvas=await visibleRect(p,'#world'),shot=await visibleRect(p,'#shoot');layouts.push({width,height,state,canvas,shot});
   check(`${width}x${height} ${state} gives the table a large canvas`,canvas.height>=minimum,{canvas,minimum});
   check(`${width}x${height} ${state} shot fits without page scroll`,shot.y>=0&&shot.bottom<=height+1&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),shot);
   const shotBefore=(await diag(p)).shotCount;
   if(state==='eight-choice'){
    const choices=await p.locator('#pocket-buttons button').evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return{id:e.id,width:r.width,height:r.height,x:r.x,y:r.y,bottom:r.bottom};}));
    check(`${width}x${height} pocket buttons are accessible touch targets`,choices.length===6&&choices.every(c=>c.width>=44&&c.height>=44&&c.y>=0&&c.bottom<=height+1),choices);
    const cue=await p.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.projectBall('white')),black=await p.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.projectBall('ball-8'));
    check(`${width}x${height} white and black balls remain in view`,[cue,black].every(b=>b&&b.x>canvas.x&&b.x<canvas.right&&b.y>canvas.y&&b.y<canvas.bottom),{cue,black,canvas});
    const pixels=PNG.sync.read(await p.screenshot({scale:'css'})),offset=(Math.round(cue.y)*pixels.width+Math.round(cue.x))*4,rgb=[...pixels.data.subarray(offset,offset+3)];
    check(`${width}x${height} cue-ball pixels are visible above table trim`,Math.min(...rgb)>120&&Math.max(...rgb)-Math.min(...rgb)<70,rgb);
    const snap=JSON.stringify((await diag(p)).simulationState);
    await p.locator('#pocket-alt-bl').tap();await p.waitForTimeout(100);check(`${width}x${height} selecting D does not move physical balls`,JSON.stringify((await diag(p)).simulationState)===snap&&(await diag(p)).renderer.calledPocket==='bl');
   }
   const before=await visibleRect(p,'#shoot');await p.locator('#shoot').tap();await p.waitForTimeout(250);const after=await visibleRect(p,'#shoot');
   check(`${width}x${height} ${state} charging has a stable same-finger button`,Math.abs(before.x-after.x)<2&&Math.abs(before.y-after.y)<2&&Math.abs(before.width-after.width)<2,{before,after});
   await p.screenshot({path:path.join(out,`${state}-${width}x${height}-charging.png`)});const chargingCanvas=await visibleRect(p,'#world');check(`${width}x${height} ${state} charging preserves table space`,chargingCanvas.height>=minimum,{chargingCanvas,minimum});
   await p.locator('#cancel-charge').tap();check(`${width}x${height} ${state} cancel does not shoot`,(await diag(p)).shotCount===shotBefore);
   const beforeExpand=JSON.stringify((await diag(p)).simulationState);await p.locator('#collapse').tap();await p.waitForTimeout(300);const expanded=await visibleRect(p,'#shoot');check(`${width}x${height} ${state} advanced shot remains reachable`,expanded.y>=0&&expanded.bottom<=height+1&&await p.locator('#tip-pad').isVisible(),expanded);await p.locator('#collapse').tap();await p.waitForTimeout(350);check(`${width}x${height} ${state} expanding details preserves physical layout`,JSON.stringify((await diag(p)).simulationState)===beforeExpand);await p.screenshot({path:path.join(out,`${state}-${width}x${height}.png`)});
  }
 }
 await p.setViewportSize({width:320,height:568});await p.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.setState('easy-pool'));await p.waitForTimeout(350);const small=await visibleRect(p,'#shoot');check('320x568 still offers a reachable primary shot',small.y>=0&&small.bottom<=568+1&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),small);await p.screenshot({path:path.join(out,'small-phone.png')});
 const brand=await visibleRect(p,'.brand'),nav=await visibleRect(p,'.masthead nav');check('320px title stays clear of sound and menu controls',brand.right<=nav.x-2,{brand,nav});check('320px primary shot label stays on one line',await p.locator('#shoot-label').evaluate(e=>{const range=document.createRange();range.selectNodeContents(e);return new Set([...range.getClientRects()].map(r=>r.top)).size<=1;}));check('320px camera label stays on one line',await p.locator('#camera-cue').evaluate(e=>{const range=document.createRange();range.selectNodeContents(e);return new Set([...range.getClientRects()].map(r=>r.top)).size<=1;}));
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(350);const wide=await visibleRect(p,'#shoot');check('Rotation keeps the primary shot reachable',wide.y>=0&&wide.bottom<=390+1,wide);await p.screenshot({path:path.join(out,'landscape.png')});
 await context.close();check('No page/console/HTTP errors',errors.length===0,errors);check('No remote account writes',writes.length===0,writes);
 await writeFile(path.join(out,'result.json'),JSON.stringify({url,checks,layouts,errors,writes,limits:'Real browser touch in emulated viewports/DPR. Controlled final-turn physical layout; no physical phone or human usability study.'},null,2));
}catch(error){await writeFile(path.join(out,'failure.json'),JSON.stringify({checks,layouts,errors,writes,error:String(error)},null,2));throw error;}finally{await browser.close();}
