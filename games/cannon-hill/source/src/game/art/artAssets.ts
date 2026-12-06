import type Phaser from 'phaser';
import { ART as BASE_ART, type ArtData } from './artData';
import { TEX } from './textures';
import { WEAPON_BOX } from './characters';
import type { WeaponDef } from '../data/weapons';

const ART: ArtData = { ...BASE_ART, chars: { ...BASE_ART.chars,
  hwacha: { w: 177, h: 240, footX: 0.525, cx: 0.59 },
  alchemist: { w: 207, h: 240, footX: 0.5, cx: 0.58 },
  driller: { w: 1199, h: 1312, footX: 0.5, cx: 0.58 },
  haewol: { w: 276, h: 360, footX: 0.65, cx: 0.69 },
  seolmae: { w: 325, h: 360, footX: 0.7, cx: 0.71 },
  yeonhwa: { w: 257, h: 360, footX: 0.62, cx: 0.68 },
  mukyeong: { w: 292, h: 360, footX: 0.74, cx: 0.77 },
  dolbi: { w: 276, h: 360, footX: 0.56, cx: 0.59 },
  cheongyeon: { w: 237, h: 360, footX: 0.56, cx: 0.67 },
  alien: { w: 213, h: 360, footX: 0.46, cx: 0.54 },
}, bgs: {
  ...BASE_ART.bgs,
  bridge: { w: 1536, h: 1024 }, quarry: { w: 1536, h: 1024 }, windrift: { w: 1536, h: 1024 },
  meadow: { w: 1672, h: 941 },
  windgate: { w: 1536, h: 1024 },
  'hanging-mine': { w: 1672, h: 941 },
} };

/**
 * 그려 받은 그림(public/art)을 게임에 붙이는 자리 정보.
 * 그림 파일이 없거나 못 불러오면 코드로 그린 임시 그림(characters.ts·textures.ts·backgrounds.ts)을 그대로 쓴다.
 */

/** 장수 몸: 화면 키(월드 px), 앞손 위치(잘라 낸 그림 안의 가로·세로 비율, 오른쪽을 볼 때) */
export interface CharRig {
  height: number;
  hand: [number, number];
}

/** 무기: 화면 너비(월드 px), 쥐는 곳(그림 안의 가로·세로 비율). 그림은 모두 오른쪽을 향한다. */
export interface WeaponRig {
  width: number;
  grip: [number, number];
}

export const CHAR_RIG: Record<string, CharRig> = {
  general: { height: 60, hand: [0.93, 0.713] },
  archer: { height: 63, hand: [0.848, 0.696] },
  dokkaebi: { height: 56, hand: [0.917, 0.644] },
  mudang: { height: 60, hand: [0.907, 0.68] },
  turtle: { height: 58, hand: [0.76, 0.55] },
  gumiho: { height: 62, hand: [0.831, 0.645] },
  hwacha: { height: 64, hand: [0.946, 0.457] },
  alchemist: { height: 62, hand: [0.94, 0.55] },
  driller: { height: 66, hand: [0.9, 0.43] },
  haewol: { height: 64, hand: [0.51, 0.65] },
  seolmae: { height: 64, hand: [0.59, 0.62] },
  yeonhwa: { height: 64, hand: [0.49, 0.62] },
  mukyeong: { height: 64, hand: [0.69, 0.52] },
  dolbi: { height: 64, hand: [0.31, 0.59] },
  cheongyeon: { height: 64, hand: [0.88, 0.59] },
  alien: { height: 64, hand: [0.83, 0.61] },
};

export const WEAPON_RIG: Record<string, WeaponRig> = {
  general: { width: 42, grip: [0.36, 0.6] },
  archer: { width: 30, grip: [0.27, 0.5] },
  dokkaebi: { width: 44, grip: [0.27, 0.48] },
  mudang: { width: 34, grip: [0.33, 0.42] },
  turtle: { width: 40, grip: [0.45, 0.5] },
  gumiho: { width: 28, grip: [0.3, 0.75] },
  hwacha: { width: 38, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  alchemist: { width: 34, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  driller: { width: 42, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  haewol: { width: 42, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  seolmae: { width: 43, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  yeonhwa: { width: 39, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  mukyeong: { width: 42, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  dolbi: { width: 45, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  cheongyeon: { width: 39, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
  alien: { width: 42, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] },
};

export const artKey = {
  char: (id: string) => `art_char_${id}`,
  wpn: (id: string) => `art_wpn_${id}`,
  bg: (id: string) => `art_bg_${id}`,
};

export function preloadArt(load: Phaser.Loader.LoaderPlugin): void {
  load.image('mine-structure', 'art/mine-structure.webp');
  for (const id of Object.keys(ART.chars)) load.image(artKey.char(id), `art/char_${id}.webp`);
  for (const id of Object.keys(ART.weapons)) load.image(artKey.wpn(id), `art/wpn_${id}.webp`);
  for (const id of Object.keys(ART.bgs)) load.image(artKey.bg(id), `art/bg_${id}.webp`);
}

export interface BodyArt {
  key: string;
  scale: number;
  originX: number;
  /** 발에서 앞손까지(오른쪽을 볼 때) */
  handX: number;
  handY: number;
  width: number;
}

export function bodyArt(textures: Phaser.Textures.TextureManager, id: string): BodyArt | null {
  const d = ART.chars[id], rig = CHAR_RIG[id];
  if (!d || !rig || !textures.exists(artKey.char(id))) return null;
  const scale = rig.height / d.h;
  const width = d.w * scale;
  return {
    key: artKey.char(id),
    scale,
    originX: d.footX,
    handX: (rig.hand[0] - d.footX) * width,
    handY: -(1 - rig.hand[1]) * rig.height,
    width,
  };
}

export interface WeaponArt {
  key: string;
  scale: number;
  originX: number;
  originY: number;
}

export function weaponArt(textures: Phaser.Textures.TextureManager, id: string): WeaponArt | null {
  const d = ART.weapons[id], rig = WEAPON_RIG[id];
  if (!d && rig && textures.exists(`wpn_${id}`)) return { key: `wpn_${id}`, scale: rig.width / (WEAPON_BOX.w * TEX), originX: rig.grip[0], originY: rig.grip[1] };
  if (!d || !rig || !textures.exists(artKey.wpn(id))) return null;
  return { key: artKey.wpn(id), scale: rig.width / d.w, originX: rig.grip[0], originY: rig.grip[1] };
}

function source(textures: Phaser.Textures.TextureManager, key: string): CanvasImageSource | null {
  if (!textures.exists(key)) return null;
  return textures.get(key).getSourceImage() as CanvasImageSource;
}

export function projectileIcons(textures: Phaser.Textures.TextureManager): (weapon: WeaponDef, ultimate: boolean) => string | undefined {
  const icons = new Map<string, string>();
  return (weapon, ultimate) => {
    const key = `${weapon.id}|${ultimate}`;
    const cached = icons.get(key);
    if (cached) return cached;
    const sprite = source(textures, `proj_${weapon.look}`);
    if (!(sprite instanceof HTMLCanvasElement)) return undefined;
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const halo = ctx.createRadialGradient(48, 32, 4, 48, 32, 43);
    halo.addColorStop(0, `#${weapon.glow.toString(16).padStart(6, '0')}4d`);
    halo.addColorStop(1, '#ffffff00');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (ultimate) {
      ctx.strokeStyle = '#dfbcff';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(48, 3);
      ctx.lineTo(85, 32);
      ctx.lineTo(48, 61);
      ctx.lineTo(11, 32);
      ctx.closePath();
      ctx.stroke();
    }
    const multiple = weapon.pattern !== 'single' || weapon.behavior === 'split';
    const scale = Math.min((multiple ? 65 : 82) / sprite.width, (multiple ? 35 : 55) / sprite.height);
    const width = sprite.width * scale, height = sprite.height * scale;
    if (multiple) {
      ctx.globalAlpha = .64;
      ctx.drawImage(sprite, 11, 3, width * .8, height * .8);
      ctx.drawImage(sprite, 11, 61 - height * .8, width * .8, height * .8);
      ctx.globalAlpha = 1;
    }
    if (weapon.behavior === 'lightning') {
      ctx.strokeStyle = '#c5e9ff';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(72, 8);
      ctx.lineTo(61, 28);
      ctx.lineTo(77, 26);
      ctx.lineTo(68, 47);
      ctx.stroke();
    }
    ctx.drawImage(sprite, (canvas.width - width) / 2 + (multiple ? 10 : 0), (canvas.height - height) / 2, width, height);
    const icon = canvas.toDataURL();
    icons.set(key, icon);
    return icon;
  };
}

/**
 * 고르기 화면·전투 화면 카드에 쓰는 초상(PNG dataURL). 몸 그림에 무기를 비스듬히 들려 그린다.
 * bust면 머리·어깨만 크게 보이도록 위쪽을 잘라 쓴다.
 */
export function makeArtPortrait(textures: Phaser.Textures.TextureManager, id: string, size: number, opts: { flip?: boolean; bust?: boolean; bodyOnly?: boolean } = {}): string | null {
  const d = ART.chars[id], rig = CHAR_RIG[id];
  const body = source(textures, artKey.char(id));
  if (!d || !rig || !body) return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  if (opts.flip) {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }
  const raw = source(textures, `wpn_${id}`) as HTMLCanvasElement | null;
  const wd = ART.weapons[id] ?? (raw ? { w: raw.width, h: raw.height } : null);
  const wr = WEAPON_RIG[id] ?? { width: WEAPON_BOX.w, grip: [WEAPON_BOX.pivotX / WEAPON_BOX.w, WEAPON_BOX.pivotY / WEAPON_BOX.h] };
  const wimg = opts.bodyOnly ? null : source(textures, artKey.wpn(id)) ?? raw;
  const aspect = d.w / d.h;
  const angle = -Math.PI / 6;
  let unit: number, ox: number, oy: number;
  if (opts.bust) {
    unit = size / .62;
    ox = size / 2 - d.cx * aspect * unit;
    oy = size * .02;
  } else {
    // Frame the combined silhouette, including all four rotated weapon corners.
    let left = 0, right = aspect, top = 0, bottom = 1;
    if (wd && wimg) {
      const width = wr.width / rig.height, height = width * wd.h / wd.w;
      for (const edgeX of [0, 1]) for (const edgeY of [0, 1]) {
        const dx = (edgeX - wr.grip[0]) * width, dy = (edgeY - wr.grip[1]) * height;
        const x = rig.hand[0] * aspect + dx * Math.cos(angle) - dy * Math.sin(angle);
        const y = rig.hand[1] + dx * Math.sin(angle) + dy * Math.cos(angle);
        left = Math.min(left,x); right = Math.max(right,x);
        top = Math.min(top,y); bottom = Math.max(bottom,y);
      }
    }
    unit = size * .96 / Math.max(right-left,bottom-top);
    ox = (size - unit*(right+left)) / 2;
    oy = (size - unit*(bottom+top)) / 2;
  }
  const bw = aspect * unit;
  ctx.drawImage(body, ox, oy, bw, unit);
  if (wd && wr && wimg && !opts.bust) {
    const k = unit / rig.height; // 월드 px → 초상 px
    const ww = wr.width * k, wh = ww * (wd.h / wd.w);
    ctx.save();
    ctx.translate(ox + rig.hand[0] * bw, oy + rig.hand[1] * unit);
    ctx.rotate(angle);
    ctx.drawImage(wimg, -wr.grip[0] * ww, -wr.grip[1] * wh, ww, wh);
    ctx.restore();
  }
  return c.toDataURL('image/png');
}
