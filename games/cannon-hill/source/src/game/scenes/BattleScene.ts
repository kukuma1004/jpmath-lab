import Phaser from 'phaser';
import { collapseRecord, keepCollapseBest } from '../collapse/course';
import { CHAR_CENTER_Y, DT, VIEW_H, WORLD_H, WORLD_W } from '../config/constants';
import { Battle } from '../combat/battle';
import { AimAdvisor } from '../combat/aimAdvisor';
import { ShotReview } from '../combat/shotReview';
import type { BattleConfig, Projectile, SimEvent, WeaponSlot } from '../combat/types';
import { artKey, bodyArt } from '../art/artAssets';
import { AIActor, AIPlanner } from '../ai/ai';
import { mapDef } from '../data/maps';
import { weapon } from '../data/weapons';
import { TRAIT, character } from '../data/characters';
import { Mat } from '../terrain/terrain';
import { MineFixtures } from '../render/mineFixtures';
import { TerrainView } from '../render/terrainView';
import { BackgroundView } from '../render/backgroundView';
import { FighterView, PLAYER_COLORS } from '../render/fighterView';
import { BodiesView } from '../render/bodiesView';
import { Effects } from '../effects/effects';
import { input } from '../input/input';
import { audio } from '../audio/audio';
import { particleScale } from '../settings';
import type { App } from '../app';
import { playerLabel, type Mode } from '../ui/ui';
import type { OnlineClient } from '../online/client';
import { onlineChargePower } from '../online/charge';
import { MAX_CHARGE_HOLD_MS } from '../online/protocol';

const DEG = Math.PI / 180;

type PendingFire =
  | {turn: number; kind: 'start'; releaseQueued: boolean}
  | {turn: number; kind: 'release'; power: number};
type ChargePreview = { turn:number; start:number; shownMs:number; released:boolean; confirmed:boolean };

export interface BattleData {
  cfg: BattleConfig;
  mode: Mode;
  online?: OnlineClient;
}

export class BattleScene extends Phaser.Scene {
  app!: App;
  battle!: Battle;
  mode: Mode = 'ai';
  /** 장수마다 붙는 이름(편 이름): AI 대전은 나/AI, 둘이서는 1P/2P */
  names: string[] = ['1P', '2P'];
  paused = false;
  private firePresses = 0;
  private pendingFire: PendingFire | null = null;
  private chargePreview: ChargePreview | null = null;
  private rankReported = false;
  private online: OnlineClient | null = null;
  timeScale = 1;
  private acc = 0;
  private bgCam!: Phaser.Cameras.Scene2D.Camera;
  private cam!: Phaser.Cameras.Scene2D.Camera;
  private bgLayer!: Phaser.GameObjects.Layer;
  private world!: Phaser.GameObjects.Layer;
  private bg!: BackgroundView;
  private terrainView!: TerrainView;
  private fighters: FighterView[] = [];
  private bodies!: BodiesView;
  effects!: Effects;
  private guide!: Phaser.GameObjects.Graphics;
  private guideKey = '';
  private bottomFx: Phaser.GameObjects.GameObject[] = [];
  private readonly sceneryMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private bottomTime = 0;
  private river: Phaser.GameObjects.Graphics | null = null;
  private riverFrame = -1;
  private actors: (AIActor | null)[] = [];
  private t = 0;
  // 카메라
  private camX = WORLD_W / 2;
  private camY = 760;
  private camZ = 0.6;
  private free = false;
  private camMode: 'auto' | 'enemy' | 'all' = 'auto';
  private followId: number | null = null;
  private followShot: Projectile | null = null;
  private mineLabelScale = 1;
  private mineLabels: Phaser.GameObjects.Text[] = [];
  private ringOutLabel: Phaser.GameObjects.Text | null = null;
  private userZoom = 1;
  private lastPhase = '';
  private lastBlast = { x: WORLD_W / 2, y: 800 };
  private drag: { x: number; y: number; id: number } | null = null;
  private pinch: { d: number; z: number } | null = null;
  private resultTimer: Phaser.Time.TimerEvent | null = null;
  private rockSfxT = 0;
  private advisor = new AimAdvisor();
  private shotReview = new ShotReview();
  private mineFixtures?: MineFixtures;
  private mineJoints: Phaser.GameObjects.Graphics | null = null;

  constructor() {
    super('battle');
  }

  init(data: BattleData): void {
    this.app = this.registry.get('app') as App;
    this.mode = data.mode;
    this.battle = new Battle(data.cfg);
    this.online=data.online??null;
    this.online?.prepare(this.battle);
    this.names = data.cfg.collapse ? data.cfg.chars.map((_, index) => index ? `${index}번` : '포수')
      : this.online?.room?.names ?? this.battle.fighters.map(f => playerLabel(data.mode, f.team, !!data.cfg.freeForAll));
    this.paused = false;
    this.firePresses = 0;
    this.pendingFire = null;
    this.chargePreview = null;
    this.rankReported = false;
    this.acc = 0;
    this.t = 0;
    this.free = false;
    this.camMode = data.cfg.collapse ? 'all' : 'auto';
    this.mineFixtures = undefined;
    this.mineJoints = null;
    this.mineLabelScale = 1;
    this.mineLabels = [];
    this.lastPhase = '';
    this.followId = null;
    this.followShot = null;
    this.ringOutLabel = null;
    this.userZoom = 1;
    this.fighters = [];
    this.bottomFx = [];
    this.bottomTime = 0;
    this.river = null;
    this.riverFrame = -1;
    this.guideKey = '';
    this.resultTimer = null;
    this.advisor.reset();
    this.shotReview.reset();
    this.actors = data.cfg.controllers.map((c, i) => (c === 'ai' ? new AIActor(i, data.cfg.difficulty) : null));
  }

  preload(): void {
    const stage = this.battle.collapseCourse;
    if (stage?.surface && !this.textures.exists(artKey.bg(stage.background))) {
      this.load.image(artKey.bg(stage.background), `art/bg_${stage.background}.webp`);
    }
  }

  create(): void {
    const b = this.battle;
    const s = this.app.settings;
    const stage = b.collapseCourse;
    const def = mapDef(b.cfg.mapId,stage,b.cfg.collapseEdition === 'classic');
    const W = this.app.viewWidth;

    // 카메라 둘: 아래는 배경(고정), 위는 월드(확대·이동)
    this.bgCam = this.cameras.main;
    this.bgCam.setBackgroundColor('#0d0a09').setOrigin(0, 0).setZoom(this.app.renderDensity);
    this.cam = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.bgLayer = this.add.layer();
    this.world = this.add.layer();
    this.cam.ignore(this.bgLayer);
    this.bgCam.ignore(this.world);

    this.bg = new BackgroundView(this, this.bgLayer, stage?.background ?? def.id, s.quality, W, true, this.app.touchGraphics);
    this.makeBottom(def.id);
    if (def.ringOutY !== undefined) {
      const line = this.add.graphics().setDepth(8);
      line.lineStyle(b.cfg.collapse ? 3 : 2,b.cfg.collapse ? 0xffbc51 : 0xffb589,b.cfg.collapse ? .93 : .5);
      for(let x=0;x<WORLD_W;x+=48) line.lineBetween(x,def.ringOutY,x+24,def.ringOutY);
      this.ringOutLabel = this.add.text(stage ? stage.wood.length ? 565 : 1000 : WORLD_W/2,def.ringOutY+(stage ? -12 : 12),stage ? ' 추락선 ' : '추락 시 탈락',{fontFamily:'sans-serif',fontSize:'18px',color:'#ffd1ac',stroke:'#302339',strokeThickness:5}).setOrigin(0.5,0).setDepth(8).setResolution(2);
      if (b.cfg.collapse) this.ringOutLabel.setBackgroundColor('#282326').setColor('#ffdc99');
      this.world.add([line,this.ringOutLabel]);
    }
    this.terrainView = new TerrainView(this, this.world, b.terrain, def, b.cfg.seed, !stage?.wood.length);
    if (stage) {
      if (!stage.wood.length) {
        this.mineFixtures = new MineFixtures(this, this.world);
        this.mineFixtures.sync(b);
      }
      this.mineJoints = this.add.graphics().setDepth(18);
      this.world.add(this.mineJoints);
      this.mineLabels = stage.joints.map(({ seat, label: custom }) => {
        const pair = stage.joints.filter(joint => joint.seat === seat).length > 1;
        const label = this.add.text(0, 0, custom ?? (seat === null ? '중앙 연결부' : pair ? `${seat}번 이중 지지대` : `${seat}번 지지대`), {
          fontFamily: 'sans-serif', fontSize: '19px', fontStyle: 'bold', color: '#ffe3ae',
          backgroundColor: '#242126', padding: { x: 7, y: 4 },
        }).setOrigin(.5).setResolution(2).setDepth(19);
        this.world.add(label);
        return label;
      });
      this.paintMineJoints();
    }
    const density = particleScale(s.quality, this.app.touchGraphics);
    this.bodies = new BodiesView(this, this.world, this.terrainView.painter, density);
    audio.pauseFlight(false);
    this.bodies.onProjectileGone = (id) => audio.whistleStop(id);
    this.effects = new Effects(this, this.world, def, density, s.shake, () => this.cam, this.app.touchGraphics);
    this.guide = this.add.graphics().setDepth(25);
    this.world.add(this.guide);
    for (const f of b.fighters) this.fighters.push(new FighterView(this, this.world, f, this.names[f.idx]!));

    // 처음 카메라: 둘 다 보이게
    const ov = this.overview();
    this.camX = ov.x;
    this.camY = ov.y;
    this.camZ = ov.z;
    this.applyCamera();

    this.app.ui.showHud(b, this.names, this.online?.room ?? undefined);
    input.reset();
    input.active = true;
    input.listeners = {
      fire: () => this.pressFire(),
      cancelFire: () => this.cancelFire(),
      weapon: (slot) => this.selectWeapon(slot),
      pause: () => this.app.pause(),
      camera: () => this.cycleCamera(),
      recenter: () => this.recenter(),
      zoom: (d) => { this.userZoom = Phaser.Math.Clamp(this.userZoom * (d > 0 ? 1.12 : 1 / 1.12), 0.6, 1.5); },
    };
    this.setupPointer();
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => this.teardown());
    this.exposeQA();
  }

  private teardown(): void {
    this.scale.off('resize', this.onResize, this);
    input.active = false;
    input.reset();
    audio.stopAllWhistles();
    audio.charge(null);
    this.resultTimer?.remove();
    this.terrainView.destroy();
    this.bodies.destroy();
    this.bg.destroy();
    for (const f of this.fighters) f.destroy();
    this.fighters = [];
  }

  private onResize(size: Phaser.Structs.Size): void {
    this.bgCam.setSize(size.width, size.height).setZoom(this.app.renderDensity);
    this.cam.setSize(size.width, size.height);
    this.bg.resize(this.app.viewWidth);
    this.applyCamera();
  }

  // ───────── 바닥(구름 바다·저승 강) ─────────

  private makeBottom(mapId: string): void {
    if (mapId === 'cloud') {
      const count = this.app.touchGraphics ? 10 : 16;
      for (let i = 0; i < count; i++) {
        const img = this.add.image(i * 2720 / count - 120, 1150 + (i % 3) * 26, 'puff')
          .setScale((this.app.touchGraphics ? 2.9 : 2.4) + (i % 2) * .6)
          .setTint(i % 2 ? 0xd6e5fd : 0xfff5d7).setAlpha(.9).setDepth(46);
        this.world.add(img);
        this.bottomFx.push(img);
      }
    } else if (mapId === 'underworld') {
      this.river = this.add.graphics().setDepth(46);
      this.world.add(this.river);
    } else if (mapId === 'quarry') {
      const gorge = this.add.graphics().setDepth(7);
      gorge.fillGradientStyle(0x182c40, 0x182c40, 0x182c40, 0x182c40, 0, 0, 0.92, 0.92);
      gorge.fillRect(0, 850, WORLD_W, 375);
      this.world.add(gorge);
    } else if (mapId === 'windrift') {
      const gorge = this.add.graphics().setDepth(7);
      const color = 0x102c3a;
      gorge.fillGradientStyle(color, color, color, color, 0, 0, 0.7, 0.7);
      gorge.fillRect(-400, 705, WORLD_W + 800, WORLD_H - 705);
      gorge.fillStyle(color, 0.7).fillRect(-400, WORLD_H, WORLD_W + 800, 600);
      this.world.add(gorge);
    } else if (mapId === 'meadow') {
      // At wide zoom the bedrock continues below the simulated terrain.
      const bedrock = this.add.graphics().setDepth(7);
      bedrock.fillGradientStyle(0x5b4a39, 0x5b4a39, 0x302b26, 0x302b26, 1);
      bedrock.fillRect(-40, WORLD_H - 4, WORLD_W + 80, VIEW_H * 2);
      for (let layer = 0; layer < 4; layer++) {
        bedrock.lineStyle(7 + layer * 2, 0xa47e55, .14 - layer * .02);
        bedrock.beginPath();
        for (let x = -40; x <= WORLD_W + 40; x += 80) {
          const y = WORLD_H + 43 + layer * 100 + 24 * Math.sin(x / 190 + layer * .65);
          if (x === -40) bedrock.moveTo(x, y);
          else bedrock.lineTo(x, y);
        }
        bedrock.strokePath();
      }
      this.world.add(bedrock);
    }
  }

  private drawBottom(dt: number): void {
    const reduced = this.sceneryMotion.matches;
    const motion = !reduced && !this.paused;
    if (motion) this.bottomTime += dt;
    if (motion && this.bottomFx.length) {
      for (const [i, o] of this.bottomFx.entries()) {
        const img = o as Phaser.GameObjects.Image;
        img.x += dt * (8 + (i % 3) * 4);
        if (img.x > WORLD_W + 200) img.x = -200;
      }
    }
    if (this.river) {
      const g = this.river;
      const visible = this.camY + this.cam.height / (2 * this.cam.zoom) >= 1020;
      g.setVisible(visible);
      if (!visible) return;
      const frame = reduced ? 0 : Math.floor(this.bottomTime * (this.app.touchGraphics ? 12 : 20));
      if (frame === this.riverFrame) return;
      this.riverFrame = frame;
      g.clear();
      g.fillGradientStyle(0x392047, 0x392047, 0x090714, 0x090714, .88);
      g.fillRect(-400, 1140, WORLD_W + 800, 260);
      // Short broken reflections leave open water between the warm and cool streaks.
      const count = this.app.touchGraphics ? 27 : 46;
      const t = reduced ? 0 : this.bottomTime;
      for (let i = 0; i < count; i++) {
        const u = (i * 43 % count) / count;
        const wave = Math.sin(t * (1.2 + i % 3 * .26) + i * 2.8);
        const x = -400 + u * (WORLD_W + 800) + wave * 14;
        const y = 1148 + (i % 8) * 12 + wave * 4;
        const length = 21 + i % 5 * 17;
        const warm = i % 4 === 0;
        g.fillStyle(warm ? 0xe3a170 : 0xa78cdb, .18 + wave * .08);
        g.fillEllipse(x, y, length, 2.3, 8);
        g.fillStyle(warm ? 0xffc986 : 0xcbc2ec, .20 + wave * .09);
        g.fillEllipse(x + length * .12, y, length * .37, 1, 8);
      }
    }
  }

  // ───────── 카메라 ─────────

  private minZoom(): number {
    return this.app.viewWidth / (WORLD_W + 240);
  }

  /** 살아 있는 장수가 모두 보이게 */
  private overview(): { x: number; y: number; z: number } {
    const stage = this.battle.collapseCourse;
    if (stage?.wood.length && this.camMode === 'all') {
      const left = Math.min(210,stage.spawns[0]!.x - 130);
      const right = Math.max(...stage.spawns.map(p => p.x+155),...stage.joints.map(j => j.x1+78));
      const lowJoint = Math.max(...stage.joints.map(j => j.y1));
      // On short screens, keep low cut marks above the fixed shot controls.
      const edition = this.battle.cfg.collapseEdition;
      const lowerFocus = (edition === 'atlas' || edition === 'expedition') && this.scale.displaySize.height <= 480 && !this.app.portraitBattle
        ? Math.max(0,lowJoint-766) : 0;
      return {x:(right+left)/2, y:615+lowerFocus, z:Math.min(this.app.viewWidth / (right-left), VIEW_H / 880)};
    }
    if (stage && this.camMode === 'all')
      return this.app.portraitBattle
        ? { x: 1100, y: 606, z: this.app.viewWidth / 1690 }
        : { x: 995, y: 593, z: Math.min(this.app.viewWidth / 1950, VIEW_H / 865) };
    const live = this.battle.fighters.filter((f) => f.alive && f.y < WORLD_H);
    const fs = live.length ? live : this.battle.fighters;
    const x0 = Math.min(...fs.map((f) => f.x)), x1 = Math.max(...fs.map((f) => f.x));
    const y0 = Math.min(...fs.map((f) => f.y)), y1 = Math.max(...fs.map((f) => f.y));
    const map = this.battle.cfg.mapId;
    if (this.camMode === 'all' || map === 'windgate' || map === 'windrift' || (map === 'quarry' && !this.battle.cfg.starterMatch)) {
      const ringOut = mapDef(map).ringOutY;
      const fieldTop = map === 'windgate' ? Math.min(y0, 300) : y0;
      const fieldBottom = Math.max(y1 + 85, ringOut ?? y1 + 180);
      const z = Math.min(this.app.viewWidth / (WORLD_W + 48), VIEW_H / (fieldBottom - fieldTop + 230));
      return { x: WORLD_W / 2, y: (fieldTop + fieldBottom - 125) / 2, z };
    }
    const z = Phaser.Math.Clamp(Math.min(this.app.viewWidth / (x1 - x0 + 430), VIEW_H / (y1 - y0 + 440)), this.minZoom(), 1);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - 80, z };
  }

  /** Tab: 따라가기 → 상대 보기 → 전체 보기 */
  cycleCamera(): void {
    const order: typeof this.camMode[] = ['auto', 'enemy', 'all'];
    this.camMode = order[(order.indexOf(this.camMode) + 1) % order.length]!;
    this.free = false;
    this.userZoom = 1;
    this.app.ui.toast(this.camMode === 'auto' ? '카메라: 따라가기' : this.camMode === 'enemy' ? '카메라: 상대 보기' : '카메라: 전체 보기');
  }

  toggleOverview(): void {
    if (!this.free && this.camMode === 'all') {
      this.recenter();
      return;
    }
    this.free = false;
    this.camMode = 'all';
    this.userZoom = 1;
  }

  /** C·「내 장수로」 단추: 둘러보기를 끝내고 지금 차례 장수를 따라간다 */
  recenter(): void {
    this.free = false;
    this.camMode = 'auto';
    this.userZoom = 1;
  }

  private trackProjectile(b: Battle): Projectile | null {
    const shots = b.projectiles;
    const following = shots.find(p => p.id === this.followId);
    if (following) return following;
    const main = shots.filter(p => p.child !== 'frag');
    const candidates = main.length ? main : shots;
    if (!candidates.length) return null;
    let next = candidates[Math.floor(candidates.length / 2)]!;
    if (this.followId !== null) {
      // When a shell bursts, keep following the nearest surviving part of the volley.
      const distance = (p: Projectile) => Math.hypot(p.x - this.camX, p.y - this.camY);
      for (const p of candidates) if (distance(p) < distance(next)) next = p;
    }
    this.followId = next.id;
    return next;
  }

  private target(): { x: number; y: number; z: number; k: number } {
    const b = this.battle;
    const f = b.cur;
    const W = this.app.viewWidth;
    const mobile = W < 1100;
    // 세로 휴대폰처럼 화면이 좁으면 더 가까이
    const narrow = this.scale.displaySize.width < 560;
    const portrait = this.app.portraitBattle;
    const displayScale = this.scale.displaySize.width / W;
    const zBase = portrait ? Phaser.Math.Clamp(.49 / Math.max(.1, displayScale), 1.23, 1.4)
      : narrow ? 1.18 : mobile ? 1.0 : 1.12;
    const aimLead = Math.min(140, W * .14);
    if (this.camMode === 'all' && b.phase !== 'GAME_OVER') return { ...this.overview(), k: 10 };
    if (this.camMode === 'enemy' && b.isPlayerPhase()) return { x: b.enemy.x, y: b.enemy.y - 90, z: zBase, k: 4 };
    if (!portrait && b.cfg.starterMatch && this.camMode === 'auto' && this.humanTurn() &&
        (b.phase === 'TURN_START' || b.isPlayerPhase())) return { ...this.overview(), k: 5 };
    switch (b.phase) {
      case 'BATTLE_START':
        return { ...this.overview(), k: 2 };
      case 'TURN_START':
        return { x: f.x + (f.angle <= 90 ? 1 : -1) * aimLead, y: f.y - 100, z: zBase, k: 3 };
      case 'AIM':
      case 'MOVE':
      case 'CHARGE':
        return { x: f.x + (f.angle <= 90 ? 1 : -1) * aimLead, y: f.y - 110, z: zBase, k: 4 };
      case 'PROJECTILE_FLIGHT': {
        const p = this.followShot;
        if (p) {
          const z = portrait ? 1.16 : 1.03;
          const leadX = Phaser.Math.Clamp(p.vx * .095, -aimLead, aimLead);
          const leadY = Phaser.Math.Clamp(p.vy * .07, -68, 68);
          return { x: p.x + leadX, y: p.y + leadY, z, k: 12 };
        }
        return { x: this.lastBlast.x, y: this.lastBlast.y - 65, z: zBase, k: 8 };
      }
      case 'EXPLOSION':
      case 'TERRAIN_COLLAPSE': {
        let sx = 0, sy = 0, n = 0;
        for (const r of b.boulders) { sx += r.x; sy += r.y; n++; }
        for (const c of b.chunks) { sx += ((c.minX + c.maxX) / 2) * 2; sy += (c.minY + c.dRow) * 2; n++; }
        if (n) return { x: this.lastBlast.x + Phaser.Math.Clamp((sx / n - this.lastBlast.x) * .25, -110, 110),
          y: this.lastBlast.y - 65 + Phaser.Math.Clamp((sy / n - this.lastBlast.y) * .25, -50, 75), z: portrait ? 1.07 : 0.95, k: 8 };
        return { x: this.lastBlast.x, y: this.lastBlast.y - 65, z: portrait ? 1.12 : 1.0, k: 8 };
      }
      case 'PHYSICS_SETTLING':
      case 'TURN_END': {
        const air = b.fighters.find((x) => !x.onGround && x.y < WORLD_H + 20);
        if (air) return { x: air.x, y: air.y - 60, z: 0.95, k: 5 };
        return { x: this.lastBlast.x, y: this.lastBlast.y - 60, z: 1.0, k: 2.5 };
      }
      case 'GAME_OVER': {
        const ws = b.fighters.filter(x => x.team === b.winner && x.alive);
        if (ws.length === 1) return { x: ws[0]!.x, y: ws[0]!.y - 70, z: 1.15, k: 2 };
        if (ws.length > 1) {
          const cx = ws.reduce((s, x) => s + x.x, 0) / ws.length, cy = ws.reduce((s, x) => s + x.y, 0) / ws.length;
          const spread = Math.max(...ws.map((x) => x.x)) - Math.min(...ws.map((x) => x.x));
          return { x: cx, y: cy - 70, z: Phaser.Math.Clamp(W / (spread + 500), this.minZoom(), 1.15), k: 2 };
        }
        return { ...this.overview(), k: 2 };
      }
    }
    return { x: this.camX, y: this.camY, z: this.camZ, k: 3 };
  }

  private updateCamera(dt: number): void {
    const b = this.battle;
    this.followShot = null;
    if (b.phase !== this.lastPhase) {
      if (b.phase === 'TURN_START' || b.phase === 'PROJECTILE_FLIGHT') {
        this.free = false;
        this.followId = null;
        if (b.phase === 'TURN_START' && this.camMode === 'enemy') this.camMode = 'auto';
      }
      this.lastPhase = b.phase;
    }
    // 키보드 I/J/K/L로 둘러보기
    const pan = input.pan;
    if (input.active && (pan.x || pan.y)) {
      this.free = true;
      this.camX += (pan.x * 620 * dt) / this.camZ;
      this.camY += (pan.y * 620 * dt) / this.camZ;
    }
    this.app.ui.setCameraMode(this.camMode, this.free);
    if (!this.free) {
      if (b.phase === 'PROJECTILE_FLIGHT' && this.camMode !== 'all') this.followShot = this.trackProjectile(b);
      const t = this.target();
      const k = 1 - Math.exp(-dt * (b.phase === 'TURN_START' || b.isPlayerPhase() ? Math.max(8,t.k) : t.k));
      this.camX += (t.x - this.camX) * k;
      this.camY += (t.y - this.camY) * k;
      const z = Phaser.Math.Clamp(t.z * this.userZoom, this.minZoom(), 1.4);
      this.camZ += (z - this.camZ) * (1 - Math.exp(-dt * 6));
      if (this.followShot) {
        const xRoom = this.app.viewWidth * .34 / this.camZ;
        const yRoom = VIEW_H * .33 / this.camZ;
        this.camX = Phaser.Math.Clamp(this.camX, this.followShot.x - xRoom, this.followShot.x + xRoom);
        this.camY = Phaser.Math.Clamp(this.camY, this.followShot.y - yRoom, this.followShot.y + yRoom);
      }
    }
    this.applyCamera();
  }

  private applyCamera(): void {
    const W = this.app.viewWidth;
    const z = Phaser.Math.Clamp(this.camZ, this.minZoom(), 1.5);
    const hw = W / 2 / z, hh = VIEW_H / 2 / z;
    const x0 = -120 + hw, x1 = WORLD_W + 120 - hw;
    this.camX = x0 < x1 ? Phaser.Math.Clamp(this.camX, x0, x1) : WORLD_W / 2;
    const shot = this.followShot;
    const y0 = Math.min(-300, shot ? shot.y - hh : -300) + hh;
    const y1 = Math.max(WORLD_H + 60, shot ? shot.y + hh : WORLD_H + 60) - hh;
    if (y0 < y1) this.camY = Phaser.Math.Clamp(this.camY, y0, y1);
    this.cam.setZoom(z * this.app.renderDensity);
    this.cam.centerOn(this.camX, this.camY);
    this.terrainView.setView(this.camX - hw, this.camY - hh, this.camX + hw, this.camY + hh);
    const cssScale = this.scale.displaySize.width / W * z;
    if (cssScale > 0) {
      const showIdentity = this.camMode === 'all' || cssScale < .4;
      const markerScale = showIdentity ? Phaser.Math.Clamp(.88 / cssScale, 1, 6) : Phaser.Math.Clamp(.72 / cssScale, 1, 3.6);
      for (const fighter of this.fighters) fighter.setMarkerScale(this.battle.cfg.collapse ? Phaser.Math.Clamp(.64 / cssScale, 1, 4) : markerScale,
        showIdentity && !this.battle.cfg.collapse);
      if (this.mineJoints) {
        const scale = Phaser.Math.Clamp(.65 / cssScale, 1, 4);
        if (Math.abs(scale - this.mineLabelScale) > .025) {
          this.mineLabelScale = scale;
          this.paintMineJoints();
        }
      }
      this.ringOutLabel?.setScale(Phaser.Math.Clamp(.55 / cssScale, 1, 4));
    }
  }

  private setupPointer(): void {
    this.input.addPointer(1);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      audio.unlock();
      if (this.drag && this.drag.id !== p.id) {
        const p2 = this.input.manager.pointers.find((q) => q.isDown && q.id !== p.id);
        if (p2) this.pinch = { d: Phaser.Math.Distance.Between(p.x, p.y, p2.x, p2.y), z: this.userZoom };
        return;
      }
      this.drag = { x: p.x, y: p.y, id: p.id };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.pinch) {
        const ps = this.input.manager.pointers.filter((q) => q.isDown);
        if (ps.length >= 2) {
          const d = Phaser.Math.Distance.Between(ps[0]!.x, ps[0]!.y, ps[1]!.x, ps[1]!.y);
          this.userZoom = Phaser.Math.Clamp(this.pinch.z * (d / this.pinch.d), 0.6, 1.5);
          this.camZ = Phaser.Math.Clamp(this.camZ * (d / this.pinch.d) ** 0.05, this.minZoom(), 1.5);
        }
        return;
      }
      if (!this.drag || this.drag.id !== p.id || !p.isDown) return;
      const dx = p.x - this.drag.x, dy = p.y - this.drag.y;
      if (!this.free && Math.hypot(dx, dy) < 8 * this.app.renderDensity) return;
      this.free = true;
      const zoom = this.camZ * this.app.renderDensity;
      this.camX -= dx / zoom;
      this.camY -= dy / zoom;
      this.drag.x = p.x;
      this.drag.y = p.y;
    });
    const up = (p: Phaser.Input.Pointer) => {
      if (this.drag?.id === p.id) this.drag = null;
      if (this.input.manager.pointers.filter((q) => q.isDown).length < 2) this.pinch = null;
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      this.userZoom = Phaser.Math.Clamp(this.userZoom * (dy > 0 ? 1 / 1.1 : 1.1), 0.6, 1.5);
      if (this.free) this.camZ = Phaser.Math.Clamp(this.camZ * (dy > 0 ? 1 / 1.1 : 1.1), this.minZoom(), 1.5);
    });
  }

  // ───────── 입력 ─────────

  pressFire(): void {
    const b = this.battle;
    if (this.paused || !this.humanTurn() || !b.isPlayerPhase()) return;
    if (this.online) {
      if (this.online.room?.fastCharge && (this.chargePreview || b.phase!=='CHARGE'&&!this.pendingFire)) {
        this.pressPreviewFire();
        return;
      }
      if (this.pendingFire?.kind === 'start') {
        this.pendingFire.releaseQueued = true;
        this.app.ui.showFireInput(false, 'release');
      } else if (!this.pendingFire) {
        this.sendOnlineFire();
      }
      return;
    }
    this.firePresses = Math.min(b.phase === 'CHARGE' ? 1 : 2, this.firePresses + 1);
  }

  private pressPreviewFire(): void {
    const b=this.battle;
    const active=this.chargePreview;
    if(active?.released)return;
    const preview:ChargePreview=active??{turn:b.turnNo,start:performance.now(),shownMs:0,released:false,confirmed:false};
    const control=active?{kind:'releaseCharge' as const,holdMs:preview.shownMs}:{kind:'startCharge' as const};
    if(!this.online!.send(b.turnNo,control,()=>{
      if(this.chargePreview===preview)this.chargePreview=null;
    }))return;
    this.chargePreview=preview;
    preview.released=!!active;
    this.app.ui.showFireInput(true,active?'release':undefined);
    this.app.ui.showPower(b.cur,onlineChargePower(preview.shownMs));
  }

  private sendOnlineFire(): void {
    const b = this.battle;
    const charging = b.phase === 'CHARGE';
    const pending: PendingFire = charging
      ? {turn:b.turnNo, kind:'release', power:b.cur.power}
      : {turn:b.turnNo, kind:'start', releaseQueued:false};
    if (!this.online!.send(b.turnNo, {kind:'fire',step:b.stepNo}, () => {
      if (this.pendingFire === pending) this.pendingFire = null;
    })) return;
    this.pendingFire = pending;
    this.app.ui.showFireInput(charging, pending.kind);
  }

  private settleOnlineFire(): void {
    const b = this.battle;
    const preview=this.chargePreview;
    if(preview){
      if(b.turnNo!==preview.turn||!b.isPlayerPhase()||!this.humanTurn()||(preview.confirmed&&b.phase!=='CHARGE')){
        this.chargePreview=null;
      }else{
        preview.confirmed ||= b.phase==='CHARGE';
        if(!preview.released)preview.shownMs=Math.min(MAX_CHARGE_HOLD_MS,Math.round(performance.now()-preview.start));
      }
    }
    const pending = this.pendingFire;
    if (!pending) return;
    if (b.turnNo !== pending.turn || !b.isPlayerPhase() || !this.humanTurn()) {
      this.pendingFire = null;
    } else if (pending.kind === 'start' && b.phase === 'CHARGE') {
      this.pendingFire = null;
      if (pending.releaseQueued && !this.paused) this.sendOnlineFire();
    }
  }

  cancelFire(): void {
    this.firePresses = 0;
    this.pendingFire = null;
    this.chargePreview = null;
    if (this.online) {
      if (this.humanTurn()) {
        this.online.input(this.battle.turnNo,0,0);
        this.online.send(this.battle.turnNo,{kind:'cancel'});
      }
      return;
    }
    if (this.humanTurn()) this.battle.cancelCharge();
  }

  selectWeapon(slot: WeaponSlot): void {
    const b = this.battle;
    if (this.paused || !this.humanTurn() || !b.isPlayerPhase() || this.chargePreview) return;
    if (this.online) { this.online.send(b.turnNo,{kind:'slot',slot}); return; }
    b.selectWeapon(slot);
  }

  flip(): void {
    const b = this.battle;
    if (this.paused || !this.humanTurn() || !b.isPlayerPhase() || b.phase === 'CHARGE' || this.chargePreview) return;
    if (this.online) { this.online.send(b.turnNo,{kind:'flip'}); return; }
    b.setAngle(180 - b.cur.angle);
  }

  private humanTurn(): boolean {
    if (this.online) {
      const room=this.online.room;
      return !!room?.opponentConnected && !this.online.error && this.battle.current===room.you;
    }
    return !this.actors[this.battle.current];
  }

  private applyInputs(budget: { ms: number }): void {
    const b = this.battle;
    const actor = this.actors[b.current];
    for (const a of this.actors) if (a && a !== actor) a.update(b, 0);
    if (actor) {
      const t0 = performance.now();
      actor.update(b, Math.max(0.5, budget.ms));
      budget.ms -= performance.now() - t0;
      return;
    }
    if (!b.isPlayerPhase()) return;
    const f = b.cur;
    b.setMove(input.move);
    b.setAim(input.aimDir(f.angle <= 90 ? 1 : -1));
    if (this.firePresses > 0) {
      this.firePresses--;
      b.setCharge(b.phase !== 'CHARGE');
    }
  }

  // ───────── 사건 → 화면·소리 ─────────

  private handle(events: SimEvent[]): void {
    const b = this.battle;
    const ui = this.app.ui;
    for (const e of events) {
      this.shotReview.record(b, e);
      switch (e.type) {
        case 'battleStart':
          if (b.collapseCourse) {
            const stage = b.collapseCourse;
            ui.banner(`${stage.number}단계 · ${stage.name}`, `${stage.shots}발 안에 상대 ${b.fighters.length - 1}명을 떨어뜨리세요`);
          }
          else ui.battleIntro(b, this.names, e.first);
          audio.ready();
          if (b.fighters.length > 2 && !b.cfg.collapse) {
            this.time.delayedCall(2700, () => ui.toast(b.cfg.freeForAll ? '개인전 · 마지막 한 명이 이겨요'
              : this.mode === 'ai' ? '2:2 · 내 편 장수 둘을 번갈아 조종해요' : '2:2 · 편마다 장수 둘이 번갈아 쏩니다'));
          }
          break;
        case 'turn': {
          audio.stage(b.cfg.mapId);
          input.newTurn();
          this.firePresses = 0;
          const w = e.wind === 0 ? '바람 잔잔' : `바람 ${e.wind > 0 ? '→' : '←'} ${Math.abs(e.wind)}`;
          const pf = b.fighters[e.player]!;
          const who = b.fighters.length > 2 ? `${this.names[e.player]} · ${character(pf.charId).name}` : this.names[e.player]!;
          if (e.turnNo > 1 && !b.cfg.collapse) ui.banner(`${who} 차례`, w, `p${pf.team + 1}`);
          if (e.turnNo > 1) audio.turn(this.humanTurn());
          if (e.wind !== e.prevWind && Math.abs(e.wind - e.prevWind) >= 3) audio.wind();
          break;
        }
        case 'fire': {
          const look = weapon(e.weaponId).look;
          this.effects.muzzle(e.x, e.y, e.angle, look);
          audio.fire(look);
          audio.characterRelease(b.fighters[e.owner]!.charId);
          break;
        }
        case 'ultimate': {
          const w = weapon(e.weaponId);
          ui.banner(w.name, `${character(b.fighters[e.owner]!.charId).name}의 궁극기`, 'ultimate-banner');
          // Silhouettes stay distinct against both bright snow and dark forest arenas.
          const marks = this.add.graphics().setPosition(e.x, e.y).setDepth(26);
          marks.lineStyle(4, w.glow, 0.95);
          switch (e.weaponId) {
            case 'fullTide':
              for (const side of [-1, 1]) {
                for (const offset of [0, 15]) {
                  marks.beginPath().arc(side * (38 + offset), 8, 23, Math.PI, Math.PI * 1.95).strokePath();
                }
              }
              break;
            case 'whiteSky':
              for (const x of [-46, -23, 0, 23, 46]) {
                const y = -53 - (46 - Math.abs(x)) / 2;
                marks.fillStyle(w.glow, 0.9).fillTriangle(x - 4, y, x + 5, y, x - 2, y + 24);
              }
              break;
            case 'beaconRain':
              for (const lean of [-2, -1, 0, 1, 2]) {
                marks.lineBetween(lean * 10, -28, lean * 24, -65 + Math.abs(lean) * 5);
                marks.fillStyle(0xffe8a0).fillCircle(lean * 24, -65 + Math.abs(lean) * 5, 4);
              }
              break;
            case 'cliffBreak':
              for (const side of [-1, 1]) {
                marks.beginPath().moveTo(side * 12, 12).lineTo(side * 32, 1)
                  .lineTo(side * 40, 12).lineTo(side * 65, -3).strokePath();
              }
              break;
            case 'inkAmbush':
              for (const x of [-43, 0, 43]) {
                marks.fillStyle(0x24172f).fillCircle(x, -40, 10).strokeCircle(x, -40, 10);
                marks.fillStyle(0xf4dcff).fillTriangle(x - 6, -42, x + 6, -44, x - 1, -38);
              }
              break;
            case 'fanFestival':
              for (const radius of [28, 44, 60]) {
                marks.beginPath().arc(0, 16, radius, Math.PI * 1.1, Math.PI * 1.9).strokePath();
              }
              break;
          }
          this.tweens.add({targets: marks, y: e.y - 14, scale: 1.18, alpha: 0, delay: 180, duration: 450, onComplete: () => marks.destroy()});
          const seal = this.add.circle(e.x, e.y + 26, 36, w.glow, 0.10).setStrokeStyle(2, w.glow, 0.95).setDepth(25);
          this.tweens.add({targets: seal, scaleX: 2.6, scaleY: 2.6, alpha: 0, duration: 390, onComplete: () => seal.destroy()});
          audio.ultimate();
          break;
        }
        case 'shadow': {
          const f = b.fighters[e.owner]!;
          const art = bodyArt(this.textures, f.charId);
          if (!art) break;
          const echo = this.add.image(e.x, e.y + CHAR_CENTER_Y, art.key)
            .setOrigin(art.originX, 1).setScale(art.scale * 1.05).setFlipX(e.facing < 0)
            .setTintFill(0x8e5acd).setAlpha(.65).setDepth(21);
          this.tweens.add({targets: echo, alpha: 0, y: echo.y - 14, duration: 420, onComplete: () => echo.destroy()});
          break;
        }
        case 'launch':
          audio.whistleStart(e.id, weapon(e.weaponId).look);
          break;
        case 'explode': {
          this.lastBlast = { x: e.x, y: e.y };
          const m = b.terrain.matAt(e.x, e.y) || b.terrain.matAt(e.x, e.y + e.radius * .78) || Mat.Dirt;
          const look = weapon(e.weaponId).look;
          this.effects.explosion(e.x, e.y, e.radius, look, e.big, m);
          if (look === 'fan') {
            const ring = this.add.ellipse(e.x, e.y, e.radius, e.radius * 0.42, 0x8ee2c2, 0.1)
              .setStrokeStyle(2, 0xffdf9a, 0.9).setDepth(28);
            this.tweens.add({ targets: ring, scaleX: 2, scaleY: 2, alpha: 0, duration: 330, onComplete: () => ring.destroy() });
          }
          const stone = m === Mat.Rock || m === Mat.Core || m === Mat.Bedrock || m === Mat.Wall;
          audio.explode(e.radius, m === Mat.Wood ? 'wood' : stone ? 'stone'
            : b.cfg.mapId === 'baekdu' ? 'ice' : 'soil', e.big || e.radius >= 60);
          break;
        }
        case 'damage':
          this.effects.damage(e.x, e.y, e.amount, e.crit, e.cause);
          audio.hit(e.crit, e.cause);
          break;
        case 'drillBreak':
          this.effects.label(e.x, e.y - 36, e.kind === 'exit' ? '관통 폭발!' : '발판 절단!', '#ffdf91');
          audio.rock(210);
          break;
        case 'seekLock':
          this.effects.label(e.x, e.y - 64, '표적 포착!', '#ffdf91');
          audio.select();
          break;
        case 'bounce':
          this.effects.bounce(e.x, e.y, weapon(e.weaponId).look);
          audio.bounce();
          break;
        case 'lightning':
          this.lastBlast = { x: e.x, y: Math.min(e.y, WORLD_H) };
          this.effects.lightning(e.x, Math.min(e.y, WORLD_H), this.cam.worldView.y - 40);
          audio.thunder();
          break;
        case 'split':
          this.effects.split(e.x, e.y);
          audio.split();
          break;
        case 'fuse':
          this.effects.fuse(e.x, e.y);
          audio.fuse();
          break;
        case 'debris':
          this.effects.debrisPuff(e.x, e.y, e.count, e.mat);
          break;
        case 'chunkLand':
          this.effects.chunkLand(e.x, e.y, e.size, e.speed);
          audio.rumble(e.size);
          break;
        case 'rockHit':
          this.effects.rockHit(e.x, e.y, e.speed);
          if (this.t - this.rockSfxT > 0.08) { audio.rock(e.speed); this.rockSfxT = this.t; }
          break;
        case 'land':
          this.effects.land(b.fighters[e.target]!.x, b.fighters[e.target]!.y, e.speed);
          audio.land(e.speed);
          break;
        case 'death': {
          const f = b.fighters[e.target]!;
          this.effects.soul(f.x, Math.min(f.y, WORLD_H));
          this.effects.label(f.x, Math.min(f.y, WORLD_H - 40) - 70, e.cause === 'fall' ? '낙사!' : '쓰러짐!', '#ffd0c0');
          if (e.cause === 'fall') audio.fall();
          break;
        }
        case 'timeout':
          ui.toast('시간이 다 됐어요. 차례를 넘깁니다');
          break;
        case 'heal':
          this.effects.heal(e.x, e.y, e.amount);
          break;
        case 'trait': {
          const text = e.kind === 'steady' ? '자리 잡은 포격!' : e.kind === 'eagle' ? '명중!' : e.kind === 'shove' ? '날려 버렸다!' : '철갑!';
          const color = e.kind === 'steady' ? '#ffd36a' : e.kind === 'eagle' ? '#9ad8ff' : e.kind === 'shove' ? '#a8ff8a' : '#d8dde6';
          this.effects.label(e.x, e.y, text, color);
          break;
        }
        case 'gameOver': {
          const w = e.winner;
          if (!b.cfg.collapse || w === 0)
            for (const f of b.fighters) if (f.team === w && f.alive) this.effects.confetti(f.x, f.y - 40);
          const you = this.online?.room?.you;
          const iWon = b.cfg.collapse ? w === 0 : you !== undefined ? w===b.fighters[you]?.team : this.mode === 'local' ? w !== -1 : w === 0;
          this.time.delayedCall(220, () => (w === -1 ? audio.draw() : iWon ? audio.victory() : audio.defeat()));
          if (b.collapseCourse) {
            const stage = b.collapseCourse;
            const record = collapseRecord(b.fighters, b.terrain,stage.joints);
            if (!stage.wood.length) keepCollapseBest(record);
            this.resultTimer = this.time.delayedCall(900, this.app.finishCollapse(stage,w === 0,record));
          } else this.resultTimer = this.time.delayedCall(900, () => ui.showResult(b, this.names, this.online?.room??undefined));
          break;
        }
        default:
          break;
      }
    }
  }

  private paintMineJoints(): void {
    const guide = this.mineJoints;
    if (!guide) return;
    guide.clear();
    const b = this.battle;
    const stage = b.collapseCourse!;
    const outerJointX = Math.max(...stage.joints.map(joint => joint.x1));
    const shown = new Set<number | null>();
    for (const [index, { x0, y0, x1, y1, seat, label: custom }] of stage.joints.entries()) {
      const label = this.mineLabels[index]!;
      label.setVisible(false);
      if (seat !== null && !b.fighters[seat]?.alive) continue;
      const y = (y0 + y1) / 2;
      let wood = false;
      for (let x = x0 + 3; x < x1; x += 6) {
        if (b.terrain.matAt(x, y) === Mat.Wood) { wood = true; break; }
      }
      if (!wood) continue;
      if (!custom && shown.has(seat)) {
        guide.fillStyle(0xffbd65).fillCircle((x0+x1)/2,y,5);
        continue;
      }
      shown.add(seat);
      const scale = this.mineLabelScale;
      // Keep the callouts inside the arena and clear of the fighters on small screens.
      const narrow = scale > 1.35;
      const compact = narrow && this.scale.displaySize.width <= 360;
      const isHorizontalJoint = !!custom && x1 - x0 > y1 - y0;
      const pointsInward = isHorizontalJoint && x1 === outerJointX;
      const direction = pointsInward || seat === 1 || (narrow && seat === 2) || (compact && seat === null) ? -1 : 1;
      const start = direction < 0 ? x0 : x1;
      const end = start + direction * (compact && seat === 2 ? 27 : 49);
      const aboveDeck = isHorizontalJoint && stage.structure && stage.joints.some(joint =>
        joint.seat === seat && joint.y1 - joint.y0 >= joint.x1 - joint.x0 && Math.abs((joint.y0+joint.y1)/2-y) < 125);
      const top = y + (aboveDeck ? -44 : isHorizontalJoint ? 38 + 11 * scale : compact && seat === 2 ? 35 : -26);
      label.setScale(scale).setVisible(true);
      label.setPosition(end + direction * (label.displayWidth / 2 + 5), top);
      guide.lineStyle(3, 0x553927).lineBetween(start, y + 2, end, top + 2);
      guide.lineStyle(2.5, 0xffbb5c).lineBetween(start, y, end, top);
      guide.strokeRoundedRect(label.x - label.displayWidth / 2 - 2, top - label.displayHeight / 2 - 2, label.displayWidth + 4, label.displayHeight + 4, 5);
      guide.fillStyle(0xffbd65).fillCircle(start, y, 4);
    }
  }

  // ───────── 조준 안내·예상 궤적 ─────────

  private drawGuide(terrainChanged: boolean, lockedPower?: number): void {
    const b = this.battle;
    const f = b.cur;
    const visible = b.isPlayerPhase() && f.alive;
    const power = visible && this.app.settings.trajectory && this.humanTurn()
      ? lockedPower ?? (b.phase === 'CHARGE' ? f.power : f.lastPower) : null;
    const key = visible ? `${b.current}:${f.x}:${f.y}:${f.angle}:${power}:${b.wind}` : '';
    if (key === this.guideKey && !terrainChanged) return;
    this.guideKey = key;
    const g = this.guide;
    g.clear();
    if (!visible) return;
    const col = PLAYER_COLORS[f.team]!;
    const launchAngle = b.launchAngle(f);
    const a = launchAngle * DEG;
    const [mx, my] = b.muzzle(f, launchAngle);
    // 각도 호
    const fc = f.angle <= 90 ? 1 : -1;
    const cx = f.x, cy = f.y - 24;
    g.lineStyle(2, 0xffffff, 0.25);
    g.beginPath();
    const tilt = (f.angle - launchAngle) * DEG;
    g.arc(cx, cy, 46, (fc > 0 ? -Math.PI / 2 : Math.PI) + tilt, (fc > 0 ? 0 : -Math.PI / 2) + tilt, false);
    g.strokePath();
    g.lineStyle(3, col, 0.9);
    g.beginPath();
    g.moveTo(mx + Math.cos(a) * 6, my - Math.sin(a) * 6);
    g.lineTo(mx + Math.cos(a) * 34, my - Math.sin(a) * 34);
    g.strokePath();
    g.fillStyle(col, 1);
    g.fillCircle(mx + Math.cos(a) * 38, my - Math.sin(a) * 38, 3.5);
    // 예상 궤적(실제 물리와 같은 계산, 처음 1.1초)
    if (power !== null) {
      const pts = b.previewPath(b.traitOf(f) === 'eagle' ? TRAIT.eaglePreview : 1.1, power);
      for (let i = 2; i < pts.length; i += 3) {
        const p = pts[i]!;
        const k = 1 - i / pts.length;
        g.fillStyle(0xffffff, b.cfg.collapse ? .60 + k * .36 : .15 + k * .6);
        g.fillCircle(p.x, p.y, 1.6 + k * 1.8);
      }
    }
  }

  // ───────── 한 프레임 ─────────

  update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000); // 탭에서 돌아와도 폭주하지 않게
    const b = this.battle;
    this.t += dt;
    if (this.online) {
      this.app.sampleOnlineFrame(this.game.loop.rawDelta);
      if (!this.paused && this.humanTurn() && b.isPlayerPhase())
        this.online.input(b.turnNo,input.move,input.aimDir(b.cur.angle<=90?1:-1));
      const backlog=(this.online.room?.step??0)-b.stepNo;
      // The network clock runs in real time even when Phaser smooths over a slow frame.
      this.acc=Math.min(this.acc+this.game.loop.rawDelta/1000,15*DT);
      const paced=Math.floor(this.acc/DT);
      this.acc-=paced*DT;
      const reserve=b.isPlayerPhase()?3:5;
      const steps=Math.min(20,paced+Math.ceil(Math.max(0,backlog-reserve-paced)/2));
      this.online.advance(b,steps,5);
      this.settleOnlineFire();
    } else if (!this.paused) {
      const fastSettle = !b.projectiles.length && !b.scheduled.length &&
        (b.phase === 'EXPLOSION' || b.phase === 'TERRAIN_COLLAPSE' || b.phase === 'PHYSICS_SETTLING');
      const rate = this.timeScale * (fastSettle ? 2.4 : 1);
      this.acc += dt * rate;
      const maxSteps = Math.ceil(6 * rate);
      let n = 0;
      const budget = { ms: 7 };
      while (this.acc >= DT && n < maxSteps) {
        this.applyInputs(budget);
        b.step();
        this.acc -= DT;
        n++;
        if (fastSettle && (b.phase === 'TURN_START' || b.isPlayerPhase() || b.phase === 'GAME_OVER')) { this.acc = 0; break; }
      }
      if (n >= maxSteps) this.acc = 0;
    }
    this.handle(b.drainEvents());
    const onlineRoom=this.online?.room??undefined;
    if(onlineRoom?.kind==='ranked'&&onlineRoom.done&&b.winner!==null){
      if(!this.rankReported&&b.endReason!=='forfeit'&&(b.winner===-1||b.winner===0||b.winner===1)){
        this.rankReported=true;
        this.online!.reportRanked(b.winner);
      }
      this.app.ui.updateRankResult(onlineRoom);
    }

    // 그리기
    const terrainChanged = b.terrain.dirty.length > 0;
    if (terrainChanged && b.cfg.collapse) this.paintMineJoints();
    const tileLimit = this.app.touchGraphics ? 3 : this.app.settings.quality === 'low' ? 6 : 12;
    this.terrainView.flush(tileLimit, this.online || this.app.touchGraphics ? 3 : Infinity);
    this.terrainView.updateWindFlags(b.wind);
    this.bodies.sync(b, this.t);
    this.mineFixtures?.sync(b);
    for (const p of b.projectiles) audio.whistleUpdate(p.id, p.vy);
    const showArrow = b.isPlayerPhase() || b.phase === 'TURN_START';
    this.fighters.forEach((v, i) => v.update(b, dt, b.current === i, showArrow && b.current === i));
    const previewPower=this.chargePreview?onlineChargePower(this.chargePreview.shownMs):undefined;
    const lockedPower = previewPower ?? (this.pendingFire?.kind === 'release' ? this.pendingFire.power : undefined);
    this.drawGuide(terrainChanged, lockedPower);
    this.updateCamera(dt);
    this.drawBottom(dt);
    const wv = this.cam.worldView;
    this.bg.update(wv.centerX, wv.centerY, this.camZ, dt, b.wind, this.paused);
    if ((b.phase === 'CHARGE' || previewPower!==undefined) && !this.paused) audio.charge(lockedPower ?? b.cur.power);
    else audio.charge(null);

    const actor = this.actors[b.current];
    const previousShot = !actor && b.isPlayerPhase() ? this.shotReview.summary(b) : '';
    const onlineStatus = this.online && b.winner===null
      ? this.online.error || (!this.online.room ? '대전 연결이 종료됐어요.' : !this.online.room.opponentConnected ? '상대의 재접속을 기다리는 중…' :
        b.isPlayerPhase() && this.online.room.connectedSeats?.[b.current] === false ? `${this.names[b.current]} 님의 재접속을 기다리는 중…` :
        b.isPlayerPhase() && !this.humanTurn() ? `${this.names[b.current]} 님이 조준하는 중…` : '')
      : '';
    const status = b.cfg.collapse
      ? b.isPlayerPhase() ? b.collapseCourse?.brief ?? ''
        : b.phase === 'TERRAIN_COLLAPSE' ? '작업대가 무너지는 중…' : ''
      : onlineStatus || (actor && b.isPlayerPhase()
      ? actor.stage === 'think' ? `${character(b.cur.charId).name} AI가 궁리하는 중…` : actor.stage === 'walk' ? '자리를 옮기는 중…' : '조준하는 중…'
      : b.phase === 'TERRAIN_COLLAPSE' ? '땅이 무너지는 중…'
      : !b.isPlayerPhase() && (b.shotDamage.get(b.shotNo) ?? 0) > 0 ? `이번 포격: 상대에게 합계 ${b.shotDamage.get(b.shotNo)} 피해`
      : b.clouds.some((c) => (c.turns[b.current] ?? 0) > 0 && b.inCloud(b.cur, c)) ? '독무 속! 다음 자기 차례가 오기 전에 구름 밖으로 움직이세요'
      : previousShot || (
        b.isPlayerPhase() && b.cur.charId === 'driller' && b.cur.slot === 1 ? '철편 세 발로 조준선과 양옆을 함께 맞힙니다 · 드러난 상대를 노리세요'
      : b.isPlayerPhase() && b.cfg.mapId === 'windgate' ? '돌기둥 위로 고각 사격 · 두 차례마다 바람 반전'
      : b.isPlayerPhase() && b.cfg.mapId === 'windrift' ? '협곡 너머로 장거리 포격 · 맞은편 발판을 끊으면 낙사'
      : b.isPlayerPhase() && b.cfg.mapId === 'bridge' ? '다리를 끊어 상대를 추락시키세요'
      : b.isPlayerPhase() && b.cfg.mapId === 'quarry' && b.cur.charId === 'driller' ? '발판 윗면에 맞혀 밑면까지 절단 · 상대 발밑과 지지점 사이를 노리세요'
      : b.isPlayerPhase() && b.cfg.mapId === 'quarry' && b.turnNo <= 2 ? '중앙 쪽으로 한 단씩 착지 · 마지막 단 밖은 추락'
      : b.isPlayerPhase() && b.cur.slot === 2 ? `${b.weaponOf(b.cur).name} · 힘을 모으고 다시 눌러 발사`
      : b.isPlayerPhase() && b.cur.charId === 'mudang' && b.cur.slot === 0 ? '추적 부적탄 · 날아가는 방향 가까이의 적을 추적'
      : b.isPlayerPhase() && b.cur.charId === 'driller' && b.cur.slot === 0 ? '엄폐 뒤 출구 폭발 · 벽을 관통해 뒤에 숨은 적을 노리세요'
      : b.isPlayerPhase() && b.steadyReady(b.cur) ? '자리 잡은 포격 — 움직이지 않고 쏘면 피해 +15%'
      : ''));
    const aimHint=this.advisor.update(b,!b.cfg.collapse&&this.app.settings.aimHints&&this.humanTurn());
    const firePending = this.chargePreview?.released || this.pendingFire?.kind === 'start' && this.pendingFire.releaseQueued ? 'release' : this.pendingFire?.kind;
    this.app.ui.updateHud(b, { names: this.names, humanTurn: this.humanTurn(), status, aimHint, firePending, lockedPower, ranks:onlineRoom?.ranks });
  }

  // ───────── 시험용 손잡이(?qa=1) ─────────

  private exposeQA(): void {
    if (!new URLSearchParams(location.search).has('qa')) return;
    const scene = this;
    (window as unknown as { __wr: unknown }).__wr = {
      get battle() { return scene.battle; },
      get scene() { return scene; },
      state() {
        const b = scene.battle;
        return {
          phase: b.phase, current: b.current, turnNo: b.turnNo, wind: b.wind, winner: b.winner, endReason: b.endReason,
          hp: b.fighters.map((f) => f.hp), alive: b.fighters.map((f) => f.alive), shots: b.fighters.map((f) => f.stats.shots),
          x: b.fighters.map((f) => f.x), angle: b.fighters.map((f) => f.angle), power: b.cur.power, slot: b.cur.slot,
          mode: scene.mode, controllers: b.cfg.controllers, paused: scene.paused, projectiles: b.projectiles.length,
        };
      },
      speed(k: number) { scene.timeScale = k; },
      /** 숨은 창에서도 화면을 n프레임 돌린다(그리기 포함) */
      frames(n: number) {
        const g = scene.game;
        let t = performance.now();
        for (let i = 0; i < n; i++) { t += 1000 / 60; g.step(t, 1000 / 60); }
      },
      step(n: number) { for (let i = 0; i < n; i++) scene.battle.step(); },
      fire(angle: number, power: number, slot: WeaponSlot = 0) {
        const b = scene.battle;
        if (!b.isPlayerPhase()) return false;
        b.selectWeapon(slot);
        b.setAngle(angle);
        b.fireNow(power);
        return true;
      },
      aimFire(slot?: WeaponSlot) {
        const b = scene.battle;
        if (!b.isPlayerPhase()) return false;
        // 제자리에서 쏘는 계획만(보통 난이도는 움직이지 않는다), 오차 없이
        const plan = new AIPlanner(b, b.current, 'normal', slot === undefined ? undefined : [slot]).runToEnd();
        b.selectWeapon(plan.slot);
        b.setAngle(plan.exact.angle);
        b.fireNow(plan.exact.power);
        return true;
      },
      skip() { scene.battle.skipTurn(); },
      kill(i: number) { const f = scene.battle.fighters[i]!; scene.battle.applyDamage(f, f.hp, f.x, f.y, false, 'blast', -1); },
      setHp(i: number, hp: number) { scene.battle.fighters[i]!.hp = hp; },
      /** 카메라를 한 곳에 고정해 크게 본다(그림 확인용) */
      look(x: number, y: number, z = 1.5) { scene.free = true; scene.camX = x; scene.camY = y; scene.camZ = z; },
    };
  }
}
