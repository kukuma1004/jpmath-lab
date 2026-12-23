// 2026-12-24 축제 전용 비밀번호 문과 순위 기록. 이 시간에만 켜지고, 끝나면 두 게임은 원래대로 돌아간다.
// 대상: APEX 공식 랭킹전, 와르르 표적 10발. 비밀번호 한 번이 한 사람이며 두 번 도전한다.
// 기록은 이 기기에만 저장하고 festival-rank.html이 보여 준다.
// 공개 저장소라 비밀번호 원문은 적지 않는다. 화면에서 막는 문이며 서버 규칙은 그대로다.
(() => {
  const OPEN = Date.parse('2026-12-24T00:00:00+09:00');
  const CLOSE = Date.parse('2026-12-24T12:30:00+09:00');
  const TRIES = 2;
  const SALT = 'jp-festival-20261224:';
  const HASH = 'b74495beffee4018468890c71dc11e41f141beabfde079942d1e9e98bec1aca1';
  const NAME = /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/;
  const game = document.currentScript.dataset.game;
  const live = () => Date.now() >= OPEN && Date.now() < CLOSE;

  const boardKey = name => `jp-festival-20261224-board-${name}`;
  const readBoard = name => {
    try {
      const rows = JSON.parse(localStorage.getItem(boardKey(name)));
      return Array.isArray(rows) ? rows : [];
    } catch { return []; }
  };
  const writeBoard = (name, rows) => {
    try { localStorage.setItem(boardKey(name), JSON.stringify(rows)); return true; } catch { return false; }
  };
  // APEX는 짧은 시간, 와르르는 높은 점수가 앞선다. 와르르 동점은 중앙 명중 횟수로 가른다.
  const better = {
    apex: (a, b) => a.value - b.value,
    warureu: (a, b) => b.value - a.value || b.centers - a.centers
  };
  function ranked(name) {
    const compare = better[name];
    const rows = readBoard(name).map(row => ({ ...row, best: row.tries.filter(Boolean).sort(compare)[0] || null }));
    const done = rows.filter(row => row.best).sort((a, b) => compare(a.best, b.best));
    done.forEach((row, index) => {
      row.place = index && !compare(done[index - 1].best, row.best) ? done[index - 1].place : index + 1;
    });
    return [...done, ...rows.filter(row => !row.best)];
  }
  async function check(code) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + code.trim()));
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('') === HASH;
  }
  window.jpFestival = { TRIES, readBoard, writeBoard, ranked, check };
  if (!['apex', 'warureu'].includes(game)) return;

  // 지금 도전자: { id, name, left }. 새로고침해도 이어지도록 탭에 저장한다.
  const playerKey = `jp-festival-20261224-${game}`;
  let player = null;
  try { player = JSON.parse(sessionStorage.getItem(playerKey)); } catch { /* 새 도전자로 시작한다. */ }
  const left = () => player?.left || 0;
  const savePlayer = () => {
    try { sessionStorage.setItem(playerKey, JSON.stringify(player)); } catch { /* 새로고침 전까지만 기억한다. */ }
  };

  let dialog, message, onPass, onResume, toast, toastTimer;
  let passing = false, running = false, lastTake = -Infinity;
  const field = name => dialog.querySelector(`[name=${name}]`);

  function build() {
    const style = document.createElement('style');
    style.textContent = `
      .festival-gate { box-sizing:border-box; width:min(360px,calc(100% - 32px)); max-height:calc(100dvh - 16px); overflow:auto; margin:auto; padding:20px; border:1px solid #59636e; border-radius:12px; background:#17202b; color:#f6f1e6; font-family:inherit; text-align:center; }
      .festival-gate::backdrop { background:#060a10cc; }
      .festival-gate h2 { margin:0 0 6px; font-size:22px; color:#fff; }
      .festival-gate p { margin:0 0 12px; font-size:15px; line-height:1.5; color:#ccd5dc; }
      .festival-gate label { display:block; margin:0 0 10px; text-align:left; font-size:14px; color:#ccd5dc; }
      .festival-gate input { box-sizing:border-box; width:100%; height:48px; margin-top:4px; padding:0 12px; border:1px solid #7a8590; border-radius:8px; background:#0c1219; color:#fff; font:inherit; font-size:20px; }
      .festival-gate [name=code] { letter-spacing:.3em; -webkit-text-security:disc; }
      .festival-gate :is(input,button,a):focus-visible { outline:3px solid #ffda67; outline-offset:2px; }
      .festival-gate [role=alert] { min-height:1.5em; margin:4px 0; color:#ffb4a4; }
      .festival-gate div { display:grid; grid-template-columns:1fr 2fr; gap:8px; }
      .festival-gate button { min-height:46px; border:1px solid #7a8590; border-radius:8px; background:none; color:#f6f1e6; font:inherit; font-size:17px; cursor:pointer; }
      .festival-gate button.main { border-color:#f4b640; background:#f4b640; color:#201a0e; font-weight:800; }
      .festival-gate section { display:grid; gap:8px; }
      .festival-gate [hidden] { display:none; }
      .festival-gate a { display:inline-block; margin-top:14px; padding:4px; color:#ffda67; font-size:15px; }
      .festival-toast { position:fixed; z-index:9999; left:50%; bottom:22%; transform:translateX(-50%); padding:9px 18px; border-radius:99px; background:#10161ee8; color:#ffda67; font-size:18px; font-weight:800; pointer-events:none; white-space:nowrap; }
      .festival-toast[hidden] { display:none; }`;
    document.head.append(style);
    dialog = document.createElement('dialog');
    dialog.className = 'festival-gate';
    dialog.setAttribute('aria-labelledby', 'festival-title');
    dialog.innerHTML = `<h2 id="festival-title">축제 도전</h2>
      <section><p></p>
        <button type="button" class="main" data-do="resume">이어서 하기</button>
        <button type="button" data-do="next">다음 사람 (비밀번호)</button>
        <button type="button" data-do="close">닫기</button>
      </section>
      <form><p>한 사람이 ${TRIES}번 도전할 수 있어요.</p>
        ${game === 'warureu' ? '<label>도전자 별명<input type="text" name="player" maxlength="12" autocomplete="off" spellcheck="false" placeholder="1~12자"></label>' : ''}
        <label>진행 요원 비밀번호<input type="text" name="code" inputmode="numeric" maxlength="12" autocomplete="off" spellcheck="false"></label>
        <p role="alert"></p>
        <div><button type="button" data-do="close">닫기</button><button type="submit" class="main">확인</button></div>
      </form>
      <a href="../festival-rank.html" target="_blank" rel="noopener">축제 순위 보기</a>`;
    document.body.append(dialog);
    message = dialog.querySelector('[role=alert]');
    dialog.addEventListener('click', event => {
      const action = event.target.closest('[data-do]')?.dataset.do;
      if (action === 'close') dialog.close();
      if (action === 'next') showForm();
      if (action === 'resume') { dialog.close(); onResume(); }
    });
    // 글자를 치는 동안 게임 단축키가 함께 눌리지 않게 한다.
    for (const type of ['keydown', 'keyup']) dialog.addEventListener(type, event => event.stopPropagation());
    dialog.addEventListener('input', () => { message.textContent = ''; });
    dialog.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault();
      const name = field('player')?.value.trim() ?? '';
      if (field('player') && !NAME.test(name)) {
        message.textContent = '별명을 한글·영문·숫자로 1~12자 적어 주세요.';
        field('player').focus();
        return;
      }
      const right = await check(field('code').value);
      if (!dialog.open) return;
      if (!right) {
        field('code').value = '';
        message.textContent = '비밀번호가 맞지 않아요.';
        field('code').focus();
        return;
      }
      player = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, left: TRIES };
      savePlayer();
      dialog.close();
      onPass();
    });
    toast = document.createElement('div');
    toast.className = 'festival-toast';
    toast.setAttribute('role', 'status');
    toast.hidden = true;
    document.body.append(toast);
  }

  function showForm() {
    dialog.querySelector('section').hidden = true;
    dialog.querySelector('form').hidden = false;
    dialog.querySelector('form').reset();
    message.textContent = '';
    dialog.querySelector('input').focus();
  }

  // resume이 있고 도전이 남았으면 같은 사람인지 먼저 묻는다.
  function ask(pass, resume) {
    if (!dialog) build();
    if (dialog.open) return;
    onPass = pass;
    onResume = resume;
    dialog.showModal();
    if (!resume || left() < 1) return showForm();
    dialog.querySelector('form').hidden = true;
    dialog.querySelector('section').hidden = false;
    dialog.querySelector('section p').textContent = `${player.name ? player.name + ' 님, ' : ''}남은 도전 ${left()}번`;
    dialog.querySelector('[data-do=resume]').focus();
  }

  function notify(text, duration) {
    if (!dialog) build();
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, duration);
  }

  function take(name = player.name) {
    player.name = name;
    player.left--;
    savePlayer();
    lastTake = performance.now();
    running = true;
    const rows = readBoard(game);
    let row = rows.find(item => item.id === player.id);
    if (!row) rows.push(row = { id: player.id, at: Date.now(), tries: [] });
    row.name = name;
    row.tries.push(null); // 끝까지 마치면 record가 채운다.
    writeBoard(game, rows);
    notify(`축제 도전 ${TRIES - player.left} / ${TRIES}`, 2600);
  }

  function record(result) {
    running = false;
    const rows = readBoard(game);
    const row = rows.find(item => item.id === player.id);
    if (row) row.tries[row.tries.length - 1] = result;
    const saved = !!row && writeBoard(game, rows);
    const place = ranked(game).find(item => item.id === player.id)?.place;
    notify(saved ? `기록 저장 · 지금 축제 ${place}위` : '기록을 저장하지 못했어요. 점수를 적어 주세요.', 5000);
  }

  function block(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function press(button) {
    passing = true;
    try { button.click(); } finally { passing = false; }
  }

  // 도전 한 번을 쓰는 단추. 남은 도전이 없으면 비밀번호를 받은 뒤 next로 이어 간다.
  function spend(event, next, name) {
    if (performance.now() - lastTake < 700) block(event); // 두 번 눌려 도전이 두 번 깎이는 것을 막는다.
    else if (left() > 0) take(name);
    else {
      block(event);
      ask(next);
    }
  }

  const handlers = {
    apex() {
      const byId = id => document.getElementById(id);
      const official = () => document.body.dataset.mode === 'official';
      const newDriver = () => {
        byId('official-nickname').value = '';
        byId('official-nickname').focus();
      };
      window.addEventListener('click', event => {
        if (passing || !live() || !(event.target instanceof Element)) return;
        const entry = event.target.closest('#official-ranking-open, #practice-official');
        if (entry) {
          block(event);
          ask(() => { press(entry); newDriver(); }, () => press(entry));
        } else if (official() && event.target.closest('#retry, #play-again')) {
          // 다음 도전자는 별명을 새로 적고 출발한다.
          spend(event, () => { press(byId('official-result-board')); newDriver(); });
        }
      }, true);
      window.addEventListener('submit', event => {
        if (!live() || event.target.id !== 'official-start-form') return;
        const name = byId('official-nickname').value.trim();
        // 게임이 받지 않는 별명이면 출발하지 않으므로 도전도 쓰지 않는다.
        if (left() > 0 && !NAME.test(name)) return;
        spend(event, newDriver, name);
      }, true);
      window.addEventListener('keydown', event => {
        if (!live() || !official() || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.code !== 'KeyR' && !['r', 'R', 'ㄱ', 'ㄲ'].includes(event.key)) return;
        if (event.target instanceof Element && event.target.closest('input, textarea, select')) return;
        // 달리는 중에 R을 잘못 눌러 도전을 잃지 않게 한다. 멈춤·결과 화면에서는 단추와 같다.
        block(event);
        if (event.repeat || document.querySelector('dialog[open]')) return;
        const state = document.body.dataset.state;
        if (state === 'paused') byId('retry').click();
        else if (state === 'results') byId('play-again').click();
      }, true);
      new MutationObserver(() => {
        if (!running) return;
        const { state, mode } = document.body.dataset;
        if (['countdown', 'racing', 'results'].includes(state) && mode !== 'official') running = false;
        if (!running || state !== 'results') return;
        const text = byId('result-time').textContent;
        const time = /^(\d+):(\d+)\.(\d\d)$/.exec(text);
        if (time) record({ value: (time[1] * 60 + Number(time[2])) * 100 + Number(time[3]), text });
      }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['data-state'] });
    },
    warureu() {
      const range = '.target-mode:not([data-ladder])';
      window.addEventListener('click', event => {
        if (passing || !live() || !(event.target instanceof Element)) return;
        const button = event.target.closest(`.target-entry, ${range} [data-action=retry]`);
        if (!button) return;
        const enter = () => { take(); press(button); };
        const pass = () => {
          // 온라인 순위에 등록할 때도 앞사람 별명이 남지 않게 한다.
          try { localStorage.setItem('jpml.warureu.target.nickname.v1', player.name); } catch { /* 저장이 막힌 브라우저 */ }
          enter();
        };
        if (button.matches('.target-entry')) {
          block(event);
          ask(pass, enter);
        } else spend(event, pass);
      }, true);
      new MutationObserver(() => {
        if (!running) return;
        const finish = document.querySelector(`${range} .target-finish:not([hidden])`);
        if (!finish) return;
        const text = finish.querySelector('[data-total]').textContent.split('/')[0].trim();
        const centers = /중앙 명중 (\d+)발/.exec(finish.querySelector('[data-best]').textContent);
        record({ value: Number(text.replace(/,/g, '')), centers: Number(centers?.[1] || 0), text: text + '점' });
      }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }
  };
  if (Date.now() < CLOSE) handlers[game]();
})();
