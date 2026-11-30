import { Mat, type Terrain } from '../terrain/terrain';
import { hash2 } from '../utils/rng';

type Beds = readonly [width: number, height: number, tilt: number, light: string, face: string, shadow: string];
const BEDS: Record<string, Beds> = {
  windgate: [31, 47, -.08, '#d9d7ba', '#8ea4aa', '#2f454c'],
  quarry: [46, 23, -.34, '#dec7a1', '#92b4cc', '#263e56'],
  windrift: [38, 15, -.09, '#f0c692', '#a19bae', '#303449'],
  bridge: [45, 31, .61, '#d3af8d', '#a49eb5', '#3e3558'],
  sanseong: [39, 22, .20, '#daad75', '#a38676', '#49333e'],
  baekdu: [38, 27, -.52, '#c6b6d7', '#8c7797', '#302234'],
  forest: [36, 21, -.24, '#a5bb9e', '#737d9a', '#272644'],
  cloud: [42, 29, .30, '#e6d7ae', '#c3b8a6', '#50577d'],
  underworld: [48, 23, -.23, '#bfb1e3', '#6d7fa8', '#261936'],
  meadow: [42, 19, .12, '#d2b17a', '#a68860', '#523c2e'],
};

/** A fine bevel sits inside the live mask; carved rims receive the same light. */
export function paintRimBevel(ctx: CanvasRenderingContext2D, terrain: Terrain, map: string, x0: number, y0: number, size: number, cell: number): void {
  const beds = BEDS[map];
  if (!beds) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.lineCap = 'round';
  for (let x = x0; x < x0 + size; x += cell) {
    for (let y = y0; y < y0 + size; y += cell) {
      const mat = terrain.matAt(x, y);
      if (mat === Mat.Empty || mat === Mat.Leaf || mat === Mat.Wood) continue;
      if (terrain.matAt(x, y - cell) !== Mat.Empty) continue;
      const left = terrain.matAt(x - cell, y - cell) !== Mat.Empty;
      const right = terrain.matAt(x + cell, y - cell) !== Mat.Empty;
      ctx.strokeStyle = beds[3];
      ctx.globalAlpha = map === 'underworld' ? .70 : .54;
      ctx.lineWidth = .95;
      ctx.beginPath();
      ctx.moveTo(x + .4, y + (left ? 1.8 : .65));
      ctx.lineTo(x + cell - .3, y + (right ? 1.8 : .65));
      ctx.stroke();
      ctx.strokeStyle = beds[5];
      ctx.globalAlpha = .48;
      ctx.lineWidth = .7;
      ctx.beginPath();
      ctx.moveTo(x + .2, y + cell - .7);
      ctx.lineTo(x + cell, y + cell - (right ? 1.6 : .7));
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Broad painted faces follow the tile mask, including freshly exposed edges. */
export function paintRockPlanes(ctx: CanvasRenderingContext2D, terrain: Terrain, map: string, seed: number, x0: number, y0: number, size: number): void {
  const beds = BEDS[map];
  if (!beds) return;
  const [w, h, tilt, light, face, shade] = beds;
  const pad = Math.max(w, h) + 4;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let gy = Math.floor((y0 - pad) / h); gy <= Math.ceil((y0 + size + pad) / h); gy++) {
    for (let gx = Math.floor((x0 - pad) / w); gx <= Math.ceil((x0 + size + pad) / w); gx++) {
      const chance = hash2(gx, gy, seed + 57);
      if (chance < .41) continue;
      const x = (gx + hash2(gx, gy, seed + 83)) * w;
      const y = (gy + hash2(gx, gy, seed + 60)) * h;
      const material = terrain.matAt(x, y);
      const exposedStone = material === Mat.Rock || material === Mat.Core;
      const exposedSoil = material === Mat.Dirt && chance > (map === 'underworld' ? .65 : .89);
      if (!exposedStone && !exposedSoil) continue;
      const span = w * (.40 + chance * .19);
      const rise = h * (.23 + hash2(gx, gy, seed + 84) * .24);
      const lip = rise * .29 + 1;
      const lean = tilt * span;
      const left = x - span, right = x + span;
      const leftY = y - lean, rightY = y + lean;
      const ridgeX = x + span * (hash2(gx, gy, seed + 27) - .52) * .72;
      const ridgeY = y - rise;
      // Exclude marks whose central ridge would bridge empty space.
      if (terrain.matAt(ridgeX, ridgeY) === Mat.Empty) continue;
      ctx.beginPath();
      ctx.moveTo(left, leftY);
      ctx.lineTo(left + span * .34, leftY - rise * .46);
      ctx.lineTo(ridgeX, ridgeY);
      ctx.lineTo(right - span * .21, rightY - rise * .46);
      ctx.lineTo(right, rightY);
      ctx.lineTo(x + span * .24, y + rise * .39);
      ctx.lineTo(x - span * .45, y + rise * .38);
      ctx.closePath();
      ctx.globalAlpha = exposedSoil ? .14 : .23;
      ctx.fillStyle = face;
      ctx.fill();
      ctx.globalAlpha = exposedSoil ? .13 : .24;
      ctx.strokeStyle = light;
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.moveTo(left + span * .08, leftY - .5);
      ctx.lineTo(left + span * .34, leftY - rise * .46);
      ctx.lineTo(ridgeX, ridgeY);
      ctx.lineTo(right - span * .29, rightY - rise * .56);
      ctx.stroke();
      ctx.globalAlpha = .28;
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(left, leftY);
      ctx.lineTo(x - span * .45, y + rise * .38);
      ctx.lineTo(x + span * .24, y + rise * .39);
      ctx.lineTo(right, rightY);
      ctx.lineTo(right - span * .10, rightY + lip);
      ctx.lineTo(x + span * .14, y + rise * .52 + lip);
      ctx.lineTo(x - span * .54, y + rise * .47 + lip);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Decoration rooted in a surviving exposed dirt cell. */
export function paintGroundCover(ctx: CanvasRenderingContext2D, map: string, x: number, y: number, roll: number): boolean {
  switch (map) {
    case 'underworld':
    case 'baekdu':
    case 'quarry': {
      if (roll < .66) return true;
      const w = 2 + (roll - .54) * 22;
      const r = map === 'underworld' ? .53 : map === 'baekdu' ? .86 : .26;
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.strokeStyle = map === 'underworld' ? '#49304e' : map === 'baekdu' ? '#56364a' : '#746454';
      ctx.lineWidth = .8 + roll * .7;
      ctx.beginPath();
      ctx.moveTo(x - w * r, y + .8);
      ctx.lineTo(x - w * .3, y + w * .72);
      ctx.lineTo(x + w * .39, y + w * .94);
      ctx.lineTo(x + w * .52, y + w * 1.41);
      ctx.stroke();
      ctx.strokeStyle = map === 'underworld' ? '#c888ae' : map === 'baekdu' ? '#e3b8c3' : '#dfc6a0';
      ctx.lineWidth = .66;
      ctx.beginPath();
      ctx.moveTo(x - w * r + 1, y + 1);
      ctx.lineTo(x - w * .3 + 1, y + w * .72);
      ctx.lineTo(x + w * .32, y + w * .94);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    case 'forest': {
      if (roll < .83) return false;
      const cap = roll > .86 ? '#92d0c0' : '#a48ac9';
      for (let i = 0; i < 2; i++) {
        const dx = x - 4 + i * 7;
        const h = 4 + roll * 5 - i * 3.5;
        ctx.strokeStyle = '#587483';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(dx, y + 1);
        ctx.quadraticCurveTo(dx - 1, y - h * .55, dx + 1.5, y - h);
        ctx.stroke();
        ctx.fillStyle = '#2d3a59';
        ctx.beginPath();
        ctx.ellipse(dx + 1.5, y - h, 3.7 - i * .8, 1.8, -.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cap;
        ctx.beginPath();
        ctx.ellipse(dx + 1.3, y - h - .75, 3.6 - i * .8, 1.75, -.17, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }
    case 'cloud':
    case 'meadow': {
      if (roll < .83) return false;
      const pink = map === 'cloud' || roll > .91;
      for (let i = 0; i < 3; i++) {
        const dx = x - 5 + i * 4;
        const h = 4 + (roll - .74) * 28 + Math.sin(i * 3.8 + roll * 9) * 3;
        const blossomX = dx + (i - .7) * 2.5;
        ctx.strokeStyle = i === 1 ? '#96ae70' : '#718c5b';
        ctx.lineWidth = .9;
        ctx.beginPath();
        ctx.moveTo(dx, y + 1);
        ctx.quadraticCurveTo(dx + 2, y - h * .55, blossomX, y - h);
        ctx.stroke();
        for (let petal = 0; petal < 4; petal++) {
          const a = petal * Math.PI / 2;
          ctx.fillStyle = pink ? '#ecc4d3' : '#f8e9a9';
          ctx.beginPath();
          ctx.ellipse(blossomX + Math.cos(a) * 1.25, y - h + Math.sin(a) * 1.18, 1.05, .68, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#d69f61';
        ctx.fillRect(blossomX - .49, y - h - .45, .95, .95);
      }
      return true;
    }
    default:
      return false;
  }
}
