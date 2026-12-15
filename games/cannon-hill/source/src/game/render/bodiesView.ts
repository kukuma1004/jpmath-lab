import Phaser from 'phaser';
import { PROJECTILE_TEX } from '../art/textures';
import { CELL } from '../config/constants';
import type { Battle } from '../combat/battle';
import { weapon, type WeaponDef } from '../data/weapons';
import type { TerrainPainter } from './terrainPainter';

interface PView {
  img: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  wake: Phaser.GameObjects.Image;
  /** 밝은 하늘(구름 궁궐 등)에서도 포탄이 보이도록 깔아 두는 어두운 그늘 */
  shade?: Phaser.GameObjects.Image;
  trail?: Phaser.GameObjects.Particles.ParticleEmitter;
  /** A short, velocity-driven history keeps fast shots readable between frames. */
  history: Array<{ x: number; y: number }>;
  seen: boolean;
}

let uid = 0;

/** 포탄·떨어지는 덩어리·낙석의 화면 표현. 시뮬레이션 목록과 id로 맞춘다. */
export class BodiesView {
  proj = new Map<number, PView>();
  private chunks = new Map<number, { img: Phaser.GameObjects.Image; key: string; seen: boolean }>();
  private boulders = new Map<number, { img: Phaser.GameObjects.Image; seen: boolean }>();
  private cloudFx: Phaser.GameObjects.Graphics;
  private trailFx: Phaser.GameObjects.Graphics;
  private cloudLabels = new Map<number, Phaser.GameObjects.Text>();
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private readonly trailEnabled: boolean;
  onProjectileGone: (id: number) => void = () => {};

  constructor(private scene: Phaser.Scene, private layer: Phaser.GameObjects.Layer, private painter: TerrainPainter, private quality: number) {
    this.trailEnabled = !this.reducedMotion && quality >= .62;
    this.cloudFx = scene.add.graphics().setDepth(24);
    this.trailFx = scene.add.graphics().setDepth(28).setVisible(this.trailEnabled);
    layer.add([this.cloudFx, this.trailFx]);
  }

  /** Weapon families use form and motion as well as colour, so trails remain
   * distinct against both bright daytime plates and violet night ranges. */
  private trailPalette(look: WeaponDef['look']): [number, number, number] {
    switch (look) {
      case 'arrow': return [0x2b6fa8, 0x7ed9ff, 0xf4ffff];
      case 'drill': return [0x805638, 0xffb861, 0xfff2c7];
      case 'fan': return [0x438a78, 0x9cf2ca, 0xffefbd];
      case 'poison': return [0x3b7044, 0x9fe064, 0xeaffba];
      case 'rocket': return [0x9f392f, 0xff914e, 0xffe4a1];
      case 'fox': return [0x4778ce, 0x8cd9ff, 0xffb4f0];
      case 'goblinfire': return [0x257860, 0x67f2a5, 0xeaffdc];
      case 'paper': return [0x95612e, 0xffc766, 0xfff1bb];
      case 'ball': return [0x8b3d29, 0xff9b4b, 0xffe4a8];
      case 'iron': return [0x4a657f, 0xb8d9ed, 0xffffff];
      case 'megabomb': return [0x9e3d38, 0xffa45d, 0xffe9b2];
      case 'bomb': return [0x437844, 0xb9ec72, 0xf3ffc5];
      default: return [0x4bd5d8, 0xffa34d, 0xfff1bf];
    }
  }

  private drawProjectileTrail(points: PView['history'], look: WeaponDef['look'], child: boolean): void {
    if (points.length < 2) return;
    const g = this.trailFx;
    const [outer, mid, core] = this.trailPalette(look);
    const scale = child ? .62 : 1;
    const stroke = (colour: number, width: number, alpha: number) => {
      for (let i = 1; i < points.length; i++) {
        // Taper the oldest end instead of leaving a flat rectangular cap at
        // the muzzle; the newest point stays crisp around the projectile.
        const u = i / (points.length - 1);
        g.lineStyle(width * scale * (.16 + .84 * u), colour, alpha * (.18 + .82 * u));
        g.beginPath();
        g.moveTo(points[i - 1]!.x, points[i - 1]!.y);
        g.lineTo(points[i]!.x, points[i]!.y);
        g.strokePath();
      }
    };
    stroke(outer, 20, .36);
    stroke(mid, 8, .42);
    stroke(core, 2.6, .9);
    // A few detached motes sell speed without turning the projectile into a
    // solid neon line. Their positions are deterministic from the path index.
    if (this.quality >= .9 && points.length > 3) {
      g.fillStyle(core, .62);
      for (let i = 2; i < points.length; i += 3) {
        const p = points[i]!;
        const r = (i % 2 ? 1.5 : 1) * scale;
        g.fillCircle(p.x, p.y, r);
      }
    }
  }

  private trailFor(look: WeaponDef['look'], follow: Phaser.GameObjects.Image): Phaser.GameObjects.Particles.ParticleEmitter {
    const q = this.quality;
    let cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;
    let tex = 'smoke';
    switch (look) {
      case 'drill':
        tex = 'blast_cloud';
        cfg = { lifespan: 470, speed: { min: 12, max: 75 }, scale: { start: 0.12, end: 0.37 }, alpha: { start: 0.8, end: 0 }, tint: [0x73605b,0xac968a,0x665c60], frequency: 18 / q, gravityY: 75 };
        break;
      case 'poison':
        cfg = { lifespan: 650, speed: { min: 3, max: 22 }, scale: { start: 0.14, end: 0.5 }, alpha: { start: 0.5, end: 0 }, tint: [0x99d85a, 0x6f9746, 0xd0e395], frequency: 24 / q, gravityY: -18 };
        break;
      case 'arrow':
        tex = 'dot';
        cfg = { lifespan: 175, speed: { min: 2, max: 9 }, scale: { start: 0.23, end: 0 },
          alpha: { start: 0.72, end: 0 }, blendMode: 'ADD', tint: 0xcfe8ff, frequency: 35 / q };
        break;
      case 'fox':
        tex = 'glow';
        cfg = { lifespan: 520, speed: { min: 5, max: 30 }, scale: { start: 0.5, end: 0 }, alpha: { start: 0.9, end: 0 }, blendMode: 'ADD', tint: [0x7fd8ff, 0x4f8cff, 0xff7ad9], frequency: 14 / q };
        break;
      case 'fan':
        tex = 'glow';
        cfg = { lifespan: 275, speed: { min: 4, max: 22 }, scale: { start: 0.23, end: 0 },
          alpha: { start: 0.62, end: 0 }, blendMode: 'ADD', tint: [0xa1f1cf, 0xffdb96], frequency: 18 / q };
        break;
      case 'goblinfire':
        tex = 'glow';
        cfg = { lifespan: 480, speed: { min: 5, max: 40 }, scale: { start: 0.45, end: 0 }, alpha: { start: 0.9, end: 0 }, blendMode: 'ADD', tint: [0x6dff9e, 0x2ee6a6, 0xd0ffd0], frequency: 14 / q };
        break;
      case 'paper':
        tex = 'dot';
        cfg = { lifespan: 600, speed: { min: 10, max: 40 }, scale: { start: 0.6, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD', tint: [0xffd36a, 0xff5a5a], frequency: 22 / q };
        break;
      case 'bomb':
        tex = 'dot';
        cfg = { lifespan: 420, speed: { min: 10, max: 60 }, scale: { start: 0.5, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD', tint: [0x9cff6b, 0xe0ff9a], frequency: 24 / q };
        break;
      default:
        cfg = { lifespan: 625, speed: { min: 5, max: 26 }, scale: { start: 0.20, end: 0.71 }, alpha: { start: 0.53, end: 0 }, tint: [0xe6ccac, 0xb59d91, 0x998e91], frequency: 11 / q, gravityY: -31 };
    }
    const e = this.scene.add.particles(0, 0, tex, { ...cfg, follow });
    e.setDepth(29);
    this.layer.add(e);
    return e;
  }

  private syncClouds(b: Battle, t: number): void {
    if (!b.clouds.length && !this.cloudLabels.size) return;
    const seenClouds = new Set<number>();
    for (const c of b.clouds) {
      seenClouds.add(c.id);
      const r = c.radius, g = this.cloudFx;
      g.fillStyle(0x96c754, 0.12);g.fillEllipse(c.x,c.y,r*2,r*1.1);
      g.lineStyle(1.5,0xb5e277,0.55);g.strokeEllipse(c.x,c.y,r*2,r*1.1);
      const n = this.quality < 0.6 ? 5 : 10;
      for (let i=0;i<n;i++) {
        const u = i / (n-1), sway = Math.sin(t*1.3+i*2.1+c.id)*4;
        const x=c.x+(u-0.5)*r*1.65, y=c.y+Math.sin(i*2.6+t*0.7)*r*0.22;
        g.fillStyle(i%2 ? 0x77954e : 0xc0df79,0.12);
        g.fillEllipse(x+sway,y,r*(0.45+0.07*Math.sin(i+t)),r*0.45);
      }
      let label = this.cloudLabels.get(c.id);
      if (!label) {
        label=this.scene.add.text(c.x,c.y-r*0.63,`독무 · ${c.damage}/차례`,{fontFamily:'sans-serif',fontSize:'13px',fontStyle:'bold',color:'#d8f5b1',stroke:'#25321d',strokeThickness:4}).setOrigin(0.5).setDepth(28);
        this.layer.add(label);this.cloudLabels.set(c.id,label);
      }
    }
    for (const [id,label] of this.cloudLabels) if(!seenClouds.has(id)){label.destroy();this.cloudLabels.delete(id);}
  }

  sync(b: Battle, t: number): void {
    // The same graphics buffer also draws drill shavings and homing indicators.
    this.cloudFx.clear();
    if (this.trailEnabled) this.trailFx.clear();
    this.syncClouds(b, t);
    // 포탄
    for (const v of this.proj.values()) v.seen = false;
    for (const p of b.projectiles) {
      let v = this.proj.get(p.id);
      const w = weapon(p.weaponId);
      const look = p.child === 'frag' ? 'ball' : w.look;
      const arrow = look === 'arrow';
      if (!v) {
        const img = this.scene.add.image(p.x, p.y, `proj_${look}`).setDepth(31);
        img.setScale((p.child ? look === 'ball' ? 0.45 : 0.7 : 1) * (w.renderScale ?? 1) / PROJECTILE_TEX);
        const glow = this.scene.add.image(p.x, p.y, arrow ? 'arrow_glint' : 'glow')
          .setBlendMode(Phaser.BlendModes.ADD).setDepth(arrow ? 32 : 30)
          .setTint(arrow ? 0xffffff : w.glow).setAlpha(arrow ? .72 : .65);
        let shade: PView['shade'];
        if (arrow) {
          glow.setScale(.72 * img.scaleX);
          // A narrow cool contour keeps the shaft readable over pale skies,
          // without turning the arrow into another glowing fireball.
          shade = this.scene.add.image(p.x, p.y, 'glow').setTint(0x142339)
            .setAlpha(.72).setDepth(30);
          this.layer.add(shade);
        } else {
          glow.setScale(p.child ? 0.35 : 0.6);
          shade = this.scene.add.image(p.x, p.y, 'glow').setTint(0x0c1020)
            .setScale(p.child ? 0.34 : 0.58).setAlpha(0.62).setDepth(29);
          this.layer.add(shade);
        }
        const cannon = look === 'ball' || look === 'megabomb';
        const wakeKey = arrow ? 'arrow_wake' : cannon ? 'cannon_wake' : 'ember_wake';
        const wake = this.scene.add.image(p.x, p.y, wakeKey).setOrigin(1, 0.5)
          .setTint(arrow ? 0xffffff : cannon ? 0xffb357 : w.glow).setDepth(30)
          .setBlendMode(arrow ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD);
        this.layer.add([glow, wake, img]);
        const trail = this.trailEnabled ? this.trailFor(look, arrow ? wake : img) : undefined;
        v = { img, glow, shade, wake, trail, history: [], seen: true };
        this.proj.set(p.id, v);
      }
      v.seen = true;
      if (this.trailEnabled && !p.stuck) {
        const points = v.history;
        const previous = points[points.length - 1];
        if (!previous || Math.hypot(previous.x - p.x, previous.y - p.y) > 1.5) {
          const limit = this.quality >= .9 ? 14 : 8;
          const next = points.length === limit ? points.shift()! : { x: 0, y: 0 };
          next.x = p.x;
          next.y = p.y;
          points.push(next);
        }
        this.drawProjectileTrail(points, look, !!p.child);
      }
      v.img.setPosition(p.x, p.y);
      v.shade?.setPosition(p.x + 2.5, p.y + 3);
      const heading = Math.atan2(p.vy, p.vx);
      const speed = Math.hypot(p.vx, p.vy);
      const size = p.child ? 0.48 : 1;
      const wakeLength = size * Math.min(1.35, speed / 510);
      v.wake.setRotation(heading).setVisible(!p.stuck && speed > 38);
      if (arrow) {
        const dx = Math.cos(heading), dy = Math.sin(heading);
        const tail = v.img.displayWidth * .45;
        const bevel = v.img.displayWidth * .33;
        const rise = v.img.displayHeight * .21;
        v.shade?.setPosition(p.x, p.y + .7).setRotation(heading)
          .setDisplaySize(v.img.displayWidth * 1.12, v.img.displayHeight * .80);
        v.wake.setPosition(p.x - dx * tail, p.y - dy * tail)
          .setScale(wakeLength / PROJECTILE_TEX, size * .82 / PROJECTILE_TEX).setAlpha(.94);
        v.glow.setPosition(p.x + dx * bevel + dy * rise, p.y + dy * bevel - dx * rise).setRotation(heading);
      } else {
        v.wake.setPosition(p.x, p.y).setScale(wakeLength, size * (0.66 + 0.11 * Math.sin(t * 30)))
          .setAlpha(look === 'paper' ? 0.52 : 0.96);
        v.glow.setPosition(p.x, p.y);
      }
      if (look === 'arrow' || look === 'iron' || look === 'rocket' || look === 'drill' || look === 'fan') v.img.setRotation(heading);
      else if (look === 'paper') v.img.setRotation((p.seekTarget ?? -1)>=0 ? heading+Math.PI/2 : t * 12);
      else if (look === 'bomb' || look === 'megabomb' || look === 'ball' || look === 'poison') v.img.setRotation(t * 3);
      if ((p.seekTarget ?? -1)>=0) {
        const target=b.fighters[p.seekTarget!]!;
        const x=target.x,y=target.y-30,g=this.cloudFx,r=28+Math.sin(t*9)*3;
        g.lineStyle(2,0xffdf79,0.85);
        for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
          g.beginPath();g.moveTo(x+dx*r,y+dy*(r-8));g.lineTo(x+dx*r,y+dy*r);g.lineTo(x+dx*(r-8),y+dy*r);g.strokePath();
        }
        g.lineStyle(1.5,0xffdf79,0.3);g.lineBetween(p.x,p.y,x,y);
        v.glow.setTint(0xffde76).setScale(0.8+0.12*Math.sin(t*18));
      }
      if (look === 'drill' && speed > 38 && !p.stuck) {
        // Short corkscrew shavings follow the bit along its actual direction of travel.
        const dx = Math.cos(heading), dy = Math.sin(heading);
        const length = Math.min(62, speed * .12);
        const g = this.cloudFx;
        for (let i = 0; i < 12; i++) {
          const u = i / 12, v = (i + 1) / 12;
          const a = Math.sin(t * 31 - u * 13) * (3 + u * 5);
          const b = Math.sin(t * 31 - v * 13) * (3 + v * 5);
          g.lineStyle(2.3 - u, i % 6 < 3 ? 0xffde96 : 0x9f7054, .92 - u * .72);
          g.lineBetween(p.x - dx * length * u - dy * a, p.y - dy * length * u + dx * a,
            p.x - dx * length * v - dy * b, p.y - dy * length * v + dx * b);
        }
      }
      if(p.drilling){
        const g=this.cloudFx;g.lineStyle(2,0xffc879,0.9);
        g.strokeEllipse(p.x,p.y,19+Math.sin(t*40)*4,19);
        v.glow.setScale(0.8).setTint(0xffc879);
      }
      if (p.stuck) {
        // 심지가 타는 진천뢰: 빨갛게 깜빡
        const blink = Math.sin(t * (10 + (1.2 - p.fuse) * 30)) > 0;
        v.glow.setTint(blink ? 0xff3a2a : 0xffd166).setScale(0.9 + (1.2 - p.fuse) * 0.6);
      }
    }
    for (const [id, v] of this.proj) {
      if (v.seen) continue;
      v.img.destroy();
      v.glow.destroy();
      v.shade?.destroy(); v.wake.destroy();
      const trail = v.trail;
      if (trail) {
        trail.stop();
        this.scene.time.delayedCall(1200, () => trail.destroy());
      }
      this.proj.delete(id);
      this.onProjectileGone(id);
    }

    // 떨어지는 덩어리
    for (const v of this.chunks.values()) v.seen = false;
    for (const c of b.chunks) {
      let v = this.chunks.get(c.id);
      if (!v) {
        const key = `chunk_${++uid}`;
        const img = this.painter.paintChunk(c.cells, c.mats, c.minX, c.minY, c.maxX, c.maxY);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d')!.putImageData(img, 0, 0);
        this.scene.textures.addCanvas(key, canvas);
        const im = this.scene.add.image(c.minX * CELL, c.minY * CELL, key).setOrigin(0, 0).setDepth(12);
        this.layer.add(im);
        v = { img: im, key, seen: true };
        this.chunks.set(c.id, v);
      }
      v.seen = true;
      v.img.y = (c.minY + c.dRow) * CELL + Math.min(CELL, c.acc);
    }
    for (const [id, v] of this.chunks) {
      if (v.seen) continue;
      v.img.destroy();
      this.scene.textures.remove(v.key);
      this.chunks.delete(id);
    }

    // 낙석
    for (const v of this.boulders.values()) v.seen = false;
    for (const r of b.boulders) {
      let v = this.boulders.get(r.id);
      if (!v) {
        const img = this.scene.add.image(r.x, r.y, 'boulder').setDepth(14);
        this.layer.add(img);
        v = { img, seen: true };
        this.boulders.set(r.id, v);
      }
      v.seen = true;
      v.img.setPosition(r.x, r.y).setRotation(r.rot).setScale((r.r * 2) / 36);
    }
    for (const [id, v] of this.boulders) {
      if (v.seen) continue;
      v.img.destroy();
      this.boulders.delete(id);
    }
  }

  /** 지금 가장 눈여겨볼 포탄 */
  destroy(): void {
    this.cloudFx.destroy();
    this.trailFx.destroy();
    for (const label of this.cloudLabels.values()) label.destroy();
    this.cloudLabels.clear();
    for (const v of this.proj.values()) { v.img.destroy(); v.glow.destroy(); v.shade?.destroy(); v.wake.destroy(); v.trail?.destroy(); }
    for (const v of this.chunks.values()) { v.img.destroy(); this.scene.textures.remove(v.key); }
    for (const v of this.boulders.values()) v.img.destroy();
    this.proj.clear();
    this.chunks.clear();
    this.boulders.clear();
  }
}
