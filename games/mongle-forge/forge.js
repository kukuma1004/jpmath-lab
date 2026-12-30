'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const number = new Intl.NumberFormat('ko-KR');
  const percent = value => (value / 100).toLocaleString('ko-KR', { maximumFractionDigits: 2 }) + '%';
  const asset = name => 'assets/' + (name === 'sword-32' ? 'sword-32-appraisal' : name) + '.webp';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const room = $('weapon-stage');
  const button = $('strengthen');
  const specialButton = $('special-strengthen');
  const book = $('book');
  const wide = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1), (orientation: landscape) and (max-height: 520px)');
  const labels = { success: '강화 성공', reset: '+0 초기화', shatter: '검 파괴', reforge: '새 검 제작', enchant: '특수 강화 성공', 'enchant-fail': '특수 강화 실패', protected: '보호권 발동', protection: '보호권 구매', sell: '무기 판매', reroll: '효과 리롤' };
  const effectColors = { cinder: '#ff9a72', solar: '#ffc861', astral: '#ffe59a', verdant: '#a7f1b4', frost: '#a7efff', storm: '#b4c0ff', lunar: '#dfbcff' };
  const themeNames = { ember: '붉은', azure: '푸른', violet: '보랏빛', dawn: '새벽빛' };
  const brokenPose = { lay: true, angle: -31, cx: .5, cy: .5, length: 1.08, thick: .26, bias: 0, top: .2, bottom: .8 };
  let state = Forge.restore(null);
  let storageOkay = true;
  let busy = false;
  let veil = false; // 결과가 드러나기 전에는 화면의 단계·확률을 바꾸지 않는다.
  let wardrobe, ranking, saleToken, renderedOffers, updater, automatic, craft, stage;
  let lastHistory = '', shownEffects = null, shownCraft = '', shownTheme = '';
  let outcomeTimer, noticeTimer, levelTimer;
  let updatePending = false;
  let combo = 0, held = null, charging = false, queued = null, ripeTimer;
  const duelOpen = () => $('boss-duel').open;
  const dialogOpen = () => duelOpen() || book.open || $('ranking').open || $('sale-dialog').open;
  const themeOf = best => best >= 100n ? 'dawn' : best >= 60n ? 'violet' : best >= 30n ? 'azure' : 'ember';

  function fmt(value) {
    const digits = value.toString();
    if (digits.length <= 12) return number.format(value);
    return digits[0] + '.' + digits.slice(1, 3) + 'e' + (digits.length - 1);
  }

  function level(value) {
    return '+' + fmt(value);
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function loadStored() {
    if (!storageOkay) return { next: state, reset: false };
    try {
      const current = localStorage.getItem(Forge.saveKey);
      const previous = current === null ? localStorage.getItem(Forge.trialSaveKey) ?? localStorage.getItem(Forge.reserveSaveKey) ?? localStorage.getItem(Forge.legendsSaveKey) ?? localStorage.getItem(Forge.wardrobeSaveKey) ?? localStorage.getItem(Forge.previousSaveKey) ?? localStorage.getItem(Forge.magicSaveKey) ?? localStorage.getItem(Forge.storageSaveKey) ?? localStorage.getItem(Forge.riskSaveKey) ?? localStorage.getItem(Forge.rainbowSaveKey) ?? localStorage.getItem(Forge.marketSaveKey) ?? localStorage.getItem(Forge.olderSaveKey) : null;
      const original = current ?? previous;
      const raw = original ? JSON.parse(original) : null;
      const next = Forge.loadSeason(raw);
      // A delayed autosave must not undo a completed purchase, action or grant.
      if (raw?.season === Forge.seasonId &&
          (['generation', 'attempts', 'shattered', 'protectionUses', 'bestLevel'].some(key => next[key] < state[key]) ||
           Number.isFinite(raw.lastAt) && raw.lastAt < state.lastAt ||
           next.duel.spentTokens < state.duel.spentTokens ||
           state.duel.flawless && !next.duel.flawless ||
           state.duel.bestMs !== null && (next.duel.bestMs === null || state.duel.bestMs < next.duel.bestMs) ||
           Object.keys(state.creditReceipts).some(id => !next.creditReceipts[id]))) {
        return { next: state, reset: false, stale: true };
      }
      return { next, reset: previous !== null || (!!raw && raw.season !== Forge.seasonId) || localStorage.getItem(Forge.legacySaveKey) !== null };
    } catch {
      storageOkay = false;
      return { next: state, reset: false };
    }
  }

  function persist(next, reset) {
    try {
      const saved = Forge.serialize(next);
      localStorage.setItem(Forge.saveKey, saved);
      if (localStorage.getItem(Forge.saveKey) !== saved) throw new Error('저장 결과를 확인하지 못했어요.');
      if (reset) {
        localStorage.removeItem(Forge.legacySaveKey);
        localStorage.removeItem(Forge.legendsSaveKey);
        localStorage.removeItem(Forge.wardrobeSaveKey);
        localStorage.removeItem(Forge.previousSaveKey);
        localStorage.removeItem(Forge.magicSaveKey);
        localStorage.removeItem(Forge.storageSaveKey);
        localStorage.removeItem(Forge.riskSaveKey);
        localStorage.removeItem(Forge.rainbowSaveKey);
        localStorage.removeItem(Forge.marketSaveKey);
        localStorage.removeItem(Forge.olderSaveKey);
        localStorage.removeItem(Forge.backupKey);
      }
    } catch {
      storageOkay = false;
    }
    $('storage-status').textContent = storageOkay ? '이 브라우저에 자동 저장돼요.' : '브라우저 저장 공간을 사용할 수 없어요. 현재 탭에서 플레이할 수 있어요.';
  }

  async function transaction(action) {
    const update = () => {
      const { next, reset } = loadStored();
      Forge.collectPassive(next);
      const event = action?.(next);
      persist(next, reset);
      state = next;
      if (!duelOpen()) render();
      ranking?.changed();
      return event;
    };
    return navigator.locks ? navigator.locks.request(Forge.saveKey, update) : update();
  }

  function renderWeapon() {
    const form = Forge.formAt(state.level);
    const display = Forge.appearanceAt(state.appearance, state.level);
    const { effects, numerator, denominator, levelTenths, base, value, magic, magicBonus } = Forge.appraisal(state);
    const rewards = Forge.duelRewards(state);
    const name = state.sold ? '무기 판매 완료' : state.broken ? '깨진 검' : display.name;
    const theme = themeOf(state.bestLevel);
    if (theme !== shownTheme) {
      if (shownTheme) notice('화로에 ' + themeNames[theme] + ' 불이 붙었어요');
      shownTheme = theme;
      room.dataset.theme = theme;
    }
    stage.setTheme(theme);
    stage.setWeapon({
      src: asset(state.broken ? 'broken-sword' : 'sword-' + display.level),
      pose: state.broken ? brokenPose : ForgePose.of(display.level), color: display.color, broken: state.broken, hidden: state.sold,
      effects: effects.map(effect => ({ id: effect.id, mark: effect.mark, color: effectColors[effect.id] })),
      magic: magic && { id: magic.id, color: magic.color }, aura: rewards.aura,
    });
    stage.preload(asset('sword-' + Forge.formAt(form.next).level));
    room.style.setProperty('--spark', display.color);
    room.dataset.broken = String(state.broken);
    $('weapon-name').textContent = name;
    $('weapon-name').title = [display.name, display.owner, display.release, display.variant].filter(Boolean).join(' · ');
    $('sword-value').hidden = state.broken;
    $('sword-value').replaceChildren(node('small', '', '감정가'), node('strong', '', fmt(value) + ' G'));
    $('sword-value').title = number.format(value) + ' G';
    $('value-formula').textContent = state.broken ? '' : '감정가 = 기본 ' + fmt(base) + effects.map(entry => ' × ' + Number(entry.tenths) / 10).join('') + (magic ? ' + 고유 마법 ' + fmt(magicBonus) : '') + ' (강화 배율 ×' + fmt(levelTenths / 10n) + (levelTenths % 10n ? '.' + levelTenths % 10n : '') + ' 포함)';
    $('magic-tag').hidden = state.broken || !effects.length;
    $('magic-tag').replaceChildren(...effects.map(effect => { const mark = node('i', '', effect.mark); mark.style.color = effectColors[effect.id]; mark.title = effect.name; return mark; }), ...(effects.length > 1 ? [effects.length + '중 각인'] : ['각인']));
    $('magic-tag').setAttribute('aria-label', '각인 ' + effects.map(entry => entry.name).join(', '));
    $('magic-chip').hidden = !magic;
    $('magic-chip').textContent = magic ? magic.mark + ' ' + magic.name + ' · 제' + fmt(magic.rank) + '마력' : '';
    $('magic-chip').title = magic ? magic.title + ' · ' + magic.detail : '';
    $('magic-chip').style.setProperty('--bound', magic?.color ?? '#d9ba78');
    $('title-chip').hidden = !rewards.flawless;
    $('bound-hint').textContent = magic ? magic.name + ' 마법이 이 검에 깃들어 있어요. 강화할수록 마력과 가치가 자라요.' : '100강부터는 강화에 성공할 때 아주 드물게 고유 마법이 깃들어요.';
    const multiplier = (Number(numerator) / Number(denominator)).toLocaleString('ko-KR', { maximumFractionDigits: 3 });
    $('enchantment-card').hidden = state.broken;
    $('magic-slots').textContent = effects.length + ' / ' + Forge.enchantmentLimit;
    $('magic-multiplier').textContent = '가치 ×' + multiplier;
    $('dock-engrave').textContent = state.broken ? '' : effects.length + '/' + Forge.enchantmentLimit;
    const effectSignature = state.enchantments.join(',');
    if (effectSignature !== shownEffects) {
      shownEffects = effectSignature;
      $('magic-effects').replaceChildren(...Array.from({ length: Forge.enchantmentLimit }, (_, index) => {
        const effect = effects[index];
        const slot = node('li', 'magic-slot' + (effect ? '' : ' empty'));
        if (effect) {
          slot.dataset.enchantment = effect.id;
          slot.title = effect.name + ' · ' + effect.rank + ' · 가치 ×' + Number(effect.tenths) / 10;
          slot.append(node('span', 'slot-mark', effect.mark), node('span', '', effect.name), node('small', '', '×' + Number(effect.tenths) / 10));
        } else slot.textContent = '빈 자리';
        return slot;
      }));
      const totalWeight = Forge.enchantments.reduce((total, entry) => total + entry.weight, 0);
      const reroll = effects.length === Forge.enchantmentLimit;
      $('special-pool').replaceChildren(...Forge.enchantments.map(effect => {
        const owned = state.enchantments.filter(id => id === effect.id).length;
        const chance = reroll ? effects.reduce((total, current) => total + (current.id === effect.id ? 0 : effect.weight / (totalWeight - current.weight)) / effects.length, 0) : effect.weight / totalWeight;
        const item = node('li', ''), mark = node('i', '', effect.mark);
        mark.style.color = effectColors[effect.id];
        item.append(mark, node('span', '', effect.name + (owned ? ' (보유 ' + owned + ')' : '')), node('small', '', effect.rank), node('b', '', '×' + Number(effect.tenths) / 10), node('em', '', (chance * 100).toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '%'));
        return item;
      }));
    }
    if (!levelTimer) $('level').textContent = state.sold ? '판매 완료' : state.broken ? '파괴' : level(state.level);
    $('best').textContent = level(state.bestLevel);
    $('best').title = '+' + state.bestLevel;
    const nextForm = Forge.formAt(form.next);
    $('next-form').textContent = state.broken || state.appearance !== 'auto' ? '' : ' · ' + level(form.next) + ' ' + nextForm.name + (nextForm.awakening > 0n ? ' 각성 ' + fmt(nextForm.awakening) : '');
    $('book-count').textContent = Forge.forms.filter(entry => entry.level <= state.bestLevel).length + '/' + Forge.forms.length;
    const run = craft.get().run;
    const lucky = !state.broken && run && run.level === state.level.toString() && run.generation === state.generation.toString() && state.level >= 4n && run.log < -.02;
    $('luck').hidden = !lucky;
    if (lucky) $('luck').textContent = '안 떨어지고 여기까지 올 확률 ' + ForgeCraft.chance(run.log);
  }

  function renderControls() {
    const offer = Forge.preview(state);
    const rate = Forge.income(state);
    const capacity = Forge.passiveCapacity(state);
    const full = state.shards >= capacity;
    const affordable = state.shards >= offer.cost;
    const special = Forge.enchantPreview(state);
    const protection = Forge.protectionOffer(state);
    const rewards = Forge.duelRewards(state);
    renderedOffers = { normal: offer, special, protection };
    $('open-duel').disabled = updatePending || state.broken || state.sold;
    $('open-duel').title = state.broken || state.sold ? '새 검을 제작하면 도전할 수 있어요.' : '';
    $('duel-entry-rewards').textContent = rewards.tokens ? '증표 ' + rewards.tokens : rewards.bestMs !== null ? (rewards.bestMs / 1000).toFixed(1) + '초' : '보스';
    // 별철
    $('wallet').textContent = fmt(state.shards);
    $('wallet').title = state.shards.toString();
    $('income').textContent = full ? '가득 참' : '+' + fmt(rate) + '/초';
    $('smelter').dataset.full = String(full);
    $('income-rate').textContent = full ? '가득 참 · 제련 멈춤' : '+' + fmt(rate) + ' /초';
    const parts = Forge.incomeBreakdown(state);
    $('income-breakdown').textContent = '기본 ' + fmt(parts.base) + ' · 최고 기록 +' + fmt(parts.record) + ' · 현재 검 +' + fmt(parts.current) + (state.rankBonus && rate > Forge.baseIncome(state) ? ' · 랭킹 +' + fmt(Forge.rankReward(state.rankBonus.rank)) : '');
    $('income-capacity').textContent = '한도 ' + fmt(capacity) + ' 별철 · 쉬는 동안에는 최대 8시간까지 모여요.';
    const happy = Forge.discountInfo();
    $('happy-hours').textContent = happy.active ? '지금 모든 비용 50% 할인 · ' + (happy.endHour === 24 ? '자정' : happy.endHour + '시') + '까지' : '매일 07~08시, 12~14시, 21~24시에는 모든 비용이 절반이에요.';
    $('happy-hours').dataset.active = String(happy.active);
    // 강화
    $('probabilities').hidden = state.broken;
    $('broken-copy').hidden = !state.broken || state.sold;
    $('button-label').textContent = state.broken ? '새 검 만들기' : level(offer.target) + ' 강화하기';
    $('attempt-cost').textContent = fmt(offer.cost) + ' 별철' + (offer.discount ? ' · 50% 할인' : '');
    $('attempt-cost').title = '원가 ' + fmt(offer.originalCost) + ' 별철';
    button.disabled = updatePending || !affordable;
    button.dataset.reforge = String(state.broken);
    const guarded = protection.owned;
    $('chance-success').textContent = percent(offer.success);
    $('chance-reset-label').textContent = guarded ? offer.protectionDrop ? '1강 하락' : '단계 유지' : '+0 초기화';
    $('chance-reset').textContent = percent(guarded ? offer.reset + offer.shatter : offer.reset);
    $('chance-shatter').textContent = percent(guarded ? 0 : offer.shatter);
    $('chance-bar').style.gridTemplateColumns = [offer.success, guarded ? offer.reset + offer.shatter : offer.reset, guarded ? 0 : offer.shatter].map(weight => weight + 'fr').join(' ');
    const seconds = affordable ? 0n : (offer.cost - state.shards + rate - 1n) / rate;
    $('waiting').textContent = !affordable ? '별철 ' + wait(seconds) + ' 뒤 · 그동안 검을 두드려 솜씨를 쌓아요' :
      state.broken ? '최고 기록 ' + level(state.bestLevel) + '은 그대로 남아 있어요.' :
      guarded ? '보호권 적용 중 · 실패해도 ' + level(state.level - offer.protectionDrop) + ', 효과 유지' :
      !craft.get().perfect ? '꾹 눌렀다가 고리가 딱 맞을 때 떼면 「완벽」' :
      offer.bonus ? '실패 보정 +' + percent(offer.bonus).replace('%', '%p') + ' 적용 중' :
      offer.success === 10000 ? '이번 단계는 반드시 성공해요.' : '초기화돼도 효과는 남고, 깨지면 모두 사라져요.';
    // 보호권
    $('buy-protection').disabled = !!busy || updatePending || !protection.eligible || protection.owned || state.shards < protection.cost;
    $('protection-label').textContent = protection.owned ? level(protection.target) + (protection.guardian ? ' 수호 보호권 적용 중' : ' 보호권 적용 중') : state.broken ? '강화 보호권' : level(protection.target) + ' 보호권 사기';
    $('protection-price').textContent = protection.owned ? '1장' : protection.eligible ? fmt(protection.cost) + ' 별철' + (protection.discount ? ' · 50%' : '') : state.broken ? '새 검 제작 후' : '확정 성공 단계';
    $('protection-price').title = protection.guardian ? '파수꾼 보상 · 실패할 때만 자동으로 1장 사용' : '원가 ' + fmt(protection.originalCost) + ' 별철';
    $('dock-protect').textContent = protection.owned ? '적용 중' : '';
    $('protection-note').textContent = (protection.guardian ? '수호 보호권은 실패해도 단계와 효과를 그대로 지켜요.' :
      state.level >= 100n ? '실패하면 1강만 떨어지고 효과는 그대로예요. 떨어진 단계는 95%로 되찾아요.' : '실패해도 단계와 효과를 그대로 지켜요. +100부터는 1강 떨어져요.') + ' 실패할 때만 1장 쓰고, 성공하면 남아요.';
    const tickets = Object.keys(state.protections).sort((a, b) => BigInt(a) < BigInt(b) ? -1 : 1);
    $('protection-stock').hidden = tickets.length === 0;
    $('protection-stock').textContent = '보관 중: ' + tickets.slice(0, 6).map(target => '+' + fmt(BigInt(target)) + (state.guardianProtections[target] ? ' 수호권' : ' 도전권')).join(' · ') + (tickets.length > 6 ? ' 외 ' + (tickets.length - 6) + '종' : '');
    $('guardian-exchange').hidden = rewards.bestMs === null;
    $('guardian-token-count').textContent = '파수꾼의 증표 ' + rewards.tokens + '개';
    $('guardian-exchange-note').textContent = rewards.tokens === 0 ? '첫 클리어 증표를 모두 썼어요.' :
      state.broken ? '새 검 제작 후 +101~+110 도전에서 교환할 수 있어요.' :
      protection.target < 101n || protection.target > 110n ? '+101~+110 도전용 보호권에 쓸 수 있어요.' :
      protection.owned ? level(protection.target) + ' 보호권을 이미 가지고 있어요.' :
      '증표 1개 → 수호 보호권 1장 · 실패해도 단계 유지';
    $('exchange-protection').disabled = !!busy || updatePending || !protection.exchange;
    $('exchange-protection').textContent = protection.exchange ? level(protection.target) + ' 수호권 받기' : '수호 보호권 교환';
    // 판매
    $('open-sale').disabled = !!busy || updatePending || state.broken;
    $('sale-price').textContent = state.broken ? '판매할 무기 없음' : '+' + fmt(Forge.saleOffer(state).shards) + ' 별철';
    // 각인
    specialButton.disabled = !!busy || updatePending || state.broken || state.shards < special.cost;
    $('special-label').textContent = special.reroll ? '효과 리롤' : '특수 강화';
    document.querySelector('.special-rules').hidden = state.broken;
    $('special-chance').textContent = state.broken ? '제작 필요' : special.reroll ? '무작위 1개를 확정 변환' : '성공 ' + percent(special.success);
    $('special-cost').textContent = state.broken ? '' : fmt(special.cost) + ' 별철' + (special.discount ? ' · 50%' : '');
    $('special-cost').title = '원가 ' + fmt(special.originalCost) + ' 별철';
    $('special-copy').textContent = special.reroll ? '세 각인 중 하나가 다른 효과로 바뀌어요. 감정가는 오를 수도, 내릴 수도 있어요.' : '실패해도 별철만 쓰고 단계와 효과는 그대로예요.';
    $('special-waiting').hidden = !state.broken && state.shards >= special.cost;
    $('special-waiting').textContent = state.broken ? '새 검을 만들면 다시 각인할 수 있어요.' : state.shards < special.cost ? '별철이 ' + wait((special.cost - state.shards + rate - 1n) / rate) + ' 뒤에 모여요.' : '';
    $('dock-auto').textContent = $('auto-goal').dataset.running === 'true' ? '진행 중' : '';
  }

  function wait(seconds) {
    return seconds < 60n ? fmt(seconds) + '초' : seconds < 3600n ? fmt(seconds / 60n) + '분' + (seconds % 60n && seconds < 600n ? ' ' + seconds % 60n + '초' : '') : fmt(seconds / 3600n) + '시간' + (seconds / 60n % 60n ? ' ' + seconds / 60n % 60n + '분' : '');
  }

  function renderHistory() {
    $('attempts').textContent = fmt(state.attempts);
    $('shattered').textContent = fmt(state.shattered);
    $('protection-uses').textContent = fmt(state.protectionUses);
    const signature = JSON.stringify(state.history);
    if (lastHistory === signature) return;
    lastHistory = signature;
    $('empty-history').hidden = state.history.length > 0;
    $('history').replaceChildren(...state.history.map(entry => {
      const item = node('li', 'history-item ' + entry.kind);
      const from = BigInt(entry.from);
      const target = BigInt(entry.target);
      item.append(
        node('span', 'history-symbol', entry.kind === 'success' || entry.kind === 'enchant' ? '✦' : entry.kind === 'shatter' ? '✕' : '↻'),
        node('strong', '', entry.magicAwakened ? '고유 마법 발현' : labels[entry.kind]),
        node('span', 'history-levels', entry.kind === 'reroll' ? entry.slot + '번 · ' + (Forge.enchantments.find(effect => effect.id === entry.replaced)?.name ?? '이전 효과') + ' → ' + (Forge.enchantments.find(effect => effect.id === entry.enchantment)?.name ?? '새 효과') : entry.kind === 'protected' ? entry.to !== undefined && BigInt(entry.to) < from ? level(from) + ' → ' + level(BigInt(entry.to)) : level(from) + ' 유지' : entry.kind === 'protection' ? level(target) + ' 전용 · ' + (entry.tokenUsed ? '파수꾼의 증표 1개' : fmt(BigInt(entry.amount ?? 0)) + ' 별철') : entry.kind === 'sell' ? '+' + fmt(BigInt(entry.amount ?? 0)) + ' 별철' : entry.kind === 'reforge' ? '새 검 +0' : entry.kind === 'enchant' ?
          (Forge.enchantments.find(effect => effect.id === entry.enchantment)?.name ?? '효과 추가') : entry.kind === 'enchant-fail' ? level(from) + ' · 효과 유지' :
          level(from) + ' → ' + (entry.kind === 'success' ? level(target) : entry.kind === 'shatter' ?
            '파괴' + (entry.lostEffects ? ' · 효과 ' + entry.lostEffects + '개 소멸' : '') : '+0')),
      );
      if (entry.magicAwakened) item.append(node('small', 'history-magic', Forge.magics.find(magic => magic.id === entry.magicAwakened)?.name + ' 영혼 결속'));
      return item;
    }));
  }

  function renderBook() { wardrobe?.render(); }

  function renderCraft() {
    const data = craft.get(), left = data.day.orders.filter(order => !order.done).length;
    $('dock-craft').textContent = left ? '의뢰 ' + left : '';
    const signature = JSON.stringify([data.day, data.perfect, data.stamps, data.hammer, data.palette, data.luck, data.bestCombo]);
    if (signature === shownCraft) return;
    shownCraft = signature;
    stage.setHammer(data.hammer);
    stage.setPalette(data.palette);
    $('stamp-count').textContent = '도장 ' + number.format(data.stamps) + '개';
    $('orders').replaceChildren(...data.day.orders.map(order => {
      const item = node('li', order.done ? 'done' : '');
      const bar = node('i', '');
      bar.style.width = order.now / order.goal * 100 + '%';
      item.append(node('span', '', ForgeCraft.kinds[order.kind].text(order.goal)), node('b', '', order.done ? '완료' : order.now + ' / ' + order.goal), bar);
      return item;
    }));
    $('craft-count').textContent = '완벽 ' + number.format(data.perfect) + '번 · 최고 ' + number.format(data.bestCombo) + '번 연속';
    const choice = (what, entry, index, have) => {
      const open = have >= entry.need, item = node('li', ''), control = node('button', open ? '' : 'locked');
      control.type = 'button'; control.disabled = !open;
      control.setAttribute('aria-pressed', String(data[what] === index));
      control.setAttribute('aria-label', entry.name + (open ? '' : ' · ' + entry.need + (what === 'hammer' ? '번에 열림' : '개에 열림')));
      if (what === 'hammer') { const picture = node('img', ''); picture.src = 'assets/room/hammer-' + index + '.webp'; picture.alt = ''; picture.loading = 'lazy'; control.append(picture); }
      else { const swatch = node('i', ''); swatch.style.background = 'linear-gradient(90deg,' + ForgeStage.sparkPalettes[index].join(',') + ')'; control.append(swatch); }
      control.append(node('span', '', open ? entry.name.replace(' 망치', '') : (what === 'hammer' ? '완벽 ' : '도장 ') + number.format(entry.need)));
      control.addEventListener('click', () => { craft.choose(what, index); ForgeSound.tap(); renderCraft(); });
      item.append(control);
      return item;
    };
    $('hammers').replaceChildren(...ForgeCraft.hammers.map((entry, index) => choice('hammer', entry, index, data.perfect)));
    $('palettes').replaceChildren(...ForgeCraft.palettes.map((entry, index) => choice('palette', entry, index, data.stamps)));
    $('luck-best').textContent = data.luck ? '가장 운이 좋았던 연속: +0에서 ' + level(BigInt(data.luck.level)) + '까지 한 번에, ' + ForgeCraft.odds(data.luck.log) + '번에 한 번꼴' : '';
  }

  function render() {
    if (veil) return;
    renderWeapon();
    renderControls();
    renderHistory();
    renderCraft();
    if (book.open) renderBook();
  }

  // ── 알림 ───────────────────────────────────
  function outcome(kind, title, copy, ms) {
    const box = $('outcome');
    clearTimeout(outcomeTimer);
    box.dataset.kind = kind;
    $('outcome-title').textContent = title;
    $('outcome-copy').textContent = copy;
    box.classList.remove('show');
    void box.offsetWidth;
    box.classList.add('show');
    outcomeTimer = setTimeout(() => box.classList.remove('show'), ms);
  }

  const notices = [];
  function notice(text) {
    if (notices.at(-1) !== text) notices.push(text);
    if (!noticeTimer) nextNotice();
  }
  function nextNotice() {
    const text = notices.shift();
    $('notice').hidden = !text;
    if (!text) { noticeTimer = null; return; }
    $('notice').textContent = text;
    noticeTimer = setTimeout(nextNotice, 2100);
  }

  function crafted(result) {
    if (!result) return;
    if (result.hammer > 0) { notice('새 망치 · ' + ForgeCraft.hammers[result.hammer].name); ForgeSound.stamp(); }
    for (const order of result.finished ?? []) {
      notice('의뢰 완료 · ' + order.text);
      if (order.palette > 0) notice('새 불꽃 빛깔 · ' + ForgeCraft.palettes[order.palette].name);
      ForgeSound.stamp();
    }
    renderCraft();
  }

  function popLevel() {
    $('level').classList.remove('pop');
    void $('level').offsetWidth;
    $('level').classList.add('pop');
  }

  // 떨어진 단계는 숫자가 주르륵 내려가 보이게 한다.
  function rollLevel(from, to) {
    clearInterval(levelTimer);
    const high = Number(from), low = Number(to), start = performance.now(), length = Math.min(720, 180 + (high - low) * 14);
    if (!Number.isSafeInteger(high) || high - low < 2) { levelTimer = null; return; }
    levelTimer = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / length);
      $('level').textContent = '+' + number.format(Math.round(high + (low - high) * t * t));
      if (t >= 1) { clearInterval(levelTimer); levelTimer = null; $('level').textContent = level(state.level); }
    }, 33);
  }

  function present(event, before) {
    const target = BigInt(event.target), from = BigInt(event.from);
    const bump = '재도전 보정 +' + percent(Forge.recoveryBonus).replace('%', '%p');
    room.dataset.outcome = event.kind;
    if (event.kind === 'success') {
      const form = Forge.formAt(state.level), previous = Forge.formAt(from), display = Forge.appearanceAt(state.appearance, state.level);
      const fresh = state.level > before.best && (form.index !== previous.index || form.awakening !== previous.awakening);
      const record = state.level > before.best && before.best > 0n;
      stage.success({ effect: display.effect, color: display.color, fresh, record: record && state.level >= 5n });
      ForgeSound.success(Number(state.level % 1000n), fresh || record && state.level >= 10n);
      popLevel();
      outcome('success', fresh ? form.name : record && state.level >= 5n ? '최고 기록!' : '성공!', fresh ? '새 모습을 발견했어요' + (form.awakening > 0n ? ' · 각성 ' + fmt(form.awakening) : '') : '', fresh ? 1700 : 850);
    } else if (event.kind === 'protected') {
      const to = BigInt(event.to), dropped = to < from;
      stage.guard(event.guardianUsed ? '#ffcf86' : '#9fe8ff', dropped);
      ForgeSound.guard();
      if (dropped) popLevel();
      outcome('protected', dropped ? '파괴 방어! ' + level(to) : '보호권이 지켰어요', dropped ? level(from) + '은 95%로 되찾을 수 있어요' : bump, 2000);
    } else if (event.kind === 'reset') {
      stage.fail();
      ForgeSound.fail();
      rollLevel(from, 0n);
      outcome('reset', '실패 · +0으로', '효과는 그대로예요 · ' + level(target) + ' ' + bump, 2400);
    } else if (event.kind === 'shatter') {
      ForgeSound.shatter();
      popLevel();
      outcome('shatter', '검이 깨졌어요', event.lostEffects ? '특수효과 ' + event.lostEffects + '개도 함께 사라졌어요' : '', 3000);
      navigator.vibrate?.([30, 40, 80]);
    } else if (event.kind === 'reforge') {
      stage.reforge();
      ForgeSound.reforge();
      popLevel();
      outcome('reforge', '새 검이 준비됐어요', '', 1500);
    } else if (event.kind === 'protection') {
      ForgeSound.guard();
      stage.guard(event.tokenUsed ? '#ffcf86' : '#9fe8ff', false);
      outcome('protected', level(target) + (event.tokenUsed ? ' 수호 보호권을 받았어요' : ' 보호권을 샀어요'), '실패할 때만 1장 써요', 1700);
    } else if (event.kind === 'sell') {
      stage.sold();
      ForgeSound.coin();
      outcome('sell', '+' + fmt(BigInt(event.amount)) + ' 별철', '무기를 팔았어요. 새 검을 만들 수 있어요', 2600);
    } else if (event.kind === 'enchant' || event.kind === 'reroll') {
      const effect = Forge.enchantments.find(entry => entry.id === event.enchantment);
      stage.engrave({ mark: effect.mark, color: effectColors[effect.id], slot: event.slot, ok: true });
      ForgeSound.engrave(true);
      if (event.kind === 'reroll') $('enchantment-card').dataset.rerollSlot = String(event.slot);
      setTimeout(() => { delete $('enchantment-card').dataset.rerollSlot; }, 1200);
      outcome('enchant', effect.mark + ' ' + effect.name, event.kind === 'reroll' ? '감정가 ' + fmt(BigInt(event.valueBefore)) + ' → ' + fmt(BigInt(event.valueAfter)) + ' G' : '감정가가 ×' + Number(effect.tenths) / 10 + ' 올랐어요', 2400);
    } else {
      stage.engrave({ mark: '✧', color: '#a08ab8', slot: 1, ok: false });
      ForgeSound.engrave(false);
      outcome('reset', '각인 실패', '별철만 썼어요. 단계와 효과는 그대로예요', 2000);
    }
    if (event.magicAwakened) {
      const magic = Forge.magics.find(entry => entry.id === event.magicAwakened);
      stage.awaken(magic.color);
      ForgeSound.awaken();
      outcome('awaken', magic.mark + ' ' + magic.name + '이 깃들었어요', magic.title + ' · 이 검과 끝까지 함께해요', 3600);
    }
    setTimeout(() => { if (room.dataset.outcome === event.kind) delete room.dataset.outcome; }, 900);
  }

  function setCombo(value) {
    combo = value;
    $('combo').hidden = combo < 2;
    $('combo').firstElementChild.textContent = '×' + combo;
    $('combo').dataset.heat = String(combo >= 15 ? 3 : combo >= 8 ? 2 : combo >= 4 ? 1 : 0);
  }

  async function attempt(action = 'forge', guard, strike = {}) {
    if (busy || updatePending || duelOpen()) return;
    const displayed = renderedOffers;
    const specialOffer = action === 'special' ? displayed.special : null;
    const before = { best: state.bestLevel, broken: state.broken };
    const hammering = action === 'forge' && !state.broken;
    busy = action;
    if (action !== 'forge') renderControls();
    let event;
    try {
      if (hammering) stage.hold();
      if (!await updater.check()) return;
      // 앞의 강화가 끝나고 0.68초가 지나야 규칙이 다음 강화를 받아 준다.
      const cooling = Forge.cooldown - (Date.now() - state.lastAt);
      if (cooling > 0 && cooling <= Forge.cooldown) await sleep(cooling);
      if (guard && !guard()) return;
      veil = hammering;
      event = await transaction(next => {
        if (guard && !guard()) return null;
        const now = Date.now();
        if (action === 'special') return specialOffer.reroll ? Forge.reroll(next, now, Math.random, specialOffer.token) : Forge.enchant(next, now, Math.random, specialOffer.token);
        if (action === 'exchange') return Forge.buyProtection(next, now, displayed.protection.exchangeToken, true);
        if (action === 'protection') return Forge.buyProtection(next, now, displayed.protection.token);
        if (action === 'sell') return Forge.sell(next, now, saleToken);
        return Forge.act(next, now, Math.random, displayed.normal.token);
      });
      if (event) {
        // 결과는 이미 정해져 저장됐다. 여기부터는 보여 주는 순서일 뿐이다.
        if (hammering) {
          const perfect = strike.perfect === true;
          if (!strike.auto) setCombo(perfect ? combo + 1 : 0);
          await stage.strike({ perfect, combo });
          ForgeSound.clang(perfect, combo);
          navigator.vibrate?.(perfect ? 22 : 12);
          const { success, target } = displayed.normal;
          const pause = strike.auto || success === 10000 ? 0 : target > before.best && success < 9000 ? 380 : success < 5000 ? 230 : 0;
          if (pause) { ForgeSound.wait(pause); await stage.suspense(pause); }
          if (!strike.auto) crafted(craft.strike(perfect, combo));
          crafted(craft.forged({ kind: event.kind, from: BigInt(event.from), to: state.level, generation: state.generation, chance: success }));
          if (event.kind === 'shatter') stage.shatter();
        }
        veil = false;
        present(event, before);
        render();
      } else if (action !== 'sell') outcome('reset', '다시 눌러 주세요', '비용이나 무기 상태가 바뀌었어요', 2000);
      if (action === 'sell') {
        if (event) $('sale-dialog').close();
        else $('sale-error').textContent = '무기가 바뀌었거나 거래 중이에요. 닫은 뒤 판매 가격을 다시 확인해 주세요.';
      }
      return event;
    } finally {
      if (!event && hammering) stage.cancel();
      busy = false;
      veil = false;
      render();
      resume();
    }
  }

  async function practice(perfect) {
    if (busy) return;
    busy = 'practice';
    try {
      setCombo(perfect ? combo + 1 : 0);
      await stage.strike({ perfect, combo });
      if (state.broken || state.sold) ForgeSound.thud(); else ForgeSound.clang(perfect, combo);
      navigator.vibrate?.(perfect ? 18 : 8);
      crafted(craft.strike(perfect, combo));
      await sleep(90);
    } finally { busy = false; render(); resume(); }
  }

  // ── 망치 조작: 누르면 들고, 떼면 내리친다 ──────────────
  const canStart = source => !dialogOpen() && !updatePending && (source === 'tap' || !button.disabled);

  function begin(source) {
    if (source === 'forge' && state.broken) { charging = 'reforge'; return; }
    charging = source;
    stage.lift();
    ForgeSound.lift();
    button.classList.toggle('charging', source === 'forge');
    room.classList.add('charging');
    if (source === 'forge') updater.check();
    ripeTimer = setTimeout(() => { ForgeSound.ripe(); document.body.classList.add('ripe'); ripeTimer = setTimeout(() => document.body.classList.remove('ripe'), ForgeStage.SWEET[1] - ForgeStage.SWEET[0]); }, ForgeStage.SWEET[0]);
  }

  function lower() {
    clearTimeout(ripeTimer);
    ForgeSound.letGo();
    button.classList.remove('charging');
    room.classList.remove('charging');
    document.body.classList.remove('ripe');
  }

  function press(source) {
    if (held || !canStart(source)) return;
    held = source;
    if (!busy) begin(source);
  }

  function release(cancelled = false) {
    if (!held) return;
    const source = held, ready = charging;
    held = null;
    charging = false;
    if (!ready) { if (!cancelled) queued = source; return; }
    const perfect = ready !== 'reforge' && stage.inSweet(stage.charge());
    lower();
    if (cancelled || !canStart(source)) { if (ready !== 'reforge') stage.cancel(); return; }
    run(source, perfect);
  }

  function run(source, perfect) { if (source === 'tap') practice(perfect); else attempt('forge', null, { perfect }); }

  // 앞의 망치질이 끝나는 사이에 누른 것을 이어받는다.
  function resume() {
    if (busy) return;
    if (held && !charging) { if (canStart(held)) begin(held); else held = null; return; }
    if (queued) { const source = queued; queued = null; if (canStart(source)) run(source, false); }
  }

  for (const [element, source] of [[button, 'forge'], [$('tap-zone'), 'tap']]) {
    let pointer = null, origin;
    element.addEventListener('pointerdown', event => {
      if (event.button !== 0 || pointer !== null) return;
      pointer = event.pointerId; origin = { x: event.clientX, y: event.clientY };
      try { element.setPointerCapture(pointer); } catch {}
      press(source);
    });
    element.addEventListener('pointerup', event => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      ForgeSound.start();
      const box = element.getBoundingClientRect(), far = 48;
      // 단추 밖으로 끌고 나가 떼면 그만둔다.
      release(source === 'forge' && (event.clientX < box.left - far || event.clientX > box.right + far || event.clientY < box.top - far || event.clientY > box.bottom + far) && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > far);
    });
    element.addEventListener('pointercancel', event => { if (event.pointerId === pointer) { pointer = null; release(true); } });
    element.addEventListener('contextmenu', event => event.preventDefault());
    // 화면 낭독기와 Enter 키는 짧게 한 번 친다.
    element.addEventListener('click', event => { if (event.detail === 0 && !held && canStart(source)) { if (busy) queued = source; else run(source, false); } });
  }
  document.addEventListener('pointerup', () => ForgeSound.start(), { once: true, capture: true });

  const spaceSource = event => {
    if (event.code !== 'Space' || event.ctrlKey || event.altKey || event.metaKey || dialogOpen()) return null;
    const target = event.target;
    if (target === $('tap-zone')) return 'tap';
    if (target !== button && target instanceof Element && target.closest('button, input, select, textarea, summary, a')) return null;
    return 'forge';
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !wide.matches && openTool) { showTool(null); return; }
    const source = spaceSource(event);
    if (!source) return;
    event.preventDefault();
    if (!event.repeat) { ForgeSound.start(); press(source); }
  });
  document.addEventListener('keyup', event => {
    if (event.code !== 'Space' || !held) return;
    event.preventDefault();
    release();
  });
  addEventListener('blur', () => release(true));

  // ── 도구 상자 ─────────────────────────────────
  let openTool = null;
  function showTool(name, focus = true) {
    if (!name && wide.matches) name = 'engrave';
    openTool = name;
    $('tools').dataset.open = String(!!name);
    for (const panel of document.querySelectorAll('[data-panel]')) panel.hidden = panel.dataset.panel !== name;
    for (const tab of document.querySelectorAll('[data-tool]')) tab.setAttribute('aria-expanded', String(tab.dataset.tool === name));
    $('tools').scrollTop = 0;
    if (!name && focus) $('strengthen').focus({ preventScroll: true });
  }
  for (const tab of document.querySelectorAll('[data-tool]')) tab.addEventListener('click', () => { ForgeSound.tap(); showTool(openTool === tab.dataset.tool && !wide.matches ? null : tab.dataset.tool); });
  $('tools-close').addEventListener('click', () => showTool(null));
  $('tap-zone').addEventListener('pointerdown', () => { if (openTool && !wide.matches) showTool(null, false); });
  wide.addEventListener('change', () => showTool(wide.matches ? openTool ?? 'engrave' : null, false));

  const soundState = () => { $('sound-toggle').setAttribute('aria-pressed', String(ForgeSound.isOn())); $('sound-toggle').title = ForgeSound.isOn() ? '소리 끄기' : '소리 켜기'; };
  $('sound-toggle').addEventListener('click', () => { ForgeSound.set(!ForgeSound.isOn()); soundState(); });
  soundState();

  specialButton.addEventListener('click', () => attempt('special'));
  $('buy-protection').addEventListener('click', () => attempt('protection'));
  $('exchange-protection').addEventListener('click', () => attempt('exchange'));
  $('open-sale').addEventListener('click', () => {
    const offer = Forge.saleOffer(state);
    saleToken = offer.token;
    $('sale-weapon').textContent = Forge.formAt(state.level).name + ' ' + level(state.level);
    $('sale-value').textContent = fmt(offer.value) + ' G';
    $('sale-reward').textContent = '+' + fmt(offer.shards);
    $('sale-error').textContent = '';
    $('sale-dialog').showModal();
  });
  $('confirm-sale').addEventListener('click', () => attempt('sell'));
  $('open-book').addEventListener('click', () => {
    wardrobe?.open();
    book.showModal();
    stage.pause(true);
  });
  book.addEventListener('close', () => stage.pause(false));
  addEventListener('storage', event => {
    if (event.key !== Forge.saveKey || !event.newValue) return;
    try {
      // Storage events can arrive after a newer local purchase. Read the current
      // stored value instead of replacing the UI with the event's old payload.
      const loaded = loadStored();
      if (loaded.stale) { transaction(); return; }
      state = loaded.next;
      if (!duelOpen()) render();
      ranking?.changed();
    } catch {
      $('storage-status').textContent = '다른 탭의 저장 내용을 읽을 수 없어요.';
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !duelOpen()) transaction();
  });
  setInterval(() => {
    if (!document.hidden && !duelOpen()) transaction();
  }, 1000);

  state = loadStored().next;
  craft = ForgeCraft.mount({ getLevel: () => state.bestLevel });
  stage = ForgeStage.mount($('stage'), { asset, art: 'assets/room/' });
  showTool(wide.matches ? 'engrave' : null, false);
  updater = ForgeUpdate.mount({
    revision: Forge.clientRevision,
    onPending: () => { updatePending = true; automatic?.suspend(); renderControls(); },
    beforeReload: async () => {
      if (busy || duelOpen()) return false;
      await transaction();
      try { return localStorage.getItem(Forge.saveKey) === Forge.serialize(state); }
      catch { return false; }
    },
    onStatus: (message, retry) => {
      $('update-status').textContent = message;
      $('update-retry').hidden = !retry;
    },
  });
  $('update-retry').addEventListener('click', () => updater.retry());
  ranking = ForgeRanking.mount({
    getState: () => state, fmt, asset,
    onBonus: rank => transaction(next => Forge.setRankBonus(next, rank)),
    onGrant: grant => transaction(next => {
      const before = next.shards;
      const applied = Forge.applyAdminGrant(next, grant);
      if (next.shards > before) {
        notice('운영자가 별철 ' + fmt(next.shards - before) + '개를 보냈어요');
      }
      return applied;
    }),
    beforePublish: () => updater.check(),
  });
  ForgeDuel.mount({ getState: () => state, asset, fmt, canEnter: () => !busy && !updatePending,
    onToggle: open => {
      document.body.classList.toggle('duel-open', open);
      stage.pause(open);
      if (!open) render();
    },
    onVictory: async result => {
      const award = await transaction(next => Forge.recordDuelVictory(next, result));
      return award && { ...award, saved: storageOkay };
    },
    onEvent: type => {
      if (type === 'start') crafted(craft.boss());
      else if (type === 'hit') ForgeSound.clang(false);
      else if (type === 'heavy') ForgeSound.clang(true, 0);
      else if (type === 'miss') ForgeSound.swing();
      else if (type === 'dodge' || type === 'evade') ForgeSound.dodge();
      else if (type === 'hurt') ForgeSound.hurt();
      else if (type === 'phase') ForgeSound.guard();
    },
    onExchangeGuide: () => {
      showTool('protect', false);
      const exchange = $('guardian-exchange');
      exchange.focus({ preventScroll: true });
      exchange.scrollIntoView({ block: 'center' });
    },
  });
  wardrobe = ForgeWardrobe.mount({ getState: () => state, asset, fmt,
    select: async choice => {
      if (updatePending || !await updater.check()) return false;
      return transaction(next => !updatePending && Forge.selectAppearance(next, choice));
    },
  });
  transaction(next => {
    if (next.rankingBest) Forge.rememberWeapon(next);
    if (next.duel.bestMs === null) {
      try {
        Forge.recordDuelVictory(next, { ms: Number(localStorage.getItem(Forge.duelRecordKey)) });
      } catch {}
    }
  }).then(() => {
    automatic = ForgeAuto.mount({ getState: () => state, step: action => attempt(action, () => automatic?.active(), { auto: true }), canAct: () => !busy && !held && !updatePending && !duelOpen(), fmt });
  });
})();
