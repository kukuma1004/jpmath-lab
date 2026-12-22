import { courseScenery } from './course-scenery.js?v=45';
import { portTerminal } from './port-terminal.js?v=45';
import { frontier } from './world-frontiers.js?v=45';
import { chevronPlate, pave } from './asphalt.js?v=45';
import { buildJunctions } from './junctions.js?v=45';
import * as T from './vendor/three.module.min.js';
import { grain, alpine, metropolis, coastalBridge, roadFurniture } from './world-landmarks.js?v=45';
import { harborVillage, quarryArch, streetShops } from './world-districts.js?v=45';
import { expansion } from './world-expansion.js?v=45';
import { courseFrame, coursePoint, track } from './track.js?v=45';

const box = new T.BoxGeometry();
const dummy = new T.Object3D();
const surface = (color, roughness = 0.82) => new T.MeshStandardMaterial({ color, roughness });
const unlit = color => new T.MeshBasicMaterial({ color });
const steel = new T.MeshStandardMaterial({color:0x6c7984,roughness:.43,metalness:.34,side:T.DoubleSide});
const concrete = surface(0xadb5a8);
const white = surface(0xffecd2);
const red = surface(0xe45b44);
const ink = surface(0x192b40);
const amber = surface(0xff9c43);
const glass = surface(0x438591, 0.29);
const sand = surface(0xd7a575);
const stone = surface(0x835958);
const trim = surface(0xead5a5);
const green = surface(0x3d7967);
const moss = surface(0x599774);
const sunDirection = new T.Vector3(.78, .11, -.63).normalize();
const pierSunDirection = new T.Vector3(.82, .082, -.57).normalize();
const seaLevel = -7.86;
const roadStyles = {
  sunset: { curb: 0xdf6946, pale: 0xf5ddac, shoulder: 0x9b8870, signal: 0xd65337, sign: '#332a37', dust: [.20, .12, .07] },
  summit: { curb: 0xe8aa45, pale: 0xf9e2a4, shoulder: 0x9e9686, signal: 0xbc842b, sign: '#293744', dust: [.18, .15, .11] },
  metro: { curb: 0x3e8792, pale: 0xb8dce3, shoulder: 0x476277, signal: 0x36889c, sign: '#102c3e' },
  frost: { curb: 0x367782, pale: 0xe5f3f0, shoulder: 0x7996a4, signal: 0x42778f, sign: '#163746', dust: [.29, .38, .41] },
  redrock: { curb: 0xc18243, pale: 0xf8d99b, shoulder: 0xa17958, signal: 0xb26835, sign: '#3e2b27', dust: [.32, .19, .11] },
  windway: { curb: 0x286e85, pale: 0xf4e9b9, shoulder: 0x8e9c97, signal: 0x326e7b, sign: '#18394a', dust: [.16, .21, .20] },
  foundry: { curb: 0xc4934f, pale: 0xeee1b3, shoulder: 0x677476, signal: 0x8d5d3a, sign: '#243842', dust: [.15, .17, .17] },
};

function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function block(parent, material, x, y, z, sx, sy, sz) {
  const mesh = new T.Mesh(box, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

function batch(parent, material, transforms, geometry = box) {
  if (!transforms.length) return;
  const mesh = new T.InstancedMesh(geometry, material, transforms.length);
  transforms.forEach(({ position, rotation, scale }, i) => {
    dummy.position.copy(position);
    dummy.rotation.copy(rotation);
    dummy.scale.set(...scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  parent.add(mesh);
}

function combineStaticBoxes(scene) {
  scene.updateMatrixWorld(true);
  const groups = new Map();
  scene.traverse(object => {
    if (!object.isMesh || object.isInstancedMesh || object.geometry !== box) return;
    if (!groups.has(object.material)) groups.set(object.material, []);
    groups.get(object.material).push(object);
  });
  for (const [material, objects] of groups) {
    if (objects.length < 2) continue;
    const mesh = new T.InstancedMesh(box, material, objects.length);
    objects.forEach((object, i) => {
      mesh.setMatrixAt(i, object.matrixWorld);
      object.removeFromParent();
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
  }
}

function terrainTransform(x, y, z, sx, sy, sz, yaw = 0) {
  return { position: new T.Vector3(x, y, z), rotation: new T.Euler(0, yaw, 0), scale: [sx, sy, sz] };
}

function strip(track, parent, material, left, right, low, high, step = 1.7, omit = null) {
  const point = track.point || coursePoint;
  const sections = Math.ceil(track.length / step);
  const gaps = track.gaps || [];
  const distances = [...new Set([...Array.from({length: sections + 1}, (_,i) => i * track.length / sections),
    ...gaps.flatMap(g => [g.start, g.end])])].sort((a,b) => a-b);
  const positions = [];
  const uv = [];
  const indices = [];
  for (let i = 0; i < distances.length; i++) {
    const d = distances[i];
    positions.push(...point(d, left, low).toArray(), ...point(d, right, high).toArray());
    uv.push(0, d / 7, Math.abs(right-left)/7, d / 7);
    if (i === distances.length - 1 || omit?.(d) || gaps.some(g => d >= g.start && d < g.end)) continue;
    const j = i * 2;
    indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}

function sunsetPavement(scene, asphalt, width, railPeriod) {
  const roadLights = scene.userData.sunsetRoadLights = {
    positions: { value: Array.from({length: 5}, () => new T.Vector4(0,0,0,0)) },
    headings: { value: Array.from({length: 5}, () => new T.Vector4()) },
    boostTint: { value: new T.Color(0x72eaff) },
    sun: { value: pierSunDirection }
  };
  asphalt.metalness = .32;
  asphalt.envMapIntensity = 1.06;
  asphalt.customProgramCacheKey = () => 'sunset-pier-sea-film-v4';
  asphalt.onBeforeCompile = shader => {
    shader.uniforms.pierLightPositions = roadLights.positions;
    shader.uniforms.pierLightHeadings = roadLights.headings;
    shader.uniforms.pierBoostTint = roadLights.boostTint;
    shader.uniforms.pierSun = roadLights.sun;
    shader.vertexShader = 'varying vec3 pierWorld;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\npierWorld = (modelMatrix * vec4(transformed, 1.)).xyz;'
    );
    shader.fragmentShader = `
      varying vec3 pierWorld;
      uniform vec4 pierLightPositions[5], pierLightHeadings[5];
      uniform vec3 pierBoostTint, pierSun;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float along = vMapUv.y * 7.;
      float crossRoad = vMapUv.x * 7. - ${width.toFixed(5)};
      vec2 draggedUv = vMapUv * vec2(16.8, .32);
      float grain = texture2D(map, draggedUv + vec2(.31,.67), .84).g;
      float pooling = texture2D(map, vMapUv * vec2(.67,.28) + vec2(.5,.21)).r;
      float longitudinal = texture2D(map, vMapUv * vec2(24.3,.22) + .174, .62).r;
      float seam = abs(fract((crossRoad + .15*sin(along*.10))/3.8)-.5);
      float tirePolish = 1.-smoothstep(.045,.16,abs(seam-.23));
      float film = clamp(.40 + .30*sin(crossRoad*.45 + 1.8*sin(along*.057))*sin(along*.109 + crossRoad*.19)
        + .55*(pooling-.05) + .30*tirePolish, 0., 1.);
      float edge = smoothstep(${(width-.85).toFixed(5)},${width.toFixed(5)},abs(crossRoad));
      float foundation = texture2D(map,vMapUv*vec2(1.2,.93),1.9).g;
      diffuseColor.rgb = vec3(.020,.024,.031) + foundation * vec3(.088,.088,.094)
        * (.69 + .16*grain - .22*tirePolish + .24*edge);
    `).replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      roughnessFactor = mix(.51,.22,clamp(film + .08 * longitudinal + .15*tirePolish,0.,1.));
    `).replace('#include <opaque_fragment>', `
      vec3 eye = normalize(cameraPosition - pierWorld);
      vec3 roadNormal = inverseTransformDirection(normal,viewMatrix);
      vec3 reflectedRay = reflect(-eye,roadNormal);
      float glancing = pow(1.-clamp(dot(roadNormal,eye),0.,1.),2.);
      float ripple = texture2D(map,draggedUv*.64 + vec2(.26,.17)).r;
      float gloss = (.31 + .69*film) * (.80 + .20*smoothstep(.04,.38,ripple));
      vec2 reflectionBearing = normalize(reflectedRay.xz + vec2(.00001));
      float sunAzimuth = max(0.,dot(reflectionBearing,normalize(pierSun.xz)));
      float sunPath = pow(sunAzimuth, 118.) * exp(-abs(reflectedRay.y - pierSun.y)*5.);
      float glint = smoothstep(.024,.24,.42*grain + .58*longitudinal);
      float lightTexture = .72 + .52*glint*glint;
      float horizon = exp(-abs(reflectedRay.y-.15)*7.6);
      float cloudRibs = texture2D(map,vec2(atan(reflectionBearing.x,reflectionBearing.y)*1.9,
        reflectedRay.y*3.2)+.42).r;
      outgoingLight += gloss * glancing * (vec3(.039,.056,.096)
        + vec3(.41,.145,.069)*horizon*cloudRibs
        + vec3(1.65,.58,.15)*sunPath*lightTexture);
      float fromRailLight = mod(along + ${(railPeriod/2).toFixed(5)},${railPeriod.toFixed(5)}) - ${(railPeriod/2).toFixed(5)};
      float insideRail = ${width.toFixed(5)} - abs(crossRoad);
      float railStretch = .44 + .69*glancing;
      float redBounce = exp(-insideRail * .86 - abs(fromRailLight + .61*insideRail)*railStretch);
      float blueBounce = exp(-insideRail * 1.14 - abs(fromRailLight+.63+.38*insideRail)*1.3);
      outgoingLight += gloss * lightTexture * (vec3(2.05,.19,.076)*redBounce
        + vec3(.06,.47,.55)*blueBounce);
      for (int i=0; i<5; i++) {
        vec4 lamp = pierLightPositions[i];
        vec4 lens = pierLightHeadings[i];
        vec2 offset = pierWorld.xz - lamp.xz;
        float behind = -dot(offset,lens.xy);
        float across = dot(offset,vec2(lens.y,-lens.x));
        float beamDistance = max(0., behind);
        float underLens = 1.-smoothstep(.20,1.50,abs(pierWorld.y-lamp.y));
        float tailWidth = .16 + .045*beamDistance;
        float paired = (abs(across)-.70) / tailWidth;
        float tail = exp(-paired*paired - beamDistance*.24) *
          smoothstep(-.48,.28,behind) * lamp.w;
        float jetWidth = .16 + .060*beamDistance;
        float jetAcross = (abs(across)-.69) / jetWidth;
        float thrust = exp(-jetAcross*jetAcross - beamDistance*.23) *
          smoothstep(-.18,.42,behind) * lens.z;
        outgoingLight += underLens*gloss*lightTexture*
          (vec3(2.25,.18,.075)*tail + pierBoostTint*thrust*2.34);
      }
      #include <opaque_fragment>
    `);
  };
}

function pavingFor(scene, track, theme) {
  return {
    width: track.halfWidth, dust: roadStyles[theme].dust, snow: track.weather?.kind === 'snow',
    tone: { frost: .070, redrock: .066, summit: .060, foundry: .056 }[theme] ?? .058,
    tint: { redrock: [1.07, 1, .95], frost: [.96, 1, 1.05], summit: [.98, 1, 1.03] }[theme],
    film: scene.userData.roadFilm
  };
}

const roadSegments = track => Math.ceil(track.length / 1.55);

// Made before the shortcuts, whose decks carry on the same surface.
function roadSurface(scene, track, theme) {
  const width = track.halfWidth;
  const asphalt = surface(theme === 'frost' ? 0x9fbdc8 : theme === 'redrock' ? 0xc8af9d : theme === 'metro' ? 0x889aa9 : 0xbdbac1,
    theme === 'metro' ? .27 : theme === 'sunset' ? .82 : .84);
  const pier = track.id === 'sunset';
  if (pier) sunsetPavement(scene, asphalt, width, 3 * track.length / roadSegments(track));
  asphalt.map = grain(theme === 'metro' || pier ? 'wet-asphalt' : 'asphalt-grain');
  if(theme === 'metro'){
    asphalt.metalness = .14;
    const mirror = scene.userData.wetMirror = {
      wetView: {value:null}, wetProjection: {value:new T.Matrix4()}, wetStrength:{value:0}
    };
    asphalt.customProgramCacheKey = () => 'metro-rain-film-v4';
    asphalt.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,mirror);
      shader.vertexShader = 'uniform mat4 wetProjection; varying vec4 wetCoord;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nwetCoord = wetProjection * modelMatrix * vec4(transformed,1.);');
      shader.fragmentShader = 'uniform sampler2D wetView; uniform float wetStrength; varying vec4 wetCoord;\n' + shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        float lane = vMapUv.x * 7.;
        float distanceM = vMapUv.y * 7.;
        float grit = texture2D(map,vMapUv*4.8).r;
        float puddleNoise = texture2D(map, vMapUv*.41+vec2(.17,.53)).g;
        float pools = puddleNoise * .92 + .085 * sin(lane*.8+distanceM*.18);
        float film = smoothstep(.06,.34,pools);
        float aggregate = texture2D(map,vMapUv*3.8).g;
        diffuseColor.rgb = vec3(.008,.013,.020) + diffuseColor.rgb * (.49+.42*grit) + vec3(.031,.033,.037)*aggregate;
        float lampZ = mod(distanceM-5.+9.,18.)-9.;
        float lateral = abs(lane-${width.toFixed(2)});
        float lampX = lateral-(${width.toFixed(2)}-1.65);
        float spread = .40 + .14*abs(lampZ);
        float shine = exp(-lampX*lampX/(spread*spread)) * exp(-abs(lampZ)*.20);
        float ripples = distanceM * 15. + lane * 6. + grit * 7.;
        float streak = (.83 + .17 * sin(ripples) * (1. - smoothstep(.4, 2.5, fwidth(ripples))))
          * (.58 + .42 * smoothstep(.09, .32, aggregate));
        vec3 lampColor = lane < ${width.toFixed(2)} ? vec3(.98,.63,.28) : vec3(1.,.49,.16);
        // Street and quay lights leave long glints in the wet shoulders.
        float glow = exp(-abs(lampZ) * .23) * (1. - smoothstep(0., 2.8, lampX * lampX));
        diffuseColor.rgb += lampColor * (shine * .26 + glow * .13) * streak * (.38 + film * .72);
      `).replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        roughnessFactor = mix(.61,.33,film);
      `).replace('#include <opaque_fragment>', `
        // Emitted light from the waterfront windows remains visible in shade.
        float gritFlash = smoothstep(.08,.37,grit);
        outgoingLight += lampColor * (.77*shine+.18*glow) * streak * (.34+.66*gritFlash);
        if(wetStrength>0. && wetCoord.w>0.){
          vec2 wetUv=wetCoord.xy/wetCoord.w*.5+.5;
          vec2 edge = min(wetUv, 1. - wetUv);
          float coverage = smoothstep(.006, .09, min(edge.x, edge.y));
          vec2 ripple=vec2(dFdx(grit),dFdy(grit))*.017 + .0011*vec2(sin(distanceM*7.+lane*4.),cos(lane*13.));
          vec2 smear=vec2(.0017,.0058)*(.8+grit);
          vec3 echo=texture2D(wetView,wetUv+ripple).rgb*.50
            +texture2D(wetView,wetUv+ripple+smear).rgb*.25
            +texture2D(wetView,wetUv+ripple-smear).rgb*.25;
          float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
          outgoingLight=mix(outgoingLight,echo,coverage*wetStrength*(.055+.37*film+.20*grazing));
        }
        #include <opaque_fragment>
      `);
    };
  }
  if (theme !== 'metro' && !pier) pave(asphalt, pavingFor(scene, track, theme));
  return asphalt;
}

function road(scene, track, theme) {
  const frame = track.frame || courseFrame;
  const point = track.point || coursePoint;
  const at = (distance, lane, height, ...scale) => ({ ...frame(distance, lane, height), scale });
  const style = roadStyles[theme];
  const width = track.halfWidth;
  const pier = track.id === 'sunset';
  const segments = roadSegments(track);
  const asphalt = scene.userData.pavement;
  const absent = (d, radius = 0) => track.gaps?.some(g => d + radius > g.start && d - radius < g.end);
  const curb = surface(style.curb, .72);
  const curbWhite = surface(style.pale);
  const shoulder = surface(style.shoulder);
  shoulder.map = grain('concrete-grain');
  steel.side = T.DoubleSide;
  const pavement = strip(track, scene, asphalt, -width, width, 0, 0);
  pavement.receiveShadow = true;
  strip(track, scene, steel, -width-.4, width+.4, -0.68, -0.68);
  for (const side of [-1, 1]) {
    // Kerb, edge line and guard rail all stop where a shortcut leaves or rejoins.
    const opening = d => track.shortcuts?.some(r => r.opens(d, side));
    strip(track, scene, steel, side * (width+.39), side * (width+.39), -0.68, 0.08, 1.1, opening);
    const edge = (side * (width-.04));
    strip(track, scene, shoulder, edge - .26, edge + .26, 0.08, 0.08, 1.1, opening);
    const guard = side * (width+.49);
    // Folded galvanized W-beam, with a bright upper lip and dark recessed waist.
    for (const [a,b,ya,yb] of [[.03,.14,.76,.70],[.14,.04,.70,.56],[.04,.13,.56,.47],[.13,.03,.47,.36]]) {
      strip(track, scene, steel, guard - side*a, guard - side*b, ya, yb, 1.1, opening);
    }
    strip(track, scene, steel, guard - .10, guard + .10, 0.41, 0.41, 1.1, opening);
    strip(track, scene, curbWhite, side * (width-.64) - .066, side * (width-.64) + .066, 0.018, 0.018, 1.1, opening);
  }
  const curbs = [[], []], posts = [], seams = [], piers = [], crossbeams = [];
  const reflectors = [], pearlescent = [], sockets = [], fasciaLights = [];
  for (let i = 0; i < segments; i++) {
    const distance = i * track.length / segments;
    if (absent(distance, .8)) continue;
    for (const side of [-1, 1]) {
      if (track.shortcuts?.some(r => r.opens(distance, side))) continue;
      const p = track.sample(distance);
      if (Math.abs(p.curve) > .017 || distance < 65)
        curbs[Math.floor(i / 2) % 2].push(at(distance, side * (width-.23), .07, .44, .12, 1.48));
      if (theme === 'summit' && i % 6 === 0)
        reflectors.push(at(distance, side * (width+.5), .86, .13, .21, .17));
      if (pier && i % 3 === 0) {
        sockets.push(at(distance,side*(width+.34),.685,.105,.17,.48));
        reflectors.push(at(distance,side*(width+.275),.715,.045,.085,.39));
        pearlescent.push(at(distance,side*(width+.247),.723,.024,.022,.29));
        fasciaLights.push(at(distance,side*(width+.402),-.19,.055,.12,.34));
      }
      if (i % 3 === 0) posts.push(at(distance, side * (width+.5), .37, .24, .78, .24));
    }
    if (i % 4 === 0) {
      const lanes = theme === 'metro' ? [-width/3,width/3] : [0];
      for (const lane of lanes) seams.push(at(distance, lane, .026, .115, .018, 2.2));
    }
    if (i % 8 !== 0) continue;
    const p = track.sample(distance);
    if (theme === 'summit' || p.y < 2 && p.z > 22) continue;
    crossbeams.push(at(distance, 0, -0.9, 13.6, .8, 1.4));
    for (const lane of [-4.9, 4.9]) {
      const pos = point(distance, lane);
      const height = pos.y + 7.3;
      piers.push(terrainTransform(pos.x, pos.y - height / 2 - .55, pos.z, 1.07, height, 1.07,
        Math.atan2(p.dx, p.dz)));
    }
  }
  batch(scene, curb, curbs[0]);
  batch(scene, curbWhite, curbs[1]);
  batch(scene, concrete, posts);
  if (reflectors.length) batch(scene,new T.MeshBasicMaterial({
    color: new T.Color(theme === 'summit' ? 0xffca88 : 0xff4127).multiplyScalar(theme === 'summit' ? 2.3 : 2.7)
  }),reflectors);
  if (pier) {
    batch(scene,surface(0x292632,.37),sockets);
    batch(scene,new T.MeshBasicMaterial({color:new T.Color(0xff8d63).multiplyScalar(3.7)}),pearlescent);
    batch(scene,new T.MeshBasicMaterial({color:new T.Color(0x4de8ed).multiplyScalar(2.6)}),fasciaLights);
  }
  const lanePaint = surface(pier ? 0xc5d9e0 : 0x9cabb1, pier ? .39 : .68);
  if (pier) {
    lanePaint.emissive.setHex(0x97c7d7);
    lanePaint.emissiveIntensity = .20;
  }
  batch(scene, lanePaint, seams);
  batch(scene, surface(0x8f9291), piers);
  batch(scene, steel, crossbeams);

  const finish = [[], []];
  for (let stripe = 0; stripe < 2; stripe++) {
    for (let i = 0; i < 18; i++) {
      finish[(i + stripe) % 2].push(at((stripe - .5) * .84, (i - 8.5) * .77, .025, .77, .021, .84));
    }
  }
  batch(scene, white, finish[0]);
  batch(scene, ink, finish[1]);

  for (const pad of track.pads) scene.add(chevronPlate(track, pad, 1.8, scene.userData.worldTime));

  const launch = [];
  for (const ramp of track.ramps) {
    for (let n = 0; n < 9; n++) {
      const marking = at(ramp.start - 1.2, n * 1.57 - 6.28, .036, .39, .034, 1.0);
      marking.rotation.y -= .58;
      launch.push(marking);
    }
  }
  batch(scene, amber, launch);
}

function island(scene, x, z, rx, rz, top, seed, coast) {
  const rng = randomFrom(seed);
  const layers = [[.65, top], [.88, top - .24], [.96, top - 1.03],
    [.98, T.MathUtils.lerp(top, -6.8, .55)], [1.045, -6.7], [1.10, -7.85], [1.18, -8.2]];
  const colors = [0xd8a878, 0xe7b887, 0xbf7d61, 0xa35c51, 0x844e52, 0xd7af84, 0x6caeb0];
  const sides = 30;
  const rim = Array.from({ length: sides }, () => .86 + rng() * .27);
  const rings = layers.map(([r, y], j) => rim.map((noise, i) => {
    const a = (i / sides) * Math.PI * 2;
    return new T.Vector3(x + rx * r * noise * Math.cos(a), y + (rng() - .5) * (j > 2 ? .25 : .65),
      z + rz * r * noise * Math.sin(a));
  }));
  const positions = [], tints = [];
  function face(a, b, c, color) {
    const rgb = new T.Color(color).multiplyScalar(.81 + rng() * .25);
    positions.push(...a.toArray(), ...b.toArray(), ...c.toArray());
    for (let i = 0; i < 3; i++) tints.push(rgb.r, rgb.g, rgb.b);
  }
  for (let i = 0; i < sides; i++) {
    const n = (i + 1) % sides;
    face(new T.Vector3(x, top + .07, z), rings[0][n], rings[0][i], colors[0]);
    for (let j = 1; j < layers.length; j++) {
      face(rings[j - 1][i], rings[j - 1][n], rings[j][i], colors[j]);
      face(rings[j - 1][n], rings[j][n], rings[j][i], colors[j]);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
  geometry.computeVertexNormals();
  scene.add(new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: .94, side: T.DoubleSide })));
  const foamRim = rings[5];
  for (let i = 0; i < sides; i++) {
    const a = foamRim[i];
    const b = foamRim[(i + 1) % sides];
    const widthA = 2.7 + Math.sin(i * 6.283 / sides * 3 + seed) * .8;
    const widthB = 2.7 + Math.sin((i + 1) * 6.283 / sides * 3 + seed) * .8;
    const outer = (v, width) => new T.Vector2(v.x - x, v.z - z).setLength(width).add(new T.Vector2(v.x, v.z));
    const oa = outer(a, widthA);
    const ob = outer(b, widthB);
    const u = i / sides;
    const v = (i + 1) / sides;
    const foamY = seaLevel + .017;
    coast.positions.push(a.x, foamY, a.z, oa.x, foamY, oa.y, b.x, foamY, b.z,
      oa.x, foamY, oa.y, ob.x, foamY, ob.y, b.x, foamY, b.z);
    coast.uvs.push(u, 0, u, 1, v, 0, u, 1, v, 1, v, 0);
  }
}

function placard(text, width, height, background = '#162b3c', foreground = '#f7e6af') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round(512 * height / width);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = foreground;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  ctx.fillStyle = foreground;
  ctx.font = `italic 900 ${Math.min(66, Math.round(canvas.height * .60))}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, canvas.height / 2 + 1, 455);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
}

function gantry(scene, course, label) {
  const start = (course.frame || courseFrame)(1.8);
  const group = new T.Group();
  group.position.copy(start.position);
  group.rotation.copy(start.rotation);
  const style = roadStyles[course.theme || course.id];
  const panel = surface(style.signal, .42);
  const panelTrim = surface(style.pale, .63);
  for (const x of [-8.4, 8.4]) {
    block(group, ink, x, 2.44, 0, .89, 4.89, 1.42);
    block(group, panel, x, 2.65, -.72, .49, 4.12, .15);
    block(group, panelTrim, x, 4.88, 0, 1.12, .22, 1.7);
    block(group, steel, x, .27, 0, 1.28, .54, 1.84);
    for (const y of [.72, 1.04, 1.36]) block(group, panelTrim, x, y, -.82, .51, .12, .08);
  }
  block(group, panel, 0, 5.09, 0, 17.8, 1.68, 1.62);
  block(group, steel, 0, 6.02, 0, 18.1, .18, 1.81);
  block(group, ink, 0, 4.19, 0, 6.5, .36, 1.5);
  for (const z of [-.832, .832]) {
    const face = placard(label, 13.6, 1.53, style.sign);
    face.rotation.y = z < 0 ? Math.PI : 0;
    face.position.set(0, 5.22, z);
    group.add(face);
    for (const x of [-7.5, 7.5]) {
      for (const y of [4.69, 5.07, 5.45]) {
        const grille = block(group, ink, x, y, z, .69, .14, .08);
        grille.rotation.z = x < 0 ? -.31 : .31;
      }
    }
  }
  const lights = [];
  for (let x = -2.4; x < 2.5; x += 1.2) {
    const signal = new T.MeshBasicMaterial({ color: 0xe85738 });
    lights.push(signal);
    block(group, signal, x, 4.1, -.79, .73, .24, .08);
    block(group, signal, x, 4.1, .79, .73, .24, .08);
  }
  scene.add(group);
  return lights;
}

function paddock(scene, siding) {
  const group = new T.Group();
  group.position.set(-22, -1.70, 20);
  group.rotation.y = .02;
  block(group, stone, 0, -.4, 0, 50, 1.2, 10);
  block(group, trim, 0, .2, 0, 49.8, .45, 9.9);
  for (const x of [-16.5, -8.25, 0, 8.25, 16.5]) {
    block(group, siding, x, 1.9, 0, 8, 3.8, 6.5);
    block(group, steel, x, 2.39, 3.48, 6.4, .14, .55);
    block(group, ink, x - 3.85, 1.9, 3.3, .13, 3.8, .15);
    block(group, red, x, 4.0, 0, 8.13, .45, 7.05);
    block(group, white, x, 4.25, 0, 8.1, .12, 7.01);
    block(group, ink, x, 4.36, -.3, 6.7, .11, 4.6);
    block(group, amber, x + 3.8, 2.37, 3.4, .23, 2.85, .23);
  }
  const deck = new T.Group();
  deck.position.set(-6, 4.03, -1.65);
  block(deck, steel, 0, .25, 0, 13.5, .55, 3.3);
  block(deck, glass, 0, 1.45, 0, 12.5, 2.0, 2.92);
  block(deck, white, 0, 2.54, 0, 13.6, .15, 3.4);
  block(deck, red, 0, 2.74, 0, 13.7, .25, 3.58);
  for (let x = -5; x < 6; x += 2) block(deck, ink, x, 1.55, 1.48, .11, 2.0, .1);
  group.add(deck);
  const sign = placard('APEX', 7.9, 1.35, '#da543a');
  sign.position.set(10.6, 5.19, 1.8);
  group.add(sign);
  scene.add(group);
}

function harbor(scene) {
  const dock = new T.Group();
  dock.position.set(81, -6.7, 33);
  dock.rotation.y = -.28;
  block(dock, stone, 0, -.38, 0, 24, 1.2, 5);
  block(dock, sand, 0, .23, 0, 24, .25, 4.8);
  for (const x of [-11, -6, 1, 7, 11]) {
    block(dock, ink, x, -.25, 2.09, .48, 2.02, .48);
    block(dock, amber, x, .88, 2.09, .62, .22, .62);
  }
  for (const [x, y, color] of [[-7, 1.25, red], [-2.1, 1.25, amber], [-7, 2.96, white], [7.2, 1.25, glass]]) {
    block(dock, color, x, y, -.85, 4.72, 1.66, 2.26);
    for (let j = -2; j < 2.2; j += .5) block(dock, steel, x + j, y, .3, .055, 1.49, .06);
  }
  scene.add(dock);

  const boat = new T.Group();
  boat.position.set(81, -7.5, 40);
  boat.rotation.y = -.86;
  const hull = new T.Shape();
  hull.moveTo(-2.4, -5.8);
  hull.lineTo(2.4, -5.8);
  hull.lineTo(2.6, 4.2);
  hull.lineTo(0, 7.3);
  hull.lineTo(-2.6, 4.2);
  hull.closePath();
  const body = new T.Mesh(new T.ExtrudeGeometry(hull, { depth: .95, bevelEnabled: true,
    bevelSegments: 1, bevelSize: .24, bevelThickness: .16 }), red);
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.09;
  boat.add(body);
  block(boat, white, 0, 1.45, -1, 3.64, .75, 6.35);
  block(boat, glass, 0, 2.23, -2.23, 3.58, .84, 2.8);
  block(boat, white, 0, 2.72, -2.23, 3.78, .19, 3.15);
  block(boat, amber, 0, 2.03, 2.3, 1.37, .14, 2.1);
  block(boat, ink, 0, 3.10, -2.6, .12, .81, .12);
  scene.add(boat);
}

function lighthouse(scene, x = -44, y = 4.1, z = -88) {
  const light = new T.Group();
  light.position.set(x, y, z);
  function drum(material, rt, rb, y, height) {
    const mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, height, 12), material);
    mesh.position.y = y;
    light.add(mesh);
  }
  drum(stone, 2.3, 3.1, .45, 1.4);
  drum(white, 1.67, 2.15, 2.25, 2.8);
  drum(red, 1.42, 1.67, 4.55, 1.8);
  drum(white, 1.27, 1.42, 6.4, 1.9);
  drum(ink, 2.0, 2.07, 7.48, .35);
  drum(new T.MeshBasicMaterial({ color: 0xffd478 }), 1.38, 1.38, 8.19, 1.12);
  drum(red, .27, 1.82, 9.15, .94);
  drum(ink, .11, .15, 9.86, .51);
  scene.add(light);
}

function scenery(scene, waves) {
  const coast = { positions: [], uvs: [] };
  for (const terrain of [[-19, -50, 42, 29, 4.2, 11], [-62, -42, 21, 23, 2.15, 29],
    [-97, 12, 23, 24, -.65, 38], [-29, 27, 45, 12, -1.96, 55], [-44, -88, 7.3, 5.3, 4.1, 70],
    [40, -11, 21, 18, -.15, 84], [-15, 95, 28, 14, -3.3, 161], [148, -74, 32, 20, -1.7, 85],
    [-136, -138, 41, 12, -1.8, 16]]) {
    island(scene, ...terrain, coast);
  }
  shoreFoam(scene, coast, waves);
  const rocks = [], brush = [];
  const rng = randomFrom(55914);
  const clusters = [[-20, -50, 27, 16, 4], [-83, -24, 9, 6, 1], [40, -9, 8, 7, 0], [-97, 12, 8, 10, -.9], [-15, 95, 17, 8, -3.2]];
  for (const [x, z, rx, rz, y] of clusters) {
    for (let i = 0; i < 31; i++) {
      const px = x + (rng() - .5) * rx * 2;
      const pz = z + (rng() - .5) * rz * 2;
      let roadDistance = Infinity;
      for (let d = 0; d < track.length; d += 4) {
        const p = track.sample(d);
        roadDistance = Math.min(roadDistance, Math.hypot(px - p.x, pz - p.z));
      }
      if (roadDistance < 9.9) continue;
      const size = .25 + rng() * 1.1;
      rocks.push(terrainTransform(px, y + size * .32, pz, size * 1.64, size * .85, size * 1.1, rng() * 6));
      if (i % 2 === 0) brush.push(terrainTransform(px - .6, y + size * .44, pz + .5, size, size * .65, size, rng() * 6));
    }
  }
  const rock = new T.IcosahedronGeometry(1, 0);
  batch(scene, stone, rocks, rock);
  batch(scene, moss, brush, rock);

  const trunks = [], leaves = [];
  for (const [x, y, z, h] of [[-32, 4, -43, 5.9], [-22, 4, -43, 7.6],
    [-51, 2.6, -37, 7.5], [-56, 2.5, -33, 5.2], [43, -.2, -5, 7.8], [48, -.22, -.1, 6.1],
    [-100, -.7, 9, 7.4], [-94, -.7, 8, 5.8], [-90, -.8, 12, 7], [-57, -1.65, 23, 6.9],
    [-14, -3.3, 99, 6.8], [-6, -3.3, 94, 5.6]]) {
    const trunk = terrainTransform(x, y + h / 2, z, .48, h, .51);
    trunk.rotation.z = .12;
    trunks.push(trunk);
    for (let i = 0; i < 7; i++) {
      const angle = i / 7 * Math.PI * 2 + rng() * .34;
      const spread = 1.04 + rng() * .64;
      const leaf = terrainTransform(x - h * .057 + Math.sin(angle) * spread, y + h + .19,
        z + Math.cos(angle) * spread, .96, .49, 2.16, angle);
      leaf.rotation.x = .21;
      leaves.push(leaf);
    }
  }
  batch(scene, surface(0x785447), trunks, new T.CylinderGeometry(.44, .65, 1, 6));
  const blade = new T.BufferGeometry();
  blade.setAttribute('position', new T.Float32BufferAttribute([
    0,0,-.96, -.43,.32,-.27, 0,.58,-.11,
    0,0,-.96, 0,.58,-.11, .43,.32,-.27,
    -.43,.32,-.27, -.38,.20,.24, 0,.58,-.11,
    0,.58,-.11, .38,.20,.24, .43,.32,-.27,
    -.38,.20,.24, 0,-.43,1.0, 0,.58,-.11,
    0,.58,-.11, 0,-.43,1.0, .38,.20,.24
  ], 3));
  blade.computeVertexNormals();
  green.side = T.DoubleSide;
  batch(scene, green, leaves, blade);

  paddock(scene);
  lighthouse(scene);
  harbor(scene);
}

function shoreFoam(scene, coast, waves) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(coast.positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(coast.uvs, 2));
  const material = new T.ShaderMaterial({
    side: T.DoubleSide, depthWrite: false, transparent: true, forceSinglePass: true,
    uniforms: { uTime: waves, uColor: { value: new T.Color(0xc8fff0) } },
    vertexShader: `
      varying vec2 vUv;
      varying vec2 vWorld;
      void main() {
        vUv = uv;
        vWorld = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec2 vWorld;
      void main() {
        float tide = sin(uTime * 1.2 + sin(vUv.x * 43.982) * 0.58) * .15;
        float broken = .62 + sin(vWorld.x * 1.63 - vWorld.y * 1.74 + uTime) * .18
          + sin(vWorld.x * .87 + vWorld.y * 1.32 - uTime * .7) * .16;
        float primary = (vUv.y - .22 - tide) * 6.4;
        float secondary = (vUv.y - .59 - tide * 1.32) * 13.0;
        float front = exp(-primary * primary);
        float fringe = exp(-secondary * secondary);
        float fade = smoothstep(.02, .19, vUv.y) * (1.0 - smoothstep(.65, .98, vUv.y));
        gl_FragColor = vec4(uColor, (front * .31 + fringe * .11) * broken * fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const foam = new T.Mesh(geometry, material);
  foam.renderOrder = 1;
  scene.add(foam);
}

// Wind waves reflect the sky that is actually overhead: the photographed horizon,
// or the painted dusk above the pier.
function water(scene, official = false, offshore = false, sunsetPier = false) {
  const { image, ready } = scene.userData.panorama;
  const material = new T.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSun: { value: sunsetPier ? pierSunDirection : sunDirection },
      uPanorama: image, uPanoramaReady: ready,
      uDeep: { value: new T.Color(offshore ? 0x0c2c3a : official ? 0x15293d : 0x0a2a3c) },
      uBody: { value: new T.Color(offshore ? 0x2b6672 : official ? 0x3c5a72 : 0x1f6f7d) } },
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime, uPanoramaReady;
      uniform vec3 uSun, uDeep, uBody;
      uniform sampler2D uPanorama;
      varying vec3 vWorld;
      float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      // Value noise with its slope: x is the height, yz the gradient.
      vec3 swell(vec2 p) {
        vec2 i = floor(p), f = p - i;
        vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f * (f - 2.) + 1.);
        float a = hash(i), b = hash(i + vec2(1., 0.)), c = hash(i + vec2(0., 1.)), d = hash(i + 1.);
        float k = a - b - c + d;
        return vec3(a + (b - a) * u.x + (c - a) * u.y + k * u.x * u.y, du * vec2(b - a + k * u.y, c - a + k * u.x));
      }
      vec3 skyAt(vec3 ray, float detail) {
        ${sunsetPier ? `
        float altitude = smoothstep(-.035, .32, ray.y);
        vec3 col = mix(vec3(.99, .46, .34), vec3(.055, .101, .229), altitude);
        float separation = length(ray - uSun);
        return col + vec3(.67, .29, .065) * exp(-separation * 5.) + vec3(1.8, .82, .23) * exp(-separation * 30.);
        ` : `
        float h = smoothstep(-.03, .49, ray.y), sun = max(0., dot(ray, uSun));
        vec3 col = mix(${official ? 'vec3(.70, .31, .23)' : 'vec3(.79, .31, .23)'}, vec3(.12, .19, .31), h);
        float bearing = fract(atan(ray.z, ray.x) / 6.2831853 + .31), latitude = (asin(clamp(ray.y, -1., 1.)) + .08) / .26;
        float overlap = .07, wrapped = bearing * (1. - overlap), row = clamp(latitude, .002, .998);
        vec3 photograph = pow(mix(texture2D(uPanorama, vec2(wrapped + 1. - overlap, row)).rgb,
          texture2D(uPanorama, vec2(wrapped, row)).rgb, smoothstep(0., overlap, wrapped)), vec3(2.2));
        col = mix(col, photograph, detail * uPanoramaReady * (1. - smoothstep(.78, .99, latitude)));
        return col + vec3(.48, .24, .09) * pow(sun, 60.);
        `}
      }
      void main() {
        vec2 p = vWorld.xz;
        vec3 toward = vWorld - cameraPosition;
        float range = length(toward);
        vec3 view = toward / range;
        float near = exp(-range * .011), close = exp(-range * .035);
        vec3 a = swell(p * .085 + uTime * vec2(.10, .06));
        vec3 b = swell(mat2(.80, -.60, .60, .80) * p * .23 + uTime * vec2(-.13, .19));
        vec3 c = swell(mat2(.36, .93, -.93, .36) * p * vec2(.62, .84) + uTime * vec2(.42, -.23));
        vec3 d = swell(mat2(.70, .71, -.71, .70) * p * 2.1 - uTime * vec2(.55, .8));
        // Each wave train fades out before it shrinks below a pixel, or the
        // reflection of a bright sky breaks into coloured grain far away.
        float texel = max(length(dFdx(p)), length(dFdy(p)));
        vec4 visible = 1. - smoothstep(vec4(.10), vec4(.55), texel * vec4(.085, .23, .84, 2.1));
        a.yz *= visible.x; b.yz *= visible.y; c.yz *= visible.z; d.yz *= visible.w;
        vec2 slope = a.yz * .10 + b.yz * mat2(.80, .60, -.60, .80) * .13 * (.25 + .75 * near)
          + c.yz * .13 * near * near + d.yz * .085 * close;
        slope *= ${offshore ? '1.25' : sunsetPier ? '.86' : '.95'};
        vec3 normal = normalize(vec3(-slope.x, 1., -slope.y));
        float facing = clamp(-dot(view, normal), 0., 1.);
        float fresnel = .02 + .98 * pow(1. - facing, 5.);
        fresnel = min(fresnel, .74);
        vec3 bounce = reflect(view, normal);
        bounce.y = abs(bounce.y) + .012;
        bounce = normalize(bounce);
        float height = a.x * .5 + b.x * .32 + c.x * .18;
        vec3 body = uDeep + uBody * (.10 + .62 * smoothstep(.36, .82, height)) * .62;
        // Steep, close water mirrors only the broad sky; single clouds would show as rings.
        float detail = 1. - smoothstep(.10, .34, -view.y);
        vec3 col = mix(body, skyAt(bounce, detail), fresnel);
        float glint = max(0., dot(bounce, uSun));
        col += vec3(1.5, .78, .34) * (pow(glint, 240.) * 2.6 + pow(glint, 34.) * .16);
        // Whitecaps break on the steep side of the higher crests.
        float crest = smoothstep(${offshore ? '.62, .80' : '.70, .86'}, height + .10 * (d.x - .5)) * smoothstep(.40, .72, c.x);
        col = mix(col, vec3(.62, .66, .70), crest * ${offshore ? '.62' : '.34'} * (.25 + .75 * near));
        // Far water dissolves into the sky just above the horizon line.
        vec3 distant = skyAt(normalize(vec3(view.x, .006, view.z)), 1.);
        col = mix(distant, col, smoothstep(0., .030, -view.y));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const plate = new T.Mesh(new T.PlaneGeometry(2400, 2400), material);
  plate.position.y = seaLevel;
  plate.rotation.x = -Math.PI / 2;
  scene.add(plate);
  return material.uniforms.uTime;
}

function sky(scene, night, mountain, theme, sunsetPier) {
  const ready = {value: 0};
  let finishHorizon;
  scene.userData.horizonReady = new Promise(resolve => { finishHorizon = resolve; });
  const panorama = new T.TextureLoader().load(new URL('./assets/horizon-'+theme+'.webp',import.meta.url).href,
    () => { ready.value = 1; finishHorizon(true); }, undefined, () => finishHorizon(false));
  // Mip levels would jump where the bearing wraps around.
  panorama.generateMipmaps = false;
  panorama.minFilter = T.LinearFilter;
  scene.userData.panorama = { image: { value: panorama }, ready };
  const material = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: {
      uSun: { value: night ? new T.Vector3(-.25,.38,-.88).normalize() : sunsetPier ? pierSunDirection : sunDirection }, uHorizon: { value: new T.Color(night ? 0x494772 : theme === 'frost' ? 0xc6deeb : theme === 'redrock' ? 0xf0b083 : mountain ? 0xf0c8ac : 0xe69783) },
      uOrange: { value: new T.Color(night ? 0x5a6486 : 0xffce80) }, uSky: { value: new T.Color(night ? 0x080f29 : theme === 'frost' ? 0x345782 : theme === 'redrock' ? 0x688aa5 : mountain ? 0x365e82 : 0x617896) },
      uNight: {value: night ? 1 : 0},
      uPanorama: {value: panorama}, uPanoramaReady: ready,
      uPeak: {value: mountain || theme==='frost' ? .38 : night ? .32 : .26},
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uSun, uHorizon, uOrange, uSky;
      uniform float uNight, uPeak, uPanoramaReady; uniform sampler2D uPanorama;
      varying vec3 vDir;
      float cloudNoise(vec2 p) {
        vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)))+vec4(0.,127.1,311.7,438.8))*43758.54);
        return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
      }
      ${sunsetPier || mountain ? `
      // Hash each shared lattice corner independently so clouds stay continuous
      // on mobile renderers where the older sine hash loses precision.
      float pierHash(vec2 key) {
        vec3 p = fract(key.xyx * vec3(.1031,.1030,.0973));
        p += dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float pierNoise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(pierHash(i),pierHash(i+vec2(1.,0.)),f.x),
                   mix(pierHash(i+vec2(0.,1.)),pierHash(i+1.),f.x),f.y);
      }
      ` : ''}
      void main() {
        vec3 ray = normalize(vDir);
        float h = smoothstep(-0.03, 0.49, ray.y);
        float sun = max(0.0, dot(ray, uSun));
        vec3 col = mix(uHorizon, uSky, h);
        col = mix(col, uOrange, pow(sun, 15.0) * 0.72);
        float band = cloudNoise(ray.xz/max(.04,ray.y+.18)*3.6 + ray.y*18.)*.64 + cloudNoise(ray.xz/max(.04,ray.y+.18)*11.2)*.36;
        float cloud = smoothstep(.47, .72, band) * smoothstep(.015, .051, ray.y)
          * (1.0 - smoothstep(.18, .35, ray.y));
        col = mix(col, mix(vec3(.56, .39, .32),vec3(.10,.11,.21),uNight), cloud * .39);
        col += mix(vec3(.48, .24, .09),vec3(.04,.07,.12),uNight) * pow(sun, 150.0);
        col += mix(vec3(1.55, 1.04, .59),vec3(.75,.83,.95),uNight) * smoothstep(.99912, .99942, sun);
        float yaw=atan(ray.z,ray.x)/6.2831853;
        float longitude=fract(yaw+.31);
        float latitude=(asin(clamp(ray.y,-1.,1.))+.08)/uPeak;
        // The photograph's two ends overlap and cross-fade, so no bearing shows a seam.
        float overlap=.07,wrapped=longitude*(1.-overlap),row=clamp(latitude,.002,.998);
        vec3 photograph=mix(texture2D(uPanorama,vec2(wrapped+1.-overlap,row)).rgb,
          texture2D(uPanorama,vec2(wrapped,row)).rgb,smoothstep(0.,overlap,wrapped));
        photograph=mix(photograph,mix(vec3(dot(photograph,vec3(.2126,.7152,.0722))),photograph,.76)*vec3(.91,.96,1.),uNight*.65);
        photograph=pow(photograph,vec3(2.2));
        col=mix(col,photograph,uPanoramaReady*(1.-smoothstep(.78,.99,latitude)));
        ${sunsetPier ? `
        // A cool upper sky grades into a narrow apricot band above the open water.
        float altitude = smoothstep(-.035, .32, ray.y);
        vec3 twilight = mix(vec3(.99,.46,.34), vec3(.055,.101,.229), altitude);
        float cloudDetail = dot(photograph,vec3(.25,.55,.20))-.37;
        twilight += vec3(.39,.23,.17)*cloudDetail*uPanoramaReady*(1.-smoothstep(.075,.22,ray.y));
        // Two wind-stretched cloud layers catch the last warm light at their edges.
        vec2 skyPlane = ray.xz / max(.09, ray.y + .14);
        vec2 wisps = skyPlane * vec2(2.9, 2.1);
        wisps += vec2(pierNoise(wisps*.74),pierNoise(wisps*.61+17.))*1.48;
        mat2 curl = mat2(.86,-.51,.51,.86);
        vec2 detail = curl*wisps*2.14;
        float cloudMass = .35*pierNoise(wisps) + .30*pierNoise(detail)
          + .18*pierNoise(curl*detail*2.19) + .11*pierNoise(detail*5.11) + .06*pierNoise(detail*12.9);
        float cloudCover = smoothstep(.46,.70,cloudMass) * smoothstep(-.014,.045,ray.y)
          * (1.-smoothstep(.24,.49,ray.y));
        float shadowedMass = pierNoise(wisps + vec2(-.055,.091))*.42
          + pierNoise(detail + vec2(-.21,.31))*.36 + pierNoise(detail*5.11-.66)*.22;
        float fringe = smoothstep(.04,.15,cloudMass-shadowedMass);
        vec3 cloudTint = mix(vec3(.79,.34,.27),vec3(.15,.15,.27),smoothstep(.02,.28,ray.y));
        twilight = mix(twilight,cloudTint+fringe*vec3(1.05,.37,.17),cloudCover*.81);
        float separation = length(ray-uSun);
        twilight += vec3(.67,.29,.065)*exp(-separation*5.);
        twilight += vec3(1.8,.82,.23)*exp(-separation*51.);
        twilight += vec3(3.6,3.,1.8)*(1.-smoothstep(.009,.011,separation));
        col = mix(col,twilight,smoothstep(-.054,-.009,ray.y));
        ` : ''}
        ${mountain ? `
        // The photographed mountain relief sits in blue evening haze under a narrow sunset.
        float dusk = smoothstep(-.06,.46,ray.y);
        vec3 evening = mix(vec3(.37,.40,.56),vec3(.040,.096,.205),dusk);
        float warmBelt = exp(-pow(abs(ray.y-.17)/.047,2.)) * (.32+.68*pow(sun,3.));
        evening += vec3(.55,.19,.082)*warmBelt;
        vec2 shelfPlane=vec2(ray.x*9.+ray.z*6.,ray.y*65.);
        float cloudShelf=pierNoise(shelfPlane)*.67+.33*pierNoise(shelfPlane*.46+18.);
        float shelfMask=smoothstep(.45,.73,cloudShelf)*exp(-pow((ray.y-.20)/.11,2.));
        evening=mix(evening,vec3(.23,.25,.36),shelfMask*.44);
        evening+=vec3(.22,.087,.045)*smoothstep(.57,.81,cloudShelf)*warmBelt;
        float relief = dot(photograph,vec3(.26,.58,.16));
        vec3 distant = mix(vec3(.048,.095,.166),vec3(.25,.34,.46),clamp(relief,0.,1.));
        col = mix(evening,distant,uPanoramaReady*(1.-smoothstep(.47,.82,latitude)));
        ` : ''}
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new T.Mesh(new T.SphereGeometry(900, 20, 12), material);
  dome.renderOrder = 100;
  scene.add(dome);
}

export function buildWorld(scene, course = track) {
  const theme = course.theme || course.id || 'sunset';
  const sunsetPier = course.id === 'sunset';
  const night = theme === 'metro', mountain = theme === 'summit';
  const extra = theme === 'frost' || theme === 'redrock';
  const expanded = theme === 'windway' || theme === 'foundry';
  scene.fog = new T.FogExp2(theme === 'foundry' ? 0xa6a29a : theme === 'windway' ? 0xb5c6ca : theme === 'frost' ? 0xc4d9e5 : theme === 'redrock' ? 0xe1ab85 : night ? 0x343854 : mountain ? 0x7089ae : 0xd4aa92, night ? .0041 : mountain ? .0026 : .00125);
  scene.background = new T.Color(0xd4bfa8);
  // The weather sets how wet or snowed-in the pavement looks.
  scene.userData.roadFilm = { value: 0 };
  // New kits deliberately share existing photographic skies; no unprovided assets.
  const horizon = theme === 'windway' ? 'sunset' : theme === 'foundry' ? 'redrock' : theme;
  sky(scene, night, mountain, horizon, sunsetPier);
  const waves = extra || night || mountain || theme === 'foundry' ? {value: 0} : water(scene, course.official, theme === 'windway', sunsetPier);
  scene.userData.worldTime = waves;
  scene.add(new T.HemisphereLight(sunsetPier ? 0xaabfe7 : night ? 0x97c2ff : mountain ? 0xa9c8ff : extra ? 0xd4e8ff : 0xffe8ca, night ? 0x71628b : mountain ? 0x727e9b : 0x639aaf, course.official ? 1.16 : mountain ? 1.55 : 1.05));
  const sun = new T.DirectionalLight(sunsetPier ? 0xffb878 : night ? 0xb3dcff : theme === 'frost' ? 0xf9f2df : theme === 'redrock' ? 0xffdfb8 : mountain ? 0xffc4a0 : course.official ? 0xffdabe : 0xffcb8d, sunsetPier ? 2.9 : night ? 1.7 : mountain ? 2.35 : course.official ? 2.55 : 3.4);
  sun.target.position.set(-21, 0, -18);
  sun.position.copy(sun.target.position).addScaledVector(sunDirection, 115);
  sun.position.y = sunsetPier ? 47 : mountain ? 48 : 99;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -123, right: 123, top: 97, bottom: -97, near: 15, far: 290 });
  sun.shadow.bias = -.00019;
  sun.shadow.normalBias = .19;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(night ? 0xffd3a1 : 0xb5dfff, night ? 1.65 : mountain ? 1.42 : 1.00);
  rim.position.set(-85, 48, 90);
  scene.add(rim);
  if (expanded) expansion(scene, course, {block,surface,placard,grain}, waves);
  else if (extra) frontier(scene, course, {block,surface,placard,grain});
  else if (mountain) alpine(scene, course, waves);
  else if (night) metropolis(scene, course);
  else if (course.official) {
    const coast = { positions: [], uvs: [] };
    const workshopSiding = portTerminal(scene, {block, grain, surface});
    island(scene, -44, -88, 7.3, 5.3, 4.1, 70, coast);
    shoreFoam(scene, coast, waves);
    paddock(scene, workshopSiding);
    lighthouse(scene);
    lighthouse(scene, 108, -.62, 117);
    harbor(scene);
  }
  else {
    scenery(scene, waves);
    coastalBridge(scene);
  }
  if (theme==='sunset') harborVillage(scene,course);
  if (night) streetShops(scene,course,placard);
  if (theme==='redrock') quarryArch(scene);
  scene.userData.pavement = roadSurface(scene, course, theme);
  buildJunctions(scene, course, {strip,block,surface,placard,grain,batch,
    pave: (material, width) => pave(material, { ...pavingFor(scene, course, theme), width, bridge: true })});
  scene.userData.assetsReady = Promise.all([scene.userData.horizonReady,
    scene.userData.facadeReady || Promise.resolve(false), scene.userData.junctionReady || Promise.resolve(false)])
    .then(loaded => loaded.some(Boolean));
  roadFurniture(scene, course, theme);
  const lights = gantry(scene, course, course.official ? 'PORT GRAND PRIX' : theme === 'windway' ? 'TURBINE CAUSEWAY' : theme === 'foundry' ? 'IRONWORKS DROP' : theme === 'frost' ? 'FROST PASS' : theme === 'redrock' ? 'RED ROCK CANYON' : mountain ? 'SKYLINE DROP' : night ? 'MIDNIGHT RING' : 'SUNSET PIER');
  courseScenery(scene,course);
  combineStaticBoxes(scene);
  scene.traverse(object => {
    if (night && (object.isLight || object.userData.reflectOnRoad)) object.layers.enable(1);
    if (!object.isMesh || !object.material.isMeshStandardMaterial) return;
    object.castShadow = !object.userData.distant;
    object.receiveShadow = true;
  });
  road(scene, course, theme);
  return { waves, lights, sun };
}
