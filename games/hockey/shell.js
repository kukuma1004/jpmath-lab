// 판놀이 공통 틀: 화면 크기, 두 사람 자리, 첫 화면, 멈춤 창, 효과, 그리기 고리
import * as au from './audio.js';
export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = s => document.querySelector(s);
export const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
export const LIGHT = -Math.PI * .66;                               // 왼쪽 위에서 오는 빛

export function shell(game) {
  const stage = $('#stage'), view = $('#view'), ground = $('#ground'), c = view.getContext('2d'), g = ground.getContext('2d');
  const V = { w: 0, h: 0, d: 1, cap: 2, tall: true, b: 1, zone: 0, pad: 0 }, S = { state: 'title', solo: false, level: 1, tally: [0, 0], t: 0, paused: false, manual: false, ready: [false, false], shake: 0, until: 0 };
  let parts = [], floats = [], looks = game.looks, timers = [];
  const side = [0, 1].map(i => { const el = $('#side' + i); el.innerHTML = '<div class="pad"><div class="txt"><p class="say"></p><p class="sub"></p></div><b><canvas></canvas><span></span></b></div>' + (game.tray ? '<div class="tray"></div>' : ''); return { el, say: el.querySelector('.say'), sub: el.querySelector('.sub'), pad: el.querySelector('.pad'), key: el.querySelector('b span'), icon: el.querySelector('b canvas'), tray: el.querySelector('.tray') }; });
  const sh = { V, S, side, c, stage, au };

  sh.busy = (s = 1) => { S.until = Math.max(S.until, performance.now() + s * 1000); };      // 움직임이 있을 때만 그린다 (배터리)
  sh.say = (i, big = '', sub = '') => { const s = side[i]; if (s.say.textContent !== big) { s.say.textContent = big; s.say.classList.remove('pop'); if (big) { void s.say.offsetWidth; s.say.classList.add('pop'); } } if (s.sub.textContent !== sub) s.sub.textContent = sub; };
  sh.sayAll = (a, b) => { sh.say(0, a, b); sh.say(1, a, b); };
  sh.state = s => { S.state = s; S.t = 0; stage.dataset.state = s; sh.busy(2); };
  sh.up = i => (V.tall && !S.solo && S.state !== 'title' && i ? Math.PI : 0);                 // 마주 앉으면 위쪽 사람 것은 돌려 준다
  sh.pan = i => V.tall ? 0 : i ? .4 : -.4;
  // 게임 시간으로 도는 예약. 멈춤·시험기와 함께 멈춘다
  sh.after = (s, f) => { timers.push({ t: s, f }); sh.busy(s + .2); }; sh.clearTimers = () => { timers = []; };
  sh.setLooks = l => { looks = l; l.forEach((k, i) => { for (const [n, v] of Object.entries(k.css)) side[i].el.style.setProperty('--' + n, v); }); if (V.w) paint(); };

  function layout() {
    V.w = stage.clientWidth; V.h = stage.clientHeight; V.d = Math.min(V.cap, devicePixelRatio || 1); V.tall = V.h > V.w * 1.02;
    const z = game.size?.(V); V.b = z ? Math.min(z.bw, z.bh) : Math.floor(V.tall ? Math.min(V.w - 10, V.h - 2 * clamp(V.h * .19, 118, 210)) : Math.min(V.h - 22, V.w - 2 * 150));
    V.bw = z ? z.bw : V.b; V.bh = z ? z.bh : V.b; V.zone = z ? (V.tall ? V.h : V.w) / 2 : V.tall ? (V.h - V.b) / 2 : (V.w - V.b) / 2; stage.classList.toggle('full', !!z); V.pad = z ? clamp(V.zone * .25, 76, 130) : clamp(V.tall ? V.zone * .44 : Math.min(V.zone * .5, V.h * .28), 64, 150);
    for (const [k, v] of Object.entries({ zone: V.zone + 'px', pad: V.pad + 'px', gap: clamp(V.zone * .045, 6, 14) + 'px', span: (V.tall ? Math.max(170, V.w - 212) : V.zone - 16) + 'px', say: clamp(V.pad * .3, 21, 38) + 'px', push: (V.tall ? clamp(V.zone - V.pad - 24, 0, clamp(V.pad * .3, 21, 38) * 1.15 + 36) : 0) + 'px', h1: (V.tall ? Math.min(V.w * .22, (V.zone - 60) * .72) : Math.min(V.zone * .43, V.h * .34)) + 'px' })) stage.style.setProperty('--' + k, v);
    stage.classList.toggle('tall', V.tall); stage.classList.toggle('wide', !V.tall); stage.classList.toggle('face', V.tall && !S.solo);
    for (const cv of [view, ground]) { cv.width = V.w * V.d; cv.height = V.h * V.d; }
    for (const s of side) s.icon.width = s.icon.height = V.pad * .86 * V.d;
    paint(); game.layout(sh); sh.busy(1);
  }
  function paint() {                                                 // 두 사람의 바닥이 물결로 만난다
    g.setTransform(V.d, 0, 0, V.d, 0, 0); const L = Math.hypot(V.w, V.h), q = clamp(V.b * .15, 54, 110); g.translate(V.w / 2, V.h / 2); if (V.tall) g.rotate(-Math.PI / 2);
    const wave = () => { g.beginPath(); for (let y = -L; y <= L; y += 6) g.lineTo(13 * Math.sin(y / 150 * TAU), y); };
    const half = (k, s) => { g.save(); wave(); g.lineTo(s * L, L); g.lineTo(s * L, -L); g.closePath(); g.fillStyle = k.field; g.fill(); g.clip(); g.fillStyle = g.strokeStyle = k.field2; for (let i = 0; i * q < L; i++) for (let j = -Math.ceil(L / q); j * q < L; j++) { g.save(); g.translate(s * (i + .5 + (j & 1) * .5) * q, j * q * .87); if (V.tall) g.rotate(Math.PI / 2); k.motif(g, q * .2, i, j); g.restore(); } g.restore(); };
    half(looks[0], -1); half(looks[1], 1); wave(); g.strokeStyle = game.seam; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke();
  }

  // 효과 (판 한가운데가 원점, 단위는 화면 픽셀)
  const flour = (() => { const s = canvas(48), x = s.getContext('2d'), r = x.createRadialGradient(24, 24, 2, 24, 24, 24); r.addColorStop(0, 'rgba(255,250,238,.95)'); r.addColorStop(.45, 'rgba(255,248,232,.6)'); r.addColorStop(1, 'rgba(255,246,228,0)'); x.fillStyle = r; x.fillRect(0, 0, 48, 48); return s; })();
  sh.puff = (x, y, n, sp, size) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; parts.push({ k: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(.5, 1) * size, t: 0, T: rnd(.3, .65) }); } sh.busy(1); };
  sh.crumb = (x, y, n, cols, sp, size) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; parts.push({ k: 'crumb', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(.5, 1.2) * size, t: 0, T: rnd(.4, .95), col: cols[i % cols.length] }); } sh.busy(1.2); };
  sh.ring = (x, y, r, col, T = .35, w = 4) => { parts.push({ k: 'ring', x, y, r, t: 0, T, col, w }); sh.busy(.6); };
  sh.word = (x, y, text, size, line = '#3a1a1c', fill = '#fff4e0', lift = 0) => { floats.push({ x, y, text, size, line, fill, lift, t: 0 }); sh.busy(1.2); };
  sh.effects = () => {
    for (const p of parts) { const f = p.t / p.T; if (p.k === 'puff') { const R = p.r * (.9 + f * 1.5); c.globalAlpha = .75 * (1 - f); c.drawImage(flour, p.x - R, p.y - R, R * 2, R * 2); } else if (p.k === 'crumb') { c.globalAlpha = 1 - f * f; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } else { c.globalAlpha = 1 - f; c.strokeStyle = p.col; c.lineWidth = p.w * (1 - f) + .5; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - (1 - f) ** 3), 0, TAU); c.stroke(); } c.globalAlpha = 1; }
    for (const f of floats) for (const i of V.tall && !S.solo && S.state !== 'title' ? [0, 1] : [0]) { const u = sh.up(i), e = f.t < .12 ? f.t / .12 * 1.25 : 1.25 - .25 * clamp((f.t - .12) / .1, 0, 1), dir = u ? 1 : -1, o = f.lift + f.size * (.9 + f.t * .5), edge = Math.abs(f.y + dir * o) > V.bh / 2 - f.size * .35, W = f.text.length * f.size * .48; c.save(); c.translate(clamp(f.x, W - V.bw / 2, V.bw / 2 - W), f.y + (edge ? -dir * (o + f.size * 1.35 * (sh.up(1) ? 1 : 0)) : dir * o)); c.rotate(u); c.scale(e, e); c.globalAlpha = clamp((1 - f.t) * 4, 0, 1); c.font = `400 ${f.size}px 'Gasoek One','IBM Plex Sans KR',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = f.line; c.lineWidth = f.size * .26; c.strokeText(f.text, 0, 0); c.fillStyle = f.fill; c.fillText(f.text, 0, 0); c.restore(); }
  };

  // 시작·끝
  const goMain = $('#goMain'), goLevel = $('#goLevel');
  sh.title = () => { S.solo = false; S.tally = [0, 0]; S.ready = [false, false]; sh.clearTimers(); parts = []; floats = []; goMain.hidden = false; goLevel.hidden = true; sh.sayAll(); sh.state('title'); layout(); game.title(sh); };
  sh.begin = (solo, level = 1) => { S.solo = solo; S.level = level; S.tally = [0, 0]; sh.clearTimers(); parts = []; floats = []; document.activeElement?.blur(); sh.sayAll(); sh.state('play'); layout(); game.begin(sh, true); };
  sh.finish = (winner, lines) => { if (winner >= 0) S.tally[winner]++; S.ready = [false, S.solo]; sh.state('result'); au.sfx(winner < 0 ? 'draw' : 'win'); [0, 1].forEach(i => { sh.say(i, lines[i][0], lines[i][1]); side[i].pad.classList.remove('down', 'call'); side[i].pad.classList.add('on'); });
    sh.after(2.6, () => { if (S.state === 'result') [0, 1].forEach(i => { if (S.solo && i) return; if (!S.ready[i]) { side[i].pad.classList.add('call'); game.label(sh, i, '한 판 더'); sh.say(i, lines[i][0], S.tally[0] + S.tally[1] > 1 ? `지금까지 ${S.tally[i]} : ${S.tally[1 - i]}` : lines[i][1]); } }); }); };
  function again(i) { if (S.solo) i = 0; if (S.state !== 'result' || S.t < 1.6 || S.ready[i]) return; S.ready[i] = true; side[i].pad.classList.remove('call'); side[i].pad.classList.add('down'); au.sfx('ready', sh.pan(i)); if (S.ready[0] && S.ready[1]) { sh.clearTimers(); sh.after(.4, () => { side.forEach(s => s.pad.classList.remove('down', 'call')); parts = []; floats = []; sh.sayAll(); sh.state('play'); game.begin(sh, false); }); } else sh.say(i, side[i].say.textContent, '상대를 기다려요'); }

  // 손가락·마우스: 판 위는 game.point, 판 밖은 그쪽 사람의 단추
  const at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - V.w / 2, e.clientY - r.top - V.h / 2]; }, ids = new Map();
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button, a, dialog')) return; e.preventDefault(); au.wake(); if (S.paused || S.state === 'title') return; const [x, y] = at(e), h = V.b / 2, i = V.tall ? (y > 0 ? 0 : 1) : (x < 0 ? 0 : 1);
    if (S.state === 'result') { again(i); return; } if (game.free) { ids.set(e.pointerId, 1); game.point(sh, 'down', x, y, e.pointerType, e.pointerId); return; }
    if (Math.abs(x) <= h + 6 && Math.abs(y) <= h + 6) { if (ids.size) return; ids.set(e.pointerId, 1); game.point(sh, 'down', x, y, e.pointerType); } else game.pad(sh, S.solo ? 0 : i, true); });
  stage.addEventListener('pointermove', e => { if (S.paused || S.state !== 'play') return; if (ids.has(e.pointerId)) game.point(sh, 'move', ...at(e), e.pointerType, e.pointerId); else if (e.pointerType === 'mouse') game.point(sh, 'hover', ...at(e), 'mouse'); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (ids.delete(e.pointerId) && S.state === 'play' && !S.paused) game.point(sh, n === 'pointerup' ? 'up' : 'cancel', ...at(e), e.pointerType, e.pointerId); });
  for (const n of ['touchstart', 'touchmove', 'gesturestart']) stage.addEventListener(n, e => { if (!e.target.closest?.('button, a, dialog')) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { if (!S.paused && S.state !== 'title') { e.preventDefault(); pause(true); } return; } if (S.paused || S.state === 'title' || e.target.closest?.('button, a')) return; if (S.state === 'result') { if (!e.repeat && ['Enter', 'Space'].includes(e.code)) { again(0); again(1); } return; } if (game.key?.(sh, e.code, true, e.repeat)) e.preventDefault(); }); addEventListener('keyup', e => game.keyup?.(sh, e.code)); addEventListener('blur', () => game.keyup?.(sh, ''));

  const menu = $('#menu');
  function pause(on) { if (on === S.paused || S.state === 'title') return; S.paused = on; ids.clear(); game.point(sh, 'cancel', 0, 0, ''); if (on) { $('#undo').hidden = !game.canUndo; $('#undo').disabled = !game.canUndo?.(sh); menu.showModal(); } else { menu.close(); last = 0; sh.busy(1); } }
  menu.addEventListener('cancel', e => { e.preventDefault(); pause(false); }); $('#pause').onclick = () => pause(true); $('#resume').onclick = () => pause(false);
  $('#undo').onclick = () => { pause(false); game.undo(sh); }; $('#restart').onclick = () => { const t = S.tally; pause(false); sh.begin(S.solo, S.level); S.tally = t; }; $('#quit').onclick = () => { pause(false); sh.title(); };
  $('#two').onclick = () => { au.wake(); au.sfx('go'); sh.begin(false); }; $('#solo').onclick = () => { au.wake(); au.sfx('tap'); goMain.hidden = true; goLevel.hidden = false; goLevel.querySelector('button').focus({ preventScroll: true }); };
  goLevel.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { au.wake(); au.sfx('go'); sh.begin(true, +b.dataset.level); }); $('#back').onclick = () => { goMain.hidden = false; goLevel.hidden = true; };
  const soundIcon = () => { const m = au.isMuted(); $('#sound').setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기'); $('#sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${m ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400"/>'}</svg>`; };
  $('#sound').onclick = () => { au.wake(); au.setMuted(!au.isMuted()); soundIcon(); };

  // 컴퓨터 상대는 따로 돌려 화면이 멈추지 않게 한다. 안 되면 그 자리에서 짧게 생각한다
  sh.brain = (url, direct) => { let w = null, id = 0; const wait = new Map(); try { w = new Worker(url, { type: 'module' }); w.onmessage = e => { wait.get(e.data.id)?.(e.data.m); wait.delete(e.data.id); }; w.onerror = () => { w = null; for (const f of wait.values()) f(undefined); wait.clear(); }; } catch { w = null; }
    return async q => { if (w) { const m = await new Promise(r => { wait.set(++id, r); w.postMessage({ ...q, id }); }); if (m !== undefined) return m; } return (await direct())(q); }; };

  function tick(dt) { S.t += dt; const due = []; timers = timers.filter(x => (x.t -= dt) > 0 || (due.push(x.f), false)); due.forEach(f => f()); if (timers.length) sh.busy(.3); game.tick(sh, dt);
    for (const p of parts) { p.t += dt; const f = Math.exp(-dt * (p.k === 'puff' ? 5 : 3)); if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= f; p.vy *= f; } } parts = parts.filter(p => p.t < p.T); for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < 1); S.shake *= Math.exp(-dt * 10); }
  function draw() { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, view.width, view.height); const j = calm ? 0 : S.shake * V.b * .012; c.setTransform(V.d, 0, 0, V.d, (V.w / 2 + rnd(-j, j)) * V.d, (V.h / 2 + rnd(-j, j)) * V.d); game.draw(sh, c); }
  let last = 0, slowT = 0, slowN = 0;
  function frame(now) { const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; requestAnimationFrame(frame); if (S.paused || S.manual || document.hidden) return; const live = now < S.until; tick(dt); if (!live && !(game.idle?.(sh, now))) return; draw();
    if (dt && live) { slowT += dt; if (++slowN >= 90) { if (slowT / slowN > .026 && V.d > 1) { V.cap = Math.max(1, V.d - .5); layout(); } slowT = slowN = 0; } } else slowT = slowN = 0; }
  sh.start = () => { sh.setLooks(looks); soundIcon(); new ResizeObserver(() => { if (stage.clientWidth !== V.w || stage.clientHeight !== V.h) layout(); }).observe(stage); sh.title(); document.fonts?.load("20px 'Gasoek One'", game.glyphs).then(() => sh.busy(1)).catch(() => {}); requestAnimationFrame(frame); if (/[?&]test/.test(location.search)) window.T = Object.defineProperties({ sh, S, V, tick, draw, game, layout }, Object.getOwnPropertyDescriptors(game.test)); };
  sh.layout = layout; return sh;
}
