import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { SceneManager } from '../src/render/SceneManager';

describe('table orientation follows the viewport', () => {
  it('keeps portrait azimuth through panel resizes, refits distance, and rotates only with the viewport', () => {
    vi.stubGlobal('devicePixelRatio', 1);
    try {
      const viewport = { innerWidth: 390, innerHeight: 844 };
      // Exercise camera layout without creating a WebGL context in the unit runner.
      const scene = Object.create(SceneManager.prototype) as SceneManager;
      Object.assign(scene, { canvas: { ownerDocument: { defaultView: viewport } },
        renderer: { setPixelRatio() {}, setSize() {} }, camera: new THREE.PerspectiveCamera(39, 1, .025, 35),
        quality: 'low', mode: 'top', table: { width: 2.84, height: 1.42 },
        orbitAzimuth: 0, orbitElevation: 0, zoomFactor: 1,
        desiredPosition: new THREE.Vector3(), desiredTarget: new THREE.Vector3() });
      const probe = scene as unknown as { computeCamera(): void; desiredPosition: THREE.Vector3 };
      scene.resize(390, 750); probe.computeCamera();
      const firstDistance = probe.desiredPosition.length();
      expect(probe.desiredPosition.x).toBeGreaterThan(0); expect(Math.abs(probe.desiredPosition.z)).toBeLessThan(1e-12);
      scene.resize(390, 280); probe.computeCamera();
      expect(probe.desiredPosition.x).toBeGreaterThan(0); expect(Math.abs(probe.desiredPosition.z)).toBeLessThan(1e-12);
      expect(probe.desiredPosition.length()).not.toBe(firstDistance);
      viewport.innerWidth = 844; viewport.innerHeight = 390;
      scene.resize(844, 200); probe.computeCamera();
      expect(Math.abs(probe.desiredPosition.x)).toBeLessThan(1e-12); expect(probe.desiredPosition.z).toBeGreaterThan(0);
      scene.orbit(25, 0); scene.zoom(100); probe.computeCamera();
      expect(probe.desiredPosition.x).toBeGreaterThan(0);
    } finally { vi.unstubAllGlobals(); }
  });
});
