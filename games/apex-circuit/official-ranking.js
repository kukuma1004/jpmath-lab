import { getOfficialRound, officialEvent } from './official-event.js?v=39';
import { identity, request } from './online-ranking.js?v=19';
import { formatTime } from './ranking.js?v=28';

const board = 'https://jpmathlab-default-rtdb.asia-southeast1.firebasedatabase.app/' + officialEvent.board;
const nicknameKey = 'jp-apex-circuit-official-nickname-v1';
const bestKey = round => `jp-apex-circuit-weekly-best-v${officialEvent.recordVersion}-${round.week}`;
const boardFor = round => `${board}/${round.week}/board`;
const isCurrent = round => {
  const now = Date.now();
  return now >= round.start && now < round.end;
};
const weekDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' });
const validName = name => typeof name === 'string' && name.trim() === name &&
  /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/.test(name);
const validSplit = time => Number.isSafeInteger(time) && time >= 850 && time <= 8640000;
const validRun = (run, round) => run && run.week === round.week && validName(run.nickname) && run.model === officialEvent.vehicle &&
  validSplit(run.lap1) && validSplit(run.lap2) && run.time === run.lap1 + run.lap2;
const clock = centiseconds => formatTime(centiseconds / 100);
const minute = 60 * 1000;

function timeLeft(milliseconds) {
  const minutes = Math.floor(milliseconds / minute);
  if (minutes < 1) return '1분 미만 남음';
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const unit = (value, suffix) => value ? ` ${value}${suffix}` : '';
  if (days) return `${days}일${unit(hours % 24, '시간')} 남음`;
  if (hours) return `${hours}시간${unit(minutes % 60, '분')} 남음`;
  return `${minutes}분 남음`;
}

async function loadBoard(round, limit) {
  const query = new URLSearchParams({ orderBy: '"time"', limitToFirst: String(limit) });
  const response = await request(`${boardFor(round)}.json?${query}`);
  return Object.entries(await response.json() || {}).filter(([, run]) => validRun(run, round))
    .sort(([firstId, first], [secondId, second]) => first.time - second.time ||
      (firstId < secondId ? -1 : firstId > secondId ? 1 : 0));
}

async function publish(round, run) {
  const user = await identity();
  const token = await user.getIdToken();
  const url = `${boardFor(round)}/${encodeURIComponent(user.uid)}.json?auth=${encodeURIComponent(token)}`;
  const { nickname, model, time, lap1, lap2, week } = run;
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await request(url, { headers: { 'X-Firebase-ETag': 'true' } });
    const previous = await response.json();
    if (previous && previous.time <= time) return { ...previous, uid: user.uid };
    const etag = response.headers.get('etag');
    if (!etag) break;
    const update = await request(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'if-match': etag },
      body: JSON.stringify({ nickname, model, time, lap1, lap2, week, submittedAt: { '.sv': 'timestamp' } })
    });
    if (update.status !== 412) return { nickname, model, time, lap1, lap2, week, uid: user.uid };
  }
  throw new Error('공식 기록 등록을 다시 시도해야 해요.');
}

export function bindOfficialRanking({ read, save, onStart, onPractice, canPublish, courseName, vehicleName }) {
  const byId = id => document.getElementById(id);
  const dialog = byId('official-ranking');
  const table = byId('official-table');
  const empty = byId('official-empty');
  const bestLine = byId('official-best');
  const nickname = byId('official-nickname');
  const feedback = byId('official-feedback');
  const form = byId('official-start-form');
  const countdown = byId('official-countdown');
  const leaderRank = byId('official-leader-rank');
  const leaderName = byId('official-leader-name');
  const leaderTime = byId('official-leader-time');
  const offlineBest = new Map();
  const inFlight = new Map();
  let displayedRound;
  let refreshNumber = 0;
  let rotationTimer;
  let cardWeek;
  let leaderRequest = 0;
  let leaderReadAt = -Infinity;

  function showLeader(run, placeholder = '아직 기록 없음') {
    leaderRank.hidden = leaderTime.hidden = !run;
    leaderName.textContent = run?.nickname ?? placeholder;
    leaderName.title = run?.nickname ?? '';
    leaderTime.textContent = run ? clock(run.time) : '';
  }

  function updateCard(round, now) {
    if (cardWeek !== round.week) {
      cardWeek = round.week;
      byId('official-course').textContent = courseName(round.course);
      ++leaderRequest;
      leaderReadAt = -Infinity;
      showLeader(null, '순위 확인 중');
    }
    countdown.textContent = timeLeft(round.end - now);
  }

  async function refreshLeader(round) {
    const current = ++leaderRequest;
    leaderReadAt = Date.now();
    try {
      const rows = await loadBoard(round, 1);
      if (current === leaderRequest && isCurrent(round)) showLeader(rows[0]?.[1]);
    } catch {
      if (current === leaderRequest && isCurrent(round)) showLeader(null, '순위 연결 안 됨');
    }
  }

  function readBest(round) {
    const cached = offlineBest.get(round.week);
    try {
      const saved = JSON.parse(read(bestKey(round)));
      if (validRun(saved, round) && (!cached || saved.time <= cached.time)) return saved;
    } catch { /* A malformed local record can be replaced after the next finish. */ }
    return cached;
  }

  function store(round, run) {
    // Keep an in-memory copy when storage is blocked by the browser.
    if (save(bestKey(round), JSON.stringify(run))) offlineBest.delete(round.week);
    else offlineBest.set(round.week, run);
  }

  function transaction(round, work) {
    return navigator.locks ? navigator.locks.request(bestKey(round), work) : Promise.resolve(work());
  }

  function updateBest(round) {
    const run = readBest(round);
    const waiting = run?.pending ? ' · 등록 대기' : '';
    bestLine.textContent = '내 최고 기록 ' + (run ? clock(run.time) + waiting : '—');
  }

  function sync(round) {
    if (!canPublish || !isCurrent(round)) return Promise.resolve(false);
    if (inFlight.has(round.week)) return inFlight.get(round.week);
    const job = (async () => {
      let run = readBest(round);
      while (run?.pending) {
        if (!isCurrent(round)) return false;
        const accepted = await publish(round, run);
        if (isCurrent(round)) leaderReadAt = -Infinity;
        await transaction(round, () => {
          const latest = readBest(round);
          if (!latest || accepted.time <= latest.time) store(round, { ...accepted, pending: false });
        });
        run = readBest(round);
      }
      return true;
    })().catch(() => false).finally(() => {
      inFlight.delete(round.week);
      if (displayedRound?.week === round.week && isCurrent(round)) updateBest(round);
      if (leaderReadAt === -Infinity && isCurrent(round)) updateSchedule();
    });
    inFlight.set(round.week, job);
    return job;
  }

  async function refresh() {
    const now = Date.now();
    const round = getOfficialRound(now);
    updateCard(round, now);
    if (displayedRound?.week !== round.week) display(round);
    const current = ++refreshNumber;
    updateBest(round);
    const waiting = readBest(round)?.pending && isCurrent(round);
    feedback.textContent = waiting ? '저장한 기록을 등록하는 중이에요.' : '';
    const connected = waiting ? await sync(round) : true;
    if (current !== refreshNumber || !isCurrent(round)) return;
    feedback.textContent = connected ? '' : '기록은 이 브라우저에 보관했어요. 연결되면 다시 등록합니다.';
    const leaderTicket = ++leaderRequest;
    leaderReadAt = Date.now();
    try {
      const rows = await loadBoard(round, 100);
      if (current !== refreshNumber || !isCurrent(round)) return;
      if (leaderTicket === leaderRequest) showLeader(rows[0]?.[1]);
      const own = readBest(round)?.uid;
      let position = 1;
      table.tBodies[0].replaceChildren(...rows.map(([uid, run], index) => {
        if (index && run.time !== rows[index - 1][1].time) position = index + 1;
        const row = document.createElement('tr');
        if (uid === own) row.className = 'ranking-mine';
        if (position <= 3) row.dataset.podium = position;
        [position, run.nickname + (uid === own ? ' (나)' : ''), clock(run.time)].forEach((value, column) => {
          const cell = row.insertCell();
          cell.dataset.column = ['rank', 'nickname', 'time'][column];
          cell.textContent = value;
        });
        return row;
      }));
      table.hidden = !rows.length;
      empty.hidden = !!rows.length;
      empty.textContent = '이번 주 첫 기록에 도전해 보세요.';
    } catch {
      if (current !== refreshNumber || !isCurrent(round)) return;
      if (leaderTicket === leaderRequest) showLeader(null, '순위 연결 안 됨');
      table.hidden = true;
      empty.hidden = false;
      empty.textContent = '순위표에 연결하지 못했어요. 새로고침을 눌러 주세요.';
    }
  }

  function display(round) {
    displayedRound = round;
    byId('official-rules').textContent = `${courseName(round.course)} · ${vehicleName} · ${officialEvent.laps}랩 · 주행 보정 끔`;
    byId('official-week').textContent = `${round.week + 1}주차 · ${weekDate.format(round.start)}–${weekDate.format(round.end - 1)} (한국 시간)`;
    table.tBodies[0].replaceChildren();
    table.hidden = true;
    empty.hidden = false;
    empty.textContent = '순위표를 불러오는 중이에요.';
  }

  function open() {
    const round = getOfficialRound();
    nickname.value = read(nicknameKey) || readBest(round)?.nickname || read('jp-apex-circuit-nickname') || '';
    dialog.showModal();
    refresh();
  }

  function updateSchedule() {
    const now = Date.now();
    const round = getOfficialRound(now);
    updateCard(round, now);
    if (dialog.open) {
      if (displayedRound?.week !== round.week) refresh();
    } else if (!document.hidden && document.body.dataset.state === 'menu' && now - leaderReadAt >= minute) {
      refreshLeader(round);
    }
    clearTimeout(rotationTimer);
    rotationTimer = setTimeout(updateSchedule, Math.min(minute, Math.max(1, round.end - now)));
  }

  function syncCurrent() {
    const current = getOfficialRound();
    if (readBest(current)?.pending) sync(current);
  }

  byId('official-ranking-open').addEventListener('click', open);
  byId('official-result-board').addEventListener('click', open);
  byId('practice-official').addEventListener('click', open);
  byId('official-refresh').addEventListener('click', refresh);
  byId('official-practice').addEventListener('click', () => {
    const round = getOfficialRound();
    if (round.week !== displayedRound?.week) {
      refresh();
      return;
    }
    dialog.close();
    onPractice(round);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = nickname.value.trim();
    if (!validName(name)) {
      nickname.setCustomValidity('한글, 영문, 숫자, 공백, 점, 밑줄, 하이픈으로 1~12글자를 입력해 주세요.');
      nickname.reportValidity();
      return;
    }
    const round = getOfficialRound();
    if (round.week !== displayedRound?.week) {
      refresh();
      return;
    }
    save(nicknameKey, name);
    dialog.close();
    onStart(name, round);
  });
  nickname.addEventListener('input', () => nickname.setCustomValidity(''));
  window.addEventListener('online', () => {
    syncCurrent();
    leaderReadAt = -Infinity;
    if (dialog.open) refresh();
    else updateSchedule();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSchedule();
  });
  byId('official-spec').textContent = `${vehicleName} · ${officialEvent.laps}랩`;
  byId('official-practice').title = `${vehicleName}로 이번 주 코스 1랩 연습`;
  syncCurrent();

  async function record(round, race, name, show) {
    if (!isCurrent(round)) {
      show('이번 주 순위표가 새로 열렸어요. 새 코스에서 기록에 도전해 보세요.', null);
      return;
    }
    const [lap1, end] = race.lapEnds.map(seconds => Math.floor(seconds * 100 + 1e-6));
    const run = { nickname: name, model: race.cars[0].vehicleId, time: end, lap1, lap2: end - lap1, week: round.week };
    if (!race.finished || !validRun(run, round)) {
      show('공식 기록을 등록할 수 없어요.', readBest(round));
      return;
    }
    const improved = await transaction(round, () => {
      if (!isCurrent(round)) return false;
      const previous = readBest(round);
      if (previous && previous.time <= run.time) return false;
      store(round, { ...run, pending: true });
      return true;
    });
    if (!isCurrent(round)) {
      show('이번 주 순위표가 새로 열렸어요. 새 코스에서 기록에 도전해 보세요.', null);
      return;
    }
    show(improved ? '새 개인 최고 기록 등록 중…' : '내 최고 기록을 유지했어요.', readBest(round));
    const connected = await sync(round);
    const best = readBest(round);
    const message = !isCurrent(round) ? '이번 주 순위표가 새로 열렸어요. 새 코스에서 기록에 도전해 보세요.' :
      !canPublish ? '테스트 기록을 이 브라우저에 저장했어요.' :
      !connected ? '기록을 보관했어요. 연결되면 자동 등록합니다.' :
      improved && best?.time === run.time ? '공식 랭킹에 새 개인 최고 기록을 등록했어요.' :
        '내 최고 기록을 유지했어요.';
    show(message, isCurrent(round) ? best : null);
    if (dialog.open) refresh();
  }
  return { record, updateSchedule };
}
