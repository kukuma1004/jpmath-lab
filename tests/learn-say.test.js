// 배우기 설명(learn-say): 단원이 빠지지 않았는지, 식이 읽히는지, 문장과 그림의 시각이 맞는지
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const katex=require('../vendor/katex/katex.min.js'),D={};global.JPSay={add:(s,u)=>D[s]=Object.assign(D[s]||{},u)};
const dir=path.join(__dirname,'../learn-say'),subjects=['algebra','statistics','calculus','geometry','economy'].filter(s=>fs.existsSync(`${dir}/${s}.js`));
subjects.forEach(s=>require(`${dir}/${s}.js`));
(async()=>{for(const s of subjects){const scenes=(await import(pathToFileURL(path.join(__dirname,`../learn-motion/${s}.js`)).href)).default;
  assert.deepEqual(Object.keys(D[s]).sort(),scenes.map(x=>x.id).sort(),s+': 그림과 설명의 단원이 다르다');
  for(const c of scenes){const u=D[s][c.id],at=`${s}/${c.id}`;assert.ok(u.q&&u.say.length>=2&&u.eq.length&&u.note&&u.ask.length===2,at+': 빠진 칸이 있다');
    let last=0;for(const [a,b] of u.say){assert.ok(a>=last-.01&&b>a&&b<=c.dur,`${at}: 장면의 시각이 어긋났다 ${a}~${b}`);last=a}
    const tex=[...u.eq,...[u.q,...u.say.map(x=>x[2]),u.note,...u.ask].flatMap(t=>{assert.equal(t.split('$').length%2,1,at+': $ 의 짝이 맞지 않는다');assert.ok(!/[—–]/.test(t),at+': 줄표가 있다');return[...t.matchAll(/\$([^$]+)\$/g)].map(m=>m[1])})];
    for(const m of tex)assert.doesNotThrow(()=>katex.renderToString(m,{throwOnError:true,strict:false}),`${at}: 식을 읽지 못한다 ${m}`)}}
  console.log('배우기 설명 확인: '+subjects.map(s=>`${s} ${Object.keys(D[s]).length}`).join(', '))})().catch(e=>{console.error(e);process.exit(1)});
