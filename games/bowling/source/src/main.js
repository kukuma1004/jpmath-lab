import './styles.css';
import './gesture.css';
import { ballGesture } from './gesture.js';
import { cameraControl } from './camera.js';
import { LaneScene } from './lane.js';
import { FULL_RACK, countPins, createMatch, currentSeat, recordDelivery, scorecard, totalScore } from './rules.js';
import { FRAME_RATE, aimGuide, physicsReady, pinIsStanding, releaseHeight, restingView, simulateDelivery } from './physics.js';
import { CPU_LEVELS, cpuCandidates, cpuRelease, trialIntent } from './cpu.js';

const $ = id => document.getElementById(id);
const buttons = selector => Array.from(document.querySelectorAll(selector));
const shell = document.querySelector('.shell');
const sessionKey = 'jp-lane-21-invite-v2';
const defaultIntent = { x: 0, aim: 0, hook: 0, power: 0.78, loft: 0.28 };
const seatNames = ['A팀 1번', 'B팀 1번', 'A팀 2번', 'B팀 2번'];
const levelKey = 'jp-lane-21-cpu-level';
const bestKey = 'jp-lane-21-cpu-best-v1';
const CPU_THINK_MS = 1100;

function stored(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; }
  catch { return fallback; }
}

function remember(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* Storage is optional; the match still plays. */ }
}

function bestScores() {
  try { return JSON.parse(stored(bestKey, '{}')) || {}; }
  catch { return {}; }
}

function saveBest(frames, score) {
  const scores = bestScores();
  const previous = Number(scores[frames]) || 0;
  if (score > previous) {
    scores[frames] = score;
    remember(bestKey, JSON.stringify(scores));
  }
  return { score, best: Math.max(score, previous), isNew: score > previous };
}


const pinMap = $('pin-map');
const pinLamps = Array.from({ length: 10 }, (_, i) => {
  const row = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2);
  const column = i - row * (row + 1) / 2;
  const lamp = document.createElement('i');
  lamp.style.gridRow = 4 - row;
  lamp.style.gridColumn = (4 - row + column * 2) + ' / span 2';
  pinMap.append(lamp);
  return lamp;
});
let shownMask = -1;
function showRack(mask) {
  pinMap.hidden = false;
  if (shownMask === mask) return;
  shownMask = mask;
  const remaining = [];
  pinLamps.forEach((lamp, i) => {
    const lit = Boolean(mask & (1 << i));
    lamp.classList.toggle('standing', lit);
    if (lit) remaining.push(i + 1);
  });
  pinMap.setAttribute('aria-label', remaining.length ? '남은 핀 번호 ' + remaining.join(', ') : '남은 핀 없음');
}

let scene;
let ready = false;
let place = 'local';
let mode = 'duel';
let cpuLevel = CPU_LEVELS[stored(levelKey, 'normal')] ? stored(levelKey, 'normal') : 'normal';
let opponent = null;
let cpuThink = null;
let limit = 4;
let match = null;
let intent = { ...defaultIntent };
let preview = restingView(FULL_RACK, intent.x);
let guide = aimGuide(intent);
let held = false;
let strength = 0;
let shot = null;
let requestPending = false;
let muted = false;
let audio = null;
let rollNoise = null;
let rollSound = null;
let lastFrame = performance.now();

let room = null;
let socket = null;
let connecting = false;
let waking = null;
let actionOnOpen = null;
let reconnectTimer = null;
let reconnectLimit = 0;

function storedSession() {
  try { return JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null'); }
  catch { return null; }
}

function saveSession(value) {
  try {
    if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));
    else sessionStorage.removeItem(sessionKey);
  } catch { /* The current connection still works with storage disabled. */ }
}

function notice(message = '') {
  $('notice').textContent = message;
  $('notice').hidden = !message;
}

function seatName(format, seat) {
  if (opponent && format === 'duel') return seat === 0 ? '나' : '컴퓨터 · ' + CPU_LEVELS[opponent.level].name;
  return format === 'doubles' ? seatNames[seat] : seat === 0 ? 'A 선수' : 'B 선수';
}

function sideLabel(side) {
  if (opponent) return side === 0 ? '나' : 'CPU';
  return match.mode === 'doubles' ? (side === 0 ? 'A팀' : 'B팀') : side === 0 ? 'A' : 'B';
}

function marksRow(card, side) {
  const cells = scorecard(card, match.limit);
  const sum = totalScore(card, match.limit);
  return '<tr><th scope="row">' + (opponent ? sideLabel(side) : side === 0 ? 'A' : 'B') + '</th>'
    + cells.map((frame, index) => {
      const active = match.winner === null && match.side === side && match.frame === index;
      return '<td' + (active ? ' data-active="true"' : '') + '><span>' + frame.marks.join('')
        + '</span><strong>' + (frame.total ?? '') + '</strong></td>';
    }).join('') + '<td><strong>' + sum + '</strong></td></tr>';
}

function renderScore() {
  const scores = match.cards.map(card => totalScore(card, match.limit));
  $('hud-a').textContent = scores[0];
  $('hud-b').textContent = scores[1];
  $('hud-a-name').textContent = sideLabel(0);
  $('hud-b-name').textContent = sideLabel(1);
  $('hud-frame').textContent = match.winner !== null ? '경기 종료'
    : (match.frame + 1) + ' / ' + match.limit + ' 프레임';
  const frames = Array.from({ length: match.limit }, (_, i) => '<th scope="col">' + (i + 1) + '</th>').join('');
  $('score-table').innerHTML = '<table aria-label="프레임별 누적 점수"><thead><tr><th scope="col">' + (match.mode === 'duel' ? '선수' : '팀') + '</th>'
    + frames + '<th scope="col">합계</th></tr></thead><tbody>'
    + match.cards.map(marksRow).join('') + '</tbody></table>';
}

function connectedToRoom() {
  return room && socket?.readyState === WebSocket.OPEN;
}

function cpuTurn() {
  return Boolean(opponent && !room && match && match.winner === null && currentSeat(match) === 1);
}

function mayPlay() {
  return ready && match && match.winner === null && !shot && !requestPending && !cpuTurn()
    && (!room || (connectedToRoom() && room.seats.every(Boolean) && room.seat === currentSeat(match)));
}

function renderSetup() {
  for (const button of buttons('[data-place]')) button.setAttribute('aria-pressed', button.dataset.place === place);
  if (place === 'invite' && mode === 'cpu') mode = 'duel';
  for (const button of buttons('[data-mode]')) {
    button.setAttribute('aria-pressed', button.dataset.mode === mode);
    if (button.dataset.mode === 'cpu') button.hidden = place === 'invite';
  }
  for (const button of buttons('[data-frames]')) button.setAttribute('aria-pressed', Number(button.dataset.frames) === limit);
  for (const button of buttons('[data-level]')) button.setAttribute('aria-pressed', button.dataset.level === cpuLevel);
  $('cpu-levels').hidden = mode !== 'cpu';
  const best = Number(bestScores()[limit]) || 0;
  $('mode-note').textContent = mode === 'duel' ? '두 사람이 한 프레임씩 번갈아 던집니다.'
    : mode === 'cpu' ? '컴퓨터와 한 프레임씩 번갈아 던집니다.' + (best ? ' 내 최고 ' + best + '점 (' + limit + '프레임)' : '')
    : 'A1 → B1 → A2 → B2 순서로 투구하고 팀 점수를 공유합니다.';
  $('join').hidden = place !== 'invite';
  $('join').querySelector('button').disabled = connecting || !ready;
  $('start').disabled = !ready || connecting;
  $('start').firstChild.textContent = connecting ? '연결 중… ' : place === 'invite' ? '초대방 만들기 ' : '경기 시작 ';
}

function renderLobby() {
  const full = room.seats.every(Boolean);
  $('room-code').textContent = room.code;
  $('lobby-format').textContent = (room.mode === 'duel' ? '1:1 개인전' : '2:2 팀 릴레이')
    + ' · ' + room.frames + ' 프레임';
  $('lobby-seats').replaceChildren(...room.seats.map((connected, index) => {
    const seat = document.createElement('li');
    seat.dataset.connected = connected;
    seat.textContent = seatName(room.mode, index) + ' · '
      + (room.seat === index ? '나' : connected ? '입장' : '대기');
    return seat;
  }));
  $('lobby-start').disabled = !ready || !room.host || !full || !connectedToRoom();
  $('lobby-start').textContent = room.host ? '경기 시작' : '방장이 시작할 차례';
  $('lobby-note').textContent = !connectedToRoom() ? '연결을 복구하고 있습니다.'
    : full ? '모두 입장했습니다.' : '함께할 사람에게 초대 코드를 보내세요.';
}

function renderGame() {
  const seat = currentSeat(match);
  const isMine = room?.seat === seat;
  const delivery = (match.cards[match.side][match.frame]?.length ?? 0) + 1;
  const standing = countPins(match.standing);
  const turnLabel = seatName(match.mode, seat) + (isMine ? ' · 내 차례' : '');
  $('turn').textContent = turnLabel;
  $('delivery').textContent = delivery + '번째 투구 · ' + standing + '핀';
  $('turn-note').textContent = shot ? shot.note : requestPending ? '투구 전송 중'
    : room && (!connectedToRoom() || !room.seats.every(Boolean)) ? '참가자의 연결을 기다리는 중'
    : room && !isMine ? seatName(match.mode, seat) + '의 투구를 기다리는 중'
    : cpuTurn() ? '컴퓨터가 조준하는 중'
    : held ? '공을 잡았습니다.' : opponent ? '내 차례 · 투구 준비' : '투구 준비';
  renderScore();
  if (match.winner !== null) {
    const [a, b] = match.cards.map(card => totalScore(card, match.limit));
    $('winner').textContent = match.winner === 'tie' ? '무승부'
      : opponent ? (match.winner === 0 ? '내가 이겼어요!' : '컴퓨터 승리')
      : (match.mode === 'doubles' ? (match.winner === 0 ? 'A팀' : 'B팀') : seatName('duel', match.winner)) + ' 승리';
    const record = opponent?.result;
    $('result-best').hidden = !record;
    if (record) {
      $('result-best').dataset.new = String(record.isNew);
      $('result-best').textContent = record.isNew ? '새 최고 기록 · ' + record.score + '점'
        : '내 최고 ' + record.best + '점 (' + match.limit + '프레임)';
    }
    $('result-score').textContent = a + ' : ' + b;
    $('retry').textContent = room && !room.host ? '방장의 재경기 대기' : '다시 경기';
    $('retry').disabled = Boolean(room && (!room.host || !connectedToRoom() || !room.seats.every(Boolean)));
  }
}

function render() {
  const finished = match && match.winner !== null;
  if (!shot) pinMap.hidden = true;
  shell.dataset.screen = match ? finished ? 'result' : 'play' : room ? 'lobby' : 'setup';
  $('setup').hidden = Boolean(room || match);
  $('lobby').hidden = !room || Boolean(match);
  $('play').hidden = !match || Boolean(finished);
  $('result').hidden = !finished;
  $('scores').hidden = !match;
  $('match-hud').hidden = !match;
  $('exit').hidden = !match && !room;
  $('camera-toggle').hidden = !match || Boolean(finished);
  if (!match || finished) {
    camera.stop();
    $('camera-panel').hidden = true;
  }
  syncInputMode();
  if (room && !match) renderLobby();
  else if (match) renderGame();
  else renderSetup();
}

function resetAim() {
  $('ball-grab').dataset.spin = 'none';
  intent = { ...defaultIntent };
  aimChanged();
}

function syncInputMode() {
  const manual = mayPlay() && !camera.tracking;
  $('ball-grab').hidden = $('ball-grab').disabled = !manual;
}

function aimChanged() {
  preview = restingView(match?.standing ?? FULL_RACK, intent.x);
  if (held) {
    const halfYaw = intent.hook * 1.55;
    const halfRoll = -strength * 0.3;
    preview.ball[1] = releaseHeight(intent.loft);
    preview.ball[2] -= strength * 0.14;
    preview.ball.splice(3, 4, Math.sin(halfRoll) * Math.cos(halfYaw),
      Math.cos(halfRoll) * Math.sin(halfYaw), -Math.sin(halfRoll) * Math.sin(halfYaw),
      Math.cos(halfRoll) * Math.cos(halfYaw));
  }
  guide = aimGuide(intent);
}

function beginMatch(next) {
  scores.open = false;
  cpuThink = null;
  if (!next) opponent = null;
  else if (opponent) opponent.result = null;
  stopRollSound();
  match = next;
  shot = null;
  requestPending = false;
  gesture.cancel();
  resetAim();
  $('shot-banner').hidden = true;
  render();
  window.scrollTo(0, 0);
}

function unlockSound() {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch { /* The silent game remains playable. */ }
}

function stopRollSound() {
  if (!rollSound) return;
  const now = audio.currentTime;
  rollSound.gain.gain.setTargetAtTime(0, now, 0.018);
  rollSound.source.stop(now + 0.095);
  rollSound = null;
}

function updateRollSound(speed) {
  if (muted || document.hidden || audio?.state !== 'running') return;
  const now = audio.currentTime;
  if (!rollSound) {
    if (!rollNoise) {
      rollNoise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.8), audio.sampleRate);
      const samples = rollNoise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = rollNoise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.85;
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start(now);
    rollSound = { source, filter, gain, updatedAt: -Infinity };
  }
  if (now - rollSound.updatedAt < 0.045) return;
  rollSound.updatedAt = now;
  const pace = Math.min(1, speed / 10);
  rollSound.filter.frequency.setTargetAtTime(105 + pace * 150, now, 0.045);
  rollSound.gain.gain.setTargetAtTime(0.17 * pace, now, 0.05);
}

function playSound(kind, power) {
  if (muted || audio?.state !== 'running') return;
  const start = audio.currentTime;
  if (kind === 'pins') {
    const duration = 0.34;
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const time = i / audio.sampleRate;
      const envelopes = Math.exp(-29 * time)
        + (time > 0.045 ? 0.6 * Math.exp(-34 * (time - 0.045)) : 0)
        + (time > 0.11 ? 0.3 * Math.exp(-38 * (time - 0.11)) : 0);
      data[i] = (Math.random() * 2 - 1) * envelopes;
    }
    const noise = audio.createBufferSource();
    noise.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1020;
    const gain = audio.createGain();
    gain.gain.value = 0.16 + 0.13 * power;
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start(start);
  }
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.setValueAtTime(kind === 'pins' ? 135 : kind === 'gutter' ? 62 : 74 + power * 39, start);
  tone.frequency.exponentialRampToValueAtTime(45, start + 0.18);
  gain.gain.setValueAtTime((kind === 'gutter' ? 0.055 : 0.10) + 0.10 * power, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
  tone.connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + 0.21);
}

function animateDelivery(input, standingBefore, packet) {
  requestPending = false;
  gesture.cancel();
  const replay = simulateDelivery(standingBefore, input);
  const replayDuration = replay.frames.length / FRAME_RATE * 1000;
  shot = { replay, packet, team: match.side, start: performance.now(), landed: false,
    hit: false, inGutter: false, banner: false, note: '공을 놓았습니다', power: input.power, duration: replayDuration };
  $('shot-banner').hidden = true;
  render();
}

function throwBall() {
  if (!mayPlay()) return;
  scores.open = false;
  unlockSound();
  const input = { ...intent };
  if (room) {
    requestPending = true;
    send({ type: 'roll', serial: match.serial, intent: input });
    render();
  } else {
    animateDelivery(input, match.standing, null);
  }
}

function revealDelivery(currentShot) {
  const { replay, packet } = currentShot;
  const feedback = packet ? packet.feedback : recordDelivery(match, replay.standingAfter);
  if (packet) match = packet.match;
  if (opponent && match.winner !== null && !opponent.result) {
    opponent.result = saveBest(match.limit, totalScore(match.cards[0], match.limit));
  }
  currentShot.banner = true;
  const banner = $('shot-banner');
  const kind = feedback.mark === 'X' ? 'strike' : feedback.mark === '/' ? 'spare' : replay.gutter ? 'gutter' : 'pins';
  banner.dataset.kind = kind;
  banner.dataset.team = currentShot.team ? 'b' : 'a';
  banner.textContent = kind === 'strike' ? '스트라이크!'
    : kind === 'spare' ? '스페어!' : kind === 'gutter' ? '거터' : feedback.pins + '핀';
  if (kind === 'strike' || kind === 'spare') scene?.celebrate(kind, currentShot.team);
  const standingAfter = packet?.standingAfter ?? replay.standingAfter;
  const remaining = countPins(standingAfter);
  showRack(standingAfter);
  currentShot.note = remaining ? `남은 핀 ${remaining}개` : '모든 핀을 쓰러뜨렸습니다';
  $('turn-note').textContent = currentShot.note;
  banner.hidden = false;
}

function showComputerLine(line) {
  intent = trialIntent(line);
  held = false;
  strength = 0;
  aimChanged();
}

// One test roll per animation frame keeps the lane smooth while the computer reads a spare.
function stepComputer(now) {
  if (!ready || shot || !cpuTurn()) {
    cpuThink = null;
    return;
  }
  if (!cpuThink || cpuThink.match !== match || cpuThink.serial !== match.serial) {
    const candidates = cpuCandidates(match.standing, opponent.level);
    cpuThink = { match, serial: match.serial, candidates, next: candidates.length > 1 ? 0 : 1,
      best: candidates[0], bestLeft: Infinity, start: now };
    showComputerLine(candidates[0]);
    render();
    return;
  }
  const think = cpuThink;
  if (think.next < think.candidates.length) {
    const line = think.candidates[think.next++];
    const left = countPins(simulateDelivery(match.standing, trialIntent(line)).standingAfter);
    if (left < think.bestLeft) {
      think.best = line;
      think.bestLeft = left;
      showComputerLine(line);
    }
    if (!left) think.next = think.candidates.length;
    return;
  }
  if (now - think.start < CPU_THINK_MS) return;
  cpuThink = null;
  animateDelivery(cpuRelease(think.best, opponent.level), match.standing, null);
}

function tick(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.1);
  stepComputer(now);
  lastFrame = now;
  const currentShot = shot;
  if (currentShot) {
    const { replay, start, team, duration } = currentShot;
    const elapsed = Math.max(0, now - start);
    const frameTime = elapsed * FRAME_RATE / 1000;
    const index = Math.min(replay.frames.length - 1, Math.floor(frameTime));
    const frame = replay.frames[index];
    const nextFrame = replay.frames[index + 1];
    if (!currentShot.landed && replay.landingFrame >= 0 && index >= replay.landingFrame) {
      currentShot.landed = true;
      playSound('roll', currentShot.power);
    }
    if (!currentShot.hit && replay.impactFrame >= 0 && index >= replay.impactFrame) {
      currentShot.hit = true;
      playSound('pins', currentShot.power);
    }
    const onLane = currentShot.landed || replay.landingFrame < 0;
    if (!currentShot.inGutter && replay.gutter && (!frame.ball || Math.abs(frame.ball[0]) >= 0.567)) {
      currentShot.inGutter = true;
      playSound('gutter', currentShot.power);
    }
    const { inGutter } = currentShot;
    if (!currentShot.banner && (currentShot.hit || inGutter)) {
      const mask = index === replay.frames.length - 1 || inGutter ? replay.standingAfter
        : frame.pins.reduce((bits, pin, i) => pinIsStanding(pin) ? bits | (1 << i) : bits, 0);
      showRack(mask);
    }
    const rollingOnLane = onLane && !inGutter && !currentShot.hit && frame.ball && nextFrame?.ball;
    if (rollingOnLane) {
      updateRollSound(Math.hypot(frame.ball[0] - nextFrame.ball[0], frame.ball[2] - nextFrame.ball[2]) * FRAME_RATE);
    } else stopRollSound();
    const note = currentShot.hit ? '핀 낙하 확인 중' : inGutter ? '거터' : onLane ? '공이 구르는 중' : '공을 놓았습니다';
    if (!currentShot.banner && note !== currentShot.note) {
      currentShot.note = note;
      $('turn-note').textContent = note;
    }
    scene?.draw({ ...frame, nextFrame, blend: frameTime - index, guide: null, rolling: true, impact: currentShot.hit, team,
      rollFrames: rollingOnLane ? replay.frames : null,
      rollIndex: index + 1, rollStart: Math.max(0, replay.landingFrame) }, dt);
    if (!currentShot.banner && elapsed >= duration) revealDelivery(currentShot);
    if (elapsed >= duration + 1050) {
      shot = null;
      $('shot-banner').hidden = true;
      if (room?.match && room.match.serial > match.serial) match = room.match;
      resetAim();
      render();
    }
  } else {
    scene?.draw({ ...preview, guide: !match || match.winner === null ? guide : null,
      interaction: { held, strength, spin: intent.hook }, rolling: false, impact: false, team: match?.side ?? 0 }, dt);
  }
  if (!$('ball-grab').hidden) gesture.position(scene?.ballScreenPosition?.());
  requestAnimationFrame(tick);
}

function send(data) {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(data));
  } else {
    requestPending = false;
    notice('초대방 서버에 연결되어 있지 않습니다.');
    render();
  }
}

function processPacket(packet) {
  if (packet.type === 'error') {
    const attemptedResume = actionOnOpen?.type === 'resume';
    actionOnOpen = null;
    connecting = false;
    requestPending = false;
    if (attemptedResume) exitRoom();
    notice(packet.message);
    render();
    return;
  }
  if (packet.type === 'room') {
    const previousMatch = room?.match;
    room = packet;
    connecting = false;
    actionOnOpen = null;
    reconnectLimit = 0;
    saveSession({ code: room.code, token: room.token });
    if (!packet.seats.every(Boolean)) gesture.cancel();
    if (!packet.match && match) {
      beginMatch(null);
      return;
    }
    if (packet.match && (!match || (previousMatch?.winner !== null && packet.match.serial === 0)
      || (!shot && packet.match.serial !== match.serial))) {
      beginMatch(packet.match);
      return;
    }
    if (packet.seats.every(Boolean)) notice();
    render();
    return;
  }
  if (packet.type === 'roll' && room && match) {
    room.match = packet.match;
    if (shot || packet.serial !== match.serial) {
      beginMatch(packet.match);
      return;
    }
    animateDelivery(packet.intent, packet.standingBefore, packet);
  }
}

function roomSocketUrl() {
  if (import.meta.env.VITE_BOWLING_ROOM_URL) return new URL(import.meta.env.VITE_BOWLING_ROOM_URL);
  if (location.hostname === 'kukuma1004.github.io' && location.pathname.startsWith('/jpmath-lab/games/bowling/')) {
    return new URL('wss://jp-math-lab-lane-21.onrender.com/ws-v2');
  }
  const url = new URL('/ws-v2', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return url;
}

async function wakeRoomServer(socketUrl, signal) {
  const health = new URL('/healthz', socketUrl);
  health.protocol = socketUrl.protocol === 'wss:' ? 'https:' : 'http:';
  const until = Date.now() + 80000;
  while (!signal.aborted && Date.now() < until) {
    try {
      const response = await fetch(health, {
        cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
      });
      if (response.ok) {
        const { ready, deliveryModel } = await response.json();
        if (ready === true && deliveryModel === 2) return true;
      }
    } catch { /* The free hosting service can still be waking. */ }
    if (!signal.aborted) await new Promise(resolve => setTimeout(resolve, 1800));
  }
  return false;
}

async function openInvite(action) {
  if (connecting) return;
  connecting = true;
  actionOnOpen = action;
  notice();
  render();
  if (socket?.readyState === WebSocket.OPEN) {
    send(action);
    return;
  }
  const url = roomSocketUrl();
  if (url.host !== location.host) {
    const controller = new AbortController();
    waking = controller;
    if (action.type !== 'resume') notice('초대방 서버에 연결하는 중이에요. 서버가 잠들어 있으면 조금 걸릴 수 있어요.');
    const available = await wakeRoomServer(url, controller.signal);
    if (waking !== controller) return;
    waking = null;
    if (!available) {
      connecting = false;
      actionOnOpen = null;
      notice('초대방 서버 연결에 시간이 걸리고 있어요. 다시 시도하거나 한 기기 대전을 시작하세요.');
      render();
      return;
    }
  }
  const connection = new WebSocket(url);
  socket = connection;
  connection.addEventListener('open', () => {
    if (socket === connection && actionOnOpen) {
      notice();
      send(actionOnOpen);
    }
  });
  connection.addEventListener('message', event => {
    if (socket === connection) processPacket(JSON.parse(event.data));
  });
  connection.addEventListener('close', () => {
    if (socket !== connection) return;
    const resume = actionOnOpen?.type === 'resume';
    socket = null;
    connecting = false;
    requestPending = false;
    gesture.cancel();
    const saved = storedSession();
    if ((room || resume) && saved) {
      reconnectLimit ||= Date.now() + 115000;
      if (Date.now() < reconnectLimit) {
        notice('연결이 끊겼습니다. 자리를 복구하는 중입니다.');
        reconnectTimer = setTimeout(() => {
          reconnectTimer = null;
          openInvite({ type: 'resume', ...saved });
        }, 1300);
      } else {
        exitRoom();
        notice('연결 복구 시간이 끝났습니다. 초대방에 다시 입장하세요.');
      }
    } else {
      notice('초대방 서버에 연결할 수 없습니다. 한 기기 대전은 바로 시작할 수 있습니다.');
    }
    render();
  });
}

function exitRoom() {
  waking?.abort();
  waking = null;
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
  reconnectLimit = 0;
  if (socket?.readyState === WebSocket.OPEN && room) send({ type: 'leave' });
  const old = socket;
  socket = null;
  old?.close();
  room = null;
  connecting = false;
  actionOnOpen = null;
  saveSession(null);
  notice();
  beginMatch(null);
}

for (const button of buttons('[data-place]')) button.addEventListener('click', () => {
  place = button.dataset.place;
  if (place === 'local' && (connecting || reconnectTimer)) exitRoom();
  notice();
  render();
});
for (const button of buttons('[data-mode]')) button.addEventListener('click', () => {
  mode = button.dataset.mode;
  renderSetup();
});
for (const button of buttons('[data-frames]')) button.addEventListener('click', () => {
  limit = Number(button.dataset.frames);
  renderSetup();
});
for (const button of buttons('[data-level]')) button.addEventListener('click', () => {
  cpuLevel = button.dataset.level;
  remember(levelKey, cpuLevel);
  renderSetup();
});
$('start').addEventListener('click', () => {
  unlockSound();
  if (place === 'local') {
    notice();
    opponent = mode === 'cpu' ? { level: cpuLevel, result: null } : null;
    beginMatch(createMatch(mode === 'cpu' ? 'duel' : mode, limit));
  } else {
    openInvite({ type: 'create', mode, frames: limit });
  }
});
$('join').addEventListener('submit', event => {
  event.preventDefault();
  const code = $('room-input').value.trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(code)) {
    notice('영문과 숫자로 된 6자리 초대 코드를 입력하세요.');
    return;
  }
  unlockSound();
  openInvite({ type: 'join', code });
});
$('lobby-start').addEventListener('click', () => send({ type: 'start' }));
$('copy-code').addEventListener('click', async () => {
  const code = room.code;
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(code);
    notice('초대 코드 ' + code + ' 복사 완료');
  } catch {
    notice('공유할 초대 코드 ' + code);
  }
});
$('exit').addEventListener('click', exitRoom);
$('retry').addEventListener('click', () => {
  if (room) send({ type: 'restart' });
  else beginMatch(createMatch(match.mode, match.limit));
});

$('mute').addEventListener('click', () => {
  muted = !muted;
  $('mute').textContent = muted ? '소리 꺼짐' : '소리 켜짐';
  $('mute').setAttribute('aria-pressed', muted);
  if (muted) stopRollSound();
  else unlockSound();
});
function updateAim(next, grabbing, amount) {
  intent = next;
  held = grabbing;
  strength = amount;
  aimChanged();
}

const gesture = ballGesture($('ball-grab'), {
  canPlay: () => mayPlay() && !camera.tracking,
  read: () => ({ ...intent }),
  update(next, grabbing, amount, label) {
    updateAim(next, grabbing, amount);
    $('turn-note').textContent = label;
  },
  unlockSound,
  release: throwBall,
});
const cameraButton = $('camera-toggle');
const camera = cameraControl({
  video: $('camera-video'), panel: $('camera-panel'), overlay: $('camera-arm-overlay'),
  armSelect: $('camera-arm-select'),
  progressBar: $('camera-swing-progress'), shotInfo: $('camera-shot-info'),
  status: $('camera-status'), toggle: cameraButton, canPlay: mayPlay,
  onStroke({ x, aim, hook, power, loft }, released) {
    updateAim({ x, aim, hook, power, loft }, !released, (power - 0.2) / 0.8);
    if (released) throwBall();
  },
  onStance(x, gripping = false) {
    if (held !== gripping || intent.x !== x || intent.aim !== x || intent.hook) {
      updateAim({ ...defaultIntent, x, aim: x }, gripping, gripping ? 0.12 : 0);
    }
  },
  onTracking: gesture.cancel,
  onChange: syncInputMode,
});
cameraButton.addEventListener('click', () => {
  if (camera.active) camera.stop();
  else {
    gesture.cancel();
    unlockSound();
    void camera.start();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    camera.stop();
    stopRollSound();
  }
});
window.addEventListener('pagehide', () => {
  camera.stop();
  stopRollSound();
});

try {
  scene = new LaneScene($('lane'));
  if (new URLSearchParams(location.search).has('qa')) window.__lane = scene;
  await physicsReady;
  ready = true;
} catch {
  $('lane-error').textContent = '3D 레인을 열 수 없습니다. 그래픽 가속이 켜진 브라우저에서 다시 시도하세요.';
  $('lane-error').hidden = false;
}
const invitedCode = new URLSearchParams(location.search).get('room');
const saved = storedSession();
if (ready && (invitedCode || saved)) {
  place = 'invite';
  if (invitedCode) $('room-input').value = invitedCode.slice(0, 6).toUpperCase();
  if (saved && (!invitedCode || invitedCode.toUpperCase() === saved.code)) openInvite({ type: 'resume', ...saved });
}
render();
requestAnimationFrame(tick);
