import Phaser from 'phaser';
import { BODY_BOX, PIVOT, WEAPON_BOX } from '../art/characters';
import { TEX } from '../art/textures';
import { bodyArt, weaponArt, type BodyArt, type WeaponArt } from '../art/artAssets';
import type { Battle } from '../combat/battle';
import type { Fighter } from '../combat/types';
import { character } from '../data/characters';

// Presentation-only choreography: weight, release and cadence differ by silhouette.
const GESTURE: Record<string, readonly [cadence: number, sway: number, weight: number, lift: number]> = {
  general: [2.2, .035, 5, 0], archer: [3.1, .055, 2, 1],
  dokkaebi: [4.8, .12, 4, 5], mudang: [2.4, .09, 1, 4],
  turtle: [1.6, .025, 6, 0], gumiho: [3.6, .075, 2, 5],
  hwacha: [5.2, .04, 4, 1], alchemist: [2.9, .07, 2, 2],
  driller: [6.2, .035, 5, 0], haewol: [2.1, .07, 4, 1],
  seolmae: [2.7, .035, 2, 0], yeonhwa: [4.3, .065, 3, 3],
  dolbi: [1.5, .025, 7, 0], mukyeong: [3.8, .085, 1, 2],
  cheongyeon: [3.3, .11, 2, 4],
};
const DEG = Math.PI / 180;
const FIGURE_SCALE = 1.47;
const BATTLE_BODY_TEXTURE_SIZE = 256;
const BATTLE_WEAPON_TEXTURE_SIZE = 200;

// Upper light, sky fill, ground bounce and projected shadow for each battlefield.
type FieldLight = readonly [number, number, number, number, number];
const FIELD_LIGHT: Record<string, FieldLight> = {
  meadow: [0xfffaf0, 0xf3f7ff, 0xe1d1b1, 0x493318, 0.61],
  baekdu: [0xffe6d2, 0xe4e3ec, 0xe5a48c, 0x332935, 0.42],
  sanseong: [0xffedd0, 0xe5eef5, 0xc6c5a7, 0x393a32, 0.52],
  forest: [0xf2f4c9, 0xd9ede5, 0xaab692, 0x24342a, 0.34],
  cloud: [0xfff8e8, 0xe9f2ff, 0xccc8eb, 0x535475, 0.29],
  underworld: [0xd5eaff, 0xc6c9f4, 0xafa2cb, 0x22233c, 0.24],
  bridge: [0xffefd9, 0xdceff1, 0xc8b390, 0x3c342c, 0.50],
  quarry: [0xffe5c7, 0xe2e5ec, 0xc8ae99, 0x413530, 0.55],
  windrift: [0xffebce, 0xe3edf7, 0xd2af92, 0x49392e, 0.49],
  windgate: [0xffefd6, 0xe0f6f4, 0xc7d3af, 0x34454a, 0.43],
};

// Prefilter painted art once so the ink and small trim hold at battlefield scale.
function fitBattleTexture(scene: Phaser.Scene, sprite: Phaser.GameObjects.Image, size: number): number {
  const key = sprite.texture.key + '_field';
  const src = sprite.texture.getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const ratio = Math.min(1, size / Math.max(src.width, src.height));
  const w = Math.max(1, Math.round(src.width * ratio));
  const h = Math.max(1, Math.round(src.height * ratio));
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, w, h);
    if (!texture) return 1;
    texture.context.imageSmoothingEnabled = true;
    texture.context.imageSmoothingQuality = 'high';
    texture.context.drawImage(src, 0, 0, w, h);
    const pixels = texture.context.getImageData(0, 0, w, h);
    const rgba = pixels.data;
    const stride = w * 4;
    const luma = new Float32Array(w * h);
    for (let j = 0; j < luma.length; j++) {
      const i = j * 4;
      luma[j] = .24 * rgba[i]! + .68 * rgba[i + 1]! + .08 * rgba[i + 2]!;
    }
    const reach = Math.max(1, Math.round(h / 135));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const j = y * w + x;
        const i = j * 4;
        const alpha = rgba[i + 3]!;
        if (alpha < 40) continue;
        const value = luma[j]!;
        let detail = 0;
        // Stay inside the painted silhouette so thin strokes gain definition
        // without introducing a dark fringe against the sky.
        if (x > 0 && x < w - 1 && y > 0 && y < h - 1 &&
            Math.min(alpha, rgba[i - 1]!, rgba[i + 7]!, rgba[i - stride + 3]!, rgba[i + stride + 3]!) >= 235) {
          const surrounding = .25 * (luma[j - 1]! + luma[j + 1]! + luma[j - w]! + luma[j + w]!);
          detail = Math.max(-24, Math.min(24, (value - surrounding) * .64));
        }
        const above = y < reach ? 0 : rgba[i - reach * stride + 3]!;
        const rim = Math.max(0, alpha - above) / 255 * (.09 + .19 * value / 255);
        const tone = (value - 116) * .075 + detail;
        rgba[i] = rgba[i]! + tone + .10 * (rgba[i]! - value) + (255 - rgba[i]!) * rim;
        rgba[i + 1] = rgba[i + 1]! + tone + .10 * (rgba[i + 1]! - value) + (244 - rgba[i + 1]!) * rim;
        rgba[i + 2] = rgba[i + 2]! + tone + .10 * (rgba[i + 2]! - value) + (217 - rgba[i + 2]!) * rim;
      }
    }
    texture.context.putImageData(pixels, 0, 0);
    texture.refresh();
  }
  sprite.setTexture(key);
  return ratio;
}
// Project the painted silhouette onto the ground plane. Cache both poses so
// turning the fighter keeps the light source on the same side of the field.
function fieldShadow(scene: Phaser.Scene, body: Phaser.GameObjects.Image, facing: number): string {
  const key = body.texture.key + '_shadow_' + facing;
  if (scene.textures.exists(key)) return key;
  const src = body.texture.getSourceImage() as HTMLCanvasElement;
  const width = src.width + Math.ceil(src.height * .79);
  const height = Math.ceil(src.height * .26) + 2;
  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) return 'glow';
  const ctx = texture.context;
  ctx.setTransform(facing, 0, -.79, -.26, (facing < 0 ? src.width : 0) + .79 * src.height, .26 * src.height);
  ctx.filter = 'blur(1.6px)';
  ctx.drawImage(src, 0, 0);
  ctx.filter = 'none';
  ctx.resetTransform();
  ctx.globalCompositeOperation = 'source-in';
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  fade.addColorStop(0, '#625748');
  fade.addColorStop(.55, '#625748e6');
  fade.addColorStop(1, '#62574835');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  texture.refresh();
  return key;
}
export const PLAYER_COLORS = [0x4f9cf0, 0xf05a4f, 0x61bb80, 0xc691ff];
const TAG_COLORS = ['#2f6ab8', '#b8382f', '#397652', '#7247a0'];

/** 캐릭터 한 명의 화면 표현. 상태(Idle·Aim·Charge·Fire·Hit·Fall·Victory·Defeat)는 시뮬레이션의 anim 값을 따른다. */
export class FighterView {
  c: Phaser.GameObjects.Container;
  private rig: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Image;
  private wpn: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Image;
  private castKeys?: [string, string];
  private contact: Phaser.GameObjects.Image;
  private aura: Phaser.GameObjects.Image;
  private tag: Phaser.GameObjects.Text;
  private name: string;
  private overviewIdentity = false;
  private hpBg: Phaser.GameObjects.Rectangle;
  private hpFill: Phaser.GameObjects.Rectangle;
  private arrow: Phaser.GameObjects.Image;
  private stars: Phaser.GameObjects.Image[] = [];
  private facing: 1 | -1;
  private readonly motion = matchMedia('(prefers-reduced-motion: reduce)');
  private t = Math.random() * 10;
  private flash = 0;
  private stride = 0;
  private stepOffset = 0;
  private stepDust: Phaser.GameObjects.Particles.ParticleEmitter;
  private lastHp: number;
  /** 그려 받은 그림이 있으면 그것을, 없으면 코드로 그린 임시 그림을 쓴다 */
  private art: BodyArt | null;
  private wart: WeaponArt | null;

  constructor(scene: Phaser.Scene, layer: Phaser.GameObjects.Layer, private f: Fighter, private label: string) {
    this.facing = f.angle <= 90 ? 1 : -1;
    this.lastHp = f.hp;
    const id = f.charId;
    this.name = character(id).name;
    this.c = scene.add.container(f.x, f.y).setDepth(20);
    this.shadow = scene.add.image(0, 0, 'glow').setAlpha(.84);
    this.contact = scene.add.image(0, 0, 'glow').setTint(0x281e19).setDisplaySize(31, 6).setAlpha(.95);
    this.rig = scene.add.container(0, 0);
    this.aura = scene.add.image(0, -22, 'glow').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0).setTint(PLAYER_COLORS[f.team]!);
    this.art = bodyArt(scene.textures, id);
    this.wart = weaponArt(scene.textures, id);
    this.body = this.art
      ? scene.add.image(0, 0, this.art.key).setOrigin(this.art.originX, 1).setScale(this.art.scale)
      : scene.add.image(0, 0, `char_${id}_normal`).setOrigin(BODY_BOX.footX / BODY_BOX.w, BODY_BOX.footY / BODY_BOX.h).setScale(1 / TEX);
    this.wpn = this.wart
      ? scene.add.image(0, 0, this.wart.key).setOrigin(this.wart.originX, this.wart.originY).setScale(this.wart.scale)
      : scene.add.image(0, 0, `wpn_${id}`).setOrigin(WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h).setScale(1 / TEX);
    if (this.art) {
      this.art.scale /= fitBattleTexture(scene, this.body, BATTLE_BODY_TEXTURE_SIZE);
      this.body.setScale(this.art.scale);
      this.castKeys = [fieldShadow(scene, this.body, 1), fieldShadow(scene, this.body, -1)];
    }
    if (this.wart && this.wart.key.startsWith('art_wpn_')) {
      this.wart.scale /= fitBattleTexture(scene, this.wpn, BATTLE_WEAPON_TEXTURE_SIZE);
      this.wpn.setScale(this.wart.scale);
    }
    this.rig.add([this.aura, this.body, this.wpn]);
    this.tag = scene.add.text(0, -70, label, { fontFamily: 'Black Han Sans, sans-serif', fontSize: '13px', color: '#ffffff', backgroundColor: TAG_COLORS[f.team]!, padding: { x: 5, y: 2 } }).setOrigin(0.5, 1).setResolution(2);
    this.hpBg = scene.add.rectangle(0, -64, 40, 5, 0x000000, 0.6).setOrigin(0.5, 0.5);
    this.hpFill = scene.add.rectangle(-20, -64, 40, 5, 0x6ad07a).setOrigin(0, 0.5);
    this.arrow = scene.add.image(0, -92, 'arrowhead').setScale(0.7).setTint(PLAYER_COLORS[f.team]!).setVisible(false);
    for (let i = 0; i < 3; i++) this.stars.push(scene.add.image(0, -50, 'star').setScale(0.4).setTint(0xffe08a).setVisible(false));
    const head = -(this.art ? this.body.displayHeight : 64) * FIGURE_SCALE;
    this.hpBg.setPosition(0, head - 4).setStrokeStyle(1.5, 0x3a3029);
    this.hpFill.y = head - 4;
    this.tag.y = head - 9;
    this.c.add([this.shadow, this.contact, this.rig, this.tag, this.hpBg, this.hpFill, this.arrow, ...this.stars]);
    this.stepDust = scene.add.particles(0, 0, 'blast_cloud', {
      emitting: false, speed: { min: 9, max: 23 }, angle: { min: 220, max: 320 },
      lifespan: 320, scale: { start: .12, end: .27 }, alpha: { start: .72, end: 0 },
      tint: [0xe7ceb0, 0xbea88e], gravityY: -22,
    }).setDepth(19);
    layer.add([this.stepDust, this.c]);
  }

  update(b: Battle, dt: number, isCurrent: boolean, showArrow: boolean): void {
    const f = b.fighters[this.f.idx]!;
    this.f = f;
    this.t += dt;
    const t = this.t;
    if (f.alive) this.facing = f.angle <= 90 ? 1 : -1;
    const fc = this.facing;
    const travel = f.x - this.c.x;
    const groundRise = this.c.y - f.y;
    const walking = f.alive && f.onGround && isCurrent && b.isPlayerPhase() && Math.abs(travel) > .01;
    this.stepOffset *= Math.exp(-dt * 15);
    const animate = !this.motion.matches;
    if (walking) {
      this.stepOffset = Phaser.Math.Clamp(this.stepOffset + groundRise * .65, -7, 6);
      const lastStep = Math.floor(this.stride / Math.PI);
      this.stride += Math.hypot(travel, Math.min(8, Math.abs(groundRise))) * Math.PI / 10;
      if (animate && Math.floor(this.stride / Math.PI) !== lastStep)
        this.stepDust.explode(2, f.x - Math.sign(travel) * 9, f.y - 1);
    }
    this.c.setPosition(f.x, f.y);
    if (f.hp < this.lastHp) this.flash = 0.35;
    this.lastHp = f.hp;
    this.flash = Math.max(0, this.flash - dt);

    // 표정
    const mood = !f.alive || f.anim === 'hit' || f.anim === 'fall' ? 'hurt' : f.anim === 'victory' ? 'happy' : 'normal';
    if (this.art) {
      // 원점(발)을 기준으로 뒤집도록 flipX 대신 음수 배율을 쓴다
      this.body.setScale(fc * this.art.scale, this.art.scale);
    } else {
      const key = `char_${f.charId}_${mood}`;
      if (this.body.texture.key !== key) this.body.setTexture(key);
      this.body.setFlipX(fc < 0);
    }

    // 무기
    const pv = this.art ? { x: this.art.handX, y: this.art.handY } : PIVOT[f.charId]!;
    let recoil = 0;
    if (animate && f.anim === 'fire') recoil = Math.max(0, 1 - f.animT / 0.25) * 6;
    const a = b.launchAngle(f) * DEG;
    this.wpn.setPosition(fc * pv.x - Math.cos(a) * recoil, pv.y + Math.sin(a) * recoil);
    if (this.wart) this.wpn.setScale(this.wart.scale, fc * this.wart.scale);
    else this.wpn.setFlipY(fc < 0);

    // 몸짓
    let bob = 0;
    let rot = 0;
    let sx = 1, sy = 1 + Math.sin(t * 2.6) * .009;
    let ox = 0;
    this.aura.setAlpha(0);
    switch (f.anim) {
      case 'charge': {
        const p = f.power / 100;
        ox = Math.sin(t * 60) * (0.4 + p * 1.2);
        sy = 1 - p * 0.06;
        sx = 1 + p * 0.04;
        this.aura.setAlpha(0.35 + p * 0.5).setScale(0.7 + p * 0.9 + (animate ? Math.sin(t * 20) * 0.05 : 0));
        break;
      }
      case 'fire':
        sx = 1 + Math.max(0, 0.08 - f.animT * 0.3);
        ox = -fc * Math.max(0, 1 - f.animT / 0.2) * 3;
        break;
      case 'hit':
        rot = -fc * Math.sin(f.animT * 30) * 0.12 * Math.max(0, 1 - f.animT / 0.5);
        break;
      case 'fall':
        rot = Math.sin(t * 14) * 0.22;
        bob = 0;
        break;
      case 'victory':
        bob = -Math.abs(Math.sin(t * 5)) * 12;
        sy = 1 + Math.sin(t * 10) * 0.03;
        this.aura.setAlpha(0.35).setTint(0xffd36a).setScale(1.3 + (animate ? Math.sin(t * 4) * 0.1 : 0));
        break;
      case 'defeat':
        rot = -fc * Math.min(1, f.animT * 3) * 1.45;
        bob = 0;
        break;
      default:
        break;
    }
    const [cadence, sway, weight, lift] = GESTURE[f.charId] ?? GESTURE.general!;
    if (f.alive && f.onGround) {
      if (f.anim === 'idle' || f.anim === 'aim') {
        rot += Math.sin(t * cadence) * sway * .15;
        bob -= (1 + Math.sin(t * cadence)) * lift * .16;
      } else if (f.anim === 'charge') {
        rot -= fc * sway * (f.power / 100);
        bob += weight * f.power / 140;
      } else if (f.anim === 'fire') {
        const release = Math.sin(Math.min(1, f.animT / .34) * Math.PI);
        rot += fc * sway * release;
        ox -= fc * weight * release;
        bob -= lift * release;
      } else if (f.anim === 'victory') {
        rot += Math.sin(t * cadence) * sway;
      }
    }
    if (f.anim !== 'victory') this.aura.setTint(PLAYER_COLORS[f.team]!);
    // 화포장군이 자리를 잡고 있으면 둘레가 금빛으로 은은하게
    if (isCurrent && b.isPlayerPhase() && f.anim !== 'charge' && b.steadyReady(f)) {
      this.aura.setTint(0xffc94a).setAlpha(0.28 + (animate ? Math.sin(t * 4) * 0.08 : 0)).setScale(1.25);
    }
    const lean = f.onGround && f.alive ? f.slope * DEG * 0.55 : 0;
    if (walking) {
      const lift = Math.abs(Math.sin(this.stride));
      bob -= lift * (3.6 + Math.min(2, Math.abs(f.slope) * .055));
      rot += Math.sign(travel) * (.055 + Math.cos(this.stride) * .035);
      sy *= .95 + lift * .08;
      sx *= 1.04 - lift * .06;
    }
    if (f.onGround && f.alive) {
      bob += Math.min(0, this.stepOffset);
      sy *= 1 - Math.max(0, this.stepOffset) * .015;
      sx *= 1 + Math.max(0, this.stepOffset) * .009;
    }
    if (!animate) {
      bob = 0;
      rot = f.anim === 'defeat' ? -fc * 1.45 : 0;
      ox = 0;
      sx = 1;
      sy = 1;
    }
    this.wpn.setRotation(-a - lean);
    this.rig.setPosition(ox, bob);
    this.rig.setRotation(rot + lean);
    this.rig.setScale(sx * FIGURE_SCALE, sy * FIGURE_SCALE);
    const [sun, sky, bounce, shade, castOpacity] = FIELD_LIGHT[b.cfg.mapId] ?? FIELD_LIGHT.meadow!;
    const slope = f.slope * DEG;
    const castKey = this.castKeys?.[fc > 0 ? 0 : 1];
    this.shadow.setVisible(f.onGround).setTint(shade).setRotation(slope);
    if (castKey && castKey !== 'glow' && this.art) {
      if (this.shadow.texture.key !== castKey) {
        this.shadow.setTexture(castKey);
        const foot = (fc > 0 ? this.art.originX : 1 - this.art.originX) * this.body.width;
        this.shadow.setOrigin(foot / this.shadow.width, 0).setPosition(0, .5);
      }
      if (f.onGround) {
        const scale = this.art.scale * FIGURE_SCALE;
        const reach = (this.shadow.width - this.shadow.displayOriginX) * scale;
        const dx = Math.cos(slope), dy = Math.sin(slope);
        let fraction = 1;
        // Shorten the projection at holes and platform edges so it stays on the ground.
        for (let d = 8; d < reach; d += 8) {
          if (b.terrain.solidAt(f.x + d * dx, f.y + d * dy + 6)) continue;
          fraction = (d - 4) / reach;
          break;
        }
        this.shadow.setScale(scale * fraction, scale * (.6 + fraction * .4)).setAlpha(castOpacity);
      }
    } else {
      if (this.shadow.texture.key !== 'glow') this.shadow.setTexture('glow').setOrigin(.5).setAlpha(.84);
      const width = (this.art?.width ?? 42) * 1.22;
      this.shadow.setPosition(Math.cos(slope) * width * .30, 1 + Math.sin(slope) * width * .30)
        .setDisplaySize(width, 10);
    }
    this.contact.setVisible(f.onGround).setRotation(slope);

    // 맞으면 번쩍
    if (this.flash > 0) {
      const on = !animate || Math.floor(this.flash * 30) % 2 === 0;
      this.body.setTint(on ? 0xff6a6a : 0xffffff);
      this.wpn.setTint(on ? 0xff6a6a : 0xffffff);
    } else if (!f.alive) {
      this.body.setTint(0x8a8a96);
      this.wpn.setTint(0x8a8a96);
    } else {
      this.body.setTint(fc > 0 ? sun : sky, fc > 0 ? sky : sun, bounce, bounce);
      this.wpn.setTint(sun, sky, bounce, sky);
    }

    // 기절 별
    const dizzy = !f.alive && f.deathCause === 'hp';
    this.stars.forEach((s, i) => {
      s.setVisible(dizzy);
      if (dizzy) {
        const aa = (animate ? t * 3 : 0) + (i * Math.PI * 2) / 3;
        s.setPosition(Math.cos(aa) * 14 - fc * 12, -22 + Math.sin(aa) * 4);
      }
    });

    // 이름표·체력
    const hpk = Math.max(0, f.hp / f.maxHp);
    this.hpFill.width = 40 * hpk;
    this.hpFill.fillColor = hpk > 0.5 ? 0x6ad07a : hpk > 0.25 ? 0xffb36a : 0xff6a5a;
    const show = f.alive;
    this.tag.setVisible(show);
    this.hpBg.setVisible(show && !b.cfg.collapse);
    this.hpFill.setVisible(show && !b.cfg.collapse);
    this.tag.setAlpha(isCurrent || this.overviewIdentity ? 1 : 0.8);
    this.arrow.setVisible(showArrow && f.alive);
    if (showArrow) this.arrow.y = this.tag.y - this.tag.displayHeight - 9 + (animate ? Math.sin(t * 6) * 4 : 0);
  }

  setMarkerScale(scale: number, showIdentity: boolean): void {
    if (this.overviewIdentity !== showIdentity) {
      this.overviewIdentity = showIdentity;
      this.tag.setText(showIdentity ? this.name : this.label);
    }
    this.tag.setScale(scale);
    this.arrow.setScale(.7 * Math.sqrt(scale));
    this.hpBg.setScale(scale, Math.sqrt(scale));
    this.hpFill.setScale(scale, Math.sqrt(scale));
    this.hpFill.x = -20 * scale;
  }

  destroy(): void {
    this.stepDust.destroy();
    this.c.destroy(true);
  }
}
