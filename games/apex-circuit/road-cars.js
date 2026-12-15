// Profiles run from the tail to the nose. Widths are half widths in scene units.
import * as T from './vendor/three.module.min.js';

const profiles = {
  'model-s': { color: 0xe4e7ec, w: 1.08, l: 4.72, h: .86, r: .39, ax: 1.46,
    roof: [[-.93,.021,.72],[-.74,.115,.82],[-.41,.407,.813],[-.15,.54,.79],[.12,.505,.75],[.425,.041,.845]],
    noseSweep: .274, tailSweep: .188, bumperRound: .079, roofCrown: .066, wheel: 10 },
  'model-3': { color: 0xbc222c, w: 1.01, l: 4.40, h: .86, r: .378, ax: 1.36,
    roof: [[-.87,.025,.72],[-.69,.15,.80],[-.38,.50,.80],[-.09,.61,.76],[.15,.55,.75],[.49,.04,.85]],
    noseSweep: .30, tailSweep: .202, bumperRound: .070, roofCrown: .071, wheel: 5 },
  'model-x': { color: 0xbfc5ca, w: 1.15, l: 4.68, h: 1.05, r: .43, ax: 1.44,
    roof: [[-.96,.04,.80],[-.79,.33,.84],[-.52,.65,.82],[-.21,.76,.79],[.14,.73,.76],[.48,.04,.86]],
    noseSweep: .22, tailSweep: .15, bumperRound: .074, roofCrown: .057, wheel: 10 },
  'model-y': { color: 0x225c9e, w: 1.09, l: 4.34, h: .95, r: .40, ax: 1.33,
    roof: [[-.94,.04,.74],[-.74,.24,.81],[-.42,.58,.80],[-.10,.71,.77],[.14,.65,.75],[.53,.03,.86]],
    noseSweep: .26, tailSweep: .205, bumperRound: .069, roofCrown: .063, wheel: 7 },
  cybertruck: { color: 0xb7bbbd, w: 1.17, l: 4.84, h: 1.08, r: .45, ax: 1.54,
    roof: [[-.96,.04,.90],[-.47,.37,.88],[-.05,.76,.83],[.69,.01,.91]],
    noseSweep: .116, tailSweep: .041, wheel: 7 },
  'ioniq-5-n': { color: 0x90c9e0, w: 1.08, l: 4.26, h: .98, r: .39, ax: 1.40,
    roof: [[-.98,.04,.82],[-.81,.53,.82],[-.62,.63,.81],[-.02,.65,.80],[.17,.60,.78],[.54,.04,.85]],
    noseSweep: .166, tailSweep: .123, bumperRound: .067, roofCrown: .061, wheel: 10 },
  'rs-etron-gt': { color: 0x26705d, w: 1.12, l: 4.76, h: .84, r: .40, ax: 1.46,
    roof: [[-.89,.025,.73],[-.61,.20,.76],[-.35,.48,.76],[-.07,.55,.73],[.14,.48,.72],[.43,.028,.84]],
    noseSweep: .275, tailSweep: .16, bumperRound: .058, roofCrown: .051, wheel: 5 }
};

// Intake silhouette in fascia coordinates: width, lower edge, upper edge and corner height.
const frontIntakes = {
  'model-s': [.73,.105,.295,.188],
  'model-3': [.68,.103,.273,.171],
  'model-x': [.77,.12,.345,.222],
  'model-y': [.74,.102,.308,.196],
  'cybertruck': [.96,.035,.405,.268],
  'ioniq-5-n': [.71,.191,.448,.287],
  'rs-etron-gt': [.64,.168,.642,.366]
};

export function buildRoadCar(id) {
  const p = profiles[id];
  if (!p) throw new RangeError('Unknown road car: ' + id);
  const truck = id === 'cybertruck', hatch = id === 'ioniq-5-n', gt = id === 'rs-etron-gt';
  const yModel = id === 'model-y', xModel = id === 'model-x';
  const modelS = id === 'model-s', model3 = id === 'model-3';
  const half = p.l / 2, w = p.w;
  const group = new T.Group();
  group.name = id;
  const motion = {
    steering: { value: 0 }, spin: { value: 0 }, alpine: { value: 0 }, marina: { value: 0 },
    rearAxle: -p.ax, trackHalf: w * .895, radius: p.r
  };
  group.userData.wheelMotion = motion;
  const batches = new Map();
  let wheel = null;
  function material(color, metalness, roughness, emissive, clearcoat) {
    const options = { color, metalness, roughness, side: T.DoubleSide };
    const m = clearcoat
      ? new T.MeshPhysicalMaterial({ ...options, clearcoat, clearcoatRoughness: .16 })
      : new T.MeshStandardMaterial(options);
    if (emissive) { m.emissive.setHex(emissive); m.emissiveIntensity = 1.25; }
    batches.set(m, { pos: [], normal: [] });
    return m;
  }
  const paint = material(p.color, truck ? .67 : .54, truck ? .28 : .155, 0, truck ? 0 : .94);
  const glass = material(0x0d1926,.24,.11,0,1), black = material(0x121820,.24,.49);
  const tire = material(0x181b20,.03,.86), alloy = material(truck?0x87929b:0x89939e,.78,.24);
  const led = material(0xe6faff,.15,.24,0xc5edff), red = material(0xcf1826,.18,.25,0xab0810);
  const lampHousing = material(0x18232d,.40,.22);
  red.emissive.setHex(0xf32c20);
  red.emissiveIntensity = 2.55;
  red.toneMapped = false;
  const rotor=material(0x58595a,.68,.39);
  const caliper=material(gt||hatch||model3?0xb82e22:0x414953,.34,.36);
  const cabin = material(0x232830,.06,.72);
  // Dark automotive glazing is an opaque reflective shell. Transparent merged
  // front/back panes cannot sort per triangle and exposed the rear seats above it.
  glass.transparent = false;
  glass.opacity = 1;
  glass.depthWrite = true;
  glass.forceSinglePass = true;
  const trim = hatch ? material(0xf04727,.32,.32) : black;
  // Brushed sheet varies mainly across the rolling direction. Object-space
  // coordinates keep the grain attached to each panel while the car turns.
  function surfaceFinish(mat, expression) {
    mat.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 vPanel;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nvPanel = position;');
      shader.fragmentShader = 'varying vec3 vPanel;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>', '#include <color_fragment>\n' + expression);
    };
    mat.customProgramCacheKey = () => expression;
  }
  if (truck) {
    paint.envMapIntensity = 1.25;
    surfaceFinish(paint, `
      float grainPhase = (vPanel.y + vPanel.z * .016 + vPanel.x * .009) * 880.;
      float grain = sin(grainPhase + 1.8 * sin(grainPhase * .37));
      float grainVisibility = 1. - smoothstep(.5, 3., fwidth(grainPhase));
      float rolling = .005 * sin(45. * vPanel.y + .8 * vPanel.z);
      diffuseColor.rgb *= 1. + rolling + .042 * grain * grainVisibility;
    `);
    surfaceFinish(tire, `
      vec2 treadPoint = vec2(abs(vPanel.z) - ${p.ax}, vPanel.y - ${p.r});
      float theta = atan(treadPoint.y, treadPoint.x);
      float treadPhase = theta * 4.4563 + abs(vPanel.x) * 14.;
      float width = clamp(fwidth(treadPhase), .025, .3);
      float seam = 1. - smoothstep(.09, .09 + width, abs(fract(treadPhase) - .5));
      float shoulder = smoothstep(.86, .99, length(treadPoint) / ${p.r});
      diffuseColor.rgb *= 1. + shoulder * (.14 - .51 * seam);
    `);
  }
  if (hatch) {
    // Catch the narrow twilight band on the painted roof edge and rear shoulders.
    paint.onBeforeCompile = shader => {
      shader.uniforms.alpinePaint = motion.alpine;
      shader.vertexShader = 'varying vec3 vHatchPanel;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nvHatchPanel = position;');
      shader.fragmentShader = 'varying vec3 vHatchPanel; uniform float alpinePaint;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `#ifdef USE_ENVMAP
        vec3 viewRay = normalize(vViewPosition);
        vec3 reflection = inverseTransformDirection(reflect(-viewRay, normal), viewMatrix);
        float evening = exp(-abs(reflection.y-.19)*9.);
        float rim = pow(1.-clamp(dot(viewRay,normal),0.,1.),2.);
        float shoulder = exp(-abs(reflection.y-.26)*15.);
        float flank = smoothstep(.74,.99,abs(vHatchPanel.x));
        float belt = exp(-pow((vHatchPanel.y-.91)*5.3,2.));
        float skyFill = .42 + .58 * max(0., reflection.y);
        outgoingLight += alpinePaint * flank * skyFill *
          (vec3(.042,.057,.076) + vec3(.17,.103,.069)*belt*(.42+.58*rim));
        outgoingLight += alpinePaint * ((.10+.54*rim)*mix(vec3(.055,.084,.12),vec3(.37,.185,.09),evening)
          + vec3(.11,.14,.17)*shoulder);
        #endif
        #include <opaque_fragment>`);
    };
    paint.customProgramCacheKey = () => 'hatch-twilight-clearcoat';
  }
  glass.envMapIntensity = 1.55;
  glass.clearcoatRoughness = .075;
  if (!truck) paint.envMapIntensity = 1.8;
  if (modelS) {
    paint.clearcoatRoughness = .065;
    paint.onBeforeCompile = shader => {
      shader.uniforms.marinaClearcoat = motion.marina;
      shader.fragmentShader = 'uniform float marinaClearcoat;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `
        vec3 viewer = normalize(vViewPosition);
        vec3 coatRay = inverseTransformDirection(reflect(-viewer,normal),viewMatrix);
        float grazing = pow(1.-abs(dot(viewer,normal)),2.);
        float horizonGold = exp(-abs(coatRay.y-.075)*16.);
        float sunset = pow(max(0.,dot(normalize(coatRay.xz+vec2(.0001)),vec2(.821,-.571))),12.);
        float hotRim = exp(-abs(coatRay.y-.113)*37.) * (.22+.78*sunset);
        outgoingLight += marinaClearcoat*(.26+.74*grazing) *
          (vec3(.065,.095,.15)*smoothstep(-.1,.5,coatRay.y)
          + vec3(.56,.22,.079)*horizonGold*(.22+.78*sunset)
          + vec3(.78,.39,.14)*hotRim);
        #include <opaque_fragment>`);
    };
    paint.customProgramCacheKey = () => 'model-s-marina-clearcoat';
  }
  surfaceFinish(glass, `
    float skyBand = smoothstep(.9, 1.8, vPanel.y);
    diffuseColor.rgb *= mix(vec3(.49,.61,.75), vec3(.94,1.12,1.32), skyBand);
  `);
  // Resolve reflected window bays on top of the filtered low-frequency probe.
  const applyGlassFinish = glass.onBeforeCompile;
  glass.onBeforeCompile = shader => {
    applyGlassFinish(shader);
    shader.uniforms.alpineGlazing = motion.alpine;
    shader.uniforms.marinaGlazing = motion.marina;
    shader.fragmentShader = 'uniform float alpineGlazing, marinaGlazing;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      #ifdef USE_ENVMAP
      vec3 direction = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float bearing = atan(direction.z,direction.x);
      float elevation = direction.y / max(.24,length(direction.xz));
      vec2 facade = vec2(bearing * 15., elevation * 9.);
      vec2 cell = floor(facade);
      vec2 pane = abs(fract(facade)-.5);
      vec2 aa = clamp(fwidth(facade),.012,.21);
      vec2 frame = 1.-smoothstep(vec2(.32,.28)-aa,vec2(.32,.28)+aa,pane);
      float occupancy = fract(sin(dot(cell,vec2(32.17,79.31)))*3174.32);
      float roofline = 4.+3.*sin(floor(facade.x*.18)*5.13);
      float tower = smoothstep(-1.3,-.5,facade.y)*(1.-smoothstep(roofline,roofline+.3,facade.y));
      vec3 reflectedWindow = mix(vec3(.14,.24,.38),vec3(.76,.46,.21),smoothstep(.52,.86,occupancy));
      outgoingLight += reflectedWindow*frame.x*frame.y*tower*(.05+.38*smoothstep(.51,.86,occupancy))*smoothstep(.7,1.15,envMapIntensity)*(1.-alpineGlazing);
      float horizon = exp(-abs(direction.y-.13)*13.);
      float grazing = pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
      vec3 dusk = mix(vec3(.05,.13,.27),vec3(.48,.25,.14),horizon);
      float ridge=.105+.055*sin(bearing*7.)+.028*sin(bearing*15.+.9);
      float sky=smoothstep(ridge-.018,ridge+.018,direction.y);
      outgoingLight=mix(outgoingLight,outgoingLight*(.69+.31*sky)+dusk*(.09+.52*grazing)*sky,alpineGlazing);
      float cloudArc = direction.y + .054*sin(bearing*11.) + .024*cos(bearing*27.);
      float layers = .42*sin(cloudArc*48. + .6*sin(bearing*12.)) + .35*sin(cloudArc*79. - bearing*9.)
        + .23*sin(cloudArc*123.+sin(bearing*41.)*.72);
      float heightBand = exp(-abs(cloudArc-.25)*5.6) * smoothstep(.045,.14,direction.y);
      float breaks = smoothstep(-.32,.70,sin(bearing*16. + direction.y*11.)*.61
        + sin(bearing*31. + direction.y*22.)*.39);
      float cloud = smoothstep(-.01,.58,layers) * heightBand * breaks;
      outgoingLight += marinaGlazing * (.28+.62*grazing) *
        (vec3(.46,.19,.085)*cloud + vec3(.021,.037,.070)*smoothstep(0.,.45,direction.y));
      #endif
      #include <opaque_fragment>
    `);
  };
  glass.customProgramCacheKey = () => 'laminated-window-bays-v3';
  function collect(mat, geom) {
    const g = geom.index ? geom.toNonIndexed() : geom;
    const batch = batches.get(mat);
    if (wheel) {
      batch.wheels ??= [];
      batch.wheels.push({ start: batch.pos.length / 3, count: g.attributes.position.count, ...wheel });
    }
    batch.pos.push(...g.attributes.position.array);
    batch.normal.push(...g.attributes.normal.array);
    g.dispose();
    if (geom !== g) geom.dispose();
  }
  function quad(m,a,b,c,d) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
    g.computeVertexNormals(); collect(m,g);
  }
  function triangle(m,a,b,c) {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
    g.computeVertexNormals(); collect(m,g);
  }
  function box(m,x,y,z,sx,sy,sz) {
    collect(m,new T.BoxGeometry(sx,sy,sz).translate(x,y,z));
  }
  function rod(m,a,b,r,segments=6) {
    const va = new T.Vector3(...a), vb = new T.Vector3(...b);
    const delta = vb.clone().sub(va);
    const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
    const center = va.addScaledVector(delta,.5);
    collect(m,new T.CylinderGeometry(r,r,delta.length(),segments).applyQuaternion(rot).translate(center.x,center.y,center.z));
  }
  // Station rings form the bumper corners, rolled shoulder and hood. The lower
  // edge rises around each axle, leaving an actual opening over the tires.
  const stations = new Set([-1,-.965,-.88,-.75,-.5,-.2,0,.3,.52,.76,.9,.97,1].map(n=>n*half));
  const arch = p.r + (truck ? .034 : .042);
  const archBlendLength = .054;
  for (const axle of [-p.ax,p.ax]) for(let i=0;i<=12;i++) stations.add(axle+(p.r+.065)*Math.cos(Math.PI*i/12));
  if (!truck) {
    for (const end of [-1,1]) {
      for (const u of [.80,.85,.91,.937,.956,.982,.993]) stations.add(end*u*half);
      const axle = end * p.ax;
      const segments = hatch ? 24 : 16;
      for (let i = 0; i <= segments; i++) stations.add(axle + arch * Math.cos(Math.PI * i / segments));
      for (const side of [-1,1]) {
        stations.add(axle + side * (arch + archBlendLength * .5));
        stations.add(axle + side * (arch + archBlendLength));
      }
    }
  }
  const sectionZ = [...stations].sort((a,b)=>a-b);
  const rings = sectionZ.map(z=>{
    const u=z/half, end=Math.abs(u);
    const rounding = Math.pow(Math.max(0,(end-.69)/.31),2);
    const waist=truck?0:(hatch?.018:modelS?.051:.036)*Math.exp(-Math.pow(u/.44,2));
    const width=w*(1-waist-(truck?.065:hatch?.125:.16)*rounding);
    const dz=Math.min(Math.abs(z-p.ax),Math.abs(z+p.ax));
    const floor=truck?.30:gt?.19:.22;
    const archHeight=p.r+Math.sqrt(Math.max(0,arch*arch-dz*dz));
    const lower=truck ? (dz<=arch ? archHeight : floor)
      : T.MathUtils.lerp(archHeight,floor,T.MathUtils.smoothstep(dz,arch,arch+archBlendLength));
    const top=p.h+(truck ? -.115*u : -.145*Math.max(0,u))-(truck?.046:.105)*Math.pow(end,5);
    const fender = truck ? 0 : (gt?.113:modelS?(z<0?.115:.086):.093)*Math.exp(-Math.pow(dz/(modelS?.61:.52),2));
    const shoulder=Math.max(lower+.026,top-.07+fender);
    const archBlend=1-T.MathUtils.smoothstep(dz,arch,arch+.10);
    const skirtWidth=T.MathUtils.lerp(truck?.95:hatch?.925:gt?.921:.938,.995,archBlend);
    const sideWidth=truck?.982:hatch?.987:gt?.957:.975;
    const corners=[[skirtWidth,lower],[T.MathUtils.lerp(sideWidth,.998,archBlend),lower*.51+shoulder*.49],[1,shoulder],
      [truck?.951:hatch?.962:gt?.949:.954,Math.max(top+fender,shoulder+.026)],[.74,top+.040+fender*.55],[.46,top+.060],[0,top+.064]];
    function panel(sign,[x,y]) {
      const sweep = truck ? Math.max(0,(x-.64)/.36) : Math.pow(x,hatch?4:2.4);
      const inset = (u>=0?p.noseSweep:p.tailSweep)*sweep*Math.pow(end,10);
      return [sign*x*width,y,z-Math.sign(u)*inset];
    }
    return [...corners.map(point=>panel(-1,point)),...corners.slice(0,-1).reverse().map(point=>panel(1,point))];
  });
  const body = new T.BufferGeometry(), vertices=rings.flat(2), indices=[];
  const n=rings[0].length;
  for(let i=1;i<rings.length;i++) for(let j=0;j<n-1;j++) {
    const a=(i-1)*n+j, b=i*n+j;
    indices.push(a,b,b+1,a,b+1,a+1);
  }
  body.setAttribute('position',new T.Float32BufferAttribute(vertices,3)); body.setIndex(indices);
  let frontNormals;
  if(truck) {
    // Roll the outer folds on a narrow strip, leaving the broad steel sheets flat.
    const folds = new Set([2,3,n-3,n-4]);
    const lip = (row,j,toward)=>folds.has(j) ? blend(row[j],row[toward],.11) : row[j];
    for(let j=0;j<n-1;j++) smoothPanel(paint,rings.map(row=>[lip(row,j,j+1),lip(row,j+1,j)]));
    for(const j of folds) smoothPanel(paint,rings.map(row=>[lip(row,j,j-1),blend(row[j],blend(row[j-1],row[j+1],.5),.05),lip(row,j,j+1)]));
    body.dispose();
  } else {
    body.computeVertexNormals();
    frontNormals=body.getAttribute('normal').array.slice(-n*3);
    collect(paint,body);
  }
  // A turned-in metal flange and the dark wheelhouse close the opening behind each tire.
  for (const side of [-1,1]) {
    const idx=side<0?0:n-1;
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1][idx],b=rings[i][idx];
      const inset=(pt,dx,dy)=>[pt[0]-side*dx,pt[1]+dy,pt[2]];
      quad(paint,a,b,inset(b,.030,.004),inset(a,.030,.004));
      quad(black,inset(a,.030,.004),inset(b,.030,.004),inset(b,.26,-.04),inset(a,.26,-.04));
    }
  }
  const crest = rings.map(ring=>ring.slice(2,-2));
  const knots = crest[0].map(p=>p[0]/crest[0].at(-1)[0]);
  function crossPoint(row,u) {
    let i=1;
    while(i<knots.length-1 && knots[i]<u) i++;
    const f=(u-knots[i-1])/(knots[i]-knots[i-1]);
    const a=row[i-1], b=row[i];
    return a.map((value,k)=>T.MathUtils.lerp(value,b[k],f));
  }
  // The lamp lenses, radiator openings and bumper trim share the same swept
  // surface as the end caps, including at the angled corners.
  function fascia(ringIndex,direction) {
    const ring=rings[ringIndex], row=crest[ringIndex];
    const width=row.at(-1)[0];
    const nose=direction>0;
    const edge=ring.slice(0,3);
    function point(u,v,lift) {
      const [,top,z]=crossPoint(row,u);
      // The low edge tucks under; the narrow bevel catches the key light.
      const section=truck ? (v<=.78 ? T.MathUtils.lerp(-.12,.048,v/.78) : T.MathUtils.lerp(.048,0,(v-.78)/.22))
        : -(hatch?.121:.106)*(1-v)**3 + p.bumperRound*Math.sin(Math.PI*v);
      if(nose) {
        const height=truck ? v : v + .10*Math.sin(Math.PI*v);
        const face=[u*width*(1-(1-v)*(truck?.035:.044)),T.MathUtils.lerp(.251,top,height),z+section];
        const corner=truck ? T.MathUtils.smoothstep(Math.abs(u),.84,1) : Math.pow(Math.abs(u),5);
        const flank=v<=.49 ? blend(edge[0],edge[1],v/.49) : blend(edge[1],edge[2],(v-.49)/.51);
        // Use the end of the side shell as the outer edge of the fascia.
        const border=[u*width+Math.sign(u)*(Math.abs(flank[0])-width),
          flank[1]+top-edge[2][1],flank[2]+z-edge[2][2]];
        const rolled=blend(face,border,corner);
        rolled[2]+=lift;
        return rolled;
      }
      return [u*width*(.94+.06*v),T.MathUtils.lerp(.27,top,v),z+direction*(section+lift)];
    }
    function band(m,profile,lift=.010) {
      for(let j=1;j<profile.length;j++) {
        const [from,lowerStart,upperStart]=profile[j-1];
        const [to,lowerEnd,upperEnd]=profile[j];
        const cuts=[from,...knots.filter(x=>x>from&&x<to),to];
        if(nose) {
          const steps=Math.ceil((to-from)/.045);
          for(let i=1;i<steps;i++) cuts.push(T.MathUtils.lerp(from,to,i/steps));
          cuts.sort((a,b)=>a-b);
        }
        const slice=u=>{
          const q=(u-from)/(to-from);
          const bottom=T.MathUtils.lerp(lowerStart,lowerEnd,q);
          const top=T.MathUtils.lerp(upperStart,upperEnd,q);
          if(nose && !truck) return [bottom,(bottom+top)/2,top];
          return [bottom,T.MathUtils.clamp(.78,bottom,top),top];
        };
        for(let i=1;i<cuts.length;i++) {
          const lo=cuts[i-1], hi=cuts[i];
          if(lo===hi) continue;
          const near=slice(lo), far=slice(hi);
          for(let layer=0;layer<2;layer++) {
            const a=point(lo,near[layer],lift), b=point(hi,far[layer],lift);
            const c=point(hi,far[layer+1],lift), d=point(lo,near[layer+1],lift);
            if(a[1]===d[1]&&b[1]===c[1]) continue;
            if(direction>0) quad(m,a,b,c,d);
            else quad(m,b,a,d,c);
          }
        }
      }
    }
    function stripe(m,from,to,low,high,lift) {
      band(m,[[from,low,high],[to,low,high]],lift);
    }
    function noseShell() {
      const [span,lower,upper,tip]=frontIntakes[id];
      const across=[...new Set([...knots,-span,span,...Array.from({length:41},(_,i)=>i/20-1)])].sort((a,b)=>a-b);
      const bounds=u=>{
        const shoulder=T.MathUtils.smoothstep(Math.abs(u)/span,truck?.72:.58,1);
        return [T.MathUtils.lerp(lower,tip-.018,shoulder),T.MathUtils.lerp(upper,tip+.018,shoulder)];
      };
      const surfaceNormal=new T.Vector3(), shellNormal=new T.Vector3(), nextNormal=new T.Vector3();
      const sampleNormal=index=>{
        const base=Math.floor(index);
        shellNormal.fromArray(frontNormals,base*3)
          .lerp(nextNormal.fromArray(frontNormals,Math.min(base+1,n-1)*3),index-base)
          .normalize();
      };
      const panel=(mat,columns,low,high,steps)=>{
        const level=(u,i)=>T.MathUtils.lerp(high(u),low(u),i/steps);
        const rows=Array.from({length:steps+1},(_,i)=>columns.map(u=>point(u,level(u,i),0)));
        const alignNormals=frontNormals && (normals=>{
          for(let i=0;i<=steps;i++) for(let j=0;j<columns.length;j++) {
            const u=columns[j], v=level(u,i), side=Math.abs(u);
            const hoodWeight=T.MathUtils.smoothstep(v,.81,1);
            const flankWeight=T.MathUtils.smoothstep(side,.88,1);
            if(hoodWeight===0 && flankWeight===0) continue;
            const index=i*columns.length+j;
            surfaceNormal.fromBufferAttribute(normals,index);
            if(flankWeight>0) {
              const shoulder=v<=.49 ? v/.49 : 1+(v-.49)/.51;
              sampleNormal(u<0 ? shoulder : n-1-shoulder);
              surfaceNormal.lerp(shellNormal,flankWeight);
            }
            if(hoodWeight>0) {
              let k=1;
              while(k<knots.length-1 && knots[k]<u) k++;
              sampleNormal(k+1+(u-knots[k-1])/(knots[k]-knots[k-1]));
              surfaceNormal.lerp(shellNormal,hoodWeight);
            }
            surfaceNormal.normalize();
            normals.setXYZ(index,surfaceNormal.x,surfaceNormal.y,surfaceNormal.z);
          }
        });
        smoothPanel(mat,rows,alignNormals);
      };
      const low=u=>bounds(u)[0], high=u=>bounds(u)[1];
      panel(paint,across,()=>0,low,4);
      panel(paint,across,high,()=>1,11);
      panel(paint,across.filter(u=>u<=-span),low,high,6);
      panel(paint,across.filter(u=>u>=span),low,high,6);

      // The opening has a beveled return and a floor behind the painted skin.
      const mouth=across.filter(u=>Math.abs(u)<=span);
      const inset=(u,v)=>{
        const pt=point(u,v,0);
        pt[0]*=.97;
        pt[2]-=.061;
        return pt;
      };
      const rim=(u,t,depth=false)=>{
        const [a,b]=bounds(u);
        const v=T.MathUtils.lerp(a,b,t);
        return depth ? inset(u,v) : point(u,v,0);
      };
      for(let i=1;i<mouth.length;i++){
        const a=mouth[i-1],b=mouth[i];
        quad(black,rim(a,0),rim(b,0),rim(b,.12,true),rim(a,.12,true));
        quad(black,rim(a,.88,true),rim(b,.88,true),rim(b,1),rim(a,1));
      }
      for(const u of [-span,span]) quad(black,rim(u,0),rim(u,.12,true),rim(u,.88,true),rim(u,1));
      smoothPanel(black,[mouth.map(u=>rim(u,.88,true)),mouth.map(u=>rim(u,.12,true))]);
      for(const t of [gt?.30:.42,gt?.55:.69]){
        const ribs=mouth.map(u=>[rim(u,t,true),rim(u,t+.045,true)].map(pt=>[pt[0],pt[1],pt[2]+.004]));
        smoothPanel(rotor,ribs);
      }
    }
    if(nose) noseShell();
    else if(truck) stripe(paint,-1,1,0,1,0);
    else {
      const across=[...new Set([...knots,...Array.from({length:33},(_,i)=>i/16-1)])].sort((a,b)=>a-b);
      const rows=Array.from({length:13},(_,i)=>across.map(u=>point(u,i/12,0)));
      smoothPanel(paint,rows);
    }
    for(const side of [-1,1]) {
      const [lower,mid,shoulder]=side<0?ring:ring.slice().reverse();
      if(!truck) {
        if(nose) continue;
        const middle = (mid[1]-lower[1]) / (shoulder[1]-lower[1]);
        const levels = [0,middle*.5,middle,(middle+1)*.5,.88,1];
        const rows = levels.map(v=>{
          const shell = v <= middle ? blend(lower,mid,v/middle) : blend(mid,shoulder,(v-middle)/(1-middle));
          const face = point(side,v,0);
          return [0,.25,.5,.75,1].map(t=>{
            const corner = blend(shell,face,t);
            corner[0] += side*.022*Math.sin(Math.PI*t)*(1-v);
            return corner;
          });
        });
        smoothPanel(paint,rows);
      } else if(!nose) {
        const bottom=point(side,0,0), bevel=point(side,.78,0);
        quad(paint,lower,mid,bevel,bottom);
        triangle(paint,mid,shoulder,bevel);
      }
    }
    const lipUs=nose ? [...new Set([...knots,...Array.from({length:41},(_,i)=>i/20-1)])].sort((a,b)=>a-b) : knots;
    for(let j=1;j<lipUs.length;j++){
      const a=point(lipUs[j-1],0,.003), b=point(lipUs[j],0,.003);
      const edge=pt=>[pt[0]*(truck?1.009:1.003),pt[1]-.038,
        pt[2]+direction*.035*(1-(truck?.32:.65)*Math.abs(pt[0]/width)**4)];
      const under=pt=>[pt[0]*.94,pt[1]-.039,pt[2]-direction*.18];
      quad(black,a,b,edge(b),edge(a));
      quad(black,edge(a),edge(b),under(b),under(a));
    }
    return {band,stripe,point};
  }
  const front=fascia(rings.length-1,1);
  const rear=fascia(0,-1);
  const outlet = truck ? .39 : .51;
  const outletHeight = truck ? .18 : .105;
  for (const side of [-1,1]) {
    const center = side * outlet;
    rear.stripe(alloy,center-.089,center+.089,outletHeight-.062,outletHeight+.062,.019);
    rear.stripe(black,center-.074,center+.074,outletHeight-.039,outletHeight+.039,.022);
  }
  group.userData.boostOutlet = rear.point(outlet,outletHeight,.027);
  function cabinSection([u,rise,roofW]) {
    const z=u*half, base=p.h+.021-.137*Math.max(0,u);
    const height=rise*(truck?.88:hatch?.96:xModel||yModel?.94:.85);
    const belt=truck?.929:.919-.065*Math.pow(Math.abs(u),2);
    const bow=truck?0:(hatch?.135:.095)*Math.sin(u*Math.PI*.78);
    const crown=p.roofCrown??0;
    return [[-belt*w,base,z],[-roofW*w,base+height,z],[-roofW*w*.75,base+height+crown,z+bow],
      [roofW*w*.75,base+height+crown,z+bow],[roofW*w,base+height,z],[belt*w,base,z]];
  }
  const roofProfile=[];
  const roofCurve=new T.CatmullRomCurve3(p.roof.map(([u,r,x])=>new T.Vector3(u,r,x)),false,'centripetal');
  const steps=truck?1:7;
  for(let i=0;i<(p.roof.length-1)*steps;i++) {
    roofProfile.push(i%steps===0?p.roof[i/steps]:roofCurve.getPoint(i/((p.roof.length-1)*steps)).toArray());
  }
  roofProfile.push(p.roof.at(-1));
  const canopy=roofProfile.map(cabinSection);
  // The broad daylight opening reveals the dashboard, paired headrests and rear shelf.
  const cabinRear = p.roof[truck ? 1 : 0][0] + .05;
  const cabinFront = p.roof.at(-1)[0] - .08;
  box(cabin,0,p.h-.14,half*(cabinRear+cabinFront)*.5,w*1.60,.08,half*(cabinFront-cabinRear));
  box(cabin,0,p.h-.12,half*(cabinFront-.13),w*1.38,.095,half*.18);
  for(const rowZ of [-.39,.07]){
    for(const side of [-1,1]){
      const seatX=side*w*.46, seatZ=half*rowZ;
      const back=new T.SphereGeometry(1,12,8).scale(.237,.215,.092).rotateX(-.12);
      collect(cabin,back.translate(seatX,p.h+.065,seatZ));
      collect(cabin,new T.SphereGeometry(1,12,8).scale(.119,.080,.064)
        .translate(seatX,p.h+.270,seatZ-.035));
    }
  }
  function blend(a,b,t){return a.map((v,k)=>T.MathUtils.lerp(v,b[k],t));}
  function smoothPanel(mat, rows, alignNormals){
    const geo=new T.BufferGeometry(), indices=[],count=rows[0].length;
    for(let i=1;i<rows.length;i++) for(let j=1;j<count;j++){
      const a=(i-1)*count+j-1,b=i*count+j-1;
      indices.push(a,b,b+1,a,b+1,a+1);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    if(alignNormals) alignNormals(geo.getAttribute('normal'));
    collect(mat,geo);
  }
  const glassBow = (t,rise)=>truck ? 0
    : Math.sin(Math.PI*t)*(xModel||yModel?.044:.032)*Math.min(1,rise/.30);
  for(const side of [-1,1]){
    const low=side<0?0:5,high=side<0?1:4;
    const roofRail=[];
    const sideRows=canopy.map((row,i)=>{
      const bot=row[low],top=row[high],rise=roofProfile[i][1];
      return [0,.33,.70,1].map(t=>{
        const pt=blend(bot,top,t);
        pt[0]+=side*glassBow(t,rise);
        return pt;
      });
    });
    if(truck) {
      for(let i=1;i<sideRows.length;i++)
        quad(i===1?paint:glass,sideRows[i-1][0],sideRows[i][0],sideRows[i][3],sideRows[i-1][3]);
    } else smoothPanel(glass,sideRows);
    for(let i=1;i<canopy.length;i++){
      const a=canopy[i-1],b=canopy[i],u=(roofProfile[i-1][0]+roofProfile[i][0])*.5;
      const quarterCut = hatch ? -.69 : -.56;
      const pillarDepth = truck ? .081 : .081+.90*(1-T.MathUtils.smoothstep(u,quarterCut-.18,quarterCut));
      const lower=(row,index)=>{
        const pt=blend(row[high],row[low],pillarDepth);
        pt[0]+=side*(glassBow(pillarDepth,roofProfile[index][1])+.012);
        return pt;
      };
      const inner=row=>blend(row[high],row[side<0?2:3],truck?.09:.22);
      const edge=row=>[row[high][0]+side*.005,row[high][1]+.006,row[high][2]];
      if(!truck) {
        const railSection=(row,index)=>{
          const top=inner(row), outer=edge(row), bottom=lower(row,index);
          const shoulder=blend(outer,bottom,.25);
          shoulder[0]+=side*.004;
          return [top,outer,shoulder,bottom];
        };
        if(i===1) roofRail.push(railSection(a,i-1));
        roofRail.push(railSection(b,i));
      } else {
        quad(paint,inner(a),inner(b),edge(b),edge(a));
        quad(paint,edge(a),edge(b),lower(b,i),lower(a,i-1));
      }
      rod(truck||hatch?black:alloy,a[low],b[low],truck?.007:.009);
    }
    if(!truck) smoothPanel(paint,roofRail);
    const pillarAt=truck?-.04:hatch?-.18:-.19;
    if(!truck){
      let k=roofProfile.findIndex(v=>v[0]>pillarAt);
      const row=canopy[k], bot=row[low],top=row[high];
      const pt=(t,dz)=>{const v=blend(bot,top,t);v[0]+=side*(.012+Math.sin(Math.PI*t)*.035);v[2]+=dz;return v;};
      for(let j=0;j<3;j++){
        const t=j/3,v=(j+1)/3;
        quad(black,pt(t,-.040),pt(t,.039),pt(v,.039),pt(v,-.040));
      }
    }
  }
  const upperRows=canopy.map(row=>[row[1],row[2],blend(row[2],row[3],.5),row[3],row[4]]);
  if(!truck) for(const row of upperRows) row[2][1]+=.015;
  const topFinish=i=>truck&&i===1?black:(hatch||gt)&&roofProfile[i][0]>-.55&&roofProfile[i][0]<=.15?paint:glass;
  let run=0;
  for(let i=1;i<upperRows.length;i++){
    if(i===upperRows.length-1||topFinish(i)!==topFinish(i+1)){
      smoothPanel(topFinish(i),upperRows.slice(run,i+1));run=i;
    }
  }
  // The ceramic frit follows the windshield perimeter. A wiper rests just inside the cowl.
  const windStart=canopy.length-1-steps;
  function windshield(u,t,lift) {
    const edge=u<0 ? 1 : 4, center=u<0 ? 2 : 3;
    const q=Math.abs(u);
    function section(row,k) {
      const middle=(row[2][k]+row[3][k])*.5;
      return q<.75 ? T.MathUtils.lerp(middle,row[center][k],q/.75)
        : T.MathUtils.lerp(row[center][k],row[edge][k],(q-.75)/.25);
    }
    const pos=windStart+t*steps, i=Math.floor(pos), j=Math.min(i+1,canopy.length-1);
    return [0,1,2].map(k=>T.MathUtils.lerp(section(canopy[i],k),section(canopy[j],k),pos-i)
      +(k===1?lift+(truck?0:.015*Math.max(0,1-q/.75)):0));
  }
  for(const [lo,hi,t0,t1] of [[-1,1,.954,1],[-1,1,0,.016],[-1,-.978,0,1],[.978,1,0,1]]) {
    for(let i=0;i<6;i++){
      const a=T.MathUtils.lerp(lo,hi,i/6), b=T.MathUtils.lerp(lo,hi,(i+1)/6);
      quad(black,windshield(a,t0,.005),windshield(b,t0,.005),windshield(b,t1,.005),windshield(a,t1,.005));
    }
  }
  if(truck) {
    rod(black,windshield(-.90,.94,.016),windshield(-.94,.39,.016),.011);
    rod(black,windshield(-.945,.67,.022),windshield(-.96,.10,.022),.014);
  } else {
    for(const start of [-.63,.11]){
      rod(black,windshield(start,.96,.013),windshield(start+.25,.89,.016),.009);
      rod(black,windshield(start+.06,.914,.020),windshield(start+.55,.869,.020),.012);
    }
  }
  function sidePoint(side,y,z,lift=0) {
    let i=1;
    while(i<sectionZ.length-1 && sectionZ[i]<z) i++;
    function inSection(ring) {
      const sideRing=side<0 ? ring : ring.slice().reverse();
      const [lower,mid,shoulder,top]=sideRing;
      const [a,b]=y<mid[1]?[lower,mid]:y<shoulder[1]?[mid,shoulder]:[shoulder,top];
      const f=T.MathUtils.clamp((y-a[1])/(b[1]-a[1]),0,1);
      return [T.MathUtils.lerp(a[0],b[0],f)+side*lift,T.MathUtils.lerp(a[1],b[1],f),T.MathUtils.lerp(a[2],b[2],f)];
    }
    const t=T.MathUtils.clamp((z-sectionZ[i-1])/(sectionZ[i]-sectionZ[i-1]),0,1);
    const a=inSection(rings[i-1]), b=inSection(rings[i]);
    return a.map((v,k)=>T.MathUtils.lerp(v,b[k],t));
  }
  for(const side of [-1,1]) {
    const x=side*w;
    const sillSpan=p.ax-p.r-(truck?.044:.085);
    for(let i=0;i<8;i++) {
      const a=sillSpan*(i/4-1), b=sillSpan*((i+1)/4-1);
      const sill=truck||hatch||xModel||yModel?black:paint;
      quad(sill,sidePoint(side,.265,a,.010),sidePoint(side,.265,b,.010),sidePoint(side,.32,b,.019),sidePoint(side,.32,a,.019));
      if(!truck && !hatch) {
        const sweep=z=>.322+.067*(z/sillSpan)**2;
        quad(paint,sidePoint(side,.30,a,.016),sidePoint(side,.30,b,.016),
          sidePoint(side,sweep(b),b,.025),sidePoint(side,sweep(a),a,.025));
      }
      if(truck) quad(black,sidePoint(side,.30,a,.020),sidePoint(side,.30,b,.020),
        sidePoint(side,.398,b,.011),sidePoint(side,.398,a,.011));
      if(hatch) quad(trim,sidePoint(side,.35,a,.018),sidePoint(side,.35,b,.018),sidePoint(side,.385,b,.018),sidePoint(side,.385,a,.018));
    }
    // The shut lines follow the changing cross-section instead of floating as straight rods.
    for(const z of [-p.ax*.60,.035,p.ax*.57]) {
      const top=p.h-.073, bottom=.34;
      for(let i=0;i<6;i++) {
        const a=T.MathUtils.lerp(top,bottom,i/6), b=T.MathUtils.lerp(top,bottom,(i+1)/6);
        const taper=y=>z*(.95+.05*(y-bottom)/(top-bottom));
        const za=taper(a), zb=taper(b);
        quad(black,sidePoint(side,a,za-.0035,.009),sidePoint(side,a,za+.0035,.009),
          sidePoint(side,b,zb+.0035,.009),sidePoint(side,b,zb-.0035,.009));
      }
    }
    if(hatch || gt) {
      const zSpan=p.ax*.65;
      for(let i=0;i<8;i++) {
        const a=zSpan*(i/4-1), b=zSpan*((i+1)/4-1);
        const line=z=>hatch ? .54+z*.16 : .45+z*.04;
        quad(hatch?alloy:paint,sidePoint(side,line(a),a,.014),sidePoint(side,line(b),b,.014),
          sidePoint(side,line(b)+.018,b,.014),sidePoint(side,line(a)+.018,a,.014));
      }
    }
    for(const door of [-.45,.46]) {
      if(truck) continue;
      const y=p.h-.153;
      const [hx,hy,hz]=sidePoint(side,y,door,.009);
      box(black,hx,hy,hz,.012,.036,.145);
      box(truck ? paint : alloy,hx+side*.008,hy+.003,hz,.008,.014,.115);
    }
    rod(black,[x*.86,p.h+.09,.61],[x*1.025,p.h+.14,.59],.023);
    collect(truck?black:paint,new T.SphereGeometry(1,12,6).scale(.091,.048,.103).translate(x*1.039,p.h+.151,.59));
    for(const axle of [-p.ax,p.ax]) {
      const center=x*.895, outer=x*1.006;
      wheel = { x: center, z: axle, mode: 2 };
      const disk=(m,rad,depth,cx,segments=28)=>collect(m,new T.CylinderGeometry(rad,rad,depth,segments).rotateZ(Math.PI/2).translate(cx,p.r,axle));
      const crossSection=[[.69,-.125],[.88,-.130],[.974,-.101],[1,-.055],[1,.064],[.973,.103],[.872,.128],[.69,.135]];
      const rubber=new T.LatheGeometry(crossSection.map(([r,dx])=>new T.Vector2(r*p.r,dx)),32);
      collect(tire,rubber.rotateZ(-Math.PI/2).translate(center,p.r,axle));
      disk(black,p.r*.763,.024,outer);
      disk(rotor,p.r*.555,.012,outer+side*.018,32);
      const discRing=new T.TorusGeometry(p.r*.488,.006,4,32).rotateY(Math.PI/2);
      collect(black,discRing.translate(outer+side*.028,p.r,axle));
      wheel.mode = 1;
      collect(caliper,new T.SphereGeometry(1,10,6).scale(.014,p.r*.225,p.r*.090)
        .translate(outer+side*.028,p.r+.035,axle-p.r*.45));
      wheel.mode = 2;
      const lip=new T.TorusGeometry(p.r*.714,.011,5,28).rotateY(Math.PI/2);
      collect(truck?black:alloy,lip.translate(outer+side*.018,p.r,axle));
      if(hatch || xModel || yModel) {
        wheel = null;
        // Follow the actual opening so the arch moulding wraps into the painted fender.
        const archRows = [];
        const edgeIndex = side < 0 ? 0 : n - 1;
        for (let i = 0; i < sectionZ.length; i++) {
          const z = sectionZ[i];
          const distance = Math.abs(z - axle);
          if (distance > arch + archBlendLength + .00001) continue;
          const rim = rings[i][edgeIndex];
          const width = (hatch?.060:.079) * (1 - T.MathUtils.smoothstep(distance,arch-.030,arch+archBlendLength));
          archRows.push([
            [rim[0]-side*.014,rim[1]+.004,rim[2]],
            sidePoint(side,rim[1]+width*.35,z,.008),
            sidePoint(side,rim[1]+width,z,.004)
          ]);
        }
        smoothPanel(black,archRows);
      } else if(truck) {
        wheel = null;
        const count=4;
        const arc=(i,radius,shift)=>[x*1.005+side*shift,p.r+radius*Math.sin(Math.PI*i/count),axle+radius*Math.cos(Math.PI*i/count)];
        for(let i=0;i<count;i++) {
          const innerRadius=p.r+.045, outerRadius=p.r+.128, bevelRadius=outerRadius-.018;
          quad(black,arc(i,innerRadius,.047),arc(i+1,innerRadius,.047),
            arc(i+1,bevelRadius,.029),arc(i,bevelRadius,.029));
          quad(rotor,arc(i,bevelRadius,.029),arc(i+1,bevelRadius,.029),
            arc(i+1,outerRadius,.013),arc(i,outerRadius,.013));
          quad(black,arc(i,innerRadius,.047),arc(i+1,innerRadius,.047),
            arc(i+1,innerRadius,-.045),arc(i,innerRadius,-.045));
        }
      }
      wheel = { x: center, z: axle, mode: 2 };
      const point=(r,a,offset)=>[outer+side*offset,p.r+r*Math.sin(a),axle+r*Math.cos(a)];
      for(let i=0;i<p.wheel;i++){
        const a=i*Math.PI*2/p.wheel;
        const mid=point(p.r*.51,a-.12,.044);
        const end=point(p.r*.69,a+.10,.033);
        quad(truck?black:alloy,point(.065,a-.31,.044),mid,end,point(p.r*.69,a+(truck?.67:.28),.033));
        quad(truck?black:alloy,point(.065,a-.31,.044),point(p.r*.69,a+(truck?.67:.28),.033),point(p.r*.41,a+.39,.043),point(.065,a+.47,.044));
        if(truck){
          quad(rotor,point(p.r*.24,a-.14,.049),point(p.r*.59,a+.04,.052),
            point(p.r*.67,a+.22,.045),point(p.r*.38,a+.21,.048));
        }
        if(model3||gt||modelS){
          const fork=(r,angle,offset)=>point(r*p.r,a+angle,offset);
          quad(alloy,fork(.39,.13,.046),fork(.68,-.235,.034),fork(.699,-.139,.034),fork(.48,.18,.047));
        }
        if(truck || gt) {
          rod(alloy,point(p.r*.38,a+(truck?.17:.25),.045),point(p.r*.65,a+(truck?.25:.39),.040),.006,4);
        }
      }
      disk(truck?black:rotor,p.r*(truck?.235:.169),.041,outer+side*.042,truck?7:20);
      for(let j=0;j<5;j++){
        const a=j*Math.PI*2/5;
        collect(alloy,new T.CylinderGeometry(.009,.009,.012,6).rotateZ(Math.PI/2)
          .translate(outer+side*.066,p.r+.043*Math.sin(a),axle+.043*Math.cos(a)));
      }
      wheel = null;
    }
  }
  function pair(face,m,profile,lift) {
    face.band(m,profile,lift);
    face.band(m,profile.slice().reverse().map(([u,low,high])=>[-u,low,high]),lift);
  }

  rear.band(black,[[-.88,.14,.29],[-.62,.08,.31],[.62,.08,.31],[.88,.14,.29]]);
  if(truck) {
    front.stripe(lampHousing,-.98,.98,.75,.885);
    front.stripe(led,-.972,.972,.807,.862,.021);
    rear.stripe(black,-.96,.96,.78,.88);
    rear.stripe(red,-.945,.945,.811,.856,.021);
    rear.band(black,[[-.98,.025,.37],[-.70,.025,.39],[.70,.025,.39],[.98,.025,.37]],.019);
    for(const side of [-1,1]) {
      const k=side*w;
      const peak=canopy[2][side<0?1:4], nose=canopy[3][side<0?1:4];
      const peakEdge=[peak[0]+side*.012,peak[1]+.004,peak[2]];
      const noseEdge=[nose[0]+side*.012,nose[1]+.004,nose[2]];
      quad(paint,peakEdge,noseEdge,[noseEdge[0]+side*.007,noseEdge[1]-.007,noseEdge[2]-.105],
        [peakEdge[0]+side*.011,peakEdge[1]-.052,peakEdge[2]-.042]);
      const sail=canopy[1][side<0?1:4];
      quad(paint,[k*.929,p.h+.052,-half*.96],[sail[0]+side*.021,sail[1]+.012,sail[2]],
        [k*.923,p.h+.017,-half*.55],[k*.93,p.h+.008,-half*.94]);
      const pillarZ=half*.025;
      const pillarTop=blend(peak,nose,(pillarZ-peak[2])/(nose[2]-peak[2]));
      rod(black,[k*.923,p.h+.027,pillarZ],[pillarTop[0]+side*.008,pillarTop[1]-.008,pillarZ],.019,4);
    }
    for(let i=0;i<9;i++) {
      const t=i/10, a=canopy[0][2], b=canopy[1][2];
      box(black,0,T.MathUtils.lerp(a[1],b[1],t)+.017,T.MathUtils.lerp(a[2],b[2],t),w*1.49,.018,.030);
    }
  } else if(hatch) {
    for(const [face,m] of [[front,led],[rear,red]]) {
      face.band(face===front?lampHousing:black,[[-.98,.75,.899],[-.78,.68,.899],[.78,.68,.899],[.98,.75,.899]]);
      for(let i=0;i<6;i++) {
        const u=.51+i*.069;
        for(const v of [.735,.812]) pair(face,m,[[u,v,v+.048],[u+.046,v,v+.048]],.024);
      }
    }
    front.stripe(trim,-.91,.91,.045,.105,.022);
    rear.stripe(trim,-.74,.74,.105,.146,.021);
    const wing = new T.Shape();
    const span = w*.80;
    wing.moveTo(-span+.07,-.105);
    wing.quadraticCurveTo(0,-.134,span-.07,-.105);
    wing.quadraticCurveTo(span,-.100,span,-.045);
    wing.quadraticCurveTo(span,.028,span-.09,.067);
    wing.quadraticCurveTo(0,.127,-span+.09,.067);
    wing.quadraticCurveTo(-span,.028,-span,-.045);
    wing.quadraticCurveTo(-span,-.100,-span+.07,-.105);
    collect(paint,new T.ExtrudeGeometry(wing,{depth:.023,bevelEnabled:true,bevelSegments:2,
      bevelSize:.009,bevelThickness:.009,curveSegments:8})
      .rotateX(Math.PI/2).translate(0,p.h+.565,-half*.84));
  } else if(gt) {
    pair(front,black,[[.685,.18,.42],[.912,.25,.53],[.98,.27,.47]],.017);
    pair(front,lampHousing,[[.47,.71,.79],[.70,.71,.88],[.98,.79,.985]],.015);
    pair(front,led,[[.49,.735,.767],[.69,.771,.814],[.949,.914,.948]],.026);
    for(let i=0;i<4;i++) {
      const u=.74+i*.044, v=.76+i*.015;
      pair(front,led,[[u,v,v+.067],[u+.018,v+.004,v+.071]],.031);
    }
    rear.band(black,[[-.979,.70,.85],[-.73,.62,.83],[.73,.62,.83],[.979,.70,.85]],.015);
    rear.stripe(red,-.925,.925,.740,.777,.028);
    pair(rear,red,[[.60,.676,.78],[.809,.674,.786],[.949,.75,.82]],.030);
    for(let i=-2;i<=2;i++) rear.stripe(alloy,i*.17-.014,i*.17+.014,.14,.27,.031);
  } else if(yModel) {
    front.stripe(lampHousing,-.965,.965,.77,.882);
    front.stripe(led,-.955,.955,.826,.865,.023);
    pair(front,lampHousing,[[.655,.48,.615],[.914,.52,.695],[.969,.54,.683]]);
    pair(front,led,[[.745,.546,.595],[.907,.589,.641],[.945,.613,.649]],.026);
    rear.stripe(black,-.98,.98,.766,.913);
    rear.stripe(red,-.952,.952,.812,.859,.021);
    pair(rear,red,[[.645,.766,.815],[.938,.750,.827]],.025);
  } else {
    // Each sedan and the X use their own contour inside a dark lens housing.
    const lens=model3 ? [[.46,.675,.743],[.69,.694,.854],[.87,.773,.967],[.98,.874,.992]]
      : modelS ? [[.435,.742,.800],[.62,.722,.842],[.83,.755,.910],[.978,.848,.983]]
        : [[.436,.694,.788],[.711,.682,.867],[.875,.735,.952],[.983,.853,.983]];
    const beam=model3 ? [[.49,.702,.734],[.69,.758,.811],[.87,.884,.936],[.949,.946,.971]]
      : modelS ? [[.456,.764,.794],[.62,.777,.815],[.83,.830,.873],[.96,.921,.954]]
        : [[.468,.737,.776],[.711,.758,.805],[.875,.850,.899],[.965,.920,.953]];
    pair(front,lampHousing,lens,.015);
    pair(front,led,beam,.026);
    if(modelS) {
      pair(front,led,[[.618,.745,.758],[.761,.767,.781],[.866,.805,.819]],.026);
    }
    if(xModel) {
      pair(front,led,[[.765,.723,.752],[.932,.724,.754],[.955,.755,.812]],.028);
    }
    pair(front,black,[[.76,.178,.20],[.84,.186,.32],[.93,.218,.348],[.968,.246,.317]],.014);
    pair(rear,black,[[.414,.634,.77],[.718,.68,.84],[.977,.75,.918]],.014);
    const tail=model3 ? [[.470,.672,.731],[.754,.697,.749],[.964,.799,.875]]
      : modelS ? [[.429,.675,.720],[.62,.69,.758],[.82,.723,.782],[.958,.76,.853]]
      : [[.443,.674,.740],[.655,.727,.777],[.974,.79,.862]];
    pair(rear,red,tail,.026);
    if(model3) {
      // Returning the light guide down the outer shoulder gives the lens depth in chase view.
      pair(rear,red,[[.902,.725,.751],[.933,.742,.825],[.962,.771,.859]],.031);
      pair(rear,red,[[.704,.670,.690],[.891,.702,.725],[.942,.751,.772]],.032);
    } else if (modelS) {
      rear.band(alloy,[[-.64,.758,.772],[-.42,.739,.752],[0,.731,.743],[.42,.739,.752],[.64,.758,.772]],.023);
      pair(rear,red,[[.475,.725,.742],[.63,.751,.767],[.83,.778,.798],[.95,.818,.840]],.030);
      pair(rear,red,[[.846,.728,.746],[.95,.774,.831]],.031);
      const guide = material(0xffc5b3,.07,.26,0xff644d);
      guide.emissiveIntensity = 3.45;
      guide.toneMapped = false;
      pair(rear,guide,[[.482,.687,.703],[.62,.710,.728],[.82,.742,.761],[.947,.790,.811]],.035);
    } else {
      rear.stripe(alloy,-.62,.62,.725,.75,.026);
      pair(rear,red,[[.523,.674,.719],[.736,.656,.727],[.947,.728,.784]],.027);
    }
  }
  rear.stripe(black,-.18,.18,.45,.603,.012);
  if(!truck) rear.stripe(alloy,-.14,.14,.544,.567,.026);
  if (modelS) {
    // The deck lip follows the rounded tail and tapers down into each shoulder.
    const lip = Array.from({length:17},(_,i)=>{
      const u = -.86 + 1.72*i/16;
      const [x,y,z]=crossPoint(crest[2],u);
      const taper=1-Math.pow(Math.abs(u)/.86,3);
      return [[x,y+.004,z+.060],[x,y+.014+.024*taper,z-.016],
        [x,y+.010+.020*taper,z-.035],[x,y+.002,z-.035]];
    });
    smoothPanel(paint,lip);
  }
  if (xModel) {
    const z = -half*.83;
    const y = p.h+.34;
    box(paint,0,y,z,w*1.59,.035,.20);
    for (const side of [-1,1]) {
      rod(black,[side*w*.60,y-.13,z+.02],[side*w*.63,y,z],.027);
      const roofEdge=canopy.find((_,index)=>roofProfile[index]===p.roof[3])[side<0?1:4];
      rod(black,roofEdge,[side*w*.20,roofEdge[1]+.039,roofEdge[2]],.012,4);
    }
  }
  if (hatch) {
    for(const side of [-1,1]) {
      for(let i=0;i<3;i++) {
        const z=-half*(.74+i*.035);
        rod(black,[side*w*.877,p.h+.30-i*.048,z],[side*w*.897,p.h+.23-i*.048,z-.055],.015,4);
      }
    }
  }
  // Small rear details read at chase distance and follow the actual curved shell.
  // Geometry stays in the existing finish batches, without extra car draw calls.
  if(!truck) {
    pair(rear,red,[[.69,.165,.194],[.83,.19,.225]],.033);
    rear.stripe(alloy,-.13,.13,.471,.543,.030);
    for(let i=-3;i<=3;i++) {
      rear.stripe(black,i*.027-.006,i*.027+.005,.489,.525,.034);
    }
    // Fine trunk reveal beneath the shoulder and the inset license-plate well.
    rear.band(black,[[-.39,.793,.799],[0,.797,.803],[.39,.793,.799]],.014);
    for(const side of [-1,1]) {
      rear.stripe(black,side*.38-.009,side*.38+.009,.40,.421,.017);
      rear.stripe(alloy,side*.38-.003,side*.38+.003,.404,.414,.020);
    }
    // Separate lower diffuser vanes and a narrow painted return on the lip.
    for(const x of [-.52,-.26,0,.26,.52]) {
      box(black,x,.245,-half+.092,.022,.115,.24);
    }
    if(model3) {
      pair(rear,red,[[.47,.672,.689],[.73,.675,.696],[.95,.746,.765]],.029);
      // A narrow hot filament inside the red lens keeps the bent signature
      // visible in shadow without washing out the surrounding paint.
      const filament=material(0xff9878,.04,.27,0xff6545);
      filament.emissiveIntensity=2.1;
      filament.toneMapped=false;
      pair(rear,filament,[[.492,.707,.723],[.754,.722,.737],[.947,.832,.853]],.039);
      pair(rear,filament,[[.919,.762,.776],[.951,.797,.848]],.040);
      const valance=[[-.91,.016,.105],[-.76,.022,.203],[-.55,.025,.212],
        [0,.034,.168],[.55,.025,.212],[.76,.022,.203],[.91,.016,.105]];
      rear.band(black,valance,.026);
      pair(rear,red,[[.676,.172,.189],[.825,.172,.205],[.848,.174,.190]],.041);
      rear.band(black,[[-.82,.596,.61],[-.64,.433,.447],[-.33,.386,.398],
        [.33,.386,.398],[.64,.433,.447],[.82,.596,.61]],.023);
      // The brushed-metal deck emblem is physically attached to the lid.
      rear.band(alloy,[[-.056,.866,.873],[0,.855,.880],[.056,.866,.873]],.031);
      rear.band(alloy,[[-.011,.849,.857],[0,.802,.859],[.011,.849,.857]],.032);
      const tailRow=crest[2];
      for(let i=1;i<tailRow.length;i++) {
        const a=tailRow[i-1].slice(), b=tailRow[i].slice();
        a[1]+=.018;b[1]+=.018;
        rod(paint,a,b,.014,6);
      }
    }
    // Rear heated-glass traces follow the canopy, rather than floating boxes.
    for(let k=3;k<Math.min(steps+5,canopy.length-1);k+=2) {
      const row=canopy[k];
      const left=blend(row[1],row[2],.35), right=blend(row[4],row[3],.35);
      left[1]+=.006;right[1]+=.006;
      const center=blend(row[2],row[3],.5);center[1]+=.020;
      rod(rotor,left,center,.0018,3);rod(rotor,center,right,.0018,3);
    }
  }
  // Animate wheel geometry inside its existing material batch.
  for(const [mat,data] of batches) {
    if(!data.pos.length) { mat.dispose(); continue; }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(data.normal,3));
    if (data.wheels) {
      const pivots = new Float32Array(data.pos.length);
      for (const { start, count, x, z, mode } of data.wheels) {
        for (let i = start; i < start + count; i++) {
          pivots[i*3] = x;
          pivots[i*3+1] = z;
          pivots[i*3+2] = mode;
        }
      }
      geo.setAttribute('wheelPivot',new T.BufferAttribute(pivots,3));
      const finish = mat.onBeforeCompile;
      const finishKey = mat.customProgramCacheKey();
      mat.onBeforeCompile = shader => {
        finish(shader);
        shader.uniforms.wheelSteering = motion.steering;
        shader.uniforms.wheelSpin = motion.spin;
        shader.vertexShader = `
          attribute vec3 wheelPivot;
          uniform float wheelSteering;
          uniform float wheelSpin;
          vec3 turnWheel(vec3 point) {
            float spin = wheelPivot.z > 1.5 ? wheelSpin : 0.;
            float steer = wheelPivot.y > 0. ? wheelSteering : 0.;
            float s = sin(spin), c = cos(spin);
            point.yz = mat2(c,s,-s,c) * point.yz;
            s = sin(steer);
            c = cos(steer);
            point.xz = mat2(c,-s,s,c) * point.xz;
            return point;
          }
        ` + shader.vertexShader.replace('#include <beginnormal_vertex>', `
          #include <beginnormal_vertex>
          if (wheelPivot.z > .5) objectNormal = turnWheel(objectNormal);
        `).replace('#include <begin_vertex>', `
          #include <begin_vertex>
          if (wheelPivot.z > .5) {
            vec3 center = vec3(wheelPivot.x,${p.r},wheelPivot.y);
            transformed = center + turnWheel(transformed-center);
          }
        `);
      };
      mat.customProgramCacheKey = () => `wheels-${p.r}-${finishKey}`;
    }
    geo.computeBoundingSphere();
    group.add(new T.Mesh(geo,mat));
  }
  return group;
}
