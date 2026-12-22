import { sampleDriver } from './bypass.js?v=45';
import * as T from './vendor/three.module.min.js';

const sparkEvents = new Set(['wall', 'bump', 'land', 'drift']);
const sparkCount = 128;
const smokeCount = 64;

// Fixed pools keep drift and impact effects bounded on phones.
export function createEffects(scene) {
  const root = new T.Group();
  scene.add(root);
  const dummy = new T.Object3D();
  const sparkMat = new T.MeshBasicMaterial({
    transparent: true, blending: T.AdditiveBlending, depthWrite: false
  });
  const impactColor = new T.Color(0xffd56d);
  const sprayColor = new T.Color(0x9aabb8);
  const sunlitSpray = new T.Color(0xe9ba92);
  const jetColor = new T.Color();
  const sparks = new T.InstancedMesh(new T.SphereGeometry(1, 4, 3), sparkMat, sparkCount);
  sparks.renderOrder = 4;
  // Colours present from the start: adding them mid-race would recompile the material.
  for (let i = 0; i < sparkCount; i++) sparks.setColorAt(i, impactColor);
  const flat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const rubber = new T.MeshBasicMaterial({ color: 0x101117, transparent: true, opacity: .46, depthWrite: false });
  rubber.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 vTread;\n' + shader.vertexShader.replace(
      '#include <uv_vertex>', '#include <uv_vertex>\nvTread=uv;');
    shader.fragmentShader = 'varying vec2 vTread;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      float edge = abs(vTread.x-.5);
      float feather = 1.-smoothstep(.24,.49,edge);
      float grooves = .84+.16*cos(vTread.x*44.);
      diffuseColor.a *= feather*grooves;
    `);
  };
  const skid = new T.InstancedMesh(flat, rubber, 180);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  for (const [x, y, radius, opacity] of [
    [29, 34, 29, .49], [40, 30, 22, .31], [19, 32, 17, .29],
    [28, 22, 14, .23], [46, 39, 14, .22], [25, 44, 16, .30]
  ]) {
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
    gradient.addColorStop(0, `rgba(199,213,229,${opacity})`);
    gradient.addColorStop(1, 'rgba(199,213,229,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const smokeGeometry = new T.PlaneGeometry(1, 1);
  const smokeOpacity = new T.InstancedBufferAttribute(new Float32Array(smokeCount), 1);
  smokeOpacity.setUsage(T.DynamicDrawUsage);
  smokeGeometry.setAttribute('smokeOpacity', smokeOpacity);
  const smokeMap = new T.CanvasTexture(canvas);
  smokeMap.colorSpace = T.SRGBColorSpace;
  const haze = new T.MeshBasicMaterial({
    map: smokeMap, transparent: true, depthWrite: false
  });
  haze.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float smokeOpacity; varying float vSmokeOpacity;\n' +
      shader.vertexShader.replace('#include <project_vertex>', `
        vSmokeOpacity = smokeOpacity;
        vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
        mvPosition.xy += position.xy * vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        gl_Position = projectionMatrix * mvPosition;
      `);
    shader.fragmentShader = 'varying float vSmokeOpacity;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vSmokeOpacity;');
  };
  const smoke = new T.InstancedMesh(smokeGeometry, haze, smokeCount);
  smoke.renderOrder = 3;
  root.add(sparks, skid, smoke);
  const pools = [sparks, skid, smoke];
  for (const mesh of pools) {
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const particles = Array.from({ length: sparkCount }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  const clouds = Array.from({ length: smokeCount }, () => ({
    life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rise: 0, power: 0
  }));
  const lastTread = [];
  let sparkIndex = 0, trailIndex = 0, cloudIndex = 0, trailStep = 0, timer = 0, jetTimer = 0;
  const p = {};
  function event(name, car, reduced, track) {
    if (reduced || !sparkEvents.has(name)) return;
    sampleDriver(track, car, car.distance, p);
    const x = p.x - p.dz * car.lane;
    const z = p.z + p.dx * car.lane;
    const amount = name === 'land' ? 24 : 16;
    for (let i = 0; i < amount; i++) {
      const index = sparkIndex++ % sparkCount;
      const particle = particles[index];
      const angle = i * 2.399;
      Object.assign(particle, {
        life: .32 + (i % 4) * .07,
        x,
        y: p.y + p.bank * car.lane + .48 + car.air,
        z,
        vx: Math.sin(angle) * 7 - p.dx * 8,
        vy: 2 + (i % 5),
        vz: Math.cos(angle) * 7 - p.dz * 8,
        heading: null, spray: false
      });
      sparks.setColorAt(index, impactColor);
    }
    sparks.instanceColor.needsUpdate = true;
  }
  const outletPosition = new T.Vector3();
  const outletDirection = new T.Vector3();
  function emitEmbers(outlets, car, color) {
    jetColor.setHex(color).lerp(impactColor, .30);
    for (const outlet of outlets.children) {
      outlet.getWorldDirection(outletDirection);
      outlet.getWorldPosition(outletPosition).addScaledVector(outletDirection, -.40);
      const index = sparkIndex++ % sparkCount;
      const phase = sparkIndex * 2.399;
      const carry = car.speed * .76 - 3.4;
      Object.assign(particles[index], {
        life: .18 + (sparkIndex % 3) * .045,
        x: outletPosition.x,
        y: outletPosition.y,
        z: outletPosition.z,
        vx: outletDirection.x * carry + Math.sin(phase) * .72,
        vy: outletDirection.y * carry + .34 + Math.cos(phase) * .55,
        vz: outletDirection.z * carry + Math.cos(phase) * .72,
        heading: Math.atan2(outletDirection.x, outletDirection.z), spray: false
      });
      sparks.setColorAt(index, jetColor);
    }
    sparks.instanceColor.needsUpdate = true;
  }
  function emitSpray(x, surface, z, driver, side, power, count) {
    const heading = Math.atan2(p.dx, p.dz);
    for (let i = 0; i < count; i++) {
      const index = sparkIndex++ % sparkCount;
      const phase = sparkIndex * 2.399963;
      const carry = driver.speed * (.31 + .12 * Math.cos(phase));
      const fan = side * (1.3 + power * 2.1) + Math.sin(phase) * 1.8;
      const vx = p.dx * carry + p.dz * fan;
      const vz = p.dz * carry - p.dx * fan;
      const grade = p.slope * (p.dx * vx + p.dz * vz) + p.bank * (-p.dz * vx + p.dx * vz);
      Object.assign(particles[index], {
        life: .15 + .10 * ((sparkIndex * .618) % 1), x, y: surface + .14, z,
        vx, vy: grade + .9 + power * 1.1 + Math.sin(phase) * .55,
        vz, heading, spray: true
      });
      sparks.setColorAt(index, side < 0 ? sunlitSpray : sprayColor);
    }
    sparks.instanceColor.needsUpdate = true;
  }
  function update(race, dt, time, reduced, active, track, boostColor, outlets, visuals) {
    root.visible = active && !reduced;
    if (!root.visible) return;
    const car = race.cars[0];
    jetTimer = Math.max(0, jetTimer - dt);
    if (race.boosting && jetTimer === 0 && dt > 0) {
      emitEmbers(outlets, car, boostColor);
      jetTimer = .058;
    }
    timer += dt;
    if (timer >= .032) {
      timer %= .032;
      trailStep++;
      for (const [index, driver] of race.cars.entries()) {
        sampleDriver(track, driver, driver.distance, p);
        const slide = driver === car
          ? race.drifting || Math.abs(driver.slip) > .23
          : Math.abs(p.curve) * driver.speed * driver.speed > 29;
        const heading = Math.atan2(p.dx, p.dz) - driver.slip;
        const dx = Math.sin(heading), dz = Math.cos(heading);
        const wheels = visuals[index]?.roadBody?.userData.wheelMotion;
        const axle = wheels?.rearAxle ?? -1.5, halfWidth = wheels?.trackHalf ?? .94;
        for (let wheel = 0; wheel < 2; wheel++) {
          const side = wheel * 2 - 1;
          const key = index * 2 + wheel;
          if (driver.air >= .25 || driver.speed < 18) {
            lastTread[key] = null;
            continue;
          }
          const offsetX = dx * axle + dz * side * halfWidth;
          const offsetZ = dz * axle - dx * side * halfWidth;
          const x = p.x - p.dz * driver.lane + offsetX;
          const z = p.z + p.dx * driver.lane + offsetZ;
          const surface = p.y + p.slope * (p.dx * offsetX + p.dz * offsetZ)
            + p.bank * (driver.lane - p.dz * offsetX + p.dx * offsetZ);
          if (track.id === 'sunset' && driver.speed > 29 &&
              (driver === car || (index + trailStep) % 3 === 0)) {
            const sprayPower = Math.min(1, (driver.speed-29)*.046 + (slide ? .37 : 0));
            emitSpray(x, surface, z, driver, side, sprayPower, driver === car ? 3 : 1);
          }
          if (!slide) {
            lastTread[key] = null;
            continue;
          }
          const previous = lastTread[key];
          const span = previous ? Math.hypot(x - previous.x, z - previous.z) : 0;
          lastTread[key] = { x, z, surface };
          if (span > .15 && span < 4) {
            const segmentX = (x - previous.x) / span, segmentZ = (z - previous.z) / span;
            const crossfall = p.slope * (p.dx * segmentZ - p.dz * segmentX)
              - p.bank * (p.dz * segmentZ + p.dx * segmentX);
            dummy.position.set((x+previous.x)*.5, (surface+previous.surface)*.5+.052, (z+previous.z)*.5);
            dummy.rotation.set(-Math.atan2(surface-previous.surface,span),
              Math.atan2(segmentX,segmentZ), Math.atan(crossfall), 'YXZ');
            dummy.scale.set(driver === car ? .27 : .20, 1, span + .08);
            dummy.updateMatrix();
            skid.setMatrixAt(trailIndex++ % skid.count, dummy.matrix);
            skid.instanceMatrix.needsUpdate = true;
          }
          if (driver === car || (side === Math.sign(p.curve) && (trailStep + index) % 2 === 0)) {
            const phase = cloudIndex * 2.399963;
            const carry = driver === car ? driver.speed * .61 : 3.7;
            const spread = side * 1.35 - driver.lateralSpeed * .14 + Math.sin(phase) * .65;
            const vx = p.dx * carry + dz * spread;
            const vz = p.dz * carry - dx * spread;
            // Carry the wake along the local road plane so it stays visible on grades and banking.
            const grade = p.slope * (p.dx * vx + p.dz * vz) + p.bank * (-p.dz * vx + p.dx * vz);
            Object.assign(clouds[cloudIndex++ % smokeCount], {
              life: 1, x, y: surface + .36, z,
              vx, vy: grade, vz, rise: .47 + Math.cos(phase) * .16,
              power: driver === car ? (race.drifting ? .98 + Math.abs(driver.slip) * .44 : .39) : .26
            });
          }
        }
      }
    }
    particles.forEach((particle, i) => {
      if (particle.life <= 0) return;
      particle.life = Math.max(0, particle.life - dt);
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.z += particle.vz * dt;
      particle.vy -= (particle.spray ? 8.8 : particle.heading === null ? 14 : 3.2) * dt;
      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.rotation.set(0, particle.heading ?? time * 3 + i, 0);
      const size = particle.life * (particle.spray ? .069 : particle.heading === null ? .12 : .10);
      dummy.scale.set(size, size, particle.life * (particle.spray ? .38 : particle.heading === null ? .65 : 1.12));
      dummy.updateMatrix();
      sparks.setMatrixAt(i, dummy.matrix);
    });
    const airDrag = Math.exp(-dt * 3.8);
    clouds.forEach((cloud, i) => {
      if (cloud.life <= 0) return;
      cloud.life = Math.max(0, cloud.life - dt * 1.18);
      cloud.x += cloud.vx * dt;
      cloud.y += (cloud.vy + cloud.rise) * dt;
      cloud.z += cloud.vz * dt;
      cloud.vx *= airDrag;
      cloud.vy *= airDrag;
      cloud.vz *= airDrag;
      const age = 1 - cloud.life;
      const size = 1.28 + age * 4.35;
      dummy.position.set(cloud.x, cloud.y, cloud.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(size, size * (.52 + age * .11), size);
      dummy.updateMatrix();
      smoke.setMatrixAt(i, dummy.matrix);
      smokeOpacity.setX(i, Math.min(1, cloud.power * T.MathUtils.smoothstep(cloud.life, 0, .72) * T.MathUtils.smoothstep(age, 0, .10)));
    });
    sparks.instanceMatrix.needsUpdate = true;
    smoke.instanceMatrix.needsUpdate = true;
    smokeOpacity.needsUpdate = true;
  }
  function reset() {
    for (const particle of particles) particle.life = 0;
    for (const cloud of clouds) cloud.life = 0;
    lastTread.length = 0;
    sparkIndex = trailIndex = cloudIndex = trailStep = timer = jetTimer = 0;
    dummy.position.set(0, 0, 0);
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (const mesh of pools) {
      for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, dummy.matrix);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  reset();
  return { event, update, reset };
}

export function createBoostStreaks(canvas) {
  const ctx = canvas.getContext('2d');
  // Repeatable streaks follow the periphery, leaving the center and next turn clear.
  const rays = Array.from({ length: 52 }, (_, i) => {
    const angle = i * 2.399963;
    return {
      x: Math.cos(angle), y: Math.sin(angle), start: (i * .618) % 1,
      speed: 1.28 + (i % 7) * .15, length: .065 + (i % 5) * .022,
      width: i % 3 === 0 ? 1.65 : .64
    };
  });
  let time = 0, impact = 0, visible = false;
  return {
    get active() { return visible; },
    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width * .70));
      canvas.height = Math.max(1, Math.round(height * .70));
    },
    update(boosting, dt, reduced) {
      if (!ctx) return;
      if (!boosting || reduced) {
        if (visible) ctx.clearRect(0, 0, canvas.width, canvas.height);
        time = impact = 0;
        visible = false;
        return;
      }
      const { width, height } = canvas;
      if (!visible) impact = 1;
      visible = true;
      time += dt;
      impact *= Math.exp(-dt * 10);
      const cx = width * .50, cy = height * .39;
      ctx.clearRect(0, 0, width, height);
      // Restrained peripheral wash sells acceleration without washing out the
      // car, HUD, or the next turn. Keep the center transparent for steering.
      ctx.globalCompositeOperation = 'screen';
      const wash = ctx.createRadialGradient(cx, cy, Math.min(width, height) * .16,
        cx, cy, Math.max(width, height) * .76);
      wash.addColorStop(0, 'rgba(170,232,244,0)');
      wash.addColorStop(.52, 'rgba(170,232,244,0)');
      wash.addColorStop(.82, 'rgba(152,215,232,.035)');
      wash.addColorStop(1, 'rgba(182,232,251,.11)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);
      ctx.lineCap = 'round';
      for (const ray of rays) {
        const progress = (ray.start + time * ray.speed) % 1;
        const distance = .62 + progress * .45;
        const length = ray.length * (.74 + progress * 1.4 + impact * .55);
        const dx = ray.x * width * .64, dy = ray.y * height * .65;
        const x = cx + dx * distance, y = cy + dy * distance;
        const endX = x + dx * length, endY = y + dy * length;
        const tint = ray.x > .1 ? '169,224,245' : '245,197,153';
        const blur = ctx.createLinearGradient(x, y, endX, endY);
        blur.addColorStop(0, `rgba(${tint},0)`);
        blur.addColorStop(.42, `rgba(${tint},.55)`);
        blur.addColorStop(1, `rgba(${tint},0)`);
        ctx.strokeStyle = blur;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * (.38 + impact * .30);
        ctx.lineWidth = (1 + progress * 3.1 + impact * .65) * ray.width;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  };
}
