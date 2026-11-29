import * as T from './vendor/three.module.min.js';

// The opening straight runs east between two service aprons. Beyond them the
// elevated circuit crosses an open tidal basin and the container terminal.
export function portTerminal(scene, {block, grain, surface}) {
  const cement = surface(0x929299), coping = surface(0xb8aba1);
  cement.map = grain('concrete-grain');
  const iron = surface(0x414852), teal = surface(0x336375), ochre = surface(0xaa783d);
  const rust = surface(0x93482e), blue = surface(0x45677b), shadow = surface(0x35343c);
  const lamp = new T.MeshBasicMaterial({color:0xffce88});
  const stripe = surface(0xc9a572);
  function apron(x,z,width,depth,y=-.62) {
    block(scene,cement,x,(y-8)/2,z,width,y+8,depth);
    for(const side of [-1,1]){
      block(scene,coping,x,y+.09,z+side*(depth/2-.23),width,.22,.46);
      for(let dx=-width/2+2;dx<width/2;dx+=5){
        block(scene,shadow,x+dx,y-.95,z+side*depth/2,.43,1.75,.32);
      }
    }
    for(let dx=-width/2+2;dx<width/2;dx+=5){
      block(scene,stripe,x+dx,y+.035,z,.085,.05,depth-1.5);
    }
  }
  function cargo(x,z,y,paint) {
    block(scene,paint,x,y+1.28,z,6.08,2.56,2.44);
    for(const side of [-1,1]){
      for(let dx=-2.8;dx<=2.8;dx+=.38)
        block(scene,paint,x+dx,y+1.28,z+side*1.22,.10,2.38,.12);
      block(scene,iron,x+side*3.04,y+1.28,z,.065,.065,2.39);
      for(const dz of [-.55,.55])block(scene,coping,x+side*3.06,y+1.28,z+dz,.06,2.27,.05);
    }
  }
  // Each repeat is one fabricated workshop bay. Bake the siding, glazing
  // and shutter slats together so they still resolve between the steel posts.
  const facadeCanvas = document.createElement('canvas');
  facadeCanvas.width=256; facadeCanvas.height=256;
  const ctx=facadeCanvas.getContext('2d');
  const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  rect('#716961',0,0,256,256);
  for(let x=0;x<256;x+=7){
    rect('#514e50',x,0,2,256);
    rect('#948477',x+2,0,1,256);
  }
  rect('#39373a',13,21,230,65);
  for(let n=0;n<7;n++){
    const x=18+n*32;
    const pane=ctx.createLinearGradient(0,23,0,79);
    pane.addColorStop(0,'#554f57');pane.addColorStop(.54,'#ab8870');pane.addColorStop(1,n%3?'#f0bb79':'#b88d68');
    rect(pane,x,25,28,52);
    rect('#6a5b56',x,51,28,2);
  }
  rect('#a19280',11,84,234,4);
  rect('#4a4443',38,103,180,148);
  rect('#857b70',44,112,168,138);
  for(let y=115;y<249;y+=6){
    rect('#514d4b',44,y,168,2);
    rect('#af9984',44,y+2,168,1);
  }
  rect('#3c3939',33,101,190,7);
  rect('#edba79',37,106,182,2);
  // Worn kickplates, latch and dusk-lit interior framing survive mipmapping.
  for(const x of [27,221]){
    rect('#322f31',x,104,7,143);
    rect('#ba934f',x+1,159,5,85);
    for(let y=166;y<241;y+=24)rect('#4a403a',x+1,y,5,8);
    rect('#4c4341',x-4,90,15,10);
    rect('#ffca80',x-2,92,11,5);
  }
  rect('#342f31',44,244,168,4);
  rect('#433e3c',119,222,18,5);
  for(let n=0;n<7;n++){
    const x=18+n*32;
    rect('#635950',x+5,60,2,17);
    rect('#ffe1a2',x+7,29,15,2);
  }
  const facade=new T.CanvasTexture(facadeCanvas);
  facade.colorSpace=T.SRGBColorSpace;
  facade.anisotropy=4;
  const siding=surface(0xffffff);
  siding.map=facade;
  function workshop(x,z,side,bays){
    const floor=-.60, height=5.4, depth=6.4, bay=5.2;
    for(let i=0;i<bays;i++){
      const center=x+(i-(bays-1)/2)*bay;
      block(scene,siding,center,floor+height/2,z,bay,height,depth);
      block(scene,iron,center-bay/2,floor+height/2,z+side*depth/2,.13,height,.20);
      block(scene,iron,center,floor+3.35,z+side*3.43,4.35,.14,.65);
      block(scene,lamp,center,floor+3.25,z+side*3.49,1.2,.09,.14);
      for(const dx of [-1.93,1.93]){
        block(scene,ochre,center+dx,floor+.51,z+side*3.75,.23,1.02,.23);
        block(scene,iron,center+dx,floor+.62,z+side*3.75,.24,.21,.24);
      }
    }
    block(scene,iron,x,floor+height+.14,z,bays*bay+.55,.28,depth+.68);
    block(scene,coping,x,floor+height+.32,z,bays*bay+.42,.09,depth+.58);
    block(scene,shadow,x+bay*.56,floor+height+.61,z,2.1,.55,1.25);
  }
  function floodlight(x,z,y,h) {
    block(scene,iron,x,y+h/2,z,.20,h,.20);
    block(scene,iron,x,y+.25,z,.55,.50,.55);
    for(const dz of [-.47,.47]){
      block(scene,iron,x,y+h,z+dz,.59,.34,.72);
      block(scene,lamp,x-.30,y+h-.06,z+dz,.06,.17,.52);
      block(scene,lamp,x-.03,y+h-.18,z+dz,.49,.06,.55);
    }
  }
  function crane(x,z,paint,height) {
    const terminal = new T.Group();
    terminal.position.set(x,-.55,z);
    terminal.rotation.y = -.84;
    scene.add(terminal);
    const beam=(a,b,size,mat=paint)=>{
      const start=new T.Vector3(...a),end=new T.Vector3(...b);
      const middle=start.clone().lerp(end,.5),delta=end.sub(start);
      const piece=block(terminal,mat,middle.x,middle.y,middle.z,size,delta.length(),size);
      piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    };
    for(const zSide of [-2,2]){
      for(const xSide of [-3,3]){
        beam([xSide,0,zSide],[xSide*.76,height*.65,zSide*.75],.41);
        beam([xSide,2,zSide],[-xSide*.76,height*.60,zSide*.75],.20);
      }
      beam([-6,height*.65,zSide*.75],[3,height*.65,zSide*.75],.5);
      const low=[-1,height*.68,zSide*.72],tip=[10,height,zSide*.42];
      beam(low,tip,.28); beam([low[0],low[1]+1.5,low[2]],tip,.23);
      for(let i=0;i<6;i++){
        const along=t=>[low[0]+(tip[0]-low[0])*t,low[1]+(tip[1]-low[1])*t+(i%2===0?1.45*(1-t):0),low[2]+(tip[2]-low[2])*t];
        const a=along(i/6),b=along((i+1)/6);
        b[1]+=(i%2===0?-1:1)*1.45*(1-(i+1)/6);
        beam(a,b,.14);
      }
      beam([-5,height*.69,zSide*.73],tip,.09,iron);
    }
    block(terminal,paint,-4.4,height*.65+1,0,3.5,1.7,3.3);
    block(terminal,shadow,-.35,height*.65+1.4,0,2,2,2.5);
    block(terminal,lamp,-1.37,height*.65+1.65,0,.06,.45,1.8);
    beam([10,height,0],[10,height*.49,0],.10,iron);
    block(terminal,ochre,10,height*.49,0,2.2,.30,1.1);
  }
  apron(-23,18,56,14,-2.1);
  apron(-43,35,60,23);
  apron(-56,83,57,23);
  apron(70,119,85,17);
  apron(159,-3,21,64);
  apron(-88,-83,69,24);
  for(const [x,z,paint] of [[-53,40,rust],[-46.5,40,blue],[-36,32,ochre],[-52,77,blue],[-58.6,77,rust],
    [-37,86,blue],[36,119,blue],[43,119,rust],[97,121,rust],[162,-17,blue],[-72,-82,rust]])
    cargo(x,z,-.60,paint);
  workshop(-54,32,1,3);
  workshop(-58,86,-1,4);
  workshop(-30,33,1,3);
  crane(51,118,teal,29);
  crane(85,121,ochre,17);
  crane(-98,-83,teal,20);
  for(const [x,z,h] of [[-52,45,8],[-40,73,8],[-18,43,7],[38,113,7],[93,114,7],[158,-25,8],[-75,-74,8]])
    floodlight(x,z,-.60,h);
  return siding;
}
