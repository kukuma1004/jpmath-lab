import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { AimGuide } from '../src/render/AimGuide';

describe('pooled aim guides', () => {
  it('keeps line, geometry, attributes and material stable through repeated aim changes and hiding', () => {
    const guide = new AimGuide();
    guide.setPaths([{ x: 0, z: 0 }, { x: .3, z: .4 }], []);
    const line = guide.children[0] as THREE.Line, geometry = line.geometry;
    const positions = geometry.getAttribute('position'), distances = geometry.getAttribute('lineDistance'), material = line.material;
    expect(distances.getX(1)).toBeCloseTo(.5, 6);
    const version = positions.version;
    guide.setPaths([{ x: 0, z: 0 }, { x: .3, z: .4 }], []);
    expect(positions.version).toBe(version);
    for (let i = 0; i < 500; i++) guide.setPaths([{ x: 0, z: 0 }, { x: .3 + i / 1000, z: .4 }], []);
    guide.setPaths([], []); expect(line.visible).toBe(false);
    guide.setPaths([{ x: 0, z: 0 }, { x: .4, z: .3 }], []);
    expect(guide.children).toHaveLength(1); expect(guide.children[0]).toBe(line);
    expect(line.geometry).toBe(geometry); expect(geometry.getAttribute('position')).toBe(positions);
    expect(geometry.getAttribute('lineDistance')).toBe(distances); expect(line.material).toBe(material);
    expect(geometry.drawRange.count).toBe(2); guide.dispose();
  });

  it('grows only for longer paths, hides unused paths and disposes shared materials once', () => {
    const guide = new AimGuide(), short = [{ x: 0, z: 0 }, { x: .5, z: 0 }];
    guide.setPaths([], [short, short]);
    expect(guide.children[0].visible).toBe(false);
    const secondary = guide.children[1] as THREE.Line, oldGeometry = secondary.geometry;
    let released = 0; oldGeometry.addEventListener('dispose', () => released++);
    guide.setPaths(short, [Array.from({ length: 40 }, (_, i) => ({ x: i / 50, z: 0 }))]);
    expect(released).toBe(1); expect(secondary.geometry).not.toBe(oldGeometry);
    expect(guide.children[2].visible).toBe(false);
    expect(secondary.geometry.drawRange.count).toBe(40);
    let materialDisposals = 0;
    (secondary.material as THREE.Material).addEventListener('dispose', () => materialDisposals++);
    guide.dispose(); expect(materialDisposals).toBe(1); expect(guide.children).toHaveLength(0);
  });
});
