import { getOfficialRound, officialEvent, officialSubmissionGrace } from './official-event.js?v=27';
import { identity, request } from './online-ranking.js?v=19';
import { formatTime } from './ranking.js?v=27';

const board = 'https://jpmathlab-default-rtdb.asia-southeast1.firebasedatabase.app/' + officialEvent.board;
const nicknameKey = 'jp-apex-circuit-official-nickname-v1';
const bestKey = round => `jp-apex-circuit-weekly-best-v1-${round.week}`;
const boardFor = round => `${board}/${round.week}/board`;
const openForSubmission = round => Date.now() >= round.start && Date.now() < round.end + officialSubmissionGrace;
const weekDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' });
const validName = name => typeof name === 'string' && name.trim() === name &&
  /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/.test(name);
const validSplit = time => Number.isSafeInteger(time) && time >= 850 && time <= 8640000;
const validRun = (run, round) => run && run.week === round.week && validName(run.nickname) && run.model === officialEvent.vehicle &&
  validSplit(run.lap1) && validSplit(run.lap2) && run.time === run.lap1 + run.lap2;
const clock = centiseconds => formatTime(centiseconds / 100);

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

export function bindOfficialRanking({ read, save, onStart, canPublish, courseName, getResultRound }) {
  const byId = id => document.getElementById(id);
  const dialog = byId('official-ranking');
  const table = byId('official-table');
  const empty = byId('official-empty');
  const bestLine = byId('official-best');
  const nickname = byId('official-nickname');
  const feedback = byId('official-feedback');
  const form = byId('official-start-form');
  const offlineBest = new Map();
  const inFlight = new Map();
  let displayedRound;
  let followCurrent = true;
  let refreshNumber = 0;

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
    const waiting = run?.pending ? (openForSubmission(round) ? ' · 등록 대기' : ' · 등록 마감') : '';
    bestLine.textContent = '내 최고 기록 ' + (run ? clock(run.time) + waiting : '—');
  }

  function sync(round) {
    if (!canPublish || !openForSubmission(round)) return Promise.resolve(false);
    if (inFlight.has(round.week)) return inFlight.get(round.week);
    const job = (async () => {
      let run = readBest(round);
      while (run?.pending) {
        if (!openForSubmission(round)) return false;
        const accepted = await publish(round, run);
        await transaction(round, () => {
          const latest = readBest(round);
          if (!latest || accepted.time <= latest.time) store(round, { ...accepted, pending: false });
        });
        run = readBest(round);
      }
      return true;
    })().catch(() => false).finally(() => {
      inFlight.delete(round.week);
      if (displayedRound?.week === round.week) updateBest(round);
    });
    inFlight.set(round.week, job);
    return job;
  }

  async function refresh() {
    const round = displayedRound;
    const current = ++refreshNumber;
    updateBest(round);
    const waiting = readBest(round)?.pending && openForSubmission(round);
    feedback.textContent = waiting ? '저장한 기록을 등록하는 중이에요.' : '';
    const connected = waiting ? await sync(round) : true;
    if (current !== refreshNumber) return;
    feedback.textContent = connected ? '' : '기록은 이 브라우저에 보관했어요. 연결되면 다시 등록합니다.';
    const query = new URLSearchParams({ orderBy: '"time"', limitToFirst: '100' });
    try {
      const response = await request(`${boardFor(round)}.json?${query}`);
      const rows = Object.entries(await response.json() || {})
        .filter(([, run]) => validRun(run, round)).sort((a, b) => a[1].time - b[1].time);
      if (current !== refreshNumber) return;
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
      empty.textContent = round.week === getOfficialRound().week ? '이번 주 첫 기록에 도전해 보세요.' : '이 주차에 등록된 기록이 없어요.';
    } catch {
      if (current !== refreshNumber) return;
      table.hidden = true;
      empty.hidden = false;
      empty.textContent = '순위표에 연결하지 못했어요. 새로고침을 눌러 주세요.';
    }
  }

  function display(round) {
    displayedRound = round;
    byId('official-rules').textContent = `${courseName(round.course)} · Model 3 · ${officialEvent.laps}랩 · 주행 보정 끔`;
    byId('official-week').textContent = `${round.week + 1}주차 · ${weekDate.format(round.start)}–${weekDate.format(round.end - 1)} (한국 시간)`;
    form.hidden = round.week !== getOfficialRound().week;
    table.hidden = true;
    empty.hidden = false;
    empty.textContent = '순위표를 불러오는 중이에요.';
    refresh();
  }

  function open(round, current) {
    followCurrent = current;
    nickname.value = read(nicknameKey) || readBest(round)?.nickname || read('jp-apex-circuit-nickname') || '';
    dialog.showModal();
    display(round);
  }

  function updateSchedule() {
    const round = getOfficialRound();
    byId('official-course').textContent = courseName(round.course);
    if (dialog.open && displayedRound?.week !== round.week) {
      if (followCurrent) display(round);
      else form.hidden = true;
    }
  }

  function syncRecent() {
    const current = getOfficialRound();
    if (readBest(current)?.pending) sync(current);
    if (current.week && Date.now() < current.start + officialSubmissionGrace) {
      const previous = getOfficialRound(current.start - 1);
      if (readBest(previous)?.pending) sync(previous);
    }
  }

  byId('official-ranking-open').addEventListener('click', () => open(getOfficialRound(), true));
  byId('official-result-board').addEventListener('click', () => open(getResultRound() || getOfficialRound(), false));
  byId('official-refresh').addEventListener('click', refresh);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = nickname.value.trim();
    if (!validName(name)) {
      nickname.setCustomValidity('한글, 영문, 숫자, 공백, 점, 밑줄, 하이픈으로 1~12글자를 입력해 주세요.');
      nickname.reportValidity();
      return;
    }
    const round = getOfficialRound();
    if (round.week !== displayedRound.week) {
      display(round);
      return;
    }
    save(nicknameKey, name);
    dialog.close();
    onStart(name, round);
  });
  nickname.addEventListener('input', () => nickname.setCustomValidity(''));
  window.addEventListener('online', () => {
    syncRecent();
    if (dialog.open) refresh();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateSchedule();
  });
  setInterval(updateSchedule, 30000);
  updateSchedule();
  syncRecent();

  return async function record(round, race, name, show) {
    const [lap1, end] = race.lapEnds.map(seconds => Math.floor(seconds * 100 + 1e-6));
    const run = { nickname: name, model: race.cars[0].vehicleId, time: end, lap1, lap2: end - lap1, week: round.week };
    if (!race.finished || !validRun(run, round)) {
      show('공식 기록을 등록할 수 없어요.', readBest(round));
      return;
    }
    const improved = await transaction(round, () => {
      const previous = readBest(round);
      if (previous && previous.time <= run.time) return false;
      store(round, { ...run, pending: true });
      return true;
    });
    show(improved ? '새 개인 최고 기록 등록 중…' : '내 최고 기록을 유지했어요.', readBest(round));
    const connected = await sync(round);
    const best = readBest(round);
    const message = !canPublish ? '테스트 기록을 이 브라우저에 저장했어요.' :
      !openForSubmission(round) && best?.pending ? '이 주차는 등록이 마감됐어요. 기록을 이 기기에 저장했어요.' :
      !connected ? '기록을 보관했어요. 연결되면 자동 등록합니다.' :
      improved && best?.time === run.time ? '공식 랭킹에 새 개인 최고 기록을 등록했어요.' :
        '내 최고 기록을 유지했어요.';
    show(message, best);
    if (dialog.open) refresh();
  };
}
