import * as THREE from 'three'
import { actorShells } from './actor-shells.js'
import navalUrl from './art/naval-steel.webp?inline'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RUSH_LIMIT } from './rush.js'
import stoneGrainUrl from './art/tidal-basalt.webp?inline'

import skyUrl from './art/storm-sky.webp?inline'
import metalUrl from './art/forged-steel.webp?inline'

const PI = Math.PI
const palette = {
  stone: 0x827d72,
  top: 0xbcb4a2,
  mortar: 0x585755,
  shadow: 0x4a4c50,
  clay: 0x927144,
  copper: 0xc77652,
  darkCopper: 0x754a45,
  brass: 0xb78b50,
  ceramic: 0x1e786e,
}
const suit = {
  orange: 0xb35131, orangeLight: 0xee9d58, ivory: 0xe9d9a2,
  leather: 0x704537, glove: 0x593d38, teal: 0x26766e, steel: 0x6b7d82,
  slate: 0x405965, plum: 0x725160, violet: 0x996c7b, lilac: 0xb8a9b1,
}

const primitive = {
  ...actorShells,
  box: new THREE.BoxGeometry(),
  hood: new THREE.CylinderGeometry(.29,.50,1,6),
  ring: new THREE.TorusGeometry(.5,.065,5,24),
  blade: new THREE.CylinderGeometry(.16,.50,1,3),
  post: new THREE.CylinderGeometry(0.41, 0.5, 1, 8),
  drum: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  rib: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  cap: new THREE.SphereGeometry(0.5, 9, 5, 0, PI * 2, 0, PI / 2),
  oval: new THREE.SphereGeometry(0.5, 9, 6),
  facet: new THREE.IcosahedronGeometry(0.62, 0),
  stone: new THREE.DodecahedronGeometry(0.61, 0),
  pennant: silhouette([[-0.5, 0.5], [0.5, 0.5], [0.39, -0.29], [0, -0.5], [-0.39, -0.29]], 0.035),
  shield: silhouette([[-0.5, 0.21], [-0.41, 0.49], [0.41, 0.49], [0.5, 0.21], [0.33, -0.28], [0, -0.5], [-0.33, -0.28]], 0.12),
  visor: silhouette([[-0.48, 0.38], [0.48, 0.38], [0.5, -0.28], [0, -0.5], [-0.5, -0.28]], 0.11),
  vane: silhouette([[-0.16, -0.5], [-0.47, 0.31], [0.36, 0.5], [0.49, 0.14], [0.31, -0.43]], 0.14),
}
const XY = [PI / 2, 0, 0]
const YZ = [0, 0, PI / 2]
const stoneMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 })
const brassMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.16 })
const pavers = stoneMaterial.clone()
const loader = new THREE.TextureLoader()
const skyMap = loader.load(skyUrl)
skyMap.colorSpace = THREE.SRGBColorSpace
const navalGrain = loader.load(navalUrl)
navalGrain.wrapS = navalGrain.wrapT = THREE.RepeatWrapping
const ironGrain = loader.load(metalUrl)
ironGrain.wrapS = ironGrain.wrapT = THREE.RepeatWrapping
function patina(shader, map, frequency, amount) {
  shader.uniforms.surfaceMap = {value: map}
  shader.vertexShader = 'varying vec2 surfaceUV;\n' + shader.vertexShader
  shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
    vec3 w = abs(normal);
    surfaceUV = w.y > max(w.x,w.z) ? position.xz : w.x > w.z ? position.zy : position.xy;
  `)
  shader.fragmentShader = 'uniform sampler2D surfaceMap; varying vec2 surfaceUV;\n' + shader.fragmentShader
  shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float relief = texture2D(surfaceMap,surfaceUV * ${frequency.toFixed(3)}).r;
    diffuseColor.rgb *= mix(1., .30 + relief * 1.43, ${amount.toFixed(2)});
  `)
}
const stoneGrain = new THREE.TextureLoader().load(stoneGrainUrl)
stoneGrain.wrapS = stoneGrain.wrapT = THREE.RepeatWrapping
stoneGrain.anisotropy = 4
stoneMaterial.onBeforeCompile = shader => patina(shader,stoneGrain,.42,.97)
brassMaterial.onBeforeCompile = shader => patina(shader,ironGrain,.74,.74)
pavers.onBeforeCompile = shader => {
  shader.uniforms.stoneGrain = { value: stoneGrain }
  shader.vertexShader = 'varying vec2 tilePosition;\n' + shader.vertexShader
  shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntilePosition = position.xz;')
  shader.fragmentShader = 'uniform sampler2D stoneGrain; varying vec2 tilePosition;\n' + shader.fragmentShader
  shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    vec2 tile = tilePosition;
    vec3 basalt = texture2D(stoneGrain, vec2(.41, .35) * tile + .38).rgb;
    float weathering = dot(basalt,vec3(.30,.51,.19));
    float seamX = smoothstep(.44, .5, abs(fract((tile.x + 4.45) / 1.78) - .5));
    float seamZ = smoothstep(.44, .5, abs(fract(tile.y * .5) - .5));
    float grit = texture2D(stoneGrain,tile*vec2(.10,.13)).r;
    float chips = texture2D(stoneGrain, mat2(.82,.29,-.32,.97)*tile + .19).r;
    float edgeTint = smoothstep(3.33, 4.4, abs(tile.x));
    float weatheredStone = .19 + weathering * 1.13 + grit * .39 + chips * .23;
    diffuseColor.rgb *= weatheredStone * (1.0 - max(seamX,seamZ) * .20 - edgeTint * .10);
  `)
}
pavers.onBeforeCompile = ((surface) => shader => {
  surface(shader)
  shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    roughnessFactor = mix(.23,.85,smoothstep(.29,.63,weathering + .10*grit));
  `).replace('#include <opaque_fragment>', `
    float wet = (1. - smoothstep(.27,.58, weathering)) * smoothstep(.18,.74,grit + chips*.26);
    float glancing = pow(1. - clamp(dot(normalize(vViewPosition),normal),0.,1.),1.55);
    float strip = exp(-pow((tile.x + 1.78 + (grit - .5)*3.0)*.57,2.));
    float sheen = (.075 + 1.12*glancing) * wet * (.36 + strip*1.26);
    vec3 reflection = mix(vec3(.23,.29,.34),vec3(.78,.52,.30),strip);
    outgoingLight += sheen * reflection * (1.0 - max(seamX,seamZ)*.49);
    #include <opaque_fragment>`)
})(pavers.onBeforeCompile)
pavers.customProgramCacheKey = () => 'tidal-sprint-weathered-sandstone'

function silhouette(points, depth) {
  const outline = new THREE.Shape()
  outline.moveTo(...points[0])
  for (const point of points.slice(1)) outline.lineTo(...point)
  outline.closePath()
  return new THREE.ExtrudeGeometry(outline, {
    depth, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 1, curveSegments: 1,
  }).translate(0, 0, -depth / 2)
}

class Sections {
  constructor() {
    this.parts = []
    this.pose = new THREE.Object3D()
  }

  add(shape, color, position, scale, rotation = [0, 0, 0], stride = 0) {
    const master = primitive[shape]
    const part = master.index ? master.toNonIndexed() : master.clone()
    this.pose.position.set(...position)
    this.pose.rotation.set(...rotation)
    this.pose.scale.set(...scale)
    this.pose.updateMatrix()
    part.applyMatrix4(this.pose.matrix)
    part.deleteAttribute('uv')
    const length = part.attributes.position.count
    const rgb = new THREE.Color(color).toArray()
    const colors = new Float32Array(length * 3)
    for (let i = 0; i < length; i += 1) colors.set(rgb, i * 3)
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    part.setAttribute('stride', new THREE.BufferAttribute(new Float32Array(length).fill(stride), 1))
    this.parts.push(part)
    return this
  }

  beam(shape, color, from, to, width, depth = width) {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const axis = b.clone().sub(a)
    const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().normalize())
    return this.add(shape, color, a.lerp(b, 0.5).toArray(),
      [width, axis.length(), depth], new THREE.Euler().setFromQuaternion(quaternion).toArray().slice(0, 3))
  }

  finish() {
    const geometry = mergeGeometries(this.parts)
    for (const part of this.parts) part.dispose()
    this.parts.length = 0
    return geometry
  }

  mesh(material = stoneMaterial) {
    return new THREE.Mesh(this.finish(), material)
  }
}

const stageLooks = [
  { sky: 0x98acb5, mist: 0xa3a59e, water: 0x416b72, deep: 0x1b303a, stone: 0x797269, rock: 0x697378, sun: 0xffe2b3 },
  { sky: 0xe4bd99, mist: 0xc0a084, water: 0x6d7b72, deep: 0x303e43, stone: 0x8a7466, rock: 0x79655c, sun: 0xffc888 },
  { sky: 0x8595aa, mist: 0x919ca2, water: 0x396473, deep: 0x1a2f40, stone: 0x756b60, rock: 0x67717a, sun: 0xffdfb9 },
]

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function seaPlane() {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(212, 235), new THREE.ShaderMaterial({
    uniforms: {
      clock: { value: 0 }, lightWater: { value: new THREE.Color() },
      darkWater: { value: new THREE.Color() }, horizon: { value: new THREE.Color() },
    },
    vertexShader: `
      varying vec3 location;
      void main() {
        location = (modelMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(location, 1.);
      }`,
    fragmentShader: `
      varying vec3 location;
      uniform float clock;
      uniform vec3 lightWater;
      uniform vec3 darkWater;
      uniform vec3 horizon;
      float surfNoise(vec2 p) {
        vec2 a=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec4 q=vec4(dot(a,vec2(127.1,311.7)))+vec4(0.,127.1,311.7,438.8);
        vec4 h=fract(sin(q)*4375.5453);
        return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
      }
      void main() {
        vec2 p = location.xz;
        float s = sin(.56 * p.y + p.x * .43 + clock * 1.4 + sin(p.x * .88)) * .52
          + sin(.78 * p.y - p.x * .28 + clock * .87) * .30
          + sin(p.x * 1.4 + clock * .53 - p.y * .21) * .18;
        float fine = sin(p.y * 4.3 + p.x * 1.7 + clock * 3.1 + sin(p.x * .7) * 1.9);
        float bank = abs(abs(p.x) - 4.9);
        float foam = smoothstep(.41, .73, s) * smoothstep(.53, .94, fine);
        float ribs = abs(sin(p.y*1.08 + sin(p.x*1.6+clock*.8)*.97 + clock*1.3 + s*2.7));
        foam += (1.-smoothstep(.015,.067,ribs)) * smoothstep(-.17,.69,s) * .88;
        float wash = smoothstep(.35,.75,s) * exp(-bank * .78) * .86;
        vec3 color = mix(darkWater,lightWater,smoothstep(-.86,.70,s));
        color = mix(color, vec3(.56,.73,.71), clamp(foam * .72 + wash, 0., .84));
        float swell = surfNoise(p*vec2(.52,.83)+vec2(clock*.28,-clock*.48));
        float spume = surfNoise(p*3.9+vec2(-clock*.64,clock*.71));
        float rivulet = abs(fract(s*1.8+swell*.85+spume*.16)-.5);
        float lace = (1.-smoothstep(.018,.096,rivulet))*smoothstep(.34,.76,swell);
        color = mix(color,vec3(.69,.76,.76),clamp(lace*(.38+.57*exp(-bank*.25)),0.,.89));
        float curling = smoothstep(.29,.75,s+.32*swell) * smoothstep(.29,.82,spume);
        color = mix(color,vec3(.65,.77,.78),curling*(.23+.46*exp(-bank*.41)));
        color *= .78 + .27*swell + .073 * fine;
        color = mix(color, horizon, smoothstep(47.,106.,-p.y) * .95);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  sea.rotation.x = -PI / 2
  sea.position.set(0, -1.05, -67)
  return sea
}

function flag(builder, x, z, height, toward) {
  builder.add('rib', palette.darkCopper, [x, height * 0.50, z], [.085, height, .085])
    .add('oval', palette.brass, [x, height, z], [.14, .16, .14])
    .add('pennant', 0xe2a833, [x + toward * 0.30, height - .39, z], [.62, .74, 0.68], [.06, 0.21, -.07 * toward])
    .add('box', 0x87614a, [x + toward * 0.27, height - .34, z + .032], [.29, .047, .025], [0, 0, -.07 * toward])
}

const moduleLength = 12
function trestle(stage, seed) {
  const rand = random(seed)
  const floor = new Sections()
  const walls = new Sections()
  const trim = new Sections()
  const sand = new THREE.Color(stageLooks[stage].stone)
  const tint = new THREE.Color()
  floor.add('box', palette.mortar, [0, -.245, 0], [8.9, .47, moduleLength])
  for (let row = 0; row < 6; row += 1) {
    const z = -5 + row * 2
    for (let col = 0; col < 5; col += 1) {
      const x = -3.56 + col * 1.78
      const color = tint.copy(sand).multiplyScalar(.80 + rand() * .20).getHex()
      floor.add('box', color, [x, -.041 + rand() * .012, z], [1.755, .083, 1.984])
      if ((row + col + seed) % 5 === 0) {
        floor.add('box', palette.mortar, [x + .46, .005, z - .28], [.61, .004, .027], [0, .48 + rand() * 1.4, 0])
      }
    }
  }
  for (const side of [-1, 1]) {
    floor.add('box', palette.clay, [side * 1.02, .009, 0], [.065, .015, 11.98])
      .add('box', palette.brass, [side * 3.9, .01, 0], [.12, .015, 11.97])
    for (const z of [-4,-1,2,5]) {
      trim.add('box',palette.darkCopper,[side*1.02,.024,z],[.12,.029,.16])
        .add('rib',palette.brass,[side*1.02,.043,z],[.066,.025,.066])
    }
    for (const z of [-4.5, 1.5, 4.5]) {
      floor.beam('box', palette.clay, [side * 2.78, .025, z], [side * 2.50, .025, z - .42], .047, .018)
        .beam('box', palette.clay, [side * 2.50, .025, z - .42], [side * 2.21, .025, z], .047, .018)
    }
    walls.add('box', palette.shadow, [side * 4.51, -.66, 0], [.54, .77, moduleLength])
      .add('box', palette.stone, [side * 4.52, .07, 0], [.47, .23, moduleLength])
    for (const z of [-4, 0, 4]) {
      walls.add('box', palette.mortar, [side * 4.52, .19, z], [.75, .44, .53])
        .add('box', palette.top, [side * 4.52, .46, z], [.79, .15, .59])
    }
    for (const z of [-2, 2]) {
      trim.add('post', palette.darkCopper, [side * 4.48, .44, z], [.18, .64, .18])
        .add('post', palette.brass, [side * 4.48, .76, z], [.22, .13, .22])
        .add('box', palette.ceramic, [side * 4.48, .35, z], [.30, .27, .31])
    }
    for (const z of [-4,0,4]) {
      trim.add('post',palette.darkCopper,[side*4.52,.78,z],[.24,.58,.24])
        .add('drum',palette.brass,[side*4.52,1.05,z],[.30,.10,.30])
        .add('oval',0x89bab0,[side*4.52,1.17,z],[.20,.22,.20])
    }
    if (seed % 3 !== 0) flag(trim, side * 4.57, -4, 1.63, -side)
  }
  const block = new THREE.Group()
  block.add(floor.mesh(pavers), walls.mesh(), trim.mesh(brassMaterial))
  return block
}

function tower(builder, x, z, height, stage) {
  builder
    .add('box', palette.shadow, [x, -.18, z], [3.30, 1.25, 3.43])
    .add('box', palette.mortar, [x, .55, z], [2.97, .24, 3.05])
    .add('post', stageLooks[stage].stone, [x, .57 + height * .50, z], [2.69, height, 2.69])
    .add('post', palette.top, [x, .65 + height * .32, z], [2.52, .21, 2.52])
    .add('post', palette.top, [x, .65 + height * .68, z], [2.34, .22, 2.34])
    .add('post', palette.clay, [x, .67 + height, z], [2.43, .30, 2.43])
    .add('post', 0xeac186, [x, .96 + height, z], [1.94, .42, 1.94])
    .add('post', palette.ceramic, [x, 1.43 + height, z], [2.07, .65, 2.07])
  for (const sign of [-1, 1]) {
    builder.add('box', palette.shadow, [x + sign * .59, 2.46, z + .98], [.19, 1.62, .21])
      .add('box', 0xf0cb94, [x + sign * .59, 3.31, z + 1.01], [.25, .15, .21])
    flag(builder, x + sign * 1.45, z + .34, height * .76, sign)
  }
}

function wheel(radius) {
  const build = new Sections()
  build.add('drum', palette.darkCopper, [0, 0, -.10], [radius * 2, .18, radius * 2], XY)
    .add('drum', palette.ceramic, [0, 0, .01], [radius * 1.55, .14, radius * 1.55], XY)
    .add('drum', palette.brass, [0, 0, .18], [radius * .49, .24, radius * .49], XY)
  for (let i = 0; i < 8; i += 1) {
    const angle = i * PI / 4
    build.add('vane', i % 2 ? palette.copper : palette.brass,
      [Math.sin(angle) * radius * .68, Math.cos(angle) * radius * .68, .19],
      [radius * .35, radius * .75, .69], [0, 0, -angle + .16])
  }
  build.add('ring',palette.darkCopper,[0,0,.32],[2*radius,2*radius,1.34])
    .add('ring',palette.brass,[0,0,.37],[1.81*radius,1.81*radius,.9])
    .add('cap',palette.ceramic,[0,0,.35],[.51*radius,.48*radius,.51*radius],XY)
  for (let tooth=0;tooth<8;tooth++) {
    const a=tooth*PI/4
    build.add('rib',palette.brass,[Math.sin(a)*radius*.95,Math.cos(a)*radius*.95,.39],[.088*radius,.12,.088*radius],XY)
  }
  return build.mesh(brassMaterial)
}

function landmark(stage) {
  const root = new THREE.Group()
  const staticParts = new Sections()
  const moving = []
  const z = -35
  if (stage === 0) {
    for (const sign of [-1, 1]) {
      tower(staticParts, sign * 5.41, z, 6.87, stage)
      const blade = wheel(1.57)
      blade.position.set(sign * 5.38, 3.82, z + 1.48)
      moving.push(blade)
    }
    staticParts.add('box', palette.stone, [0, 6.56, z-.28], [10.2, .78, 1.51])
      .add('box', palette.top, [0, 7.0, z-.28], [10.94, .18, 1.78])
      .add('box', palette.clay, [0, 6.54, z+.52], [8.64, .24, .08])
    for (const side of [-1, 1]) {
      staticParts.beam('box', palette.darkCopper, [side * 4.07, 6.43, z+.21], [side * 2.56, 4.87, z+.21], .21)
      staticParts.add('pennant', 0xd99d2b, [side * 3.31, 5.53, z+.54], [.63, 1.45, 1.1])
    }
    const seal = wheel(.57)
    seal.position.set(0, 6.54, z + .72)
    moving.push(seal)
  } else if (stage === 1) {
    for (const sign of [-1, 1]) {
      const x = sign * 4.95
      staticParts
        .add('box', palette.mortar, [x, .38, z], [2.82, 1.03, 2.91])
        .add('box', 0x8b5241, [x, 3.42, z], [.57, 6.10, .61], [0, 0, sign * -.12])
        .add('box', 0xc77652, [x, 3.42, z + 1.01], [.47, 6.08, .4], [0, 0, sign * -.115])
      for (let rung = 0; rung < 5; rung += 1) {
        const y = 1.20 + rung
        staticParts.beam('box', palette.darkCopper, [x, y, z], [x, y + .97, z + 1.01], .18)
      }
      const pulley = wheel(0.79)
      pulley.position.set(sign * 5.02, 5.48, z + 1.51)
      moving.push(pulley)
    }
    staticParts.add('box', palette.darkCopper, [0, 6.13, z], [13.0, .44, .55])
      .add('box', palette.copper, [0, 7.38, z], [13.0, .42, .50])
    for (let col = -5; col < 5; col += 1) {
      staticParts.beam('box', palette.copper, [col * 1.24, 6.22, z], [(col + 1) * 1.24, 7.31, z], .19)
    }
    staticParts.add('box', palette.darkCopper, [0, 5.46, z], [1.68, 1.11, .86])
      .add('box', palette.brass, [0, 5.57, z+.46], [1.72, .23, .16])
      .add('rib', palette.darkCopper, [0, 4.75, z], [.11, .95, .11])
    for (const side of [-1,1]) staticParts.beam('box', palette.brass, [0, 4.35, z], [side*.69, 3.99, z], .16)
  } else {
    for (const side of [-1, 1]) {
      tower(staticParts, side * 5.63, z, 4.91, stage)
      staticParts.add('drum', palette.ceramic, [side * 5.65, 6.18, z], [2.98, .41, 2.98])
        .add('cap', 0x559e9f, [side * 5.65, 6.35, z], [2.76, 2.16, 2.76])
        .add('rib', palette.brass, [side * 5.65, 7.48, z], [.14, .68, .14])
      const dish = wheel(.93)
      dish.position.set(side * 5.65, 4.47, z + 1.55)
      moving.push(dish)
    }
    staticParts.add('box', palette.top, [0, 6.17, z-.23], [10.6, .66, 1.75])
      .add('box', palette.ceramic, [0, 6.43, z-.23], [10.95, .19, 2.07])
    const compass = wheel(1.24)
    compass.position.set(0, 6.39, z + .88)
    moving.push(compass)
  }
  // Battered outer bastions, harbor cranes and hanging sailcloth frame the sea lane.
  for (const side of [-1,1]) {
    const x = side * (stage === 1 ? 8.4 : 7.6)
    for (let level=0;level<5;level++) {
      const span = 5.7-level*.64
      staticParts.add('post', level%2 ? palette.stone : stageLooks[stage].rock,
        [x,level*1.12-.10,z+2],[span,1.28,span],[0,.39,0])
      staticParts.add('post',palette.top,[x,level*1.12+.53,z+2],[span*.98,.14,span*.98],[0,.39,0])
    }
    for(let tooth=0;tooth<8;tooth++){
      const angle=tooth*PI/4
      staticParts.add('box',palette.mortar,[x+Math.sin(angle)*1.31,5.46,z+2+Math.cos(angle)*1.31],[.48,.59,.53],[0,angle,0])
    }
    // Buttresses follow the battered slope from the surf to the parapet.
    for(let rib=0;rib<7;rib++) {
      const a=(rib-3)*PI/8
      const foot=[x+Math.sin(a)*2.68,-.27,z+2+Math.cos(a)*2.68]
      const head=[x+Math.sin(a)*1.25,5.18,z+2+Math.cos(a)*1.25]
      staticParts.beam('box',stageLooks[stage].stone,foot,head,.38,.57)
    }
    if(stage===2) {
      staticParts.add('ring',palette.brass,[x,6.42,z+2],[2.6,2.6,1],[.12,side*.35,0])
        .add('ring',palette.ceramic,[x,6.42,z+2],[2.82,2.82,1],[.68,side*.84,0])
    } else if(stage===1) {
      staticParts.beam('box',palette.copper,[x,4.7,z+2],[x+side*2.8,8.2,z+2],.34)
        .beam('rib',palette.darkCopper,[x+side*2.8,8.2,z+2],[x+side*2.8,4.4,z+2],.086)
        .add('box',palette.clay,[x+side*2.8,4,z+2],[1.16,.8,1.07])
    } else {
      staticParts.add('post',palette.shadow,[x,5.71,z+2],[1.26,.83,1.26])
        .add('rib',0xffd69b,[x,6.38,z+2],[.73,.65,.73])
        .add('hood',palette.ceramic,[x,6.86,z+2],[1.47,.41,1.47])
    }
    // Dark intake and masonry arch sit behind the revolving brass rotor.
    const aperture = stage === 1 ? 1.27 : 1.99
    staticParts.add('drum',0x394448,[x,2.12,z+4.12],[2.15*aperture,.24,2.15*aperture],XY)
    for (let voussoir=0;voussoir<9;voussoir++) {
      const angle=(voussoir-4)*PI/9
      staticParts.add('box',voussoir%3===0?palette.top:stageLooks[stage].stone,
        [x+Math.sin(angle)*aperture*1.14,2.12+Math.cos(angle)*aperture*1.14,z+4.18],
        [aperture*.38,.32,.49],[0,0,-angle])
    }
    const turbine=wheel(aperture)
    turbine.position.set(x,2.12,z+4.20)
    moving.push(turbine)
    for (let i=0;i<4;i++){
      const mastX=side*(9+i*2.8)
      const mastZ=z-5-i*3.8
      const h=8.5+(i%3)*1.3
      staticParts.add('rib',palette.darkCopper,[mastX,h*.48,mastZ],[.17,h,.17])
      staticParts.beam('box',palette.brass,[mastX,h,mastZ],[mastX+side*3.3,h-.95,mastZ],.12)
      staticParts.add('vane',stage===2?0x968569:0xba8241,[mastX+side*1.47,h-2.04,mastZ],[3.08,2.18,.51],[.21,side*.26,side*.19])
      staticParts.beam('rib',palette.darkCopper,[mastX,h,mastZ],[mastX-side*2.4,2,mastZ],.06)
      staticParts.add('box',palette.shadow,[mastX,1.47,mastZ],[3.9,3.3,4.5])
    }
  }
  root.add(staticParts.mesh(), ...moving)
  return { root, moving }
}

function breakwater(stage) {
  const builder = new Sections()
  const rand = random(131 + stage * 98)
  const rock = new THREE.Color(stageLooks[stage].rock)
  const tint = new THREE.Color()
  for (const side of [-1, 1]) {
    for (let index = 0; index < 30; index += 1) {
      const z = 9 - rand() * 105
      const x = side * (8.2 + rand() * (z < -25 ? 27 : 15))
      const height = .99 + rand() * (Math.abs(x) > 11 ? 5.1 : 2.3)
      const s = 1.1 + rand() * 5.4
      const color = tint.copy(rock).multiplyScalar(.83 + rand() * .35).getHex()
      builder.add(index % 3 ? 'stone' : 'facet', color, [x, -1.18 + height * .15, z],
        [s, height, s * (.69 + rand() * .48)], [rand(), rand() * PI, rand() * .21])
      if (index % 3 === 0 && stage !== 2 && height > 1.6) {
        for (let j = 0; j < 3; j += 1) {
          const r = .72 + rand() * .83
          builder.add('facet', j % 3 ? 0x748c61 : 0x8a9a65, [x + (rand()-.5)*s*.56, -.94 + height * .63, z + (rand()-.5)*s*.52],
            [r*.67, r, r*.84], [rand()*.6, rand()*PI, 0])
        }
      }
    }
    for (let i = 0; i < 6; i += 1) {
      const x = side * (9 + i * 5.09)
      const z = -61 - rand() * 24
      const elevation = 3.6 + rand() * 8.2
      for (let ledge = 0; ledge < 3; ledge += 1) {
        const taper = 1 - ledge * .21
        builder.add('stone', tint.copy(rock).multiplyScalar(1.04 + ledge*.07 + rand()*.14).getHex(),
          [x + side * ledge*.63, elevation * (.05+ledge*.20), z - ledge*1.9],
          [10.3*taper, elevation * (.68 - ledge*.06), 13*taper], [.035, rand()*PI, .06])
      }
    }
  }
  return builder.mesh()
}

export function createRushWorld(scene) {
  const root = new THREE.Group()
  root.name = 'Tidal sprint world'
  root.visible = false
  scene.add(root)
  const fill = new THREE.HemisphereLight(0xf3ffff, 0x736352, .81)
  const sun = new THREE.DirectionalLight(0xffe5b2, 2.31)
  const bounce = new THREE.DirectionalLight(0xb5efef, .43)
  sun.position.set(-11, 13, 3)
  bounce.position.set(6, 6, -14)
  const sea = seaPlane()
  root.add(sea, fill, sun, bounce)
  const groups = []
  let stage

  return {
    root,
    setStage(index) {
      const look = stageLooks[index]
      if (!groups[index]) {
        const field = new THREE.Group()
        const variants = [trestle(index, 213), trestle(index, 643), trestle(index, 629), trestle(index, 439)]
        const blocks = Array.from({ length: 12 }, (_, i) => variants[i % variants.length].clone())
        const site = landmark(index)
        field.add(...blocks, breakwater(index), site.root)
        root.add(field)
        groups[index] = { field, blocks, moving: site.moving }
      }
      stage = groups[index]
      for (const group of groups) if (group) group.field.visible = group === stage
      scene.background = skyMap
      scene.fog = new THREE.Fog(look.mist, 51, 111)
      scene.backgroundIntensity = [.86,.89,.72][index]
      sun.color.setHex(look.sun)
      sea.material.uniforms.lightWater.value.setHex(look.water)
      sea.material.uniforms.darkWater.value.setHex(look.deep)
      sea.material.uniforms.horizon.value.setHex(look.mist)
      this.update(0, 0)
    },
    update(time, distance) {
      if (!stage) return
      sea.material.uniforms.clock.value = time
      const lap = stage.blocks.length * moduleLength
      const cycle = (distance % lap + lap) % lap
      stage.blocks.forEach((block, index) => {
        block.position.z = 19 - ((index * moduleLength + lap - cycle) % lap)
      })
      stage.moving.forEach((part, index) => { part.rotation.z = time * (index % 2 ? -.66 : .74) + index })
    },
  }
}

function engineer(leader, tier, distant = false) {
  const b = new Sections()
  const steel = 0x687676, umber = 0x77543d, mail = 0x506770, teal = 0x208887, gold = 0xe0a55f
  for (const s of [-1,1]) {
    b.add('piston', mail,[s*.096,.285,s*.06],[.159,.30,.18],[s*.42,0,-s*.10],s)
      .add('sabaton',umber,[s*.115,.105,s*.09],[.156,.18,.26],[0,Math.PI,0],s)
      .add('bell',steel,[s*.183,.704,-.036],[.215,.18,.245],[.1,0,s*.33])
    if (!distant) b.add('piston',umber,[s*.207,.583,-.11],[.124,.24,.14],[.74,0,s*.23])
  }
  b.add('coat',teal,[0,.416,-.015],[.345,.239,.295])
    .add('harness',mail,[0,.622,-.045],[.375,.345,.285],[.10,0,0])
    .add('mantle',0xb56a2d,[-.054,.552,.098],[.298,.47,.207],[-.12,.09,-.30])
    .add('kettle',steel,[0,.837,-.078],[.391,.521,.394],[-.10,0,0])
    .add('piston',umber,[0,.825,-.063],[.215,.165,.203])
    .add('rib',gold,[0,.947,-.083],[.037,.126,.038],[-.13,0,0])
  b.beam('rib',0xbe995b,[-.13,.50,.207],[.117,.726,.119],.050)
    .add('rankLimb',0x334950,[0,.966,-.081],[.070,.099,.295],[-.04,0,0])
  if (!distant) b.add('post',teal,[.122,.507,.143],[.10,.218,.115],[.07,0,.20])
    .add('rib',gold,[.116,.552,.144],[.110,.021,.122],[.07,0,.20])
  const bow = (x,y,z,span) => {
    for(const s of [-1,1]) {
      b.beam('rib',gold,[x,y,z],[x+s*span*.71,y+.038,z-.074],.039)
        .beam('rib',umber,[x+s*span*.71,y+.038,z-.074],[x+s*span,y+.091,z+.045],.030)
      if (!distant) b.beam('rib',0xc5b8a1,[x+s*span,y+.091,z+.045],[x,y+.063,z+.142],.009)
    }
    b.add('post',umber,[x,y,z+.02],[.069,.49,.080],[1.38,0,0])
  }
  if(tier===0) bow(.163,.712,-.27,.222)
  if(tier===1) for(const s of [-1,1]) bow(s*.205,.656,-.221,.142)
  if(tier===2) {
    b.beam('rib',umber,[.17,.45,.33],[.22,.90,-.54],.062)
      .add('sallet',steel,[.22,.93,-.60],[.15,.40,.13],[-1.16,0,0])
      .add('piston',gold,[.187,.70,-.15],[.137,.26,.14],[-1.1,0,0])
  }
  if(tier===3) {
    b.add('bell',teal,[.166,.724,-.20],[.195,.51,.203],[1.38,0,0])
      .add('rib',gold,[.166,.691,-.448],[.183,.076,.182],[1.38,0,0])
      .add('piston',teal,[.12,.555,.183],[.176,.342,.164],[-.1,0,.16])
  }
  if(leader) b.beam('rib',umber,[-.13,.39,.07],[-.26,1.36,.13],.029)
    .add('pennant',0xaf722f,[-.36,1.25,.13],[.23,.19,.31],[.16,.20,-.22])
  return b.finish()
}

function raider(kind,distant=false) {
  const b = new Sections(), armored = kind==='armor', runner = kind==='runner'
  const metal=0x675854, dark=0x50545c, brass=0xd2a16d, cloth=0xa95340
  const width=armored ? .435 : runner ? .294 : .36
  for(const s of [-1,1]) {
    b.add('piston',dark,[s*.11,.252,s*.056],[.15,.32,.18],[-s*.40,0,-s*.16],s)
      .add('sabaton',0x4d3830,[s*.123,.087,s*.09],[.15,.15,.24],[0,s*.12,0],s)
      .add('bell',metal,[s*width*.49,.697,.028],[width*.62,.182,.213],[-.14,0,s*.35])
    if(!distant) b.add('piston',dark,[s*width*.58,.554,.073],[.14,.215,.14],[-.4,0,-s*.18])
  }
  b.add('coat',cloth,[0,.394,0],[width,.32,.29])
    .add('harness',dark,[0,.593,.02],[width,.40,.301],[-.12,0,0])
    .add('coat',cloth,[0,.747,.032],[width*.99,.141,.294],[0,.16,.11])
    .add('sallet',metal,[0,.873,.064],[.315,.40,.317],[-.14,0,0])
    .add('visor',0x393535,[0,.86,.197],[.20,.12,.34],[.12,0,0])
  b.add('visor',0xe1a05d,[0,.884,.223],[.169,.037,.108],[-.32,0,.02])
  if(runner) {
    b.beam('rib',0x68513c,[.251,.28,.20],[.33,1.15,.28],.034)
    for(const n of [-1,0,1]) b.add('talon',metal,[.327+n*.054,1.19,.28],[.046,n===0?.23:.18,.056],[Math.PI,0,-n*.20])
  } else if(armored) {
    b.add('shield',brass,[-.18,.53,.226],[.423,.701,.65],[.12,-.2,-.11])
      .add('shield',dark,[-.18,.54,.271],[.361,.625,.52],[.12,-.2,-.11])
      .beam('rib',metal,[.23,.34,.18],[.306,.99,.32],.066)
    for(const n of [-1,1]) b.add('rib',brass,[-.18+n*.107,.54,.316],[.025,.498,.03],[.12,0,-.11])
  } else {
    b.add('bell',brass,[-.206,.523,.194],[.335,.09,.335],[Math.PI/2,0,.1])
      .add('bell',metal,[-.206,.523,.238],[.291,.075,.291],[Math.PI/2,0,.1])
      .add('sallet',metal,[.256,.627,.22],[.097,.59,.115],[.47,0,-.30])
  }
  return b.finish()
}

function machine(stage) {
  const b=new Sections(), dark=0x323b3e, plate=[0x657575,0x925b3a,0x5d6971][stage]
  const rim=0xd6b48b, copper=0xc98650, recess=0x3b3834, light=stage===1?0xf4ab55:0x61d6d0
  function actuator(a,c,w) {
    b.beam('rib',recess,a,c,w).add('drum',rim,c,[w*.91,w*.26,w*.91],XY)
    const inner=a.map((v,i)=>v*.60+c[i]*.40)
    b.beam('post',plate,inner,c,w*1.22)
  }
  function turbine(x,y,z,r) {
    b.add('bell',plate,[x,y,z],[r*2,r*.91,r*2],[-PI/2,0,0])
      .add('drum',recess,[x,y,z+r*.40],[r*1.89,r*.15,r*1.89],XY)
      .add('ring',rim,[x,y,z+r*.51],[r*1.91,r*1.91,r*1.44])
    for(let i=0;i<9;i++){
      const a=i*PI*2/9
      b.add('vane',i%2?copper:0x846348,[x+r*.52*Math.sin(a),y+r*.52*Math.cos(a),z+r*.5],
        [r*.46,r*.89,r*.9],[.22,.31,-a+.46])
    }
    b.add('bell',copper,[x,y,z+r*.60],[r*.58,r*.49,r*.58],XY)
  }
  function claw(s,x,y,z,size) {
    for(let i=0;i<3;i++){
      const off=(i-1)*.175*size
      b.add('piston',dark,[x+off,y,z],[.178*size,.34*size,.21*size],[-.42,0,s*.16])
        .add('talon',rim,[x+off+s*.035,y-.30*size,z+.15],[.135*size,.54*size,.19*size],[-.42,0,s*(.08+i*.08)])
    }
  }
  // Squat digitigrade load-bearing legs, each with a separate heel and armored toes.
  for(const s of [-1,1]){
    const x=s*(stage===1?.86:.70), step=s*.16
    actuator([s*.43,1.17,-.13],[x,.74,.14+step],.36)
    actuator([x,.74,.14+step],[x*1.13,.24,-.105+step],.26)
    b.add('bell',plate,[x,.68,.16+step],[.46,.45,.49],[-.27,0,s*.14],s)
      .add('sabaton',dark,[x*1.13,.18,.08+step],[.47,.32,.68],[0,s*.18,0],s)
    for(let i=-1;i<=1;i++) b.add('sabaton',plate,[x*1.13+i*.15,.10,.33+step],[.155,.15,.28],[0,i*.16,0],s)
  }
  b.add('hull',dark,[0,1.22,-.04],[1.33,.77,.96],[-.18,0,.05])
    .add('hull',plate,[0,1.66,0],[1.67,1.23,1.13],[-.32,0,.09])
    .add('hull',recess,[.10,1.57,.502],[.82,.79,.29],[-.33,0,.09])
  for(let i=0;i<3;i++) b.add('visor',light,[.08,1.40+i*.115,.652-i*.024],
    [.32+i*.082,.064,.23],[-.33,0,.06])
  for(const s of [-1,1]){
    b.add('hull',plate,[s*.48,1.72,.372],[.57,1.09,.66],[-.36,s*.23,-s*.35])
    for(let i=0;i<4;i++) b.add('drum',rim,[s*(.28+i*.095),1.96-i*.063,.612],[.05,.036,.05],XY)
    b.add('post',dark,[s*.31,2.20,-.32],[.151,.49,.155],[-.18,0,s*.13])
      .add('rib',copper,[s*.31,2.38,-.35],[.177,.06,.18],[-.18,0,s*.13])
  }
  // The bridge camera sees the crown and front together. Cant the optics up towards it.
  const eye = stage === 1 ? 0xffaf47 : 0x8af0df
  b.add('hull',recess,[0,2.12,.46],[.99,.71,.63],[-.65,0,0])
  for (const side of [-1,1]) {
    const x = side*.36
    b.beam('post',copper,[side*.18,2.36,.32],[side*.53,2.06,.62],.135)
      .beam('post',dark,[side*.47,2.14,.60],[side*.27,1.69,.76],.128)
      .add('shield',plate,[side*.56,1.82,.59],[.33,.77,.80],[-.43,side*.21,-side*.29])
    for (let rib=0;rib<3;rib++) {
      b.beam('rib',rim,[x,2.21-rib*.14,.65+rib*.029],[side*.50,2.15-rib*.14,.64+rib*.029],.05)
    }
  }
  const lenses = stage === 0 ? [[-.20,.21],[.20,.21]] : [[0,stage===1?.38:.49]]
  for (const [x,r] of lenses) {
    b.add('drum',copper,[x,2.16,.66],[r*1.40,.17,r*1.40],[1.01,0,0])
      .add('drum',recess,[x,2.215,.748],[r*1.13,.11,r*1.13],[1.01,0,0])
      .add('oval',eye,[x,2.25,.802],[r*.79,r*.65,r*.63],[-.56,0,0])
      .add('oval',0x183436,[x,2.275,.855+r*.17],[r*.22,r*.44,.044],[-.56,0,0])
  }
  if(stage===0){
    for(const s of [-1,1]){
      actuator([s*.65,1.70,-.12],[s*1.05,1.25,.22],.36)
      b.add('shield',plate,[s*1.03,1.14,.36],[.66,1.11,2.27],[.16,s*.29,-s*.23])
        .add('shield',dark,[s*1.04,1.14,.52],[.51,.84,.91],[.16,s*.29,-s*.23])
      turbine(s*1.04,1.28,.61,.238)
    }
    b.add('sallet',plate,[0,2.29,-.07],[.57,.74,.60],[-.24,0,0])
  } else if(stage===1){
    for(const s of [-1,1]){
      actuator([s*.63,1.75,-.07],[s*1.10,1.10,.18],.44)
      turbine(s*1.12,1.00,.32,.56)
      for(let i=0;i<12;i++){
        const a=i*PI/6
        b.add('sallet',plate,[s*1.12+.56*Math.sin(a),1+.56*Math.cos(a),.54],
          [.26,.39,.31],[0,0,-a+.39])
      }
    }
  } else {
    turbine(-.87,1.91,.24,.66)
    for(const [x,y] of [[-1.29,1.57],[-1.43,1.81],[-.42,2.17]]){
      b.add('talon',plate,[x,y,.42],[.38,.72,.33],[-.32,0,-.55])
    }
    actuator([.67,1.81,-.15],[1.04,1.52,.08],.50)
    actuator([1.04,1.52,.08],[1.26,1.17,.36],.33)
    b.add('bell',plate,[.84,1.83,-.02],[.65,.65,.78],[.08,0,.76])
      .add('bell',dark,[1.30,1.14,.36],[.43,.32,.42],[-.38,0,.25])
    claw(1,1.34,.99,.42,1.26)
  }
  return b.finish()
}

export function contactTexture() {
  const width=32
  const bytes=new Uint8Array(width*width*4)
  for (let i=0; i<width*width; i+=1) {
    const radius=Math.hypot((i%width+.5)/width*2-1,(Math.floor(i/width)+.5)/width*2-1)
    bytes.set([55,42,43,Math.round(135*(1-THREE.MathUtils.smoothstep(radius,.15,1)))],i*4)
  }
  const map=new THREE.DataTexture(bytes,width,width)
  map.colorSpace=THREE.SRGBColorSpace
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}

function animatedArmor(clock, strength) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .43, metalness: .13 })
  material.onBeforeCompile = shader => {
    patina(shader,navalGrain,1.8,.36)
    shader.uniforms.marchClock = clock
    shader.uniforms.marchStrength = strength
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float marchClock; uniform float marchStrength; attribute float stride;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 root = instanceMatrix[3].xyz;
        float march = stride * sin(marchClock * 13.2 + root.x * 5.1 + root.z * 1.31) * marchStrength;
        float pendulum = clamp((.52-position.y)*2.0,0.,1.);
        transformed.z += march * (.035 + pendulum*.155);
        transformed.y += max(0., march) * (.026 + pendulum*.087);
      `)
  }
  material.customProgramCacheKey = () => 'tidal-sprint-actor-march'
  return material
}

function formationPiece(friendly, kind, tier) {
  const b = new Sections()
  const armor = kind === 'armor', runner = kind === 'runner'
  const width = armor ? .45 : runner ? .30 : .36
  const metal = friendly ? 0x687676 : 0x675854
  const cloth = friendly ? 0x226565 : 0x923f31
  for (const side of [-1,1]) {
    b.add('rankLimb',0x505a60,[side*.103,.237,side*.065],[.147,.37,.20],[side*.36,0,-side*.12],side)
      .add('rankLimb',metal,[side*width*.54,.658,-side*.035],[.144,.23,.17],[side*.31,0,side*.32],-side)
  }
  b.add('rankCoat',cloth,[0,.536,0],[width,.45,.31])
    .add('rankMantle',friendly ? 0xb56a2d : 0x65656b,[-.04,.552,friendly ? .115 : -.112],[.26,.42,.15],[-.15,0,-.23])
    .add('rankHelm',metal,[0,.84,friendly ? -.045 : .035],[friendly ? .40 : .32,.41,.35],[-.12,0,0])
  if (friendly) {
    b.beam('rankLimb',0xc19b60,[-.145,.47,.204],[.126,.715,.11],.065)
      .add('rankLimb',0x30474d,[0,.941,-.056],[.085,.09,.27],[-.09,0,0])
    if (tier < 2) {
      b.add('rankLimb',0xb07b46,[.18,.63,-.18],[.07,.44,.07],[1.24,0,0])
      for (const side of [-1,1]) b.beam('rankLimb',0xd9a76a,[.18,.70,-.28],[.18+side*.235,.77,-.19],.056)
    } else {
      b.add('rankLimb',tier===2 ? metal : 0x458b87,[.20,.68,-.20],[tier===2 ? .084 : .15,.72,.11],[1.20,0,0])
    }
  } else if (armor) {
    b.add('rankHelm',0xc39964,[-.20,.54,.21],[.45,.19,.67],[PI/2,0,-.10])
      .beam('rankLimb',metal,[.23,.35,.14],[.32,1.01,.22],.058)
  } else {
    b.add('vane',runner ? 0xa74431 : 0xbe8b53,[.31,runner ? 1.13 : .89,.22],[runner ? .12 : .17,.22,.32],[.12,0,-.21])
    b.beam('rankLimb',metal,[.23,.37,.12],[.33,runner ? 1.17 : .91,.24],runner ? .042 : .074)
  }
  return b.finish()
}
export function createRushCrowd(scene) {
  const root = new THREE.Group()
  root.name = 'Tidal sprint units'
  root.visible = false
  scene.add(root)
  const clock = { value: 0 }
  const strength = { value: 1 }
  const material = animatedArmor(clock,strength)
  const limit = { leader: 1, ally: 8, ranks: RUSH_LIMIT - 1, grunt: 5, runner: 4, armor: 4,
    farGrunt: 440, farRunner: 120, farArmor: 120, boss: 1 }
  const alliesByTier = Array.from({ length: 4 }, (_, tier) => engineer(false,tier))
  const ranksByTier = Array.from({ length: 4 }, (_, tier) => formationPiece(true, 'ally', tier))
  const leadersByTier = Array.from({ length: 4 }, (_, tier) => engineer(true,tier))
  const machines = Array.from({ length: 3 }, (_, stage) => machine(stage))
  const bodies = {
    leader: leadersByTier[0], ally: alliesByTier[0], ranks: ranksByTier[0], grunt: raider('grunt'),
    runner: raider('runner'), armor: raider('armor'), boss: machines[0],
    farGrunt: formationPiece(false, 'grunt', 0), farRunner: formationPiece(false, 'runner', 0),
    farArmor: formationPiece(false, 'armor', 0),
  }
  const units = Object.fromEntries(Object.entries(bodies).map(([kind,geometry]) => {
    const mesh = new THREE.InstancedMesh(geometry,material,limit[kind])
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    mesh.setColorAt(0,new THREE.Color())
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
    mesh.count = 0
    mesh.frustumCulled = false
    root.add(mesh)
    return [kind,mesh]
  }))
  const shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    map: contactTexture(), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1,
  }),720)
  shadows.count = 0
  shadows.frustumCulled = false
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  root.add(shadows)

  const pose = new THREE.Object3D()
  const tint = new THREE.Color()
  let tier = 0
  let lean = 0
  let recover = 0
  function place(kind, unit, index) {
    const batch = units[kind]
    if (!batch || batch.count >= limit[kind]) return
    const boss = kind === 'boss'
    const commander = kind === 'leader'
    const friendly = commander || kind === 'ally' || kind === 'ranks'
    const sway = Math.sin(clock.value * 13.2 + unit.x * 5.1 + unit.z * 1.31) * strength.value
    const scale = boss ? 1.70 : commander ? 1.12 : unit.kind === 'armor' ? 1.06 : unit.kind === 'runner' ? .83 : .93
    const columnJitter = friendly ? .048*Math.sin(index*17.31) : 0
    const rowJitter = friendly ? .083*Math.sin(index*4.18) : 0
    pose.position.set(unit.x+columnJitter,boss ? .024 : Math.abs(sway)*.023,unit.z+rowJitter)
    pose.scale.setScalar(scale)
    pose.rotation.set(boss ? -.16*lean+.24*recover : .025*sway,
      boss ? -.24*lean+.19*recover : .12*Math.sin(index*2.27)+sway*.035,boss ? -.11*lean : sway*.051)
    pose.updateMatrix()
    batch.setMatrixAt(batch.count,pose.matrix)
    const variety = 1.01 + Math.sin(index*.74)*.075
    const flash = Math.min(.49,(unit.flash ?? 0)*4)
    const warm = friendly ? .035 : 0
    batch.setColorAt(batch.count++,tint.setRGB(variety+flash+warm,variety+flash*.83,variety+flash*.64))
    if (shadows.count >= shadows.instanceMatrix.count) return
    pose.position.set(unit.x+columnJitter+(boss ? .37 : .109),.019,unit.z+rowJitter+(boss ? .36 : .1))
    pose.scale.set(boss ? 3.48 : .67*scale,boss ? 2.83 : .68*scale,1)
    pose.rotation.set(-PI/2,0,-.24)
    pose.updateMatrix()
    shadows.setMatrixAt(shadows.count++,pose.matrix)
  }

  return {
    root,
    counts() {
      return { allies: units.leader.count + units.ally.count + units.ranks.count,
        enemies: units.grunt.count + units.runner.count + units.armor.count + units.farGrunt.count +
          units.farRunner.count + units.farArmor.count + units.boss.count }
    },
    setStage(index) {
      units.boss.geometry = machines[index]
      lean = 0
      recover = 0
    },
    update({ allies, enemies, time, moving, bossAlarm, weapon = 0 }) {
      const elapsed = Math.max(0,time-clock.value)
      if (!bossAlarm && lean > .58) recover = 1
      const power = bossAlarm ? THREE.MathUtils.clamp(1-bossAlarm.ttl/1.14,0,1) : 0
      lean = power
      recover *= Math.exp(-elapsed*8)
      clock.value = time
      strength.value = moving ? 1 : .25
      const nextTier = THREE.MathUtils.clamp(weapon,0,3)
      if (nextTier !== tier) {
        tier = nextTier
        units.leader.geometry = leadersByTier[tier]
        units.ally.geometry = alliesByTier[tier]
        units.ranks.geometry = ranksByTier[tier]
      }
      for (const mesh of Object.values(units)) mesh.count = 0
      shadows.count = 0
      for (const [index,ally] of allies.entries()) {
        place(index === 0 ? 'leader' : index <= 3 || index > allies.length - 6 ? 'ally' : 'ranks', ally, index)
      }
      for (const [index,enemy] of enemies.entries()) {
        if (enemy.hp <= 0 || enemy.z > 9 || enemy.z < -74) continue
        const far = { grunt: 'farGrunt', runner: 'farRunner', armor: 'farArmor' }[enemy.kind]
        const kind = far && (enemy.z < -19 || units[enemy.kind].count >= limit[enemy.kind]) ? far : enemy.kind
        place(kind,enemy,enemy.id ?? index)
      }
      for (const mesh of Object.values(units)) {
        mesh.instanceMatrix.needsUpdate = mesh.count > 0
        mesh.instanceColor.needsUpdate = mesh.count > 0
      }
      shadows.instanceMatrix.needsUpdate = shadows.count > 0
    },
  }
}
