const {test,before}=require('node:test');
const assert=require('node:assert/strict');
let tracks,courseRecordId,dryRecordId;
before(async()=>({tracks,courseRecordId,dryRecordId}=await import('../games/apex-circuit/track.js')));

test('revised slaloms offer frequent turn changes without folding or crossing the road',()=>{
  for(const id of ['windway','foundry']){
    const t=tracks.find(t=>t.id===id);let span=0,longest=0,changes=0,lastSign=0;
    const points=[];
    for(let d=0;d<t.length*2;d++){
      const p=t.sample(d),curve=Math.abs(p.curve);
      span=curve<.006?span+1:0;longest=Math.max(longest,span);
      assert.ok(curve*t.halfWidth<.85,id+' inside road edge stays unfolded');
      if(d<t.length&&curve>.012){const sign=Math.sign(p.curve);if(lastSign&&sign!==lastSign)changes++;lastSign=sign;}
      if(d<t.length&&d%2===0)points.push({...p,d});
    }
    assert.ok(longest<=(id==='windway'?35:80),id+' no prolonged idle straight');
    assert.ok(changes>=8,id+' at least eight drift-side decisions per lap');
    for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
      const a=points[i],b=points[j],arc=Math.min(b.d-a.d,t.length-b.d+a.d);
      if(arc>45)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>2*t.halfWidth+4,id+' distant road sections stay separate');
    }
  }
});
test('the revised foundry retains a straight 18m drop and safe high-speed catch',()=>{
  const t=tracks.find(t=>t.id==='foundry'),gap=t.gaps[0];
  assert.ok(Math.abs(t.sample(gap.start).y-t.sample(gap.end).y-18)<.02);
  assert.ok(Math.abs(t.sample(gap.end+16).curve)<.012);
  for(const p of t.pads)assert.ok(!t.gaps.some(g=>p.distance>g.start-10&&p.distance<g.end+10),'charging pads stay on solid road');
});
test('course revisions give new records their own keys and retain the original scoreboards',()=>{
  assert.equal(courseRecordId('foundry'),'foundry-slalom');
  assert.deepEqual(tracks.find(t=>t.id==='foundry').previousRecords.map(r=>r.id),['foundry']);
  assert.equal(courseRecordId('windway'),'windway-bridge');
  assert.deepEqual(tracks.find(t=>t.id==='windway').previousRecords.map(r=>r.id),['windway-rain','windway-offshore','windway-slalom','windway']);
  for(const id of ['sunset','redrock'])assert.equal(courseRecordId(id),id,'unmodified course keeps its record key');
  assert.equal(courseRecordId('metro'),'metro-bridge');
  assert.ok(tracks.find(t=>t.id==='metro').previousRecords.some(r=>r.id==='metro'),'original city records remain available');
});
test('rain and snow courses race on their own boards and keep the dry board for weekly rounds',()=>{
  const rules=require('fs').readFileSync(require('path').join(__dirname,'../games/apex-circuit/server/ranking.rules.fragment.json'),'utf8');
  const expected={summit:['summit-snow','summit','snow'],metro:['metro-bridge','metro-bridge-dry','rain'],frost:['frost-snow','frost','snow'],windway:['windway-bridge','windway-bridge-dry','rain']};
  for(const t of tracks){
    const want=expected[t.id];
    if(!want){assert.equal(t.weather,undefined,t.id+' stays dry');assert.equal(dryRecordId(t),courseRecordId(t.id));continue;}
    assert.equal(courseRecordId(t.id),want[0]);
    assert.equal(dryRecordId(t),want[1],t.id+' dry runs keep their own key');
    assert.equal(t.weather.kind,want[2]);
    assert.ok(t.weather.grip>=.7&&t.weather.grip<1,t.id+' grip is reduced, but only a little');
    assert.ok(t.previousRecords.some(r=>r.name.endsWith('맑은 날')));
    assert.ok(rules.includes(`$course == '${want[0]}'`),want[0]+' is allowed by the ranking rules');
  }
});
