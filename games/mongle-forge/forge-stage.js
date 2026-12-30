'use strict';

// 대장간 무대. 배경·모루·검·망치·불꽃을 한 캔버스에 그린다. 게임 규칙은 모르고, 시키는 장면만 보여 준다.
const ForgeStage = (() => {
  const TAU = Math.PI * 2;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const easeOut = t => 1 - (1 - t) ** 3;
  // 길게 누른 시간(ms)이 이 안에 들면 「완벽」
  const SWEET = [470, 670];
  const LIFT = 520;
  const FALL = 88;
  // 원래 공방 그림 두 장. 받침대 윗면이 놓인 자리(floor)에 맞춰 모루를 올린다.
  const scenes = {
    wide: { file: 'workshop-appraisal', ratio: 1.5, cx: .51, floor: .70, lights: [[.04, .60, .26, 1.0], [.822, .20, .17, .7]] },
    tall: { file: 'wardrobe-alcove', ratio: 2 / 3, cx: .5, floor: .775, lights: [[.905, .20, .16, .7], [.5, .765, .3, .45]] },
  };
  const themes = {
    ember: { flame: ['#ffd98a', '#ff8a2b', '#d8360e'], light: '#ff8a3a' },
    azure: { flame: ['#e2f6ff', '#58b6ff', '#1c4fe0'], light: '#5fb0ff' },
    violet: { flame: ['#ffe6ff', '#cf7bff', '#6a22d8'], light: '#c07bff' },
    dawn: { flame: ['#fffbe6', '#ffd36b', '#f08a2e'], light: '#ffd68a' },
  };
  const sparkPalettes = [
    ['#fff6d6', '#ffd070', '#ff8a2a', '#d23a10'],
    ['#fff4fa', '#ffc3dc', '#ff7fb4', '#c43a78'],
    ['#f2feff', '#a6f0ff', '#49b8ff', '#2b58d8'],
    ['#fffef0', '#fff0a0', '#ffd23a', '#c98a10'],
    ['#ff8f8f', '#ffe07a', '#8df0a8', '#8fb4ff'],
  ];
  // 외형마다 다른 성공 장면: [조각 모양, 개수, 움직임, 고리 수]
  const bursts = {
    ember: ['dot', 34, 'fan', 1], leaf: ['leaf', 30, 'swirl', 1], blossom: ['petal', 38, 'swirl', 1],
    glacier: ['shard', 26, 'fan', 2], eclipse: ['crescent', 14, 'ring', 3], comet: ['streak', 22, 'comet', 1],
    aurora: ['ribbon', 9, 'rise', 1], galaxy: ['star', 44, 'orbit', 2], lightning: ['bolt', 9, 'fan', 1],
    anchor: ['drop', 34, 'fountain', 2], gravity: ['dot', 46, 'implode', 2], clockwork: ['gear', 11, 'orbit', 2],
    dawn: ['ray', 15, 'ring', 1], keylight: ['star', 26, 'rise', 2], phoenix: ['feather', 24, 'rise', 1],
    fanblade: ['shard', 20, 'orbit', 2], infinity: ['dot', 54, 'eight', 1],
  };
  const auraShapes = { cinder: 'dot', solar: 'ray', astral: 'star', verdant: 'leaf', frost: 'snow', storm: 'bolt', lunar: 'crescent' };

  function mount(canvas, { asset, art, onTheme }) {
    const ctx = canvas.getContext('2d');
    const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
    const images = new Map(), sprites = new Map();
    let W = 1, H = 1, dpr = 1, U = 100, faceX = 0, faceY = 0, quality = 1;
    let paused = false, frame = 0, last = 0, clock = 0, slowFrames = 0, freeze = 0;
    let theme = 'ember', scene = scenes.wide, sceneH = 1, sceneY = 0, baseY = 0;
    let palette = 0, hammerIndex = 0;
    let sword = null, swordArt = null, hotArt = null, flashArt = null, plume = null;
    let pose = 0, poseTarget = 0, lastWork = -9999;
    let heat = 0, shake = 0, flash = 0, flashColor = '#ffe2a8', dim = 0, whiten = 0, sheen = -1, quiver = 0, drop = 0, chill = 0;
    let shield = -1, shieldColor = '#9fe8ff', ringAt = -1, pillar = -1, hidden = false, magicBloom = -1, gone = 0;
    let press = null, hammer = { mode: 'rest', angle: 26, from: 26, t: 0, show: 0 };
    let onImpact = null, impactPerfect = false, impactCombo = 0;
    const sparks = [], motes = [], pieces = [], rings = [], shards = [], words = [], puffs = [], embers = [], stamps = [];

    function image(src) {
      if (!images.has(src)) {
        const item = new Image();
        item.decoding = 'async';
        item.src = src;
        images.set(src, item);
      }
      return images.get(src);
    }
    const ready = item => item && item.complete && item.naturalWidth > 0;

    function bitmap(w, h) {
      const item = document.createElement('canvas');
      item.width = Math.max(1, Math.round(w)); item.height = Math.max(1, Math.round(h));
      return item;
    }

    function glow(color) {
      const key = 'glow' + color;
      if (!sprites.has(key)) {
        const item = bitmap(64, 64), c = item.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, color); g.addColorStop(.35, color + '88'); g.addColorStop(1, color + '00');
        c.fillStyle = g; c.fillRect(0, 0, 64, 64); sprites.set(key, item);
      }
      return sprites.get(key);
    }

    function piece(shape, color) {
      const key = shape + color;
      if (sprites.has(key)) return sprites.get(key);
      const item = bitmap(64, 64), c = item.getContext('2d');
      c.translate(32, 32); c.fillStyle = c.strokeStyle = color; c.shadowColor = color; c.shadowBlur = 9; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3;
      c.beginPath();
      if (shape === 'leaf' || shape === 'petal' || shape === 'feather') {
        const w = shape === 'feather' ? 6 : shape === 'petal' ? 13 : 9;
        c.moveTo(0, -21); c.bezierCurveTo(w * 1.5, -9, w * 1.2, 13, 0, 21); c.bezierCurveTo(-w * 1.2, 13, -w * 1.5, -9, 0, -21); c.fill();
        c.shadowBlur = 0; c.strokeStyle = '#ffffff99'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 18); c.stroke();
      } else if (shape === 'shard') { c.moveTo(0, -23); c.lineTo(8, 0); c.lineTo(0, 17); c.lineTo(-7, 0); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#ffffffaa'; c.beginPath(); c.moveTo(0, -20); c.lineTo(2, 0); c.lineTo(-5, 0); c.fill(); }
      else if (shape === 'crescent') { c.arc(0, 0, 19, .5, 4.6); c.quadraticCurveTo(9, -3, 17, 9); c.fill(); }
      else if (shape === 'star' || shape === 'ray') { const n = 4; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? (shape === 'ray' ? 2.5 : 5) : 22, a = i * Math.PI / n; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
      else if (shape === 'bolt') { c.moveTo(4, -23); c.lineTo(-7, 2); c.lineTo(1, 1); c.lineTo(-5, 23); c.lineTo(9, -5); c.lineTo(1, -4); c.closePath(); c.fill(); }
      else if (shape === 'gear') { for (let i = 0; i < 20; i++) { const r = i % 4 < 2 ? 20 : 14, a = i * TAU / 20; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.moveTo(7, 0); c.arc(0, 0, 7, 0, TAU, true); c.fill('evenodd'); }
      else if (shape === 'drop') { c.moveTo(0, -17); c.bezierCurveTo(5, -6, 10, 0, 10, 6); c.arc(0, 6, 10, 0, Math.PI); c.bezierCurveTo(-10, 0, -5, -6, 0, -17); c.fill(); }
      else if (shape === 'snow') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); c.lineTo(-Math.cos(a) * 17, -Math.sin(a) * 17); } c.stroke(); }
      else { c.arc(0, 0, 9, 0, TAU); c.fill(); }
      sprites.set(key, item);
      return item;
    }

    // 선은 프레임마다 긋지 않는다. 느린 기기에서 그때마다 멈칫하므로, 한 번 그려 둔 그림을 늘리고 돌려 쓴다.
    function sprite(key, w, h, draw) {
      if (!sprites.has(key)) { const item = bitmap(w, h); draw(item.getContext('2d')); sprites.set(key, item); }
      return sprites.get(key);
    }
    const ring = (color, width, dashed) => sprite('ring' + color + width + !!dashed, 256, 256, c => {
      c.strokeStyle = color; c.shadowColor = color; c.shadowBlur = dashed ? 0 : 8; c.lineWidth = width; if (dashed) c.setLineDash([13, 14]);
      c.beginPath(); c.arc(128, 128, 114, 0, TAU); c.stroke();
    });
    function drawRing(art1, x, y, r, flat) { const k = r * 128 / 114; ctx.drawImage(art1, x - k, y - k * flat, k * 2, k * 2 * flat); }
    const streak = color => sprite('streak' + color, 64, 16, c => {
      const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, color + '00'); g.addColorStop(.55, color); g.addColorStop(1, '#fffdf0');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(44, 1, 58, 2); c.arc(57, 8, 6, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(44, 15, 0, 8); c.fill();
    });
    // (x, y)가 머리, 속도의 반대쪽으로 꼬리를 끈다.
    function drawStreak(color, x, y, vx, vy, k, thick) {
      const long = Math.hypot(vx, vy) * k + thick * 2, a = Math.atan2(vy, vx);
      ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(streak(color), -long, -thick, long + thick * .4, thick * 2); ctx.rotate(-a); ctx.translate(-x, -y);
    }

    function resize() {
      const box = canvas.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return;
      W = box.width; H = box.height;
      dpr = Math.min(devicePixelRatio || 1, quality < .5 ? 1 : quality < 1 ? 1.3 : 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      // 폰처럼 좁은 방은 세로 그림, 넓은 방은 가로 그림
      scene = W / H > .95 ? scenes.wide : scenes.tall;
      const wide = scene === scenes.wide;
      U = Math.min(H * (wide ? .2 : .215), W * .34);
      const floor = H * (wide ? .735 : .79);
      // 그림이 방을 꽉 채우면서 받침대 윗면이 floor에 오는 크기
      sceneH = Math.max(floor / scene.floor, (H - floor) / (1 - scene.floor), W / scene.ratio, W / 2 / scene.ratio / Math.min(scene.cx, 1 - scene.cx));
      sceneY = floor - scene.floor * sceneH;
      baseY = floor; faceX = W / 2; faceY = floor - U * 1.085;
      buildSword();
      if (!frame) paint(0);
    }

    // 큰 그림을 프레임마다 풀지 않도록, 쓸 크기로 한 번만 구워 둔다.
    const baked = new Map();
    function bake(name, source, w, h) {
      w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
      const old = baked.get(name);
      if (old && old.source === source && old.w === w && old.h === h) return old.art;
      if (!ready(source)) return null;
      const art1 = bitmap(w, h), c = art1.getContext('2d');
      c.imageSmoothingQuality = 'high'; c.drawImage(source, 0, 0, w, h);
      baked.set(name, { source, w, h, art: art1 });
      return art1;
    }

    function setTheme(next) { if (theme !== next) { theme = next; onTheme?.(next); } }

    // 달군 검이 모루를 비추는 빛
    const hotAnvil = () => {
      const source = image(art + 'anvil-hot.webp'), color = themes[theme].light;
      return ready(source) && sprite('hot' + color, 1000, 540, c => { c.drawImage(source, 0, 0, 1000, 540); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .45; c.fillStyle = color; c.fillRect(0, 0, 1000, 540); });
    };

    function placement() {
      const lay = sword?.pose.lay ? 1 : 0;
      const S0 = Math.min(W * .8, H * .5), S1 = lay ? Math.min(W * .93, U * 2.55) / Math.max(.8, sword?.pose.length ?? 1.2) : Math.min(U * 1.45, W * .6);
      const thick = lay ? sword.pose.thick * S1 * .5 : 0;
      const showY = Math.max(H * .335, S0 * .5 + 40), layY = lay ? faceY - Math.min(thick * .55, U * .2) : faceY - S1 * ((sword?.pose.bottom ?? .95) - (sword?.pose.cy ?? .5)) + U * .02;
      const t = pose * pose * (3 - 2 * pose);
      const hover = (1 - t) * Math.sin(clock * 1.15) * 6;
      return {
        S: lerp(S0, S1, t), x: lerp(W * .5, faceX + (lay ? U * .04 : 0), t), y: lerp(showY, layY, t) + hover + drop,
        turn: lay ? lerp(Math.sin(clock * .8) * .03, -sword.pose.angle * Math.PI / 180, t) : (1 - t) * Math.sin(clock * .8) * .03,
        t, thick, lay,
      };
    }

    function contact() {
      const S1 = sword?.pose.lay ? Math.min(W * .93, U * 2.55) / Math.max(.8, sword.pose.length) : Math.min(U * 1.45, W * .6);
      if (!sword || hidden) return { x: faceX + U * .1, y: faceY };
      if (!sword.pose.lay) return { x: faceX + U * .05, y: faceY - S1 * (sword.pose.bottom - sword.pose.top) * .82 };
      return { x: faceX + U * .26, y: faceY - Math.min(sword.pose.thick * S1 * .3, U * .24) };
    }

    // 검을 한 번만 래스터로 만들고, 달아오른 빛깔과 번쩍임도 미리 만든다.
    function buildSword() {
      swordArt = hotArt = flashArt = null;
      if (!sword) return;
      const source = image(sword.src);
      if (!ready(source)) { source.addEventListener('load', () => { if (sword && image(sword.src) === source) { buildSword(); if (!frame) paint(0); } }, { once: true }); return; }
      const size = Math.round(Math.min(760, Math.max(260, Math.min(W * .95, H * .62) * dpr)));
      const ratio = source.naturalWidth / source.naturalHeight, w = ratio >= 1 ? size : size * ratio, h = ratio >= 1 ? size / ratio : size;
      const draw = c => c.drawImage(source, (size - w) / 2, (size - h) / 2, w, h);
      swordArt = bitmap(size, size); draw(swordArt.getContext('2d'));
      hotArt = bitmap(size, size);
      let c = hotArt.getContext('2d'); draw(c);
      c.globalCompositeOperation = 'source-atop';
      const p = sword.pose, a = p.angle * Math.PI / 180;
      const hx = (p.cx + Math.cos(a) * p.length * (p.lay ? .14 : 0)) * size, hy = (p.cy + Math.sin(a) * p.length * (p.lay ? .14 : 0)) * size;
      const g = c.createRadialGradient(hx, hy, 0, hx, hy, size * .56);
      g.addColorStop(0, '#fffbe2'); g.addColorStop(.18, '#ffe08a'); g.addColorStop(.42, '#ff8a26e8'); g.addColorStop(.72, '#d8340fa0'); g.addColorStop(1, '#7a120800');
      c.fillStyle = g; c.fillRect(0, 0, size, size);
      flashArt = bitmap(size, size); c = flashArt.getContext('2d'); draw(c); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, size, size);
    }

    let waiting = null;
    function setWeapon(next) {
      const changed = !sword || sword.src !== next.src, source = image(next.src);
      // 새 그림이 다 내려올 때까지는 앞의 검을 그대로 보여 준다.
      if (changed && sword && !ready(source)) { waiting = next; source.addEventListener('load', () => { if (waiting === next) { waiting = null; setWeapon(next); } }, { once: true }); return; }
      waiting = null;
      const plumeSource = next.magic ? image(asset('magic-' + next.magic.id + '-plumes')) : null;
      sword = next; plume = plumeSource; hidden = next.hidden;
      if (changed) buildSword();
      wake();
    }

    // ── 망치질 ─────────────────────────────────
    function lift() {
      poseTarget = 1; lastWork = clock;
      press = { at: performance.now() };
      hammer = { ...hammer, mode: 'lift', from: hammer.angle, t: 0 };
      ringAt = 0;
      wake();
    }
    const charge = () => press ? performance.now() - press.at : 0;
    const inSweet = ms => ms >= SWEET[0] && ms <= SWEET[1];
    function cancel() { press = null; ringAt = -1; hammer = { ...hammer, mode: 'settle', from: hammer.angle, t: 0 }; }
    // 떼는 순간. 결과가 정해질 때까지 망치는 들린 채 기다린다.
    function hold() { press = null; ringAt = -1; if (hammer.mode === 'lift') hammer.mode = 'held'; }
    function strike({ perfect = false, combo = 0 } = {}) {
      return new Promise(resolve => {
        if (paused || document.hidden) { resolve(); return; }
        poseTarget = 1; lastWork = clock; press = null; ringAt = -1;
        onImpact = resolve; impactPerfect = perfect; impactCombo = combo;
        hammer = { ...hammer, mode: 'fall', from: Math.max(hammer.angle, 40), t: 0 };
        wake();
        // 화면이 버벅여도 결과는 제때 나온다.
        setTimeout(() => { if (onImpact === resolve) { hammer = { ...hammer, mode: 'bounce', t: 0, angle: 0 }; impact(); } }, 260);
      });
    }

    function impact() {
      const p = contact(), power = impactPerfect ? 1 : .55;
      lastWork = clock;
      heat = Math.min(1.35, Math.max(heat, .45) + (impactPerfect ? .4 : .22));
      flash = Math.max(flash, impactPerfect ? 1 : .6); flashColor = themes[theme].light;
      if (!reducedQuery.matches) { shake = Math.max(shake, impactPerfect ? 9 : 5); freeze = impactPerfect ? .075 : .035; }
      const colors = sparkPalettes[palette];
      const count = Math.round((impactPerfect ? 46 + Math.min(12, impactCombo) * 6 : 20) * quality);
      for (let i = 0; i < count && sparks.length < 260; i++) {
        const side = i % 2 ? 1 : -1, a = -rand(.02, 1.25), v = rand(150, 620) * (.6 + power * .6) * (U / 150);
        sparks.push({ x: p.x + rand(-10, 10), y: p.y, vx: Math.cos(a) * v * side, vy: Math.sin(a) * v, life: 0, max: rand(.28, .95), size: rand(1, 2.7), c: palette === 4 ? i % 4 : -1, colors });
      }
      rings.push({ x: p.x, y: p.y + U * .06, r: U * .12, grow: U * (impactPerfect ? 4.2 : 2.3), life: 0, max: .36, color: colors[1], flat: .26, width: impactPerfect ? 5 : 3 });
      for (let i = 0; i < 5; i++) puffs.push({ x: p.x + rand(-U * .5, U * .5), y: faceY, vx: rand(-40, 40), vy: -rand(8, 30), r: rand(8, 18), life: 0, max: rand(.5, 1), color: '#c9a98a', a: .11 });
      if (impactPerfect) say(faceX - U * .72, faceY - U * .62, '완벽!', '#fff0b8', impactCombo >= 8 ? 36 : 29);
      const done = onImpact; onImpact = null; done?.();
    }

    function say(x, y, text, color, size = 24, max = .8) { words.push({ x: clamp(x, 60, W - 60), y, text, color, size, life: 0, max }); }

    // ── 결과 장면 ───────────────────────────────
    function suspense(ms) {
      quiver = 1; dim = .5; heat = 1.35;
      return new Promise(resolve => setTimeout(() => { quiver = 0; dim = 0; resolve(); }, ms));
    }

    function success({ effect, color, fresh, record }) {
      const p = contact(), [shape, n, motion, ringCount] = bursts[effect] ?? bursts.ember;
      whiten = 1; sheen = 0; flash = 1; flashColor = color; lastWork = clock;
      const count = Math.round(n * quality * (fresh ? 1.6 : 1) * (reducedQuery.matches ? .4 : 1));
      for (let i = 0; i < count; i++) {
        const u = i / count, a = u * TAU, spread = rand(.6, 1.25);
        const m = { shape, color: i % 5 === 4 ? '#fff6dc' : color, x: p.x, y: p.y, vx: 0, vy: 0, g: 0, spin: rand(-5, 5), rot: rand(0, TAU), size: rand(12, 25) * (U / 150) * (shape === 'dot' ? .5 : 1), life: 0, max: rand(.7, 1.3), motion, a, cx: p.x, cy: p.y, k: spread };
        if (motion === 'fan' || motion === 'comet') { const b = -rand(.15, Math.PI - .15), v = rand(220, 560); m.vx = Math.cos(b) * v * (motion === 'comet' ? 1.5 : 1); m.vy = Math.sin(b) * v; m.g = motion === 'comet' ? 120 : 520; m.rot = b + Math.PI / 2; if (motion === 'comet') m.spin = 0; }
        if (motion === 'fountain') { m.vx = rand(-190, 190); m.vy = -rand(320, 640); m.g = 900; m.spin = 0; m.rot = 0; }
        if (motion === 'swirl') { m.vx = rand(-240, 240); m.vy = -rand(90, 380); m.g = 170; }
        if (motion === 'rise') { m.x += rand(-U * 1.1, U * 1.1); m.vy = -rand(130, 390); m.vx = rand(-30, 30); m.g = -40; m.spin *= .3; }
        if (motion === 'ring') { m.vx = Math.cos(a) * 330 * spread; m.vy = Math.sin(a) * 260 * spread; m.rot = a + Math.PI / 2; m.spin = 0; }
        pieces.push(m);
      }
      for (let i = 0; i < ringCount + (record ? 1 : 0); i++) rings.push({ x: p.x, y: p.y, r: U * .1, grow: U * (4.6 + i * 1.2), life: -i * .09, max: .6, color: i % 2 ? '#fff1c9' : color, flat: .82, width: 4 });
      if (fresh || record) pillar = 0;
      wake();
    }

    function fail() { chill = 1; heat = 0; steam(26); drop = -10; wake(); }
    function steam(n) {
      for (let i = 0; i < n; i++) puffs.push({ x: faceX + rand(-U * 1.1, U * 1.1), y: faceY - rand(0, U * .15), vx: rand(-26, 26), vy: -rand(45, 150), r: rand(14, 34) * (U / 150), life: -rand(0, .25), max: rand(.8, 1.7), color: '#cfe0ea', a: .2 });
    }

    function shatter() {
      const at = placement(), n = 7;
      if (swordArt) {
        const art0 = swordArt, cell = art0.width / n;
        const halves = [0, 1].map(half => {
          const cut = bitmap(art0.width, art0.width), c = cut.getContext('2d');
          c.drawImage(art0, 0, 0); c.globalCompositeOperation = 'destination-in'; c.beginPath();
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * cell, y = j * cell; c.moveTo(x + cell, y); c.lineTo(x, y + cell); if (half) c.lineTo(x, y); else c.lineTo(x + cell, y + cell); c.closePath(); }
          c.fill(); return cut;
        });
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const half of [0, 1]) {
          const cx = (i + .5) * cell - art0.width / 2, cy = (j + .5) * cell - art0.width / 2, k = at.S / art0.width;
          const c = Math.cos(at.turn), s = Math.sin(at.turn);
          const x = at.x + (cx * c - cy * s) * k, y = at.y + (cx * s + cy * c) * k;
          const dx = x - contact().x, dy = y - contact().y, d = Math.hypot(dx, dy) + 20;
          shards.push({ art: halves[half], sx: i * cell, sy: j * cell, cell, half, k, x, y, rot: at.turn, spin: rand(-9, 9), vx: dx / d * rand(160, 480) + rand(-70, 70), vy: dy / d * 190 - rand(170, 520), life: 0, max: rand(1, 1.8) });
        }
      }
      gone = .6; flash = 1; flashColor = '#ffffff'; heat = 0; shake = reducedQuery.matches ? 0 : 15; dim = .35; setTimeout(() => { dim = 0; }, 420);
      for (let i = 0; i < 3; i++) rings.push({ x: faceX, y: faceY - U * .1, r: 10, grow: U * 6, life: -i * .07, max: .5, color: '#dce8ff', flat: .8, width: 3 });
      wake();
    }

    function guard(color, dropped) { shield = 0; shieldColor = color; flash = .8; flashColor = color; if (dropped) steam(8); wake(); }
    function reforge() { pillar = 0; drop = -H * .35; whiten = 1; sheen = 0; wake(); }
    function engrave({ mark, color, slot, ok }) {
      stamps.push({ mark, color, slot, ok, life: 0, max: ok ? 1 : .85 });
      flash = ok ? .8 : .3; flashColor = color; if (ok) { shake = 6; whiten = .7; }
      poseTarget = 1; lastWork = clock; wake();
    }
    function sold() {
      const at = placement();
      for (let i = 0; i < 46 * quality; i++) pieces.push({ shape: 'dot', color: i % 3 ? '#ffd35a' : '#fff3b8', x: at.x + rand(-at.S * .3, at.S * .3), y: at.y + rand(-at.S * .2, at.S * .2), vx: rand(-160, 160), vy: -rand(180, 520), g: 900, spin: 0, rot: 0, size: rand(14, 24), life: 0, max: rand(.8, 1.4), motion: 'fan' });
      wake();
    }
    function awaken(color) { magicBloom = 0; pillar = 0; dim = .6; setTimeout(() => { dim = 0; }, 2400); flash = 1; flashColor = color; for (let i = 0; i < 4; i++) rings.push({ x: W / 2, y: H * .4, r: 10, grow: U * 5, life: -i * .28, max: 1, color, flat: .9, width: 5 }); wake(); }

    // ── 그리기 ─────────────────────────────────
    function step(dt) {
      clock += dt;
      if (freeze > 0) { freeze -= dt; return 0; }
      const held = press || ['fall', 'held', 'lift'].includes(hammer.mode);
      if (!held && clock - lastWork > 2.1) poseTarget = 0;
      pose += (poseTarget - pose) * Math.min(1, dt * (poseTarget ? 15 : 5));
      if (Math.abs(poseTarget - pose) < .002) pose = poseTarget;
      hammer.show += ((held || clock - lastWork < .6 ? 1 : 0) - hammer.show) * Math.min(1, dt * (held ? 20 : 7));
      hammer.t += dt * 1000;
      if (hammer.mode === 'lift') {
        const t = Math.min(1, hammer.t / LIFT);
        hammer.angle = lerp(hammer.from, 66, easeOut(t)) + (hammer.t > SWEET[1] ? Math.sin(clock * 46) * 1.1 : 0);
        heat = Math.max(heat, .25 + .55 * t);
      } else if (hammer.mode === 'held') hammer.angle = Math.min(66, hammer.angle + dt * 160);
      else if (hammer.mode === 'fall') {
        const t = Math.min(1, hammer.t / FALL);
        hammer.angle = hammer.from * (1 - t ** 2.3);
        if (t >= 1) { hammer = { ...hammer, mode: 'bounce', t: 0, angle: 0 }; impact(); }
      } else if (hammer.mode === 'bounce') { const t = Math.min(1, hammer.t / 240); hammer.angle = 26 * easeOut(t) + Math.sin(t * Math.PI) * 5; if (t >= 1) hammer.mode = 'rest'; }
      else if (hammer.mode === 'settle') { const t = Math.min(1, hammer.t / 260); hammer.angle = lerp(hammer.from, 26, easeOut(t)); if (t >= 1) hammer.mode = 'rest'; }
      if (!held) heat = Math.max(0, heat - dt * (heat > .5 ? .5 : .22));
      flash = Math.max(0, flash - dt * 4.2); shake = Math.max(0, shake - dt * 42); whiten = Math.max(0, whiten - dt * 2.6); chill = Math.max(0, chill - dt * .9);
      if (sheen >= 0 && (sheen += dt * 1.9) > 1.2) sheen = -1;
      if (shield >= 0 && (shield += dt * 1.25) > 1) shield = -1;
      if (pillar >= 0 && (pillar += dt * 1.05) > 1) pillar = -1;
      if (magicBloom >= 0 && (magicBloom += dt * .42) > 1) magicBloom = -1;
      gone = Math.max(0, gone - dt);
      drop += (0 - drop) * Math.min(1, dt * 9);
      return dt;
    }

    function age(list, dt, move) {
      for (let i = list.length - 1; i >= 0; i--) { const m = list[i]; m.life += dt; if (m.life >= m.max) list.splice(i, 1); else if (m.life >= 0) move(m); }
    }

    function drawBackground() {
      const h = sceneH, w = h * scene.ratio, x = W / 2 - scene.cx * w, y = sceneY, source = image(asset(scene.file));
      const shrink = Math.min(1, 1536 / (Math.max(w, h) * dpr));
      const room = bake('room', source, w * dpr * shrink, h * dpr * shrink);
      if (room) ctx.drawImage(room, x, y, w, h);
      else { ctx.fillStyle = '#142025'; ctx.fillRect(0, 0, W, H); source.addEventListener('load', () => { if (!frame) paint(0); }, { once: true }); }
      const glowing = clamp(flash * .8 + heat * .5 * (pose > .5 ? 1 : .25), 0, 1.2), color = themes[theme].light;
      ctx.globalCompositeOperation = 'lighter';
      // 화덕과 등불이 일렁인다.
      scene.lights.forEach(([lx, ly, size, power], i) => {
        const beat = reducedQuery.matches ? .5 : .5 + .22 * Math.sin(clock * 7.3 + i * 2) + .18 * Math.sin(clock * 11.9 + i * 5) + .1 * Math.sin(clock * 3.1);
        const r = size * h * (.94 + beat * .12); ctx.globalAlpha = power * (.10 + .16 * beat); ctx.drawImage(glow('#ff9a3c'), x + lx * w - r, y + ly * h - r, r * 2, r * 2);
      });
      if (glowing > .02) { const r = U * 2.5; ctx.globalAlpha = Math.min(.8, glowing * .5); ctx.drawImage(glow(color), faceX - r, faceY - r * .62, r * 2, r * 1.7); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      drawAnvil(glowing);
    }

    // 모루: 그림 1000×540, 1단위 400px, 가운데 x=560, 윗면 y=92, 바닥 y=494
    function drawAnvil(glowing) {
      const k = U / 400, x = faceX - 545 * k, y = faceY - 76 * k, w = 1000 * k, h = 540 * k;
      const iron = bake('anvil', image(art + 'anvil.webp'), Math.min(1000, w * dpr), Math.min(540, h * dpr));
      ctx.globalAlpha = .75; ctx.drawImage(glow('#0a0508'), faceX - U * 1.05, baseY - U * .2, U * 2.1, U * .42); ctx.globalAlpha = 1;
      if (iron) ctx.drawImage(iron, x, y, w, h);
      const lit = glowing > .02 && hotAnvil();
      if (lit) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, glowing); ctx.drawImage(lit, x, y, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    }

    // 떠다니는 불티
    function drawEmbers(dt) {
      const [hot, mid] = themes[theme].flame;
      if (embers.length < (reducedQuery.matches ? 4 : 18) * quality && Math.random() < .2) embers.push({ x: rand(0, W), y: rand(H * .3, H), vx: rand(-9, 9), vy: -rand(16, 52), life: 0, max: rand(2.4, 5), s: rand(1, 2.3), w: rand(0, 6) });
      ctx.globalCompositeOperation = 'lighter';
      age(embers, dt, m => { m.y += m.vy * dt; m.x += (m.vx + Math.sin(clock * 1.7 + m.w) * 13) * dt; ctx.globalAlpha = Math.sin(m.life / m.max * Math.PI) * .85; const r = m.s * 3.2; ctx.drawImage(glow(mid), m.x - r, m.y - r, r * 2, r * 2); ctx.fillStyle = hot; ctx.fillRect(m.x - m.s / 2, m.y - m.s / 2, m.s, m.s); });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    function drawSword(dt) {
      if (!sword || hidden || gone > 0) return;
      const at = placement();
      // 그림자
      ctx.globalAlpha = .4 + .5 * at.t; const sw = U * (.75 + .6 * at.t), sh = U * (.07 + .04 * at.t); ctx.drawImage(glow('#050304'), faceX - sw, faceY + U * .04 - sh, sw * 2, sh * 2); ctx.globalAlpha = 1;
      if (sword.aura && !sword.broken) drawAura(at);
      if (at.t < .9 && !sword.broken) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - at.t) * (.26 + .05 * Math.sin(clock * 2)); const r = at.S * .62; ctx.drawImage(glow(sword.color), at.x - r, at.y - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      const jx = quiver ? rand(-2.2, 2.2) : 0, jy = quiver ? rand(-1.6, 1.6) : 0;
      ctx.save(); ctx.translate(at.x + jx, at.y + jy); ctx.rotate(at.turn);
      const p = sword.pose, S = at.S;
      ctx.translate((.5 - p.cx) * S * (at.lay ? 1 : 0), (.5 - p.cy) * S);
      const plumeArt = plume && !sword.broken && bake('plume', plume, 512, 512);
      if (plumeArt) {
        const grow = magicBloom >= 0 ? easeOut(Math.min(1, magicBloom * 2.2)) : 1;
        ctx.globalCompositeOperation = 'lighter';
        for (const k of [0, 1]) { ctx.globalAlpha = (.5 + .16 * Math.sin(clock * (2.1 + k) + k * 2)) * grow; const s = S * (1.02 + k * .05 + .012 * Math.sin(clock * 3 + k)) * (magicBloom >= 0 ? 1.35 - .35 * grow : 1); ctx.drawImage(plumeArt, -s / 2, -s / 2, s, s); }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
      if (swordArt) {
        ctx.drawImage(swordArt, -S / 2, -S / 2, S, S);
        if (chill > 0) { ctx.globalAlpha = chill * .3; ctx.drawImage(flashArt, -S / 2, -S / 2, S, S); }
        if (heat > .03) { ctx.globalAlpha = clamp(heat * .82, 0, .96); ctx.drawImage(hotArt, -S / 2, -S / 2, S, S); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(heat * .4, 0, .5); ctx.drawImage(hotArt, -S / 2, -S / 2, S, S); ctx.globalCompositeOperation = 'source-over'; }
        if (whiten > 0 || quiver) { ctx.globalAlpha = quiver ? .32 + .22 * Math.sin(clock * 60) : whiten; ctx.drawImage(flashArt, -S / 2, -S / 2, S, S); }
        if (sheen >= 0) drawSheen(S);
        ctx.globalAlpha = 1;
      }
      if (!sword.broken) drawRunes(at, S, p, dt);
      ctx.restore();
    }

    let sheenArt;
    function drawSheen(S) {
      const n = 220; sheenArt ??= bitmap(n, n);
      const c = sheenArt.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, n, n); c.drawImage(flashArt, 0, 0, n, n); c.globalCompositeOperation = 'source-in';
      const d = lerp(-.2, 1.2, sheen) * n, band = c.createLinearGradient(d - 34, n - d + 34, d + 34, n - d - 34);
      band.addColorStop(0, '#ffffff00'); band.addColorStop(.5, '#ffffff'); band.addColorStop(1, '#ffffff00'); c.fillStyle = band; c.fillRect(0, 0, n, n);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .9; ctx.drawImage(sheenArt, -S / 2, -S / 2, S, S); ctx.globalCompositeOperation = 'source-over';
    }

    function rune(mark, color) {
      const key = 'rune' + mark + color;
      if (!sprites.has(key)) {
        const item = bitmap(72, 72), c = item.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 38px Georgia, "Segoe UI Symbol", serif';
        c.shadowColor = color; c.shadowBlur = 16; c.fillStyle = color; c.fillText(mark, 36, 38); c.shadowBlur = 6; c.fillStyle = '#ffffff'; c.fillText(mark, 36, 38); sprites.set(key, item);
      }
      return sprites.get(key);
    }

    function drawRunes(at, S, p, dt) {
      const list = sword.effects ?? [], a = p.angle * Math.PI / 180, size = S * .115;
      list.forEach((effect, i) => {
        // 모루 위에서는 날에 새겨지고, 들어 올리면 검 둘레를 돈다.
        const along = (.06 + i * .13) * p.length, bx = (p.cx - .5) * S + Math.cos(a) * along * S - Math.sin(a) * p.bias * S, by = (p.cy - .5) * S + Math.sin(a) * along * S + Math.cos(a) * p.bias * S;
        const turn = clock * .55 + i * TAU / Math.max(1, list.length), ox = Math.cos(turn) * S * .47, oy = Math.sin(turn) * S * .20;
        const x = lerp(ox, bx, at.lay ? at.t : 0), y = lerp(oy, by, at.lay ? at.t : 0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-at.turn);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .72 + .28 * Math.sin(clock * 2.4 + i); ctx.drawImage(rune(effect.mark, effect.color), -size / 2, -size / 2, size, size); ctx.restore();
        if (Math.random() < dt * 2.2 * quality && motes.length < 40) {
          const c = Math.cos(at.turn), s = Math.sin(at.turn), k = rand(-.1, .45) * p.length * S, mx = Math.cos(a) * k + rand(-.05, .05) * S, my = Math.sin(a) * k + rand(-.05, .05) * S;
          const snow = effect.id === 'frost', storm = effect.id === 'storm';
          motes.push({ shape: auraShapes[effect.id] ?? 'dot', color: effect.color, x: at.x + mx * c - my * s, y: at.y + mx * s + my * c, vx: rand(-14, 14), vy: snow ? rand(12, 30) : -rand(14, 42), size: rand(9, 17), rot: rand(0, TAU), spin: storm ? 0 : rand(-1, 1), life: 0, max: storm ? .28 : rand(1.1, 2.1) });
        }
      });
    }

    function drawAura(at) {
      ctx.save(); ctx.translate(at.x, at.y); ctx.globalCompositeOperation = 'lighter';
      const r = at.S * .5;
      for (let i = 0; i < 2; i++) {
        const color = i ? '#ff9b5a' : '#a37bff', arc = sprite('arc' + color, 256, 256, c => { c.strokeStyle = color; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(128, 128, 122, 0, 4.4); c.stroke(); });
        const k = r * (1 + i * .1); ctx.save(); ctx.globalAlpha = .55; ctx.rotate(-.28); ctx.scale(1, .34); ctx.rotate(clock * (i ? -.8 : .6)); ctx.drawImage(arc, -k, -k, k * 2, k * 2); ctx.restore();
      }
      ctx.restore();
    }

    function drawHammer() {
      if (hammer.show < .02) return;
      const art0 = bake('hammer', image(art + 'hammer-' + hammerIndex + '.webp'), 870, 435);
      if (!art0) return;
      // 그림: 870×435, 1단위 300px, 머리 중심 (201,247), 때리는 면은 그 아래 120px, 자루는 오른쪽으로 뻗는다.
      // 머리를 기준으로 움직여 좁은 폰에서도 들어 올린 망치가 화면 안에 남는다.
      const k = U / 300 * .98, p = contact(), r = clamp(hammer.angle / 66, 0, 1.05), away = 1 - hammer.show;
      const x = Math.min(W - U * .34, p.x + U * .5 * r) + away * U * 1.7, y = Math.max(U * .52, p.y - U * 1.42 * r ** 1.15) - away * U * .5;
      ctx.save();
      ctx.translate(x, y - 120 * k);
      ctx.rotate(r * .92); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, hammer.show * 1.6);
      ctx.drawImage(art0, -201, -247, 870, 435);
      if (press && inSweet(charge())) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .9; ctx.drawImage(glow('#fff0b0'), -210, -210, 420, 420); }
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    function drawTiming() {
      if (!press) return;
      const ms = charge(), p = contact(), good = inSweet(ms), target = U * .19, mid = (SWEET[0] + SWEET[1]) / 2;
      const r = ms < mid ? lerp(U * .95, target, Math.min(1, ms / mid)) : Math.max(target * .4, target - (ms - mid) / 420 * target);
      if (ms < 90) return;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ms > SWEET[1] ? .35 : .95; drawRing(good ? ring('#fff3b0', 20) : ring('#ffb868', 7), p.x, p.y, r, .62);
      ctx.globalAlpha = .7; drawRing(ring('#ffe8b0', 11, true), p.x, p.y, target, .62);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    function drawParticles(dt) {
      age(puffs, dt, m => { m.x += m.vx * dt; m.y += m.vy * dt; m.vy *= 1 - dt * .9; const t = m.life / m.max, r = m.r * (1 + t * 1.8); ctx.globalAlpha = Math.sin(Math.min(1, t * 1.05) * Math.PI) * m.a; ctx.drawImage(glow(m.color), m.x - r, m.y - r, r * 2, r * 2); });
      ctx.globalCompositeOperation = 'lighter';
      age(motes, dt, m => { m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.spin * dt; ctx.globalAlpha = Math.sin(m.life / m.max * Math.PI) * .85; blit(piece(m.shape, m.color), m); });
      age(rings, dt, m => { const t = m.life / m.max; ctx.globalAlpha = (1 - t) * .9; drawRing(ring(m.color, m.width > 4 ? 9 : 6), m.x, m.y, m.r + m.grow * easeOut(t) * .32, m.flat); });
      age(sparks, dt, m => {
        m.vy += 980 * (U / 150) * dt; m.vx *= 1 - dt * 1.1; m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.y > faceY + U * .02 && m.vy > 0 && Math.abs(m.x - faceX) < U * .66 && m.y < faceY + U * .1) { m.y = faceY + U * .02; m.vy *= -.42; m.vx *= .7; }
        const t = m.life / m.max; ctx.globalAlpha = 1 - t * t;
        drawStreak(m.c >= 0 ? m.colors[m.c] : m.colors[Math.min(3, Math.floor(t * 4))], m.x, m.y, m.vx, m.vy, .024, m.size * (1.15 - t * .5));
      });
      age(pieces, dt, m => {
        if (m.motion === 'orbit' || m.motion === 'eight' || m.motion === 'implode') {
          const t = m.life / m.max, r = U * 1.35 * m.k * (m.motion === 'implode' ? 1 - easeOut(t) : easeOut(t)), a = m.a + t * (m.motion === 'implode' ? 4 : 2.6);
          m.x = m.cx + (m.motion === 'eight' ? Math.sin(a) * U * 1.15 * m.k : Math.cos(a) * r); m.y = m.cy - U * .25 + (m.motion === 'eight' ? Math.sin(a * 2) * U * .42 * m.k : Math.sin(a) * r * .62);
        } else { m.vy += m.g * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= 1 - dt * 1.3; }
        m.rot += m.spin * dt; const t = m.life / m.max; ctx.globalAlpha = Math.min(1, (1 - t) * 2.2);
        if (m.shape === 'streak' || m.shape === 'ribbon') {
          if (m.shape === 'streak') drawStreak(m.color, m.x, m.y, m.vx, m.vy, .14, 5);
          else {
            const band = sprite('ribbon' + m.color, 48, 128, c => { c.strokeStyle = m.color; c.lineWidth = 7; c.lineCap = 'round'; c.shadowColor = m.color; c.shadowBlur = 7; c.beginPath(); c.moveTo(24, 8); c.bezierCurveTo(50, 44, -2, 84, 24, 120); c.stroke(); });
            const sway = Math.sin(clock * 5 + m.a); ctx.save(); ctx.translate(m.x, m.y); ctx.scale(sway || .01, 1); ctx.drawImage(band, -30, 0, 60, 132 * (1 - t * .8)); ctx.restore();
          }
        } else blit(piece(m.shape, m.color), m);
      });
      ctx.globalCompositeOperation = 'source-over';
      age(shards, dt, m => {
        m.vy += 1050 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.spin * dt; if (m.y > baseY + U * .5) { m.y = baseY + U * .5; m.vy *= -.28; m.vx *= .6; m.spin *= .4; }
        const t = m.life / m.max, c = m.cell; ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.scale(m.k, m.k); ctx.globalAlpha = Math.min(1, (1 - t) * 3);
        ctx.drawImage(m.art, m.sx, m.sy, c, c, -c / 2, -c / 2, c, c); ctx.restore();
      });
      ctx.globalAlpha = 1;
    }
    function blit(art0, m) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.drawImage(art0, -m.size, -m.size, m.size * 2, m.size * 2); ctx.restore(); }

    function dome(color) {
      const key = 'dome' + color;
      if (!sprites.has(key)) {
        const R = 300, item = bitmap(R * 2, R), c = item.getContext('2d'), g = c.createRadialGradient(R, R, R * .55, R, R, R);
        g.addColorStop(0, color + '00'); g.addColorStop(.86, color + '38'); g.addColorStop(1, color + 'aa');
        c.beginPath(); c.arc(R, R, R - 3, Math.PI, 0); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = color; c.lineWidth = 5; c.stroke(); c.clip(); c.lineWidth = 2; c.globalAlpha = .55;
        const s = R * .16;
        for (let j = 0; j < 9; j++) for (let i = -8; i < 9; i++) { const x = R + (i + (j % 2) / 2) * s * 1.74, y = R - j * s * 1.5; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + TAU / 12; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } c.closePath(); c.stroke(); }
        sprites.set(key, item);
      }
      return sprites.get(key);
    }

    function drawOverlays(dt) {
      if (pillar >= 0 && !reducedQuery.matches) { const a = Math.sin(Math.min(1, pillar) * Math.PI), w = U * (.75 + pillar * .4), g = sprite('pillar', 64, 2, c => { const l = c.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, '#ffe9b000'); l.addColorStop(.5, '#fff3cf'); l.addColorStop(1, '#ffe9b000'); c.fillStyle = l; c.fillRect(0, 0, 64, 2); }); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * .42; ctx.drawImage(g, faceX - w, 0, w * 2, faceY + U * .05); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      if (shield >= 0) {
        const t = easeOut(Math.min(1, shield * 2.4)), fade = shield < .55 ? 1 : 1 - (shield - .55) / .45, r = U * 1.18 * t;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade; ctx.drawImage(dome(shieldColor), faceX - r, faceY + U * .03 - r, r * 2, r);
        ctx.restore(); ctx.globalAlpha = 1;
      }
      age(stamps, dt, m => {
        const t = m.life / m.max, p = contact(), big = m.ok ? lerp(U * 2.2, U * .55, easeOut(Math.min(1, t * 3.2))) : U * (1 + t * .5);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = m.ok ? (t < .3 ? .9 : 1 - (t - .3) / .7) : (1 - t) * .5; ctx.drawImage(rune(m.mark, m.color), p.x - U * .1 - big / 2, p.y - big / 2 - (m.ok ? 0 : t * U * .2), big, big); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      });
      age(words, dt, m => {
        const t = m.life / m.max, pop = t < .16 ? lerp(.5, 1.15, t / .16) : lerp(1.15, 1, Math.min(1, (t - .16) / .12)); ctx.save(); ctx.translate(m.x, m.y - easeOut(t) * 26); ctx.scale(pop, pop); ctx.globalAlpha = Math.min(1, (1 - t) * 3);
        const label = sprite('word' + m.text + m.color + m.size, 460, 96, c => { c.scale(2, 2); c.font = '900 ' + m.size + 'px "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#3a1606d9'; c.strokeText(m.text, 115, 24); c.fillStyle = m.color; c.fillText(m.text, 115, 24); });
        ctx.drawImage(label, -115, -24, 230, 48); ctx.restore();
      });
    }

    function paint(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.save();
      if (shake > .2) ctx.translate(rand(-1, 1) * shake * .5, rand(-1, 1) * shake * .5 + shake * .22);
      drawBackground(); drawEmbers(dt);
      if (dim > 0) { ctx.fillStyle = 'rgba(8,5,10,' + dim + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); }
      drawSword(dt); drawTiming(); drawParticles(dt); drawHammer();
      if (flash > .02) { const p = contact(), r = U * (1.1 + flash); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = flash * .75; ctx.drawImage(glow(flashColor), p.x - r, p.y - r * .8, r * 2, r * 1.6); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      drawOverlays(dt);
      ctx.restore();
    }

    const active = () => press || heat > .05 || flash > 0 || shake > 0 || sparks.length || pieces.length || shards.length || words.length || stamps.length || rings.length || pose > .01 && pose < .99 || hammer.show > .02 || shield >= 0 || pillar >= 0 || magicBloom >= 0;

    function loop() {
      // 화면이 밀리면 브라우저가 주는 시각이 실제보다 뒤처지므로 지금 시각을 직접 읽는다.
      const time = performance.now();
      // 그리는 도중에 wake()가 불려도 고리가 둘로 늘지 않게, 다음 차례를 잡기 전까지 frame을 비우지 않는다.
      if (paused || document.hidden) { frame = 0; return; }
      const gap = time - last;
      // 쉬는 동안에는 30프레임만 그려 배터리를 아낀다.
      if (gap >= (active() ? 0 : 31)) {
        const dt = Math.min(.1, gap / 1000);
        // 그림이 밀리는 기기에서는 두 단계에 걸쳐 해상도와 불꽃 수를 줄인다.
        slowFrames = gap > 45 ? slowFrames + Math.min(13, gap / 30) : Math.max(0, slowFrames - .12);
        if (slowFrames > 30 && quality > .3) { quality = quality === 1 ? .6 : .3; slowFrames = 0; resize(); }
        last = time; paint(step(dt));
      }
      if (!paused) frame = requestAnimationFrame(loop);
    }
    function wake() { if (!frame && !paused && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); } }

    new ResizeObserver(resize).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { onImpact?.(); onImpact = null; cancel(); } else wake(); });
    image(art + 'anvil.webp').addEventListener('load', () => { if (!frame) paint(0); }); resize(); wake();
    return {
      setWeapon, setTheme, preload: src => { image(src); }, lift, cancel, hold, strike, suspense, success, fail, shatter, guard, reforge, engrave, sold, awaken, charge, inSweet, say,
      setHammer(i) { hammerIndex = i; image(art + 'hammer-' + i + '.webp'); }, setPalette(i) { palette = i; },
      center: () => contact(), present() { poseTarget = 0; lastWork = -9; },
      pause(value) { paused = value; if (paused) { onImpact?.(); onImpact = null; cancelAnimationFrame(frame); frame = 0; } else wake(); },
      debug: () => ({ quality, dpr, pose, heat, sparks: sparks.length, W, H, U, faceY, mode: hammer.mode, angle: hammer.angle }),
    };
  }
  return { mount, SWEET, sparkPalettes };
})();
