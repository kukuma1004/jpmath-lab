import type { ContactPreview } from './ContactGuide';
import * as THREE from 'three';
import type { Vec2 } from '../physics/types';

interface GuidePath {
  line: THREE.Line;
  positions: THREE.BufferAttribute;
  distances: THREE.BufferAttribute;
  capacity: number;
}

/** Aim updates reuse GPU buffers and guide materials; growth only happens for longer paths. */
export class AimGuide extends THREE.Group {
  private readonly paths: GuidePath[] = [];
  private readonly primary = new THREE.LineDashedMaterial({ color: 0xffc85e, toneMapped: false, dashSize: .030, gapSize: .017, transparent: true, opacity: .96, depthWrite: false });
  private readonly secondary = new THREE.LineDashedMaterial({ color: 0xcbd6d2, dashSize: .025, gapSize: .025, transparent: true, opacity: .46, depthWrite: false });

  private ghost?: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly mint = new THREE.LineDashedMaterial({ color: 0x65eac1, toneMapped: false, dashSize: .024, gapSize: .016, transparent: true, opacity: .95, depthWrite: false });
  contactBallId: string | null = null;
  get ghostVisible() { return this.ghost?.visible ?? false; }

  setContact(start: Vec2, preview: ContactPreview, radius: number) {
    this.setPaths([start, preview.end], preview.objectPath.length ? [preview.objectPath] : []);
    this.contactBallId = preview.ballId;
    this.paths[0].line.position.y = radius - .005;
    if (!preview.ballId) return;
    if (preview.objectPath.length) {
      this.paths[1].line.material = this.mint;
      this.paths[1].line.position.y = radius - .005;
    }
    if (!this.ghost) {
      const disc = new THREE.RingGeometry(0, 1, 48, 8);
      const vertices = disc.getAttribute('position');
      const colors = new Float32Array(vertices.count * 4);
      for (let i = 0; i < vertices.count; i++) {
        const r = Math.hypot(vertices.getX(i), vertices.getY(i));
        colors.set([1, 1, 1, r > .85 ? 1 : .16], i * 4);
      }
      disc.setAttribute('color', new THREE.BufferAttribute(colors, 4));
      this.ghost = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({
        color: 0xffce76, vertexColors: true, transparent: true, toneMapped: false, depthWrite: false
      }));
      this.ghost.renderOrder = 1;
      this.ghost.rotation.x = -Math.PI / 2;
      this.add(this.ghost);
    }
    this.ghost.visible = true;
    this.ghost.position.set(preview.end.x, radius, preview.end.z);
    this.ghost.scale.setScalar(radius);
  }

  setPaths(points: readonly Vec2[], secondary: readonly (readonly Vec2[])[]): void {
    if (this.ghost) this.ghost.visible = false;
    this.contactBallId = null;
    if (this.paths[0]) this.paths[0].line.position.y = 0;
    if (this.paths[1]) {
      this.paths[1].line.position.y = 0;
      this.paths[1].line.material = this.secondary;
    }
    this.setPath(0, points);
    for (let i = 0; i < secondary.length; i++) this.setPath(i + 1, secondary[i]);
    for (let i = secondary.length + 1; i < this.paths.length; i++) this.paths[i].line.visible = false;
  }

  dispose(): void {
    for (const path of this.paths) path.line.geometry.dispose();
    this.ghost?.geometry.dispose(); this.ghost?.material.dispose(); this.mint.dispose();
    this.primary.dispose(); this.secondary.dispose();
    this.clear(); this.paths.length = 0;
  }

  private setPath(index: number, points: readonly Vec2[]): void {
    let path = this.paths[index];
    if (points.length < 2) {
      if (path) path.line.visible = false;
      return;
    }
    if (!path) {
      // Keep indices contiguous even when a secondary path arrives before a primary path.
      while (this.paths.length <= index) {
        const line = new THREE.Line(new THREE.BufferGeometry(), this.paths.length ? this.secondary : this.primary);
        line.frustumCulled = false; line.visible = false; this.add(line);
        this.paths.push({ line, positions: new THREE.BufferAttribute(new Float32Array(0), 3),
          distances: new THREE.BufferAttribute(new Float32Array(0), 1), capacity: 0 });
      }
      path = this.paths[index];
    }
    let changed = path.line.geometry.drawRange.count !== points.length;
    if (points.length > path.capacity) {
      path.capacity = Math.max(16, 2 ** Math.ceil(Math.log2(points.length)));
      path.positions = new THREE.BufferAttribute(new Float32Array(path.capacity * 3), 3).setUsage(THREE.DynamicDrawUsage);
      path.distances = new THREE.BufferAttribute(new Float32Array(path.capacity), 1).setUsage(THREE.DynamicDrawUsage);
      path.line.geometry.dispose();
      path.line.geometry = new THREE.BufferGeometry();
      path.line.geometry.setAttribute('position', path.positions);
      path.line.geometry.setAttribute('lineDistance', path.distances);
      changed = true;
    }
    let distance = 0;
    for (let i = 0; i < points.length; i++) {
      const point = points[i], x = Math.fround(point.x), z = Math.fround(point.z);
      if (i) distance += Math.hypot(point.x - points[i - 1].x, point.z - points[i - 1].z);
      const d = Math.fround(distance);
      if (path.positions.getX(i) !== x || path.positions.getZ(i) !== z || path.distances.getX(i) !== d) changed = true;
      path.positions.setXYZ(i, x, .005, z); path.distances.setX(i, d);
    }
    if (changed) {
      path.positions.needsUpdate = true; path.distances.needsUpdate = true;
      path.line.geometry.setDrawRange(0, points.length);
    }
    path.line.visible = true;
  }
}
