import * as T from './vendor/three.module.min.js';

// Colour finish per course theme. Values act after tone mapping, in linear light.
const looks = {
  sunset: { gain: [1.035, .995, .965], lift: [.000, .001, .006], saturation: 1.12, contrast: 1.07, bloom: .20 },
  summit: { gain: [1.14, 1.07, 1.02], lift: [.003, .003, .005], saturation: 1.08, contrast: 1.05, bloom: .16 },
  metro: { gain: [1.0, .995, 1.03], lift: [.000, .001, .006], saturation: 1.12, contrast: 1.05, bloom: .24 },
  frost: { gain: [.99, 1.0, 1.025], lift: [.000, .001, .004], saturation: 1.10, contrast: 1.08, bloom: .12 },
  redrock: { gain: [1.035, 1.0, .96], lift: [.001, .000, .004], saturation: 1.10, contrast: 1.07, bloom: .13 },
  windway: { gain: [1.015, 1.0, 1.0], lift: [.000, .001, .004], saturation: 1.14, contrast: 1.07, bloom: .14 },
  foundry: { gain: [1.025, 1.0, .975], lift: [.001, .001, .004], saturation: 1.10, contrast: 1.07, bloom: .15 }
};

const fullscreen = `
  varying vec2 screenUv;
  void main() {
    screenUv = uv;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

// The whole game goes through one HDR target, from the garage to the results.
// Switching between the canvas and a target mid-race would change the output
// colour space of every material, and three.js would recompile all of them.
export function createDrivePresentation(renderer, cinematic) {
  const active = cinematic && renderer.extensions.has('EXT_color_buffer_float');
  const drawingSize = new T.Vector2();
  const focus = new T.Vector2(.5, .56);
  const hero = new T.Vector2(.5, .28);
  const uniforms = {
    frameColor: { value: null }, bloomColor: { value: null },
    focus: { value: focus }, hero: { value: hero }, aspect: { value: 1 },
    rush: { value: 0 }, thrust: { value: 0 }, clock: { value: 0 }, streakTint: { value: new T.Color(1, 1, 1) }, bloom: { value: .15 }, vignette: { value: .2 },
    gain: { value: new T.Vector3(1, 1, 1) }, lift: { value: new T.Vector3() },
    saturation: { value: 1 }, contrast: { value: 1 }
  };
  let target, composite, camera, screen, down, up, rush = 0, detail = 1;
  const mips = [];
  const white = new T.Color(1, 1, 1);

  function pass(fragmentShader, values, blending = T.NoBlending) {
    return new T.ShaderMaterial({ uniforms: values, vertexShader: fullscreen, fragmentShader,
      depthTest: false, depthWrite: false, blending, toneMapped: blending === T.NoBlending });
  }
  function build() {
    target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 });
    uniforms.frameColor.value = target.texture;
    for (let i = 0; i < 5; i++) {
      mips.push(new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false }));
    }
    uniforms.bloomColor.value = mips[0].texture;
    down = pass(`
      varying vec2 screenUv;
      uniform sampler2D source;
      uniform vec2 texel;
      uniform float first;
      vec3 tap(vec2 offset) {
        vec3 c = min(texture2D(source, screenUv + offset * texel).rgb, vec3(24.));
        if (first < .5) return c;
        // Keep the glow on lamps, sun glints and exhausts; daylight surfaces stay crisp.
        float peak = max(c.r, max(c.g, c.b));
        c *= smoothstep(.72, 1.9, peak);
        return c / (1. + .22 * peak);
      }
      void main() {
        vec3 c = tap(vec2(0.)) * .25;
        c += (tap(vec2(-1.,-1.)) + tap(vec2(1.,-1.)) + tap(vec2(-1.,1.)) + tap(vec2(1.,1.))) * .125;
        c += (tap(vec2(-2.,0.)) + tap(vec2(2.,0.)) + tap(vec2(0.,-2.)) + tap(vec2(0.,2.))) * .0625;
        gl_FragColor = vec4(c, 1.);
      }
    `, { source: { value: null }, texel: { value: new T.Vector2() }, first: { value: 0 } });
    down.toneMapped = false;
    up = pass(`
      varying vec2 screenUv;
      uniform sampler2D source;
      uniform vec2 texel;
      uniform float weight;
      vec3 tap(float x, float y) { return texture2D(source, screenUv + vec2(x, y) * texel).rgb; }
      void main() {
        vec3 c = tap(0.,0.) * .25;
        c += (tap(-1.,0.) + tap(1.,0.) + tap(0.,-1.) + tap(0.,1.)) * .125;
        c += (tap(-1.,-1.) + tap(1.,-1.) + tap(-1.,1.) + tap(1.,1.)) * .0625;
        gl_FragColor = vec4(c * weight, 1.);
      }
    `, { source: { value: null }, texel: { value: new T.Vector2() }, weight: { value: 1 } }, T.AdditiveBlending);
    up.transparent = true;
    composite = pass(`
      varying vec2 screenUv;
      uniform sampler2D frameColor, bloomColor;
      uniform vec2 focus, hero;
      uniform vec3 gain, lift;
      uniform vec3 streakTint;
      uniform float rush, thrust, clock, aspect, bloom, vignette, saturation, contrast;

      // Speed lines stay on the periphery and leave the road ahead clear.
      vec3 streaks(vec2 uv) {
        vec2 p = (uv - vec2(.5, .60)) * vec2(aspect, 1.);
        float r = length(p);
        float turn = atan(p.y, p.x) * 11.777;
        vec3 light = vec3(0.);
        for (int layer = 0; layer < 2; layer++) {
          float spoke = turn * (layer == 0 ? 1. : 1.62) + float(layer) * 7.3;
          float id = mod(floor(spoke), layer == 0 ? 74. : 120.) + float(layer) * 91.;
          float seed = fract(sin(id * 12.9898) * 43758.5453);
          float other = fract(seed * 57.31);
          float run = fract(seed + clock * (1.25 + other * .95));
          float center = mix(.56, 1.22, run);
          float reach = .07 + .16 * run + .05 * other;
          float along = max(0., 1. - abs(r - center) / reach);
          float width = .05 + .13 * other;
          float across = abs(fract(spoke) - .5);
          light += streakTint * along * along * (1. - smoothstep(width * .3, width, across))
            * step(.42, fract(seed * 7.7)) * sin(run * 3.14159);
        }
        return light * smoothstep(.40, .74, r);
      }

      void main() {
        vec2 uv = screenUv;
        vec3 color = texture2D(frameColor, uv).rgb;
        vec2 ray = uv - focus;
        float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        if (rush > .004) {
          vec2 fromHero = (uv - hero - vec2(0.,.042)) * vec2(aspect,1.);
          float protectCar = smoothstep(.96,1.62,length(fromHero / vec2(.218,.168)));
          float periphery = smoothstep(.12,.66,length(ray * vec2(1.18,1.)));
          // Distant sky and cables were repeating as distinct ghost images.
          // Shorten their shutter and stagger taps within each pixel's trail.
          float nearRoad = 1. - smoothstep(focus.y-.27, focus.y+.10, uv.y);
          vec2 sweep = ray * rush * protectCar * (.24 + .76*periphery) * mix(.015,.115,nearRoad);
          if (rush * protectCar * periphery > .001) {
            vec3 smear = vec3(0.);
            for (int i = 0; i < 6; i++) {
              float t = (float(i) + noise) / 6.;
              smear += texture2D(frameColor,uv-sweep*t).rgb * (1.5 - (float(i)+.5)/6.);
            }
            smear /= 6.;
            color = mix(color,smear,periphery*protectCar*min(1.,rush*1.65)*.79);
          }
        }
        color += texture2D(bloomColor, uv).rgb * bloom;
        if (thrust > .01) color += streaks(uv) * thrust * .62;
        vec2 corner = (uv - .5) * vec2(1.06, .94);
        color *= 1. - vignette * smoothstep(.10, .62, dot(corner, corner) * 1.55);
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        vec3 graded = gl_FragColor.rgb * gain + lift;
        float grey = dot(graded, vec3(.2126,.7152,.0722));
        graded = max(mix(vec3(grey), graded, saturation), 0.);
        graded = .18 * pow(graded / .18, vec3(contrast));
        gl_FragColor.rgb = clamp(graded, 0., 1.);
        #include <colorspace_fragment>
        // One step of noise hides banding in the evening skies.
        gl_FragColor.rgb += (noise - .5) / 255.;
      }
    `, uniforms);
    screen = new T.Mesh(new T.PlaneGeometry(2,2), composite);
    screen.frustumCulled = false;
    const holder = new T.Scene();
    holder.add(screen);
    camera = new T.Camera();
    screen.userData.holder = holder;
  }

  function fit() {
    if (!target) build();
    renderer.getDrawingBufferSize(drawingSize);
    const { x: width, y: height } = drawingSize;
    const samples = Math.min(detail < .9 ? 2 : 4, renderer.capabilities.maxSamples);
    if (target.samples !== samples) {
      target.samples = samples;
      target.dispose();
    }
    if (target.width === width && target.height === height) return;
    target.setSize(width, height);
    // The glow does not need sharp input. Start from half size and stay cheap.
    mips.forEach((mip, i) => mip.setSize(Math.max(2, width >> (i + 1)), Math.max(2, height >> (i + 1))));
  }
  function blit(material, output) {
    screen.material = material;
    renderer.setRenderTarget(output);
    renderer.render(screen.userData.holder, camera);
  }
  function glow() {
    const clear = renderer.autoClear;
    let source = target;
    down.uniforms.first.value = 1;
    for (const mip of mips) {
      down.uniforms.source.value = source.texture;
      down.uniforms.texel.value.set(1 / source.width, 1 / source.height);
      blit(down, mip);
      down.uniforms.first.value = 0;
      source = mip;
    }
    renderer.autoClear = false;
    try {
      for (let i = mips.length - 1; i > 0; i--) {
        up.uniforms.source.value = mips[i].texture;
        up.uniforms.texel.value.set(1 / mips[i].width, 1 / mips[i].height);
        up.uniforms.weight.value = .92;
        blit(up, mips[i - 1]);
      }
    } finally {
      renderer.autoClear = clear;
    }
  }

  return {
    active,
    // Target that scene materials must be compiled for.
    get target() {
      if (!active) return null;
      fit();
      return target;
    },
    // 1 is full detail; lower values follow the adaptive resolution.
    setDetail(value) { detail = value; },
    setLook(theme) {
      const look = looks[theme] || looks.sunset;
      uniforms.gain.value.fromArray(look.gain);
      uniforms.lift.value.fromArray(look.lift);
      uniforms.saturation.value = look.saturation;
      uniforms.contrast.value = look.contrast;
      uniforms.bloom.value = look.bloom;
    },
    // Draws one frame that never reaches the canvas, to finish driver work early.
    rehearse(scene, view) {
      if (!active) {
        renderer.render(scene, view);
        return;
      }
      fit();
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, view);
        glow();
      } finally {
        renderer.setRenderTarget(null);
      }
      screen.material = composite;
      renderer.compile(screen.userData.holder, camera);
    },
    draw(scene, view, { source, ahead, tint = 0xffffff, speed = 0, boosting = false, drifting = false, moving = false, dt = 0 }) {
      if (!active) {
        renderer.render(scene, view);
        return;
      }
      fit();
      const pace = T.MathUtils.smoothstep(speed, 23, 64);
      const desired = moving ? Math.min(.94, pace * .51 + (boosting ? .52 : drifting ? .16 : 0)) : 0;
      if (!moving) rush = 0;
      else if (dt > 0) rush = T.MathUtils.damp(rush, desired, boosting ? 14 : 8, dt);
      else rush = desired;
      uniforms.thrust.value = moving ? T.MathUtils.damp(uniforms.thrust.value, boosting ? 1 : 0, boosting ? 11 : 7, dt) : 0;
      uniforms.clock.value = (uniforms.clock.value + dt) % 600;
      uniforms.streakTint.value.setHex(tint).lerp(white, .55);
      uniforms.aspect.value = view.aspect;
      uniforms.rush.value = rush;
      uniforms.vignette.value = .26 + rush * .16;
      if (moving) {
        focus.set(T.MathUtils.clamp(.5 + ahead.x * .39,.24,.76), T.MathUtils.clamp(.54 + ahead.y * .25,.43,.64));
        hero.set(.5 + source.x * .5,.5 + source.y * .5);
      }
      try {
        renderer.setRenderTarget(target);
        renderer.render(scene, view);
        glow();
      } finally {
        renderer.setRenderTarget(null);
      }
      blit(composite, null);
    }
  };
}
