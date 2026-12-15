import * as T from './vendor/three.module.min.js';

export function createDrivePresentation(renderer) {
  const supported = renderer.extensions.has('EXT_color_buffer_float');
  const drawingSize = new T.Vector2();
  const focus = new T.Vector2(.5, .56);
  const hero = new T.Vector2(.5, .28);
  const uniforms = {
    frameColor: { value: null }, pixel: { value: new T.Vector2() },
    focus: { value: focus }, hero: { value: hero }, aspect: { value: 1 },
    rush: { value: 0 }, glow: { value: 0 }
  };
  let target, composite, camera, rush = 0;

  function buildPass() {
    target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
    // The main pass still draws the scene once. Resolve its edges before the
    // blur so nearby car panels and the steering reference stay crisp.
    target.samples = Math.min(2, renderer.capabilities.maxSamples);
    uniforms.frameColor.value = target.texture;
    const material = new T.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false,
      vertexShader: `
        varying vec2 screenUv;
        void main() {
          screenUv = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }
      `,
      fragmentShader: `
        varying vec2 screenUv;
        uniform sampler2D frameColor;
        uniform vec2 pixel, focus, hero;
        uniform float rush, glow, aspect;

        vec3 highlights(vec2 uv) {
          vec3 color = texture2D(frameColor, uv).rgb;
          float peak = max(color.r,max(color.g,color.b));
          return min(color,vec3(4.)) * smoothstep(.65,1.85,peak);
        }

        void main() {
          vec2 uv = screenUv;
          vec3 color = texture2D(frameColor, uv).rgb;
          vec2 ray = uv - focus;
          vec2 fromHero = (uv - hero - vec2(0.,.042)) * vec2(aspect,1.);
          float protectCar = smoothstep(.96,1.62,length(fromHero / vec2(.218,.168)));
          float periphery = smoothstep(.12,.66,length(ray * vec2(1.18,1.)));
          // Distant sky and cables were repeating as distinct ghost images.
          // Shorten their shutter and stagger taps within each pixel's trail.
          float nearRoad = 1. - smoothstep(focus.y-.27, focus.y+.10, uv.y);
          vec2 sweep = ray * rush * protectCar * (.24 + .76*periphery) * mix(.015,.115,nearRoad);
          if (rush * protectCar * periphery > .001) {
            float jitter = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
            vec3 smear = vec3(0.);
            for (int i = 0; i < 6; i++) {
              float t = (float(i) + jitter) / 6.;
              smear += texture2D(frameColor,uv-sweep*t).rgb * (1.5 - (float(i)+.5)/6.);
            }
            smear /= 6.;
            color = mix(color,smear,periphery*protectCar*min(1.,rush*1.65)*.79);
          }
          // Wide cyan and amber light sources shed a soft halo around their
          // HDR cores. The HUD sits above this pass in the DOM.
          if (glow > 0.) {
            vec2 radius = pixel*clamp(4. + .30/pixel.y/100.,4.,9.);
            vec3 halo = highlights(uv+radius*vec2(-1.,-.26)) + highlights(uv+radius*vec2(1.,.26));
            halo += highlights(uv+radius*vec2(.37,-1.)) + highlights(uv+radius*vec2(-.37,1.));
            color += halo * glow;
          }
          gl_FragColor = vec4(color,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    composite = new T.Scene();
    const screen = new T.Mesh(new T.PlaneGeometry(2,2), material);
    screen.frustumCulled = false;
    composite.add(screen);
    camera = new T.Camera();
  }

  return function draw(scene, view, source, roadAhead, speed, boosting, drifting, enabled, sunset, dt) {
    const pace = T.MathUtils.smoothstep(speed, 23, 64);
    const desired = enabled ? Math.min(.94, pace * .51 + (boosting ? .52 : drifting ? .16 : 0)) : 0;
    if (!enabled) rush = 0;
    else if (dt > 0) rush = T.MathUtils.damp(rush, desired, boosting ? 14 : 8, dt);
    else rush = desired;

    // Leave low-speed views, smaller screens and reduced-motion views on the
    // regular renderer. Resolution scaling also applies to the offscreen pass.
    if (!supported || !enabled || (rush < .025 && !sunset)) {
      renderer.render(scene, view);
      return;
    }
    if (!target) buildPass();
    renderer.getDrawingBufferSize(drawingSize);
    if (target.width !== drawingSize.x || target.height !== drawingSize.y) target.setSize(drawingSize.x, drawingSize.y);
    uniforms.pixel.value.set(1 / target.width, 1 / target.height);
    uniforms.aspect.value = view.aspect;
    uniforms.rush.value = rush;
    uniforms.glow.value = sunset ? .063 : .031;
    focus.set(T.MathUtils.clamp(.5 + roadAhead.x * .39,.24,.76), T.MathUtils.clamp(.54 + roadAhead.y * .25,.43,.64));
    hero.set(.5 + source.x * .5,.5 + source.y * .5);
    renderer.setRenderTarget(target);
    try {
      renderer.render(scene, view);
    } finally {
      renderer.setRenderTarget(null);
    }
    renderer.render(composite, camera);
  };
}
