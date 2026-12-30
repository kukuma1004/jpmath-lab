import * as THREE from 'three';
import type { Vec2 } from '../physics/types';

/** A flat, reusable stripe on the cloth: aim guides and the chalk trail a shot leaves behind. */
export class Ribbon extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  private readonly capacity: number;
  length = 0;
  constructor(color: number, private halfWidth: number, dash = 0, capacity = 700, y = .0022) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(capacity * 6), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('len', new THREE.BufferAttribute(new Float32Array(capacity * 4), 2).setUsage(THREE.DynamicDrawUsage));
    const index = new Uint16Array((capacity - 1) * 6);
    for (let i = 0; i < capacity - 1; i++) index.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
    g.setIndex(new THREE.BufferAttribute(index, 1)); g.setDrawRange(0, 0);
    super(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uColor: { value: new THREE.Color(color) }, uAlpha: { value: 1 }, uDash: { value: dash }, uTotal: { value: 1 }, uTail: { value: 0 }, uEnd: { value: 1 } },
      vertexShader: 'attribute vec2 len;varying vec2 vL;void main(){vL=len;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 uColor;uniform float uAlpha,uDash,uTotal,uTail,uEnd;varying vec2 vL;
      void main(){float a=uAlpha*smoothstep(1.,.55,abs(vL.y));
      if(uDash>0.){float k=mod(vL.x,uDash)/uDash;a*=smoothstep(.0,.08,k)*smoothstep(.62,.54,k);}
      a*=mix(1.,smoothstep(uTotal,uTotal*.45,vL.x),uEnd);
      if(uTail>0.)a*=smoothstep(uTotal-uTail,uTotal,vL.x);
      if(a<.01)discard;gl_FragColor=vec4(uColor,a);
      #include <colorspace_fragment>
      }`,
    }));
    this.capacity = capacity; this.position.y = y; this.frustumCulled = false; this.renderOrder = 2;
  }
  set alpha(v: number) { this.material.uniforms.uAlpha.value = v; this.visible = v > .01 && this.length > 0; }
  set color(v: number) { this.material.uniforms.uColor.value.setHex(v); }
  /** 0 = even stripe to the end, 1 = dissolves towards the end. */
  set fade(v: number) { this.material.uniforms.uEnd.value = v; }
  set tail(v: number) { this.material.uniforms.uTail.value = v; }
  setPath(points: readonly Vec2[], width = this.halfWidth) {
    const n = Math.min(points.length, this.capacity), p = this.geometry.getAttribute('position') as THREE.BufferAttribute, l = this.geometry.getAttribute('len') as THREE.BufferAttribute;
    let total = 0;
    for (let i = 0; i < n; i++) {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], q = points[i];
      if (i) total += Math.hypot(q.x - points[i - 1].x, q.z - points[i - 1].z);
      let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      p.setXYZ(i * 2, q.x - dz * width, 0, q.z + dx * width); p.setXYZ(i * 2 + 1, q.x + dz * width, 0, q.z - dx * width);
      l.setXY(i * 2, total, -1); l.setXY(i * 2 + 1, total, 1);
    }
    p.needsUpdate = l.needsUpdate = true; this.length = n > 1 ? total : 0;
    this.material.uniforms.uTotal.value = Math.max(.001, total);
    this.geometry.setDrawRange(0, Math.max(0, n - 1) * 6); this.visible = n > 1;
  }
  erase() { this.length = 0; this.geometry.setDrawRange(0, 0); this.visible = false; }
}
