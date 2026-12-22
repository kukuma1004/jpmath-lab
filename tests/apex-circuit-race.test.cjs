const {test,before}=require('node:test');
const assert=require('node:assert/strict');
let createRace,vehicleSpecs,tracks,rankedTrack,officialEvent,getOfficialRound;
before(async()=>{
  ({createRace,vehicleSpecs}=await import('../games/apex-circuit/race.js'));
  ({tracks,rankedTrack}=await import('../games/apex-circuit/track.js'));
  ({officialEvent,getOfficialRound}=await import('../games/apex-circuit/official-event.js'));
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function drive(track,trained=false,id='model-3'){
  const race=createRace(track,vehicleSpecs.find(v=>v.id===id));
  const spec=vehicleSpecs.find(v=>v.id===race.cars[0].vehicleId);
  let boostFrames=0,boostEnded=false,wasBoosting=false,drifts=0;
  const previous=race.cars.map(c=>c.distance);
  for(let frame=0;frame<18000&&!race.finished;frame++){
    const p=race.cars[0],curve=track.sample(p.distance+8).curve;
    let steer=0,brake=false;
    if(trained){
      let aim=-clamp(track.sample(p.distance+7).curve*145,-4.4,4.4);
      const traffic=race.cars.slice(1).find(c=>c.distance-p.distance>0&&c.distance-p.distance<15&&Math.abs(c.lane-aim)<2.5);
      if(traffic)aim=traffic.lane>0?-4.4:4.4;
      if(race.items<2){
        let nextPad;
        for(const pad of track.pads){
          const gap=((pad.distance-p.distance)%track.length+track.length)%track.length;
          if(!nextPad||gap<nextPad.gap)nextPad={lane:pad.lane,gap};
        }
        if(nextPad&&nextPad.gap<32)aim=nextPad.lane;
      }
      const bend=track.sample(p.distance+7).curve;
      brake=Math.abs(bend)>.007&&Math.abs(bend)<.075&&p.speed>27&&(!race.boosting||Math.abs(bend)>.045)&&frame%53<32;
      const outward=clamp(track.sample(p.distance).curve*p.speed**2*(brake?.065:.155)/spec.grip,-11,11);
      steer=clamp((clamp((aim-p.lane)*4-p.lateralSpeed*.45,-11,11)-outward)/(brake?11.5:13.8),-1,1);
      if(brake&&Math.abs(steer)<.22)steer=steer<0?-.23:.23;
    }
    const boost=trained?!brake&&!race.boosting&&race.items>0&&frame%2===0&&Math.abs(track.sample(p.distance+7).curve)<.045:frame%240<160;
    race.step(1/60,{steer,brake,boost});
    if(race.events.includes('drift'))drifts++;
    let active=false;
    race.cars.forEach((car,i)=>{
      assert.ok(Number.isFinite(car.distance)&&Number.isFinite(car.speed)&&Number.isFinite(car.lane),track.id+' finite race');
      assert.ok(car.distance>=previous[i]&&car.distance-previous[i]<3,track.id+' continuous forward progress');
      assert.ok(Math.abs(car.lane)<=track.halfWidth&&car.speed>=0&&car.speed<80,track.id+' bounded racing');
      previous[i]=car.distance;
      if(i){
        assert.ok(car.boostReserve>=0&&car.boostReserve<=1,track.id+' finite CPU boost reserve');
        if(car.boosting){boostFrames++;active=true;}
      }
    });
    if(wasBoosting&&!active)boostEnded=true;
    wasBoosting=active;
  }
  assert.ok(race.finished,track.id+' finishes all laps');
  return {race,boostFrames,boostEnded,drifts};
}

test('official time attack fixes the grid, rewards cornering, and records exactly two lap crossings',()=>{
  assert.ok(!tracks.includes(rankedTrack),'official records use a separate course');
  assert.equal(rankedTrack.shortcuts.length,0);
  assert.equal(rankedTrack.gaps.length,0);
  const {race,drifts}=drive(rankedTrack,true,'cybertruck');
  const alternate=drive(rankedTrack,true,'nova').race;
  const handsOff=drive(rankedTrack).race;
  assert.deepEqual(race.cars.map(car=>car.vehicleId),['model-s']);
  assert.equal(race.laps,2);
  assert.deepEqual(race.lapEnds,alternate.lapEnds,'same inputs produce the same record across garage selections');
  assert.equal(race.lapEnds.length,race.laps);
  assert.equal(race.lapEnds[1],race.time);
  assert.ok(race.lapEnds[0]>8.5 && race.lapEnds[1]-race.lapEnds[0]>8.5,'splits satisfy board bounds');
  assert.ok(drifts>=4 && race.time+3<handsOff.time,'correct lines and drift exits beat repeated boost');
  race.reset();
  assert.deepEqual(race.lapEnds,[]);
  assert.ok(!race.finished && race.time===0);
  assert.equal(createRace(tracks[0]).cars.length,5);
  assert.equal(createRace(tracks[0]).laps,3);
});
test('official handling disables lane centering and automatic corner slowdown',()=>{
  const spec=vehicleSpecs.find(v=>v.id===officialEvent.vehicle);
  const fixture={official:true,length:10000,halfWidth:8,pads:[],gaps:[],
    sample(_distance,out={}){return Object.assign(out,{curve:0,y:0});}};
  const straight=createRace(fixture,spec);
  const player=straight.cars[0];
  player.lane=3;
  for(let i=0;i<60;i++)straight.step(1/60);
  assert.equal(player.lane,3);
  straight.step(1/60,{steer:-1});
  assert.ok(player.lane<3,'manual steering still moves the car');

  const corner={...fixture,sample(_distance,out={}){return Object.assign(out,{curve:.035,y:0});}};
  const official=createRace(corner,spec);
  const arcade=createRace({...corner,official:false},spec);
  arcade.cars.slice(1).forEach(car=>{car.distance=-1000;});
  official.cars[0].speed=arcade.cars[0].speed=spec.cruiseSpeed;
  official.step(1/60);
  arcade.step(1/60);
  assert.equal(official.cars[0].speed,spec.cruiseSpeed);
  assert.ok(official.cars[0].lane>0,'the turn still pushes an unsteered car outward');
  assert.ok(arcade.cars[0].speed<spec.cruiseSpeed);
  official.step(1/60,{brake:true});
  assert.ok(official.cars[0].speed<spec.cruiseSpeed,'the driver can still brake');
});
test('holding steering on the grid builds lateral speed with forward motion',()=>{
  const straight={length:10000,halfWidth:8,pads:[],gaps:[],
    sample(d,out={}){return Object.assign(out,{curve:0,y:0,slope:0});}};
  const race=createRace(straight,vehicleSpecs[0],{official:true}),car=race.cars[0];
  const start=car.distance;
  for(let i=0;i<36;i++)race.step(1/60,{steer:1});
  assert.ok(car.lane>0 && car.lane<car.distance-start);
  assert.ok(car.lateralSpeed<car.speed);
});
test('countersteering catches a slide sooner than release and drift exit unwinds gradually',()=>{
  const track={length:10000,halfWidth:10,pads:[],gaps:[],
    sample(d,out={}){return Object.assign(out,{curve:0,y:0,slope:0});}};
  const spec=vehicleSpecs.find(v=>v.id==='model-s');
  function coastDistance(steer,grip){
    const race=createRace(track,spec,{practice:true,grip}),car=race.cars[0];
    car.speed=spec.cruiseSpeed;
    for(let i=0;i<18;i++)race.step(1/60,{steer:1});
    const before=car.lane;
    for(let i=0;i<30 && car.lateralSpeed>0;i++)race.step(1/60,{steer});
    assert.ok(car.lateralSpeed<=0);
    return car.lane-before;
  }
  const release=coastDistance(0,1),reversal=coastDistance(-1,1);
  assert.ok(reversal>0 && reversal<release*.85 && release<1.2);
  assert.ok(coastDistance(-1,.76)>reversal,'snow still takes longer to correct');

  const corner={...track,sample(d,out={}){return Object.assign(out,{curve:.016,y:0,slope:0});}};
  const race=createRace(corner,spec,{official:true}),car=race.cars[0];
  car.speed=spec.cruiseSpeed;
  for(let i=0;i<19;i++)race.step(1/60,{steer:-1,brake:true});
  assert.ok(race.drifting);
  const before=car.slip;
  race.step(1/60);
  assert.ok(race.events.includes('drift'));
  assert.ok(Math.abs(car.slip-before)<.10,'no single-frame snap when the boost kick lands');
  race.reset();
  assert.equal(car.slip,0);
  assert.equal(car.lateralSpeed,0);
});
test('weekly official mode rotates the arcade layouts at midnight in Korea',()=>{
  const rules=require('../games/apex-circuit/server/official-ranking.rules.fragment.json');
  const [board]=officialEvent.board.split('/');
  assert.equal(officialEvent.recordVersion,3);
  assert.equal(rules[board].weeks.$week.board.$uid.model['.validate'],`newData.val() == '${officialEvent.vehicle}'`);
  const launch=Date.parse('2026-12-02T00:00:00+09:00');
  const week=7*24*60*60*1000;
  assert.equal(getOfficialRound(launch-1).course,'sunset');
  assert.equal(getOfficialRound(launch+week-1).course,'sunset');
  for(let i=0;i<tracks.length;i++){
    const round=getOfficialRound(launch+i*week);
    assert.equal(round.week,i);
    assert.equal(round.course,tracks[i].id);
    assert.equal(round.end-round.start,week);
    const ranked=createRace(tracks[i],vehicleSpecs[0],{official:true});
    const arcade=createRace(tracks[i]);
    assert.deepEqual(ranked.cars.map(car=>car.vehicleId),[officialEvent.vehicle]);
    assert.equal(ranked.laps,2);
    assert.equal(arcade.cars.length,5);
    assert.equal(arcade.laps,3);
  }
  assert.equal(getOfficialRound(launch+tracks.length*week).course,'sunset');
  assert.equal(getOfficialRound(launch+tracks.length*week).week,7,'the second sunset uses a new board');
});
test('rivals contest repeated boosts with bounded rechargeable boost and continuous progress',()=>{
  let easyWins=0;
  for(const track of tracks){
    const {race,boostFrames,boostEnded}=drive(track);
    easyWins+=Number(race.place===1);
    assert.ok(boostFrames>0&&boostEnded,track.id+' CPU boost starts and ends');
  }
  assert.ok(easyWins<=2,'repeated boosts without steering do not win every course');
});
test('expert lines and drift can win every course while untimed boost loses the same races',()=>{
  for(const track of tracks){
    const expert=drive(track,true,'nova').race;
    assert.equal(expert.place,1,track.id+' can be won through steering/drift/boost inputs');
    assert.ok(drive(track).race.place>1,track.id+' requires more than repeated boost');
    assert.ok(expert.cars.slice(1).some(c=>c.padCharges>0),track.id+' rivals collect real charging pads');
    assert.ok(expert.cars.slice(1).some(c=>c.driftExits>0),track.id+' rivals use corner-exit kicks');
  }
});
test('ten arcade profiles differ in measured acceleration, steering and boost endurance',()=>{
  assert.equal(vehicleSpecs.length,10);
  const signatures=new Set(vehicleSpecs.map(s=>[s.topSpeed,s.acceleration,s.grip,s.boostDrain].join(':')));
  assert.equal(signatures.size,10,'every car has its own driving profile');
  // A flat isolated fixture measures actual input response without traffic or pad pickups.
  const straight={length:10000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:0,slope:0,y:0});}};
  const stats=Object.fromEntries(vehicleSpecs.map(spec=>{
    const r=createRace(straight,spec);r.cars.slice(1).forEach(c=>c.distance=-1000);
    for(let f=0;f<60;f++)r.step(1/60,{});
    const speed=r.cars[0].speed;
    for(let f=0;f<60;f++)r.step(1/60,{boost:true});
    return [spec.id,{speed,left:r.boostLeft}];
  }));
  assert.ok(stats['ioniq-5-n'].speed>stats.cybertruck.speed+5,'corner hatch reaccelerates faster than heavy truck');
  assert.ok(stats.cybertruck.left>stats.raptor.left+.2,'truck boost lasts materially longer than the power prototype');
  assert.ok(vehicleSpecs.find(s=>s.id==='raptor').topSpeed>vehicleSpecs.find(s=>s.id==='nova').topSpeed+8,'speed and grip classes trade top speed');
});
test('road opponents use the actual models visible on their grid',()=>{
  const roster=vehicleSpecs.filter(s=>s.cosmetic),start=roster.findIndex(s=>s.id==='model-y');
  const r=createRace(tracks[0],roster[start]);
  assert.deepEqual(r.cars.map(c=>c.vehicleId),Array.from({length:5},(_,i)=>roster[(start+i)%roster.length].id));
  const straight={length:10000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:0,slope:0,y:0});}};
  const grid=createRace(straight,roster[start]);
  for(let f=0;f<60;f++)grid.step(1/60,{});
  const truck=grid.cars.find(c=>c.vehicleId==='cybertruck'),hatch=grid.cars.find(c=>c.vehicleId==='ioniq-5-n');
  assert.ok(hatch.speed>truck.speed+6,'CPU models retain their different launch acceleration');
});
test('hands-off steering keeps the chosen line and corner drifting preserves more pace',()=>{
  const flat={length:10000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:0,slope:0,y:0});}};
  const spec=vehicleSpecs[0],r=createRace(flat,spec),p=r.cars[0];
  p.lane=3;p.speed=34;r.cars.slice(1).forEach(c=>c.distance=-1000);
  for(let f=0;f<60;f++)r.step(1/60,{});
  assert.ok(p.lane>2.5&&p.lane<3,'releasing steering no longer pulls the car quickly back to center');
  const corner={...flat,sample(d,out={}){return Object.assign(out,{curve:.02,slope:0,y:0});}};
  const coast=createRace(corner,spec),slide=createRace(corner,spec);
  for(const race of [coast,slide]){race.cars[0].speed=40;race.cars.slice(1).forEach(c=>c.distance=-1000);}
  for(let f=0;f<30;f++){coast.step(1/60,{});slide.step(1/60,{steer:-.5,brake:true});}
  assert.ok(coast.cars[0].lane>1,'unsteered fast corner pushes the car outward');
  assert.ok(slide.drifting&&slide.cars[0].speed>coast.cars[0].speed+2,'active drift earns corner speed instead of automatic corner help');
});
test('holding boost against a curved outer rail cannot act as automatic cornering',()=>{
  const corner={length:10000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:.04,slope:0,y:0});}};
  const spec=vehicleSpecs.find(s=>s.id==='cybertruck'),r=createRace(corner,spec),p=r.cars[0];
  p.lane=corner.halfWidth-2.35*.52;p.speed=spec.topSpeed;
  r.cars.slice(1).forEach(c=>c.distance=-1000);let hits=0;
  for(let f=0;f<120;f++){r.step(1/60,{boost:true});if(r.events.includes('wall'))hits++;}
  assert.ok(p.speed<spec.cruiseSpeed*.9,'sustained rail friction beats full turbo');
  assert.equal(hits,1,'continuous scraping does not spam impact events');
  for(let f=0;f<30;f++)r.step(1/60,{steer:-1,brake:true});
  assert.ok(p.lane<corner.halfWidth-2,'steer/drift away from the rail recovers control');
});
test('new courses have distinct routes, bounded grade and a genuine foundry drop',()=>{
  assert.equal(tracks.length,7);
  for(const id of ['windway','foundry']){
    const t=tracks.find(t=>t.id===id);assert.ok(t&&t.length>500&&t.pads.length>=3);
    for(let d=0;d<t.length;d+=2){const p=t.sample(d);assert.ok(Number.isFinite(p.curve)&&Math.abs(p.slope)<1.2,id+' finite driveable grade');}
  }
  const t=tracks.find(t=>t.id==='foundry'),r=createRace(t,vehicleSpecs[0]),p=r.cars[0],gap=t.gaps[0];
  assert.ok(gap.end>gap.start&&gap.drop>=15,'authored road cut');p.distance=gap.start-.2;p.speed=34;
  r.step(1/60,{});assert.ok(p.airborne&&p.air>0);
  for(let f=0;f<300&&p.airborne;f++)r.step(1/60,{});
  assert.ok(!p.airborne&&p.air===0,'real drop returns to the catch road');
});
test('clean corner drift preserves pace and rewards release while straight braking slows',()=>{
  const track=tracks.find(t=>t.id==='redrock'),spec=vehicleSpecs.find(v=>v.id==='model-3');
  let distance=0;
  while(distance<track.length){const bend=Math.abs(track.sample(distance).curve);if(bend>.01&&bend<.025)break;distance+=1;}
  assert.ok(distance<track.length,'real test corner exists');
  const race=createRace(track,spec),p=race.cars[0];
  p.distance=distance;p.speed=spec.cruiseSpeed;race.boost=.2;
  race.cars.slice(1).forEach(c=>{c.distance=distance-100;});
  const steer=-Math.sign(track.sample(distance).curve)*.4;
  for(let i=0;i<30;i++)race.step(1/60,{steer,brake:true});
  assert.ok(race.drifting&&race.driftPower>0,'brake and steering charge a slide');
  assert.ok(race.boost>.39,'boost visibly refills while drift is held, before release');
  assert.ok(p.speed>spec.cruiseSpeed*.85,'drift does not crawl');
  const speed=p.speed,charge=race.boost;
  race.step(1/60,{});
  assert.ok(race.events.includes('drift')&&p.speed>speed+4&&race.boost>charge,'clean release awards exit speed and charge');
  const straight=createRace(track,spec),s=straight.cars[0];s.distance=distance;s.speed=spec.cruiseSpeed;
  straight.cars.slice(1).forEach(c=>{c.distance=distance-100;});
  for(let i=0;i<30;i++)straight.step(1/60,{brake:true});
  assert.ok(!straight.drifting&&s.speed<spec.cruiseSpeed*.8,'brake alone still slows');
});
test('short boost taps and Shift cannot make a straight drift or recharge extra',()=>{
  const spec=vehicleSpecs.find(car=>car.id==='model-3');
  const flat={length:10000,halfWidth:7.5,pads:[],gaps:[],
    sample(_distance,out={}){return Object.assign(out,{curve:0,y:0});}};
  for(const official of [false,true]){
    const coasting=createRace(flat,spec,{official});
    const braking=createRace(flat,spec,{official});
    const weaving=createRace(flat,spec,{official});
    for(const race of [coasting,braking,weaving]){
      race.cars[0].speed=spec.cruiseSpeed;
      race.boost=.2;race.items=0;
      race.cars.slice(1).forEach(car=>{car.distance=-3000;});
    }
    for(let frame=0;frame<600;frame++){
      const boost=frame%46>=36;
      coasting.step(1/60,{boost});
      braking.step(1/60,{boost,brake:!boost});
      weaving.step(1/60,{boost,brake:!boost,steer:boost?0:frame%92<46?1:-1});
      assert.ok(!weaving.drifting&&!weaving.events.includes('drift'),'flat steering plus brake gives no exit kick');
    }
    const earned=race=>race.boost+race.items+race.boostLeft;
    assert.ok(earned(braking)<=earned(coasting)+1,'applying only Shift cannot improve recharge');
    assert.ok(earned(weaving)<=earned(coasting)+1,'adding straight steering cannot improve recharge');
    assert.ok(weaving.cars[0].distance+60<coasting.cars[0].distance,'straight brake input slows the car');
  }
});
test('continuous roads keep tires down while genuine course gaps still launch',()=>{
  const course=tracks.find(t=>t.id==='sunset'),race=createRace(course,vehicleSpecs[0]),p=race.cars[0];
  const ramp=course.ramps[0];p.distance=ramp.start+ramp.length/2-34/60;p.speed=34;
  race.cars.slice(1).forEach(c=>{c.distance=p.distance-100;});race.step(1/60,{});
  assert.equal(p.air,0);assert.equal(p.airborne,false);
  const summit=tracks.find(t=>t.id==='summit'),jump=createRace(summit,vehicleSpecs[0]),car=jump.cars[0];
  car.distance=summit.gaps[0].start-.2;car.speed=34;jump.step(1/60,{});
  assert.ok(car.flight&&car.airborne&&car.air>0,'22m gap remains a genuine jump');
});
test('rival turbo scales with the selected power car and spends a bounded reserve',()=>{
  const race=createRace(tracks[0],vehicleSpecs.find(v=>v.id==='raptor'));let peak=0,spent=false;
  for(let i=0;i<1200;i++){
    race.step(1/60,{});
    race.cars.slice(1).forEach(c=>{peak=Math.max(peak,c.speed);spent ||= c.boostReserve<.2;assert.ok(c.boostReserve>=0&&c.boostReserve<=1);});
  }
  assert.ok(peak>57&&peak<63,'power car does not get free 62 versus 51 m/s superiority');
  assert.ok(spent,'rivals spend actual fuel');
});
test('rail scraping and reset cannot retain a drift reward or CPU boost state',()=>{
  const track=tracks[0],race=createRace(track,vehicleSpecs[0]),p=race.cars[0];
  p.speed=34;p.lane=track.halfWidth-2.35*.52;
  for(let i=0;i<45;i++)race.step(1/60,{steer:1,brake:true});
  race.step(1/60,{});
  assert.ok(!race.events.includes('drift'),'wall sliding gives no drift exit reward');
  race.reset();
  assert.ok(!race.drifting&&!race.boosting&&race.driftPower===0&&race.time===0);
  assert.ok(race.cars.every(c=>!c.boosting&&c.speed===0),'restart clears held turbo and motion');
});
test('CPU level changes only the normal race rivals and keeps normal identical to the default',()=>{
  const track=tracks.find(t=>t.id==='sunset'),spec=vehicleSpecs[0];
  const finish=level=>{
    const race=createRace(track,spec,level?{level}:{});
    for(let frame=0;frame<60*90&&!race.cars.slice(1).every(c=>c.finished);frame++)race.step(1/60,{steer:0,brake:false,boost:false});
    const rivals=race.cars.slice(1);
    assert.ok(rivals.every(c=>c.finished),`${level} rivals finish`);
    return {race,mean:rivals.reduce((sum,c)=>sum+c.time,0)/rivals.length};
  };
  const plain=finish(null),easy=finish('easy'),normal=finish('normal'),hard=finish('hard');
  assert.deepEqual(normal.race.cars.map(c=>c.time),plain.race.cars.map(c=>c.time));
  assert.equal(normal.race.level,'normal');
  assert.ok(easy.mean>normal.mean+4,`easy ${easy.mean} vs normal ${normal.mean}`);
  assert.ok(hard.mean<normal.mean-2,`hard ${hard.mean} vs normal ${normal.mean}`);
  for(const mode of [{practice:true},{official:true}]){
    const race=createRace(track,spec,{...mode,level:'hard'});
    assert.equal(race.level,null);
    assert.equal(race.cars.length,1);
  }
});
test('wet and snowy roads push a car wider in the same corner, but official rounds stay dry',()=>{
  const frost=tracks.find(t=>t.id==='frost'),spec=vehicleSpecs.find(v=>v.id==='model-3');
  const original=spec.grip;
  function slide(grip){
    const race=createRace(frost,spec,{grip,practice:true}),car=race.cars[0];
    // A medium bend at a moderate speed keeps both cars below the slide cap.
    let distance=0;
    for(let d=0;d<frost.length;d+=2){const c=Math.abs(frost.sample(d).curve);if(c>.012&&c<.02){distance=d;break;}}
    car.distance=distance-4;car.speed=22;car.lane=0;
    let lateral=0;
    for(let i=0;i<30;i++){race.step(1/60,{});lateral=Math.max(lateral,Math.abs(car.lateralSpeed));}
    return {race,lateral};
  }
  const dry=slide(1),snow=slide(frost.weather.grip);
  assert.equal(dry.race.grip,1);
  assert.equal(snow.race.grip,frost.weather.grip);
  assert.ok(snow.lateral>dry.lateral*1.1,`snow slides wider (${snow.lateral.toFixed(2)} vs ${dry.lateral.toFixed(2)})`);
  assert.equal(spec.grip,original,'garage stats are not changed by weather');
  assert.equal(createRace(frost,spec,{official:true,grip:.5}).grip,1,'weekly official rounds ignore weather');
});
test('a full gauge becomes one stored item, and one press spends exactly one',()=>{
  const flat={length:100000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:0,slope:0,y:0});}};
  const spec=vehicleSpecs.find(s=>s.id==='model-3');
  const r=createRace(flat,spec,{practice:true});
  assert.equal(r.items,1,'the first item is ready on the grid');
  let earned=0;
  for(let f=0;f<60*40;f++){r.step(1/60,{});if(r.events.includes('item'))earned++;}
  assert.equal(earned,1);
  assert.equal(r.items,r.itemLimit,'slots stay bounded');
  assert.equal(r.boost,1,'a spare gauge waits for a free slot instead of being lost');

  r.step(1/60,{boost:true});
  assert.ok(r.boosting&&r.events.includes('boost'));
  assert.ok(r.events.includes('item')&&r.items===2&&r.boost===0,'the waiting gauge fills the freed slot');
  let active=1;
  // Holding the key, or letting go, neither stops the item nor spends another.
  for(let f=0;f<60*8&&r.boosting;f++){r.step(1/60,{boost:f<30});active++;}
  assert.ok(Math.abs(active/60-1/spec.boostDrain)<.05,'the item runs for the advertised time');
  assert.equal(r.items,2);
  assert.ok(r.cars[0].speed>spec.cruiseSpeed+10);
});
test('braking saves the rest of an item, chaining extends it, and an early press is remembered',()=>{
  const flat={length:100000,halfWidth:8,pads:[],gaps:[],sample(d,out={}){return Object.assign(out,{curve:0,slope:0,y:0});}};
  const r=createRace(flat,vehicleSpecs[0],{practice:true});
  r.items=2;
  r.step(1/60,{boost:true});
  const left=r.boostLeft;
  for(let f=0;f<30;f++){r.step(1/60,{brake:true});assert.ok(!r.boosting);}
  assert.equal(r.boostLeft,left);
  r.step(1/60,{});
  assert.ok(r.boosting,'the item resumes by itself');
  r.step(1/60,{boost:true});
  assert.ok(r.items===0&&r.boostLeft>1.8,'a second item is added to the first');
  while(r.boosting)r.step(1/60,{});
  r.items=0;r.boost=.99;
  r.step(1/60,{boost:true});
  assert.ok(!r.boosting);
  for(let f=0;f<15;f++)r.step(1/60,{});
  assert.ok(r.boosting,'a press just before the gauge fills still fires');
  r.reset();
  assert.ok(!r.boosting&&r.items===1&&r.boost===0&&r.boostLeft===0);
  for(let f=0;f<60;f++)r.step(1/60,{});
  assert.ok(!r.boosting,'a restart forgets earlier presses');
});
