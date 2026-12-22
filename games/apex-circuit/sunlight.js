import * as T from './vendor/three.module.min.js';

// Nine weighted taps give a smooth penumbra for about half the texture reads of
// the stock 17-tap filter. The edge of the shadow box fades out, because the box
// now travels with the player.
const chunk = T.ShaderChunk.shadowmap_pars_fragment;
const head = chunk.indexOf('#if defined( SHADOWMAP_TYPE_PCF )');
const tail = chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
if (head > 0 && tail > head) {
  T.ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, head) + `#if defined( SHADOWMAP_TYPE_PCF )
      vec2 grid = shadowCoord.xy * shadowMapSize;
      vec2 cell = floor(grid), f = grid - cell;
      vec2 texel = 1. / shadowMapSize;
      vec2 mid = (cell + .5) * texel;
      #define SUN_TAP(x, y) texture2DCompare(shadowMap, mid + vec2(x, y) * texel, shadowCoord.z)
      shadow = (1.-f.y) * ((1.-f.x)*SUN_TAP(-1.,-1.) + SUN_TAP(0.,-1.) + f.x*SUN_TAP(1.,-1.))
        + (1.-f.x)*SUN_TAP(-1.,0.) + SUN_TAP(0.,0.) + f.x*SUN_TAP(1.,0.)
        + f.y * ((1.-f.x)*SUN_TAP(-1.,1.) + SUN_TAP(0.,1.) + f.x*SUN_TAP(1.,1.));
      shadow *= .25;
      vec2 rim = abs(shadowCoord.xy * 2. - 1.);
      shadow = mix(shadow, 1., smoothstep(.80, .98, max(rim.x, rim.y)));
    ` + chunk.slice(tail);
}

// Keeps the sun's shadow box around the player and re-draws it only when needed.
export function followSun(sun, { size, radius }) {
  const offset = sun.position.clone().sub(sun.target.position).normalize().multiplyScalar(170);
  const depth = offset.clone().normalize();
  const right = new T.Vector3(0, 1, 0).cross(depth).normalize();
  const up = depth.clone().cross(right);
  const center = new T.Vector3(), drawn = new T.Vector3(Infinity, 0, 0);
  const texel = radius * 2 / size;
  const { shadow } = sun;
  shadow.mapSize.set(size, size);
  Object.assign(shadow.camera, { left: -radius, right: radius, top: radius, bottom: -radius, near: 5, far: 360 });
  shadow.camera.updateProjectionMatrix();
  shadow.bias = -.00012;
  shadow.normalBias = texel * .9;
  shadow.autoUpdate = false;
  return {
    // `stride` is how far the player may travel before the map is drawn again.
    // Zero draws every frame, which moving cars need.
    update(renderer, x, y, z, stride, force = false) {
      center.set(x, y, z);
      if (!force && stride > 0 && center.distanceToSquared(drawn) < stride * stride) return;
      drawn.copy(center);
      // Snap to whole texels so still objects keep a still outline.
      const u = Math.round(center.dot(right) / texel) * texel;
      const v = Math.round(center.dot(up) / texel) * texel;
      center.copy(depth).multiplyScalar(drawn.dot(depth)).addScaledVector(right, u).addScaledVector(up, v);
      sun.target.position.copy(center);
      sun.position.copy(center).add(offset);
      sun.target.updateMatrixWorld();
      sun.updateMatrixWorld();
      shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true;
    }
  };
}
