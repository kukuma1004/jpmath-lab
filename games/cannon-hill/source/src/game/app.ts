import Phaser from 'phaser';
import { VIEW_H, VIEW_W_MAX, VIEW_W_MIN } from './config/constants';
import { ALIEN, CHARACTERS } from './data/characters';
import { resolveLocalCharacterPicks } from './data/randomRoster';
import { campaignBattle, type MineStage } from './collapse/stages';
import { CanyonDraw, loadCampaign, recordClear, stageUnlocked } from './collapse/progress';
import type { CollapseEdition } from './collapse/rank';
import { CollapseMenu } from './collapse/menu';
import type { CollapseRecord } from './collapse/course';
import { MAPS } from './data/maps';
import { makePortrait } from './art/characters';
import { artKey, bodyArt, makeArtPortrait, projectileIcons } from './art/artAssets';
import { loadSettings, particleScale, saveSettings, type Settings } from './settings';
import { UI, type Mode } from './ui/ui';
import { audio } from './audio/audio';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { BattleScene } from './scenes/BattleScene';
import type { BattleConfig } from './combat/types';
import { TargetRange } from './target/range';
import { OnlineClient, onlineEnabled } from './online/client';
import { OnlineLobby } from './online/lobby';
import { GroupRenderBudget } from './render/groupRenderBudget';

function viewWidth(): number {
  const w = window.innerWidth || 1280, h = window.innerHeight || 720;
  return Math.round(Math.min(VIEW_W_MAX, Math.max(VIEW_W_MIN, (VIEW_H * w) / h)));
}

const PORTRAIT_BATTLE = '(orientation: portrait) and (max-width: 820px)';
const TABLET_RENDER_AREA = 1_900_000;

export class App {
  settings: Settings;
  ui: UI;
  game!: Phaser.Game;
  mode: Mode = 'ai';
  readonly touchGraphics = matchMedia('(pointer: coarse)').matches;
  private target: TargetRange | null = null;
  private collapseMenu: CollapseMenu | null = null;
  private collapseEdition: CollapseEdition = 'atlas';
  private readonly collapseProgress = {
    atlas:loadCampaign('atlas'),
    expedition:loadCampaign('expedition'),
    canyon:loadCampaign('canyon'),
    classic:loadCampaign('classic'),
  };
  private readonly canyonDraw = new CanyonDraw();
  private readonly online: OnlineClient | null = onlineEnabled ? new OnlineClient(() => this.onlineChanged()) : null;
  private lobby: OnlineLobby | null = null;
  private onlinePlaying = false;
  private groupRenderBudget: GroupRenderBudget | null = null;
  private leavingOnline = false;
  private field = document.querySelector<HTMLElement>('#game')!;
  private resizeFrame = 0;
  last: { mode: Mode; picks: string[]; mapId: string; starterMatch: boolean; freeForAll: boolean } | null = null;

  constructor() {
    this.settings = loadSettings();
    audio.setVolumes(this.settings.bgm, this.settings.sfx);
    this.ui = new UI(document.getElementById('ui')!, this.settings, {
      startBattle: (mode, picks, mapId, freeForAll) => this.startBattle(mode, picks, mapId, false, freeForAll),
      quickBattle: () => this.startBattle('ai', ['general', 'archer'], 'quarry', true),
      targetRange: () => this.openTargetRange(),
      ladder: () => this.openTargetRange(true),
      collapse: () => this.openCollapse('atlas'),
      collapseStages: () => this.openCollapse(),
      collapseNext: () => this.startCollapse((this.battleScene()?.battle.cfg.collapseStage ?? 1) + 1),
      online: this.online ? () => this.openOnline() : undefined,
      onlineGroups: this.online?.groups,
      toTitle: () => this.toTitle(),
      rematch: () => this.rematch(),
      rechar: () => { this.toTitle(); this.ui.openChars(this.last?.mode ?? 'ai'); },
      resume: () => this.resume(),
      restart: () => this.rematch(),
      pause: () => this.pause(),
      weapon: (slot) => this.battleScene()?.selectWeapon(slot),
      flip: () => this.battleScene()?.flip(),
      fire: () => this.battleScene()?.pressFire(),
      cancelFire: () => this.battleScene()?.cancelFire(),
      camera: () => this.battleScene()?.toggleOverview(),
      recenter: () => this.battleScene()?.recenter(),
      settingsChanged: (s) => this.applySettings(s),
    });
  }

  private rematch(): void {
    if (this.onlinePlaying) { this.leaveOnline(true); return; }
    const battle = this.battleScene()?.battle;
    if (battle?.cfg.collapse) { this.startCollapse(battle.cfg.collapseStage ?? 1); return; }
    if (!this.last) return;
    const {mode, picks, mapId, starterMatch, freeForAll} = this.last;
    this.startBattle(mode, picks, mapId, starterMatch, freeForAll);
  }

  boot(): void {
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#0d0a09',
      width: viewWidth(),
      height: VIEW_H,
      scale: { mode: Phaser.Scale.FIT, expandParent: false },
      render: { antialias: true, pixelArt: false, roundPixels: false, powerPreference: 'high-performance' },
      fps: { target: 60, smoothStep: true },
      input: { activePointers: 3 },
      disableContextMenu: true,
      banner: false,
      scene: [BootScene, TitleScene, BattleScene],
      callbacks: { preBoot: (g) => g.registry.set('app', this) },
    });
    const stage = document.querySelector<HTMLElement>('.battle-window')!;
    const queueResize = () => {
      if (this.resizeFrame) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        let width = viewWidth();
        let height = window.innerHeight;
        if (this.portraitBattle) {
          const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
          document.body.style.setProperty('--visible-height', `${Math.floor(viewportHeight)}px`);
          document.body.style.setProperty('--field-top', `${stage.offsetTop}px`);
          document.body.style.setProperty('--field-height', `${stage.offsetHeight}px`);
          if (stage.offsetHeight > 0) {
            height = stage.offsetHeight;
            width = Math.round(Math.min(VIEW_W_MAX, Math.max(360, (VIEW_H * this.field.clientWidth) / stage.offsetHeight)));
          }
        }
        const density = Math.min(this.tabletDensity(width, height), this.groupRenderBudget?.densityLimit ?? Infinity);
        const rasterWidth = Math.round(width * density);
        const rasterHeight = VIEW_H * density;
        if (rasterWidth !== this.game.scale.width || rasterHeight !== this.game.scale.height) {
          this.game.scale.setGameSize(rasterWidth, rasterHeight);
        } else this.game.scale.refresh();
      });
    };
    new ResizeObserver(queueResize).observe(stage);
    window.addEventListener('resize', queueResize);
    window.visualViewport?.addEventListener('resize', queueResize);
    this.resizeBattle = queueResize;
    document.addEventListener('visibilitychange', () => {
      audio.suspend(document.hidden);
      this.groupRenderBudget?.discardSamples();
      // 탭을 가리면 멈추기만 한다(이미 멈춰 있으면 그대로 둔다)
      if (document.hidden && !this.onlinePlaying) this.pauseOnly();
    });
  }

  private tabletDensity(width: number, fieldHeight: number): number {
    if (!document.body.classList.contains('in-battle') || !this.touchGraphics || this.settings.quality === 'low' ||
        Math.min(window.innerWidth, window.innerHeight) < 600) return 1;
    const cssHeight = Math.min(fieldHeight, this.field.clientWidth * VIEW_H / width);
    const screenLimit = cssHeight * window.devicePixelRatio / VIEW_H;
    for (const density of [1.5, 1.25]) {
      if (screenLimit >= density && Math.round(width * density) * VIEW_H * density <= TABLET_RENDER_AREA) {
        return density;
      }
    }
    return 1;
  }

  get renderDensity(): number { return this.game.scale.height / VIEW_H; }
  get viewWidth(): number { return this.game.scale.width / this.renderDensity; }

  sampleOnlineFrame(frameMs: number): void {
    if (this.groupRenderBudget && !document.hidden && this.groupRenderBudget.sample(frameMs)) this.resizeBattle();
  }

  get portraitBattle(): boolean {
    return document.body.classList.contains('in-battle') && matchMedia(PORTRAIT_BATTLE).matches;
  }

  battleScene(): BattleScene | null {
    const s = this.game?.scene.getScene('battle') as BattleScene | null;
    return s && this.game.scene.isActive('battle') ? s : null;
  }

  onBooted(): void {
    const tex = this.game.textures;
    this.ui.projectileIcon = projectileIcons(tex);
    for (const c of [...CHARACTERS, ALIEN]) {
      const art = bodyArt(tex, c.id) !== null;
      let normal: string | undefined, flip: string | undefined;
      let happy: string | undefined, hurt: string | undefined, bust: string | undefined, bustFlip: string | undefined;
      this.ui.portraits[c.id] = {
        get normal() { return normal ??= makeArtPortrait(tex, c.id, 256) ?? makePortrait(c.id, 192, 'normal'); },
        get flip() { return flip ??= makeArtPortrait(tex, c.id, 256, { flip: true }) ?? makePortrait(c.id, 192, 'normal', true); },
        get happy() { return art ? this.normal : happy ??= makePortrait(c.id, 192, 'happy'); },
        get hurt() { return art ? this.normal : hurt ??= makePortrait(c.id, 192, 'hurt'); },
        get bust() { return bust ??= makeArtPortrait(tex, c.id, 128, { bust: true }) ?? this.normal; },
        get bustFlip() { return bustFlip ??= makeArtPortrait(tex, c.id, 128, { bust: true, flip: true }) ?? this.flip; },
      };
    }
    // Seed-1 previews use the battle renderer and are loaded only when a picker needs them.
    for (const map of MAPS) this.ui.mapThumbs[map.id] = `art/map_${map.id}-battle.webp`;
    this.ui.hideLoading();
    this.ui.showTitle(this.collapseProgress.atlas);
    audio.playBgm('title');
    const invite=new URLSearchParams(location.search).get('room')?.toUpperCase()??'';
    if(this.online?.groups&&/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/.test(invite))this.openOnline();
  }

  private applySettings(s: Settings): void {
    saveSettings(s);
    audio.setVolumes(s.bgm, s.sfx);
    const bs = this.battleScene();
    if (bs) {
      bs.effects.shakeK = s.shake;
      bs.effects.quality = particleScale(s.quality, this.touchGraphics);
    }
    this.resizeBattle();
  }

  /** chars는 장수 순서([1팀, 2팀] 또는 [1팀, 2팀, 1팀, 2팀]) */
  startBattle(mode: Mode, picks: string[], mapId: string, starterMatch = false, freeForAll = false): void {
    this.mode = mode;
    this.ui.mode = mode;
    this.last = { mode, picks, mapId, starterMatch, freeForAll };
    if (!starterMatch) {
      const keep = [...this.settings.lastChars];
      picks.forEach((pick, i) => (keep[i] = pick));
      this.settings.lastChars = keep;
      this.settings.lastMap = mapId;
      saveSettings(this.settings);
    }
    const seed = (Math.random() * 2 ** 31) | 0;
    const chars = resolveLocalCharacterPicks(picks, seed);
    const cfg: BattleConfig = {
      mapId, seed, chars,
      // AI 개인전에서는 1P만, AI 팀전에서는 1팀 장수만 사람이 조작한다.
      controllers: chars.map((_, i) => (mode === 'ai' && (freeForAll ? i > 0 : i % 2 === 1) ? 'ai' : 'human')),
      difficulty: starterMatch ? 'easy' : this.settings.difficulty,
      turnTime: starterMatch ? 45 : this.settings.turnTime,
      // 네 명이 싸우는 판정전은 한 장수가 쏘는 횟수를 맞추기 위해 턴 수를 두 배로 둔다.
      turnLimit: starterMatch ? 0 : this.settings.turnLimit * (chars.length / 2),
      starterMatch,
      freeForAll,
    };
    this.playBattle(cfg, mode);
  }

  private openCollapse(edition = this.collapseEdition): void {
    this.collapseMenu?.destroy();
    this.collapseEdition = edition;
    const progress = this.collapseProgress[edition];
    const sm = this.game.scene;
    if (sm.isActive('battle') || sm.isPaused('battle')) sm.stop('battle');
    this.setBattleLayout(false);
    this.ui.only();
    this.collapseMenu = new CollapseMenu(this.ui.root,progress,edition,
      stage => this.startCollapse(stage), () => this.toTitle(), course => this.openCollapse(course));
    audio.playBgm('title');
  }

  private startCollapse(number: number): void {
    const edition = this.collapseEdition;
    const progress = this.collapseProgress[edition];
    if (!stageUnlocked(progress,number)) return;
    this.collapseMenu?.destroy();
    this.collapseMenu = null;
    this.mode = this.ui.mode = 'local';
    const variant = edition === 'canyon' ? this.canyonDraw.next(number) : 0;
    this.playBattle(campaignBattle(number,edition,variant), 'local');
  }

  finishCollapse(stage: MineStage, cleared: boolean, record: CollapseRecord): () => void {
    const edition = this.collapseEdition;
    const progress = this.collapseProgress[edition];
    const improved = cleared && recordClear(progress, stage.number, record.shots,edition);
    return () => this.ui.showCollapseResult(stage, record, cleared, improved, progress);
  }

  private playBattle(cfg: BattleConfig, mode: Mode): void {
    this.ui.hideResult();
    this.ui.show('pause', false);
    const sm = this.game.scene;
    if (sm.isActive('title')) sm.stop('title');
    if (sm.isActive('battle') || sm.isPaused('battle')) sm.stop('battle');
    sm.start('battle', { cfg, mode });
    this.setBattleLayout(true);
    audio.playBgm('battle');
  }

  private openTargetRange(ladder = false): void {
    if (this.target) return;
    this.game.scene.stop('title');
    this.ui.only();
    const gunner = makeArtPortrait(this.game.textures, 'general', 192, { bodyOnly: true });
    const key = artKey.wpn('general');
    const cannon = gunner && this.game.textures.exists(key) ? this.game.textures.get(key).getSourceImage() as CanvasImageSource : undefined;
    this.target = new TargetRange(this.ui.root, gunner ?? this.ui.portraits.general?.normal ?? '', () => {
      this.toTitle();
      this.ui.root.querySelector<HTMLButtonElement>(ladder ? '.ladder-entry' : '.target-entry')?.focus();
    }, ladder, cannon);
    audio.playBgm('range');
  }

  private openOnline(): void {
    if (!this.online || this.lobby) return;
    this.ui.only();
    this.lobby = new OnlineLobby(this.ui.root,this.online,this.ui,() => this.showTitleScreen());
    audio.playBgm('lobby');
    this.online.start();
  }

  private onlineChanged(): void {
    const client=this.online;
    this.lobby?.render();
    const room=client?.room;
    if (!client || !this.lobby || !room?.config || this.leavingOnline) return;
    this.lobby.destroy();
    this.lobby=null;
    this.onlinePlaying=true;
    document.body.classList.add('online-match');
    const group = room.config.chars.length > 2;
    this.groupRenderBudget = group ? new GroupRenderBudget() : null;
    document.body.classList.toggle('online-group', group);
    this.ui.mode='local';
    this.ui.hideResult();
    const sm=this.game.scene;
    sm.stop('title');
    sm.start('battle',{cfg:room.config,mode:'local',online:client});
    this.setBattleLayout(true);
    audio.playBgm('battle');
  }

  private leaveOnline(lobby: boolean): void {
    if (this.leavingOnline) return;
    this.leavingOnline=true;
    void this.online?.leave().catch(() => {
      // When the connection is already lost, the server handles the reconnect window.
    }).finally(() => {
      this.leavingOnline=false;
      this.showTitleScreen();
      if (lobby) this.openOnline();
    });
  }

  toTitle(): void {
    if (this.onlinePlaying) {
      if (this.online?.room && !this.online.room.done && !window.confirm('온라인 대전에서 나가면 기권패로 처리돼요. 나갈까요?')) return;
      this.leaveOnline(false);
      return;
    }
    this.showTitleScreen();
  }

  private showTitleScreen(): void {
    this.collapseMenu?.destroy();
    this.collapseMenu = null;
    this.lobby?.destroy();
    this.lobby=null;
    this.online?.stop();
    this.onlinePlaying=false;
    this.groupRenderBudget=null;
    document.body.classList.remove('online-match','online-group');
    this.target?.destroy();
    this.target = null;
    const sm = this.game.scene;
    if (sm.isActive('battle') || sm.isPaused('battle')) sm.stop('battle');
    if (!sm.isActive('title')) sm.start('title');
    this.setBattleLayout(false);
    this.ui.showTitle(this.collapseProgress.atlas);
    audio.playBgm('title');
  }

  /** 세로 화면에서는 전투 중에만 게임 화면을 위로 붙인다 */
  private setBattleLayout(on: boolean): void {
    document.body.classList.toggle('in-battle', on);
    this.resizeBattle();
  }

  private resizeBattle = () => {};

  /** Esc·정지 단추: 멈춤과 계속을 오간다 */
  pause(): void {
    const bs = this.battleScene();
    if (!bs || this.ui.isOn('result')) return;
    if (bs.paused && this.ui.isOn('pause')) { this.resume(); return; }
    this.pauseOnly();
  }

  /** 멈추기만 한다(탭 가림 등) */
  pauseOnly(): void {
    const bs = this.battleScene();
    if (!bs || this.ui.isOn('result')) return;
    bs.paused = true;
    audio.pauseFlight(true);
    bs.cancelFire();
    this.ui.show('pause');
  }

  resume(): void {
    const bs = this.battleScene();
    this.ui.show('pause', false);
    this.ui.show('settings', false);
    this.ui.show('howto', false);
    if (bs) {
      bs.paused = false;
      audio.pauseFlight(false);
    }
  }
}
