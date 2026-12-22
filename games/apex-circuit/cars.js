import { sampleDriver } from './bypass.js?v=45';
import * as T from './vendor/three.module.min.js';
import { track } from './track.js?v=45';
import { buildRoadCar } from './road-cars.js?v=45';

const box = new T.BoxGeometry();
const tire = new T.CylinderGeometry(.37, .37, .22, 28);
const rim = new T.CylinderGeometry(.258, .258, .022, 24);
const tube = new T.CylinderGeometry(1, 1, 1, 20);
const designRows = [
  ['vector', '27', 0xe99a25, 0xffeed1, .55, .10, 1.16],
  ['raptor', '08', 0xc92c27, 0xf8c5ac, .68, -.12, 1.13],
  ['vortex', '51', 0xe7e6dc, 0x32aea9, .53, -.03, 1.08],
  ['nova', '13', 0x175cc7, 0xffc45c, .47, .24, 1.22],
  ['pulse', '35', 0x278b78, 0xf4de70, .50, .12, 1.12]
];
const liveries = designRows.map(([id, number, body, stripe, cabin, offset, roof]) =>
  ({id, number, body, stripe, cabin, offset, roof}));

// Sample longitudinal sections with shared vertices so highlights flow around the arches.
function loft(rows, section) {
  const centers = new T.CatmullRomCurve3(rows.map(([z, w, base]) => new T.Vector3(w, base, z)), false, 'catmullrom', .36);
  const heights = new T.CatmullRomCurve3(rows.map(([z, , , top], i) => new T.Vector3(i, top, z)), false, 'catmullrom', .36);
  const vertices = [], indices = [];
  const steps = (rows.length - 1) * 5, n = section.length;
  for (let i = 0; i <= steps; i++) {
    const mid = centers.getPoint(i / steps), high = heights.getPoint(i / steps).y;
    for (const [x, y] of section) vertices.push(x * mid.x, mid.y + (high - mid.y) * y, mid.z);
    if (i === steps) continue;
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + (j + 1) % n;
      indices.push(a, b, a + n, b, b + n, a + n);
    }
  }
  for (let j = 1; j < n - 1; j++) {
    indices.push(0, j + 1, j, steps * n, steps * n + j, steps * n + j + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const bodySection = [[-.76,0],[.76,0],[.97,.14],[1,.39],[.97,.62],[.87,.81],[.67,.94],[.37,.99],[0,1],[-.37,.99],[-.67,.94],[-.87,.81],[-.97,.62],[-1,.39],[-.97,.14]];
const dome = [[-.92,0],[.92,0],[1,.1],[.96,.35],[.84,.60],[.65,.82],[.38,.96],[0,1],[-.38,.96],[-.65,.82],[-.84,.60],[-.96,.35],[-1,.1]];
const wingSection = [[-.80,.10],[.55,0],[.91,.11],[1,.32],[.88,.57],[.58,.80],[.06,1],[-.42,.78],[-.82,.45],[-1,.23]];
const dark = new T.MeshStandardMaterial({color:0x181e24, roughness:.36, metalness:.4});
const rubber = new T.MeshStandardMaterial({color:0x101114, roughness:.93});
const metal = new T.MeshStandardMaterial({color:0x888e94, roughness:.28, metalness:.67});
const headlight = new T.MeshBasicMaterial({color:0xe1faff});
const taillight = new T.MeshBasicMaterial({color:0xff2b27, toneMapped:false});
function buildBody(model, d, envMap) {
  const paint = new T.MeshPhysicalMaterial({color:d.body, metalness:.55, roughness:.24, clearcoat:1, clearcoatRoughness:.11, envMap, envMapIntensity:1.1});
  const glass = new T.MeshPhysicalMaterial({color:0x263945, metalness:.73, roughness:.13, clearcoat:1, envMap, envMapIntensity:1.28});
  const stripe = new T.MeshStandardMaterial({color:d.stripe, metalness:.23, roughness:.32});
  const buckets = new Map(), transform = new T.Object3D();
  function part(material, geometry, x=0, y=0, z=0, sx=1, sy=1, sz=1, rx=0, ry=0, rz=0) {
    transform.position.set(x,y,z);
    transform.scale.set(sx,sy,sz);
    transform.rotation.set(rx,ry,rz);
    transform.updateMatrix();
    const g = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(transform.matrix);
    const bucket = buckets.get(material) || {positions:[], normals:[]};
    for (const value of g.attributes.position.array) bucket.positions.push(value);
    for (const value of g.attributes.normal.array) bucket.normals.push(value);
    buckets.set(material,bucket);
    g.dispose();
  }
  const block = (mat,...args) => part(mat,box,...args);
  function skin(mat,rows,section=bodySection,x=0,z=0) {
    const g=loft(rows,section);
    part(mat,g,x,0,z);
    g.dispose();
  }
  const power=d.id==='raptor', compact=d.id==='nova', vector=d.id==='vector';
  const nose = compact ? 1.98 : vector ? 2.10 : 2.04;
  const splitterWidth = power ? .90 : vector ? .78 : .85;
  const fenderTip = nose - (power ? .032 : .060);
  skin(dark,[[-2.09,.92,.16,.43],[-1.94,1.04,.14,.47],[-1.53,1.09,.13,.48],[-.25,.99,.13,.40],
    [1.34,1.07,.13,.43],[nose-.17,1.01,.13,.245],[nose+.024,splitterWidth,.144,.203]]);
  skin(paint,[[-2.02,.90,.445,.68],[-1.90,1.00,.42,.76],[-1.68,1.04,.38,.81],[-1.15,1.01,.35,.82],[-.42,.88,.26,.76],
    [.45,.82,.29,.67],[1.20,.98,.29,power?.71:.57],[nose-.25,.98,.227,compact?.432:.46],
    [nose-.092,.92,.208,.366],[nose-.020,.84,.207,.301],[nose,.77,.22,.272]]);

  // Drape the lens over the same sampled surface as the painted wheel fairing.
  function lens(material, fender, x, from, to, edges, lift) {
    const surface = fender.getAttribute('position');
    const n = dome.length, last = surface.count / n - 1;
    const vertices = [], indices = [];
    for(let row=last-from;row<=last-to;row++) {
      const t=(row-last+from)/(from-to);
      const [a,b]=edges(t);
      for(let j=0;j<=6;j++) {
        const across = T.MathUtils.lerp(a,b,j/6);
        const left = row*n+Math.floor(across), right=left+1, f=across%1;
        vertices.push(T.MathUtils.lerp(surface.getX(left),surface.getX(right),f),
          T.MathUtils.lerp(surface.getY(left),surface.getY(right),f)+lift,
          surface.getZ(left)+lift*t*.7);
        if(row===last-from || j===0) continue;
        const current=vertices.length/3-1;
        indices.push(current-8,current-7,current-1,current-7,current,current-1);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    part(material,geometry,x);
    geometry.dispose();
  }
  // Long separate wheel fairings leave deep venturi channels alongside the cockpit.
  for (const side of [-1,1]) {
    const fender=loft([[-2.04,.12,.46,.64],[-1.90,.22,.435,.79],[-1.72,.285,.44,.92],[-1.36,.31,.54,power?1.02:.98],
      [-1.03,.29,.47,.94],[-.62,.19,.27,.78],[-.16,.10,.24,.51],[.39,.085,.27,.48],[.76,.18,.40,.71],
      [1.16,.275,.55,compact?.99:.92],[1.46,.28,.53,.89],[fenderTip-.26,.245,.32,.695],
      [fenderTip-.115,.201,.261,.561],[fenderTip-.034,.163,.242,.453],[fenderTip,.131,.25,.399]],dome);
    const offset=side*.866;
    const lampRear=compact?11:power?14:16;
    part(paint,fender,offset);
    lens(dark,fender,offset,lampRear,2,t=>[6.1-1.4*t,7.9+1.4*t],.009);
    if(power) {
      lens(headlight,fender,offset,lampRear-2,3,t=>[6.5-1.26*t,6.82-1.18*t],.016);
      lens(headlight,fender,offset,lampRear-2,3,t=>[7.18+1.18*t,7.5+1.26*t],.016);
    } else if(compact) {
      lens(headlight,fender,offset,8,4,t=>[6.12-.45*t,7.88+.45*t],.019);
    } else {
      lens(headlight,fender,offset,lampRear-2,3,t=>[6.68-1.12*t,7.32+1.12*t],.016);
    }
    fender.dispose();
    block(dark,side*1.025,.245,0,.15,.095,1.30,0,side*.045);
    for (const z of [-1.31,1.23]) {
      part(rubber,tire,side*1.015,.38,z,1,1,1,0,0,Math.PI/2);
      part(metal,rim,side*1.124,.38,z,1,1,1,0,0,Math.PI/2);
      part(dark,rim,side*1.137,.38,z,.86,.55,.86,0,0,Math.PI/2);
      for (let i=0;i<7;i++) {
        const a=i*Math.PI*2/7;
        block(metal,side*1.148,.38+.11*Math.cos(a),z+.11*Math.sin(a),.013,.19,.035,a+.24);
      }
    }
    for (let i=0;i<5;i++) {
      const z=-1.63+i*.074, y=(power?1.02:.98)-.043*Math.pow((z+1.35)/.34,2);
      block(dark,side*.865,y+.006,z,.31,.014,.044);
    }
    block(dark,side*.74,.586,-2.018,.55,.154,.12,0,side*.11,side*.068);
    for (let i=0;i<7;i++) block(taillight,side*(.53+i*.066),.597+i*.004,-2.085+i*.006,.052,.035,.02);
    part(metal,tube,side*.29,.385,-2.035,.106,.19,.095,Math.PI/2);
    part(rubber,tube,side*.29,.385,-2.134,.076,.016,.067,Math.PI/2);
    for(const x of [.48,.87]) block(dark,side*x,.228,-1.94,.036,.25,.34,-.12,side*.08);
  }
  skin(glass,[[-1.21,.22,.755,.802],[-.93,d.cabin*.81,.765,d.roof*.87],[-.52,d.cabin,.70,d.roof*.985],[-.16,d.cabin,.70,d.roof],[.27,d.cabin*.92,.66,d.roof*.94],[.65,d.cabin*.73,.63,.91],[.91,d.cabin*.46,.63,.70]],dome,0,d.offset);
  // Flying buttresses taper from the rear wheel shoulders to the cabin roof.
  for(const side of [-1,1]) {
    skin(paint,[[-1.67,.061,.762,.817],[-1.27,.098,.768,.884],[-.89,.082,.767,d.roof*.845],[-.55,.046,.757,d.roof*.87],[-.23,.023,.745,d.roof*.82]],dome,side*d.cabin*.77,d.offset);
  }
  skin(stripe,[[-2.019,.187,.733,.738],[-1.77,.19,.802,.807],[-1.49,.188,.818,.824],[-1.25,.175,.824,.829],[-1.08,.13,.817,.822]]);
  if(power || compact || d.id==='vortex') {
    const h=power?1.12:compact?1.03:.98;
    const span=power?1.08:compact?.98:1.02;
    const chord=power?.195:.133;
    for (const side of [-1,1]) {
      block(dark,side*.63,(h+.73)/2,-1.75,.046,h-.72,.20,-.22);
      const tip=loft([[-.19,.020,h-.026,h+.014],[-.11,.026,h-.060,h+.081],
        [.07,.026,h-.058,h+.074],[.17,.018,h-.037,h+.036]],dome);
      part(paint,tip,side*span,0,-1.79,1,1,1,-.10);
      tip.dispose();
    }
    const wing=loft([[-span,chord*.63,h-.018,h+.022],[-span*.78,chord*.91,h-.031,h+.029],
      [0,chord,h-.037,h+.030],[span*.78,chord*.91,h-.031,h+.029],[span,chord*.63,h-.018,h+.022]],wingSection);
    part(dark,wing,0,0,-1.78,1,1,1,0,Math.PI/2);
    wing.dispose();
  }
  const decalCanvas=document.createElement('canvas');
  decalCanvas.width=128; decalCanvas.height=96;
  const ctx=decalCanvas.getContext('2d');
  ctx.fillStyle='#1a1a1c'; ctx.font='italic 900 74px Arial'; ctx.textAlign='center'; ctx.fillText(d.number,62,75);
  const texture=new T.CanvasTexture(decalCanvas); texture.colorSpace=T.SRGBColorSpace;
  const decal=new T.Mesh(new T.PlaneGeometry(.34,.32),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  decal.rotation.set(-Math.PI/2-.054,0,Math.PI);
  decal.position.set(0,.829,-1.55);
  model.add(decal);
  for(const [material, bucket] of buckets) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(bucket.positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(bucket.normals,3));
    model.add(new T.Mesh(g,material));
  }
}

function carReflection() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 128);
  sky.addColorStop(0, '#5b87b4');
  sky.addColorStop(.39, '#b7d2e4');
  sky.addColorStop(.49, '#eab789');
  sky.addColorStop(.54, '#3d5758');
  sky.addColorStop(1, '#152334');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#fff1ce';
  ctx.fillRect(13, 31, 62, 19);
  ctx.fillStyle = '#dcefff';
  ctx.fillRect(128, 21, 65, 10);
  const light = new T.CanvasTexture(canvas);
  light.colorSpace = T.SRGBColorSpace;
  light.mapping = T.EquirectangularReflectionMapping;
  return light;
}

function shadowStamp() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 208;
  const ctx = canvas.getContext('2d');
  // Draw outside the canvas and keep only the blurred shadow, so the contact
  // patch has no hard rectangle inside it.
  ctx.shadowColor = '#0b0a14';
  ctx.shadowOffsetX = 400;
  for (const [blur, x, y, width, height] of [
    [26, 27, 26, 74, 156], [12, 30, 34, 68, 140], [9, 22, 42, 20, 30], [9, 86, 42, 20, 30],
    [9, 22, 136, 20, 30], [9, 86, 136, 20, 30]
  ]) {
    ctx.shadowBlur = blur;
    ctx.globalAlpha = .62;
    ctx.fillRect(x - 400, y, width, height);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map: texture, transparent: true, opacity: .40, depthWrite: false});
}

const boostShapes = {
  needle: { width: .56, length: 2.31, sway: .014, rhythm: 12 },
  fork: { width: .71, length: 1.94, sway: .026, rhythm: 11 },
  pulse: { width: .69, length: 1.70, sway: .016, rhythm: 8 },
  ribbon: { width: .66, length: 2.15, sway: .045, rhythm: 6 },
  plume: { width: .92, length: 1.79, sway: .022, rhythm: 10 }
};
const prototypeBoost = {
  vector: { boostStyle: 'needle', boostColor: 0xffc15a },
  raptor: { boostStyle: 'plume', boostColor: 0xff6334 },
  nova: { boostStyle: 'pulse', boostColor: 0x719fff },
  vortex: { boostStyle: 'fork', boostColor: 0x64e8e1 },
  pulse: { boostStyle: 'ribbon', boostColor: 0xffe482 }
};
const boostStyles = Object.keys(boostShapes);
// Two crossed sheets give each jet height without adding another draw call.
const exhaustVolume = new T.BufferGeometry();
exhaustVolume.setAttribute('position', new T.Float32BufferAttribute([
  -.8,-.48,0, .8,.48,0, -.8,-.48,-1, .8,.48,-1,
  -.8,.48,0, .8,-.48,0, -.8,.48,-1, .8,-.48,-1
], 3));
exhaustVolume.setAttribute('uv', new T.Float32BufferAttribute([
  0,0, 1,0, 0,1, 1,1, 0,0, 1,0, 0,1, 1,1
], 2));
exhaustVolume.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]);

function exhaustMaterial() {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending,
    side: T.DoubleSide, forceSinglePass: true,
    uniforms: { flameColor: { value: new T.Color() }, time: { value: 0 }, style: { value: 0 }, power: { value: 1 } },
    vertexShader: `
      varying vec2 flame;
      void main() {
        flame = uv;
        vec3 p = position;
        p.y += .05 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 flameColor;
      uniform float time, style, power;
      varying vec2 flame;
      float bend(float v, float seed) {
        return sin(v * 16.0 + seed) * .56 + sin(v * 31.0 - seed * 1.4) * .27
             + sin(v * 63.0 + seed * 2.1) * .12;
      }
      void main() {
        float t = flame.y;
        float x = (flame.x - .5) * 1.6;
        float flow = t - time * .92;
        float width = .064 + .16 * sin(t * 3.14159);
        if (style == 0.0) width *= .73;
        if (style == 4.0) width *= 1.24;
        if (style == 2.0) width *= 1.0 + .18 * t * sin(flow * 29.0);
        float spine = t * bend(flow, 2.4) * (style == 3.0 ? .16 : .055);
        float radial = (x - spine) / width;
        float gas = exp(-radial * radial * 1.4);
        float filaments = 0.0;
        for (int i = 0; i < 2; i++) {
          float n = float(i);
          float strand = spine + width * (bend(flow, n * 2.71) * .34 + (n - .5) * .66);
          if (style == 1.0) strand += (n - .5) * t * .16;
          float d = (x - strand) / (.025 + .014 * t);
          filaments += exp(-d*d) * (.70 + .30 * sin(flow * 23.0 + n));
        }
        float fade = 1.0 - smoothstep(.28, .96, t);
        vec3 tint = normalize(max(flameColor, vec3(.002)));
        float warm = smoothstep(.12,.65,tint.r-max(tint.g,tint.b));
        vec3 ember = mix(tint, vec3(1.,.035,.012), warm);
        vec3 hot = mix(mix(tint,vec3(1.),.40), vec3(1.,.37,.045), warm);
        float core = exp(-t * 8.0 - radial * radial * 3.5);
        float cells = .76 + .24 * sin(flow * 39. + 1.5 * sin(flow * 17.));
        vec3 light = ember * gas * (.29 + .24*cells)
                   + mix(ember, hot, exp(-t*4.)) * filaments * (.17 + .26*cells)
                   + hot * gas * exp(-t*5.) * .57 + vec3(1.,.94,.78) * core * 1.38;
        gl_FragColor = vec4(light, fade * power);
        #include <colorspace_fragment>
      }
    `
  });
}

// Local road-space light pool, broken into flecks along the pavement grain.
function exhaustReflection() {
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { tint: { value: new T.Color() }, phase: { value: 0 }, spacing: { value: .45 }, power: { value: 0 } },
    vertexShader: `
      varying vec2 road;
      void main() {
        road = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      uniform float phase, spacing, power;
      varying vec2 road;
      void main() {
        float t = road.y;
        float x = (road.x - .5) * 3.4;
        float dist = (abs(x) - spacing - t * .13) / (.14 + .30 * t);
        float pool = exp(-dist * dist) * (1. - smoothstep(.13, 1., t)) * smoothstep(0., .12, t);
        vec2 grain = floor(vec2(x * 57. + sin(t * 137.) * 1.7, t * 370. + phase));
        float fleck = fract(sin(dot(grain, vec2(39.7, 17.1))) * 4127.1);
        vec3 reflected = mix(tint, vec3(1.,.062,.012), smoothstep(.12,.65,tint.r-max(tint.g,tint.b)));
        gl_FragColor = vec4(reflected * pool * (.10 + .38 * pow(fleck, 4.)) * power, 1.);
      }
    `
  });
  const geometry = new T.PlaneGeometry(3.4, 2.8).rotateX(-Math.PI / 2).translate(0, 0, -3.);
  const mesh = new T.Mesh(geometry, material);
  mesh.renderOrder = 3;
  return mesh;
}

function tuneExhaust(visual, spec) {
  const style = boostShapes[spec.boostStyle] ? spec.boostStyle : 'needle';
  const settings = boostShapes[style];
  const [spacing, height, rear] = visual.roadBody?.userData.boostOutlet ?? [.29, .385, -2.147];
  visual.boostProfile = { ...settings, style };
  for (const [index, jet] of visual.jets.children.entries()) {
    const side = index === 0 ? -1 : 1;
    jet.position.set(side * spacing, height, rear);
    jet.material.uniforms.flameColor.value.setHex(spec.boostColor);
    jet.material.uniforms.style.value = boostStyles.indexOf(style);
  }
  if (visual.reflectionPool) {
    visual.reflectionPool.material.uniforms.tint.value.setHex(spec.boostColor);
    visual.reflectionPool.material.uniforms.spacing.value = spacing;
  }
}

export function buildCars(scene) {
  const reflection = carReflection();
  const shadowGeometry = new T.PlaneGeometry(3.45, 5.8).rotateX(-Math.PI / 2);
  const shadowMaterial = shadowStamp();

  const visuals = liveries.map((design, id) => {
    const model = new T.Group();
    const shadow = new T.Mesh(shadowGeometry, shadowMaterial.clone());
    shadow.renderOrder = 2;
    const body = new T.Group();
    buildBody(body, design, reflection);
    model.add(body);
    const jets = new T.Group();
    for (let index = 0; index < 2; index++) {
      const flame = new T.Mesh(exhaustVolume, exhaustMaterial());
      flame.renderOrder = 3;
      jets.add(flame);
    }
    model.add(jets);
    scene.add(shadow, model);
    const visual = { model, shadow, jets, body, id: design.id, thrust: 0 };
    if (id === 0) {
      visual.reflectionPool = exhaustReflection();
      scene.add(visual.reflectionPool);
    }
    tuneExhaust(visual, { id: design.id, ...prototypeBoost[design.id] });
    return visual;
  });
  visuals[0].roadBodies = new Map();
  visuals[0].reflection = reflection;
  return visuals;
}

export function selectVehicle(visuals, vehicle, roadRoster) {
  const player = visuals[0];
  for (const visual of visuals) {
    visual.roadBody?.removeFromParent();
    visual.roadBody = null;
    visual.roadId = null;
    visual.body.visible = !vehicle.cosmetic;
  }
  if (vehicle.cosmetic) {
    const selected = roadRoster.findIndex(spec => spec.id === vehicle.id);
    for (const [index, visual] of visuals.entries()) {
      const spec = roadRoster[(selected + index) % roadRoster.length];
      const { id } = spec;
      let body = player.roadBodies.get(id);
      if (!body) {
        body = buildRoadCar(id);
        player.roadBodies.set(id, body);
      }
      visual.model.add(body);
      visual.roadBody = body;
      visual.roadId = id;
      tuneExhaust(visual, spec);
    }
    return;
  }
  for (const visual of visuals) tuneExhaust(visual, { id: visual.id, ...prototypeBoost[visual.id] });
  const other = visuals.find(v => v.id === vehicle.id);
  if (!other || player === other) { tuneExhaust(player, vehicle); return; }
  const previous = player.body, previousId = player.id;
  player.model.add(other.body);
  other.model.add(previous);
  player.body = other.body;
  player.id = other.id;
  other.body = previous;
  other.id = previousId;
  tuneExhaust(player, vehicle);
  tuneExhaust(other, { id: other.id, ...prototypeBoost[other.id] });
}

const sample = {};
const touchdown = {};
export function drivingPose(course, car, target, p = sample) {
  sampleDriver(course, car, car.distance, p);
  target.x = p.x - p.dz * car.lane;
  target.z = p.z + p.dx * car.lane;
  target.y = p.y + p.bank * car.lane + car.air + .02;
  target.yaw = Math.atan2(p.dx, p.dz) - car.slip;
  let pitch = Math.atan(p.slope);
  if (car.flight) {
    const { launch, span } = car.flight;
    const flightProgress = (car.distance - launch) / span;
    course.sample(launch + span, touchdown);
    pitch = T.MathUtils.lerp(T.MathUtils.clamp(car.pitch, -.34, .23),
      Math.atan(touchdown.slope), T.MathUtils.smoothstep(flightProgress, .76, 1));
  }
  target.pitch = -pitch;
  target.roll = Math.atan(-p.bank) - car.slip * .025;
  return target;
}

export function buildPracticeGhost(scene) {
  const ghost = new T.Group();
  ghost.name = 'personal-best-ghost';
  const body = new T.Mesh(
    loft([[-2.02,.69,.37,.66],[-1.63,1.01,.27,.86],[-.84,1.04,.23,.90],
      [.78,1.02,.24,.88],[1.61,.91,.24,.75],[2.05,.70,.32,.58]],bodySection),
    new T.MeshBasicMaterial({color:0x81f3dd,transparent:true,opacity:.31,depthWrite:false})
  );
  const cabin = new T.Mesh(
    loft([[-1.29,.62,.78,.95],[-.68,.72,.83,1.31],[.22,.71,.84,1.32],[1.16,.64,.80,.89]],dome),
    new T.MeshBasicMaterial({color:0x60c6bc,transparent:true,opacity:.37,depthWrite:false})
  );
  const lights = new T.Mesh(
    new T.BoxGeometry(1.34,.045,.024),
    new T.MeshBasicMaterial({color:0xd3fff2,transparent:true,opacity:.72,depthWrite:false})
  );
  lights.position.set(0,.52,-2.025);
  ghost.add(body,cabin,lights);
  ghost.visible = false;
  scene.add(ghost);
  return ghost;
}

// Real shadows need every body panel in the shadow map; the stamp under the car
// then only darkens the contact area.
export function castCarShadow(visual, live) {
  const body = visual.roadBody || visual.body;
  if (visual.casting === live && visual.caster === body) return;
  visual.casting = live;
  visual.caster = body;
  body.traverse(piece => {
    if (piece.isMesh && piece.material.isMeshStandardMaterial) piece.castShadow = piece.receiveShadow = live;
  });
}

const visualPose = {};
export function driveCar(visual, car, boosting, elapsed, course = track, dt = 0) {
  const { x, y: rideHeight, z, yaw: heading, pitch, roll } = drivingPose(course, car, visualPose);
  const p = sample;
  const y = p.y + p.bank * car.lane;
  visual.model.position.set(x, rideHeight, z);
  const wheels = visual.roadBody?.userData.wheelMotion;
  if (wheels) {
    wheels.alpine.value = Number((course.theme || course.id) === 'summit');
    wheels.marina.value = Number(course.id === 'sunset');
    const steering = dt && car.air < .24 ? T.MathUtils.clamp(car.slip * 1.05, -.28, .28) : 0;
    wheels.steering.value = dt ? T.MathUtils.damp(wheels.steering.value, steering, 17, dt) : 0;
    if (dt) wheels.spin.value = (wheels.spin.value + car.speed * dt / wheels.radius) % (2 * Math.PI);
  }
  const weightTransfer = wheels && dt ? wheels.steering.value * .16 : 0;
  visual.model.rotation.set(pitch, heading, roll + weightTransfer, 'YXZ');
  const marker = (car.distance % course.length + course.length) % course.length;
  visual.shadow.visible = !course.gaps.some(gap => gap.start <= marker && marker < gap.end);
  // The sun map already draws the slanted shadow when it is live.
  const cast = visual.casting ? 0 : .12 + car.air * .72;
  const offsetX = -.78 * cast;
  const offsetZ = .63 * cast;
  const groundHeight = p.slope * (p.dx * offsetX + p.dz * offsetZ)
    + p.bank * (-p.dz * offsetX + p.dx * offsetZ);
  visual.shadow.position.set(x + offsetX, y + groundHeight + .064, z + offsetZ);
  visual.shadow.rotation.set(-Math.atan(p.slope), heading, Math.atan(-p.bank), 'YXZ');
  const spread = 1 + car.air * .15;
  visual.shadow.scale.set(spread, 1, spread * 1.05);
  visual.shadow.material.opacity = (visual.casting ? .78 : .84) / (1 + car.air * (visual.casting ? 1.9 : .24));
  visual.thrust = boosting ? (dt ? Math.min(1, Math.max(.62, visual.thrust + dt * 14)) : 1)
    : dt ? Math.max(0, visual.thrust - dt * 15) : 0;
  const { thrust } = visual;
  // Keep the shell planted under acceleration while allowing a small, reversible
  // steering lean. This is local to the visual shell and does not alter race
  // physics or the input handlers.
  const shell = visual.roadBody || visual.body;
  if (shell) {
    // The tires and outlets share this transform. Keep the wheels on the
    // asphalt and leave all height changes in flight to drivingPose.
    const squat = dt && car.air <= 0 ? thrust * .018 : 0;
    const steerLean = dt ? T.MathUtils.clamp(car.slip * .030, -.042, .042) : 0;
    shell.position.y = -squat;
    shell.rotation.x = -squat * .22;
    shell.rotation.z = -steerLean;
    visual.jets.position.copy(shell.position);
    visual.jets.quaternion.copy(shell.quaternion);
  }
  visual.jets.visible = thrust > 0;
  if (visual.reflectionPool) {
    const pool = visual.reflectionPool;
    pool.visible = thrust > 0 && visual.shadow.visible && car.air < .24;
    if (pool.visible) {
      pool.position.set(x, y + .083, z);
      pool.rotation.set(-Math.atan(p.slope), heading, Math.atan(-p.bank), 'YXZ');
      pool.material.uniforms.phase.value = Math.floor(elapsed * 18);
      const theme = course.theme || course.id;
      pool.material.uniforms.power.value = thrust * (theme === 'metro' ? .84 : theme === 'sunset' ? .62 : .46);
    }
  }
  if (!visual.jets.visible) return;
  const { width, length, style, rhythm, sway } = visual.boostProfile;
  for (let i = 0; i < visual.jets.children.length; i++) {
    const jet = visual.jets.children[i];
    const phase = elapsed * rhythm + i * .8;
    const pulse = 1 + Math.sin(phase) * (style === 'pulse' ? .105 : .05);
    const side = i === 0 ? -1 : 1;
    jet.scale.set(side * width * 1.08 * pulse, width * .70 * pulse, length * (.42 + .68 * thrust) * pulse);
    jet.rotation.y = car.slip * .27 + Math.sin(phase * .65) * sway - side * .075;
    jet.material.uniforms.time.value = elapsed + i * .051;
    jet.material.uniforms.power.value = thrust;
  }
}
