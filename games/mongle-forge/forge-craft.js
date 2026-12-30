'use strict';

// 솜씨: 「완벽」 횟수, 망치 모양, 오늘의 의뢰, 운 기록.
// 강화 확률·별철·감정가·순위에는 아무 영향이 없다. 저장도 게임 저장과 다른 열쇠를 쓴다.
const ForgeCraft = (() => {
  const key = 'jp-math-lab:mongle-forge:craft:v1';
  const hammers = [
    { name: '떡갈나무 망치', need: 0 }, { name: '무쇠 망치', need: 15 }, { name: '청동 망치', need: 60 }, { name: '서리 망치', need: 150 },
    { name: '붉은 용 망치', need: 320 }, { name: '밤하늘 망치', need: 600 }, { name: '해돋이 망치', need: 1000 }, { name: '무지개 수정 망치', need: 2000 },
  ];
  const palettes = [{ name: '쇳불', need: 0 }, { name: '벚꽃', need: 3 }, { name: '물빛', need: 9 }, { name: '금빛', need: 21 }, { name: '무지개', need: 45 }];
  const kinds = {
    perfect: { text: n => '「완벽」 ' + n + '번 하기', sizes: [12, 18, 25] },
    combo: { text: n => '「완벽」 ' + n + '번 잇기', sizes: [3, 4, 6], best: true },
    strike: { text: n => '검 ' + n + '번 두드리기', sizes: [40, 60, 80] },
    success: { text: n => '강화 ' + n + '번 성공하기', sizes: [6, 9, 12] },
    climb: { text: n => '+0부터 안 떨어지고 +' + n + ' 가기', sizes: [6, 7, 8], best: true },
    boss: { text: () => '잿불의 파수꾼에게 도전하기', sizes: [1] },
  };
  const today = (now = Date.now()) => new Date(now + 9 * 3600000).toISOString().slice(0, 10);

  function hash(text) { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

  // 높은 단계의 검을 가진 학생이 검을 잃을 걱정 없이 할 수 있는 일만 낸다.
  function ordersFor(day, level) {
    const seed = hash(day), third = level < 30n ? ['climb', 'success'] : ['strike', 'boss'];
    return ['perfect', 'combo', third[seed % 2]].map((kind, i) => { const sizes = kinds[kind].sizes; return { kind, goal: sizes[(seed >>> (4 * i + 3)) % sizes.length], now: 0, done: false }; });
  }

  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  function normalize(raw) {
    const old = raw && typeof raw === 'object' ? raw : {};
    const day = old.day && typeof old.day.id === 'string' && Array.isArray(old.day.orders) ? { id: old.day.id, orders: old.day.orders.filter(o => o && kinds[o.kind] && count(o.goal)).slice(0, 3).map(o => ({ kind: o.kind, goal: o.goal, now: count(o.now), done: o.done === true })) } : null;
    const next = { v: 1, perfect: count(old.perfect), strikes: count(old.strikes), bestCombo: count(old.bestCombo), stamps: count(old.stamps), day };
    next.hammer = count(old.hammer) < hammers.length && next.perfect >= hammers[count(old.hammer)].need ? count(old.hammer) : 0;
    next.palette = count(old.palette) < palettes.length && next.stamps >= palettes[count(old.palette)].need ? count(old.palette) : 0;
    const run = old.run;
    next.run = run && Number.isFinite(run.log) && run.log <= 0 && typeof run.level === 'string' && typeof run.generation === 'string' ? { log: run.log, level: run.level, generation: run.generation } : null;
    next.luck = old.luck && Number.isFinite(old.luck.log) && old.luck.log <= 0 && /^\d+$/.test(old.luck.level) ? { log: old.luck.log, level: old.luck.level } : null;
    return next;
  }

  function mount({ getLevel }) {
    let data = normalize(null);
    function load() { try { data = normalize(JSON.parse(localStorage.getItem(key) || 'null')); } catch {} fresh(); }
    function save() { try { localStorage.setItem(key, JSON.stringify(data)); } catch {} }
    function fresh() { const id = today(); if (data.day?.id !== id || data.day.orders.length !== 3) data.day = { id, orders: ordersFor(id, getLevel()) }; }
    // 다른 탭에서 올린 솜씨를 덮어쓰지 않도록 쓰기 직전에 다시 읽는다.
    function change(action) { load(); const done = action() ?? {}; save(); return done; }
    function progress(kind, value) {
      const order = data.day.orders.find(o => o.kind === kind);
      if (!order || order.done) return null;
      order.now = kinds[kind].best ? Math.max(order.now, value) : order.now + value;
      if (order.now < order.goal) return null;
      order.now = order.goal; order.done = true; data.stamps += 1;
      return { text: kinds[kind].text(order.goal), all: data.day.orders.every(o => o.done), palette: palettes.findIndex(p => p.need === data.stamps) };
    }
    load(); save();
    return {
      get: () => { fresh(); return data; },
      reload: load,
      strike: (perfect, combo) => change(() => {
        const before = data.perfect, finished = [];
        data.strikes += 1;
        finished.push(progress('strike', 1));
        if (perfect) { data.perfect += 1; data.bestCombo = Math.max(data.bestCombo, combo); finished.push(progress('perfect', 1), progress('combo', combo)); }
        const hammer = hammers.findIndex(h => h.need > before && h.need <= data.perfect);
        if (hammer > 0) data.hammer = hammer;
        return { hammer, finished: finished.filter(Boolean) };
      }),
      // 강화 결과를 받아 "한 번도 안 떨어지고 올 확률"을 곱해 나간다.
      forged: ({ kind, from, to, generation, chance }) => change(() => {
        const finished = [];
        if (kind === 'success') {
          const linked = from === 0n || data.run && data.run.level === from.toString() && data.run.generation === generation.toString();
          data.run = linked ? { log: (from === 0n ? 0 : data.run.log) + Math.log10(chance / 10000), level: to.toString(), generation: generation.toString() } : null;
          if (data.run) { if (!data.luck || data.run.log < data.luck.log) data.luck = { log: data.run.log, level: data.run.level }; finished.push(progress('climb', Number(to))); }
          finished.push(progress('success', 1));
        } else data.run = null;
        return { finished: finished.filter(Boolean) };
      }),
      boss: () => change(() => ({ finished: [progress('boss', 1)].filter(Boolean) })),
      choose: (what, index) => change(() => { const list = what === 'hammer' ? hammers : palettes, have = what === 'hammer' ? data.perfect : data.stamps; if (list[index] && have >= list[index].need) data[what] = index; }),
    };
  }
  const odds = log => { const n = 10 ** -log; return n < 1e4 ? Math.round(n).toLocaleString('ko-KR') : n < 1e8 ? Math.round(n / 1e4).toLocaleString('ko-KR') + '만' : n < 1e12 ? Math.round(n / 1e8).toLocaleString('ko-KR') + '억' : n < 1e16 ? Math.round(n / 1e12).toLocaleString('ko-KR') + '조' : '10^' + Math.floor(-log); };
  const chance = log => { const p = 100 * 10 ** log; return p >= 10 ? p.toFixed(1) + '%' : p >= .01 ? p.toPrecision(2) + '%' : p >= 1e-6 ? p.toFixed(-Math.floor(Math.log10(p)) + 1) + '%' : '거의 0%'; };
  return { mount, hammers, palettes, kinds, normalize, ordersFor, today, odds, chance, key };
})();

if (typeof module !== 'undefined') module.exports = ForgeCraft;
