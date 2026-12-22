import { sampleDriver } from './bypass.js?v=45';
import * as T from './vendor/three.module.min.js';
import { tracks, courseRecordId, dryRecordId, rankedTrack } from './track.js?v=45';
import { createWeather } from './weather.js?v=45';
import { createRace, rivalLevels, vehicleSpecs } from './race.js?v=45';
import { buildWorld } from './world.js?v=45';
import { buildCars, buildPracticeGhost, castCarShadow, driveCar, drivingPose, selectVehicle } from './cars.js?v=45';
import { drivingKeys, resolveDrivingKey } from './input.js?v=45';
import { createAudio } from './audio.js?v=45';
import { createEffects, createBoostStreaks } from './effects.js?v=45';
import { createDrivePresentation } from './drive-presentation.js?v=45';
import { followSun } from './sunlight.js?v=45';
import { bindGarage } from './garage.js?v=45';
import { bindRanking, formatTime } from './ranking.js?v=45';
import { getOfficialRound, officialEvent } from './official-event.js?v=45';
import { bindOfficialRanking } from './official-ranking.js?v=45';
import { createPracticeRun } from './practice.js?v=45';

const byId = id => document.getElementById(id);
const recordKey = 'jp-apex-circuit-lap';
const soundKey = 'jp-apex-circuit-sound';
const musicKey = 'jp-apex-circuit-music';
const courseKey = 'jp-apex-circuit-course';
const vehicleKey = 'jp-apex-circuit-vehicle';
const ghostKey = 'jp-apex-circuit-practice-ghost';
const levelKey = 'jp-apex-circuit-cpu-level';
const roadRoster = vehicleSpecs.filter(spec => spec.cosmetic);
const officialVehicle = vehicleSpecs.find(spec => spec.id === officialEvent.vehicle);
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
function lapKey(courseId) {
  return recordLapKey(courseRecordId(courseId));
}
function recordLapKey(id) {
  return id === tracks[0].id ? recordKey : `${recordKey}:${id}`;
}
function readBestLap(courseId) {
  return readBestRecord(courseRecordId(courseId));
}
function readBestRecord(id) {
  const best = Number(read(recordLapKey(id)));
  return Number.isFinite(best) && best > 0 ? best : null;
}
function setText(element, text) {
  const value = String(text);
  if (element.textContent !== value) element.textContent = value;
}

function signedTime(units, precision) {
  const sign = units < 0 ? '−' : units > 0 ? '+' : '';
  return `${sign}${(Math.abs(units) / 10 ** precision).toFixed(precision)}초`;
}

function drawMap(canvas, track) {
  // A small canvas is quicker on the CPU, and skips a pipeline build at the start.
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const samples = Array.from({ length: 161 }, (_, i) => track.sample(i * track.length / 160));
  const minX = Math.min(...samples.map(p => p.x));
  const maxX = Math.max(...samples.map(p => p.x));
  const minZ = Math.min(...samples.map(p => p.z));
  const maxZ = Math.max(...samples.map(p => p.z));
  const scale = Math.min((canvas.width - 17) / (maxX - minX), (canvas.height - 15) / (maxZ - minZ));
  const x = world => (world - (minX + maxX) * 0.5) * scale + canvas.width * 0.5;
  const y = world => (world - (minZ + maxZ) * 0.5) * scale + canvas.height * 0.5;
  const course = new Path2D();
  samples.forEach((p, i) => i ? course.lineTo(x(p.x), y(p.z)) : course.moveTo(x(p.x), y(p.z)));
  course.closePath();
  return cars => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#95acb7';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke(course);
    for (const route of track.shortcuts) {
      ctx.beginPath();
      for (let i=0;i<=32;i++) {
        const p=route.sample(route.length*i/32);
        if(i) ctx.lineTo(x(p.x),y(p.z)); else ctx.moveTo(x(p.x),y(p.z));
      }
      ctx.strokeStyle='#ffcd68'; ctx.lineWidth=1.8; ctx.setLineDash([3,2]); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const gap of track.gaps) {
      const a = track.sample(gap.start);
      const b = track.sample(gap.end);
      ctx.beginPath();
      ctx.moveTo(x(a.x), y(a.z));
      ctx.lineTo(x(b.x), y(b.z));
      ctx.strokeStyle = '#f5b660';
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const origin = samples[0];
    ctx.fillStyle = '#f7f0d8';
    ctx.fillRect(x(origin.x) - 1.3, y(origin.z) - 4.3, 2.6, 8.6);
    for (const pad of track.pads) {
      const p = track.sample(pad.distance);
      ctx.fillStyle = '#43f5ce';
      ctx.fillRect(x(p.x) - 1.5, y(p.z) - 1.5, 3, 3);
    }
    for (let i = cars.length - 1; i >= 0; i--) {
      const car = cars[i];
      const p = sampleDriver(track, car, car.distance);
      ctx.beginPath();
      ctx.arc(x(p.x - p.dz * car.lane), y(p.z + p.dx * car.lane), i ? 3.2 : 5, 0, Math.PI * 2);
      ctx.fillStyle = i ? ['#fff', '#ff9e88', '#61d2ee', '#c6a7fa', '#bcca85'][i] : '#ffe34c';
      ctx.fill();
      ctx.strokeStyle = '#142434';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  };
}

function createCamera() {
  const camera = new T.PerspectiveCamera(48, 1, .1, 2200);
  const target = new T.Vector3();
  const desired = new T.Vector3();
  const aim = new T.Vector3();
  const subject = new T.Vector3(), screenSubject = new T.Vector3(), cameraDelta = new T.Vector3();
  const rearCorner = new T.Vector3(), chassis = new T.Euler(0, 0, 0, 'YXZ');
  const p = {}, preview = {}, trailing = {};
  const shortGarage = window.matchMedia('(max-height: 620px) and (orientation: landscape)');
  const compactGarage = window.matchMedia('(max-height: 620px) and (orientation: portrait)');
  const tallGarage = window.matchMedia('(min-height: 700px)');
  const tabletChase = window.matchMedia('(min-width: 680px) and (orientation: portrait)');
  let ready = false;
  function update(track, race, vehicle, state, animateTime, dt, reduced, snap = false, player = race.cars[0]) {
    const portrait = camera.aspect < .95;
    const isMenu = state === 'menu';
    sampleDriver(track, player, player.distance, p);
    let fov;
    if (isMenu) {
      const drift = reduced ? 0 : Math.sin(animateTime * .35) * .62;
      const roadCar = vehicle.cosmetic;
      let ahead = roadCar ? 6.2 : 8.4;
      let flank = roadCar ? 6.65 : 6.4;
      let height = roadCar ? 3.15 : 3.8;
      let offset = roadCar ? 1.75 : 3.06;
      let aimHeight = roadCar ? 1.78 : 1.42;
      fov = roadCar ? 44 : 46;
      if (portrait) {
        const roomy = tallGarage.matches;
        ahead = roadCar ? (roomy ? 9.35 : 10.65) : 9.5;
        flank = roadCar ? 7.4 : 6.75;
        height = roadCar ? 4.6 : 4.2;
        offset = .10;
        aimHeight = roomy ? -.95 : -1.05;
        if (compactGarage.matches) {
          ahead += 7.2;
          flank += 5.5;
          aimHeight = -2.25;
        } else {
          ahead += 3.9;
          flank += 3.1;
          aimHeight = innerWidth < 600 ? -.72 : -.12;
        }
        fov = 49;
      } else if (shortGarage.matches) {
        if (roadCar) {
          ahead = 7.65;
          flank = 7.5;
        }
        offset = 3.8;
        aimHeight = .90;
      }
      flank += drift;
      desired.set(p.x + p.dx * ahead - p.dz * flank, p.y + height,
        p.z + p.dz * ahead + p.dx * flank);
      const rightX = desired.z - p.z;
      const rightZ = p.x - desired.x;
      const scale = offset / Math.hypot(rightX, rightZ);
      aim.set(p.x - rightX * scale, p.y + aimHeight, p.z - rightZ * scale);
    } else {
      const marker = (player.distance % track.length + track.length) % track.length;
      let dropView = 0;
      if (!reduced) {
        for (const gap of track.gaps) {
          const entry = T.MathUtils.smoothstep(marker, gap.start - 22, gap.start + 2);
          const exit = 1 - T.MathUtils.smoothstep(marker, gap.end + 1, gap.end + 30);
          dropView = Math.max(dropView, entry * exit);
        }
      }
      const summitPortrait = track.id === 'summit' && portrait;
      const pierLandscape = track.id === 'sunset' && !portrait;
      const compactChase = portrait && compactGarage.matches;
      const pace = reduced ? 0 : T.MathUtils.smoothstep(player.speed, 22, 57);
      const chaseDistance = compactChase ? 11.6 : portrait ? 9.6 : track.id === 'summit' ? 8.75 : pierLandscape ? 6.88 : 7.7;
      const follow = chaseDistance + pace * (portrait ? .20 : .46);
      const lean = reduced ? 0 : T.MathUtils.clamp(player.slip, -.5, .5);
      const shoulder = portrait ? .15 + lean * .23 : (pierLandscape ? .67 : .32) + lean * .78;
      const height = (portrait ? 4.25 : pierLandscape ? 2.69 : 2.95) - pace * (portrait ? .10 : .23) * (1 - dropView);
      const laneFollow = player.lane * (portrait ? 1 : .8);
      const carY = p.y + p.bank * laneFollow + player.air;
      sampleDriver(track, player, player.distance - follow*(player.shortcut?.ratio || 1), trailing);
      sampleDriver(track, player, player.distance + T.MathUtils.lerp(9, 19, dropView)*(player.shortcut?.ratio || 1), preview);
      desired.set(trailing.x - trailing.dz * (laneFollow - shoulder), Math.max(carY + height, trailing.y + 2.65),
        trailing.z + trailing.dx * (laneFollow - shoulder));
      const upcoming = T.MathUtils.clamp(preview.y + .95, carY - 5.6, carY + 9);
      // Speed and coasting carry the framing smoothly through short boost taps.
      const thrustFraming = pace * (portrait ? .42 : .66);
      const summitTablet = summitPortrait && tabletChase.matches;
      const sightLine = compactChase || summitTablet ? -.26 : summitPortrait ? -.96 : portrait ? .32 : .55;
      const aimY = T.MathUtils.lerp(upcoming + sightLine - thrustFraming,
        carY - height * .68, dropView);
      // Shorten horizontal lookahead on portrait screens to keep the car in view through hairpins.
      const lookahead = portrait ? .45 : 1;
      aim.set(T.MathUtils.lerp(p.x, preview.x, lookahead) - p.dz * laneFollow, aimY,
        T.MathUtils.lerp(p.z, preview.z, lookahead) + p.dx * laneFollow);
      fov = summitPortrait ? (summitTablet ? 59 : 60) : compactChase ? 58 : portrait ? 54 : pierLandscape ? 46 + pace * 2.1 : 49;
      if (track.id === 'summit' && state === 'racing' && !reduced) {
        // Gradual lens breathing keeps more of the verge in view at downhill speed.
        fov += T.MathUtils.smoothstep(player.speed,25,57) * (portrait ? .9 : 2.3);
      }
    }
    const blend = snap || !ready ? 1 : 1 - Math.exp(-(isMenu ? 3.6 : 14.2) * dt);
    if (!isMenu && ready && !snap) {
      cameraDelta.copy(desired).sub(camera.position).multiplyScalar(blend)
        .clampLength(0, Math.max(.12, player.speed * dt * 2 + .08));
      camera.position.add(cameraDelta);
    } else camera.position.lerp(desired, blend);
    target.lerp(aim, blend);
    camera.lookAt(target);
    const next = T.MathUtils.lerp(camera.fov, fov, blend);
    if (Math.abs(next - camera.fov) > .01) {
      camera.fov = next;
      camera.updateProjectionMatrix();
    }
    if (!isMenu) {
      // Constrain only the excess angle. Pulling the aim halfway to the car
      // at a threshold made the horizon jump on crests and shortcut merges.
      subject.set(p.x - p.dz * player.lane, p.y + p.bank * player.lane + player.air + .55,
        p.z + p.dx * player.lane);
      camera.worldToLocal(screenSubject.copy(subject));
      const halfHeight = Math.tan(T.MathUtils.degToRad(camera.fov * .5));
      const edgeAngle = Math.atan((portrait ? .52 : .70) * halfHeight * camera.aspect);
      const bearing = Math.atan2(screenSubject.x, -screenSubject.z);
      const correction = bearing - T.MathUtils.clamp(bearing, -edgeAngle, edgeAngle);
      camera.rotateY(-correction);
      const depth = -screenSubject.z * Math.cos(correction) + screenSubject.x * Math.sin(correction);
      const elevation = Math.atan2(screenSubject.y, depth);
      const safeElevation = T.MathUtils.clamp(elevation, -Math.atan(.46 * halfHeight), Math.atan(.65 * halfHeight));
      camera.rotateX(elevation - safeElevation);
      // The inside rear corner can still dip below the frame on banked turns
      // even with the center in bounds. Reserve a small strip below the bumper.
      chassis.set(-Math.atan(p.slope), Math.atan2(p.dx, p.dz) - player.slip, -Math.atan(p.bank));
      const bottom = -Math.atan(.90 * halfHeight);
      let tilt = 0;
      camera.updateMatrixWorld();
      for (let side = -1; side <= 1; side += 2) {
        rearCorner.set(side * 1.06, -.39, vehicle.cosmetic ? -2.36 : -2.12)
          .applyEuler(chassis).add(subject).applyMatrix4(camera.matrixWorldInverse);
        tilt = Math.min(tilt, Math.atan2(rearCorner.y, -rearCorner.z) - bottom);
      }
      camera.rotateX(tilt);
    }
    if (!isMenu && !reduced) {
      camera.rotateZ(-player.slip * .025);
    }
    ready = true;
  }
  return { camera, update };
}

function setup() {
  const world = byId('world');
  // Tablets and phones draw straight to the canvas. Larger screens keep one HDR
  // path from the garage to the results; see drive-presentation.js.
  const compact = innerWidth < 850 || matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ canvas: world, antialias: compact, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;
  const presentation = createDrivePresentation(renderer, !compact);
  const postAhead = new T.Vector3();
  const aheadSample = {};
  const worldCache = new Map();
  const worldCacheLimit = compact ? 1 : 2;
  // Keep course switching quick without retaining all seven worlds on tablets.
  function resources(scene) {
    const geometries = new Set(), materials = new Set(), textures = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
      for (const material of list) {
        materials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        for (const uniform of Object.values(material.uniforms || {})) if (uniform.value?.isTexture) textures.add(uniform.value);
      }
    });
    return {geometries, materials, textures};
  }
  function trimWorldCache() {
    while (worldCache.size > worldCacheLimit) {
      const [id, retired] = worldCache.entries().next().value;
      worldCache.delete(id);
      for (const key of prepared) if (key.startsWith(id + ':')) prepared.delete(key);
      const keep = {geometries: new Set(), materials: new Set(), textures: new Set()};
      for (const cached of worldCache.values()) {
        const used = resources(cached.scene);
        for (const kind of Object.keys(keep)) for (const item of used[kind]) keep[kind].add(item);
      }
      const unused = resources(retired.scene);
      for (const kind of Object.keys(keep)) for (const item of unused[kind]) {
        if (!keep[kind].has(item) && !item.isRenderTargetTexture) item.dispose();
      }
      retired.reflections?.dispose();
      retired.sun.shadow.map?.dispose();
      retired.sun.shadow.mapPass?.dispose();
      renderer.renderLists.dispose();
    }
  }
  const wetTarget = new T.WebGLRenderTarget(560, 350, {type:T.HalfFloatType});
  const mirrorCamera = new T.PerspectiveCamera();
  const roadPlane = new T.Plane();
  const mirrorAim = new T.Vector3();
  const mirrorCenter = new T.Vector3();
  const mirrorTangent = new T.Vector3();
  const mirrorNormal = new T.Vector3();
  const mirrorSample = {};
  const reflectedSky = new T.Color(0x202c49);
  let lastMirror = -Infinity;
  function reflectRoad(scene, camera, player, refresh) {
    const mirror = scene.userData.wetMirror;
    if (!mirror) return;
    const now = performance.now();
    const mirrorInterval = state === 'menu' ? 100 : renderScale < 1 ? 220 : 140;
    if (!refresh && mirror.wetView.value && now - lastMirror < mirrorInterval) return;
    lastMirror = now;
    const p = sampleDriver(track, player, player.distance, mirrorSample);
    mirrorCenter.set(p.x, p.y, p.z);
    mirrorTangent.set(p.dx, p.slope, p.dz);
    const normal = mirrorNormal.set(-p.dz, p.bank, p.dx).cross(mirrorTangent).normalize();
    if (normal.y < 0) normal.negate();
    roadPlane.setFromNormalAndCoplanarPoint(normal, mirrorCenter);
    camera.updateMatrixWorld();
    mirrorCamera.copy(camera, false);
    mirrorCamera.layers.set(1);
    mirrorCamera.zoom *= .88;
    mirrorCamera.far = 155;
    mirrorCamera.updateProjectionMatrix();
    mirrorCamera.position.addScaledVector(normal, -2 * roadPlane.distanceToPoint(camera.position));
    camera.getWorldDirection(mirrorAim).reflect(normal).add(mirrorCamera.position);
    mirrorCamera.up.copy(camera.up).reflect(normal);
    mirrorCamera.lookAt(mirrorAim);
    mirrorCamera.updateMatrixWorld();
    mirror.wetProjection.value.multiplyMatrices(mirrorCamera.projectionMatrix, mirrorCamera.matrixWorldInverse);
    // The showroom mirror includes the hero. In a race the road only needs
    // broad building silhouettes and lights.
    showroomReflection(state === 'menu');
    const oldPlanes = renderer.clippingPlanes;
    const oldTarget = renderer.getRenderTarget();
    const oldBackground = scene.background;
    const updateShadows = renderer.shadowMap.needsUpdate;
    try {
      scene.background = reflectedSky;
      renderer.shadowMap.needsUpdate = false;
      renderer.clippingPlanes = [roadPlane];
      renderer.setRenderTarget(wetTarget);
      weatherShown = weather.hide();
      renderer.render(scene, mirrorCamera);
    } finally {
      weather.show(weatherShown);
      renderer.setRenderTarget(oldTarget);
      renderer.clippingPlanes = oldPlanes;
      renderer.shadowMap.needsUpdate = updateShadows;
      scene.background = oldBackground;
    }
    mirror.wetView.value = wetTarget.texture;
    mirror.wetStrength.value = state === 'menu' ? 1 : .72;
  }
  const reflectionFilter = new T.PMREMGenerator(renderer);
  // Materials are compiled against an environment of the same size as the final
  // probe, so filling in the real one later does not compile them again.
  const blankProbes = new Map();
  function blankEnvironment(course) {
    const size = course.id === 'metro' ? 256 : 128;
    if (!blankProbes.has(size)) {
      const room = new T.Scene();
      room.background = new T.Color(0x20242c);
      blankProbes.set(size, reflectionFilter.fromScene(room, 0, .1, 10, { size }));
    }
    return blankProbes.get(size).texture;
  }
  function captureCourseLighting(scene, course) {
    // Cache a probe at driver height. Reflections cost no extra scene pass during play.
    const cube = new T.WebGLCubeRenderTarget(course.id === 'metro' ? 256 : 128, { type: T.HalfFloatType });
    const probe = new T.CubeCamera(.3, course.id === 'summit' ? 1200 : 780, cube);
    // Clear of the start gantry, whose banner would sit in every rear window.
    const spot = course.id === 'metro' ? 0 : 27;
    probe.position.copy(course.point(spot, 0, 1.45));
    // Photograph long, luminous facade strips into the metro environment probe.
    // Their high dynamic range produces narrow moving highlights on curved panels.
    const practicals = new T.Group();
    if(course.id === 'metro') {
      const plane = new T.PlaneGeometry(1,1);
      // The curved roof and rear glass see high floors above the street lamps.
      // Borrow the same office atlas that is already resident for the skyline.
      const windows = scene.userData.officeGlazing;
      if (windows?.image) {
        for (const [run,lane,height,width,rise,tint] of [
          [-9,-7,9,14,16,0xffdec3], [6,8,11,10,19,0xc4d9ff],
          [10,-6,13,8,12,0xffe8d8], [-12,5,8,8,11,0xc8dcff]
        ]) {
          const source = new T.MeshBasicMaterial({map:windows,color:tint,side:T.DoubleSide});
          source.color.multiplyScalar(3.4);
          const wall = new T.Mesh(plane,source);
          wall.position.copy(course.point(run,lane,height));
          wall.lookAt(probe.position.x,wall.position.y,probe.position.z);
          wall.scale.set(width,rise,1);
          practicals.add(wall);
        }
      }
      for(const [lane,height,run,length,width,color,power] of [
        [-8,6,2,13,.43,0xc9e8ff,3.6], [8,4,-3,9,.80,0xffcf91,3.0],
        [-5,3,-7,4,.48,0xffead1,3.5], [4,10,1,12,.88,0xa2b5ce,1.15]
      ]) {
        const source = new T.MeshBasicMaterial({color,side:T.DoubleSide});
        source.color.multiplyScalar(power);
        const strip = new T.Mesh(plane,source);
        strip.position.copy(course.point(run,lane,height));
        strip.lookAt(probe.position);
        strip.scale.set(length,width,1);
        practicals.add(strip);
      }
      scene.add(practicals);
    }
    try {
      probe.update(renderer, scene);
      const filtered = reflectionFilter.fromCubemap(cube.texture);
      scene.environment = filtered.texture;
      scene.environmentIntensity = course.id === 'metro' ? 1.18 : course.id === 'summit' ? .94 : course.id === 'sunset' ? .86 : .58;
      return filtered;
    } finally {
      practicals.removeFromParent();
      practicals.children[0]?.geometry.dispose();
      practicals.children.forEach(strip => strip.material.dispose());
      cube.dispose();
    }
  }
  function refreshReflections(world, course) {
    const previous = world.reflections;
    const visible = carLayer.visible, stageLight = garageKey.intensity;
    carLayer.visible = false;
    garageKey.intensity = 0;
    const rain = weather.hide();
    world.scene.environment = blankEnvironment(course);
    world.scene.environmentIntensity = 0;
    try {
      world.reflections = captureCourseLighting(world.scene, course);
      previous?.dispose();
    } catch (error) {
      if (previous) world.scene.environment = previous.texture;
      world.scene.environmentIntensity = .6;
      console.warn('Apex Circuit reflection refresh failed', error);
    } finally {
      carLayer.visible = visible;
      garageKey.intensity = stageLight;
      weather.show(rain);
      if (activeWorld === world) snap = true;
    }
  }
  const carLayer = new T.Group();
  const vehicles = buildCars(carLayer);
  const ghost = buildPracticeGhost(carLayer);
  const recordedPose = {}, ghostPose = {};
  const effects = createEffects(carLayer);
  const boostStreaks = createBoostStreaks(byId('boost-streaks'));
  // One lamp serves as the showroom key and, on track, as a faint light from the
  // camera that keeps the tail of the car readable. It never leaves the scene:
  // a change in the number of lights would recompile every material.
  const garageKey = new T.DirectionalLight(0xffe2c2, 2.1);
  const view = createCamera();
  const soundEnabled = read(soundKey) !== 'off';
  const savedMusic = read(musicKey);
  const audio = createAudio(soundEnabled, savedMusic === null ? soundEnabled : savedMusic === 'on');
  let track = tracks.find(course => course.id === read(courseKey)) || tracks[0];
  let vehicle = vehicleSpecs.find(spec => spec.id === read(vehicleKey)) || vehicleSpecs[0];
  let race, map, activeWorld, weatherShown = false;
  const prepared = new Set();
  let preparing = null, loadToken = 0, startQueued = false;
  const weather = createWeather();
  let garageSelection, officialRound, officialName, runNumber = 0;
  let practice = false, practiceRun = null, showGhost = read(ghostKey) !== 'off';
  let rivalLevel = rivalLevels[read(levelKey)] ? read(levelKey) : 'normal';
  const levelButtons = [...document.querySelectorAll('[data-cpu-level]')];
  const practiceSession = new Map();
  const practiceStorage = {
    read,
    readBackup: key => practiceSession.get(key),
    save(key, value) {
      if (save(key, value)) practiceSession.delete(key);
      else practiceSession.set(key, value);
    }
  };
  const practiceHUD = byId('practice-hud');
  const deltaLabel = byId('practice-delta-label');
  const deltaValue = byId('practice-delta');
  const ghostToggle = byId('ghost-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = Object.fromEntries(['start', 'pause', 'resume', 'retry', 'play-again', 'menu', 'sound', 'rank',
    'lap', 'race-time', 'speed', 'boost-fill', 'boost-value', 'countdown', 'feedback', 'result-rank',
    'result-time', 'result-lap', 'result-best', 'result-course', 'menu-best'].map(id => [id, byId(id)]));
  const measured = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).has('qa');
  const controls = [...document.querySelectorAll('[data-control]')];
  const keyControls = drivingKeys;
  // Numeric pointer IDs and keyboard code strings share press order.
  const heldControls = new Map();
  const input = { steer: 0, brake: false, boost: false };
  const fixed = 1 / 60;
  const poseFields = ['distance', 'lane', 'air', 'pitch', 'slip', 'speed'];
  const previousPoses = vehicles.map(() => ({}));
  const screenPoses = vehicles.map(() => ({}));
  let liveShadows = null, scaleCeiling = 1, raised = false;
  let renderScale = 1, slowTime = 0, steadyTime = 0, resolutionPending = false;
  let state = 'loading', pausedState = 'racing';
  let best = null;
  let countdown = 3, previousBeat = 0, startFlash = 0;
  let feedbackTime = 0, feedbackPriority = 0, worldTime = 0, signalTime = 0;
  let accumulator = 0, lastFrame = performance.now(), frame = 0;
  let manual = false, snap = true, resizePending = true, visualOnly = false;
  let lastHUD = '', lastMapUpdate = -1, lastStateRendered;
  const projected = new T.Vector3();
  const boostLabel = byId('boost-label');
  const boostButton = document.querySelector('[data-control="boost"]');
  const boostLevel = boostButton.querySelector('.boost-level');
  const boostCount = boostButton.querySelector('.boost-count');
  const boostSlots = [...document.querySelectorAll('.boost-slot')];
  // Separate bars only repaint when they switch on or off. A masked gradient
  // had to be redrawn for every change of speed.
  const revBars = Array.from({ length: 22 }, (_, i) => {
    const bar = document.createElement('i');
    bar.style.setProperty('--at', (i / 21).toFixed(3));
    return bar;
  });
  document.querySelector('.rev-meter').append(...revBars);
  let litBars = 0, shownItems = 0, boostTapped = false, hintedLap = 0;

  function showroomReflection(enabled) {
    vehicles[0].model.traverse(object => {
      if (enabled) object.layers.enable(1);
      else object.layers.disable(1);
    });
  }

  function rememberPoses() {
    race.cars.forEach((car, index) => {
      const previous = previousPoses[index];
      for (const field of poseFields) previous[field] = car[field];
      previous.shortcut = car.shortcut;
      previous.shortcutBase = car.shortcutBase;
    });
  }

  function screenPose(car, index, fraction) {
    if (fraction === 1) return car;
    const previous = previousPoses[index], pose = screenPoses[index];
    for (const field of poseFields) pose[field] = T.MathUtils.lerp(previous[field], car[field], fraction);
    pose.flight = car.flight;
    // Both sides of the gate share the shortcut's lateral origin while
    // interpolating across it. Race progress stays in the simulation.
    pose.shortcut = car.shortcut || previous.shortcut;
    pose.shortcutBase = car.shortcut ? car.shortcutBase : previous.shortcutBase;
    if (car.shortcut !== previous.shortcut) {
      const offset = pose.shortcut.entryLane;
      pose.lane -= offset * (car.shortcut ? 1 - fraction : fraction);
    }
    return pose;
  }

  const recordFinish = bindRanking({
    tracks, vehicleSpecs, read, save, canPublish: !measured,
    getCourse: () => track.id,
    getBest: id => id === courseRecordId(track.id) ? best : readBestRecord(id)
  });
  const officialRanking = bindOfficialRanking({
    read, save, canPublish: !measured,
    vehicleName: officialVehicle.name,
    courseName: id => tracks.find(course => course.id === id).name,
    onStart(name, round) {
      garageSelection ??= { track, vehicle };
      practice = false;
      officialName = name;
      selectOfficialCourse(round);
      start();
    },
    onPractice(round) {
      garageSelection ??= { track, vehicle };
      officialRound = null;
      practice = true;
      track = tracks.find(course => course.id === round.course);
      vehicle = officialVehicle;
      loadSelection();
      start();
    }
  });
  function selectOfficialCourse(round) {
    const nextTrack = tracks.find(course => course.id === round.course);
    const reload = !officialRound || track !== nextTrack;
    officialRound = round;
    track = nextTrack;
    vehicle = officialVehicle;
    if (reload) loadSelection();
  }
  function syncRivalLevel() {
    for (const button of levelButtons) button.setAttribute('aria-pressed', String(button.dataset.cpuLevel === rivalLevel));
    const sky = runWeather();
    setText(byId('start-detail'), `CPU ${rivalLevels[rivalLevel].name} · 3랩${sky ? ` · ${sky.name}` : ''}`);
  }
  // Weekly official rounds and the practice opened from them stay dry: the board
  // for a week must not change when weather arrives mid-week.
  function runWeather() {
    return officialRound || (practice && garageSelection) ? null : track.weather || null;
  }
  function practiceCourse() {
    return { ...practiceStorage, courseId: runWeather() ? courseRecordId(track.id) : dryRecordId(track) };
  }
  function resetMode() {
    const sky = runWeather();
    race = createRace(track, vehicle, { official: !!officialRound, practice, level: rivalLevel, grip: sky?.grip ?? 1 });
    if (activeWorld) weather.set(activeWorld.scene, sky, weatherOptions());
    document.body.dataset.mode = officialRound ? 'official' : practice ? 'practice' : 'arcade';
    setText(byId('lap-count'), `/ ${race.laps}`);
    syncRivalLevel();
  }
  const nextFrame = () => new Promise(resolve => {
    // Hidden tabs hold animation frames; the timer keeps loading moving.
    const timer = setTimeout(resolve, 120);
    requestAnimationFrame(() => { clearTimeout(timer); resolve(); });
  });
  function gpuSettled() {
    const gl = renderer.getContext();
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const began = performance.now();
    return new Promise(resolve => {
      (function poll() {
        const waiting = fence && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED;
        if (waiting && performance.now() - began < 4000) return void setTimeout(poll, 6);
        gl.deleteSync(fence);
        resolve();
      })();
    });
  }
  // Compile, upload and draw everything a race can show before the menu opens:
  // rivals, exhausts, smoke, sparks, the ghost and the weather included.
  async function warmStage(scene, course, current) {
    const target = presentation.target;
    const compile = () => {
      renderer.setRenderTarget(target);
      const waiting = renderer.compileAsync(scene, view.camera);
      renderer.setRenderTarget(null);
      return waiting;
    };
    await compile();
    if (!current()) return false;
    let slice = performance.now();
    for (const texture of resources(scene).textures) {
      if (texture.isRenderTargetTexture || !texture.image) continue;
      renderer.initTexture(texture);
      if (performance.now() - slice < 14) continue;
      await nextFrame();
      if (!current()) return false;
      slice = performance.now();
    }
    return true;
  }
  function rehearse(world, course) {
    const { scene } = world;
    const hidden = [], culled = [];
    scene.traverse(object => {
      if (object.isLight) return;
      if (!object.visible) { hidden.push(object); object.visible = true; }
      if (object.frustumCulled && (object.isMesh || object.isPoints || object.isLine)) {
        culled.push(object);
        object.frustumCulled = false;
      }
    });
    try {
      const { x, y, z } = course.point(0);
      for (const visual of vehicles) castCarShadow(visual, !compact);
      world.shade.update(renderer, x, y, z, 0, true);
      view.camera.position.copy(course.point(-9, 0, 3));
      view.camera.lookAt(x, y, z);
      view.camera.updateMatrixWorld();
      reflectRoad(scene, view.camera, { distance: 0, lane: 0 }, true);
      presentation.rehearse(scene, view.camera);
    } finally {
      for (const object of hidden) object.visible = false;
      for (const object of culled) object.frustumCulled = true;
    }
  }
  // Browsers also build drawing pipelines for clipped and masked page elements.
  let hudRehearsed = false;
  async function rehearseHUD(course) {
    if (hudRehearsed) return;
    hudRehearsed = true;
    const { classList } = document.body;
    drawMap(byId('minimap'), course)([]);
    setText(nodes.countdown, 'GO!');
    setText(nodes.feedback, '드리프트 충전 + 터보!');
    classList.add('is-rehearsing');
    showRevs(revBars.length);
    for (const slot of boostSlots) slot.classList.add('is-full');
    nodes['boost-fill'].style.transform = boostLevel.style.transform = 'scaleX(.5)';
    await nextFrame();
    classList.add('is-boosting', 'is-drifting');
    await nextFrame();
    await nextFrame();
    classList.remove('is-boosting', 'is-drifting');
    classList.add('is-drafting');
    await nextFrame();
    await nextFrame();
    classList.remove('is-drafting', 'is-rehearsing');
    showRevs(0);
    for (const slot of boostSlots) slot.classList.remove('is-full');
    shownItems = 0;
    setText(nodes.countdown, '');
    setText(nodes.feedback, '');
  }
  async function prepare(token) {
    const course = track, spec = vehicle;
    const current = () => token === loadToken;
    // Let the notice paint before the long build.
    await nextFrame();
    await nextFrame();
    if (!current()) return false;
    audio.prepare();
    let nextWorld = worldCache.get(course.id);
    if (!nextWorld) {
      const scene = new T.Scene();
      const environment = buildWorld(scene, course);
      nextWorld = { scene, ...environment, reflections: null,
        shade: followSun(environment.sun, compact ? { size: 1024, radius: 74 } : { size: 2048, radius: 78 }) };
      scene.environment = blankEnvironment(course);
      worldCache.set(course.id, nextWorld);
    }
    const { scene } = nextWorld;
    selectVehicle(vehicles, spec, roadRoster);
    scene.add(carLayer, garageKey, garageKey.target);
    weather.set(scene, course.weather || null, weatherOptions());
    if (!await warmStage(scene, course, current)) return false;
    if (!nextWorld.reflections) {
      // Photographs of the sky and facades belong in the reflections.
      const loaded = await Promise.race([scene.userData.assetsReady || Promise.resolve(true),
        new Promise(resolve => setTimeout(resolve, 5000, null))]);
      if (!current()) return false;
      if (loaded === null) scene.userData.assetsReady.then(late => {
        if (late && worldCache.get(course.id) === nextWorld) refreshReflections(nextWorld, course);
      });
      refreshReflections(nextWorld, course);
      if (!await warmStage(scene, course, current)) return false;
    }
    rehearse(nextWorld, course);
    if (presentation.active) {
      await Promise.all([gpuSettled(), rehearseHUD(course)]);
    }
    if (!current()) return false;
    prepared.add(course.id + ':' + spec.id);
    return true;
  }
  function weatherOptions() {
    return { compact: innerWidth < 850, reduced: motion.matches, pixelRatio: Math.min(2, devicePixelRatio || 1) };
  }
  function loadSelection() {
    const token = ++loadToken;
    startQueued = false;
    if (worldCache.get(track.id)?.reflections && prepared.has(track.id + ':' + vehicle.id)) {
      preparing = null;
      document.body.classList.remove('is-preparing');
      showSelection();
      return;
    }
    document.body.classList.add('is-preparing');
    preparing = prepare(token).then(done => {
      if (!done || token !== loadToken) return;
      preparing = null;
      document.body.classList.remove('is-preparing');
      showSelection();
      if (startQueued) start();
    }).catch(error => {
      if (token === loadToken) showFailure(error);
    });
  }
  function showSelection() {
    const nextWorld = worldCache.get(track.id);
    // Touch an existing entry so eviction follows the user's recent selections.
    worldCache.delete(track.id);
    worldCache.set(track.id, nextWorld);
    if (activeWorld !== nextWorld) {
      activeWorld = nextWorld;
      map = drawMap(byId('minimap'), track);
    }
    activeWorld.scene.add(carLayer, garageKey, garageKey.target);
    presentation.setLook(track.theme || track.id);
    trimWorldCache();
    selectVehicle(vehicles, vehicle, roadRoster);
    audio.select(vehicle);
    document.body.style.setProperty('--thrust', '#' + vehicle.boostColor.toString(16).padStart(6, '0'));
    resetMode();
    rememberPoses();
    best = readBestLap(track.id);
    lastMapUpdate = -1;
    lastHUD = '';
    worldTime = 0;
    setText(nodes['result-course'], track.name);
    showMenu();
    render(0);
  }
  const garage = bindGarage({
    tracks, vehicleSpecs,
    onCourse(id) {
      if (state !== 'menu') return;
      track = tracks.find(course => course.id === id) || track;
      save(courseKey, track.id);
      loadSelection();
    },
    onVehicle(id) {
      if (state !== 'menu') return;
      vehicle = vehicleSpecs.find(spec => spec.id === id) || vehicle;
      save(vehicleKey, vehicle.id);
      loadSelection();
    }
  });

  function updateSound() {
    nodes.sound.setAttribute('aria-pressed', String(audio.enabled));
    byId('music').setAttribute('aria-pressed', String(audio.music.enabled));
  }
  function resize() {
    const width = world.clientWidth;
    const height = world.clientHeight;
    const cap = width < 850 ? 1.45 : 1.65;
    const pixelRatio = Math.min(devicePixelRatio || 1, cap, Math.sqrt(3300000 / Math.max(width * height, 1)));
    // setPixelRatio also resizes the drawing buffer using the current size.
    const targetRatio = pixelRatio * renderScale;
    if (renderer.getPixelRatio() !== targetRatio) renderer.setPixelRatio(targetRatio);
    if (resizePending) {
      renderer.setSize(width, height, false);
      boostStreaks.resize(width, height);
    }
    view.camera.aspect = width / Math.max(height, 1);
    view.camera.updateProjectionMatrix();
    if (resizePending) snap = true;
    resizePending = resolutionPending = false;
  }

  function adjustResolution(dt) {
    if (state !== 'racing') {
      slowTime = steadyTime = 0;
      return;
    }
    slowTime = dt > .022 ? slowTime + dt : Math.max(0, slowTime - dt * .6);
    steadyTime = dt < .0185 ? steadyTime + dt : 0;
    if (slowTime > .65 && renderScale > .72) {
      // A step that has already proved too heavy is not tried again this visit.
      if (raised) scaleCeiling = Math.max(.72, renderScale - .14);
      renderScale = Math.max(.72, renderScale - .14);
      raised = false;
    } else if (steadyTime > 7 && renderScale < scaleCeiling - .01) {
      renderScale = Math.min(scaleCeiling, renderScale + .14);
      raised = true;
    } else return;
    presentation.setDetail(renderScale);
    slowTime = steadyTime = 0;
    resolutionPending = true;
  }
  function updateControls() {
    const boostWasHeld = input.boost;
    input.steer = 0;
    input.brake = input.boost = false;
    for (const control of heldControls.values()) {
      if (control === 'left') input.steer = -1;
      else if (control === 'right') input.steer = 1;
      else input[control] = true;
    }
    // A tap can start and end between two physics steps.
    if (input.boost && !boostWasHeld) boostTapped = true;
    for (const button of controls) {
      const control = button.dataset.control;
      const active = control === 'left' ? input.steer < 0 : control === 'right' ? input.steer > 0 : input[control];
      button.classList.toggle('is-held', active);
    }
  }
  function clearControls() {
    heldControls.clear();
    updateControls();
    boostTapped = false;
  }
  function focusDriving() {
    world.focus({ preventScroll: true });
  }
  function clearMessage() {
    feedbackTime = 0;
    feedbackPriority = 0;
    setText(nodes.feedback, '');
  }
  function change(next, restartMusic = false) {
    state = next;
    document.body.dataset.state = next;
    document.body.classList.toggle('is-boosting', next === 'racing' && race.boosting);
    audio.music.setScene(next, restartMusic);
    if (!['countdown', 'racing'].includes(next)) audio.drive();
  }
  function showMenu() {
    race.reset();
    practiceRun = null;
    effects.reset();
    clearControls();
    clearMessage();
    setText(nodes['menu-best'], formatTime(best));
    const practiceBest = createPracticeRun(track, vehicle.id, practiceCourse()).best;
    setText(byId('practice-best'), formatTime(practiceBest?.time));
    setText(nodes.countdown, '');
    signalTime = 0;
    snap = true;
    change('menu');
    officialRanking.updateSchedule();
  }
  function start() {
    if (officialRound) {
      const currentRound = getOfficialRound();
      if (officialRound.week !== currentRound.week) selectOfficialCourse(currentRound);
    }
    if (preparing) {
      startQueued = true;
      return;
    }
    startQueued = false;
    runNumber++;
    audio.unlock();
    race.reset();
    practiceRun = practice ? createPracticeRun(track, vehicle.id, practiceCourse()) : null;
    if (practiceRun) recordPracticeFrame();
    ghostToggle.hidden = !practiceRun?.best;
    ghostToggle.setAttribute('aria-pressed', String(showGhost));
    rememberPoses();
    effects.reset();
    clearControls();
    clearMessage();
    accumulator = 0;
    previousBeat = hintedLap = 0;
    countdown = 3;
    startFlash = 0;
    signalTime = 0;
    lastMapUpdate = -1;
    change('countdown', true);
    showCountdown(3);
    snap = true;
    focusDriving();
  }
  function openGarage() {
    if (!['paused', 'results'].includes(state)) return;
    if (garageSelection) {
      ({ track, vehicle } = garageSelection);
      garageSelection = null;
      officialRound = null;
      practice = false;
      loadSelection();
      byId('official-ranking-open').focus({ preventScroll: true });
      return;
    }
    if (practice) {
      practice = false;
      resetMode();
      rememberPoses();
    }
    showMenu();
    garage.focus();
  }
  function pause() {
    if (state !== 'racing' && state !== 'countdown') return;
    pausedState = state;
    clearControls();
    change('paused');
    nodes.resume.focus({ preventScroll: true });
  }
  function resume() {
    if (state !== 'paused') return;
    audio.unlock();
    change(pausedState);
    focusDriving();
  }
  function recordPracticeFrame() {
    const car = race.cars[0];
    practiceRun.step(race.time, car.distance, drivingPose(track, car, recordedPose));
  }

  function showSplits(times, label, bestIndex, reference) {
    const list = byId('result-splits');
    const items = times.map((time, index) => {
      const row = document.createElement('li');
      const name = document.createElement('span');
      const duration = document.createElement('strong');
      name.textContent = `${index + 1}${label}`;
      duration.textContent = formatTime(time);
      if (index === bestIndex) row.dataset.best = '';
      row.append(name, duration);
      if (reference && time !== null) {
        const delta = document.createElement('small');
        const centis = Math.round((time - reference[index]) * 100);
        delta.className = 'split-delta';
        delta.dataset.pace = centis < 0 ? 'ahead' : centis > 0 ? 'behind' : '';
        delta.textContent = signedTime(centis, 2);
        row.append(delta);
      }
      return row;
    });
    list.replaceChildren(...items);
    list.hidden = !items.length;
  }

  function finish() {
    const official = !!officialRound;
    const message = byId('official-result-message');
    const practiceNote = byId('practice-result-note');
    const weeklyPractice = practice && !!garageSelection;
    message.hidden = byId('official-result-board').hidden = !official;
    byId('result-ranking').hidden = official || practice;
    byId('practice-official').hidden = !weeklyPractice;
    practiceNote.hidden = !practice;
    setText(byId('result-lap-label'), practice ? '이전 최고' : '이번 최고 랩');
    setText(byId('result-best-label'), practice ? '내 최고 기록' : official ? '내 최고 완주' : '내 최고 랩');
    change('results');
    if (practice) {
      const result = practiceRun.finish();
      setText(nodes['result-time'], formatTime(practiceRun.clock));
      setText(nodes['result-lap'], formatTime(result.previous?.time));
      setText(nodes['result-best'], formatTime(result.best?.time));
      const bestMessage = showGhost ? '새 개인 기록! 다시 달리면 고스트가 함께 출발해요.' : '새 개인 기록! 고스트도 이 기록으로 갱신했어요.';
      setText(practiceNote, result.personalBest ? bestMessage : '같은 차량과 코스에서 내 최고 기록에 도전해 보세요.');
      showSplits(practiceRun.splits, '구간', -1, result.previous?.splits);
    } else if (official) {
      const finishedRun = runNumber;
      setText(message, '완주 기록 확인 중…');
      setText(nodes['result-best'], '—');
      officialRanking.record(officialRound, race, officialName, (status, record) => {
        if (runNumber !== finishedRun || state !== 'results' || !officialRound) return;
        setText(message, status);
        setText(nodes['result-best'], formatTime(record ? record.time / 100 : null));
      });
    } else {
      if (race.bestLap !== null && (best === null || race.bestLap < best)) {
        best = race.bestLap;
        save(lapKey(track.id), best);
      }
      recordFinish(track.id, vehicle.id, race.time, race.bestLap);
      setText(nodes['result-best'], formatTime(best));
    }
    setText(nodes['result-rank'], race.place);
    setText(nodes['result-course'], race.level ? `${track.name} · CPU ${rivalLevels[race.level].name}` : track.name);
    showField(official || practice ? null : race);
    if (!practice) {
      setText(nodes['result-time'], formatTime(race.time));
      setText(nodes['result-lap'], formatTime(race.bestLap));
      showSplits(race.lapTimes, '랩', race.lapTimes.indexOf(race.bestLap));
    }
    nodes.menu.focus({ preventScroll: true });
  }
  // Final order of the normal race. A rival still on track when the player
  // finishes gets an estimated gap from its remaining distance.
  function showField(result) {
    const list = byId('result-field');
    if (!result || result.cars.length < 2) {
      list.hidden = true;
      return;
    }
    const arrival = car => car.finished ? car.time
      : result.time + Math.max(0, result.finishDistance - car.distance) / Math.max(car.speed, 20);
    const leader = arrival(result.order[0]);
    list.replaceChildren(...result.order.map((car, index) => {
      const row = document.createElement('li');
      const place = document.createElement('b');
      const name = document.createElement('span');
      const time = document.createElement('strong');
      place.textContent = index + 1;
      name.textContent = car.id === 0 ? '나' : car.name;
      time.textContent = index === 0 ? formatTime(leader)
        : `${car.finished ? '' : '약 '}+${(arrival(car) - leader).toFixed(2)}초`;
      if (car.id === 0) row.dataset.me = '';
      row.append(place, name, time);
      return row;
    }));
    list.hidden = false;
  }
  function showCountdown(beat) {
    if (previousBeat === beat) return;
    previousBeat = beat;
    setText(nodes.countdown, beat);
    audio.signal('ready');
  }
  // kind colours the callout: overtake, drift, boost, warn, lap or air.
  function note(message, duration = .94, priority = 0, kind = '') {
    if (feedbackTime > 0 && priority < feedbackPriority) return;
    const fresh = nodes.feedback.textContent !== message;
    feedbackTime = duration;
    feedbackPriority = priority;
    nodes.feedback.dataset.kind = kind;
    setText(nodes.feedback, message);
    if (fresh && !motion.matches) {
      nodes.feedback.animate([
        { opacity: 0, scale: '.72' },
        { opacity: 1, scale: '1.06', offset: .65 },
        { opacity: 1, scale: '1' },
      ], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
  }
  function playEvent(event) {
    audio.signal(event);
    effects.event(event, race.cars[0], motion.matches, track);
    switch (event) {
      case 'shortcut': note(`지름길 · ${race.cars[0].shortcut?.name || '진입'}`, 1.2, 1, 'lap'); break;
      case 'drift': note('드리프트 충전 + 터보!', .9, 0, 'drift'); break;
      case 'overtake': note(`추월! ${race.place}위`, .8, 0, 'overtake'); break;
      case 'launch': {
        const marker = (race.cars[0].distance % track.length + track.length) % track.length;
        const gap = track.gaps.find(item => marker >= item.start - .8 && marker <= item.end);
        note(gap ? `${gap.drop}m 드롭` : '도약!', .94, 1, 'air');
        break;
      }
      case 'land': note('착지!', .58, 1, 'air'); break;
      case 'charge': note('게이지 충전', .94, 0, 'boost'); break;
      case 'item': note('부스터 아이템 획득!', 1, 1, 'boost'); break;
      case 'dash': note('질주 발판!', .7, 0, 'drift'); break;
      case 'wall': note('가드레일 접촉', .68, 0, 'warn'); break;
      case 'bump': note('차량 접촉', .64, 0, 'warn'); break;
      case 'lap': {
        const nextLap = race.lap === race.laps ? '마지막 바퀴' : `${race.lap}랩 진입`;
        note(`${nextLap} · 직전 ${formatTime(race.lapTimes.at(-1))}`, 1.5, 0, 'lap');
        break;
      }
      case 'finish': finish(); break;
    }
  }
  // Say which side to take early enough to move across the road.
  function hintShortcut() {
    const car = race.cars[0], route = track.shortcuts[0];
    if (!route || car.shortcut || hintedLap === race.lap || car.distance < 0) return;
    const left = route.start - car.distance % track.length;
    if (left < 25 || left > 25 + car.speed * 1.9) return;
    hintedLap = race.lap;
    note(route.entryLane > 0 ? '오른쪽으로 붙으면 지름길 ›' : '‹ 왼쪽으로 붙으면 지름길', 1.7, 1, 'lap');
  }
  function tick(dt) {
    if (state === 'countdown') {
      countdown -= dt;
      if (countdown <= 0) {
        change('racing');
        // Holding the key through GO fires the first item; a stray tap does not.
        boostTapped = false;
        setText(nodes.countdown, 'GO!');
        startFlash = .65;
        signalTime = .85;
        audio.signal('go');
      } else {
        showCountdown(Math.ceil(countdown));
      }
    } else if (state === 'racing') {
      startFlash = Math.max(0, startFlash - dt);
      if (!startFlash) setText(nodes.countdown, '');
      feedbackTime = Math.max(0, feedbackTime - dt);
      if (!feedbackTime) clearMessage();
      signalTime = Math.max(0, signalTime - dt);
      rememberPoses();
      race.step(dt, { steer: input.steer, brake: input.brake, boost: input.boost || boostTapped });
      boostTapped = false;
      hintShortcut();
      if (practiceRun) {
        const first = practiceRun.splits[0], second = practiceRun.splits[1];
        recordPracticeFrame();
        if (first === null && practiceRun.splits[0] !== null) note(`1구간 ${formatTime(practiceRun.splits[0])}`, 1.35, 1, 'lap');
        if (second === null && practiceRun.splits[1] !== null) note(`2구간 ${formatTime(practiceRun.splits[1])}`, 1.35, 1, 'lap');
      }
      for (const event of race.events) playEvent(event);
    }
  }
  function showRevs(lit) {
    for (let i = Math.min(lit, litBars); i < Math.max(lit, litBars); i++) revBars[i].classList.toggle('is-lit', i < lit);
    litBars = lit;
  }
  function showItems() {
    const gained = race.items > shownItems;
    shownItems = race.items;
    boostSlots.forEach((slot, i) => slot.classList.toggle('is-full', i < shownItems));
    boostButton.classList.toggle('has-item', shownItems > 0);
    boostCount.textContent = shownItems > 1 ? '×' + shownItems : '';
    if (!gained || motion.matches) return;
    for (const target of [boostSlots[shownItems - 1], boostButton]) {
      target.animate([{ scale: '1' }, { scale: '1.22', offset: .35 }, { scale: '1' }],
        { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
  }
  function hud() {
    if (!['racing', 'countdown', 'paused'].includes(state)) return;
    const speed = Math.round(race.cars[0].speed * 3.6);
    const running = race.boostLeft > 0;
    const percent = Math.round((running ? Math.min(1, race.boostLeft) : race.boost) * 100);
    const display = [race.place, race.lap, formatTime(practiceRun?.clock ?? race.time), speed, percent];
    if (practiceRun) {
      const delta = practiceRun.delta;
      const tenths = delta === null ? 0 : Math.round(delta * 10);
      const pace = tenths < 0 ? 'ahead' : tenths > 0 ? 'behind' : '';
      if (practiceHUD.dataset.pace !== pace) practiceHUD.dataset.pace = pace;
      setText(deltaLabel, practiceRun.best ? '내 기록 대비' : '첫 도전');
      setText(deltaValue, delta === null ? '—' : signedTime(tenths, 1));
    }
    const boostStatus = race.boosting ? '부스터 작동' : running ? '부스터 대기'
      : race.items === race.itemLimit && race.boost === 1 ? '아이템 가득'
        : race.drifting ? '드리프트 충전' : '게이지';
    if (shownItems !== race.items) showItems();
    setText(boostLabel, boostStatus);
    const next = display.join(',');
    if (lastHUD !== next) {
      lastHUD = next;
      ['rank', 'lap', 'race-time', 'speed', 'boost-value'].forEach((id, i) => setText(nodes[id], display[i]));
      nodes['boost-fill'].style.transform = boostLevel.style.transform = `scaleX(${percent / 100})`;
      // The rev wedge reads the speed against this car's own top speed.
      const top = vehicleSpecs.find(spec => spec.id === race.cars[0].vehicleId)?.topSpeed || 56;
      showRevs(Math.round(Math.min(1, race.cars[0].speed / (top * 1.08)) * revBars.length));
    }
    if (lastMapUpdate < 0 || Math.abs(lastMapUpdate - race.time) >= .032) {
      map(race.cars);
      lastMapUpdate = race.time;
    }
  }
  const shadePoint = {};
  // Cars throw real shadows on larger screens, so the map is drawn every frame.
  // When the frame rate sinks, or on phones, cars fall back to the soft stamp and
  // the map only follows the player in steps.
  function lightShadows(player, force) {
    const live = !compact && renderScale > .8;
    if (liveShadows !== live) {
      liveShadows = live;
      force = true;
    }
    for (const visual of vehicles) castCarShadow(visual, live);
    const reach = state === 'menu' ? 0 : 34;
    const ahead = sampleDriver(track, player, player.distance + reach, shadePoint);
    const resting = state === 'paused' || state === 'results';
    activeWorld.shade.update(renderer, ahead.x, ahead.y, ahead.z, live && !resting ? 0 : 16, force);
  }
  function render(dt, fraction = 1) {
    renderer.info.reset();
    if (resizePending || resolutionPending) resize();
    if (!['paused', 'results'].includes(state) && !motion.matches && !visualOnly) worldTime += dt;
    const { waves, lights, scene } = activeWorld;
    waves.value = worldTime;
    scene.userData.moveCabins?.forEach(move => move());
    const boosting = state === 'racing' && (race.boosting || race.dashing);
    document.body.classList.toggle('is-boosting', boosting);
    document.body.classList.toggle('is-drifting', state === 'racing' && race.drifting);
    document.body.classList.toggle('is-drafting', state === 'racing' && race.drafting);
    // The HDR path draws its own speed lines.
    if (!presentation.active) boostStreaks.update(boosting, visualOnly ? 0 : dt, motion.matches);
    for (const [i, material] of lights.entries()) {
      const lit = state === 'countdown' && i < previousBeat * 2;
      material.color.set(signalTime > 0 ? 0x30fcc0 : lit ? 0xff622d : 0x4f2f34);
    }
    if (state === 'menu') {
      const alpine = (track.theme || track.id) === 'summit';
      garageKey.color.setHex(alpine ? 0xffd2a1 : 0xffe2c2);
      garageKey.intensity = alpine ? 2.85 : 2.1;
      garageKey.target.position.copy(track.point(race.cars[0].distance));
      garageKey.target.updateMatrixWorld();
      garageKey.position.copy(track.point(race.cars[0].distance + (alpine ? 4 : 8), alpine ? 9 : 6, alpine ? 6 : 12));
    }
    if (state !== 'racing') fraction = 1;
    const player = screenPose(race.cars[0], 0, fraction);
    const effectsDelta = state === 'racing' && !visualOnly ? dt : 0;
    const pierLights = scene.userData.sunsetRoadLights;
    if (pierLights) pierLights.boostTint.value.setHex(vehicle.boostColor);
    vehicles.forEach((visual, index) => {
      const car = race.cars[index];
      const visible = !!car && (state !== 'menu' || index === 0);
      visual.model.visible = visual.shadow.visible = visible;
      if (!visible) {
        if (pierLights) pierLights.positions.value[index].w = 0;
        if (pierLights) pierLights.headings.value[index].z = 0;
        return;
      }
      const pose = index === 0 ? player : screenPose(car, index, fraction);
      driveCar(visual, pose,
        index === 0 ? boosting : state === 'racing' && car.boosting, motion.matches ? 0 : worldTime, track,
        motion.matches ? 0 : effectsDelta);
      if (pierLights) {
        const { x, y, z } = visual.model.position;
        const yaw = visual.model.rotation.y;
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const contact = 1 - T.MathUtils.smoothstep(pose.air, .10, .70);
        const tail = index === 0 && input.brake ? 1.0 : .66;
        pierLights.positions.value[index].set(x - dx*1.84, y, z - dz*1.84, tail*contact);
        pierLights.headings.value[index].set(dx, dz, visual.thrust*contact, 0);
      }
    });
    const ghostTime = (practiceRun?.clock ?? 0) - (1 - fraction) * fixed;
    ghost.visible = !!(practiceRun?.best && showGhost && ghostTime > 0 &&
      ['racing', 'paused'].includes(state) && practiceRun.playback(ghostTime, ghostPose));
    if (ghost.visible) {
      ghost.position.set(ghostPose.x, ghostPose.y, ghostPose.z);
      ghost.rotation.set(ghostPose.pitch, ghostPose.yaw, ghostPose.roll, 'YXZ');
      // Keep the timing comparison active and let the visual overlap pass cleanly.
      ghost.visible = ghost.position.distanceToSquared(vehicles[0].model.position) > 3.65;
    }
    weather.update(worldTime);
    effects.update(race, effectsDelta, worldTime, motion.matches, state === 'racing', track, vehicle.boostColor, vehicles[0].jets, vehicles);
    if (state !== 'paused' || snap) view.update(track, race, vehicle, state === 'paused' ? pausedState : state, worldTime, dt, motion.matches, snap, player);
    if (state !== 'menu') {
      garageKey.color.setHex(0xf4f1ff);
      garageKey.intensity = track.id === 'metro' ? .42 : .62;
      // Off to one side, so flat panels facing the camera do not mirror it.
      const { x, z } = view.camera.position, { x: carX, z: carZ } = vehicles[0].model.position;
      garageKey.position.copy(view.camera.position);
      garageKey.position.x += (carZ - z) * .9;
      garageKey.position.z -= (carX - x) * .9;
      garageKey.position.y += 3;
      garageKey.target.position.copy(vehicles[0].model.position);
      garageKey.target.updateMatrixWorld();
    }
    lightShadows(player, snap || state !== lastStateRendered);
    reflectRoad(scene, view.camera, player, snap || state !== lastStateRendered);
    snap = false;
    audio.drive(player.speed, {
      boosting, drifting: state === 'racing' && race.drifting, airborne: player.air > .18,
      braking: input.brake, slip: player.slip, driftPower: race.driftPower,
      running: state === 'racing' || state === 'countdown'
    });
    hud();
    const mirrorCalls = renderer.info.render.calls;
    const mirrorTriangles = renderer.info.render.triangles;
    const moving = presentation.active && ['racing', 'paused'].includes(state) && !motion.matches && view.camera.aspect >= .95;
    if (moving || measured) {
      view.camera.updateMatrixWorld();
      projected.copy(vehicles[0].model.position).project(view.camera);
    }
    if (moving) {
      const ahead = sampleDriver(track, player, player.distance + 34, aheadSample);
      postAhead.set(ahead.x, ahead.y + .65, ahead.z).project(view.camera);
    }
    presentation.draw(scene, view.camera, { source: projected, ahead: postAhead, tint: vehicle.boostColor, speed: player.speed,
      boosting, drifting: race.drifting, moving, dt: visualOnly ? 0 : dt });
    frame++;
    lastStateRendered = state;
    if (measured) {
      window.__THREE_GAME_DIAGNOSTICS__ = {
        frame, score: race.progress, complete: race.finished, state, time: race.time, place: race.place,
        course: track.id, vehicle: vehicle.id, model: vehicles[0].roadId || vehicles[0].id,
        grid: vehicles.map(visual => visual.roadId || visual.id),
        player: { ...race.cars[0] }, boost: race.boost, items: race.items, boostLeft: race.boostLeft, boosting, lap: race.lap, input: { ...input },
        playerExhaust: { visible: vehicles[0].jets.visible, style: vehicles[0].boostProfile.style, meshes: vehicles[0].jets.children.length },
        boostStreaks: boostStreaks.active,
        projected: { x: (1 + projected.x) * .5, y: (1 - projected.y) * .5 },
        camera: { fov: view.camera.fov, position: view.camera.position.toArray() },
        grounded: { modelY: vehicles[0].model.position.y, shadowOffset: vehicles[0].shadow.position.distanceTo(vehicles[0].model.position),
          rivalExhaust: vehicles.slice(1).map(v => ({visible: v.jets.visible, meshes: v.jets.children.length})) },
        render: { ...renderer.info.render }, memory: { ...renderer.info.memory },
        presentation: { distance: player.distance, scale: renderScale, mirrorCalls, mirrorTriangles },
        practice: practiceRun && { clock: practiceRun.clock, splits: practiceRun.splits.slice(), delta: practiceRun.delta,
          ghostVisible: ghost.visible, ghost: ghost.visible ? ghost.position.toArray() : null },
      };
    }
  }
  function animate(now) {
    const dt = Math.max(0, Math.min(.12, (now - lastFrame) / 1000));
    lastFrame = now;
    // The last picture stays on screen while another course or car is prepared.
    if (!manual && !preparing && activeWorld) {
      adjustResolution(dt);
      accumulator = Math.min(.12, accumulator + dt);
      while (accumulator >= fixed) {
        tick(fixed);
        accumulator -= fixed;
      }
      const rests = state === 'paused' || state === 'results' || (state === 'menu' && motion.matches);
      if (!rests || resizePending || lastStateRendered !== state) render(dt, accumulator / fixed);
    }
    requestAnimationFrame(animate);
  }

  nodes.start.addEventListener('click', start);
  for (const button of levelButtons) button.addEventListener('click', () => {
    if (state !== 'menu' || rivalLevel === button.dataset.cpuLevel) return;
    rivalLevel = button.dataset.cpuLevel;
    save(levelKey, rivalLevel);
    syncRivalLevel();
    if (!officialRound && !practice) {
      resetMode();
      rememberPoses();
    }
  });
  byId('practice-start').addEventListener('click', () => {
    if (state !== 'menu' || officialRound) return;
    practice = true;
    resetMode();
    start();
  });
  ghostToggle.addEventListener('click', () => {
    showGhost = !showGhost;
    save(ghostKey, showGhost ? 'on' : 'off');
    ghostToggle.setAttribute('aria-pressed', String(showGhost));
  });
  byId('garage-help').addEventListener('click', () => byId('driving-help').showModal());
  nodes.pause.addEventListener('click', pause);
  nodes.resume.addEventListener('click', resume);
  nodes.retry.addEventListener('click', start);
  nodes['play-again'].addEventListener('click', start);
  nodes.menu.addEventListener('click', openGarage);
  byId('pause-menu').addEventListener('click', openGarage);
  nodes.sound.addEventListener('click', () => {
    audio.setEnabled(!audio.enabled);
    save(soundKey, audio.enabled ? 'on' : 'off');
    updateSound();
  });
  byId('music').addEventListener('click', () => {
    audio.music.setEnabled(!audio.music.enabled);
    audio.unlock();
    save(musicKey, audio.music.enabled ? 'on' : 'off');
    updateSound();
  });
  document.addEventListener('click', () => audio.unlock(), { once: true, capture: true });
  for (const button of controls) {
    button.addEventListener('pointerdown', event => {
      if (!['racing', 'countdown'].includes(state) || event.button !== 0) return;
      event.preventDefault();
      focusDriving();
      button.setPointerCapture(event.pointerId);
      heldControls.set(event.pointerId, button.dataset.control);
      updateControls();
    });
    button.addEventListener('pointermove', event => {
      if (!heldControls.has(event.pointerId)) return;
      // Capture keeps release reliable. Hit-test the two buttons under this thumb
      // so it can change direction or roll from drift to boost without lifting.
      const next = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-control]');
      if (next?.parentElement !== button.parentElement || next.dataset.control === heldControls.get(event.pointerId)) return;
      heldControls.delete(event.pointerId);
      heldControls.set(event.pointerId, next.dataset.control);
      updateControls();
    });
    function end(event) {
      if (heldControls.delete(event.pointerId)) updateControls();
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(name, end);
  }
  document.addEventListener('contextmenu', event => {
    if (event.target instanceof Element && event.target.closest('button, #world')) event.preventDefault();
  });
  window.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const code = resolveDrivingKey(event);
    if (code === 'KeyR' && ['countdown', 'racing', 'paused', 'results'].includes(state) && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      if (!event.repeat) start();
      return;
    }
    if (code === 'Space' && event.repeat && ['paused', 'results'].includes(state)) {
      event.preventDefault();
      return;
    }
    if (code === 'Escape' && !event.repeat && state === 'results' && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      openGarage();
      return;
    }
    if (['KeyP', 'Escape'].includes(code) && !event.repeat) {
      if (!['racing', 'countdown', 'paused'].includes(state)) return;
      event.preventDefault();
      if (state === 'paused') resume();
      else pause();
      return;
    }
    if (!['racing', 'countdown'].includes(state) || !keyControls.has(code)) return;
    event.preventDefault();
    if (event.repeat || heldControls.has(code)) return;
    heldControls.set(code, keyControls.get(code));
    updateControls();
  });
  window.addEventListener('keyup', event => {
    const code = resolveDrivingKey(event);
    let changed = heldControls.delete(code);
    if (code === 'ShiftLeft' && !keyControls.has(event.code)) changed = heldControls.delete('ShiftRight') || changed;
    if (changed) {
      if (code === 'Space' && ['paused', 'results'].includes(state)) event.preventDefault();
      updateControls();
    }
  });
  world.addEventListener('pointerdown', () => {
    if (['racing', 'countdown'].includes(state)) focusDriving();
  });
  // Cancel native two-finger zoom without cancelling the independent pointer controls.
  const stopPinch = event => {
    if (['racing', 'countdown'].includes(state) && (event.type.startsWith('gesture') || event.touches?.length > 1)) event.preventDefault();
  };
  for (const name of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange'])
    document.addEventListener(name, stopPinch, {passive: false});
  document.addEventListener('wheel', event => {
    if (event.ctrlKey && ['racing', 'countdown'].includes(state)) event.preventDefault();
  }, {passive: false});
  window.addEventListener('blur', clearControls);
  window.addEventListener('resize', () => { resizePending = true; });
  new ResizeObserver(() => { resizePending = true; }).observe(world);
  document.addEventListener('visibilitychange', () => {
    audio.music.setHidden(document.hidden);
    if (document.hidden) pause();
  });
  world.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    pause();
  });
  world.addEventListener('webglcontextrestored', () => {
    blankProbes.clear();
    for (const course of [...tracks, rankedTrack]) {
      const cached = worldCache.get(course.id);
      if (cached) refreshReflections(cached, course);
    }
    resizePending = true;
    snap = true;
  });

  if (measured) {
    window.__apexQA = {
      get track() { return track; },
      get race() { return race; },
      ready() { return preparing || Promise.resolve(); },
      freeze(value = true) { manual = value; },
      step(frames = 1, snapCamera = false) {
        for (let i = 0; i < frames; i++) tick(fixed);
        if (snapCamera) snap = true;
        render(Math.min(frames, 6) * fixed);
      },
      visualOnly() { visualOnly = true; },
      previewBounds() {
        const player = vehicles[0];
        const model = player.roadBody || player.body;
        const corner = new T.Vector3();
        const bounds = { left: 1, right: 0, top: 1, bottom: 0 };
        model.traverse(piece => {
          if (!piece.isMesh) return;
          const positions = piece.geometry.getAttribute('position');
          for (let index = 0; index < positions.count; index++) {
            corner.fromBufferAttribute(positions, index).applyMatrix4(piece.matrixWorld).project(view.camera);
            const x = (1 + corner.x) / 2;
            const y = (1 - corner.y) / 2;
            bounds.left = Math.min(bounds.left, x);
            bounds.right = Math.max(bounds.right, x);
            bounds.top = Math.min(bounds.top, y);
            bounds.bottom = Math.max(bounds.bottom, y);
          }
        });
        return bounds;
      }
    };
  }
  updateSound();
  syncRivalLevel();
  garage.select(vehicle.id, track.id);
  loadSelection();
  requestAnimationFrame(animate);
}

function showFailure(error) {
  console.error('Apex Circuit initialization failed', error);
  document.body.dataset.state = 'error';
  setText(byId('loading-message'), '3D 화면을 열 수 없어요. WebGL 2를 지원하는 브라우저에서 다시 열어 주세요.');
}

try {
  setup();
} catch (error) {
  showFailure(error);
}
