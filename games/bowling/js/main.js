import { Alley, BALL_R } from './scene.js';
import { Sound } from './audio.js';
import { hand } from './hand.js';
import { cameraControl } from './camera.js';
import { Room, canInvite, savedSeat } from './room.js';
import { simulate } from './sim.js';
import { FULL_RACK, countPins, createMatch, currentSeat, recordDelivery, scorecard, totalScore } from './rules.js';
import { FRAME_RATE, RACK, aimGuide, physicsReady, pinIsStanding, restingView } from './physics.js';
import { CPU_LEVELS, cpuCandidates, cpuRelease, trialIntent } from './cpu.js';
import { NAMES, STAGES, TRIES, maskOf } from './challenge.js';
import { BALLS, club, earn, has, save, starCount } from './progress.js';

const $ = id => document.getElementById(id);
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const query = new URLSearchParams(location.search);
const TEST = query.has('test');
const REST = { x: 0, aim: 0, hook: 0, power: 0.78, loft: 0.28 };
const POCKET = 0.135;

const sound = new Sound();
let alley = null, ready = false;
let screen = 'title', frames = Number(store('jp-lane-21-frames')) === 4 ? 4 : 10;
let level = CPU_LEVELS[store('jp-lane-21-cpu-level')] ? store('jp-lane-21-cpu-level') : 'normal';
let game = null, match = null, stage = null;
let shot = null, clean = null, think = null, pending = false;
let aim = { ...REST }, held = false, pull = 0, push = 0, groove = 0, spinIdle = 0;
let clock = 0, shelf = BALLS.findIndex(b => b.id === club.ball), queue = [];

// ── 글자
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k === 'on') e.addEventListener('click', v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  e.append(...kids.filter(x => x != null));
  return e;
};
function notice(text = '') { $('notice').textContent = text; $('notice').hidden = !text; }
function hint(text = '') { $('hint').textContent = text; $('hint').hidden = !text; }
function call(text, tone, sub = '') {
  const c = $('call');
  c.hidden = true;
  c.replaceChildren(el('b', {}, text), ...(sub ? [el('span', {}, sub)] : []));
  c.dataset.tone = tone;
  void c.offsetWidth;
  c.hidden = false;
}
const solo = () => game?.kind === 'solo';
const cpuTurn = () => game?.kind === 'cpu' && match && match.winner === null && match.side === 1;
const over = () => game?.kind === 'spare' ? !stage : match?.winner !== null;
// 서버는 앞 투구가 다 구를 때까지 다음 투구를 받지 않는다
let lockUntil = 0;
const mine = () => game?.kind !== 'room' || (performance.now() >= lockUntil && room.live && room.full && room.state.seat === currentSeat(match));
const mayPlay = () => ready && screen === 'play' && !shot && !clean && !pending && !cpuTurn() && !over() && mine();
function sideName(side) {
  if (game.kind === 'solo') return '나';
  if (game.kind === 'cpu') return side ? '컴퓨터' : '나';
  if (match.mode === 'doubles') return side ? 'B팀' : 'A팀';
  if (game.kind === 'room') return room.state?.seat === side ? '나' : '상대';
  return side ? 'B' : 'A';
}
function seatName(seat, mode) { return mode === 'doubles' ? ['A팀 1번', 'B팀 1번', 'A팀 2번', 'B팀 2번'][seat] : ['A', 'B'][seat]; }
function ballFor(side) {
  if (game?.kind === 'room' && match ? room.state?.seat === currentSeat(match) : !side) return club.ball;
  return club.ball === 'cherry' ? 'sea' : 'cherry';
}
const streakOf = side => { let n = 0; const marks = scorecard(match.cards[side], match.limit).flatMap(f => f.marks); while (marks.at(-1 - n) === 'X') n++; return n; };

// 핀을 다 쓰러뜨린 프레임이 몇 번 이어졌나. 두 번부터 락볼링.
function hotRun(side) {
  let n = 0;
  const card = match.cards[side];
  for (let i = card.length - 1; i >= 0; i--) {
    const rolls = card[i] ?? [], closed = rolls[0] === 10 || rolls[0] + rolls[1] === 10;
    if (closed) n++; else if (rolls.length > 1) break;
  }
  return n;
}

// ── 점수판
function paintCard() {
  const card = $('card');
  $('hud').hidden = screen === 'title' || screen === 'lobby';
  if (game?.kind === 'spare') {
    if (!stage) return;
    const pins = STAGES[stage.index];
    card.className = 'spare';
    card.replaceChildren(
      el('strong', {}, `${stage.index + 1}번째 판`),
      el('span', {}, NAMES[pins] ?? pins.map(p => p + '번').join(' · ') + ' 핀'),
      el('span', { className: 'balls', ariaLabel: `남은 공 ${TRIES - stage.used}개` }, ...Array.from({ length: TRIES }, (_, i) => el('i', { className: i < stage.used ? 'gone' : '' }))));
    return;
  }
  if (!match) return;
  card.className = 'score' + (match.limit === 4 ? ' four' : '');
  const rows = (solo() ? [0] : [0, 1]).map(side => {
    const active = match.winner === null && match.side === side;
    const cells = scorecard(match.cards[side], match.limit).map((f, i) => el('div', { className: 'cell' + (active && match.frame === i ? ' now' : '') + (i === match.limit - 1 ? ' last' : '') },
      el('span', {}, ...f.marks.map(m => el('i', { className: m === 'X' ? 'x' : m === '/' ? 's' : '' }, m))), el('b', {}, f.total == null ? '' : String(f.total))));
    return el('div', { className: 'row' + (active ? ' on' : ''), role: 'group', ariaLabel: `${sideName(side)} ${totalScore(match.cards[side], match.limit)}점` }, el('em', {}, sideName(side)), ...cells, el('strong', {}, String(totalScore(match.cards[side], match.limit))));
  });
  card.replaceChildren(...rows);
}
function idleBoard() {
  if (!alley) return;
  if (screen !== 'play') alley.setBoard({ text: '21', tone: 'home' });
  else if (game.kind === 'spare') alley.setBoard({ text: `${stage.index + 1}판`, sub: `남은 공 ${TRIES - stage.used}`, tone: 'home' });
  else if (match.winner === null) alley.setBoard({ text: solo() ? `${match.frame + 1}프레임` : game.kind === 'cpu' ? (match.side ? '컴퓨터' : '내 차례') : `${seatName(currentSeat(match), match.mode)} 차례`, sub: solo() ? (club.best[match.limit] ? `최고 ${club.best[match.limit]}` : '') : `${match.frame + 1}프레임`, tone: 'home' });
}

// ── 화면 바꾸기
function setScreen(name) {
  screen = name;
  document.body.dataset.screen = name;
  $('title').hidden = name !== 'title';
  $('panel').hidden = name === 'title' || name === 'play';
  $('exit').hidden = name === 'title';
  $('home').hidden = name !== 'title' || !canInvite;
  $('cam').hidden = name !== 'play' || !canInvite;
  if (name !== 'play') { camera.stop(); $('camera-panel').hidden = true; $('skip').hidden = true; $('call').hidden = true; $('fact').textContent = ''; hint(); }
  if (name === 'title') { alley?.setNight(false); sound.playMusic(false); showBall(0); paintMenu(); }
  paintCard();
  idleBoard();
}
function paintMenu(view = 'home') {
  const menu = $('menu');
  const pick = (id, label, now, set) => el('button', { type: 'button', id, ariaPressed: String(now), on: () => { sound.tick(); set(); paintMenu(view); } }, label);
  const len = el('div', { className: 'seg', role: 'group', ariaLabel: '경기 길이' },
    pick('len-10', '10프레임', frames === 10, () => store('jp-lane-21-frames', frames = 10)), pick('len-4', '4프레임', frames === 4, () => store('jp-lane-21-frames', frames = 4)));
  const head = text => el('div', { className: 'head' }, el('button', { type: 'button', id: 'back', ariaLabel: '뒤로', on: () => { sound.tick(0.8); paintMenu(); } }, '‹'), el('h2', {}, text));
  $('shelf').hidden = view !== 'home';
  if (view === 'home') {
    const best = club.best[frames];
    menu.replaceChildren(
      len,
      el('button', { type: 'button', id: 'go', className: 'go', disabled: !ready, on: () => begin('solo') }, el('b', {}, ready ? '혼자 굴리기' : '레인 준비 중'), el('small', {}, best ? `내 최고 ${best}점` : '바로 시작')),
      el('div', { className: 'grid' },
        el('button', { type: 'button', id: 'go-spare', disabled: !ready, on: () => { sound.tick(); paintMenu('spare'); } }, el('b', {}, '스페어 도전'), el('small', {}, `별 ${starCount(club)} / ${STAGES.length * 3}`)),
        el('button', { type: 'button', id: 'go-cpu', disabled: !ready, on: () => { sound.tick(); paintMenu('cpu'); } }, el('b', {}, '컴퓨터 대결'), el('small', {}, club.wins ? `${club.wins}번 이김` : '세 단계')),
        el('button', { type: 'button', id: 'go-duel', disabled: !ready, on: () => { sound.tick(); paintMenu('friend'); } }, el('b', {}, '친구와 대결'), el('small', {}, canInvite ? '한 기기 · 초대방' : '한 기기'))));
  } else if (view === 'cpu') {
    menu.replaceChildren(head('컴퓨터 대결'), len, el('div', { className: 'grid' }, ...Object.entries(CPU_LEVELS).map(([id, l], i) => el('button', { type: 'button', id: 'cpu-' + id, on: () => { level = id; store('jp-lane-21-cpu-level', id); begin('cpu'); } }, el('b', {}, l.name), el('small', {}, `평균 ${[110, 150, 205][i]}점`)))));
  } else if (view === 'friend') {
    menu.replaceChildren(head('친구와 대결'), len,
      el('div', { className: 'grid two' },
        el('button', { type: 'button', id: 'duel', on: () => begin('duel') }, el('b', {}, '1 대 1'), el('small', {}, '번갈아 한 프레임씩')),
        el('button', { type: 'button', id: 'doubles', on: () => begin('doubles') }, el('b', {}, '2 대 2'), el('small', {}, '네 명이 팀으로')),
        ...(canInvite ? [['duel', '초대방 1 대 1'], ['doubles', '초대방 2 대 2']].map(([m, t]) => el('button', { type: 'button', id: 'room-' + m, disabled: room.busy, on: () => { sound.unlock(); room.open({ type: 'create', mode: m, frames }); } }, el('b', {}, t), el('small', {}, '각자 기기로'))) : [])),
      canInvite ? joinForm() : el('p', { className: 'small' }, '초대방과 카메라 볼링은 매쓰랩에 올라간 뒤에 열려요.'));
  } else if (view === 'spare') {
    const open = Math.max(0, ...STAGES.map((_, i) => club.stars[i] ? i + 1 : 0)) + 2;
    menu.replaceChildren(head('스페어 도전'), el('p', { className: 'small' }, '공 세 개 안에 남은 핀을 모두 쓰러뜨려요.'),
      el('div', { className: 'stages' }, ...STAGES.map((pins, i) => el('button', { type: 'button', id: 'stage-' + i, disabled: i >= open, ariaLabel: `${i + 1}판, 별 ${club.stars[i] ?? 0}개`, on: () => beginSpare(i) }, miniRack(pins), el('small', {}, '★'.repeat(club.stars[i] ?? 0) + '☆'.repeat(3 - (club.stars[i] ?? 0)))))));
  }
}
function miniRack(pins) {
  return el('span', { className: 'rack' }, ...[7, 8, 9, 10, 4, 5, 6, 2, 3, 1].map(p => el('i', { className: pins.includes(p) ? 'up' : '' })));
}
function joinForm() {
  const input = el('input', { id: 'code', type: 'text', maxLength: 6, placeholder: '초대 코드 6자리', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, ariaLabel: '초대 코드' });
  const form = el('form', { id: 'join' }, input, el('button', { type: 'submit', disabled: room.busy }, '들어가기'));
  if (query.get('room')) input.value = query.get('room').slice(0, 6).toUpperCase();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!/^[A-Z2-9]{6}$/.test(code)) return notice('영문과 숫자로 된 6자리 코드를 넣어 주세요.');
    sound.unlock();
    room.open({ type: 'join', code });
  });
  return form;
}
function showBall(step) {
  shelf = (shelf + step + BALLS.length) % BALLS.length;
  const b = BALLS[shelf], own = has(b.id);
  if (own) { club.ball = b.id; save(); }
  $('ball-name').textContent = b.name;
  $('ball-how').textContent = own ? `공 ${BALLS.filter(x => has(x.id)).length} / ${BALLS.length}` : `잠김 · ${b.how}`;
  $('shelf').dataset.locked = String(!own);
  alley?.setBall(b.id);
}

// ── 경기
function begin(kind, next = null) {
  sound.unlock();
  game = { kind };
  stage = null; queue = [];
  match = next ?? createMatch(kind === 'doubles' ? 'doubles' : 'duel', frames);
  shot = clean = think = null; pending = false; groove = 0;
  notice(); $('call').hidden = true;
  alley.setNight(false); sound.playMusic(false);
  setScreen('play');
  freshAim();
  if (club.thrown < 2 && kind !== 'room') alley.cut = false;
}
function beginSpare(index) {
  sound.unlock();
  game = { kind: 'spare' };
  match = null; stage = { index, used: 0, mask: maskOf(STAGES[index]) };
  shot = clean = think = null; pending = false; groove = 0;
  notice(); $('call').hidden = true;
  setScreen('play');
  freshAim();
}
const standing = () => stage ? stage.mask : match?.standing ?? FULL_RACK;
function freshAim() {
  const x = standing() === FULL_RACK && !cpuTurn() ? groove : 0;
  aim = { ...REST, x, aim: x };
  held = false; pull = push = 0;
  $('fact').textContent = '';
  if (screen !== 'play') return;
  const hot = document.activeElement === $('touch') && matchMedia('(hover:hover)').matches;
  hint(!mayPlay() ? '' : club.thrown < 1 ? '공을 위로 휙 밀어 던져요' : club.thrown < 3 ? '공을 옆으로 끌면 서는 자리가 바뀌어요' : club.thrown < 6 ? '밀다가 끝을 옆으로 휘면 공도 휘어요' : hot ? '← → 자리 · Shift + ← → 회전 · ↑ ↓ 세기 · 스페이스' : '');
}

async function launch(intent, who, before, packet = null) {
  pending = false; think = null;
  $('fact').textContent = ''; $('call').hidden = true; hint();
  const side = match?.side ?? 0;
  shot = { intent, who, side, before, packet, arrived: performance.now(), t: 0, sim: null, phase: 'roll', next: 0, speed: 3.8 + 6.25 * intent.power, path: aimGuide(intent), pull0: pull * 0.6 - push * 0.32, view: intent.hook < 0 ? 1 : -1, wall: 0 };
  const now = shot;
  if (!camera.active) $('camera-panel').hidden = true;
  sound.whoosh(intent.power);
  if (who === 'me') { club.thrown++; save(); try { navigator.vibrate?.(12); } catch { /* 없는 기기 */ } if (before === FULL_RACK) groove = intent.x; }
  $('skip').hidden = Boolean(packet);
  held = false; pull = push = 0;
  const replay = await simulate(before, intent);
  if (shot === now) prepare(now, replay);
}
// 물리 결과를 읽어 소리·느린 화면·끝나는 때를 미리 정한다
function prepare(s, replay) {
  const f = replay.frames, last = f.length - 1, events = [];
  const speed = new Float32Array(10), quiet = new Int16Array(10).fill(-9);
  let settle = Math.max(0, replay.impactFrame), all = -1;
  for (let i = 1; i <= last; i++) {
    let up = 0;
    for (let p = 0; p < 10; p++) {
      const a = f[i].pins[p], b = f[i - 1].pins[p];
      if (!a) continue;
      if (pinIsStanding(a)) up |= 1 << p;
      const v = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * FRAME_RATE, w = Math.hypot(a[3] - b[3], a[4] - b[4], a[5] - b[5]);
      const jolt = Math.abs(v - speed[p]);
      speed[p] = v;
      if (a[1] > -0.35 && (v > 0.07 || w > 0.004)) settle = i;
      if (jolt > 0.55 && i - quiet[p] > 3 && a[1] > -0.4) { quiet[p] = i; events.push({ i, power: Math.min(1, jolt / 6), x: a[0] }); }
    }
    if (up === replay.standingAfter) { if (all < 0) all = i; } else all = -1;
  }
  const hit = replay.impactFrame, clear = replay.standingAfter === 0;
  let gutterAt = -1;
  if (replay.gutter) gutterAt = f.findIndex(x => !x.ball || Math.abs(x.ball[0]) >= 0.567);
  const fell = countPins(s.before) - countPins(replay.standingAfter);
  const passAt = f.findIndex(x => !x.ball || x.ball[2] < -17.6);
  let done = hit < 0 ? (passAt < 0 ? last : passAt) + 4 : clear ? Math.max(all, hit + 14) : Math.min(last, Math.max(settle + 4, all));
  if (replay.gutter) done = Math.min(done, gutterAt + 62);
  if (s.packet) lockUntil = Math.max(lockUntil, s.arrived + f.length / FRAME_RATE * 1000 + 120);
  s.sim = { f, last, events, hit, land: replay.landingFrame, gutterAt, done: Math.min(done, last), fell, clear, replay };
  s.big = fell >= 6 || (clear && fell > 0);
  if (hit > 6) { const a = f[hit - 1].ball, b = f[Math.max(0, hit - 7)].ball; if (a && b) s.angle = Math.abs(Math.atan2(a[0] - b[0], b[2] - a[2])) * 180 / Math.PI; }
}
function rateAt(s) {
  let r = s.who === 'cpu' ? 1.55 : 1;
  const { hit } = s.sim ?? {}, i = s.t * FRAME_RATE;
  if (hit > 0 && s.big && !s.fast && !alley.reduced && s.who !== 'cpu') { const a = i - hit; if (a > -4 && a < 14) r = 0.3; else if (a >= 14 && a < 32) r = 0.3 + 0.7 * (a - 14) / 18; }
  return s.fast ? 4 : r;
}

function settleShot() {
  const s = shot, { replay } = s.sim;
  s.phase = 'after'; s.wall = 0;
  let after = replay.standingAfter, feedback;
  if (stage) {
    stage.used++;
    feedback = { pins: s.sim.fell, mark: after ? '' : '/' };
  } else if (s.packet) { feedback = s.packet.feedback; after = s.packet.standingAfter; match = s.packet.match; }
  else {
    feedback = recordDelivery(match, after);
    if (solo() && match.side === 1) { // 혼자일 때는 상대 차례를 건너뛴다
      if (match.frame < match.limit - 1) { match.side = 0; match.frame++; match.winner = null; } else match.winner = 0;
    }
  }
  s.after = after;
  const strike = feedback.mark === 'X', spare = feedback.mark === '/';
  let run = 0, lit = false;
  if (!stage) { run = strike ? streakOf(s.side) : 0; const hot = Math.max(hotRun(0), solo() ? 0 : hotRun(1)) >= 2; lit = hot && !alley.nightGoal; alley.setNight(hot); sound.playMusic(hot); }
  if (s.who === 'me' && !stage) s.won = earn(c => { if (strike) c.strikes++; if (spare) c.spares++; c.streak = Math.max(c.streak, run); });
  const left = countPins(after);
  if (strike) {
    const name = ['', '스트라이크!', '더블!', '터키!'][run] ?? (run >= 12 ? '퍼펙트!' : `${run}연속!`);
    s.stay = run > 1 ? 2.0 : 1.55;
    call(name, 'strike', lit ? '락볼링 시간이에요' : '');
    alley.setBoard({ text: run > 1 ? name : '스트라이크', tone: 'strike' }); alley.celebrate(1 + run); sound.cheer(1 + run);
  } else if (spare) {
    s.stay = 1.35;
    if (!stage) { call('스페어!', 'spare', lit ? '락볼링 시간이에요' : ''); alley.setBoard({ text: '스페어', tone: 'spare' }); }
    alley.celebrate(1); sound.cheer(1);
  } else {
    s.stay = 0.75;
    const text = replay.gutter ? '거터' : `${feedback.pins}핀`;
    call(text, replay.gutter ? 'gutter' : 'pins', left && !replay.gutter ? `${left}개 남음` : '');
    alley.setBoard({ text: replay.gutter ? '거터' : String(feedback.pins), sub: left ? `${left}개 남음` : '', tone: replay.gutter ? 'gutter' : 'pins' });
  }
  if (stage) spareResult(after === 0);
  const spin = Math.abs(s.intent.hook) < 0.05 ? '곧은 공' : s.intent.hook > 0 ? '오른쪽으로 휜 공' : '왼쪽으로 휜 공';
  $('fact').textContent = `시속 ${Math.round(s.speed * 3.6)}km · ${spin}${s.angle >= 0.15 ? ` · 핀에 ${s.angle.toFixed(1)}°로 들어감` : ''}`;
  if (s.won?.length) s.stay += 0.5;
  paintCard();
}
function spareResult(clear) {
  if (clear) {
    const stars = TRIES + 1 - stage.used, i = stage.index;
    const won = earn(c => { c.stars[i] = Math.max(c.stars[i] ?? 0, stars); });
    shot.stage = { clear: true, stars, won };
    call('★'.repeat(stars), 'strike', ['', '세 번 만에 성공', '두 번 만에 성공', '한 번에 성공'][stars]);
    alley.setBoard({ text: '★'.repeat(stars), tone: 'strike' });
    shot.stay = 1.5;
  } else shot.stage = { clear: false, lost: stage.used >= TRIES };
}

const nowPins = s => s.sim.f[Math.min(s.sim.last, Math.floor(s.t * FRAME_RATE))].pins;
function endShot() {
  const s = shot, after = s.after;
  $('skip').hidden = true; $('call').hidden = true;
  if (stage) {
    shot = null;
    if (s.stage.clear || s.stage.lost) return finishSpare(s.stage);
    clean = { t: 0, len: 0.85, from: nowPins(s), keep: 0, next: stage.mask };
    sound.machine();
    return;
  }
  const next = match.winner === null ? match.standing : FULL_RACK;
  clean = { t: 0, len: s.who === 'cpu' ? 0.8 : 1.05, from: nowPins(s), keep: next === FULL_RACK ? 0 : after, next };
  shot = null;
  sound.machine();
  if (s.won?.length) notice(`새 공을 얻었어요: ${s.won.map(b => b.name).join(', ')}`);
  idleBoard();
  paintCard();
}
function cleanDone() {
  clean = null;
  notice(/새 공/.test($('notice').textContent) ? $('notice').textContent : '');
  if (/새 공/.test($('notice').textContent)) setTimeout(() => /새 공/.test($('notice').textContent) && notice(), 2600);
  if (match && match.winner !== null) return finish();
  freshAim();
  idleBoard();
  if (queue.length) { const p = queue.shift(); if (p.serial === match.serial) launch(p.intent, room.state.seat === currentSeat(match) ? 'me' : 'other', p.standingBefore, p); }
}

function button(id, text, on, main) { return el('button', { type: 'button', id, className: main ? 'go' : '', on }, el('b', {}, text)); }
function wonLine(won) { return won?.length ? el('p', { className: 'won' }, `새 공: ${won.map(b => b.name).join(', ')}`) : null; }
function finish() {
  const [a, b] = match.cards.map(c => totalScore(c, match.limit)), limit = match.limit, before = club.best[limit] ?? 0;
  const marks = scorecard(match.cards[0], limit).flatMap(f => f.marks), x = marks.filter(m => m === 'X').length, s = marks.filter(m => m === '/').length;
  let won = [], title, line;
  if (solo() || game.kind === 'cpu') {
    won = earn(c => { c.games++; c.best[limit] = Math.max(before, a); if (game.kind === 'cpu' && match.winner === 0) c.wins++; });
    line = a > before ? (before ? `최고 기록이에요. 이전 ${before}점` : '첫 기록이에요') : `내 최고 ${before}점`;
  } else line = '';
  if (solo()) title = `${a}점`;
  else if (match.winner === 'tie') title = '비겼어요';
  else title = game.kind === 'cpu' ? (match.winner === 0 ? '내가 이겼어요!' : '컴퓨터가 이겼어요') : `${sideName(match.winner)} 승리`;
  alley.setNight(false); sound.playMusic(false);
  setScreen('result');
  if (solo() ? a > before : match.winner === 0) { alley.celebrate(4); sound.cheer(4); }
  alley.setBoard({ text: solo() ? String(a) : `${a} : ${b}`, sub: a > before && solo() ? '새 최고 기록' : '', tone: 'strike' });
  const wait = game.kind === 'room' && !room.state?.host;
  const again = button('again', wait ? '방장을 기다려요' : '다시 하기', () => { if (game.kind === 'room') setTimeout(() => room.send({ type: 'restart' }), Math.max(0, lockUntil - performance.now())); else begin(game.kind); }, true);
  again.disabled = wait;
  const parts = [el('h2', {}, title), solo() ? null : el('p', { className: 'big' }, `${a} : ${b}`)];
  if (solo() || game.kind === 'cpu') parts.push(el('p', {}, line), el('p', { className: 'tally' }, el('span', {}, '스트라이크 ', el('b', {}, String(x))), el('span', {}, '스페어 ', el('b', {}, String(s)))));
  $('panel').replaceChildren(...[...parts, wonLine(won), nextBall(), again, button('leave', '처음으로', quit)].filter(Boolean));
}
function nextBall() {
  if (!solo() && game.kind !== 'cpu') return null;
  const b = BALLS.find(x => !has(x.id));
  return b ? el('p', { className: 'small' }, `다음 공 「${b.name}」: ${b.how}`) : null;
}
function finishSpare({ clear, stars, won }) {
  const i = stage.index, last = i === STAGES.length - 1;
  setScreen('result');
  alley.setBoard({ text: clear ? '★'.repeat(stars) : '아깝다', tone: clear ? 'strike' : 'pins' });
  $('hud').hidden = true;
  $('panel').replaceChildren(...[
    el('h2', {}, clear ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '핀이 남았어요'),
    el('p', {}, clear ? ['', '세 번째 공으로 성공했어요', '두 번째 공으로 성공했어요', '첫 공에 성공했어요'][stars] : '공 세 개를 다 썼어요'),
    wonLine(won),
    clear && !last ? button('next', '다음 판', () => beginSpare(i + 1), true) : null,
    button('again', '이 판 다시', () => beginSpare(i), !clear || last),
    button('leave', '판 고르기', () => { quit(); paintMenu('spare'); }),
  ].filter(Boolean));
}
function quit() {
  sound.tick(0.8);
  if (game?.kind === 'room' || room.state || room.busy) { room.leave(); return; }
  toTitle();
}
function toTitle() {
  game = match = stage = shot = clean = think = null; pending = false; queue = [];
  hands.cancel(); aim = { ...REST }; held = false; pull = push = 0;
  setScreen('title');
}

// ── 초대방
const room = new Room({
  notice,
  change(lost) { if (lost) { hands.cancel(); pending = false; } if (screen === 'title' && !room.state) { if ($('room-duel')) paintMenu('friend'); } else if (screen === 'lobby') paintLobby(); else if (screen === 'play') freshAim(); },
  closed: toTitle,
  packet(p, before) {
    if (p.type === 'room') {
      if (!p.match) { if (screen !== 'lobby') { game = { kind: 'room' }; match = shot = clean = null; } setScreen('lobby'); paintLobby(); return; }
      const fresh = !match || game?.kind !== 'room' || (before?.match?.winner != null && p.match.serial === 0) || (!shot && !clean && !queue.length && p.match.serial !== match.serial);
      if (fresh) return begin('room', p.match);
      if (screen === 'play') freshAim(); else if (screen === 'result') finishRoomWait();
      return;
    }
    if (!match) return;
    // 앞 투구를 아직 보여 주는 중이면 끝난 뒤에 이어서 보여 준다
    if (shot || clean) { queue.push(p); if (queue.length > 1) begin('room', p.match); return; }
    if (p.serial !== match.serial) return begin('room', p.match);
    launch(p.intent, room.state.seat === currentSeat(match) ? 'me' : 'other', p.standingBefore, p);
  },
});
function finishRoomWait() { const b = $('again'); if (b) b.disabled = !room.state?.host || !room.full; }
function paintLobby() {
  const r = room.state;
  if (!r) return;
  const start = button('room-start', r.host ? (room.full ? '시작하기' : '친구를 기다려요') : '방장이 시작해요', () => room.send({ type: 'start' }), true);
  start.disabled = !r.host || !room.full || !room.live;
  $('panel').replaceChildren(el('h2', {}, '초대방'), el('p', { className: 'code' }, r.code),
    button('copy', '코드 복사', async () => { try { await navigator.clipboard.writeText(r.code); notice('초대 코드를 복사했어요.'); } catch { notice(`초대 코드는 ${r.code}예요.`); } }),
    el('p', { className: 'small' }, `${r.mode === 'duel' ? '1 대 1' : '2 대 2'} · ${r.frames}프레임`),
    el('ul', {}, ...r.seats.map((on, i) => el('li', { className: on ? 'in' : '' }, `${seatName(i, r.mode)} · ${r.seat === i ? '나' : on ? '들어옴' : '비어 있음'}`))), start);
}

// ── 던지기
function throwIt(intent) {
  if (!mayPlay()) return;
  sound.unlock();
  const input = { x: intent.x, aim: intent.aim, hook: intent.hook, power: intent.power, loft: intent.loft };
  if (game.kind === 'room') { if (room.send({ type: 'roll', serial: match.serial, intent: input })) { pending = true; aim = input; held = false; hint('던지는 중'); } return; }
  launch(input, 'me', standing());
}
const hands = hand($('touch'), {
  canPlay: () => mayPlay() && !camera.tracking,
  start: () => aim.x,
  metre: () => { const a = alley.toScreen(0, BALL_R, 0), b = alley.toScreen(1, BALL_R, 0); return Math.max(60, b.x - a.x); },
  change(next) {
    held = true; pull = Math.min(0.75, next.pull); push = next.push;
    aim = next.intent ?? { ...REST, x: next.x, aim: next.x };
  },
  release: throwIt,
  drop(x) { held = false; pull = push = 0; aim = { ...REST, x, aim: x }; },
  wake: () => { sound.unlock(); if (shot && !shot.packet) shot.fast = shot.t > 0.25; },
});
$('touch').addEventListener('keydown', e => {
  if (!mayPlay() || hands.held || camera.tracking) return;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (dir && e.shiftKey) aim.hook = cl(+(aim.hook + dir * 0.1).toFixed(2), -1, 1);
  else if (dir) aim.x = aim.aim = cl(+(aim.x + dir * 0.015).toFixed(3), -0.42, 0.42);
  else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { aim.power = cl(+(aim.power + (e.key === 'ArrowUp' ? 0.05 : -0.05)).toFixed(2), 0.35, 1); hint(`세기 ${Math.round(aim.power * 100)}`); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) throwIt(aim); return; }
  else return;
  e.preventDefault();
  if (dir) sound.tick(1 + aim.x);
});
addEventListener('keydown', e => {
  if (screen === 'play' && shot && !shot.packet && (e.key === 'Enter' || e.key === ' ') && !e.repeat) shot.fast = shot.t > 0.25;
  if (screen === 'play' && /^Arrow|^ $/.test(e.key) && document.activeElement === document.body) $('touch').focus({ preventScroll: true });
});

const camera = cameraControl({
  video: $('camera-video'), panel: $('camera-panel'), overlay: $('camera-arm-overlay'), armSelect: $('camera-arm-select'), progressBar: $('camera-swing-progress'), shotInfo: $('camera-shot-info'), status: $('camera-status'), toggle: $('cam'),
  canPlay: mayPlay,
  onStroke({ x, aim: a, hook, power, loft }, released) { aim = { x, aim: a, hook, power, loft }; held = !released; push = (power - 0.2) / 0.8; if (released) throwIt(aim); },
  onStance(x, gripping = false) { aim = { ...REST, x, aim: x }; held = gripping; pull = push = 0; },
  onTracking: () => hands.cancel(),
  onChange() { hint(); },
});

// ── 컴퓨터 차례
function stepCpu(dt) {
  if (!cpuTurn() || shot || clean || !ready) { if (!cpuTurn()) think = null; return; }
  if (!think) { think = { list: cpuCandidates(match.standing, level), i: 0, best: null, left: 99, t: 0, wait: false }; aim = trialIntent(think.list[0]); hint('컴퓨터가 던져요'); if (think.list.length === 1) { think.best = think.list[0]; think.i = 1; } }
  const k = think;
  k.t += dt;
  if (k.i < k.list.length) {
    if (k.wait) return;
    k.wait = true;
    const line = k.list[k.i++];
    simulate(match.standing, trialIntent(line)).then(r => { k.wait = false; if (think !== k) return; const left = countPins(r.standingAfter); if (left < k.left) { k.left = left; k.best = line; aim = trialIntent(line); } if (!left) k.i = k.list.length; });
    return;
  }
  if (k.wait || k.t < 0.7) return;
  launch(cpuRelease(k.best, level), 'cpu', match.standing);
}

// ── 매 순간
function playHits(s, i, pitch) {
  const list = s.sim.events;
  for (let n = 0; s.next < list.length && list[s.next].i <= i;) { const e = list[s.next++]; if (e.i > i - 6 && n++ < 5) sound.clack(e.power, e.x, pitch); }
}
function stepShot(dt) {
  const s = shot;
  if (!s) return;
  if (s.phase === 'after') { s.t += dt; playHits(s, Math.min(s.sim.last, Math.floor(s.t * FRAME_RATE)), 1); s.wall += dt * (s.fast ? 2.6 : 1); if (s.wall >= s.stay) endShot(); return; }
  if (!s.sim) { s.t = Math.min(s.t + dt, 1.1); return; }
  const slow = rateAt(s);
  s.t += dt * slow;
  const m = s.sim, i = Math.min(m.last, Math.floor(s.t * FRAME_RATE)), pitch = slow < 0.95 ? 0.72 + 0.28 * slow : 1;
  if (!s.landed && i >= Math.max(1, m.land)) { s.landed = true; sound.land(s.intent.power); }
  if (m.hit >= 0 && !s.hit && i >= m.hit) {
    s.hit = true;
    const b = m.f[m.hit].ball ?? [0, 0, -17.8];
    alley.hit(b[0], b[2] - 0.1, Math.min(1, 0.35 + m.fell / 12)); sound.crack(s.intent.power, b[0]);
    try { if (s.who === 'me') navigator.vibrate?.(m.fell > 5 ? [30, 30, 50] : 25); } catch { /* 없는 기기 */ }
  }
  playHits(s, i, pitch);
  if (m.gutterAt >= 0 && !s.fall && i >= m.gutterAt) { s.fall = true; sound.gutter(Math.sign(s.intent.aim)); }
  const a = m.f[i].ball, b = m.f[Math.min(m.last, i + 1)].ball;
  if (a && b && s.landed && !s.hit && a[2] > -18.6) sound.rolling(Math.hypot(a[0] - b[0], a[2] - b[2]) * FRAME_RATE, a[0], s.fall ? 0.7 : 1); else sound.stopRolling();
  if (i >= m.done) { sound.stopRolling(); settleShot(); }
}

const lifted = new Float32Array(10), upright = [0, 0, 0, 1];
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function look() {
  if (shot) {
    const s = shot, v = { shot: 'roll', side: s.view, held: false };
    if (!s.sim) { // 계산을 기다리는 짧은 동안 미리 굴린다
      const z = -0.12 - s.speed * s.t; let k = 1; while (k < s.path.length - 1 && s.path[k].z > z) k++;
      const a = s.path[k - 1], b = s.path[k], f = Math.max(0, Math.min(1, (z - a.z) / (b.z - a.z || 1))), r = -z / BALL_R * 0.25;
      return { ...v, ball: [a.x + (b.x - a.x) * f, BALL_R + 0.03 * Math.max(0, 1 - s.t * 6), z, Math.sin(-r), 0, 0, Math.cos(r)], pins: restingView(s.before, 0).pins, ballZ: s.pull0 * Math.exp(-s.t * 9) };
    }
    const m = s.sim, t = Math.min(m.last, s.t * FRAME_RATE), i = Math.floor(t);
    v.ball = m.f[i].ball; v.pins = m.f[i].pins; v.next = m.f[Math.min(m.last, i + 1)]; v.blend = t - i;
    if (v.ball && (v.ball[1] < -0.5 || v.ball[2] < -19.6)) v.ball = null;
    if (v.next && !v.next.ball) v.next = { ball: null, pins: v.next.pins };
    if (v.ball && !v.next.ball) v.next = { ball: v.ball, pins: v.next.pins };
    v.ballZ = s.pull0 * Math.exp(-s.t * 9);
    if (s.hit || s.phase === 'after' || (v.ball && v.ball[2] < -16.5)) v.shot = 'pins';
    return v;
  }
  const idle = { shot: screen === 'title' ? 'title' : 'aim', side: 1 };
  if (clean) { // 막대가 쓸고, 핀이 내려온다
    const c = clean, k = c.t / c.len;
    const v = { ...idle, shot: k < 0.42 ? 'pins' : 'aim', lift: lifted, ball: null };
    const up = ease(k / 0.18), down = ease((k - 0.62) / 0.38);
    if (k < 0.62) {
      v.sweepY = 0.14 + 0.62 * (1 - ease(k / 0.16)) ; v.sweepZ = -11.72 - 1.5 * ease((k - 0.16) / 0.34);
      v.pins = c.from.map((p, i) => { const keep = c.keep & 1 << i; lifted[i] = keep ? up * 0.62 : 0; return p && (keep || p[1] > -0.4) ? p : null; });
      if (k > 0.52) { v.sweepY = 0.14 + 0.62 * ease((k - 0.52) / 0.1); v.pins = v.pins.map((p, i) => c.keep & 1 << i ? p : null); }
    } else v.pins = RACK.map((p, i) => { lifted[i] = (1 - down) * 0.62; return c.next & 1 << i ? [...p, ...upright] : null; });
    return v;
  }
  const mask = screen === 'result' ? FULL_RACK : standing(), rest = restingView(mask, aim.x), live = screen === 'play' && !over();
  const v = { ...idle, ...rest, held };
  if (screen === 'title') { v.focus = focus(); v.ball = [0, BALL_R, 0, 0, 0, 0, 1]; v.ballSpin = alley.reduced ? 0.4 : clock * 0.5; v.pins = restingView(FULL_RACK, 0).pins; return v; }
  if (live && (mine() || cpuTurn())) { v.guide = aimGuide(aim.loft === undefined ? { ...aim, loft: 0.28 } : aim); if (mask === FULL_RACK && !cpuTurn() && club.thrown < 8) v.pocket = POCKET; }
  v.ballZ = pull * 0.6 - push * 0.32;
  return v;
}

// 첫 화면에서 공이 들어갈 빈자리. 단추가 바뀔 때만 다시 잰다.
let focusAt = null, focusKey = '';
function focus() {
  const key = innerWidth + 'x' + innerHeight;
  if ($('shelf').hidden || (focusAt && key === focusKey)) return focusAt ?? undefined;
  focusKey = key;
  const top = innerWidth > innerHeight ? innerHeight * 0.36 : document.querySelector('h1').getBoundingClientRect().bottom + 6, bottom = $('shelf').getBoundingClientRect().top - 8;
  return focusAt = { y: (top + bottom) / 2 / innerHeight, room: Math.max(60, bottom - top) };
}

let last = 0;
function step(dt, draw = true) {
  clock += dt;
  stepCpu(dt);
  stepShot(dt);
  if (clean) { clean.t += dt * (clean.fast ? 2 : 1); if (clean.t >= clean.len) cleanDone(); }
  if (alley) {
    if (screen !== 'title') alley.setBall(ballFor(shot ? shot.side : solo() || over() ? 0 : match?.side ?? 0));
    alley.draw(look(), dt, draw);
  }
}
function tick(now) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  if (!document.hidden) { step(dt); alley?.watch(dt); }
  requestAnimationFrame(tick);
}

// ── 단추
$('ball-prev').addEventListener('click', () => { sound.unlock(); sound.tick(0.9); showBall(-1); });
$('ball-next').addEventListener('click', () => { sound.unlock(); sound.tick(1.1); showBall(1); });
$('exit').addEventListener('click', quit);
$('skip').addEventListener('click', () => { if (shot) shot.fast = true; });
$('mute').addEventListener('click', () => {
  sound.mute(!sound.muted);
  store('jp-lane-21-mute', sound.muted ? '1' : '0');
  paintMute();
  if (!sound.muted && alley?.nightGoal) sound.playMusic(true);
});
function paintMute() { $('mute').textContent = sound.muted ? '소리 꺼짐' : '소리 켜짐'; $('mute').setAttribute('aria-pressed', String(sound.muted)); }
$('cam').addEventListener('click', () => { if (camera.active) camera.stop(); else { hands.cancel(); sound.unlock(); void camera.start(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { camera.stop(); sound.stopRolling(); } });
addEventListener('pagehide', () => { camera.stop(); sound.stopRolling(); });

if (store('jp-lane-21-mute') === '1') sound.muted = true;
paintMute();
try {
  try { await Promise.race([Promise.all([document.fonts.load("40px 'Bagel Fat One'", '레인21'), document.fonts.load("700 16px 'Gothic A1'", '볼링')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* 기본 글꼴로 */ }
  alley = new Alley($('lane'));
  alley.cut = true;
  setScreen('title');
  if (!TEST) requestAnimationFrame(t => { last = t; tick(t); });
  await physicsReady;
  ready = true;
  paintMenu();
  void simulate(1, REST); // 일꾼을 미리 깨워 둔다
} catch (e) {
  console.error(e);
  $('fail').textContent = '3D 레인을 열지 못했어요. 그래픽 가속이 켜진 브라우저에서 다시 열어 주세요.';
  $('fail').hidden = false;
}
if (TEST) window.T = { step, alley, sound, club, simulate, launch, begin, beginSpare, setScreen, paintMenu, toTitle, throwIt, get s() { return { screen, game, match, stage, shot, clean, aim, held, pending, ready, queue, think, level }; } };
if (ready && canInvite) {
  const seat = savedSeat(), code = query.get('room')?.toUpperCase();
  if (seat && (!code || code === seat.code)) room.open({ type: 'resume', ...seat });
  else if (code) paintMenu('friend');
}
