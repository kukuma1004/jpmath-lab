import './style.css';
import { World } from './render/World';
import { GameManager, freshRack, pullToPower } from './game/GameManager';
import { AudioManager } from './game/AudioManager';
import { previewShot, readAhead, tempo, thicknessName } from './game/Director';
import type { AimPreview, Plan } from './game/Director';
import { POOL_COLORS, getPoolGuide } from './game/PoolGuide';
import { DRILLS } from './game/drills';
import { drillBalls, judgeDrill } from './game/drillRules';
import type { Drill } from './game/drillRules';
import { CLOTHS, RIVALS, brainFor, clothColor, goalFor, loadSave, rivalAt, settleMatch, starsFor, totalStars, tuneFor, writeSave } from './game/Progress';
import type { Rival } from './game/Progress';
import { $, CueSlider, ScoreBoard, drawThickness, el, starRow } from './hud';
import { planShot } from './ai/ShotPlanner';
import type { AIRequest, AIResponse } from './ai/types';
import type { Discipline, MatchConfig } from './rules/types';
import type { BallState, PhysicsEvent, Vec2 } from './physics/types';

type Mode = 'match' | 'drill' | 'run' | 'duo' | 'free';
const save = loadSave(), game = new GameManager(), audio = new AudioManager(), board = new ScoreBoard($('score')), slider = new CueSlider($('groove'));
audio.enabled = save.sound;
const GAME: Record<Discipline, string> = { 'four-ball': '4구', 'three-cushion': '3쿠션', 'eight-ball': '8볼' };
const RULE: Record<Discipline, string> = { 'four-ball': '내 공으로 빨간 공 두 개를 모두 맞히면 1점. 맞히면 계속 치고, 상대 공을 건드리면 차례가 넘어가요.', 'three-cushion': '두 번째 공에 닿기 전에 내 공이 벽을 세 번 이상 맞아야 1점이에요. 첫 샷은 빨간 공부터 바로 맞혀요.', 'eight-ball': '먼저 넣은 공의 무늬가 내 공이에요. 내 공을 다 넣고 마지막에 8번을 넣으면 이겨요. 흰 공이 빠지면 상대가 원하는 데 놓고 쳐요.' };
let world: World, mode: Mode = 'match', rival: Rival = rivalAt(save.suji), eye = false, plan: Plan | null = null, shotStart = 0, preview: AimPreview | null = null, aimDirty = true, lastPhase = '', last = performance.now();
let drill: Drill = DRILLS[0], tries = 0, lives = 3, runScore = 0, streak = 0, railCount = 0, wanted = new Set<string>(), trail: Vec2[] = [], trailAge = 0, pocketLock: string | null = null, placing: Vec2 | null = null, moving = false, held = false, heldFor = 0;
let ai: Worker | null | undefined, aiId = 0, aiWait = 0, aiBusy = false, aiAnswer: AIResponse | null = null, bounceNext = 0, slowRate = 1, over = false, timers: number[] = [], sayTimer = 0, frames = 0, qaFast = 1, pendingEnd: (() => void) | null = null;
const later = (f: () => void, ms: number) => { timers.push(window.setTimeout(f, ms / qaFast)); };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; pendingEnd = null; };
const disc = () => game.match.config.discipline, dialogs = [...document.querySelectorAll('dialog')], anyDialog = () => dialogs.some(d => d.open);

// ---- words on the table -----------------------------------------------------
function say(text: string, stay = false) { const p = $('say'); clearTimeout(sayTimer); p.textContent = text; if (text && !stay) sayTimer = window.setTimeout(() => { p.textContent = ''; }, 3600); }
function shout(text: string, bad = false) { const s = $('shout'); s.textContent = text; s.className = bad ? 'bad' : ''; void s.offsetWidth; s.classList.add('go'); }

// ---- starting things --------------------------------------------------------
function dress() { world.setTable(game.engine.table); world.setCloth(clothColor(save.cloth)); }
function enter(next: Mode) {
  mode = next; replayDone = false; clearTimers(); invalidateAI(); over = false; eye = false; plan = null; preview = null; aimDirty = true; streak = 0; placing = null; moving = false; pocketLock = null; trail = [];
  document.body.dataset.screen = 'game'; $('menu').hidden = true; $('hud').hidden = false; $('shout').className = ''; $('labels').replaceChildren(); say('');
  dress(); world.trail.erase(); world.memory.erase(); world.clearStamps(); world.sync(game.renderBalls); layout(); refresh();
}
const aimAtFirst = () => { const c = game.engine.balls.find(b => b.id === game.cueBall)!, t = game.engine.balls.find(b => b.color === 'red' || b.color === 'pool'); if (t) game.angle = Math.atan2(t.position.z - c.position.z, t.position.x - c.position.x); aimDirty = true; };
function breakReady() { if (disc() === 'eight-ball' && game.phase === 'placing' && game.match.state.breakShot && !game.isAITurn) { game.placeCue(game.engine.balls.find(b => b.id === 'white')!.position); game.angle = 0; } }
function startMatch(r: Rival) {
  rival = r; const d = save.discipline;
  game.newMatch({ discipline: d, mode: 'ai', difficulty: brainFor(r, d), aiTune: tuneFor(r, d), profile: d === 'eight-ball' ? 'casual' : 'domestic', callShots: false, target: goalFor(save.suji, d), targets: [goalFor(save.suji, d), goalFor(r.suji, d)], playerNames: ['나', r.name] });
  breakReady(); enter('match'); aimAtFirst(); say(`${r.name}: “${r.line}”`);
}
function startDuo() {
  const d = save.discipline, name = (id: string, f: string) => $<HTMLInputElement>(id).value.trim() || f;
  game.newMatch({ discipline: d, mode: 'local', target: Number($<HTMLSelectElement>('target').value), profile: d === 'eight-ball' ? $<HTMLSelectElement>('profile').value as MatchConfig['profile'] : 'domestic', callShots: false, fourBallFoul: $<HTMLSelectElement>('foul').value as MatchConfig['fourBallFoul'], equalInnings: $<HTMLInputElement>('equal').checked, playerNames: [name('n1', '플레이어 1'), name('n2', '플레이어 2')] });
  breakReady(); enter('duo'); aimAtFirst(); say(`${game.match.state.players[0].name}부터 쳐요`);
}
function startFree() { game.newMatch({ discipline: save.discipline, mode: 'practice', profile: 'casual', callShots: false }); game.match.state.openingRequired = false; breakReady(); enter('free'); aimAtFirst(); }
function startRun() { game.newMatch({ discipline: save.discipline, mode: 'practice', profile: 'casual', callShots: false }); game.match.state.openingRequired = false; breakReady(); lives = 3; runScore = 0; enter('run'); aimAtFirst(); say('놓칠 때마다 초크가 하나씩 줄어요'); }
function startDrill(d: Drill, again = false) {
  const keep = again && drill.id === d.id; const angle = game.angle, power = game.power; drill = d; if (!keep) tries = 0;
  game.loadDrill(d.discipline, drillBalls(d));
  if (keep) { game.angle = angle; game.power = power; const path = plan?.cuePath ?? []; clearTimers(); moving = false; over = false; $('shout').className = ''; world.clearStamps(); world.trail.erase(); trail = []; plan = null; world.memory.color = 0xf6e7bd; world.memory.setPath(path); aimDirty = true; refresh(); }
  else { enter('drill'); aimAtFirst(); world.settleCamera(); say(d.tip, true); }
}
function toMenu() { clearTimers(); invalidateAI(); game.newMatch({ discipline: save.discipline, mode: 'practice', profile: 'casual', callShots: false }); if (game.phase === 'placing') game.placeCue(game.engine.balls[0].position); game.toMenu(); plan = null; world.setGuide(null); world.trail.erase(); world.memory.erase(); world.clearStamps(); world.setHints([], null); world.setPocket(null); world.setPlacing(null); world.focus(null); dress(); document.body.dataset.screen = 'menu'; $('menu').hidden = false; $('hud').hidden = true; menuUI(); }

// ---- menu and sheets ----------------------------------------------------------
const soundUI = () => $('sound').setAttribute('aria-pressed', String(save.sound));
function menuUI() {
  document.querySelectorAll<HTMLElement>('[data-game]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.game === save.discipline)));
  const mine = DRILLS.filter(d => d.discipline === save.discipline), got = mine.reduce((n, d) => n + (save.stars[d.id] ?? 0), 0);
  $('v-match').textContent = `내 수지 ${save.suji}`; $('v-drill').replaceChildren('★ ', `${got}/${mine.length * 3}`); const b = save.best[save.discipline]; $('v-run').textContent = b ? `최고 ${b}점` : '첫 도전';
}
function open(id: string) { const d = $<HTMLDialogElement>(id); if (d.open) return; game.paused = document.body.dataset.screen === 'game'; slider.drop(); if (game.phase === 'charging') game.cancelCharge(); held = false; d.showModal(); d.scrollTop = 0; }
function close(id: string) { $<HTMLDialogElement>(id).close(); }
function rivalSheet() {
  $('rivals').replaceChildren(...RIVALS.map((r, i) => { const mine = RIVALS.findIndex(x => x.suji === save.suji), can = i <= mine + 1; const pts = save.discipline === 'eight-ball' ? '' : `${save.discipline === 'three-cushion' ? r.three : r.four}점`;
    return el('li', { className: r.suji === save.suji ? 'me' : '' }, el('button', { disabled: !can, onclick: () => { close('d-rival'); startMatch(r); } }, el('b', {}, String(r.suji)), el('strong', {}, r.name), el('small', {}, can ? r.line : `수지 ${RIVALS[i - 1].suji}이 되면 만나요`), el('em', {}, r.suji === save.suji ? '승급전' : pts))); }));
  open('d-rival'); $('rivals').querySelector('.me')?.scrollIntoView({ block: 'center' });
}
function drillSheet() {
  const order: Discipline[] = ['four-ball', 'three-cushion', 'eight-ball']; order.sort((a, b) => Number(b === save.discipline) - Number(a === save.discipline));
  $('drills').replaceChildren(...order.flatMap(d => [el('h3', {}, GAME[d]), el('div', {}, ...DRILLS.filter(x => x.discipline === d).map((x, i) => { const n = save.stars[x.id] ?? 0, b = el('button', { className: n ? 'done' : '', onclick: () => { close('d-drill'); startDrill(x); } }, String(i + 1), starRow(n)); b.setAttribute('aria-label', `${GAME[d]} ${i + 1}번 ${x.name}, 별 ${n}개`); return b; }))])); open('d-drill');
}
function settingSheet() {
  $<HTMLInputElement>('s-sound').checked = save.sound; $<HTMLSelectElement>('s-guide').value = save.guide; $<HTMLInputElement>('s-sharp').checked = save.sharp; $<HTMLInputElement>('s-calm').checked = save.calm; const have = totalStars(save); $('s-stars').textContent = `별 ${have}개`;
  $('cloths').replaceChildren(...CLOTHS.map(c => { const ok = have >= c.stars, b = el('button', { disabled: !ok, onclick: () => { save.cloth = c.id; writeSave(save); world.setCloth(clothColor(c.id)); close('d-set'); settingSheet(); } }, c.name, ...(ok ? [] : [el('br'), `별 ${c.stars}개`])); b.style.setProperty('--dye', c.swatch); b.setAttribute('aria-pressed', String(save.cloth === c.id)); return b; })); open('d-set');
}
const HISTORY = 'jpmath-billiards-history-v1';
type Past = { date: string; discipline: Discipline; names: string[]; scores: number[]; winner: string };
const readHistory = (): Past[] => { try { const v = JSON.parse(localStorage.getItem(HISTORY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
function historySheet() { const rows = readHistory(); $('history').replaceChildren(...(rows.length ? rows.map(h => el('li', {}, el('strong', {}, `${GAME[h.discipline] ?? '당구'} · ${h.winner === '무승부' ? '비겼어요' : `${h.winner} 이김`}`), `${(h.names ?? []).join(' 대 ')} · ${(h.scores ?? []).join(' : ')}`, el('br'), el('small', {}, new Date(h.date).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })))) : [el('li', {}, '아직 끝낸 경기가 없어요')])); open('d-history'); }
function remember() { const s = game.match.state, c = game.match.config; try { localStorage.setItem(HISTORY, JSON.stringify([{ date: new Date().toISOString(), discipline: c.discipline, mode: c.mode, names: s.players.map(p => p.name), scores: s.players.map(p => p.score), winner: s.winner === 'draw' ? '무승부' : s.players[s.winner ?? 0].name, innings: s.players.map(p => p.innings) }, ...readHistory()].slice(0, 12))); } catch { /* storage off */ } }

// ---- HUD ------------------------------------------------------------------------
const drillNumber = (d: Drill) => DRILLS.filter(x => x.discipline === d.discipline).findIndex(x => x.id === d.id) + 1;
function refresh() {
  if (document.body.dataset.screen !== 'game') return; const s = game.match.state, d = disc(), mine = !game.isAITurn && !over;
  if (mode === 'match') board.match(game.match.config, s, game.engine.balls, [`나 ${save.suji}`, `상대 ${rival.suji}`]);
  else if (mode === 'duo') board.match(game.match.config, s, game.engine.balls, [s.players[0].name, s.players[1].name]);
  else if (mode === 'drill') board.solo(`${drillNumber(drill)}. ${drill.name}`, over && save.stars[drill.id] && !pendingEnd ? `${tries}번 만에 성공` : tries ? `${tries + 1}번째 도전` : '한 번에 되면 별 셋', starRow(save.stars[drill.id] ?? 0));
  else if (mode === 'run') { const w = el('div', { className: 'solo' }, el('strong', {}, String(runScore)), board.lives(lives, 3)); board.solo('세 번의 기회', `${GAME[d]} · 최고 ${save.best[d]}점`, w); }
  else board.solo('자유 연습', `${GAME[d]} · ${game.shotCount}번 쳤어요`, String(s.players[game.cueBall === 'yellow' ? 1 : 0].score));
  const active = mine && ['aiming', 'charging'].includes(game.phase), placingNow = mine && game.phase === 'placing', choosing = mine && game.phase === 'choosing';
  document.body.dataset.idle = String(!(active || placingNow || choosing)); document.body.dataset.cue = game.cueBall; document.body.dataset.phase = game.phase;
  $('groove').hidden = placingNow || choosing; $('upper').hidden = placingNow || choosing; $('placing').hidden = !placingNow; $('choices').hidden = !choosing;
  $('view').textContent = eye ? '전체 보기' : '가까이 보기'; $('again').hidden = !game.canReplay || mode === 'drill'; $('move').hidden = mode !== 'free'; $('move').setAttribute('aria-pressed', String(moving)); $('fresh').hidden = mode !== 'free'; $('swap').hidden = mode !== 'free' || d === 'eight-ball'; $('swap').textContent = game.cueBall === 'white' ? '노란 수구' : '흰 수구';
  $('answer').hidden = !(mode === 'drill' && tries >= 4); $('safety').hidden = !(d === 'eight-ball' && game.match.config.profile === 'wpa' && !s.breakShot); $('safety').setAttribute('aria-pressed', String(game.safety));
  if (choosing && s.pendingChoice) $('choices').replaceChildren(el('p', {}, s.message), ...s.pendingChoice.options.map(o => el('button', { onclick: () => { game.chooseBreak(o.id); placing = null; breakReady(); refresh(); } }, o.label)));
  if (placingNow && !placing) { const b = game.engine.balls.find(x => x.id === 'white')!, zone = s.ballInHandZone === 'head-string' ? 'kitchen' : 'anywhere'; placing = !b.pocketed && game.engine.validatePocketPlacement('white', b.position, zone) ? { ...b.position } : spot(zone); say('흰 공을 끌어서 놓을 곳을 정해요', true); }
  if (!placingNow) placing = null; showPlacing(); tipUI(); slider.measure();
}
function spot(zone: 'anywhere' | 'kitchen'): Vec2 { const t = game.engine.table; for (let x = -.62; x < .9; x += .06) for (const z of [0, .1, -.1, .25, -.25, .4, -.4]) { const p = { x: x * t.width / 2, z: z * t.height }; if (game.engine.validatePocketPlacement('white', p, zone)) return p; } return { x: -t.width / 3, z: 0 }; }
function showPlacing() { const z = game.match.state.ballInHandZone === 'head-string', ok = !!placing && game.engine.validatePocketPlacement('white', placing, z ? 'kitchen' : 'anywhere'); world.setPlacing(placing, ok, z); $<HTMLButtonElement>('put').disabled = !ok; }
const tipWords = () => { const { x, y } = game.tip, a = y > .12 ? '밀어치기' : y < -.12 ? '끌어치기' : '', b = x > .12 ? '오른쪽 회전' : x < -.12 ? '왼쪽 회전' : ''; return [a, b].filter(Boolean).join(' + ') || '중앙'; };
function tipUI() { const put = (e: HTMLElement, k: number) => { e.style.left = `${50 + game.tip.x * k}%`; e.style.top = `${50 - game.tip.y * k}%`; }; put($('tip').firstElementChild as HTMLElement, 44); put($('tip-dot'), 50); $('tip-name').textContent = tipWords(); $('tip').setAttribute('aria-label', `당점 고르기, 지금 ${tipWords()}`); }
function setTip(x: number, y: number) { if (!game.canAim) return; const l = Math.hypot(x, y), k = l > .75 ? .75 / l : 1; game.tip = { x: Math.abs(x * k) < .05 ? 0 : x * k, y: Math.abs(y * k) < .05 ? 0 : y * k }; aimDirty = true; tipUI(); }
function layout() {
  const w = innerWidth, h = innerHeight; world.resize(w, h); if (document.body.dataset.screen !== 'game') return;
  const plate = $('plate').getBoundingClientRect(), con = $('console').getBoundingClientRect(), flat = w > h;
  world.setInsets(flat ? { top: plate.bottom + 5, bottom: 6, left: 6, right: w - con.left + 6 } : { top: plate.bottom + 5, bottom: Math.min(210, h - Math.min(con.top, h - 128)) + 4, left: 4, right: 4 }); slider.measure();
}

// ---- aiming -------------------------------------------------------------------
const COLORS: Record<string, string> = { white: '#f7efda', yellow: '#efbb21', red: '#b52227', red2: '#b52227' };
function ballCss(b?: BallState) { return !b ? '#888' : b.color === 'pool' ? POOL_COLORS[((b.number ?? 1) - 1) % 8] : COLORS[b.color]; }
function updateAim() {
  aimDirty = false; const d = disc(), cue = game.engine.balls.find(b => b.id === game.cueBall);
  if (!cue || cue.pocketed || !['aiming', 'charging'].includes(game.phase) || game.isAITurn || over || moving) { world.setGuide(null); preview = null; return; }
  const guide = mode === 'drill' ? 'drill' : save.guide, pool = d === 'eight-ball';
  const len = pool ? { long: [.34, .95], short: [.12, .32], none: [0, 0], drill: [.2, .4] }[guide] : { long: [d === 'three-cushion' ? 1.5 : 1.05, .4], short: [.28, .18], none: [0, 0], drill: [.55, .3] }[guide];
  const input = game.input; if (game.phase === 'charging') input.power = Math.max(.05, input.power);
  preview = previewShot(game.engine, input, len[0], len[1], guide === 'long' ? .7 : guide === 'none' ? 0 : .3);
  world.setGuide({ cue: preview.cue, ghost: preview.ghost, after: len[0] ? preview.after : [], object: len[1] ? preview.object : [] });
  const hit = game.engine.balls.find(b => b.id === preview!.ballId); drawThickness($('thick').querySelector('canvas')!, hit ? preview.side : null, ballCss(cue), ballCss(hit)); $('thick').querySelector('span')!.textContent = hit ? thicknessName(preview.thickness) : preview.cue.length > 2 ? '벽 먼저' : '빈 곳';
  if (pool) callPocket();
}
/** The called pocket follows your aim; tapping a pocket pins it. */
function callPocket() {
  const g = getPoolGuide(game.match.config, game.match.state, game.engine.balls), need = g.requiresCall && !game.safety && mode !== 'free' && mode !== 'run' && mode !== 'drill'; world.setHints(g.stage === 'break' || mode === 'drill' || mode === 'run' ? [] : g.targetIds, preview?.ballId ?? null);
  if (!need) { game.calledBall = game.calledPocket = undefined; world.setPocket(null); return; }
  game.calledBall = g.autoCalledBall ?? (preview?.ballId && g.targetIds.includes(preview.ballId) ? preview.ballId : g.targetIds[0]);
  const ball = game.engine.balls.find(b => b.id === game.calledBall), path = preview?.object ?? []; let best = pocketLock;
  if (!best && ball) { const end = preview?.ballId === ball.id && path.length > 1 ? path.at(-1)! : ball.position, from = ball.position, a = Math.atan2(end.z - from.z, end.x - from.x); let low = Infinity; for (const p of game.engine.table.pockets!) { const to = Math.atan2(p.z - from.z, p.x - from.x), dist = Math.hypot(p.x - from.x, p.z - from.z), cost = path.length > 1 ? Math.abs(Math.atan2(Math.sin(a - to), Math.cos(a - to))) * 3 + dist * .15 : dist; if (cost < low) { low = cost; best = p.id; } } }
  game.calledPocket = best ?? 'tr'; world.setPocket(game.calledPocket);
}
function turn(amount: number) { if (!game.canAim || moving || !amount) return; game.angle += amount; aimDirty = true; if (save.taught === 0) { save.taught = 1; say('이제 아래 큐를 당겼다 놓아요', true); } }
function grab(): boolean { void audio.wake(); if (moving) { moving = false; refresh(); } if (over || !game.grip()) return false; aimDirty = true; $('say').textContent = ''; return true; }
function pullTo(p: number) { game.draw(p); aimDirty = true; }
function letGo() { if (game.phase !== 'charging') return; const soft = game.pull < .06; if (game.release()) { if (save.taught < 2) { save.taught = 2; writeSave(save); } } else if (soft) say('조금 더 당겼다 놓아야 쳐져요'); aimDirty = true; refresh(); }

// ---- a shot, start to finish ------------------------------------------------------
function shotStarts() {
  plan = readAhead(game.engine, game.input, disc(), game.match.state.breakShot); shotStart = game.engine.time; railCount = 0; bounceNext = 0; trail = [{ ...game.engine.balls.find(b => b.id === game.cueBall)!.position }]; trailAge = 0; wanted = new Set(game.engine.balls.filter(b => b.id !== game.cueBall && (disc() === 'three-cushion' || b.color === 'red' || b.color === 'red2')).map(b => b.id));
  world.setGuide(null); world.setHints([], null); world.clearStamps(); $('labels').replaceChildren(); world.trail.color = game.cueBall === 'yellow' ? 0xf0c545 : 0xf6e7bd; world.trail.alpha = .8; if (mode !== 'drill') world.memory.erase();
}
function onEvent(e: PhysicsEvent) {
  const id = e.type === 'ball-ball' ? e.ballA : e.type === 'rest' ? '' : e.ballId, p = world.position(id); audio.impact(e, p && world.view === 'top' ? (world.portrait ? p.z : p.x) * .5 : 0, slowRate);
  if (e.type === 'shot') { const b = world.position(e.ballId)!; world.puff({ x: b.x, z: b.z }, game.angle, e.speed / 7); world.bump(e.speed / 9); }
  if (e.type === 'ball-ball') { const a = e.positionA!, b = e.positionB!; if (e.speed > .12 && (e.ballA === game.cueBall || e.ballB === game.cueBall) || e.speed > 2.6) world.ring({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, e.speed); if (e.speed > 2.5) world.bump(e.speed / 14); if (e.ballA === game.cueBall) wanted.delete(e.ballB); if (e.ballB === game.cueBall) wanted.delete(e.ballA); }
  if (e.type === 'cushion' && e.ballId === game.cueBall && disc() !== 'eight-ball') { railCount++; if (wanted.size && !game.replaying) world.stamp(e.position!, railCount, disc() === 'three-cushion' && railCount >= 3 ? 0xffc85e : 0xf6e7bd); }
  if (e.type === 'pocket') { world.ring({ x: game.engine.table.pockets!.find(q => q.id === e.pocketId)!.x, z: game.engine.table.pockets!.find(q => q.id === e.pocketId)!.z }, 2.4, e.ballId === 'white' ? 0xe57058 : 0xffc85e); navigator.vibrate?.(18); }
}
function shotEnds() {
  if (game.lastShot === null) return; const o = game.lastOutcome!, s = game.match.state, d = disc(); pocketLock = null; const shooterWasAI = mode === 'match' && game.lastShot.input.ballId === 'yellow' || mode === 'match' && d === 'eight-ball' && aiShooting;
  if (mode === 'drill') return drillEnds(); if (mode === 'run') return runEnds();
  const pots = game.lastShot.events.filter(e => e.type === 'pocket' && e.ballId !== 'white').length;
  if (o.scored && !o.foul) { streak++; audio.score(streak); if (d === 'eight-ball') { if (pots > 1) shout(`${pots}개!`); } else shout(streak > 1 ? `${streak}연속!` : shooterWasAI ? '상대 1점' : '1점!', shooterWasAI && streak < 2); if (!shooterWasAI) navigator.vibrate?.(25); }
  else { streak = 0; if (o.foul && s.status !== 'finished') { shout(d === 'eight-ball' ? foulWord(o.foul) : o.foul.includes('초구') ? '빨간 공부터!' : '상대 공을 건드렸어요', true); audio.sad(); } }
  if (s.status === 'finished') { over = true; later(resultMatch, 1250); }
  else if (mode !== 'free' && s.status === 'playing' && !o.retainTurn) say(mode === 'match' ? game.isAITurn ? `${rival.name} 차례` : '내 차례예요' : `${s.players[s.currentPlayer].name} 차례`);
  else if (d === 'eight-ball' && o.assignedGroup && mode !== 'free') say(`${shooterWasAI ? '상대' : mode === 'match' ? '내' : s.players[s.currentPlayer].name} 공은 ${o.assignedGroup === 'solid' ? '색이 꽉 찬 공' : '띠무늬 공'}이에요`);
  if (!game.isAITurn && d !== 'eight-ball' && mode !== 'free' && !o.retainTurn) aimAtFirst();
}
let aiShooting = false;
const foulWord = (f: string) => f.includes('수구 포켓인') || f.includes('스크래치') ? '흰 공이 빠졌어요' : f.includes('첫 목적구') || f.includes('목적구') ? '다른 공부터 맞았어요' : f.includes('쿠션') ? '벽에 안 닿았어요' : f.includes('브레이크') ? '더 세게 흩어야 해요' : '파울이에요';
function drillEnds() {
  const r = judgeDrill(drill.goal, game.lastShot!); tries++; over = true;
  if (!r.ok) { shout(r.why, true); audio.sad(); pendingEnd = () => startDrill(drill, true); later(() => { pendingEnd?.(); if (tries === 4) say('막히면 ‘길 보기’를 눌러요'); }, 1050); return; }
  const n = starsFor(tries), old = save.stars[drill.id] ?? 0; if (n > old) save.stars[drill.id] = n; writeSave(save); shout('성공!'); audio.score(4); for (let i = 0; i < n; i++) later(() => audio.star(i), 900 + i * 210);
  const all = DRILLS, next = all[(all.findIndex(x => x.id === drill.id) + 1) % all.length], unlocked = CLOTHS.find(c => c.stars > totalStars(save) - Math.max(0, n - old) && c.stars <= totalStars(save) && c.stars > 0);
  later(() => { $('r-title').textContent = drill.name; $('r-body').replaceChildren(starRow(n), el('p', {}, n === 3 ? '한 번에 해냈어요.' : `${tries}번 만에 됐어요. 한 번에 되면 별 셋이에요.`), ...(unlocked ? [el('p', {}, `새 천 ‘${unlocked.name}’이 열렸어요. 설정에서 깔아 보세요.`)] : [])); ending(`다음: ${next.name}`, () => { if (next.discipline !== save.discipline) save.discipline = next.discipline; startDrill(next); }, n === 3 ? '다른 문제 고르기' : '다시 해서 별 셋', () => n === 3 ? drillSheet() : startDrill({ ...drill, id: drill.id })); }, 1300);
}
function runEnds() {
  const o = game.lastOutcome!, d = disc(), ev = game.lastShot!.events, scratch = ev.some(e => e.type === 'pocket' && e.ballId === 'white'), pots = ev.filter(e => e.type === 'pocket' && e.ballId !== 'white').length, wasBreak = d === 'eight-ball' && ev.length > 0 && game.lastShot!.before.balls.filter(b => !b.pocketed).length === 16;
  const gain = d === 'eight-ball' ? scratch ? 0 : pots : o.scored ? 1 : 0;
  if (gain) { runScore += gain; streak++; audio.score(streak); shout(streak > 1 ? `${streak}연속!` : gain > 1 ? `${gain}점!` : '1점!'); } else if (!wasBreak || scratch) { streak = 0; lives--; audio.sad(); shout(scratch ? '흰 공이 빠졌어요' : lives ? `${lives}번 남았어요` : '끝!', true); }
  if (d === 'eight-ball' && game.engine.balls.filter(b => !b.pocketed && b.id !== 'white').length <= 1) { game.engine.reset(freshRack()); Object.assign(game.match.state, { breakShot: true, ballInHand: true, ballInHandZone: 'head-string' }); game.phase = 'placing'; breakReady(); say('새로 모았어요. 한 번 더 흩어요'); }
  if (lives <= 0) { over = true; const best = save.best[d], record = runScore > best; if (record) { save.best[d] = runScore; writeSave(save); } later(() => { if (record && runScore) audio.win(); $('r-title').textContent = record && runScore ? '새 기록!' : '여기까지'; $('r-body').replaceChildren(el('p', { className: 'big' }, `${runScore}점`), el('p', {}, record && runScore ? best ? `지난 최고 ${best}점을 넘었어요.` : '첫 기록이에요.' : `최고 기록은 ${save.best[d]}점이에요.`)); ending('한 번 더', startRun, '처음으로', toMenu); }, 1150); }
}
function resultMatch() {
  const s = game.match.state, won = s.winner === 0, draw = s.winner === 'draw'; remember();
  const rows = el('table', {}, el('tr', {}, el('th', {}, ''), ...s.players.map((p, i) => el('td', {}, mode === 'match' ? i ? '상대' : '나' : p.name))), ...([['점수', p => p.score], ['친 횟수', p => p.shots], ['가장 길게 이어 친 점수', p => p.highRun]] as [string, (p: typeof s.players[0]) => number][]).map(([k, f]) => el('tr', {}, el('th', {}, k), ...s.players.map(p => el('td', {}, String(f(p)))))));
  if (mode === 'match') { const before = save.suji, { up } = settleMatch(save, rival.suji, won); writeSave(save); if (won) audio.win(); else audio.sad(); $('r-title').textContent = won ? '이겼어요!' : '졌어요'; $('r-body').replaceChildren(up ? el('p', { className: 'big' }, el('s', {}, `수지 ${before}`), ' → ', String(save.suji)) : el('p', { className: 'big' }, `수지 ${save.suji}`), el('p', {}, up ? `다음 상대는 ${rivalAt(save.suji).name}이에요.` : won ? '내 수지와 같거나 높은 상대를 이기면 수지가 올라요.' : `${rival.name}: “한 판 더 칠래요?”`), rows); ending(up ? '다음 상대와 치기' : '한 판 더', () => startMatch(up ? rivalAt(save.suji) : rival), '처음으로', toMenu); }
  else { audio.win(); $('r-title').textContent = draw ? '비겼어요' : `${s.players[s.winner as 0 | 1].name} 승리!`; $('r-body').replaceChildren(rows); ending('한 판 더', startDuo, '처음으로', toMenu); }
}
function ending(a: string, fa: () => void, b: string, fb: () => void) { $('r-next').textContent = a; $('r-other').textContent = b; $('r-next').onclick = () => { close('d-result'); fa(); }; $('r-other').onclick = () => { close('d-result'); fb(); }; open('d-result'); }

// ---- the opponent ---------------------------------------------------------------------
function invalidateAI() { aiId++; aiBusy = false; aiAnswer = null; aiWait = 0; if (ai) { ai.terminate(); ai = undefined; } }
function askAI() {
  const req: AIRequest = { requestId: ++aiId, balls: game.engine.snapshot().balls, table: game.engine.table, config: structuredClone(game.match.config), state: structuredClone(game.match.state), seed: (Date.now() ^ game.shotCount * 971) | 0 }; aiBusy = true; game.beginThinking(); const mine = aiId, local = () => later(() => { if (mine === aiId) aiAnswer = planShot(req); }, 30);
  if (ai === undefined) { try { ai = new Worker(new URL('./ai/Worker.ts', import.meta.url), { type: 'module' }); } catch { ai = null; } }
  if (!ai) return local(); const w = ai; w.onmessage = ({ data }: MessageEvent<AIResponse>) => { if (data.requestId === aiId) aiAnswer = data; }; w.onerror = () => { w.terminate(); ai = null; if (mine === aiId && !aiAnswer) local(); }; w.postMessage(req);
}
function runAI(dt: number) {
  if (!game.isAITurn || over || game.paused || document.body.dataset.screen !== 'game') return;
  if (['aiming', 'placing', 'choosing'].includes(game.phase) && !aiBusy) { aiWait += dt; if (aiWait > .55) { aiWait = 0; askAI(); } return; }
  if (!aiAnswer) return; const a = aiAnswer; aiAnswer = null; aiBusy = false; if (a.choice) { game.chooseBreak(a.choice); refresh(); return; }
  if (game.match.state.ballInHand) { const zone = game.match.state.ballInHandZone === 'head-string' ? 'kitchen' : 'anywhere'; if (!a.placement || !game.placeCue(a.placement)) game.placeCue(spot(zone)); }
  aiShooting = true; if (!game.executeAI(a.shot)) game.cancelThinking();
}

// ---- input ------------------------------------------------------------------------------
function bind() {
  $('groove').addEventListener('contextmenu', e => e.preventDefault()); slider.onGrip = grab; slider.onDraw = pullTo; slider.onRelease = letGo; slider.onCancel = () => game.cancelCharge();
  document.querySelectorAll<HTMLElement>('[data-game]').forEach(b => { b.onclick = () => { save.discipline = b.dataset.game as Discipline; writeSave(save); toMenu(); void audio.wake().then(() => audio.bead()); }; });
  const go = (id: string, f: () => void) => { $(id).onclick = () => { void audio.wake().then(() => audio.bead(1)); f(); }; };
  go('go-match', rivalSheet); go('go-drill', drillSheet); go('go-run', startRun); go('go-free', startFree); go('go-duo', () => { const p = save.discipline === 'eight-ball'; $('o-target').hidden = p; $('o-foul').hidden = save.discipline !== 'four-ball'; $('o-equal').hidden = save.discipline !== 'three-cushion'; $('o-profile').hidden = !p; open('d-duo'); }); go('duo-start', () => { close('d-duo'); startDuo(); });
  go('open-set', settingSheet); go('open-history', historySheet); $('help').onclick = () => open('d-help'); $('sound').onclick = () => { save.sound = !save.sound; writeSave(save); audio.setEnabled(save.sound); soundUI(); }; $('pause').onclick = () => { if (document.body.dataset.screen !== 'game') { settingSheet(); return; } $('p-rule').textContent = RULE[disc()]; open('d-pause'); };
  document.querySelectorAll<HTMLElement>('[data-close]').forEach(b => { b.onclick = () => (b.closest('dialog') as HTMLDialogElement).close(); }); dialogs.forEach(d => { d.addEventListener('close', () => { game.paused = anyDialog() && document.body.dataset.screen === 'game'; last = performance.now(); if (d.id === 'd-result' || d.id === 'd-drill') { const stuck = over && document.body.dataset.screen === 'game' && !anyDialog(); if (stuck) later(() => { if (over && !anyDialog() && !timers.length) toMenu(); }, 0); } refresh(); }); d.addEventListener('click', e => { if (e.target === d && d.id !== 'd-result') d.close(); }); });
  $('d-result').addEventListener('cancel', e => e.preventDefault()); $('d-drill').addEventListener('close', () => { if (over && document.body.dataset.screen === 'game' && mode === 'drill') window.setTimeout(() => { if (over && !anyDialog()) toMenu(); }, 0); });
  $('p-restart').onclick = () => { close('d-pause'); ({ match: () => startMatch(rival), drill: () => startDrill({ ...drill }), run: startRun, duo: startDuo, free: startFree })[mode](); }; $('p-set').onclick = () => { close('d-pause'); settingSheet(); }; $('p-menu').onclick = () => { close('d-pause'); toMenu(); };
  $('s-sound').onchange = e => { save.sound = (e.target as HTMLInputElement).checked; audio.setEnabled(save.sound); writeSave(save); }; $('s-guide').onchange = e => { save.guide = (e.target as HTMLSelectElement).value as typeof save.guide; aimDirty = true; writeSave(save); }; $('s-sharp').onchange = e => { save.sharp = (e.target as HTMLInputElement).checked; world.sharp = save.sharp; writeSave(save); }; $('s-calm').onchange = e => { save.calm = (e.target as HTMLInputElement).checked; world.reduced = save.calm; writeSave(save); };
  $('view').onclick = () => { eye = !eye; refresh(); }; $('again').onclick = () => { if (game.replay()) { $('labels').replaceChildren(); refresh(); } }; $('safety').onclick = () => { game.safety = !game.safety; aimDirty = true; refresh(); };
  $('move').onclick = () => { moving = !moving; eye = false; aimDirty = true; say(moving ? '공을 끌어서 옮겨요' : ''); refresh(); }; $('swap').onclick = () => { game.selectPracticeCue(game.cueBall === 'white' ? 'yellow' : 'white'); aimDirty = true; refresh(); }; $('fresh').onclick = () => { game.reset('opening'); game.match.state.openingRequired = false; breakReady(); world.trail.erase(); aimAtFirst(); refresh(); };
  $('answer').onclick = () => { const p = readAhead(game.engine, { ballId: 'white', ...drill.answer }, drill.discipline); world.memory.color = 0x65eac1; world.memory.setPath(p.cuePath); const t = drill.answer.tip; say(`민트색 선이 되는 길이에요${t.x || t.y ? ` · 당점 ${[t.y > 0 ? '위' : t.y < 0 ? '아래' : '', t.x > 0 ? '오른쪽' : t.x < 0 ? '왼쪽' : ''].filter(Boolean).join(' ')}` : ''}`, true); };
  $('put').onclick = () => { if (placing && game.placeCue(placing)) { placing = null; say(''); aimAtFirst(); if (disc() === 'eight-ball') { const g = getPoolGuide(game.match.config, game.match.state, game.engine.balls), t = game.engine.balls.find(b => b.id === g.targetIds[0]), c = game.engine.balls.find(b => b.id === 'white')!; if (t) game.angle = Math.atan2(t.position.z - c.position.z, t.position.x - c.position.x); } refresh(); } };
  // Spin
  const sheet = $('tip-sheet'), pad = $('tip-pad'); let dot = false; $('tip').onclick = () => { if (!game.canAim) return; sheet.hidden = false; tipUI(); pad.focus({ preventScroll: true }); }; sheet.onpointerdown = e => { if (e.target === sheet || (e.target as HTMLElement).id === 'tip-name') { sheet.hidden = true; } };
  const at = (e: PointerEvent) => { const r = pad.getBoundingClientRect(); setTip((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); }; pad.onpointerdown = e => { dot = true; pad.setPointerCapture(e.pointerId); at(e); }; pad.onpointermove = e => { if (dot) at(e); }; pad.onpointerup = pad.onpointercancel = () => { if (dot) { dot = false; audio.chalk(); window.setTimeout(() => { if (!dot) sheet.hidden = true; }, 420); } }; $('tip-center').onclick = () => { setTip(0, 0); sheet.hidden = true; };
  // Table
  const c = $('world'), touch = new Map<number, { x: number; y: number }>(); let start = { x: 0, y: 0, t: 0 }, travel = 0, drag: string | null = null, pace = 0, lastMove = 0, gap = 0, was: Vec2 | null = null; const cuePos = () => game.engine.balls.find(b => b.id === game.cueBall)!.position;
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('pointerdown', e => {
    void audio.wake(); if (document.body.dataset.screen !== 'game' || game.paused) return; if (pendingEnd && over) { const f = pendingEnd; clearTimers(); f(); return; }
    c.focus({ preventScroll: true }); c.setPointerCapture(e.pointerId); touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); start = { x: e.clientX, y: e.clientY, t: performance.now() }; travel = 0; drag = null; pace = 0; lastMove = start.t; const p = world.toTable(e.clientX, e.clientY, game.engine.table.ballRadius); was = p;
    if (touch.size > 1) { gap = 0; return; } if (!p) return;
    if (game.phase === 'placing' && !game.isAITurn) { drag = 'white'; placing = p; showPlacing(); } else if (moving && game.canAim) { let near = .13; for (const b of game.engine.balls) { const l = Math.hypot(b.position.x - p.x, b.position.z - p.z); if (!b.pocketed && l < near) { near = l; drag = b.id; } } }
  });
  c.addEventListener('pointermove', e => {
    const prev = touch.get(e.pointerId); if (!prev) return; const dx = e.clientX - prev.x, dy = e.clientY - prev.y, now = performance.now(); touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); travel += Math.hypot(dx, dy);
    if (touch.size > 1) { const [a, b] = [...touch.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) world.zoomed = Math.max(.6, Math.min(1.25, world.zoomed * gap / g)); gap = g; return; }
    if (e.buttons === 2) { world.orbit(dx, dy); return; } const p = world.toTable(e.clientX, e.clientY, game.engine.table.ballRadius); if (!p) return;
    if (drag) { if (game.phase === 'placing') { placing = p; showPlacing(); } else if (game.movePracticeBall(drag, p)) { aimDirty = true; } return; }
    if (!game.canAim || moving || travel < 5) { was = p; return; }
    // Fast strokes swing the cue with the finger; slow ones are geared down for the last half degree.
    const v = Math.hypot(dx, dy) / Math.max(4, now - lastMove); lastMove = now; pace = pace * .7 + v * .3; const gear = .16 + .84 * Math.min(1, Math.max(0, (pace - .06) / .55));
    if (eye) turn(dx * .0042 * gear); else if (was) { const q = cuePos(), a = Math.atan2(was.z - q.z, was.x - q.x), b = Math.atan2(p.z - q.z, p.x - q.x), near = Math.min(1, Math.hypot(p.x - q.x, p.z - q.z) / .22); turn(Math.atan2(Math.sin(b - a), Math.cos(b - a)) * gear * near); } was = p;
  });
  const up = (e: PointerEvent) => {
    const single = touch.size === 1 && touch.delete(e.pointerId); touch.delete(e.pointerId); if (!single || e.type !== 'pointerup') { drag = null; return; } if (drag) { drag = null; return; }
    if (travel > 5 || performance.now() - start.t > 450 || !game.canAim || moving || eye) return; const p = world.toTable(e.clientX, e.clientY, game.engine.table.ballRadius); if (!p) return;
    if (disc() === 'eight-ball' && game.calledPocket) { const k = game.engine.table.pockets!.find(q => Math.hypot(q.x - p.x, q.z - p.z) < q.radius + .05); if (k) { pocketLock = k.id; aimDirty = true; audio.bead(); return; } }
    let target = p, near = Math.max(.075, game.engine.table.ballRadius * 2); for (const b of game.engine.balls) { const l = Math.hypot(b.position.x - p.x, b.position.z - p.z); if (!b.pocketed && b.id !== game.cueBall && l < near) { near = l; target = b.position; } }
    const q = cuePos(); if (Math.hypot(target.x - q.x, target.z - q.z) > .05) { const a = Math.atan2(target.z - q.z, target.x - q.x); turn(Math.atan2(Math.sin(a - game.angle), Math.cos(a - game.angle))); }
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { e.preventDefault(); world.zoomed = Math.max(.6, Math.min(1.25, world.zoomed * Math.exp(e.deltaY * .0008))); }, { passive: false });
  addEventListener('keydown', e => {
    if (anyDialog() || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || document.body.dataset.screen !== 'game') return;
    if (!sheet.hidden) { const m: Record<string, [number, number]> = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }; if (m[e.key]) { e.preventDefault(); setTip(game.tip.x + m[e.key][0], game.tip.y + m[e.key][1]); } if (e.key === 'Escape' || e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); sheet.hidden = true; } return; }
    if (e.code === 'Escape') { e.preventDefault(); if (game.phase === 'charging') { held = false; game.cancelCharge(); slider.show(0, false); } else $('pause').click(); return; }
    if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); if (pendingEnd && over) { const f = pendingEnd; clearTimers(); f(); return; } if (!e.repeat && !held && grab()) { held = true; heldFor = 0; } }
    if (e.code === 'KeyV' && !e.repeat) { eye = !eye; refresh(); } if (e.code === 'KeyR' && !e.repeat) $('again').click();
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); turn((e.code === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? .00035 : .006)); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && held) { held = false; letGo(); slider.show(0, false); } });
  addEventListener('blur', () => { touch.clear(); if (held) { held = false; game.cancelCharge(); slider.show(0, false); } }); document.addEventListener('visibilitychange', () => { last = performance.now(); if (document.hidden) { touch.clear(); slider.drop(); held = false; game.cancelCharge(); } });
  addEventListener('resize', layout); new ResizeObserver(() => layout()).observe($('plate'));
}

// ---- the loop ------------------------------------------------------------------------------
function step(dt: number) {
  if (held && game.phase === 'charging') { heldFor += dt; const p = Math.min(1, heldFor / 1.35); pullTo(p); slider.show(p, true, pullToPower(p)); }
  if (slider.held) $('pct').textContent = String(Math.round(game.power * 100));
  const t = game.engine.time - shotStart, beat = game.phase === 'moving' ? tempo(plan, t, save.calm) : { rate: 1, focus: 0 }; slowRate = beat.rate; const pace = game.replaying ? Math.min(1.6, beat.rate) * .72 : beat.rate;
  game.update(dt * pace); runAI(dt); if (game.phase === 'moving' && plan) { while (plan.bounces[bounceNext] && plan.bounces[bounceNext].time <= game.engine.time - shotStart + (game.replaying ? 0 : 0)) { const b = plan.bounces[bounceNext++]; if (game.replaying && bounceNext < 6) angleLabel(b.at, b.into, b.out); } }
  const cueState = game.engine.balls.find(b => b.id === game.cueBall);
  if (game.phase === 'moving' && cueState && !cueState.pocketed) { const p = cueState.position, q = trail.at(-1); if (!q || Math.hypot(p.x - q.x, p.z - q.z) > .009) { trail.push({ ...p }); world.trail.setPath(trail); } world.trail.alpha = .8; trailAge = 0; }
  else if (trail.length) { trailAge += dt; world.trail.alpha = .8 * Math.max(0, 1 - Math.max(0, trailAge - .7) / 1.4); }
  if (lastPhase !== game.phase) { if (game.phase === 'moving') shotMoving(); lastPhase = game.phase; refresh(); aimDirty = true; }
  const inGame = document.body.dataset.screen === 'game', showCue = inGame && !moving && !over && ['aiming', 'charging', 'ai-aim', 'stroking'].includes(game.phase);
  world.setAim(game.cueBall, game.angle, game.pull, game.tip, showCue, game.phase === 'stroking' ? (.016 + game.strokeFrom * .34) * (1 - Math.pow(game.strokeProgress, 2)) : null);
  if (aimDirty) updateAim(); world.sync(game.renderBalls); if (placing && game.phase === 'placing') { const m = world.position('white'); void m; }
  world.focus(plan?.moment && beat.focus > .01 && !game.replaying ? plan.moment.at : game.replaying && cueState ? { ...cueState.position } : null, beat.focus);
  world.setView(!inGame ? 'title' : game.replaying && game.phase === 'moving' ? 'chase' : eye && ['aiming', 'charging', 'stroking'].includes(game.phase) && !game.isAITurn ? 'eye' : 'top'); world.update(dt); placeLabels();
  audio.rolling(game.phase === 'moving' ? game.engine.balls.reduce((v, b) => v + Math.hypot(b.velocity.x, b.velocity.z), 0) * Math.min(1, pace) : 0);
}
let planned: PhysicsPlanKey | null = null; type PhysicsPlanKey = number;
function shotMoving() { planned = game.shotCount; $('tip-sheet').hidden = true; void planned; }
const labelSpots: { p: Vec2; e: HTMLElement }[] = [];
function angleLabel(p: Vec2, a: number, b: number) { const e = el('span', {}, `들어간 각 ${Math.round(a)}°`, el('br'), `나온 각 ${Math.round(b)}°`); $('labels').append(e); labelSpots.push({ p: { ...p }, e }); }
function placeLabels() { for (let i = labelSpots.length - 1; i >= 0; i--) { const { p, e } = labelSpots[i]; if (!e.isConnected || !game.replaying) { e.remove(); labelSpots.splice(i, 1); continue; } const s = world.toScreen({ x: p.x * .93, z: p.z * .9 }, .1); e.style.left = `${Math.max(56, Math.min(innerWidth - 56, s.x))}px`; e.style.top = `${s.y}px`; } }
let hold = false;
function frame(now: number) { if (hold) { last = now; requestAnimationFrame(frame); return; } const ms = now - last; last = now; frames++; world.measure(ms); step(Math.min(ms / 1000, .1)); world.render(); requestAnimationFrame(frame); }

async function boot() {
  const probe = '당구장3쿠션포켓볼'; await Promise.race([Promise.all([document.fonts.load('40px "Do Hyeon"', probe), document.fonts.load('40px "Do Hyeon"', '0123456789')]), new Promise(r => setTimeout(r, 2500))]).catch(() => undefined);
  try { world = new World($<HTMLCanvasElement>('world')); } catch { document.body.append(el('p', { style: 'position:fixed;inset:auto 16px 16px;background:#fff;padding:14px;border-radius:10px;z-index:9' }, '이 기기에서는 3D 화면을 열 수 없어요. 다른 브라우저로 열어 주세요.')); return; }
  world.reduced = save.calm = save.calm || matchMedia('(prefers-reduced-motion:reduce)').matches; if (!save.sharp) world.sharp = false;
  game.onEvent = onEvent; game.onChange = () => { if (game.phase === 'stroking') { if (game.strokeProgress === 0) shotStarts(); } aimDirty = true; refresh(); }; game.onFinished = () => { if (!game.replaying && !replayDone) { shotEnds(); aiShooting = false; } replayDone = false; world.focus(null); refresh(); };
  const replay = game.replay.bind(game); game.replay = () => { const ok = replay(); replayDone = ok; return ok; };
  bind(); toMenu(); layout(); if (new URLSearchParams(location.search).has('qa')) qa(); requestAnimationFrame(t => { last = t; frame(t); });
}
let replayDone = false;
function qa() { Object.assign(window, { __B: { game, world: () => world, save, state: () => ({ phase: game.phase, mode, over, tries, lives, runScore, frames, plan: plan && { m: plan.moment, end: plan.end, last: plan.lastEvent }, power: game.power, angle: game.angle, scores: game.match.state.players.map(p => p.score), turn: game.match.state.currentPlayer, status: game.match.state.status, called: [game.calledBall, game.calledPocket], preview: preview && { id: preview.ballId, t: preview.thickness }, info: world.info(), view: world.view }), startMatch, startDrill, startRun, startDuo, startFree, toMenu, DRILLS, RIVALS, step, skip: (s: number) => { for (let i = 0; i < s * 60; i++) step(1 / 60); }, fast: (n: number) => { qaFast = n; }, aim: (a: number) => { game.angle = a; aimDirty = true; }, hold: (v: boolean) => { hold = v; }, draw: (s = 0) => { for (let i = 0; i < s * 60; i++) step(1 / 60); world.render(); } } }); }
void boot();
