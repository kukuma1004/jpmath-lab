import * as T from './vendor/three.module.min.js';

// Rain streaks or snowflakes in a box that wraps around the camera. The GPU moves
// every particle from one time uniform, so a frame costs one draw call.
const RAIN_BOX = new T.Vector3(70, 34, 70);
const SNOW_BOX = new T.Vector3(44, 20, 44);

const shared = `
  uniform float uTime;
  uniform vec3 uBox;
  uniform vec3 uWind;
  uniform float uFall;
  attribute vec3 seed;
  vec3 place() {
    vec3 p = seed * uBox;
    p.y -= uTime * uFall * (.82 + fract(seed.x * 91.7) * .36);
    p.xz += uWind.xz * uTime;
    p += vec3(sin(uTime * 1.3 + seed.z * 40.) , 0., cos(uTime * 1.1 + seed.x * 40.)) * uWind.y;
    // Wrap the field around the camera so it never runs out ahead of a fast car.
    vec3 rel = mod(p - cameraPosition + uBox * .5, uBox) - uBox * .5;
    rel.y += uBox.y * .18;
    return cameraPosition + rel;
  }
`;

function rainMaterial(color, opacity = .42) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 }, uBox: { value: RAIN_BOX }, uWind: { value: new T.Vector3() },
      uFall: { value: 26 }, uColor: { value: new T.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: `${shared}
      attribute float tail;
      varying float vTail;
      void main() {
        vec3 p = place();
        vec3 velocity = normalize(vec3(uWind.x, -uFall, uWind.z));
        p -= velocity * tail * 1.15;
        vTail = tail;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vTail;
      void main() { gl_FragColor = vec4(uColor, uOpacity * (1. - vTail * .85)); }`
  });
}

function snowMaterial(color, pixelRatio) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uTime: { value: 0 }, uBox: { value: SNOW_BOX }, uWind: { value: new T.Vector3(0, .55, 0) },
      uFall: { value: 2.6 }, uColor: { value: new T.Color(color) }, uOpacity: { value: .9 },
      uSize: { value: 120 * pixelRatio } },
    vertexShader: `${shared}
      uniform float uSize;
      varying float vFade;
      void main() {
        vec4 view = viewMatrix * vec4(place(), 1.);
        gl_Position = projectionMatrix * view;
        float depth = max(.5, -view.z);
        gl_PointSize = min(uSize * (.32 + fract(seed.y * 53.3) * .42) / depth, uSize * .16);
        vFade = smoothstep(2., 6., depth) * .82 * (1. - smoothstep(16., 22., depth));
      }`,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFade;
      void main() {
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .12, d) * uOpacity * vFade;
        if (a < .01) discard;
        gl_FragColor = vec4(uColor, a);
      }`
  });
}

function seeds(count, perParticle) {
  const seed = new Float32Array(count * perParticle * 3);
  for (let i = 0; i < count; i++) {
    const x = Math.random(), y = Math.random(), z = Math.random();
    for (let k = 0; k < perParticle; k++) seed.set([x, y, z], (i * perParticle + k) * 3);
  }
  return seed;
}

function build(weather, { compact, reduced, pixelRatio }) {
  const scale = (compact ? .55 : 1) * (reduced ? .45 : 1) * (weather.amount ?? 1);
  const geometry = new T.BufferGeometry();
  let object;
  if (weather.kind === 'rain') {
    const count = Math.round(1700 * scale);
    const tail = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) tail[i * 2 + 1] = 1;
    geometry.setAttribute('seed', new T.BufferAttribute(seeds(count, 2), 3));
    geometry.setAttribute('tail', new T.BufferAttribute(tail, 1));
    // Positions are computed in the shader; three.js still wants one for draw ranges.
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 6), 3));
    const material = rainMaterial(weather.color ?? 0xc9d8e6, weather.opacity);
    material.uniforms.uWind.value.set(weather.wind ?? 1.5, 0, (weather.wind ?? 1.5) * .3);
    if (reduced) material.uniforms.uFall.value = 15;
    object = new T.LineSegments(geometry, material);
  } else {
    const count = Math.round(3200 * scale);
    geometry.setAttribute('seed', new T.BufferAttribute(seeds(count, 1), 3));
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3));
    const material = snowMaterial(weather.color ?? 0xffffff, pixelRatio);
    material.uniforms.uWind.value.set(weather.wind ?? 1.2, reduced ? .2 : .55, .4);
    if (reduced) material.uniforms.uFall.value = 1.6;
    object = new T.Points(geometry, material);
  }
  object.frustumCulled = false;
  object.renderOrder = 10;
  object.name = 'weather';
  return object;
}

export function createWeather() {
  let current = null, object = null, key = '', fogScene = null, fogDensity = 0;
  const fogColor = new T.Color();

  function restoreFog() {
    if (fogScene?.fog) { fogScene.fog.density = fogDensity; fogScene.fog.color.copy(fogColor); }
    fogScene = null;
  }

  return {
    // weather is null for dry runs (weekly official rounds and their practice).
    set(scene, weather, options) {
      if (scene.userData.roadFilm) scene.userData.roadFilm.value = weather ? weather.amount ?? 1 : 0;
      const nextKey = weather ? `${weather.kind}:${weather.amount}:${options.compact}:${options.reduced}` : '';
      if (object && (object.parent !== scene || nextKey !== key)) {
        object.removeFromParent();
        object.geometry.dispose();
        object.material.dispose();
        object = null;
      }
      if (fogScene && fogScene !== scene) restoreFog();
      if (!weather) { restoreFog(); current = null; key = ''; return; }
      if (!object) object = build(weather, options);
      key = nextKey;
      current = weather;
      if (object.parent !== scene) scene.add(object);
      if (!fogScene && scene.fog) {
        fogScene = scene;
        fogDensity = scene.fog.density;
        fogColor.copy(scene.fog.color);
        scene.fog.density = fogDensity * (weather.kind === 'rain' ? 1.45 : 1.7);
        if (weather.haze != null) scene.fog.color.lerp(new T.Color(weather.haze), .55);
      }
    },
    update(time) {
      if (object) object.material.uniforms.uTime.value = time;
    },
    // The road mirror renders the scene again; particles there would double up.
    hide() { const shown = !!object?.visible; if (object) object.visible = false; return shown; },
    show(shown) { if (object) object.visible = shown; },
    get active() { return current; }
  };
}
