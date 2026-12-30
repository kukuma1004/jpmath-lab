/* 보스전 공용 뼈대: 실시간 결투 (대수·미적분Ⅰ·확률과 통계)

   문제은행이 문제를 내고(문제은행/), input.js 가 맞추는 문제로 바꾸고, scenes.js 가 그림을 그린다.
   이 파일은 싸움만 맡는다. 보스 그림과 약점 자리는 rigs.js 에 있다.

     겨눔(aim) → 발사(shot) → 명중(hit) → 약점 치기(weak) → 다음 문제
                          └→ 빗나감(miss) → 반격 막기(incoming) → 까닭(why)
   지식이 공격이고 손놀림은 방어다. 막기와 약점 치기는 내 체력만 지킨다.
   보스 체력은 맞힌 문제로만 줄어서, 손만 빨라서는 이길 수 없다.

   페이지는 예전 엔진과 같은 모양으로 쓴다: JPDuel.create(api) → {stageHtml, mount, reset, pause, resume, state}
   개념 코너의 보스 칸에는 포스터가 놓이고, 시작하면 화면 전체로 커진다.
   화면은 그림자 DOM 안에 있어 페이지의 글자·단추 꾸밈과 섞이지 않는다. */
(function (g) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - (1 - clamp(t)) ** 3, inn = t => clamp(t) ** 3, back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const RED = '#ff5b52', HERE = (g.document && document.currentScript && document.currentScript.src) || '', BASE = HERE ? new URL('.', HERE).href : '', VER = HERE.split('?')[1] || '';
  // 보스의 색에서 세 페이즈의 빛깔을 정한다. 마지막은 늘 가장 뜨거운 색이다.
  function tints(hex) {
    const n = parseInt(String(hex || '#35c9f2').slice(1), 16), R = (n >> 16) / 255, G = (n >> 8 & 255) / 255, Z = (n & 255) / 255, M = Math.max(R, G, Z), m = Math.min(R, G, Z), d = M - m || 1e-6;
    const h = ((M === R ? (G - Z) / d : M === G ? (Z - R) / d + 2 : (R - G) / d + 4) * 60 + 360) % 360, L = .62, S = .88, f = k => { const a = (k + h / 30) % 12; return Math.round(255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(a - 3, 9 - a, 1)))) };
    const first = '#' + [0, 8, 4].map(k => f(k).toString(16).padStart(2, '0')).join('');
    const rest = h < 22 || h > 335 ? ['#ff4fa8', '#a566ff'] : h < 70 ? ['#ff7d3c', '#ff4358'] : h < 160 ? ['#ffc43d', RED] : h < 262 ? ['#a98bff', RED] : ['#ff5fae', RED];
    return [first, ...rest].map(c => { const v = parseInt(c.slice(1), 16); return [c, `${v >> 16},${v >> 8 & 255},${v & 255}`] });
  }
  const hash = t => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // 반격 가락: 페이즈가 오를수록 막을 것이 늘거나 박자가 어긋난다
  const BEATS = [[[1.05]], [[1.05, 1.5], [1.4], [1, 1.35]], [[1, 1.4, 1.8], [1, 1.25, 1.85], [1.3, 1.6]], [[1, 1.35, 1.7, 2.05]]], CALL = ['한 발', '두 발', '세 발', '네 발'];

  /* 수식이 섞인 글. $…$ 는 KaTeX 로 그리고, 뒤에 붙는 조사는 읽는 소리에 맞춘다. */
  const PAIR = [['는', '은'], ['가', '이'], ['를', '을'], ['와', '과'], ['예요', '이에요']];
  const josa = s => s.replace(/\$([^$]+)\$(은|는|이에요|예요|이|가|을|를|과|와)(?=[\s.,]|$)/g, (_, t, j) => {
    const z = t.replace(/[\s{})\]]|\\[,;]/g, ''), last = z.slice(-1), sq = /\^\{?[23]\}?$/.test(t.trim());
    return `$${t}$${PAIR.find(p => p.includes(j))[sq || '013678'.includes(last) ? 1 : 0]}`;
  });
  function put(el, s) {
    el.textContent = '';
    josa(String(s)).split(/\$([^$]+)\$/).forEach((t, i) => {
      if (!t) return; const n = document.createElement('span');
      if (i % 2) { n.className = 'tex'; if (g.katex) g.katex.render(t, n, { throwOnError: false }); else n.textContent = t } else n.textContent = t;
      el.append(n);
    });
  }

  // ── 소리: 파일 없이 그 자리에서 만든다 ──
  const Sound = (() => {
    let ac = null, master = null, on = true, hum = null;
    const wake = () => { try { if (!ac) { ac = new (g.AudioContext || g.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination) } if (ac.state === 'suspended') ac.resume() } catch (e) { ac = null } };
    const tone = (f0, f1, d, type = 'sine', v = .3, at = 0) => { if (!ac || !on) return; const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(master); o.start(t); o.stop(t + d + .02) };
    const noise = (d, f, v = .4, q = .8, at = 0) => { if (!ac || !on) return; const t = ac.currentTime + at, n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; a.gain.value = v; s.connect(k).connect(a).connect(master); s.start(t) };
    return {
      wake, toggle: () => (on = !on, on), get on() { return on },
      tick: up => tone(up ? 1500 : 1250, 900, .028, 'square', .05),
      shot: () => { noise(.28, 1700, .7); tone(900, 70, .22, 'sawtooth', .22); tone(150, 38, .4, 'sine', .55) },
      hit: () => { noise(.35, 420, .9, .5); tone(170, 32, .5, 'sine', .8); tone(2300, 600, .1, 'square', .08) },
      weak: n => { tone(560 * 1.26 ** n, 820 * 1.26 ** n, .1, 'triangle', .3); noise(.09, 3200, .3) },
      charge: () => { tone(180, 900, .55, 'sawtooth', .09) },
      parry: p => { tone(p ? 2400 : 1500, p ? 2350 : 1100, p ? .7 : .25, 'triangle', .3); if (p) tone(3610, 3590, .8, 'sine', .14); noise(.1, 4800, .35) },
      hurt: () => { noise(.4, 240, .9, .4); tone(220, 45, .45, 'square', .18) },
      crack: () => { noise(.7, 900, .8, .3); tone(110, 28, .9, 'sine', .8); for (let i = 0; i < 6; i++) tone(rnd(1500, 3400), 700, .12, 'square', .05, .05 + i * .05) },
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .55, 'triangle', .2, i * .11)),
      lose: () => [330, 262, 196].forEach((f, i) => tone(f, f * .97, .6, 'triangle', .2, i * .2))
    };
  })();

  const HTML = `<main class="duel" data-st="title">
  <canvas></canvas>
  <header class="top"><div class="name"><strong></strong><span class="phase"></span></div><div class="pips" aria-hidden="true"></div>
    <div class="menu"><button class="mute" type="button">소리 끄기</button><button class="quit" type="button">나가기</button></div></header>
  <div class="bossbox"></div>
  <section class="card"><div class="eq"></div><div class="ask"></div></section>
  <div class="field"></div>
  <section class="pad">
    <div class="why" hidden role="status"><p></p><small></small></div>
    <p class="hintline"></p>
    <div class="dial"><button class="minus" type="button"></button><div class="read" aria-live="polite"></div><button class="plus" type="button"></button></div>
    <button class="fire" type="button">발사</button>
    <div class="keys" hidden>${[1, 2, 3, 4, 5, '분수', 6, 7, 8, 9, 0, '지움'].map(k => `<button type="button" data-key="${k}">${k}</button>`).join('')}</div>
    <div class="cards" hidden></div>
    <div class="me"><span>내 체력</span><div class="mybar"><b></b></div><span class="mynum">100</span></div>
  </section>
  <div class="banner" hidden></div>
  <section class="title"><h1></h1><p></p><div class="go"><button class="start" type="button"></button><span class="rec"></span></div></section>
  <section class="end" hidden><h2></h2><div class="stats"></div><div class="again"><h3>다시 볼 문제</h3><ul></ul></div><div class="go"><button class="retry" type="button">다시 도전</button><button class="leave" type="button">나가기</button></div></section>
  <section class="hold" hidden><h2>잠깐 멈춤</h2><div class="go"><button class="cont" type="button">계속 싸우기</button><button class="stop" type="button">그만두기</button></div></section>
</main>`;

  /* 접선의 방정식은 직선을 돌리고 미는 전용 문제를 쓴다(unit-tangent.js). 다른 단원과 같은 꼴로 맞춘다. */
  function tangent(q) {
    const s = g.JPUnitTangent.scene;
    return {
      raw: q, kind: 'tangent-' + q.phase, eq: q.tex, ask: q.ask, work: q.work, input: 'num', mode: 'drag', whole: true, unit: '', pre: '', post: '', label: q.label, answer: q.answer, frac: [q.answer, 1], values: [], min: q.min, max: q.max, step: 1, start: q.start, why: v => g.JPUnitTangent.why(q, v),
      scene: { role: q.move, view: r => s.view(q, r), pointer: (v, x, y) => s.pointer(q, v, x, y), grid: (c, v, ink) => s.grid(c, q, v, ink), aim: (c, v, val, ink, t) => s.aim(c, q, v, val, ink, t), reveal: (c, v, val, p, ink) => s.reveal(c, q, v, val, p, ink), core: v => s.core(q, v), path: (v, val, ok) => s.path(q, v, val, ok) }
    };
  }

  function create(api) {
    const cfg = api.config, id = api.skillId, unitBoss = !!cfg.unitOf, stages = cfg.stages || null,  seed = hash(id), rigs = g.JPDuelRigs || {};
    const rig = rigs[id] || rigs[Array.isArray(cfg.unitOf) ? cfg.unitOf[0] : ''] || Object.values(rigs)[0], TINT = stages ? stages.map(s => [s.tint, [1, 3, 5].map(i => parseInt(s.tint.slice(i, i + 2), 16)).join()]) : tints(rig.tint || cfg.accent);
    const needs = stages ? stages.map(() => 4) : unitBoss ? [4, 4, 4] : [3, 3, 2], beat = needs.map((_, i) => BEATS[i][(seed >>> i * 3) % BEATS[i].length]), style = ['bolt', 'blade', 'orb', 'spear'][seed % 4];
    const phases = needs.map((need, i) => ({ need, name: `반격 ${beat[i].length > 1 ? CALL[beat[i].length - 1] : beat[i][0] > 1.2 ? '늦은 한 발' : '한 발'}` }));
    if (stages) phases.forEach((p, i) => { p.call = p.name; p.name = stages[i].name });
    // 과목 최종 보스는 유물 셋을 하나씩 앞세운다. 싸우는 관문의 유물이 쏘고, 맞고, 깨진다. 마지막에는 본체가 나선다.
    const gun = () => stages && rig.relics[S.phase] || rig.muzzle, heart = () => stages && rig.relics[S.phase] || rig.chest;
    const own = id === 'tangent_equation' && g.JPUnitTangent; if (own) own.phases.forEach((p, i) => { phases[i].name = p.name });
    const levelId = () => typeof api.level === 'function' ? api.level() : api.level, levelName = () => ((api.levels || []).find(l => l.id === levelId()) || { name: '기본' }).name;
    const sec = () => (own ? own.levels[levelId()].sec : ((api.pace || {})[levelId()] || 13) * 2);
    let host, root, $, cv, c, live = false, seen = true, mark = null, sid = '', plays = 0, play = null, mem = {}, last = 0, raf = 0;
    const calm = g.matchMedia && g.matchMedia('(prefers-reduced-motion:reduce)').matches;
    let W = 0, H = 0, D = 1, F = { x: 0, y: 0, w: 1, h: 1 }, B = { x: 0, y: 0, w: 1, h: 1 }, tall = false;
    const img = new Image(); let skins = null, white = null;
    const S = { st: 'title', t: 0, clock: 0, phase: 0, hits: 0, hp: 100, hpShow: 100, q: null, v: 0, keys: null, pick: -1, charge: 0, shake: 0, stop: 0, slow: 1, hurt: 0, flash: 0, kick: 0, slump: 0, aimRot: 0, rise: 0, tint: 0, combo: 0, shots: 0, good: 0, parry: 0, wrong: [], P: [], nums: [], nodes: [], played: 0, red: 0, cam: 0 };
    const ink = { me: '#fff0c2', good: '#7dffb9', bg: '#04090f', red: RED, grid: 'rgba(160,205,225,.13)', axis: 'rgba(190,225,240,.42)', label: 'rgba(190,220,235,.72)', get boss() { return TINT[S.tint][0] } };
    const rgb = a => `rgba(${TINT[S.tint][1]},${a})`;
    const V = () => S.q.scene.view(F);

    // ── 화면 크기 ──
    function size() {
      const r = root.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(g.devicePixelRatio || 1, W * H > 9e5 ? 1.5 : 2, S.sharp || 2); if (!W || !H) return;
      cv.width = W * D; cv.height = H * D; tall = W < H * 1.02 || W < 560; root.classList.toggle('tall', tall);
      root.classList.toggle('low', !tall && H < 560); const f = $('.field').getBoundingClientRect(), b = $('.bossbox').getBoundingClientRect();
      F = { x: f.left - r.left, y: f.top - r.top, w: f.width, h: f.height }; B = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
    }
    /* 페이즈마다 갑옷의 빛 색만 바뀐다(쇠 빛깔은 그대로). 매 장면 색을 다시 입히면 휴대폰이 느려지므로 미리 만들어 둔다. */
    function dress() {
      const k = Math.min(1, 900 / img.width), w = img.width * k | 0, h = img.height * k | 0;
      const layer = fn => { const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'); x.drawImage(img, 0, 0, w, h); fn(x); x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0, w, h); return o };
      if (stages) skins = TINT.map((_, i) => layer(x => rig.relics.slice(0, i).forEach(([a, b], n) => { // 깨진 유물은 빛을 잃고 금이 간다
        const X = a * w / rig.w, Y = b * h / rig.h, q = rig.rr * w / rig.w; x.save(); x.globalCompositeOperation = 'source-atop'; x.beginPath(); x.arc(X, Y, q * 1.16, 0, TAU); x.clip(); x.fillStyle = 'rgba(5,9,15,.82)'; x.fillRect(X - q * 2, Y - q * 2, q * 4, q * 4);
        x.strokeStyle = 'rgba(200,220,235,.6)'; x.lineWidth = Math.max(1.5, q * .035); for (let k = 0; k < 7; k++) { const t = k * .9 + n, j = t + (k % 2 ? .35 : -.3); x.beginPath(); x.moveTo(X + Math.cos(t) * q * .08, Y + Math.sin(t) * q * .08); x.lineTo(X + Math.cos(j) * q * .55, Y + Math.sin(j) * q * .55); x.lineTo(X + Math.cos(t) * q * 1.1, Y + Math.sin(t) * q * 1.1); x.stroke() } x.restore();
      })));
      else skins = TINT.map(([col], i) => layer(x => { if (!i) return; x.globalCompositeOperation = 'hue'; x.fillStyle = col; x.fillRect(0, 0, w, h) }));
      white = layer(x => { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h) });
    }

    // ── 보스 ──
    const face = rig.flip ? -1 : 1, scale = () => Math.min(B.h / rig.h, B.w / (rig.w * (rig.side ? tall ? .74 : .8 : rig.w > rig.h * 1.7 ? .8 : rig.relics && !tall ? .84 : .94)));
    // 그림 속 점(px,py)이 화면 어디에 있는가. rig.flip 이면 그림을 뒤집어 그린다.
    function pose() {
      const k = scale(), breathe = calm ? 0 : Math.sin(S.clock * 1.7) * .007;
      const hipX = (rig.side ? B.x + B.w - rig.w * (tall ? .22 : .23) * k : B.x + B.w * .5) + S.kick * 46 * k * 2.2 + (1 - out(S.rise)) * B.w * .6 * (rig.side ? 1 : 0), hipY = B.y + B.h - (B.h - rig.h * k) * (rig.side ? 0 : .5) + (1 - out(S.rise)) * B.h * (rig.side ? 0 : .7) + S.slump * 34 * k * 2 + (calm ? 0 : Math.sin(S.clock * 1.1) * (rig.side ? 3 : 7));
      return { k, hipX, hipY, rot: S.aimRot + S.slump * -.13 + S.kick * .09, sy: 1 + breathe };
    }
    function at(px, py) { const p = pose(), dx = face * (px - rig.hip[0]) * p.k, dy = (py - rig.h) * p.k * p.sy, s = Math.sin(p.rot), o = Math.cos(p.rot); return [p.hipX + dx * o - dy * s, p.hipY + dx * s + dy * o] }
    function drawBoss() {
      if (!skins) return; const p = pose(), im = skins[S.tint], sc = p.k * rig.w / im.width;
      c.save(); c.translate(p.hipX, p.hipY); c.rotate(p.rot); c.scale(face, p.sy); c.translate(-rig.hip[0] * p.k, -rig.h * p.k);
      const w = rig.w * p.k, h = rig.h * p.k;
      if (S.hurt > .04 && !calm) { // 맞으면 화면이 찢기듯 가로로 어긋난다
        const n = 16, sh = im.height / n;
        for (let i = 0; i < n; i++) { const dx = Math.sin(i * 12.9 + S.clock * 90) * S.hurt * 26 * (i % 3 ? .5 : 1); c.drawImage(im, 0, i * sh, im.width, sh, dx, i * h / n, w, h / n + .6) }
      } else c.drawImage(im, 0, 0, w, h);
      if (S.flash > .02) { c.globalAlpha = S.flash * .85; c.drawImage(white, 0, 0, w, h); c.globalAlpha = 1 }
      c.restore();
      c.save(); c.globalCompositeOperation = 'lighter';
      const [ex, ey] = at(...rig.eye), er = (rig.glow || 34 * rig.w / 1200) * p.k * (1.3 + Math.sin(S.clock * 5) * .12) * (S.st === 'weak' ? .4 : 1 + S.charge * .9); glow(ex, ey, er * 2.2, rgb(.85));
      if (stages && rig.relics[S.phase] && S.st !== 'title') { const [x, y] = at(...rig.relics[S.phase]), q = rig.rr * p.k; glow(x, y, q * 1.7, rgb(.32 + .12 * Math.sin(S.clock * 4))); c.strokeStyle = rgb(.9); c.lineWidth = 2; for (let i = 0; i < 3; i++) { const t = S.clock * .9 + i * TAU / 3; c.beginPath(); c.arc(x, y, q * 1.3, t, t + 1.2); c.stroke() } }
      c.restore();
    }
    // 총구에 모이는 빛. 다 모이면 쏜다. 이것이 남은 시간이다.
    function muzzle() {
      const p = pose(); c.save(); c.globalCompositeOperation = 'lighter';
      if (S.charge > .02 && !S.hold && (S.st === 'aim' || S.st === 'incoming')) {
        const [mx, my] = at(...gun()), r = (6 + 40 * S.charge ** 1.6) * (tall ? .62 : 1) * (1 + Math.sin(S.clock * (8 + 20 * S.charge)) * .07);
        glow(mx, my, r * 2.6, rgb(.75)); c.fillStyle = '#fff'; c.beginPath(); c.arc(mx, my, r * .32, 0, TAU); c.fill();
        c.strokeStyle = rgb(.8); c.lineWidth = 1.5; c.beginPath(); c.arc(mx, my, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * S.charge); c.stroke();
        if (!calm && Math.random() < .25 + S.charge * .6) { const a = rnd(0, TAU), d = rnd(40, 90); S.P.push({ x: mx + Math.cos(a) * d, y: my + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.6, vy: -Math.sin(a) * d * 2.6, l: .36, m: .36, s: 1.6, c: rgb(1), d: 0 }) }
      }
      c.restore();
    }
    function glow(x, y, r, col) { const a = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); a.addColorStop(0, col); a.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = a; c.beginPath(); c.arc(x, y, Math.max(1, r), 0, TAU); c.fill() }

    // ── 불꽃, 숫자 ──
    function burst(x, y, n, col, sp = 420, sz = 2) { if (calm) n = n / 4 | 0; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.2, 1) * sp, l = rnd(.25, .8); S.P.push({ x, y, vx: -face * Math.cos(a) * v, vy: Math.sin(a) * v, l, m: l, s: rnd(.8, 1.4) * sz, c: col, d: 2.6, gr: 260 }) } }
    function ring(x, y, r, col, l = .5, w = 3) { S.P.push({ ring: 1, x, y, r, l, m: l, c: col, w }) }
    function shake(v) { if (!calm) S.shake = Math.max(S.shake, v) }
    function number(x, y, s, col, big) { S.nums.push({ x, y, s, col, big, t: 0 }) }
    const buzz = v => { try { navigator.vibrate && navigator.vibrate(v) } catch (e) { } };

    // ── 진행 ──
    const need = () => phases[S.phase].need;
    function to(st) { S.st = st; S.t = 0; root.dataset.st = st; label() }
    const ready = () => { const Q = S.q; if (!Q) return false; if (Q.mode === 'card') return S.pick >= 0; if (Q.mode === 'keys') { const k = S.keys; return k.a !== '' && (!k.den || +k.b > 0) } return true };
    function label() {
      const b = $('.fire'), t = { aim: '발사', incoming: '막기', why: '다음', weak: '약점 치기' }[S.st];
      b.textContent = t || '발사'; b.disabled = !t || S.st === 'aim' && !ready(); b.dataset.kind = S.st;
    }
    function hud() {
      $('.pips').innerHTML = phases.map((p, i) => `<i style="flex:${p.need}">${Array.from({ length: p.need }, (_, k) => `<b class="${i < S.phase || i === S.phase && k < S.hits ? 'off' : ''}"></b>`).join('')}</i>`).join('');
      $('.phase').textContent = phases[S.phase].name; $('.mybar b').style.width = clamp(S.hp / 100) * 100 + '%'; $('.mybar').classList.toggle('low', S.hp <= 35); $('.mynum').textContent = Math.max(0, Math.round(S.hp));
      root.style.setProperty('--boss', TINT[S.tint][0]);
    }
    // 문제 하나. 곱셈귀의 두 날, 경계자의 두 방향처럼 이어지는 문제는 mem 에 적어 둔 상태로 잇는다.
    function make() {
      if (own) return tangent(own.make(S.phase, levelId()));
      mem.lockStep = S.hits; if (stages) mem.stage = S.phase; if (cfg.mechanic === 'product-blades') mem.nextBlade = mem.blade || 'left'; if (cfg.mechanic === 'side-switch') mem.nextSide = mem.nextSide === 'left' ? 'right' : 'left';
      return g.JPDuelInput.load(api.makeBossQuestion(levelId(), mem));
    }
    let lastKey = '';
    function ask() {
      let q, n = 0; do q = make(); while (q.eq + q.ask === lastKey && n++ < 9); lastKey = q.eq + q.ask;
      S.q = q; S.v = q.mode === 'drag' ? q.start : 0; S.keys = { neg: false, a: '', b: '', den: false }; S.pick = -1; S.buf = ''; S.charge = 0; S.reveal = 0; S.ok = false;
      put($('.ask'), q.ask); root.dataset.mode = q.mode;
      $('.dial').hidden = q.mode === 'card'; $('.keys').hidden = q.mode !== 'keys'; $('.cards').hidden = q.mode !== 'card';
      $('.minus').textContent = q.mode === 'keys' ? '±' : '−'; $('.minus').setAttribute('aria-label', q.mode === 'keys' ? '부호 바꾸기' : '줄이기'); $('.plus').textContent = '+'; $('.plus').setAttribute('aria-label', '늘리기'); $('.plus').hidden = q.mode === 'keys';
      if (q.mode === 'card') { const box = $('.cards'); box.textContent = ''; q.cards.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; put(b, t); box.append(b) }) }
      $('.why').hidden = true; value(); size(); fit();
      $('.hintline').textContent = S.shots < 2 || S.fresh ? { drag: { turn: '끌어서 직선을 돌려요', arm: '끌어서 각을 맞춰요' }[q.scene.role] || '끌어서 겨눔선을 맞춰요', keys: '계산한 값을 눌러 장전해요', card: '하나를 골라 장전해요' }[q.mode] : ''; S.fresh = false; to('aim');
    }
    const px = e => parseFloat(getComputedStyle(e).fontSize) || 16;
    function fit() {
      const e = $('.eq'), show = (list, cut) => { e.textContent = ''; e.classList.toggle('cut', cut); for (const t of list) { const n = document.createElement('span'); put(n, `$\\displaystyle ${t}$`); e.append(n) } };
      const wide = () => Math.max(...[...e.children].map(n => n.offsetWidth || 0)), set = w => { if (w > m) e.style.fontSize = px(e) * Math.max(.5, m / w * .98) + 'px' }; e.style.fontSize = ''; const m = e.clientWidth, q = S.q.eq; show([q], false); const w = wide();
      // 한 줄로는 글자가 너무 작아지면 쉼표나 등호에서 줄을 나눈다
      if (w * .76 > m && !/begin\{/.test(q)) { let L = q.split(/(?<=,)\\(?:quad|qquad|\s)\s*/); if (L.length < 2) { const i = q.lastIndexOf('='); if (i > 0) L = [q.slice(0, i), q.slice(i)] } if (L.length > 1) { show(L, true); return set(wide()), cards() } }
      set(w); cards();
    }
    function cards() {
      root.querySelectorAll('.cards button').forEach(b => { b.style.fontSize = ''; const k = b.clientWidth - 12, z = [...b.children].reduce((a, x) => a + x.getBoundingClientRect().width, 0); if (z > k) b.style.fontSize = px(b) * Math.max(.6, k / z) + 'px' });
    }
    // 장전한 값: {n, d, v}. 아직 다 누르지 않았으면 v 는 null
    function loaded() {
      const Q = S.q; if (Q.mode === 'card') return { n: 0, d: 1, v: S.pick < 0 ? null : Q.cards[S.pick] }; if (Q.mode === 'drag') return { n: S.v, d: 1, v: S.v };
      const k = S.keys, d = k.den ? +k.b : 1, n = (k.neg ? -1 : 1) * +k.a; return { n, d, v: k.a === '' || !d ? null : n / d };
    }
    const shown = () => { const Q = S.q; if (Q.mode === 'card') return null; return loaded().v };
    const tiles = () => { const k = S.keys; return S.q.scene.role === 'fill' && k.a !== '' && k.den && +k.b > 0 && +k.a <= +k.b ? [+k.a, +k.b] : null };
    function value() {
      const Q = S.q, box = $('.read'); box.textContent = ''; if (!Q || Q.mode === 'card') return label();
      const add = (cls, t, tex) => { const n = document.createElement('span'); n.className = cls; if (tex && g.katex) g.katex.render(t, n, { throwOnError: false }); else n.textContent = t; box.append(n); return n };
      if (Q.label) { const l = add('vlabel', ''); put(l, Q.label) } if (Q.pre) add('vside', Q.pre);
      if (Q.mode === 'drag') add('vnum', String(S.v).replace('-', '−'));
      else {
        const k = S.keys; if (k.neg) add('vnum', '−');
        if (k.den) { const f = add('vfrac', ''); for (const [t, on] of [[k.a, false], [k.b, true]]) { const p = document.createElement('b'); p.textContent = t; if (on) p.className = 'on'; f.append(p) } } else add('vnum' + (S.st === 'aim' || !k.a ? ' on' : ''), k.a);
      }
      if (Q.unit) add('vside', Q.unit === '^{\\circ}' ? '°' : Q.unit, Q.unit !== '^{\\circ}'); if (Q.post) add('vside', Q.post); label();
    }
    function setV(v) { const Q = S.q; if (S.st !== 'aim' || Q.mode !== 'drag') return; v = clamp(Math.round(v / Q.step) * Q.step, Q.min, Q.max); if (v === S.v) return; Sound.tick(v > S.v); buzz(4); S.v = v; value(); $('.hintline').textContent = '' }
    function press(k) {
      const Q = S.q; if (S.st !== 'aim' || S.hold) return; Sound.wake(); const K = S.keys;
      if (Q.mode === 'drag') { // 끄는 문제에서도 자판으로 바로 적을 수 있다
        if (k === '부호') { setV(-S.v); return } if (!/^\d$/.test(k)) { S.buf = ''; return }
        const now = performance.now(); S.buf = now - (S.bufAt || 0) < 1100 ? S.buf + k : k; S.bufAt = now; const v = +S.buf * (S.v < 0 && S.buf.length > 1 ? -1 : 1); if (v >= Q.min && v <= Q.max) setV(v); return;
      }
      if (Q.mode === 'card') { if (/^[1-4]$/.test(k)) choose(+k - 1); return }
      const part = K.den ? 'b' : 'a';
      if (/^\d$/.test(k)) { if (K[part].length >= 5) return; K[part] = K[part] === '0' ? k : K[part] + k }
      else if (k === '분수') { if (K.den) { if (K.b === '') K.den = false } else if (K.a !== '') K.den = true; else return }
      else if (k === '부호') K.neg = !K.neg;
      else if (k === '지움') { if (K.den && K.b === '') K.den = false; else if (K[part]) K[part] = K[part].slice(0, -1); else K.neg = false }
      Sound.tick(k !== '지움'); buzz(6); $('.hintline').textContent = ''; value();
    }
    function choose(i) { if (S.st !== 'aim' || S.hold || !S.q.cards[i]) return; if (S.pick === i) return fire(); S.pick = i; Sound.tick(true); buzz(6); root.querySelectorAll('.cards button').forEach((b, k) => b.classList.toggle('on', k === i)); $('.hintline').textContent = ''; label() }

    function fire() {
      if (!live || S.hold || S.st === 'title' || S.st === 'end') return; Sound.wake();
      if (S.st === 'aim') {
        if (!ready()) return; const L = loaded(), Q = S.q; S.shots++; S.shown = shown(); S.said = L.v; S.ok = Q.mode === 'card' ? Q.cardOk(L.v) : g.JPDuelInput.equal(Q, L.n, L.d); Sound.shot(); buzz(18); S.kickMe = 1; to('shot');
      }
      else if (S.st === 'incoming') guard();
      else if (S.st === 'why') ask();
      else if (S.st === 'weak') { const n = S.nodes.find(n => !n.hit); if (n) strike(n) }
    }
    function land() { // 명중
      S.good++; S.combo++; S.hits++; S.stop = calm ? 0 : .11; shake(22); Sound.hit(); buzz([30, 30, 60]);
      if (cfg.mechanic === 'product-blades') mem.blade = mem.blade === 'right' ? 'left' : 'right'; S.best = Math.max(S.best || 0, S.combo); const [x, y] = S.q.scene.core(V()), [bx, by] = at(...heart()); S.hurt = 1; S.flash = 1; S.kick = 1; burst(x, y, 46, ink.me, 520, 2.4); burst(bx, by, 70, rgb(1), 640, 2.6); ring(bx, by, 190, '#fff', .45, 5); ring(x, y, 80, ink.me, .4, 3); S.bolt = { a: [x, y], t: 0 };
      number(bx, by - 30, S.combo > 1 ? `${S.combo}연속 명중` : '명중', '#fff', true); hud(); to('hit');
    }
    function afterHit() {
      if (S.hits < need()) {
        S.nodes = rig.weak.map((w, i) => ({ w: stages && i === 1 ? heart() : w, hit: false, in: i * .13 })); S.slumpTo = 1; to('weak');
      } else if (S.phase < phases.length - 1) { S.slow = 1; S.breaking = true; Sound.crack(); shake(26); S.flash = 1; S.hurt = 1; const [x, y] = at(...heart()); burst(x, y, 120, '#fff', 760, 3); ring(x, y, 320, '#fff', .8, 6); if (stages) { S.hp = Math.min(100, S.hp + REST); number(x, y - 20, `+${REST}`, ink.good) } const n = phases[S.phase + 1]; stages ? banner(n.name, n.call) : banner(`페이즈 ${S.phase + 2}`, n.name); to('break') }
      else { Sound.crack(); shatter(); shake(34); S.slow = calm ? 1 : .32; banner('격파', ''); to('finish') }
    }
    function strike(n) { if (n.hit) return; n.hit = true; const k = S.nodes.filter(n => n.hit).length, [x, y] = at(...n.w); Sound.weak(k); buzz(12); S.hurt = .55; S.flash = .5; S.kick = .5; shake(9); burst(x, y, 24, ink.me, 460, 2); S.P.push({ slash: 1, x, y, a: rnd(-.9, .9), l: .22, m: .22 }); S.hp = Math.min(100, S.hp + 3); number(x, y - 14, '+3', ink.good); hud(); if (k === S.nodes.length) S.t = Math.max(S.t, WEAK - .35) }
    // 완벽한 막기 · 막기 · 못 막음. 넷 중 하나를 고르는 문제는 찍어도 맞을 때가 있어 빗나가면 더 아프다.
    const REST = 20, WEAK = 2.1, TAIL = .2, HURT = { time: [4, 9, 18], miss: [14, 20, 36], card: [20, 28, 42] };
    function incoming(from) { S.from = from; S.charge = 1; S.beats = beat[S.phase].map((t, i, a) => ({ t, g: null, done: false, x: a.length > 1 ? .28 + .44 * i / (a.length - 1) : .5 })); Sound.charge(); to('incoming') }
    // 가장 가까운 한 발을 막는다. 너무 이르면 그 한 발은 놓친 것이 된다.
    function guard() {
      const b = S.beats.find(b => !b.done && !b.g); if (!b || S.hold) return; const d = Math.abs(S.t - b.t); if (b.t - S.t > .55) return; b.g = d < .085 ? 'perfect' : d < .2 ? 'good' : 'bad';
      if (b.g !== 'bad') { S.parry++; Sound.parry(b.g === 'perfect'); S.stop = calm ? 0 : .06; const [x, y] = ward(b); ring(x, y, 90, '#fff', .35, 4); burst(x, y, 34, '#fff', 480, 2) }
    }
    const ward = b => [F.x + F.w * (b ? b.x : .5), F.y + F.h * .55];
    function struck(b) {
      b.done = true;
      // 시간이 다 돼 맞는 총알은 덜 아프다. 천천히 푸는 학생이 아는데도 지면 안 된다.
      const k = b.g === 'perfect' ? 0 : b.g === 'good' ? 1 : 2, dmg = Math.round(HURT[S.from === 'time' ? 'time' : S.q.mode === 'card' ? 'card' : 'miss'][k] / S.beats.length); S.hp -= dmg; S.combo = 0; const [x, y] = ward(b);
      if (k === 2) { S.red = 1; Sound.hurt(); shake(26); buzz(120); burst(x, y, 60, rgb(1), 620, 3) } else shake(9);
      number(x, y - 20, k === 0 ? '완벽한 막기' : k === 1 ? '막기' : `−${dmg}`, k < 2 ? '#fff' : RED, S.beats.length < 2 || k === 2); hud();
      if (S.hp <= 0) { Sound.lose(); S.slow = calm ? 1 : .5; banner('쓰러졌다', ''); return to('dead') }
      if (S.beats.some(b => !b.done)) return; S.charge = 0;
      if (S.from === 'miss') { const w = S.q.why(S.said), p = $('.why p'); put(p, w || (S.q.correct ? `정답은 ${/[$가-힣]/.test(S.q.correct) ? S.q.correct : `$${S.q.correct}$`}` : '')); p.hidden = !p.textContent; put($('.why small'), S.q.work); $('.why').hidden = false; to('why') } else { $('.hintline').textContent = '시간이 다 됐어요. 같은 문제를 마저 풀어요.'; to('aim') }
    }
    function banner(a, b) { const e = $('.banner'); e.hidden = false; e.innerHTML = '<b></b><span></span>'; e.firstChild.textContent = a; e.lastChild.textContent = b; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(e._t); e._t = setTimeout(() => { e.hidden = true }, 1700) }
    function begin() {
      Object.assign(S, { phase: 0, hits: 0, hp: 100, tint: 0, combo: 0, best: 0, shots: 0, good: 0, parry: 0, wrong: [], P: [], nums: [], charge: 0, slow: 1, rise: 0, shards: null, slump: 0, fresh: true, red: 0, played: 0, hold: false, q: null, bolt: null }); mem = {}; lastKey = '';
      grow(); const r = api.rec(); r.bossAttempts = (r.bossAttempts || 0) + 1; api.save(); plays++;
      const T = api.telemetry; if (T) { sid = sid || T.makeSessionId(); play = T.startPlay({ gameId: cfg.gameId, sessionId: sid, retry: plays > 1, sessionPlayIndex: plays, dateKey: new Date().toISOString().slice(0, 10) }) }
      $('.title').hidden = true; $('.end').hidden = true; $('.hold').hidden = true; hud(); to('intro'); size(); banner(cfg.name, stages ? `첫 관문 ${phases[0].name}` : phases[0].name);
    }
    function close(win) { // 기록은 예전 칸에 그대로 이어 적는다
      const r = api.rec(); if (win) { r.bossClears = (r.bossClears || 0) + 1; if (S.best > (r.bossBestCombo || 0)) r.bossBestCombo = S.best; api.save(); if (api.updateStats) api.updateStats() }
      if (play && api.telemetry) { api.telemetry.finishPlay(play.playId, { score: S.good * 100, accuracy: S.shots ? Math.round(S.good / S.shots * 100) : 0, playTime: Math.round(S.played * 10) / 10, retry: plays > 1, sessionPlayIndex: plays, personalBest: false }); play = null }
    }
    function end(win) {
      close(win); const e = $('.end'), n = S.shots, m = Math.floor(S.played / 60), s = Math.round(S.played % 60);
      e.querySelector('h2').textContent = win ? S.good === n ? '무결점 격파' : '격파' : '다시 겨눌 차례'; e.dataset.win = win ? 1 : '';
      const left = phases.slice(S.phase).reduce((a, p) => a + p.need, 0) - S.hits;
      e.querySelector('.stats').innerHTML = [['명중', `${S.good} / ${n}`], ['막기', `${S.parry}번`], win ? ['시간', `${m ? m + '분 ' : ''}${s}초`] : ['남은 핵', `${left}개`]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('');
      const had = new Set(), list = S.wrong.filter(w => !had.has(w.eq + w.ask) && had.add(w.eq + w.ask)).slice(-3), ul = e.querySelector('ul'); ul.textContent = '';
      for (const w of list) { const li = document.createElement('li'), a = document.createElement('div'), b = document.createElement('div'); put(a, `$${w.eq}$  ${w.ask}`); put(b, w.work); li.append(a, b); ul.append(li) }
      e.querySelector('.again').hidden = !list.length; e.hidden = false; to('end'); if (win) Sound.win(); e.querySelector('.retry').focus({ preventScroll: true });
    }
    // 포스터 ↔ 화면 전체
    function grow() { if (live) return; live = true; mark = document.createElement('div'); mark.style.height = host.offsetHeight + 'px'; host.replaceWith(mark); document.body.append(host); host.classList.add('duel-live'); document.documentElement.classList.add('duel-open'); root.classList.add('live'); g.addEventListener('keydown', onKey, true); size() }
    function shrink() {
      if (!live) return; live = false; g.removeEventListener('keydown', onKey, true); host.classList.remove('duel-live'); document.documentElement.classList.remove('duel-open'); root.classList.remove('live'); if (mark.isConnected) mark.replaceWith(host); else host.remove();
      if (play) close(false); poster(); host.scrollIntoView && host.scrollIntoView({ block: 'nearest' });
    }
    function poster() {
      Object.assign(S, { shards: null, tint: 0, phase: 0, hits: 0, q: null, P: [], nums: [], slow: 1, rise: 1, hold: false, charge: 0, red: 0, whiteout: 0, slump: 0, bolt: null }); $('.end').hidden = $('.hold').hidden = $('.banner').hidden = true; $('.title').hidden = false;
      const n = api.rec().bossClears || 0; $('.rec').textContent = n ? `${n}번 격파` : ''; $('.start').textContent = `${levelName()} 결투 시작`; to('title'); hud(); size();
    }
    const hold = on => { if (!live || S.st === 'end' || S.st === 'title') return; S.hold = on; $('.hold').hidden = !on; if (on) $('.cont').focus({ preventScroll: true }) };

    // 쓰러질 때: 그림을 세모 조각으로 쪼개 흩고, 조각은 허공에 멈춰 떠 있는다
    function shatter() {
      if (!skins) return; const im = skins[S.tint], nx = tall ? 7 : 10, ny = tall ? 5 : 7, w = im.width / nx, h = im.height / ny; S.shards = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const k of [0, 1]) {
        const x = i * w, y = j * h, p = k ? [[x + w, y], [x + w, y + h], [x, y + h]] : [[x, y], [x + w, y], [x, y + h]], cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
        const [sx, sy] = at(cx * rig.w / im.width, cy * rig.h / im.height), d = Math.hypot(cx / im.width - .3, cy / im.height - .5), a = Math.atan2(cy / im.height - .5, .3 - cx / im.width), v = rnd(160, 520) * (1.2 - d);
        S.shards.push({ p: p.map(q => [q[0] - cx, q[1] - cy]), cx, cy, x: sx, y: sy, vx: Math.cos(a) * v + rnd(-60, 60), vy: Math.sin(a) * v - 120, r: 0, vr: rnd(-3, 3), d: d * .5 });
      }
      const [x, y] = at(...rig.chest); burst(x, y, 170, '#fff', 900, 3.4); burst(x, y, 120, rgb(1), 700, 3); ring(x, y, 420, '#fff', 1, 8); S.flash = 0; S.red = 0; S.whiteout = 1;
    }
    function drawShards(dt) {
      const im = skins[S.tint], k = scale() * rig.w / im.width;
      for (const s of S.shards) {
        s.d -= dt; if (s.d < 0) { const f = Math.exp(-1.7 * dt); s.vx *= f; s.vy *= f; s.vr *= Math.exp(-.8 * dt); s.x += s.vx * dt; s.y += (s.vy + 5 * Math.sin(S.clock + s.cx)) * dt; s.r += (s.vr + .04) * dt }
        c.save(); c.translate(s.x, s.y); c.rotate(s.r); c.scale(face * k, k); c.beginPath(); s.p.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); c.drawImage(im, -s.cx, -s.cy); c.restore();
      }
    }

    // ── 한 장면 ──
    function step(real) {
      if (S.hold) return 0; let dt = real * S.slow; if (S.stop > 0) { S.stop -= real; dt = 0 }
      S.clock += dt; S.t += dt; const k = (v, r) => v * Math.exp(-r * real);
      S.shake = k(S.shake, 7); S.hurt = k(S.hurt, 5.5); S.flash = k(S.flash, 9); S.kick = k(S.kick, 5); S.red = k(S.red, 2.4); S.whiteout = k(S.whiteout || 0, 2.6); S.kickMe = k(S.kickMe || 0, 8);
      S.slump += ((S.st === 'weak' ? 1 : S.st === 'break' ? .7 : 0) - S.slump) * clamp(real * 9); S.hpShow += (S.hp - S.hpShow) * clamp(real * 6);
      const aimAt = S.st === 'aim' ? -.05 + Math.sin(S.clock * .7) * .02 : S.st === 'incoming' ? .02 : 0; S.aimRot += (aimAt - S.aimRot) * clamp(real * 4);
      if (S.st === 'intro') { S.rise = clamp(S.t / 1.1); if (S.t > 1.75) ask() }
      else S.rise = S.st === 'title' ? 1 : 1;
      if (S.st === 'aim') { S.charge += dt / sec(); S.played += dt; if (S.charge >= 1) incoming('time') }
      else if (S.st === 'shot') { if (S.t > .3) { if (S.ok) land(); else { S.wrong.push({ eq: S.q.eq, ask: S.q.ask, work: S.q.work }); mem.blade = 'left'; to('miss') } } }
      else if (S.st === 'hit') { S.reveal = clamp(S.t / .45); if (S.t > .95) afterHit() }
      else if (S.st === 'weak') { S.reveal = 1; if (S.t > WEAK) ask() }
      else if (S.st === 'miss') { S.reveal = clamp(S.t / .7); if (S.t > 1.25) incoming('miss') }
      else if (S.st === 'incoming') { for (const b of S.beats) if (!b.done && S.st === 'incoming' && (S.t > b.t + TAIL || b.g && b.g !== 'bad' && S.t > b.t)) struck(b) }
      else if (S.st === 'break') { if (S.breaking && S.t > .55) { S.breaking = false; S.phase++; S.hits = 0; S.tint = S.phase % TINT.length; if (stages) mem = {}; S.flash = 1; hud() } if (S.t > 1.8) { S.fresh = true; ask() } }
      else if (S.st === 'finish') { if (S.t > .55) S.slow = lerp(S.slow, 1, .06); if (S.t > 1.7) end(true) }
      else if (S.st === 'dead') { if (S.t > 1) end(false) }
      return dt;
    }

    function draw(dt) {
      c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = ink.bg; c.fillRect(0, 0, W, H);
      const sx = S.shake * Math.sin(S.clock * 71 + S.shake), sy = S.shake * Math.cos(S.clock * 83); c.save(); c.translate(sx, sy);
      backdrop(); if (S.shards) drawShards(dt); else drawBoss();
      if (S.q && !['title', 'intro', 'end', 'break', 'finish', 'dead'].includes(S.st)) field();
      if (S.bolt) { S.bolt.t += dt; if (S.bolt.t < .34) lightning(S.bolt.a, at(...heart()), 1 - S.bolt.t / .34); else S.bolt = null }
      if (S.st !== 'title') muzzle(); if (S.st === 'weak') weak(); if (S.st === 'incoming') shot2me();
      parts(dt); c.restore();
      if (S.red > .02) { const a = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .72); a.addColorStop(0, 'rgba(255,40,40,0)'); a.addColorStop(1, `rgba(255,40,40,${S.red * .6})`); c.fillStyle = a; c.fillRect(0, 0, W, H) }
      if (S.whiteout > .02) { c.fillStyle = `rgba(255,255,255,${S.whiteout * (calm ? .2 : .75)})`; c.fillRect(0, 0, W, H) }
    }
    const dust = Array.from({ length: 46 }, () => [Math.random(), Math.random(), rnd(.3, 1)]);
    function backdrop() {
      const [bx, by] = [B.x + B.w * .62, B.y + B.h * .45], a = c.createRadialGradient(bx, by, 0, bx, by, Math.max(W, H) * .62); a.addColorStop(0, rgb(.2)); a.addColorStop(.45, rgb(.05)); a.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = a; c.fillRect(0, 0, W, H);
      const hz = B.y + B.h * .8; c.strokeStyle = rgb(.12); c.lineWidth = .75; c.beginPath();
      if (!tall) { for (let i = -16; i <= 16; i++) { c.moveTo(bx + i * 26, hz); c.lineTo(bx + i * 190, H + 40) } for (let i = 1; i < 9; i++) { const y = hz + (H + 40 - hz) * (i / 9) ** 2.1; c.moveTo(0, y); c.lineTo(W, y) } } c.stroke();
      c.fillStyle = rgb(.7); for (const d of dust) { const y = ((d[1] - (calm ? 0 : S.clock * .012 * d[2])) % 1 + 1) % 1; c.globalAlpha = d[2] * .5; c.fillRect(d[0] * W, y * H, d[2] * 1.6, d[2] * 1.6) } c.globalAlpha = 1;
    }
    function field() {
      const v = V(), Q = S.q, sc = Q.scene, before = S.st === 'aim' || S.st === 'incoming' && S.from === 'time'; c.save(); c.beginPath(); c.rect(F.x, F.y, F.w, F.h); c.clip();
      c.fillStyle = 'rgba(4,9,15,.58)'; c.fillRect(F.x, F.y, F.w, F.h); sc.grid(c, v, ink, sc.role === 'none' && (before || S.st === 'shot')); const nd = tiles();
      if (before) sc.aim(c, v, shown(), ink, S.clock, seed, nd);
      else if (S.st === 'shot') { c.globalAlpha = .35; sc.aim(c, v, S.shown, ink, S.clock, seed, nd); c.globalAlpha = 1 }
      else { sc.reveal(c, v, S.shown, out(S.reveal), ink, S.ok, nd); if (S.st !== 'weak') core(...sc.core(v), S.ok) }
      c.restore();
      if (S.st === 'aim') { const k = clamp(1 - S.charge); c.fillStyle = k < .25 ? RED : rgb(1); c.fillRect(F.x, F.y - 5, F.w * k, 3) } // 남은 시간
      if (S.st === 'shot') { // 총알
        const [a, b] = sc.path(v, S.shown, S.ok), p = inn(S.t / .3) * .55 + S.t / .3 * .45, x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p), p0 = Math.max(0, p - .35);
        const gr = c.createLinearGradient(lerp(a[0], b[0], p0), lerp(a[1], b[1], p0), x, y); gr.addColorStop(0, 'rgba(255,240,194,0)'); gr.addColorStop(1, '#fff'); c.strokeStyle = gr; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(lerp(a[0], b[0], p0), lerp(a[1], b[1], p0)); c.lineTo(x, y); c.stroke(); glow(x, y, 30, 'rgba(255,240,194,.9)'); c.lineCap = 'butt';
      }
      // 모서리 표시만 두어 상자처럼 보이지 않게 한다
      c.strokeStyle = rgb(.8); c.lineWidth = 1.5; c.beginPath(); for (const [x, y, i, j] of [[F.x, F.y, 1, 1], [F.x + F.w, F.y, -1, 1], [F.x, F.y + F.h, 1, -1], [F.x + F.w, F.y + F.h, -1, -1]]) { c.moveTo(x + 16 * i, y); c.lineTo(x, y); c.lineTo(x, y + 16 * j) } c.stroke();
    }
    function core(x, y, broken) { // 접선 위에 숨어 있던 핵
      const r = 13 * back(clamp((S.t - .1) / .35)); if (r <= 0 || broken && S.st === 'hit' && S.t > .12) return;
      c.save(); c.translate(x, y); c.rotate(S.clock * 1.4); glow(0, 0, r * 3, rgb(.7)); c.strokeStyle = '#fff'; c.lineWidth = 1.75; c.fillStyle = ink.boss; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fill(); c.restore();
    }
    function lightning(a, b, p) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [w, al] of [[9, .25], [2.5, 1]]) { c.strokeStyle = `rgba(255,248,220,${al * p})`; c.lineWidth = w; c.beginPath(); c.moveTo(...a); for (let i = 1; i < 9; i++) c.lineTo(lerp(a[0], b[0], i / 9) + rnd(-20, 20), lerp(a[1], b[1], i / 9) + rnd(-20, 20)); c.lineTo(...b); c.stroke() } c.restore() }
    function weak() { for (const n of S.nodes) { const t = S.t - n.in; if (t < 0 || n.hit) continue; const [x, y] = at(...n.w), r = (tall ? 17 : 22) * back(t / .22), left = clamp(1 - S.t / WEAK); c.strokeStyle = ink.me; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 1.25; c.beginPath(); c.arc(x, y, r + 5 + 16 * left, 0, TAU); c.stroke(); glow(x, y, r * 1.2, 'rgba(255,240,194,.5)') } }
    function shot2me() { // 날아오는 반격과 막기 고리
      const [mx, my] = at(...gun());
      S.beats.forEach((b, i) => {
        if (b.done) return; const from = i ? S.beats[i - 1].t - .45 : 0, p = clamp((S.t - from) / (b.t - from), 0, 1.3); if (S.t < from) return;
        const [x, y] = ward(b), q = b.t - from > 1.2 ? inn(inn(p) * .3 + p * .7) : inn(p), blocked = b.g && b.g !== 'bad', a = Math.atan2(y - my, x - mx); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgb(.2 + .4 * Math.min(1, p)); c.lineWidth = 1.25; c.beginPath(); c.moveTo(mx, my); c.lineTo(x, y); c.stroke();
        if (!blocked) {
          const bx = lerp(mx, x, Math.min(1, q)), by = lerp(my, y, Math.min(1, q)), z = .5 + q; glow(bx, by, 26 + 40 * q, rgb(1)); c.translate(bx, by); c.rotate(a); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
          if (style === 'blade') { c.lineWidth = 5 * z; c.beginPath(); c.arc(-26 * z, 0, 34 * z, -1.05, 1.05); c.stroke() }
          else if (style === 'spear') { c.beginPath(); c.moveTo(26 * z, 0); c.lineTo(-34 * z, 6 * z); c.lineTo(-20 * z, 0); c.lineTo(-34 * z, -6 * z); c.closePath(); c.fill() }
          else if (style === 'orb') { c.beginPath(); c.arc(0, 0, 10 * z, 0, TAU); c.fill(); c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const u = S.clock * 9 + k * TAU / 3; c.beginPath(); c.arc(Math.cos(u) * 20 * z, Math.sin(u) * 20 * z, 4 * z, 0, TAU); c.fill() } }
          else { c.lineWidth = 7 * z; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30 * z, 0); c.lineTo(6, 0); c.stroke(); c.lineCap = 'butt' }
        }
        c.restore();
        const R = 34, ok = Math.abs(S.t - b.t) < .2; if (b.g === 'bad') { c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); return }
        c.strokeStyle = ok ? '#fff' : 'rgba(255,255,255,.75)'; c.lineWidth = ok ? 5 : 2.5; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke(); c.strokeStyle = ink.me; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Math.max(4, R + 110 * Math.max(0, b.t - S.t) / 1.05), 0, TAU); c.stroke();
      });
    }
    function parts(dt) {
      c.save(); c.globalCompositeOperation = 'lighter';
      S.P = S.P.filter(p => (p.l -= dt) > 0); if (S.P.length > 420) S.P.splice(0, S.P.length - 420);
      for (const p of S.P) {
        const a = p.l / p.m;
        if (p.ring) { c.globalAlpha = a; c.strokeStyle = p.c; c.lineWidth = p.w * a; c.beginPath(); c.arc(p.x, p.y, p.r * out(1 - a), 0, TAU); c.stroke(); continue }
        if (p.slash) { c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineWidth = 7 * a; const d = 120 * out(1 - a) + 20; c.beginPath(); c.moveTo(p.x - Math.cos(p.a) * d, p.y - Math.sin(p.a) * d); c.lineTo(p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d); c.stroke(); continue }
        const f = Math.exp(-(p.d || 0) * dt); p.vx *= f; p.vy = p.vy * f + (p.gr || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, a * 1.6); c.strokeStyle = p.c; c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); c.stroke();
      }
      c.restore();
      S.nums = S.nums.filter(n => (n.t += dt) < 1.1);
      for (const n of S.nums) { const z = (n.big ? (tall ? 34 : 50) : 22) * back(n.t / .18); c.globalAlpha = clamp((1.1 - n.t) * 3); c.font = `400 ${Math.max(1, z)}px "Black Han Sans","IBM Plex Sans KR",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(4,9,15,.9)'; c.lineWidth = 6; const y = n.y - 46 * out(n.t), x = clamp(n.x, z * 2.2, W - z * 2.2); c.strokeText(n.s, x, y); c.fillStyle = n.col; c.fillText(n.s, x, y); c.globalAlpha = 1 }
    }

    // ── 손 ──
    let drag = false;
    const pos = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
    const aimAt = e => { const v = S.q.scene.pointer(V(), ...pos(e)); if (v !== null && Number.isFinite(v)) setV(v) };
    function onKey(e) {
      if (!live) return; const k = e.key, hit = () => { e.preventDefault(); e.stopImmediatePropagation() };
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === 'Escape') { hit(); if (S.st === 'end') shrink(); else hold(!S.hold); return }
      if (S.hold || S.st === 'end') return;
      if (k === ' ' || k === 'Enter') { hit(); if (!e.repeat) fire() }
      else if (/^\d$/.test(k)) { hit(); press(k) } else if (k === '-' || k === '−') { hit(); press('부호') } else if (k === '/') { hit(); press('분수') } else if (k === 'Backspace') { hit(); press('지움') }
      else if (/^Arrow(Up|Right)$/.test(k)) { hit(); if (S.q) setV(S.v + S.q.step) } else if (/^Arrow(Down|Left)$/.test(k)) { hit(); if (S.q) setV(S.v - S.q.step) }
    }
    function hands() {
      cv.addEventListener('pointerdown', e => {
        if (!live || S.hold) return; Sound.wake(); const [x, y] = pos(e);
        if (S.st === 'aim' && S.q.mode === 'drag') { if (y > F.y - 12 && y < F.y + F.h + 12 && x < F.x + F.w + 20) { drag = true; try { cv.setPointerCapture(e.pointerId) } catch (_) { } aimAt(e) } }
        else if (S.st === 'incoming') guard();
        else if (S.st === 'weak') { let b = null, d = tall ? 54 : 64; for (const n of S.nodes) if (!n.hit) { const p = at(...n.w), k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; b = n } } if (b) strike(b) }
        e.preventDefault();
      });
      cv.addEventListener('pointermove', e => { if (drag && S.st === 'aim') aimAt(e) });
      for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { drag = false });
      cv.addEventListener('wheel', e => { if (!live) return; e.preventDefault(); if (S.st === 'aim' && S.q.mode === 'drag') setV(S.v + (e.deltaY < 0 ? 1 : -1) * S.q.step) }, { passive: false });
      for (const [s, d] of [['.minus', -1], ['.plus', 1]]) {
        const b = $(s); let t = 0; const go = () => { if (!S.q) return; if (S.q.mode === 'keys') press('부호'); else setV(S.v + d * S.q.step) };
        b.addEventListener('pointerdown', e => { Sound.wake(); go(); if (S.q && S.q.mode === 'drag') t = setTimeout(function rep() { go(); t = setTimeout(rep, 70) }, 380); e.preventDefault() });
        for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, () => clearTimeout(t));
        b.addEventListener('click', e => { if (e.detail === 0) go() });
      }
      $('.keys').addEventListener('pointerdown', e => { const b = e.target.closest('[data-key]'); if (!b) return; e.preventDefault(); if (S.st === 'incoming') return guard(); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 90); press(b.dataset.key) });
      $('.keys').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b && e.detail === 0) press(b.dataset.key) });
      $('.cards').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) choose(+b.dataset.i) });
      $('.fire').addEventListener('pointerdown', e => { if (S.st === 'incoming' || S.st === 'weak') { e.preventDefault(); S.eat = performance.now(); fire() } });
      $('.fire').addEventListener('click', () => { if (performance.now() - (S.eat || -999) < 400) return; fire() });
      for (const s of ['.start', '.retry']) $(s).addEventListener('click', () => { Sound.wake(); begin() });
      $('.mute').addEventListener('click', () => { const on = Sound.toggle(); $('.mute').textContent = on ? '소리 끄기' : '소리 켜기' });
      $('.quit').addEventListener('click', () => hold(true)); $('.cont').addEventListener('click', () => hold(false)); for (const s of ['.stop', '.leave']) $(s).addEventListener('click', shrink);
      document.addEventListener('visibilitychange', () => { if (document.hidden && live) hold(true) });
    }

    // 느린 기기에서는 선명도를 낮춰 움직임을 지킨다
    let lag = 16, count = 0;
    function slowCheck(r) { lag += (r * 1000 - lag) * .05; if (++count > 90 && lag > 26 && D > .75) { S.sharp = Math.max(.75, D * .7); count = 0; size() } }
    function loop(n) {
      raf = requestAnimationFrame(loop); const real = Math.min(.05, (n - last) / 1000); if (document.hidden || !live && (!seen || real < .03)) { if (document.hidden || !seen) last = n; return } last = n;
      if (!W) return; if (live) slowCheck(real); const dt = step(real); draw(dt);
    }

    function mount() {
      host = api.root.querySelector('[data-duel]') || document.querySelector('[data-duel]'); const sh = host.attachShadow({ mode: 'open' }), kx = document.querySelector('link[href*="katex"]'), q = VER ? '?' + VER : '';
      sh.innerHTML = `${kx ? `<link rel="stylesheet" href="${kx.href}">` : ''}<link rel="stylesheet" href="${BASE}duel.css${q}">${HTML}`; root = sh.querySelector('.duel'); $ = s => root.querySelector(s); cv = $('canvas'); c = cv.getContext('2d');
      if (!document.querySelector('[data-duel-font]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.duelFont = ''; l.href = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap'; const st = document.createElement('style'); st.textContent = '.duel-host{display:block;position:relative;height:min(470px,78vh);border-radius:18px;overflow:hidden;background:#04090f}@media(max-width:560px){.duel-host{height:min(520px,82vh)}}.duel-host.duel-live{position:fixed!important;inset:0;z-index:2147483000;height:auto;border-radius:0;margin:0}html.duel-open{overflow:hidden!important}'; document.head.append(l, st) }
      cv.setAttribute('aria-label', `${cfg.name} 결투 화면`); $('.name strong').textContent = cfg.name; $('.title h1').textContent = cfg.name; $('.title p').textContent = stages ? '관문 셋을 차례로 깨면 본체가 전 범위로 덤벼요.' : own ? own.how : '답을 맞혀 쏘면 명중, 빗나가면 반격이 날아와요.';
      hands(); poster(); img.onload = () => { dress(); size() }; img.src = new URL(rig.src, BASE || location.href).href;
      if (g.ResizeObserver) { const o = new ResizeObserver(() => { size(); if (S.q) fit() }); o.observe(root); o.observe($('.field')) } else g.addEventListener('resize', size); if (g.IntersectionObserver) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting }).observe(host);
      sh.querySelectorAll('link').forEach(l => l.addEventListener('load', size)); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    }
    return { HURT, state: () => S, config: cfg, rig, phases, beat, stageHtml: () => '<div class="duel-host" data-duel></div>', mount, reset: () => { if (!live && root) poster() }, stop: () => { if (live) shrink() }, pause: () => { seen = false }, resume: () => { seen = true; if (root) size() }, begin, fire, press, setV, choose, guard, step, draw, at, loaded };
  }
  g.JPDuel = { create, put, josa, tints };
})(typeof window !== 'undefined' ? window : globalThis);
