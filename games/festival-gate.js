// 2026-12-24 축제 전용 비밀번호 문. 이 시간에만 켜지고, 끝나면 두 게임은 원래대로 돌아간다.
// 대상: APEX 공식 랭킹전, 와르르 표적 10발. 비밀번호 한 번에 두 번 도전한다.
// 공개 저장소라 비밀번호 원문은 적지 않는다. 화면에서 막는 문이며 서버 규칙은 그대로다.
(() => {
  const OPEN = Date.parse('2026-12-24T00:00:00+09:00');
  const CLOSE = Date.parse('2026-12-24T12:30:00+09:00');
  const TRIES = 2;
  const SALT = 'jp-festival-20261224:';
  const HASH = 'b74495beffee4018468890c71dc11e41f141beabfde079942d1e9e98bec1aca1';
  const game = document.currentScript.dataset.game;
  const key = `jp-festival-20261224-${game}`;
  const live = () => Date.now() >= OPEN && Date.now() < CLOSE;

  let memory = 0;
  const left = () => {
    try { return Number(sessionStorage.getItem(key)) || 0; } catch { return memory; }
  };
  const setLeft = count => {
    memory = count;
    try { sessionStorage.setItem(key, count); } catch { /* 저장이 막힌 브라우저는 새로고침 전까지만 기억한다. */ }
  };

  let dialog, input, message, onPass, toast, toastTimer;
  let passing = false, lastTake = -Infinity;

  function build() {
    const style = document.createElement('style');
    style.textContent = `
      .festival-gate { box-sizing:border-box; width:min(360px,calc(100% - 32px)); margin:auto; padding:22px; border:1px solid #59636e; border-radius:12px; background:#17202b; color:#f6f1e6; font-family:inherit; text-align:center; }
      .festival-gate::backdrop { background:#060a10cc; }
      .festival-gate h2 { margin:0 0 6px; font-size:22px; color:#fff; }
      .festival-gate p { margin:0 0 14px; font-size:15px; line-height:1.5; color:#ccd5dc; }
      .festival-gate input { box-sizing:border-box; width:100%; height:52px; border:1px solid #7a8590; border-radius:8px; background:#0c1219; color:#fff; font-size:26px; letter-spacing:.3em; text-align:center; -webkit-text-security:disc; }
      .festival-gate input:focus-visible, .festival-gate button:focus-visible { outline:3px solid #ffda67; outline-offset:2px; }
      .festival-gate [role=alert] { min-height:1.5em; margin:8px 0; color:#ffb4a4; }
      .festival-gate div { display:grid; grid-template-columns:1fr 2fr; gap:8px; }
      .festival-gate button { min-height:48px; border:1px solid #7a8590; border-radius:8px; background:none; color:#f6f1e6; font:inherit; font-size:17px; cursor:pointer; }
      .festival-gate button[type=submit] { border-color:#f4b640; background:#f4b640; color:#201a0e; font-weight:800; }
      .festival-toast { position:fixed; z-index:9999; left:50%; bottom:22%; transform:translateX(-50%); padding:9px 18px; border-radius:99px; background:#10161ee8; color:#ffda67; font-size:18px; font-weight:800; pointer-events:none; white-space:nowrap; }
      .festival-toast[hidden] { display:none; }`;
    document.head.append(style);
    dialog = document.createElement('dialog');
    dialog.className = 'festival-gate';
    dialog.setAttribute('aria-labelledby', 'festival-title');
    dialog.innerHTML = `<form><h2 id="festival-title">축제 도전</h2>
      <p>진행 요원이 비밀번호를 입력하면<br>${TRIES}번 도전할 수 있어요.</p>
      <input type="text" name="festival-code" inputmode="numeric" maxlength="12" autocomplete="off" spellcheck="false" aria-label="진행 요원 비밀번호">
      <p role="alert"></p>
      <div><button type="button">닫기</button><button type="submit">확인</button></div></form>`;
    document.body.append(dialog);
    input = dialog.querySelector('input');
    message = dialog.querySelector('[role=alert]');
    dialog.querySelector('button[type=button]').addEventListener('click', () => dialog.close());
    // 숫자를 치는 동안 게임 단축키가 함께 눌리지 않게 한다.
    for (const type of ['keydown', 'keyup']) dialog.addEventListener(type, event => event.stopPropagation());
    input.addEventListener('input', () => { message.textContent = ''; });
    dialog.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault();
      const bytes = new TextEncoder().encode(SALT + input.value.trim());
      const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
        .map(byte => byte.toString(16).padStart(2, '0')).join('');
      if (!dialog.open) return;
      if (digest !== HASH) {
        input.value = '';
        message.textContent = '비밀번호가 맞지 않아요.';
        input.focus();
        return;
      }
      setLeft(TRIES);
      dialog.close();
      onPass();
    });
    toast = document.createElement('div');
    toast.className = 'festival-toast';
    toast.setAttribute('role', 'status');
    toast.hidden = true;
    document.body.append(toast);
  }

  function ask(next) {
    if (!dialog) build();
    if (dialog.open) return;
    onPass = next;
    input.value = '';
    message.textContent = '';
    dialog.showModal();
    input.focus();
  }

  function take() {
    if (!dialog) build();
    const rest = left() - 1;
    setLeft(rest);
    lastTake = performance.now();
    toast.textContent = `축제 도전 ${TRIES - rest} / ${TRIES}`;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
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
  function spend(event, next) {
    if (performance.now() - lastTake < 700) block(event); // 두 번 눌려 도전이 두 번 깎이는 것을 막는다.
    else if (left() > 0) take();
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
        if (entry && left() < 1) {
          block(event);
          ask(() => { press(entry); newDriver(); });
        } else if (official() && event.target.closest('#retry, #play-again')) {
          // 다음 도전자는 별명을 새로 적고 출발한다.
          spend(event, () => { press(byId('official-result-board')); newDriver(); });
        }
      }, true);
      window.addEventListener('submit', event => {
        if (!live() || event.target.id !== 'official-start-form') return;
        // 게임이 받지 않는 별명이면 출발하지 않으므로 도전도 쓰지 않는다.
        if (left() > 0 && !/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/.test(byId('official-nickname').value.trim())) return;
        spend(event, newDriver);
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
    },
    warureu() {
      window.addEventListener('click', event => {
        if (passing || !live() || !(event.target instanceof Element)) return;
        const button = event.target.closest('.target-entry, .target-mode:not([data-ladder]) [data-action=retry]');
        if (!button) return;
        spend(event, () => {
          // 앞사람 별명으로 순위에 올라가지 않게 비운다.
          try { localStorage.removeItem('jpml.warureu.target.nickname.v1'); } catch { /* 저장이 막힌 브라우저 */ }
          take();
          press(button);
        });
      }, true);
    }
  };
  if (Date.now() < CLOSE) handlers[game]?.();
})();
