import{launchBrowser}from'./browser.mjs';
import{mkdir,writeFile}from'node:fs/promises';
import path from'node:path';
const url=process.env.BILLIARDS_URL??'http://127.0.0.1:5197/games/billiards/?qa=1',out=path.resolve(process.env.BILLIARDS_EVIDENCE??'../artifacts/flow-20261130/baseline');await mkdir(out,{recursive:true});
const browser=await launchBrowser(),results=[],errors=[];
try{
 for(const [mode,width,height,dpr]of[['desktop',1440,900,1],['mobile',390,844,2]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mode==='mobile',hasTouch:mode==='mobile'}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  if(['low','high'].includes(process.env.BILLIARDS_QUALITY))await page.addInitScript(quality=>localStorage.setItem('jpmath-billiards-settings-v1',JSON.stringify({quality})),process.env.BILLIARDS_QUALITY);
  await page.goto(url);await page.waitForFunction(()=>!!window.__THREE_GAME_DIAGNOSTICS__);const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
  await page.locator('[data-discipline=eight-ball]').click();await page.locator('[data-mode=local]').click();await page.locator('#start').click();await page.screenshot({path:path.join(out,`${mode}-pool-start.png`)});
  for(const scenario of ['idle-aim','charging','full-pool-motion']){
   await page.evaluate(s=>{const h=window.__THREE_GAME_TEST_HOOKS__;h.newMatch({discipline:s==='full-pool-motion'?'eight-ball':'four-ball',mode:'practice'});h.freezeAI(true);const g=h.game;if(g.phase==='placing')g.placeCue({x:-.85,z:0});if(s==='charging')g.pressShot();if(s==='full-pool-motion')g.shoot({ballId:'white',angle:0,power:.85,tip:{x:.1,y:.12}});},scenario);
   await page.waitForTimeout(scenario==='full-pool-motion'?600:350);
   const before=(await cdp.send('Performance.getMetrics')).metrics;
   const measurement=await page.evaluate(()=>new Promise(resolve=>{let powerMutations=0;const observer=new MutationObserver(rows=>powerMutations+=rows.length);observer.observe(document.querySelector('#power-value'),{childList:true,subtree:true,characterData:true});const frames=[];let last=performance.now(),start=last;function frame(t){frames.push(t-last);last=t;if(t-start>=2500){observer.disconnect();resolve({frames,powerMutations});}else requestAnimationFrame(frame);}requestAnimationFrame(frame);}));
   const after=(await cdp.send('Performance.getMetrics')).metrics,metric=name=>(after.find(v=>v.name===name)?.value??0)-(before.find(v=>v.name===name)?.value??0),frames=measurement.frames.filter(v=>v>0).sort((a,b)=>a-b),mean=frames.reduce((a,b)=>a+b,0)/frames.length,d=await page.evaluate(()=>window.__THREE_GAME_DIAGNOSTICS__);
   const row={mode,scenario,viewport:{width,height,dpr},fps:1000/mean,p95ms:frames[Math.floor(frames.length*.95)],frames:frames.length,powerMutations:measurement.powerMutations,scriptSeconds:metric('ScriptDuration'),taskSeconds:metric('TaskDuration'),layouts:metric('LayoutCount'),styleRecalculations:metric('RecalcStyleCount'),renderer:d.renderer,physics:d.physics};results.push(row);console.log(JSON.stringify({mode,scenario,fps:row.fps,p95ms:row.p95ms,scriptSeconds:row.scriptSeconds,powerMutations:row.powerMutations,layouts:row.layouts}));
  }
  await context.close();
 }
 await writeFile(path.join(out,'performance.json'),JSON.stringify({url,results,errors,limits:'Native Chrome local GPU; mobile is touch/DPR emulation. CPU task/script metrics and DOM mutations measured in the same scenarios, FPS limited by display/driver scheduling.'},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
