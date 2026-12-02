import * as T from './vendor/three.module.min.js';

// Batch by primitive, with a per-instance finish for painted steel, glazing and masonry.
function yard(scene) {
  const groups = new Map();
  const shapes = {
    box: new T.BoxGeometry(), tube: new T.CylinderGeometry(1,1,1,12),
    taper: new T.CylinderGeometry(.72,1,1,12), hull: new T.CylinderGeometry(1,.64,1,10),
    leaf: palmLeaf()
  };
  const up = new T.Vector3(0,1,0);
  function part(type,color,x,y,z,w,h,d,rotation) {
    if (!groups.has(type)) groups.set(type,[]);
    const q = rotation?.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...(rotation || [0,0,0])));
    groups.get(type).push([new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)),color]);
  }
  function beam(color,a,b,width,depth=width,type='box') {
    const start=new T.Vector3(...a), end=new T.Vector3(...b);
    const vector=end.clone().sub(start),mid=start.lerp(end,.5);
    part(type,color,mid.x,mid.y,mid.z,width,vector.length(),depth,new T.Quaternion().setFromUnitVectors(up,vector.normalize()));
  }
  function bake() {
    for(const [type,items] of groups) {
      const lamps=type==='light';
      const mesh=new T.InstancedMesh(shapes[type] || shapes.box, lamps ? new T.MeshBasicMaterial({color:0xffffff}) : new T.MeshStandardMaterial({color:0xffffff,roughness:.77,side:type==='leaf'?T.DoubleSide:T.FrontSide}),items.length);
      items.forEach(([m,color],index)=>{mesh.setMatrixAt(index,m);mesh.setColorAt(index,new T.Color(color));});
      mesh.userData.distant=true;
      if(lamps) mesh.userData.reflectOnRoad=true;
      scene.add(mesh);
    }
  }
  return {part,beam,bake};
}
const iron=0x39434a,cream=0xe7d7bb,amber=0xeaa83b,lamp=0xffce82,teal=0x28717c;
function shed(k,x,y,z,w,h,d) {
  const {part}=k;
  part('box',0x77858a,x,y+h/2,z,w,h,d);
  for(const side of [-1,1]) {
    part('box',0x3f515b,x,y+h+.4,z+side*d*.25,w+.7,.34,d*.54,[side*.17,0,0]);
    for(let dx=-w*.36;dx<w*.49;dx+=3.2){
      part('box',iron,x+dx,y+h*.57,z+side*d*.506,2.5,h*.58,.17);
      part('light',lamp,x+dx,y+h*.69,z+side*d*.52,2.2,.44,.15);
    }
  }
}
function offshorePlatform(k,x,z,deck,storey) {
  const {part,beam}=k;
  for(const dx of [-5,5])for(const dz of [-4,4]){
    part('tube',iron,x+dx,(deck-9)/2,z+dz,.87,deck+9,.87);
    part('tube',amber,x+dx,deck-2.5,z+dz,.9,1,.9);
    beam(iron,[x+dx,-2,z+dz],[x-dx,deck-1,z+dz],.34);
  }
  part('box',0xbc9670,x,deck,z,13,.9,11);
  for(const side of [-1,1]){
    part('box',amber,x,deck+1.8,z+side*5.3,13,.13,.15);
    part('box',amber,x+side*6.3,deck+1.8,z,.14,.13,10.5);
    for(let a=-6;a<7;a+=3)part('box',iron,x+a,deck+1,z+side*5.3,.10,1.75,.1);
  }
  if(storey)shed(k,x,deck+.46,z,8.6,4.5,6.4);
}
function steelworks(k) {
  const {part,beam}=k, rust=0xa15e42;
  // Second furnace battery faces the upper jump, behind the western perimeter.
  const x=-173,z=-55;
  part('box',0x564d4a,x,3,z,47,9,35);
  part('hull',rust,x,31,z,10,24,10);
  part('taper',0x884a38,x,50,z,9,16,9);
  for(const dx of [-10,10])for(const dz of [-9,9]){
    part('box',iron,x+dx,34,z+dz,1.25,61,1.25);
    for(let y=13;y<60;y+=10){
      beam(iron,[x+dx,y,z+dz],[x-dx,y+9,z+dz],.64);
      part('box',0xc69157,x,y,z+dz,21,.7,.8);
    }
  }
  for(const y of [16,28,40,52,63]){
    part('tube',0x596268,x,y,z,11,.65,11);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
      beam(amber,[x+11*Math.cos(a),y+1.7,z+11*Math.sin(a)],[x+11*Math.cos(b),y+1.7,z+11*Math.sin(b)],.20);
      part('box',amber,x+11*Math.cos(a),y+.9,z+11*Math.sin(a),.14,1.8,.14);
    }
    part('light',0xffa449,x+9.7,y+2,z,1.1,1.9,3.1);
  }
  for(const dx of [-5,5]){
    beam(0x87513d,[x+dx,54,z+3],[x+dx,67,z+4],1.4,1.4,'tube');
    beam(iron,[x+dx,67,z+4],[x+dx,67,z+13],1.4,1.4,'tube');
    beam(0x925942,[x+dx,67,z+13],[x+dx,38,z+19],1.4,1.4,'tube');
    part('light',0xff9947,x+dx,33,z+9.2,2.6,1.45,.45);
  }
  for(const [dx,dz,h] of [[-6,-39,75],[8,-48,69],[-19,32,72],[-44,69,68]]){
    part('taper',0xb6a495,x+dx,h/2-1,z+dz,2.8,h,2.8);
    for(let y=h*.46;y<h;y+=8)part('tube',rust,x+dx,y,z+dz,2.4,3,2.4);
    part('tube',iron,x+dx,h-1,z+dz,2.38,1.3,2.38);
  }
  // Enclosed ore conveyor with triangulated outer rails.
  for(const side of [-1,1]){
    const a=[x+7,57,z+side*2.4],b=[x+27,18,z+59+side*2.4];
    beam(iron,a,b,1.1);
    beam(iron,[a[0],a[1]+3,a[2]],[b[0],b[1]+3,b[2]],.62);
    for(let j=0;j<12;j++) {
      const p=t=>a.map((v,i)=>v+(b[i]-v)*t);
      const l=p(j/12),r=p((j+1)/12);(j%2?l:r)[1]+=3;
      beam(0x8e7759,l,r,.4);
    }
  }
  for(const [dx,dz] of [[14,37],[-11,-15]]) {
    part('tube',0xb39c7d,x+dx,12,z+dz,11,25,11);
    for(let y=3;y<25;y+=6)part('tube',rust,x+dx,y,z+dz,11.12,.48,11.12);
    part('hull',iron,x+dx,25,z+dz,11.2,1.3,11.2);
  }
  // A row of lit inspection bays makes the underside of the furnace legible from the drop.
  for (const dx of [-8, -4, 0, 4, 8]) {
    part('box',iron,x+dx,43.4,z+10.5,3.65,3.35,.8);
    part('light',0xffa74e,x+dx,43.7,z+10.96,2.52,1.42,.2);
    part('box',0xa3694d,x+dx,42.9,z+11.2,3.78,.58,1.12);
  }
  beam(amber,[x-11,41.6,z+12],[x+11,41.6,z+12],.18);
}
function quarry(k) {
  const {part,beam}=k,x=55,z=70,y=8;
  part('box',0xc9976f,x,y-.25,z,24,.7,13);
  shed(k,x+3,y,z+2,11,4.8,6);
  part('box',0x556a6e,x+3,y+3.18,z-1.9,10.9,.23,1.9,[.12,0,0]);
  for (const edge of [-1,1]) {
    part('box',iron,x+3+edge*4.7,y+1.55,z-2.4,.21,3.15,.25);
    part('light',lamp,x+3+edge*3.4,y+2.97,z-2.7,.48,.14,.25);
  }
  const dx=x-5,dz=z-3;
  part('box',amber,dx,y+1.1,dz,4.2,1.25,2.3);
  part('box',0x303e44,dx-.35,y+2.3,dz,1.8,1.5,1.9);
  part('box',amber,dx-.35,y+3.12,dz,2.05,.22,2.1);
  for(const a of [-1.28,1.28])for(const side of [-1,1])part('tube',iron,dx+a,y+.67,dz+side*1.15,.68,.5,.68,[Math.PI/2,0,0]);
  beam(amber,[dx+1,y+1,dz],[dx+3.4,y+1.7,dz],.44);
  part('box',iron,dx+3.8,y+.7,dz,1.2,.76,2.8,[0,0,-.2]);
  for(let i=0;i<9;i++)part('box',i%2?0xc7ab8d:0xd5b99b,x-9+(i%3)*2.6,y+.67+Math.floor(i/6)*1.32,z+Math.floor(i%6/3)*2.5,2.48,1.3,2.35);
}
function shipping(k){
  const {part,beam}=k,x=50,z=157;
  // Ship-to-shore gantry on the outer quay. Its open portal frames the working berth.
  for(const cx of [128,149]){
    const cz=104,paint=0x36777d;
    for(const side of [-1,1]){
      const px=cx+side*3.5;
      for(const foot of [-1,1]){
        beam(paint,[px,-6,cz+foot*7],[px,17,cz+foot*3.2],.87);
        part('box',iron,px,-5.9,cz+foot*7,1.5,1.2,2.7);
      }
      beam(paint,[px,16,cz-11],[px,16,cz+19],.73);
      beam(paint,[px,16,cz-4],[px,26,cz],.52);
      for(const dz of [-11,8,18])beam(iron,[px,25.7,cz],[px,16.4,cz+dz],.19);
    }
    part('box',paint,cx,16,cz,7.7,1.1,8);
    part('box',cream,cx,17.8,cz-5,4.9,2,4);
    for(const dx of [-1.7,1.7])part('box',iron,cx+dx,11,cz+14,.12,10,.12);
    part('box',amber,cx,6,cz+14,4.5,.49,1.5);
  }
  part('hull',0x293f50,x,-4,z,34,7,7.6,[0,.22,0]);
  part('hull',0xad593b,x,-6.2,z,32.8,2.5,7.25,[0,.22,0]);
  for(let row=0;row<2;row++)for(let i=0;i<6;i++){
    const dx=-16+i*5;
    part('box',[0x985d48,0x466878,0xb18854][(i+row)%3],x+dx,1.6+row*2.4,z-dx*.22,4.8,2.34,6.2,[0,.22,0]);
  }
  part('box',cream,x-23,3,z+5,6.4,7,7);
  part('box',iron,x-23,6.2,z+5,7.1,1,7.7);
  part('tube',0x945037,x-27,6.8,z+5,1.45,7,1.45);
  for(const dockX of [35,48,61,74,87,100]){
    part('tube',0x425158,dockX,-.02,111.35,.12,1.1,.12);
    part('hull',amber,dockX,.48,111.35,.31,.27,.30);
  }
}


function palmLeaf() {
  const vertices=[];
  // Paired swept leaflets leave real gaps in each arching frond.
  const stem=t=>[t,.30*Math.sin(t*Math.PI)-.24*t*t,0];
  for(let i=0;i<13;i++) {
    const t=i/13,a=stem(t),b=stem((i+1)/13);
    const spread=.11*Math.sin(Math.PI*(t+.035))+.016;
    for(const side of [-1,1]){
      vertices.push(...a,b[0],b[1],side*.012,t+.16,a[1]-.085,side*spread);
      vertices.push(...a,...b,t+.14,a[1]-.042,side*spread*.75);
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return g;
}
function promenade(k) {
  const {part,beam}=k;
  for(const [x,z,w] of [[48,60,34],[85,62,32]]) {
    part('box',0xdbc5ac,x,-.75,z,w,.85,7.8);
    for(let dx=-w/2+2;dx<w/2;dx+=6)for(const dz of [-3,3])part('tube',iron,x+dx,-4.6,z+dz,.34,7.1,.34);
    for(let dx=-w/2+1.4;dx<w/2-1;dx+=2.7){
      part('box',0x9c8270,x+dx,-.305,z,.027,.028,7.35);
      part('tube',iron,x+dx,.18,z+3.55,.064,.80,.064);
    }
    part('box',iron,x,.54,z+3.55,w-.6,.10,.12);
    for(let dx=-w/2+3;dx<w/2;dx+=8){
      const px=x+dx,pz=z-2,h=9.6+2.5*Math.sin(px*1.6),lean=.55*Math.sin(px);
      part('hull',0xc8ada0,px,.11,pz,.98,.87,.98);
      beam(0x88654c,[px,.5,pz],[px+lean,h*.66,pz+.3],.32,.32,'taper');
      beam(0x966e4d,[px+lean,h*.66,pz+.3],[px+lean+.46,h,pz+.55],.25,.25,'taper');
      for(let j=0;j<18;j++){
        const angle=j*2.4+px,s=3.2+(j%4)*.48;
        part('leaf',j%3?0x405c35:0x707d43,px+lean+.46,h,pz+.55,s,s,s,[0,angle,j%2?.35:.06]);
      }
      part('tube',iron,px+2.4,2.0,z-3.2,.095,4.6,.095);
      part('hull',iron,px+2.4,4.44,z-3.2,.47,.29,.47);
      part('light',lamp,px+2.4,4.10,z-3.2,.45,.53,.45);
      part('hull',iron,px+2.4,3.81,z-3.2,.28,.12,.28);
      for(let f=0;f<9;f++){
        const angle=f*2.4, fx=px+.7*Math.cos(angle), fz=pz+.7*Math.sin(angle);
        part('hull',0x50673e,fx,.57,fz,.26,.31,.25);
        part('hull',f%3?0xdd5842:0xe9ac52,fx,.77,fz,.14,.16,.15);
      }
    }
  }
  // The two-storey cafes overlook the landward side of the boardwalk.
  for(const [x,z] of [[45,64],[56,64],[83,66],[94,66]]){
    part('box',0x876953,x,2.85,z+2,10.7,6.25,4.6);
    part('box',0x48565b,x,6.04,z+2,11.1,.25,5.1);
    for(let bay=-2;bay<=2;bay++){
      const bx=x+bay*2;
      part('box',0x433d39,bx,1.23,z-.36,1.91,2.69,.12);
      part('light',bay%2?0xe9ab65:0xf1bf7c,bx,1.67,z-.45,1.66,1.45,.07);
      part('box',0x3d4a52,bx,4.69,z-.36,1.89,1.88,.12);
      part('light',bay%3?0xc98f63:0xf4cf96,bx+.23,4.61,z-.45,1.06,1.41,.07);
      part('box',0x5d4940,bx+.22,4.61,z-.51,.09,1.49,.07);
    }
    for(let stripe=0;stripe<24;stripe++){
      const bx=x-5.06+stripe*.44, cloth=stripe%2?0xe7d7b4:0xb84239;
      part('box',cloth,bx,2.86,z-1.31,.44,.12,2.1,[-.27,0,0]);
      part('box',cloth,bx,2.46,z-2.31,.44,.32,.09);
    }
    for(const dx of [-3.4,0,3.4]){
      part('tube',0xb77c54,x+dx,.72,z-2.67,.52,.11,.52);
      part('tube',iron,x+dx,.32,z-2.67,.075,.71,.075);
    }
  }
  part('box',cream,68,4.1,65,14,.38,8.4);
  for(const x of [62,66,70,74])for(const z of [61.6,68.4])part('tube',cream,x,1.8,z,.23,4.4,.23);
  // The pavilion's rolling shades cast a repeated scalloped edge along the pier.
  for(let x=61.5;x<75;x+=1.3){
    part('box',Math.round((x-61.5)/1.3)%2?cream:0xd09566,x,3.96,60.7,1.29,.14,1.42,[.18,0,0]);
  }
  for(const [x,z,s] of [[67,10,1],[83,0,.88],[100,19,1.16]]){
    part('hull',cream,x,-6.65,z,6.6*s,1.7*s,2.3*s,[0,-.23,0]);
    part('hull',0xe7dccd,x-.25*s,-5.46,z,3.8*s,1.1*s,1.75*s,[0,-.23,0]);
    part('box',0x314955,x-.5*s,-4.76,z,3.7*s,.55*s,2.3*s,[0,-.23,0]);
    part('box',cream,x-.5*s,-4.35,z,4.16*s,.19*s,2.7*s,[0,-.23,0]);
  }
}
function summitStation(k,course){
  const p=course.point(course.gaps[0].start-4,-course.halfWidth-4.5);
  const {part,beam}=k,{x,y,z}=p;
  part('box',0x86827a,x,y-2.8,z,4.6,5.5,3.8);
  part('box',0xddd9cd,x,y+.66,z,1.55,1.5,1.2);
  part('tube',iron,x,y+3.5,z,.09,6.6,.09);
  beam(iron,[x,y+6.6,z],[x+1,y+6.6,z],.1);
  for(let i=0;i<5;i++)beam(i%2?cream:0xe67536,[x+1+i*.5,y+6.6-i*.10,z],[x+1+(i+1)*.5,y+6.6-(i+1)*.1,z],.38-i*.055,.38-i*.055,'tube');
  part('box',iron,x-.7,y+1.1,z+.6,.16,2.2,.16);
  part('box',0x325572,x-.7,y+2.28,z+.6,1.9,.13,1.25,[.46,0,0]);
  part('light',lamp,x,y+1.46,z,.30,.18,.42);
}
function hydraulicWorks(k) {
  const {part,beam}=k;
  // Spillway bays and intake towers on the opposite shore of the reservoir.
  for(let i=0;i<7;i++){
    const x=65+i*3.7,z=100;
    part('box',0x84939a,x,-1.1,z,3.62,12.6,8);
    part('box',0xb4c5c7,x,1.6,z-4.5,.85,14.5,4.2,[-.15,0,0]);
    part('box',0x4b616b,x+1.75,3.5,z-4,2.68,5.9,.6);
    for (const offset of [-.72,0,.72]) {
      part('box',0x748992,x+1.75+offset,3.5,z-4.34,.08,5.76,.10);
    }
    part('box',cream,x,8.7,z-4,1.38,.34,4.4);
    part('box',amber,x+1.8,7.3,z-5.3,3.7,.14,.13);
  }
  for(const x of [-28,-4,20]){
    for(const side of [-1,1]){
      part('box',0xb9c7cd,x+side*3.9,12.6,80.5,.66,8.3,.67);
      part('box',cream,x+side*3.9,16.85,80.5,1.04,.32,1.02);
    }
    for(let j=0;j<4;j++){
      part('box',0x485b68,x-2.25+j*1.5,15.05,80.44,1.28,1.34,.15);
      part('light',0xd9b46b,x-2.25+j*1.5,15.38,80.33,1.03,.32,.12);
    }
    for(const dz of [-4,4]){
      part('box',amber,x,19.43,85+dz,9,.14,.13);
      for(const dx of [-4,0,4])part('box',amber,x+dx,18.89,85+dz,.12,1.15,.12);
    }
    for(let j=0;j<12;j++){
      const h=.34+1.05*(.5+.5*Math.sin(j*3.85+x));
      part('taper',0xc6dfeb,x-4+j*.72,17.08-h*.5,80.23,.085,h,.085,[Math.PI,0,0]);
    }
    for(const dz of [-1.7,1.7]){
      beam(0x798b92,[x-4.25,8.3,85+dz],[x-4.25,13.2,85+dz],.27,.27,'tube');
      beam(0x798b92,[x-4.25,13.2,85+dz],[x-4.25,13.8,85+dz+.65],.27,.27,'tube');
    }
    part('light',lamp,x-4.1,15.55,84,.18,.31,.61);
  }
}
function marinaLights(k) {
  const {part}=k;
  for(let x=-23;x<212;x+=7){
    const z=119+3*Math.sin(x*.06);
    part('box',0x796a63,x,-2.1,z,7,.8,3.1);
    part('box',0x3c4755,x-.8,-2.9,z-1.6,.42,1.65,.58);
    part('light',x%3?lamp:0xbad8df,x,-1.45,z-1.5,.48,.31,.26);
  }
}

export function courseScenery(scene,course){
  const k=yard(scene);
  if(course.official)shipping(k);
  else if(course.id==='sunset')promenade(k);
  else if(course.id==='summit')summitStation(k,course);
  else if(course.id==='frost')hydraulicWorks(k);
  else if(course.id==='metro')marinaLights(k);
  else if(course.id==='foundry')steelworks(k);
  else if(course.id==='redrock')quarry(k);
  else if(course.id==='windway'){
    offshorePlatform(k,190,-16,15,true);
    for(const dx of [-4,4]){
      k.part('tube',cream,190+dx,22,-16,.19,6,.19);
      k.part('light',lamp,190+dx,25,-16,.40,.39,.40);
    }
    for(let dz=-3;dz<=3;dz+=2){
      k.part('tube',0x798c94,195.1,18.5,-16+dz,.40,4.2,.40);
      k.part('hull',iron,195.1,20.7,-16+dz,.62,.4,.62);
    }
    offshorePlatform(k,268,-107,8,false);
    offshorePlatform(k,294,-139,8,false);
  }
  k.bake();
}
