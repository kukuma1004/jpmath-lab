import type Phaser from 'phaser';
import type { Battle } from '../combat/battle';
import type { Chunk } from '../combat/types';
import { CELL, COLS } from '../config/constants';
import { Mat } from '../terrain/terrain';

type Mount = { x: number; y: number; graphic: Phaser.GameObjects.Graphics; rock?: Chunk };

/** Each ornamental fixture follows the timber cell that carries it during a collapse. */
export class MineFixtures {
  private mounts: Mount[] = [];

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer) {
    for (const x of [1207, 1556, 1102, 1650]) {
      const g = scene.add.graphics().setDepth(13);
      const y = 542;
      layer.add(g);
      this.mounts.push({ x, y, graphic: g });
      if (x === 1102 || x === 1650) {
        const side = x === 1102 ? 1 : -1;
        g.lineStyle(15, 0x37261f).lineBetween(side * 9, 48, side * 57, 2);
        g.lineStyle(10, 0x80502d).lineBetween(side * 9, 46, side * 57, 1);
        g.lineStyle(2, 0xc08a52).lineBetween(side * 11, 40, side * 50, 3);
        for (const [dx, dy] of [[12, 42], [49, 8]]) {
          g.fillStyle(0x362722).fillCircle(side * dx!, dy!, 3);
          g.fillStyle(0xe6b87c).fillCircle(side * dx! - .6, dy! - .8, 1.3);
        }
        continue;
      }
      g.lineStyle(2, 0x403025).lineBetween(0, 0, 0, 23);
      g.lineStyle(2, 0xc29155).strokeCircle(0, 26, 4);
      for (let r = 38; r >= 10; r -= 4) g.fillStyle(0xffa136, .025).fillCircle(0, 42, r);
      g.fillStyle(0x4b3226).fillTriangle(-12, 35, 0, 27, 12, 35);
      g.fillStyle(0xb6793a).fillRoundedRect(-9, 35, 18, 20, 4);
      g.fillStyle(0xffcc67).fillEllipse(0, 44, 13, 19);
      g.fillStyle(0xfff2c8).fillEllipse(0, 45, 6, 12);
      for (const dx of [-6, 6]) g.lineStyle(2, 0x6b4530).lineBetween(dx, 35, dx * .75, 54);
      g.fillStyle(0x634631).fillRoundedRect(-9, 53, 18, 4, 2);
    }
  }

  sync(b: Battle): void {
    for (const mount of this.mounts) {
      const { x, y, graphic } = mount;
      if (b.terrain.matAt(x, y) === Mat.Wood) {
        graphic.setPosition(x, y).setVisible(true);
        mount.rock = undefined;
        continue;
      }
      if (!mount.rock || !b.chunks.includes(mount.rock)) {
        const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
        mount.rock = b.chunks.find(c => cx >= c.minX && cx <= c.maxX && cy >= c.minY && cy <= c.maxY && c.cells.includes(cy * COLS + cx));
      }
      const chunk = mount.rock;
      graphic.setVisible(!!chunk);
      if (chunk) graphic.setPosition(x, y + chunk.dRow * CELL + Math.min(CELL, chunk.acc));
    }
  }
}
