import * as T from './vendor/three.module.min.js';

// One road surface for every course that has no bespoke pavement. Road strips map
// 7 metres to one texture unit, so all wear is laid out in metres: two lanes with
// polished wheel paths, repair patches, sealed cracks and dusty shoulders.
// `film` runs from 0 on a dry road to 1 in heavy rain or snow.
export function pave(material, { width, dust, snow = false, tone = .062, tint = [1, 1, 1.02], bridge = false, film = { value: 0 } }) {
  const f = value => Number(value).toFixed(4);
  const rgb = values => `vec3(${values.map(f).join(',')})`;
  material.color.setHex(0xffffff);
  material.roughness = 1;
  material.metalness = 0;
  material.customProgramCacheKey = () => ['pave-v5', width, dust, snow, tone, tint, bridge].join('/');
  material.onBeforeCompile = shader => {
    shader.uniforms.roadFilm = film;
    shader.fragmentShader = `
      uniform float roadFilm;
      float paveHash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      vec2 metres = vec2(vMapUv.x * 7. - ${f(width)}, vMapUv.y * 7.);
      // The grain averages .075 in linear light, so each sample is a factor near 1.
      float fine = texture2D(map, metres * .43).r * 13.3;
      float mid = texture2D(map, metres * vec2(.117, .083) + .31).r * 13.3;
      float broad = texture2D(map, metres * vec2(.031, .017) + .64, 2.5).r * 13.3;
      float px = max(fwidth(metres.x), .004), py = max(fwidth(metres.y), .004);

      float laneCentre = ${bridge ? 'metres.x' : `abs(metres.x) - ${f(width * .5)}`} + .11 * sin(metres.y * .047);
      float wheel = (abs(laneCentre) - .86) / .36;
      float path = exp(-wheel * wheel) * clamp(.55 + .45 * mid, 0., 1.3);
      float value = ${f(tone)} * mix(1., fine, .46) * mix(1., mid, .10) * mix(1., broad, .20);
      value *= 1. - .25 * path;
      value *= 1. - .13 * exp(-laneCentre * laneCentre * 7.);

      // Repair patches sit in a loose grid, each cut square and sealed with tar.
      vec2 cell = vec2(floor(metres.x / ${f(width * .5)}), floor(metres.y / 23.));
      float pick = paveHash(cell + 7.3);
      vec2 local = vec2(fract(metres.x / ${f(width * .5)}) * ${f(width * .5)}, fract(metres.y / 23.) * 23.)
        - vec2(${f(width * .25)}, 11.5) - vec2(.5, 6.) * (paveHash(cell + 2.1) - .5);
      vec2 extent = vec2(${f(width * .17)}, 1.5 + 4. * paveHash(cell + 4.7));
      vec2 inset = abs(local) - extent;
      float box = max(inset.x, inset.y);
      float patched = step(.77, pick) * (1. - smoothstep(-px, px, box));
      float tar = step(.77, pick) * (1. - smoothstep(.035, .035 + px * 1.5, abs(box))) * clamp(.10 / px, 0., 1.);
      value *= 1. - .27 * patched;

      // Sealed cracks wander along the road, one stretch in two.
      float stretch = floor(metres.y / 37.);
      float wander = (paveHash(vec2(stretch, 3.)) - .5) * ${f(width * 1.5)} + .42 * sin(metres.y * .37 + stretch) + .17 * sin(metres.y * 1.13);
      float crack = step(.48, paveHash(vec2(stretch, 9.))) * (1. - smoothstep(.022, .022 + px * 1.5, abs(metres.x - wander)))
        * smoothstep(0., 3., fract(metres.y / 37.) * 37.) * clamp(.07 / px, 0., 1.);
      float seam = (1. - smoothstep(.012, .012 + px, abs(metres.x))) * clamp(.05 / px, 0., 1.);
      float joint = (1. - smoothstep(.045, .045 + py, abs(fract(metres.y / 26.) * 26. - 13.))) * clamp(.12 / py, 0., 1.);
      float sealed = max(max(tar, crack * .9), max(seam * .5, joint * .8));
      value *= 1. - .62 * sealed;
      vec3 pavement = value * ${rgb(tint)};

      float shoulder = smoothstep(${f(width - (bridge ? .7 : 2.1))}, ${f(width - .15)}, abs(metres.x) + (mid - 1.) * .55 + (broad - 1.) * .5);
      pavement = mix(pavement, ${rgb(dust)} * (.55 + .45 * fine), shoulder * ${snow ? '.55' : '.5 * (1. - .6 * roadFilm)'});

      ${snow ? `
      float cover = roadFilm * smoothstep(.30, 1.55, .80 * broad + .26 * mid - .85 * path + .9 * shoulder + .10 * fine);
      float slush = roadFilm * (1. - cover);
      pavement *= 1. - .35 * slush;
      pavement = mix(pavement, vec3(.50, .57, .66) * (.78 + .22 * fine), cover * .80);
      float gloss = mix(.80 - .12 * path - .22 * sealed, .36 + .1 * fine, slush);
      gloss = mix(gloss, .74, cover);
      ` : `
      // Water stands in long shallow dips and in the wheel paths, never in spots.
      float pool = clamp(.45 + .33 * sin(metres.x * .47 + 1.9 * sin(metres.y * .061)) * sin(metres.y * .117 + metres.x * .21)
        + .30 * path - .3 * shoulder, 0., 1.);
      pavement *= mix(1., mix(.66, .46, pool), roadFilm);
      float gloss = mix(.86 - .17 * path - .16 * sealed, mix(.42 + .05 * fine, .17, pool), roadFilm);
      `}
      diffuseColor.rgb = pavement;
    `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gloss, .06, 1.);');
  };
  return material;
}

// Scrolling chevrons laid flush with the deck: warm plates push, cool ones charge.
export function chevronPlate(path, { distance, lane = 0, kind = 'charge' }, half, clock) {
  const positions = [], uv = [], indices = [], rows = 8, length = 7;
  for (let i = 0; i <= rows; i++) {
    const d = distance - length * .4 + length * i / rows;
    for (const e of [-1, 1]) {
      positions.push(...path.point(d, lane + e * half, .03).toArray());
      uv.push(e, i / rows);
    }
    if (i < rows) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const dash = kind === 'dash';
  const material = new T.ShaderMaterial({
    side: T.DoubleSide, fog: true, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -14,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {
      base: { value: new T.Color(dash ? 0x3a1405 : 0x06302e) }, glow: { value: new T.Color(dash ? 0xff8a1f : 0x37f5cf) }
    }]),
    vertexShader: `
      varying vec2 plateUv;
      #include <fog_pars_vertex>
      void main() {
        plateUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float plateTime;
      uniform vec3 base, glow;
      varying vec2 plateUv;
      #include <fog_pars_fragment>
      void main() {
        float across = abs(plateUv.x), phase = plateUv.y * 3. + across * .95 - plateTime * 2.2;
        float soft = max(fwidth(phase), .02), wave = fract(phase);
        float chevron = smoothstep(0., soft, wave) * (1. - smoothstep(.46, .46 + soft, wave));
        float rim = smoothstep(.90, .94, across);
        float ends = smoothstep(0., .06, plateUv.y) * (1. - smoothstep(.94, 1., plateUv.y));
        gl_FragColor = vec4(mix(base, glow * (1.15 + .55 * plateUv.y), max(chevron * step(across, .86), rim) * ends), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  material.uniforms.plateTime = clock;
  return new T.Mesh(geometry, material);
}
