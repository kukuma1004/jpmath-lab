import type Phaser from 'phaser';
import { hash2 } from '../utils/rng';

type Shape = 'haze' | 'halo' | 'reflections' | 'cascade';
type LightCue = readonly [
  shape: Shape, x: number, y: number, width: number, height: number,
  color: number, opacity: number, driftX?: number, driftY?: number, tilt?: number,
];

// Coordinates follow the illustrated plates when the camera pans or crops them.
// Each list is ordered by prominence so phones can use fewer sprites.
const LIGHT: Record<string, readonly LightCue[]> = {
  windgate: [
    ['haze', .31, .45, .50, .055, 0xe0f4ee, .45, .064, .008, -.08],
    ['haze', .71, .50, .57, .080, 0xc7eeeb, .42, .072, .009, .07],
    ['haze', .46, .68, .74, .117, 0xb5dce4, .44, .049, .01, -.05],
    ['haze', .74, .30, .41, .039, 0xfff4c9, .31, .039, .005, -.12],
    ['halo', .19, .18, .31, .26, 0xffe6a7, .27],
  ],
  underworld: [
    ['reflections', .739, .467, .175, .147, 0xff9654, .60, .005, .002],
    ['reflections', .261, .515, .116, .091, 0xffc26d, .62, .004, .002],
    ['reflections', .563, .488, .090, .074, 0xffce69, .54, .004, .002],
    ['halo', .741, .323, .108, .116, 0xffa142, .25],
    ['haze', .487, .377, .68, .087, 0xad8de0, .25, .017, .003],
    ['reflections', .370, .448, .062, .043, 0xffc878, .50, .003],
    ['reflections', .878, .451, .064, .043, 0xffc66c, .48, .003],
    ['cascade', .584, .354, .019, .046, 0xcae8ff, .23, 0, .005],
    ['cascade', .335, .334, .027, .073, 0xbba4f0, .26, 0, .006],
    ['halo', .364, .175, .049, .088, 0x72cfff, .29, 0, .005],
  ],
  quarry: [
    ['haze', .545, .443, .37, .085, 0xffecc1, .29, .025, .005, -.13],
    ['haze', .827, .361, .27, .10, 0xffe5ad, .27, .021, .004, -.16],
    ['haze', .603, .545, .70, .14, 0x9dd9f2, .36, .034, .010, -.061],
    ['haze', .312, .588, .51, .129, 0xcbe7fa, .30, .025, .008, .10],
    ['halo', .136, .204, .27, .29, 0xffdd9d, .24],
    ['haze', .172, .407, .25, .089, 0xb8e3f1, .29, .026, .003, -.09],
    ['haze', .695, .705, .61, .17, 0x7bacd4, .36, .027, .008],
  ],
  bridge: [
    ['haze', .253, .436, .56, .129, 0xaab2ee, .39, .023, .006, .20],
    ['haze', .728, .466, .50, .098, 0xb6afed, .33, .025, .008, -.17],
    ['haze', .595, .595, .87, .14, 0x97a0e1, .34, .028, .008, -.07],
    ['halo', .812, .072, .27, .23, 0xffad62, .27],
    ['halo', .615, .171, .036, .048, 0xffc671, .31],
    ['halo', .767, .171, .036, .048, 0xffbd66, .26],
    ['reflections', .682, .350, .041, .048, 0xffd7a1, .27, .001, .001, -.19],
  ],
  windrift: [
    ['haze', .340, .413, .50, .053, 0xbbd2ed, .43, .054, .007, .11],
    ['haze', .685, .487, .63, .073, 0xb1c8eb, .45, .061, .012, -.12],
    ['haze', .380, .601, .66, .075, 0x91afce, .43, .080, .009, .06],
    ['haze', .681, .283, .39, .031, 0xffe5d4, .41, .040, .010, -.14],
    ['halo', .268, .264, .28, .20, 0xffd186, .29],
    ['haze', .627, .700, .68, .077, 0xb6c9e3, .29, .039, .006, -.076],
  ],
  sanseong: [
    ['halo', .768, .362, .073, .105, 0xffb55d, .44],
    ['haze', .636, .506, .63, .085, 0xa6a7e0, .35, .017, .007, -.13],
    ['halo', .502, .302, .042, .046, 0xffba6b, .41],
    ['haze', .242, .477, .42, .102, 0xbc9dd6, .32, .021, .007, -.10],
    ['halo', .805, .109, .22, .24, 0xffdb99, .15],
    ['halo', .135, .389, .044, .047, 0xffbb66, .35],
    ['halo', .894, .355, .041, .040, 0xffb95b, .27],
  ],
  baekdu: [
    ['halo', .182, .282, .18, .17, 0xff6f34, .55, .003, .008],
    ['halo', .237, .378, .15, .12, 0xff8540, .34, .004, .007],
    ['haze', .195, .212, .30, .151, 0xb66780, .35, .022, .023, -.68],
    ['halo', .394, .444, .13, .118, 0xff7434, .38, .005, .004],
    ['haze', .617, .499, .63, .11, 0xd59cb5, .31, .037, .012, -.03],
    ['reflections', .714, .335, .15, .036, 0xffd4a2, .38, .003],
    ['haze', .259, .536, .53, .10, 0x9482b4, .36, .035, .011, .11],
    ['halo', .143, .198, .21, .15, 0xfba08a, .22, .015, .019],
  ],
  forest: [
    ['halo', .658, .381, .087, .126, 0x49d9fe, .49, .002, .007],
    ['halo', .383, .411, .067, .086, 0x64cfff, .48, .002, .004],
    ['haze', .502, .477, .76, .100, 0x72a9e7, .40, .022, .008, .026],
    ['halo', .535, .421, .069, .076, 0xffbf60, .33, .001, .005],
    ['halo', .943, .409, .079, .105, 0x67dbff, .45, .002, .005],
    ['halo', .055, .279, .068, .089, 0x61d7ff, .39, .002, .006],
    ['halo', .891, .346, .055, .081, 0xffc965, .36, .001, .004],
  ],
  cloud: [
    ['cascade', .598, .379, .040, .105, 0xe4faff, .56, .001, .009, .13],
    ['haze', .559, .447, .60, .16, 0xfff8e4, .53, .027, .008, .04],
    ['cascade', .899, .332, .023, .076, 0xe3f6ff, .40, 0, .007, -.07],
    ['haze', .232, .545, .61, .146, 0xe5f7ff, .43, .028, .011, -.08],
    ['halo', .129, .050, .27, .30, 0xffe5ad, .27],
    ['cascade', .469, .335, .020, .048, 0xe5f6ff, .42, 0, .006],
    ['haze', .821, .643, .57, .12, 0xc8e7ff, .44, .031, .012, .02],
  ],
  meadow: [
    ['haze', .311, .652, .56, .082, 0xfff1bd, .38, .031, .005, -.055],
    ['haze', .622, .724, .64, .080, 0xffefb2, .40, .039, .005, -.11],
    ['haze', .552, .561, .83, .059, 0xe5f4e5, .30, .023, .004, -.02],
    ['haze', .237, .826, .54, .101, 0xdbdc86, .35, .032, .006, -.07],
    ['halo', .145, .208, .43, .41, 0xfff1c5, .19],
    ['haze', .810, .889, .64, .113, 0xf2e6a5, .34, .029, .006, -.08],
  ],
};

const FRAME_W = 128, FRAME_H = 64;
const SHAPES: readonly Shape[] = ['haze', 'halo', 'reflections', 'cascade'];
const ATLAS = 'landscape-atmosphere';

function makeAtlas(scene: Phaser.Scene): void {
  if (scene.textures.exists(ATLAS)) return;
  const atlas = scene.textures.createCanvas(ATLAS, FRAME_W * 2, FRAME_H * 2)!;
  const ctx = atlas.context;
  for (const [index, shape] of SHAPES.entries()) {
    const x = index % 2 * FRAME_W, y = Math.floor(index / 2) * FRAME_H;
    // Leave a pixel between atlas frames for linear sampling.
    atlas.add(shape, 0, x + 1, y + 1, FRAME_W - 2, FRAME_H - 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(1, 1, FRAME_W - 2, FRAME_H - 2);
    ctx.clip();
    if (shape === 'haze') {
      for (let i = 0; i < 13; i++) {
        glow(ctx, 12 + i * 8.6, 32 + Math.sin(i * .86) * 8 + (hash2(i, 1) - .5) * 7,
          17 + hash2(i, 2) * 14, 8 + hash2(i, 3) * 12, .26 + .16 * Math.sin(i / 12 * Math.PI));
      }
    } else if (shape === 'halo') {
      glow(ctx, 64, 32, 62, 30, .92);
    } else {
      if (shape === 'cascade') {
        ctx.translate(FRAME_W, 0);
        ctx.rotate(Math.PI / 2);
        ctx.scale(FRAME_H / FRAME_W, FRAME_W / FRAME_H);
      }
      for (let i = 0; i < 32; i++) {
        const depth = hash2(i, 1, 6);
        const half = 7 + depth * 32;
        const sx = 64 + (hash2(i, 2, 7) - .5) * half * 2.2;
        const sy = 3 + depth * 55;
        const width = 1.5 + hash2(i, 3, 8) * (12 + depth * 16);
        glow(ctx, sx, sy, width, .8 + depth * 1.1, (.51 - depth * .23) * (shape === 'cascade' ? .87 : 1));
      }
    }
    ctx.restore();
  }
  atlas.refresh();
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fade.addColorStop(0, `rgba(255,255,255,${alpha})`);
  fade.addColorStop(.36, `rgba(255,255,255,${alpha * .48})`);
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export class LandscapeAtmosphere {
  private marks: { image: Phaser.GameObjects.Image; cue: LightCue; phase: number }[] = [];

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, mapId: string, sparse: boolean) {
    const cues = LIGHT[mapId];
    if (!cues) return;
    makeAtlas(scene);
    for (const [index, cue] of cues.slice(0, sparse ? 5 : cues.length).entries()) {
      const [shape, , , , , color, , , , tilt = 0] = cue;
      const image = scene.add.image(0, 0, ATLAS, shape).setTint(color).setRotation(tilt);
      layer.add(image);
      this.marks.push({ image, cue, phase: hash2(index, 29, 19) * 6.28 });
    }
  }

  update(x: number, y: number, w: number, h: number, t: number): void {
    for (const { image, cue, phase } of this.marks) {
      const [shape, u, v, width, height, , alpha, driftX = 0, driftY = 0] = cue;
      const speed = shape === 'reflections' ? 1.45 : shape === 'cascade' ? 3.2 : shape === 'halo' ? .90 : .28;
      const wave = Math.sin(t * speed + phase);
      image.setPosition(x + w * (u + wave * driftX), y + h * (v + Math.cos(t * speed + phase) * driftY));
      image.setDisplaySize(w * width * (1 + wave * .045), h * height);
      image.setAlpha(alpha * (.78 + wave * .22));
    }
  }

  destroy(): void {
    for (const { image } of this.marks) image.destroy();
    this.marks.length = 0;
  }
}
