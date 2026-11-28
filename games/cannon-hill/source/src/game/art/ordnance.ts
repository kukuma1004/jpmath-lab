type C = CanvasRenderingContext2D;

function ramp(ctx: C, top: number, bottom: number, stops: [number, string][]): CanvasGradient {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}

function paint(ctx: C, path: Path2D, fill: string | CanvasGradient, edge?: string, width = 1): void {
  ctx.fillStyle = fill;
  ctx.fill(path);
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
}

/** A right-facing steel cone with open flutes and a brass mounting collar. */
export function drawDrillBit(ctx: C, length: number, radius: number): void {
  ctx.save();
  ctx.scale(length / 34, radius / 10);
  ctx.lineJoin = 'round';
  const cone = new Path2D('M 0 -9 L 5 -10 L 12 -7.4 L 14 -7.7 L 20 -4.9 L 22 -5 L 27 -2.8 L 34 0 L 27 2.8 L 22 5 L 20 4.9 L 14 7.7 L 12 7.4 L 5 10 L 0 9 Z');
  paint(ctx, cone, ramp(ctx, -10, 10, [
    [0, '#3c485a'], [.15, '#8ca8bb'], [.27, '#e8f2f5'], [.33, '#fffdf5'],
    [.44, '#b4c3cd'], [.58, '#657b8f'], [.81, '#273544'], [1, '#899396'],
  ]), '#1c2631', 1.15);

  ctx.save();
  ctx.clip(cone);
  // The grooves lean forward on the lower half, making each flight read as a helix.
  for (const [x, halfHeight, pitch] of [[5, 9.8, 7.6], [12, 8.1, 6.6], [19, 6.2, 5.4], [25, 4.2, 4.0]]) {
    const groove = new Path2D();
    groove.moveTo(x - 1.5, -halfHeight);
    groove.bezierCurveTo(x + pitch * .62, -halfHeight * .7, x + pitch * .38, halfHeight * .38, x + pitch - 1.2, halfHeight);
    groove.lineTo(x + pitch + .3, halfHeight);
    groove.bezierCurveTo(x + pitch * .63, halfHeight * .34, x + pitch * .95, -halfHeight * .65, x, -halfHeight);
    groove.closePath();
    paint(ctx, groove, ramp(ctx, -halfHeight, halfHeight, [[0, '#f2f4ec'], [.18, '#536c7e'], [.52, '#20313f'], [1, '#101a24']]));

    ctx.strokeStyle = ramp(ctx, -halfHeight, halfHeight, [[0, '#a3b2be'], [.37, '#fffcef'], [.55, '#d6e7ec'], [1, '#6d7f8f']]);
    ctx.lineWidth = .83;
    ctx.beginPath();
    ctx.moveTo(x, -halfHeight);
    ctx.bezierCurveTo(x + pitch * .95, -halfHeight * .65, x + pitch * .63, halfHeight * .34, x + pitch + .3, halfHeight);
    ctx.stroke();
  }
  paint(ctx, new Path2D('M 26 -2.5 L 34 0 L 28 -.25 Z'), '#fff8e9');
  ctx.restore();

  const collar = new Path2D('M -5 -9.4 Q -4 -11 0 -11 L 3 -10 Q 6 0 3 10 L 0 11 Q -4 11 -5 9.4 Z');
  paint(ctx, collar, ramp(ctx, -11, 11, [[0, '#e6b653'], [.23, '#fff0b7'], [.48, '#bf7636'], [.76, '#75472b'], [1, '#ab7535']]), '#352626', 1.1);
  for (const y of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.arc(-1.15, y, 1.12, 0, Math.PI * 2);
    ctx.fillStyle = '#704324';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-1.3, y - .24, .64, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe2a2';
    ctx.fill();
  }
  ctx.restore();
}

/** Arrow dimensions match the 80 × 16 flight texture, with the point on +X. */
export function drawFlightArrow(ctx: C): void {
  const shaft = new Path2D('M 5 6.7 L 62 6.7 L 62 9.3 L 5 9.3 L 2 8 Z');
  paint(ctx, shaft, ramp(ctx, 6.7, 9.3, [[0, '#f9db9b'], [.22, '#b47735'], [.57, '#774329'], [1, '#3b2318']]), '#35221d', .68);
  paint(ctx, new Path2D('M 26 7.1 L 56 7.1 L 53 7.58 L 30 7.58 Z'), '#f2c47b');

  const upperVane = new Path2D('M 22.5 7.6 C 18 2.3 12.5 2.1 1.8 2.3 L 7.4 4.4 L 5.8 4.5 L 12.8 6.5 Z');
  const lowerVane = new Path2D('M 22.5 8.45 C 18.5 13.6 12.6 13.8 1.8 13.7 L 7.4 11.6 L 5.8 11.5 L 12.8 9.5 Z');
  paint(ctx, upperVane, ramp(ctx, 2, 8, [[0, '#f47451'], [.28, '#c23b32'], [.75, '#79262a'], [1, '#451b24']]), '#5d2326', .6);
  paint(ctx, lowerVane, ramp(ctx, 8, 14, [[0, '#521923'], [.6, '#a72b27'], [1, '#f56339']]), '#5d2326', .6);
  paint(ctx, new Path2D('M 3.7 2.85 Q 15.8 2.9 20.7 6.9 Q 13.2 4.15 3.7 2.85 Z M 3.7 13.2 Q 14.9 12.35 20.7 9.05 Q 15.3 13.15 3.7 13.2 Z'), '#ff9b65');
  paint(ctx, new Path2D('M 5 7.5 L 21 7.5 L 22 8.1 L 9 8.45 Z'), '#e4c087');

  const bindings = new Path2D('M 21.5 6.25 L 26 6.25 L 26 9.75 L 21.5 9.75 Z M 54 6 L 61 6 L 61 10 L 54 10 Z');
  paint(ctx, bindings, ramp(ctx, 6, 10, [[0, '#fff6be'], [.29, '#ecb663'], [.7, '#a5662c'], [1, '#70421f']]), '#5b3920', .5);
  ctx.strokeStyle = '#754723';
  ctx.lineWidth = .52;
  ctx.beginPath();
  for (const x of [22.5, 24, 55, 56.5, 58, 59.5]) {
    ctx.moveTo(x, 6.25);
    ctx.lineTo(x + .6, 9.75);
  }
  ctx.stroke();

  const blade = new Path2D('M 58.75 6.35 L 60.6 3.2 L 79 8 L 60.6 12.8 L 58.75 9.65 Z');
  paint(ctx, blade, '#222e3a', '#263340', .76);
  paint(ctx, new Path2D('M 59.1 6.5 L 60.8 3.45 L 78.55 8 L 62.75 7.8 Z'),
    ramp(ctx, 3.45, 8, [[0, '#ffffef'], [.47, '#e0e9eb'], [1, '#8c9caa']]));
  paint(ctx, new Path2D('M 62.75 8 L 78.55 8 L 60.8 12.5 Z'),
    ramp(ctx, 8, 12.5, [[0, '#2d3d50'], [.61, '#485c70'], [1, '#849aaa']]));
  paint(ctx, new Path2D('M 60.8 3.45 L 78.6 7.94 L 61.8 4.45 L 59.9 6.6 Z M 62.4 7.53 L 78.4 7.97 L 62.8 8.16 Z'), '#fffbef');
  paint(ctx, new Path2D('M 60.8 12.45 L 78.55 8.04 L 61.65 11.38 Z'), '#a7bfce');
}

export function drawArrowWake(ctx: C): void {
  const veil = ctx.createLinearGradient(0, 0, 132, 0);
  veil.addColorStop(0, '#69c6ff00');
  veil.addColorStop(.52, '#92dcff68');
  veil.addColorStop(1, '#bcf0ffe5');
  paint(ctx, new Path2D('M 0 8 Q 79 7.2 132 4.35 L 132 9.15 Q 63 9.25 0 8 Z'), veil);
  const threads = ctx.createLinearGradient(10, 0, 132, 0);
  threads.addColorStop(0, '#abe4ff00');
  threads.addColorStop(.5, '#cfedff70');
  threads.addColorStop(.9, '#eafaffed');
  threads.addColorStop(1, '#fffdf6');
  paint(ctx, new Path2D('M 10 7.7 Q 87 6.9 132 5.6 L 132 7.2 Q 79 7.95 10 7.7 Z M 27 9.25 Q 87 9.85 132 8.15 L 132 9.05 Q 90 11 27 9.25 Z'), threads);

  for (const [x, y, r] of [[110, 3, .9], [119.5, 10.85, 1.1], [125, 2.3, 1.4]]) {
    const mote = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
    mote.addColorStop(0, '#fffdf3');
    mote.addColorStop(.35, '#d9f6ffb5');
    mote.addColorStop(1, '#c2ecff00');
    ctx.fillStyle = mote;
    ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
}

export function drawArrowGlint(ctx: C): void {
  ctx.save();
  ctx.translate(17, 10);
  ctx.scale(1.62, .49);
  const bloom = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
  bloom.addColorStop(0, '#fff4d6a8');
  bloom.addColorStop(.36, '#ffdfab46');
  bloom.addColorStop(1, '#ffe8b800');
  ctx.fillStyle = bloom;
  ctx.fillRect(-10, -10, 20, 20);
  ctx.restore();
  const sheen = ctx.createLinearGradient(0, 0, 34, 0);
  sheen.addColorStop(0, '#ffe9b800');
  sheen.addColorStop(.52, '#fff9e3e0');
  sheen.addColorStop(1, '#ffe9b800');
  paint(ctx, new Path2D('M 0 10 Q 14.5 9.65 16.65 9 L 17 6.25 L 17.6 9.1 Q 21 9.75 34 10 Q 21 10.3 17.6 10.95 L 17 13.75 L 16.55 11 Q 14 10.38 0 10 Z'), sheen);
}
