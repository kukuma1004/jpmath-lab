import {launchBrowser} from './browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const url=process.env.BILLIARDS_URL??'http://127.0.0.1:5199/games/billiards/?qa=1',out=path.resolve(process.env.BILLIARDS_EVIDENCE??'../artifacts/dream-20261203/practice-feedback');
await mkdir(out,{recursive:true});const browser=await launchBrowser(),checks=[],errors=[];
const check=(name,ok,data)=>{if(!ok)throw Error(`${name}: ${JSON.stringify(data)}`);checks.push(name);console.log(`PASS ${name}`);};
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForFunction(()=>!!window.__THREE_GAME_TEST_HOOKS__);
 await p.evaluate(()=>{const h=window.__THREE_GAME_TEST_HOOKS__;h.newMatch({discipline:'eight-ball',mode:'practice'});h.freezeAI(true);});if(await p.locator('#confirm-placement').isVisible())await p.locator('#confirm-placement').tap();await p.locator('#collapse').tap();await p.locator('#edit-balls').tap();await p.locator('#edit-ball').selectOption('white');await p.waitForTimeout(600);check('Practice editor opens through actual controls',await p.locator('#edit-balls').getAttribute('aria-pressed')==='true');
 const before=await p.evaluate(()=>JSON.stringify(window.__THREE_GAME_DIAGNOSTICS__.simulationState));const ball=await p.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.projectBall('ball-1'));await p.touchscreen.tap(ball.x,ball.y);
 const feedback=await p.locator('#shot-banner').evaluate(e=>{const r=e.getBoundingClientRect();return{text:e.textContent,width:r.width,height:r.height,clip:getComputedStyle(e).clipPath};});await p.screenshot({path:path.join(out,'invalid-overlap.png')});check('Invalid placement explains the rejection visibly',feedback.text.includes('겹치')&&feedback.width>50&&feedback.height>10&&feedback.clip==='none',feedback);
 check('Rejected placement preserves physical balls',before===await p.evaluate(()=>JSON.stringify(window.__THREE_GAME_DIAGNOSTICS__.simulationState)));
 await p.locator('#edit-balls').tap();await p.locator('#collapse').tap();check('Closing the editor restores the primary shot',await p.locator('#shoot').isEnabled());check('No page errors',errors.length===0,errors);await context.close();await writeFile(path.join(out,'result.json'),JSON.stringify({url,checks,feedback,errors,limits:'Real touch events on a browser-emulated phone; controlled practice layout.'},null,2));
}catch(error){await writeFile(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(error)},null,2));throw error;}finally{await browser.close();}
