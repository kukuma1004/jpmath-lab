// 2부 바다의 대답
import * as L from './logic2.js?v=2';
import { P } from './puzzles.js?v=2';
import { C, cut, el, ball, shine, dark, mix, WHO } from './art.js?v=2';
import { add, at, hand, key, press, T, W, rr, plate, btn, well, swipe, arrows, pt } from './kit.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';
const grid = (n, f) => [...Array(n)].map((_, i) => f(i)), who = (n, s) => `<g transform="scale(${s})">${WHO[n]()}</g>`;
export const fish = (f, s = 1) => `<g transform="scale(${s})">${cut('M-34 0q22-24 48-6l18-13q-3 19 0 38l-18-13q-26 18-48-6z', f, 3)}<circle cx="-19" cy="-3" r="3.6" fill="#101a2b"/><path d="M-6-9q6 9 0 18" fill="none" stroke="#101a2b" stroke-width="2.4" opacity=".5"/></g>`;
const flag = { part: 2 };
const put = p => P.push({ ...flag, ...p });

// 그림 글자 ----------------------------------------------------
{
  const G = ['<circle r="13" fill="none"/>', '<path d="M0-14L14 11h-28z" fill="none"/>', '<path d="M-12-12h24v24h-24z" fill="none"/>', '<path d="M-15 3q8-14 15 0t15 0" fill="none"/>', '<path d="M0-15v30M-14-5L14 7M-14 7L14-5" fill="none"/>', '<path d="M8-13a14 14 0 1 0 0 26 11 11 0 1 1 0-26z"/>', '<path d="M-13-13L13 13M13-13L-13 13" fill="none"/>', '<path d="M-14 0Q0-18 14 0 0 18-14 0zM0-4v8" fill="none"/>'];
  const sign = (k, x, y, s = 1, c = '#3a2418') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" fill="${c}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">${G[k]}</g>`;
  const pic = [fish('#4f86bd', 1.05), `<g transform="translate(0 4)">${cut('M-11 24l5-40h12l5 40z', '#fffaf0', 3)}<path d="M-9 8h18l1 9h-20z" fill="#ef4b3a"/>${cut('M-11-16h22l-11-15z', '#ef4b3a', 0)}</g>`, `${cut('M-36 16q8-24 24-20 10-20 24-6 16 0 24 26z', '#f0cf8a', 3)}<g fill="#b98a3c"><circle cx="-14" cy="6" r="2.6"/><circle cx="2" cy="0" r="2.6"/><circle cx="14" cy="8" r="2.6"/><circle cx="-2" cy="10" r="2.6"/></g>`, `${cut('M-22 10q-2-32 22-32t22 32z', '#5b3f86', 3)}${cut('M-34 10h68q0 9-10 9h-48q-10 0-10-9z', '#ffd55c', 3)}`, `${ball(0, 2, 22, '#a13f7f', 4)}<path d="M4-20q4-9 12-10" stroke="#5a3320" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6-22q10-2 14 6-10 4-14-6z" fill="#5fb078" stroke="#1c5a40" stroke-width="2"/>`];
  put({
    id: 'glyph', name: '그림 글자', lv: 2, who: '끼루', say: '끼룩! 동굴 바위에 이상한 글자 두 개가 새겨져 있어.', color: '#c9a26a', motif: '별', check: 1,
    text: '위는 그림 이름이고, 아래 돌은 같은 이름들을 그림 글자로 순서 없이 적은 거예요. 바위에 새긴 두 글자를 읽어 보세요.',
    hints: ['글자가 셋인 돌은 하나뿐이에요. 고등어겠죠. 글자마다 짝을 지어 보세요.', '고등어의 둘째 글자가 첫 글자로 나오는 돌이 등대예요. 남은 셋은 모래, 모자, 자두예요.', '바위의 첫 글자는 고등어의 첫 글자예요. 둘째 글자는 한 돌에만 나오니, 모래의 끝 글자예요.'],
    clue: '동굴 앞 바위의 그림 글자는 “고래”라고 읽는다.', why: '고등어, 등대, 모자, 자두는 서로 글자를 나눠 써요. 그 사슬을 따라가면 남는 돌이 모래라서 ‘고’와 ‘래’를 읽을 수 있어요.',
    fresh: () => ({ a: [-1, -1] }),
    mount(b, S, api) {
      add(b, table('stone', '#a08a68', 6) + L.GLYPH.words.map((w, i) => `<g transform="translate(${70 + i * 115} 74)"><path d="${rr(-50, -46, 100, 118, 12)}" fill="#04121c" opacity=".3" transform="translate(3 6)"/>${plate(-50, -46, 100, 118, '#fffaf0', 12, 0)}<g transform="translate(0 -2)">${pic[i]}</g>${T(0, 58, 22, w)}</g>`).join('')
        + L.GLYPH.rows.map((r, i) => { const w = [...L.GLYPH.words[r]]; return `<g transform="translate(${70 + i * 115} 192)">${cut('M-46-28q46-10 92 0 8 28-2 56-44 8-90 0-8-28 0-56z', '#d8c8a8', 5)}${w.map((c, k) => sign(L.GLYPH.sign[c], (k - (w.length - 1) / 2) * 30, 0, .82)).join('')}</g>`; }).join('')
        + `<g transform="translate(300 322)">${cut('M-150-74q150-24 300 0 18 70-6 146-140 20-290 0-22-76-4-146z', '#8f7a5c', 9, 4)}${[...L.GLYPH.ask].map((c, k) => sign(L.GLYPH.sign[c], k * 130 - 65, -36, 1.5)).join('')}${[0, 1].map(k => well(k * 130 - 104, 0, 78, 62)).join('')}</g>`);
      const slot = [0, 1].map(k => { const g = add(b, `<rect x="${196 + k * 130}" y="322" width="78" height="62" fill="transparent"/><g class="v"></g>`); press(g, `${k + 1}번째 글자 지우기`, () => { S.st.a[k] = -1; sfx('tap'); api.save(); draw(); }); return g; });
      const N = L.GLYPH.tiles.map((c, i) => { const g = add(b, `${cut(rr(-46, -30, 92, 60, 12), '#ffe08a', 6, 3)}${T(0, 13, 36, c)}`); at(g, 96 + i % 4 * 136, 446 + (i >> 2) * 80); press(g, c, () => { const a = S.st.a, k = a.indexOf(-1); if (a.includes(i)) a[a.indexOf(i)] = -1; else if (k >= 0) a[k] = i; else a[1] = i; sfx('put'); api.save(); draw(); }); return g; });
      const draw = () => { slot.forEach((g, k) => { const i = S.st.a[k]; g.querySelector('.v').innerHTML = i < 0 ? '' : T(235 + k * 130, 369, 46, L.GLYPH.tiles[i], '#ffe08a'); }); N.forEach((g, i) => g.style.opacity = S.st.a.includes(i) ? .4 : 1); };
      return draw;
    },
    done: s => s.a.map(i => L.GLYPH.tiles[i]).join('') === L.GLYPH.ask, no: s => s.a.includes(-1) ? '아래 글자판에서 두 글자를 골라 주세요' : '그렇게 읽으면 돌에 적힌 다른 이름과 안 맞아요',
    steps: () => [{ a: [1, -1] }, { a: [1, 3] }],
  });
}

// 주사위 탑 ----------------------------------------------------
{
  const s = 92, cx = Math.cos(Math.PI / 6) * s, sy = s / 2, pip = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.27, .22], [.27, .5], [.27, .78], [.73, .22], [.73, .5], [.73, .78]] };
  const facep = (m, n, f) => `<g transform="matrix(${m.join(' ')})"><rect width="1" height="1" rx=".1" fill="${f}" stroke="#5a2a18" stroke-width=".035"/>${pip[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${n === 1 ? .15 : .1}" fill="${n === 1 ? '#d8392b' : '#1c2c44'}"/><circle cx="${x + .02}" cy="${y + .03}" r=".05" fill="#fff" opacity=".35"/>`).join('')}</g>`;
  const cube = (x, y, l, r, t) => facep([cx, sy, 0, s, x - cx, y - sy], l, '#fff3dc') + facep([cx, -sy, 0, s, x, y], r, '#dcc6a4') + (t ? facep([cx, sy, -cx, sy, x, y - s], t, '#fffdf6') : '');
  put({
    id: 'dice', name: '주사위 탑', lv: 1, who: '무진', say: '어젯밤 부둣가에서 주사위를 쌓고 놀았지. 바닥에서 쿵 하기 전까지는.', color: '#e08a5c', motif: '별', check: 1,
    text: '보통 주사위 세 개를 쌓았어요. 위아래로 겹쳐서 보이지 않는 면 다섯 개의 눈을 모두 더하면 얼마일까요?',
    hints: ['주사위에서 마주 보는 두 면의 눈을 더하면 늘 같은 수예요.', '마주 보는 두 면의 합은 7이에요. 아래 두 주사위는 위아래가 모두 가려져 있어요.', '세 주사위의 위아래를 모두 더하면 7이 세 번이에요. 거기서 맨 위에 보이는 눈만 빼세요.'],
    clue: '8시 50분에 부두에서 놀던 사람들도 쿵 소리를 들었다. 소리는 하늘이 아니라 바닥에서 올라왔다.', why: '마주 보는 면의 합이 7이라 위아래를 모두 더하면 21이고, 보이는 2를 빼면 19예요. 옆면은 볼 필요도 없었어요.',
    fresh: () => ({ d: [0, 0] }),
    mount(b, S, api) {
      add(b, table('felt', '#b5493a', 3) + `<ellipse cx="206" cy="500" rx="150" ry="52" fill="#04121c" opacity=".4"/>` + cube(196, 428, ...L.DICE.side[2]) + cube(196, 336, ...L.DICE.side[1]) + cube(196, 244, ...L.DICE.side[0], L.DICE.top) + `<path d="${rr(338, 176, 226, 250, 24)}" fill="#04121c" opacity=".4" transform="translate(5 10)"/><path d="${rr(338, 176, 226, 250, 24)}" fill="url(#brass)" stroke="#4a2806" stroke-width="5"/>`);
      const N = [0, 1].map(i => { const x = 398 + i * 106, g = add(b, ''); [[1, 216, 'l18 20h-36z'], [-1, 386, 'l18-20h-36z']].forEach(([d, y, p]) => press(add(b, `<rect x="${x - 46}" y="${y - 28}" width="92" height="56" fill="transparent"/><path d="M${x} ${y + (d > 0 ? -10 : 10)}${p}" fill="#6b2f10" stroke="#fff0b4" stroke-width="1.6"/>`), `${i ? '일' : '십'}의 자리 ${d > 0 ? '올리기' : '내리기'}`, () => { S.st.d[i] = (S.st.d[i] + d + 10) % 10; sfx('tap'); api.save(); draw(); })); return [g, x]; });
      const draw = () => N.forEach(([g, x], i) => { g.innerHTML = `<rect x="${x - 42}" y="250" width="84" height="100" rx="12" fill="#fffaf0" stroke="#4a2806" stroke-width="5"/>${T(x, 324, 68, S.st.d[i])}`; });
      return draw;
    },
    done: s => s.d[0] * 10 + s.d[1] === L.DICE.answer, no: s => s.d[0] * 10 + s.d[1] === 21 ? '맨 위 눈은 보이잖아요. 숨은 면만 더해요' : '다시 세어 보세요',
    steps: () => [{ d: [1, 0] }, { d: [1, 9] }],
  });
}

// 이름표가 틀린 상자 -------------------------------------------
{
  const NM = ['조개', '소라', '섞임'], col = ['#ffb3c4', '#ffd98a', '#a9d8e8'];
  const clam = `${cut('M0 26Q-38 10-30-12q8-18 30-18t30 18Q38 10 0 26z', '#f7a3b8', 4)}<path d="M0 24V-28M0 24L-18-24M0 24L18-24M0 24L-29-8M0 24L29-8" stroke="#a5435f" stroke-width="2.4"/>`, conch = `${cut('M-26 18q-10-30 14-38 6-14 16-6 22 0 26 22 4 24-22 30-22 6-34-8z', '#f5c26a', 4)}<path d="M-12-18q22 4 20 22-2 14-16 12-10-4-4-12" fill="none" stroke="#9a5a18" stroke-width="3" stroke-linecap="round"/>`;
  put({
    id: 'label', name: '이름표가 틀린 상자', lv: 2, who: '보름', say: '이름표를 붙였는데 하필 셋 다 틀리게 붙였지 뭐예요!', color: '#f2a8a0', motif: '조개', check: 1, noUndo: 1,
    text: '세 상자에는 조개만, 소라만, 둘이 섞여 들어 있고, 이름표는 셋 다 틀렸어요. 딱 한 상자에서 딱 한 개만 꺼내 볼 수 있어요. 그다음 이름표를 눌러 서로 바꿔서 모두 바로 붙이세요.',
    hints: ['셋 다 틀렸다는 말이 큰 단서예요. ‘섞임’ 상자는 섞인 상자일 수가 없어요.', '‘섞임’이 붙은 상자에서 꺼내면, 나온 것이 곧 그 상자의 정체예요.', '섞임 상자가 조개로 밝혀지면, ‘소라’가 붙은 상자는 소라도 조개도 아니니 섞임이에요.'],
    clue: '등대 아래에서 주운 조개에 깊은 바다에만 사는 따개비가 붙어 있었다. 무언가가 깊은 곳에서 싣고 왔다.', why: '‘섞임’ 상자는 섞이지 않은 게 확실하니 한 개만 꺼내도 정체를 알 수 있어요. 나머지 둘은 셋 다 틀렸다는 말로 정해져요.',
    fresh: () => ({ open: -1, item: -1, lab: [0, 1, 2], sel: -1 }),
    mount(b, S, api) {
      add(b, table('wood', '#a8714a', 12));
      const X = [112, 300, 488];
      const box = X.map((x, i) => { const g = add(b, `<g transform="translate(${x} 236)"><path class="lid" d="${rr(-80, -78, 160, 52, 16)}" fill="#c0713a" stroke="#4a2414" stroke-width="4"/>${cut(rr(-76, -34, 152, 112, 12), '#d98a4a', 8, 4)}<path d="M-76 2h152M-40-34v112M40-34v112" stroke="#4a2414" stroke-width="3" opacity=".5"/><rect x="-14" y="-44" width="28" height="30" rx="5" fill="url(#brass)" stroke="#4a2806" stroke-width="3"/><circle cy="-30" r="4" fill="#4a2806"/></g><g class="it"></g>`); press(g, `${i + 1}번째 상자에서 하나 꺼내기`, () => { const s = S.st; if (s.open >= 0) { sfx('no'); return api.say('한 상자에서 한 개만 꺼낼 수 있어요'); } const r = L.openBox(i); s.open = i; s.item = r.item; sfx('open'); api.save(); draw(); api.say(`${NM[r.item]}가 하나 나왔어요`); }); return g; });
      const lab = X.map((x, i) => { const g = add(b, `<g class="v"></g>`); press(g, `${i + 1}번째 상자의 이름표`, () => { const s = S.st; if (s.sel < 0) s.sel = i; else { if (s.sel !== i) [s.lab[i], s.lab[s.sel]] = [s.lab[s.sel], s.lab[i]]; s.sel = -1; } sfx(s.sel < 0 ? 'put' : 'tap'); api.save(); draw(); }); return g; });
      const t = add(b, '');
      const draw = () => { const s = S.st; lab.forEach((g, i) => { g.querySelector('.v').innerHTML = `<g transform="translate(${X[i]} 378)">${s.sel === i ? '<rect x="-80" y="-34" width="160" height="70" rx="18" fill="#ffe27a"/>' : ''}<path d="M0-60v34" stroke="#4a2414" stroke-width="4"/>${cut(rr(-72, -27, 144, 56, 14), col[s.lab[i]], 5, 3)}${T(0, 12, 32, NM[s.lab[i]])}</g>`; }); box.forEach((g, i) => { g.querySelector('.lid').setAttribute('transform', s.open === i ? 'translate(-14 -34) rotate(-14)' : ''); g.querySelector('.it').innerHTML = s.open === i ? `<g transform="translate(${X[i]} 112)"><circle r="54" fill="url(#glow)"/>${s.item ? conch : clam}</g>` : ''; }); t.innerHTML = W(300, 482, 22, s.open < 0 ? '상자를 눌러 하나만 꺼내 보세요' : '이름표 둘을 차례로 누르면 자리가 바뀌어요'); };
      return draw;
    },
    done: s => s.open === 2 && s.lab + '' === L.LABEL.cases[0] + '',
    no: (s, api) => { if (s.open < 0) return '먼저 한 상자에서 하나만 꺼내 보세요'; if (s.lab.some((v, i) => v === i)) return '셋 다 틀렸다고 했으니, 그대로 둔 이름표가 있으면 안 돼요'; const m = s.open === 2 ? '꺼낸 것과 맞지 않아요' : '이번엔 아니었어요. 그 상자로는 두 가지가 다 될 수 있었거든요. 처음부터 해요'; if (s.open !== 2) api.restart(); return m; },
    steps: () => [{ open: 2, item: 0, lab: [0, 1, 2], sel: -1 }, { open: 2, item: 0, lab: [2, 1, 0], sel: -1 }, { open: 2, item: 0, lab: [1, 2, 0], sel: -1 }],
  });
}

// 달라진 부두 --------------------------------------------------
{
  const scene = k => `<path d="M0 0h530v262H0z" fill="#2b6f9c"/><path d="M0 0h530v90H0z" fill="#8fd0d8"/><path d="M0 84q40-34 90-20 40-34 100-10 50-20 90 6 60-26 110 4 60-20 140 24v24H0z" fill="#4c9a78" stroke="#1c4f45" stroke-width="3"/>
   <g transform="translate(66 40)">${k ? '' : cut('M0 0q12-14 22 0 10-14 22 0-12-5-22 5-10-10-22-5z', '#fff', 0)}</g>
   <g transform="translate(330 22) scale(.8)">${cut('M-13 60l6-54h18l6 54z', '#fffaf0', 3)}<path d="M-10 32h24l2 14h-28z" fill="#ef4b3a"/>${cut('M-10 6h24l-12-18z', '#ef4b3a', 0)}</g>
   ${cut('M400 34h84v62h-84z', '#f0d792', 4)}${cut('M390 38l52-30 52 30z', '#d2452f', 3)}<g fill="#ffe98f" stroke="#5a3208" stroke-width="2.4"><rect x="412" y="52" width="16" height="18"/><rect x="456" y="52" width="16" height="18" fill="${k ? '#123240' : '#ffe98f'}"/></g><path d="M434 96V74h14v22" fill="#6b3f2a" stroke="#2c140a" stroke-width="2.4"/>
   <path d="M0 118q30-10 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0M0 160q30-10 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0" stroke="#c9f2ea" stroke-width="3" fill="none" opacity=".5"/>
   ${cut('M150 160h170q-6 40-34 44H184q-28-4-34-44z', '#ef4b3a', 6)}<path d="M155 170h160" stroke="#fff" stroke-width="5"/><path d="M236 160V66" stroke="#6d4524" stroke-width="6"/>${cut('M228 150V80q-50 30-58 70z', '#fffaf0', 3)}${cut(`M238 66l26 9-26 9z`, k ? '#ffd55c' : '#5b3f86', 0)}
   ${cut('M340 178h190v18H340z', '#c98a50', 5)}<g>${[362, 432, 502].map(x => cut(`M${x} 160h22v92h-22z`, '#8f5a30', 4)).join('')}</g>${k ? '<path d="M435 206l14 8M434 217l17 9M436 229l13 7" stroke="#ffe0b8" stroke-width="4" stroke-linecap="round"/>' : ''}
   ${cut('M392 140h34v38h-34z', '#d9a45a', 4)}<path d="M392 152h34M392 164h34" stroke="#6b3f1c" stroke-width="2.4"/><g transform="translate(409 134) scale(.5)">${k ? '' : fish('#8cc3dc')}</g>
   <g transform="translate(470 146)">${cut('M-14 32V4l5-13 8 8h8l8-8 5 13v28z', '#4a5068', 3)}<circle cx="-3" cy="8" r="3" fill="#ffe27a"/><circle cx="9" cy="8" r="3" fill="#ffe27a"/></g>
   <g transform="translate(60 206)">${ball(0, 0, 17, '#ef6a4a', 4)}<path d="M-16-3q16 8 32 0" stroke="#fff" stroke-width="5" fill="none"/></g><path d="M0 220q30-10 60 0t60 0 60 0 60 0 60 0" stroke="#c9f2ea" stroke-width="3" fill="none" opacity=".5"/>`;
  const D = [[88, 40], [464, 61], [250, 75], [442, 220], [409, 134]], OX = 35, OY = [30, 308];
  put({
    id: 'diff', name: '달라진 부두', lv: 1, who: '여울', say: '위는 어제 낮, 아래는 오늘 아침 그림이에요. 밤사이 뭐가 달라졌을까요?', color: '#7cc0d8', motif: '물결',
    text: '두 그림에서 다른 곳 다섯 군데를 찾아 누르세요. 어느 쪽 그림을 눌러도 돼요.',
    hints: ['하늘, 집, 배, 부두를 한 군데씩 차례로 견주어 보세요.', '집 창문과 돛대 끝 깃발을 자세히 보세요.', '물에 잠긴 말뚝 하나에 무언가 긁고 간 자국이 생겼어요.'],
    clue: '부두 말뚝에 길게 긁힌 자국이 새로 생겼다. 배보다 훨씬 큰 것이 지나갔다.', why: '갈매기, 창문, 깃발, 생선, 그리고 말뚝의 긁힌 자국이 달라졌어요.',
    fresh: () => ({ f: [] }),
    mount(b, S, api) {
      add(b, table('wood', '#6a86a8', 8) + OY.map((y, k) => `<path d="${rr(OX - 5, y - 5, 540, 272, 10)}" fill="#fffaf0" stroke="#1c2c44" stroke-width="3"/><svg x="${OX}" y="${y}" width="530" height="262" viewBox="0 0 530 262">${scene(k)}</svg>${W(OX + 32, y + 250, 17, k ? '오늘' : '어제')}`).join(''));
      const m = add(b, ''), hit = add(b, `<rect x="${OX}" y="30" width="530" height="540" fill="transparent"/>`);
      hand(hit, { tap: p => { const k = p[1] > 300 ? 1 : 0, x = p[0] - OX, y = p[1] - OY[k], i = D.findIndex(([a, c]) => Math.hypot(a - x, c - y) < 33); if (i < 0) { sfx('no'); return api.say('거기는 똑같아요'); } if (S.st.f.includes(i)) return; S.st.f.push(i); sfx('put'); draw(); api.save(); } });
      const draw = () => { m.innerHTML = S.st.f.map(i => OY.map(y => `<circle cx="${OX + D[i][0]}" cy="${y + D[i][1]}" r="29" fill="none" stroke="#7d1524" stroke-width="9"/><circle cx="${OX + D[i][0]}" cy="${y + D[i][1]}" r="29" fill="none" stroke="#ffd55c" stroke-width="5"/>`).join('')).join('') + W(300, 303, 20, `${S.st.f.length} / 5`); };
      return draw;
    },
    done: s => s.f.length === 5, steps: s => { const o = [], f = []; for (let i = 0; i < 5; i++) { f.push(i); o.push({ f: [...f] }); } return o; },
  });
}

// 숫자 돌다리 --------------------------------------------------
{
  const U = 106, O = 88, c = p => [O + p % 5 * U, O + (p / 5 | 0) * U];
  put({
    id: 'hop', name: '숫자 돌다리', lv: 2, who: '끼루', say: '끼룩! 돌에 적힌 수만큼 꼭 뛰어야 해. 하나라도 모자라거나 넘치면 풍덩!', color: '#8fc7b4', motif: '물결',
    text: '돌에 적힌 수만큼 가로나 세로로 똑바로 뛰어, 오른쪽 아래 등불까지 가세요. 돌 밖으로는 뛸 수 없어요.',
    hints: ['등불에서 거꾸로 생각해 보세요. 어느 돌에서 뛰면 등불에 딱 닿을까요?', '등불에 닿을 수 있는 돌을 찾고, 그 돌에 닿을 수 있는 돌을 또 찾으세요.', '처음엔 오른쪽으로 두 칸 뛰세요. 열한 번 만에 닿을 수 있어요.'],
    clue: '돌다리 끝 바위틈에서 동굴 입구를 찾았다. 물이 가장 많이 빠졌을 때만 드러난다.', why: '앞에서부터 가면 갈림길이 많지만, 끝에서 거꾸로 오면 길이 거의 하나로 좁혀져요.',
    fresh: () => ({ p: [0] }),
    mount(b, S, api) {
      add(b, table('sea', '#2590a0', 5)); const R = grid(25, i => { const [x, y] = c(i), g = add(b, `<ellipse class="r" cx="${x}" cy="${y + 6}" rx="50" ry="46" fill="#bff6ee" opacity=".25"/>${cut(`M${x - 40} ${y - 8}q2-30 34-32 34-4 44 22 8 32-14 46-26 14-50 2-18-12-14-38z`, i === 24 ? '#ffd55c' : ['#a9b4c2', '#b8ad9c', '#9fb3b0'][i * 7 % 3], 7, 3.4)}${shine(x - 12, y - 25, 15, 5, -14)}${i === 24 ? `<g transform="translate(${x} ${y + 4})"><circle r="34" fill="url(#glow)"/>${cut('M-12 14v-24h24v24z', '#fff2b0', 2)}${cut('M-16-10h32l-8-10H-8z', '#ef4b3a', 0)}${cut('M-16 14h32v7h-32z', '#ef4b3a', 0)}</g>` : T(x, y + 15, 40, L.HOP.g[i])}`); press(g, `${(i / 5 | 0) + 1}째 줄 ${i % 5 + 1}째 돌`, () => { const q = S.st.p.at(-1); if (i === q) return; if (!L.hopTo(q).includes(i)) { sfx('no'); return api.say(q === 24 ? '' : `지금 돌에서는 똑바로 ${L.HOP.g[q]}칸 뛰어야 해요`); } S.st.p.push(i); sfx('put'); draw(); api.save(); if (i !== 24 && !L.hopTo(i).length) api.say('더 뛸 곳이 없어요. 되돌리기를 누르세요'); }); return g; });
      const tr = add(b, ''), me = add(b, `<g transform="translate(6 -58)">${who('끼루', .3)}</g>`); me.classList.add('mv'); me.style.pointerEvents = 'none'; tr.style.pointerEvents = 'none';
      const draw = () => { const p = S.st.p, q = p.at(-1), n = L.hopTo(q); R.forEach((g, i) => { const e = g.querySelector('.r'); e.setAttribute('fill', q !== 24 && n.includes(i) ? '#ffe27a' : '#bff6ee'); e.setAttribute('opacity', q !== 24 && n.includes(i) ? .85 : .25); }); tr.innerHTML = p.length > 1 ? `<path d="M${p.map(c).join('L')}" fill="none" stroke="#fff6d8" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round" stroke-linejoin="round"/>` : ''; at(me, ...c(q)); };
      return draw;
    },
    done: s => s.p.at(-1) === 24, steps: () => { const w = L.bfs(0, L.hopTo, p => p === 24); return w.map((_, i) => ({ p: w.slice(0, i + 1) })); },
  });
}

// 모빌 ---------------------------------------------------------
{
  const U = 48, V = 36, FC = ['#8cc3dc', '#f4a9c0', '#ffd55c', '#7fd0a0', '#4f86bd'], sz = [.8, .9, 1, 1.12, 1.3];
  put({
    id: 'mobile', name: '기우뚱 모빌', lv: 2, who: '은초', say: '노을이가 해마다 만들던 고래 모빌이야. 떨어진 물고기들을 다시 달아 다오.', color: '#a9a0e0', motif: '별',
    text: '물고기 다섯 마리를 고리에 달아 막대 세 개를 모두 반듯하게 만드세요. 가운데에서 먼 고리일수록 더 큰 힘으로 당겨요. 막대의 눈금 한 칸이 거리 1이에요.',
    hints: ['막대 양쪽에서 (무게) × (거리)가 같으면 반듯해요. 왼쪽 작은 막대는 거리가 1과 2예요.', '왼쪽 작은 막대에는 한쪽이 다른 쪽의 두 배인 짝이, 오른쪽 작은 막대에는 세 배인 짝이 달려요.', '오른쪽 작은 막대에 1과 3, 왼쪽 작은 막대에 4와 2, 큰 막대에 바로 6을 다세요.'],
    clue: '노을 씨의 모빌 맨 아래에는 큰 고래와 작은 고래가 나란히 달려 있었다.', why: '작은 막대에 두 배인 짝과 세 배인 짝이 필요하니 2와 4, 1과 3이에요. 남은 6을 큰 막대에 달면 3×6 = 3×4 + 1×6으로 딱 맞아요.',
    fresh: () => ({ h: [-1, -1, -1, -1, -1] }),
    mount(b, S, api) {
      add(b, table('night', '#3b3f94', 8) + `<path d="${rr(40, 478, 520, 92, 18)}" fill="#0b1230" opacity=".45"/><path d="M300 22v34" stroke="#d9a441" stroke-width="4"/>`);
      const g = add(b, ''), hk = [0, 1, 2, 3, 4].map(k => { const e = add(b, `<circle class="hook" r="26" fill="#fff6d8" opacity=".16"/><path d="M0-22v14q0 14 10 12 8-3 5-11" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round"/>`); e.style.pointerEvents = 'none'; return e; });
      const N = L.MOB.w.map((w, i) => { const e = add(b, `<rect x="-44" y="-34" width="88" height="68" fill="transparent"/><path class="ln" d="M0-22V-8" stroke="#ffe08a" stroke-width="3"/><g transform="translate(0 12)">${fish(FC[i], sz[i])}</g>${W(4, 20, 24, w)}`); e.classList.add('mv'); const set = k => { const h = S.st.h; const o = h.indexOf(i); if (o >= 0) h[o] = -1; if (k >= 0) h[k] = i; sfx('put'); api.save(); draw(); }; hand(e, { down: () => { b.appendChild(e); sfx('pick'); }, move: p => at(e, ...p), up: p => { let k = -1, m = 52; if (p) pos.forEach((q, j) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) m = d, k = j; }); set(k); }, tap: () => set(S.st.h.includes(i) ? -1 : S.st.h.indexOf(-1)) }); key(e, `무게 ${w} 물고기`, () => { const o = S.st.h.indexOf(i); let k = o; do k++; while (k < 5 && S.st.h[k] >= 0); set(k < 5 ? k : -1); }); return e; });
      let pos = [];
      const bar = (x, y, l, r, u, t) => { const a = Math.max(-1, Math.min(1, t / 6)) * 13, k = a * Math.PI / 180, e = d => [x + d * u * Math.cos(k), y + d * u * Math.sin(k)]; let s = ''; for (let i = -l; i <= r; i++) if (i) s += `<circle cx="${i * u}" r="4" fill="#5a3208"/>`; return [e, `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${rr(-l * u - 12, -7, (l + r) * u + 24, 14, 7)}" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/>${s}<circle r="9" fill="${t ? '#ef4b3a' : '#7fd0a0'}" stroke="#5a3208" stroke-width="3"/></g>`]; };
      const draw = () => { const [r, a, c] = L.mobTilt(S.st.h), M = L.MOB; const [e0, h0] = bar(300, 66, M.p, M.q, U, r); const A = e0(-M.p), B = e0(M.q), D = e0(M.r); const [e1, h1] = bar(A[0], A[1] + 96, M.a[0], M.a[1], V, a), [e2, h2] = bar(B[0], B[1] + 176, M.b[0], M.b[1], V, c); pos = [e1(-M.a[0]), e1(M.a[1]), e2(-M.b[0]), e2(M.b[1]), D].map((q, i) => [q[0], q[1] + [96, 60, 60, 96, 60][i]]); const st = (p, q) => `<path d="M${p}L${q}" stroke="#ffe08a" stroke-width="3"/>`; const E = [e1(-M.a[0]), e1(M.a[1]), e2(-M.b[0]), e2(M.b[1]), D]; g.innerHTML = st(A, [A[0], A[1] + 96]) + st(B, [B[0], B[1] + 176]) + E.map((q, i) => st(q, [q[0], pos[i][1] - 22])).join('') + h0 + h1 + h2; hk.forEach((q, i) => { at(q, ...pos[i]); q.style.opacity = S.st.h[i] < 0 ? 1 : 0; }); N.forEach((n, i) => { const k = S.st.h.indexOf(i); k >= 0 ? at(n, ...pos[k]) : at(n, 92 + i * 104, 518); n.querySelector('.ln').style.opacity = k >= 0 ? 1 : 0; }); };
      return draw;
    },
    done: s => L.mobDone(s.h), steps: () => [[-1, -1, 0, -1, -1], [-1, -1, 0, 2, -1], [3, -1, 0, 2, -1], [3, 1, 0, 2, -1], [3, 1, 0, 2, 4]].map(h => ({ h })),
  });
}

// 가방 싸기 ----------------------------------------------------
{
  const U = 60, GX = 120, GY = 44, col = ['#ef6a4a', '#4fa3c8', '#f0b03a', '#7fc08a', '#b07ac0', '#e88aa8', '#5b78c8'], home = [[70, 408], [150, 462], [252, 406], [340, 408], [384, 482], [62, 500], [462, 408]], k = .56;
  put({
    id: 'pack', name: '가방 싸기', lv: 2, who: '여울', say: '노을 할아버지가 챙겨 간 짐이래요. 이걸 다 가방 하나에 넣었다고요?', color: '#e0b070', motif: '열쇠',
    text: '짐 일곱 개를 가방 안에 빈틈없이 넣으세요. 짐은 돌리거나 뒤집을 수 없어요.',
    hints: ['구석부터 채우세요. 구석에 꼭 맞는 모양은 몇 개 없어요.', '왼쪽 위 구석에는 빨간 짐, 오른쪽 위 구석에는 노란 짐이 들어가요.', '왼쪽 아래에는 분홍 짐, 오른쪽 아래에는 남색 짐을 넣고 가운데를 맞추세요.'],
    clue: '노을 씨는 사흘 치 도시락과 배에 다는 작은 등불을 챙겨 떠났다. 멀리 갈 생각은 아니었다.', why: '돌릴 수 없으니 구석에 맞는 짐부터 정해지고, 나머지는 하나씩 따라와요. 넣는 방법은 한 가지예요.',
    fresh: () => ({ p: Array(7).fill(null) }),
    mount(b, S, api) {
      add(b, table('felt', '#4a8f7a', 5) + `<path d="M230 40q0-26 70-26t70 26" fill="none" stroke="#5a2c18" stroke-width="13"/>${cut(rr(GX - 22, GY - 16, U * 6 + 44, U * 5 + 34, 24), '#b5673a', 9, 5)}<path d="${rr(GX - 12, GY - 6, U * 6 + 24, U * 5 + 14, 16)}" fill="none" stroke="#ffd9a0" stroke-width="3" stroke-dasharray="9 7"/><path d="M${GX} ${GY}h${U * 6}v${U * 5}H${GX}z" fill="#4a2414"/><path d="${grid(5, i => `M${GX + (i + 1) * U} ${GY}v${U * 5}`).join('')}${grid(4, i => `M${GX} ${GY + (i + 1) * U}h${U * 6}`).join('')}" stroke="#7a4426" stroke-width="2"/>`);
      const N = L.PACK.pcs.map((c, i) => { const has = (x, y) => c.some(q => q[0] === x && q[1] === y), g = add(b, `<g class="z"><g class="s1" opacity=".35">${c.map(([x, y]) => `<rect x="${x * U + 3}" y="${y * U + 7}" width="${U}" height="${U}" fill="#04121c"/>`).join('')}</g>${c.map(([x, y]) => `<rect x="${x * U}" y="${y * U}" width="${U + .6}" height="${U + .6}" fill="${col[i]}"/><path d="${has(x, y - 1) ? '' : `M${x * U} ${y * U + 5}h${U}`}" stroke="#fff" stroke-width="7" opacity=".45"/><path d="${has(x, y + 1) ? '' : `M${x * U} ${y * U + U - 5}h${U}`}" stroke="#1c1030" stroke-width="8" opacity=".25"/>`).join('')}<path d="${c.map(([x, y]) => (has(x, y - 1) ? '' : `M${x * U} ${y * U}h${U}`) + (has(x, y + 1) ? '' : `M${x * U} ${y * U + U}h${U}`) + (has(x - 1, y) ? '' : `M${x * U} ${y * U}v${U}`) + (has(x + 1, y) ? '' : `M${x * U + U} ${y * U}v${U}`)).join('')}" stroke="${dark(col[i])}" stroke-width="4.5" stroke-linecap="round"/>${c.map(([x, y]) => `<circle cx="${x * U + U / 2}" cy="${y * U + U / 2}" r="7" fill="#fff" opacity=".3"/>`).join('')}</g>`); g.classList.add('mv'); let off;
        hand(g, { down: p => { b.appendChild(g); const q = S.st.p[i]; off = q ? [p[0] - GX - q[0] * U, p[1] - GY - q[1] * U] : [(p[0] - home[i][0]) / k, (p[1] - home[i][1]) / k]; sfx('pick'); }, move: p => at(g, p[0] - off[0], p[1] - off[1] - 14), up: p => { let n = null; if (p) { const x = Math.round((p[0] - off[0] - GX) / U), y = Math.round((p[1] - off[1] - 14 - GY) / U); if (L.packFits(S.st.p, i, x, y)) n = [x, y]; } S.st.p[i] = n; sfx('put'); draw(); api.save(); }, tap: () => { S.st.p[i] = null; draw(); api.save(); } }); key(g, `짐 ${i + 1}`, () => { }); return g; });
      const draw = () => N.forEach((g, i) => { const q = S.st.p[i]; q ? at(g, GX + q[0] * U, GY + q[1] * U) : at(g, ...home[i], ` scale(${k})`); });
      return draw;
    },
    done: s => s.p.every(Boolean), steps: () => { const o = [], p = Array(7).fill(null); L.PACK.home.forEach((h, i) => { p[i] = h; o.push({ p: [...p] }); }); return o; },
  });
}

// 굴러가는 상자 ------------------------------------------------
{
  const U = 122, O = 56, q = 46, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  put({
    id: 'roll', name: '굴러가는 상자', lv: 3, who: '무진', say: '이 상자는 들 수 없어. 옆으로 넘겨서 굴려야 하네. 빨간 면이 위로 오게 놓아 주게.', color: '#c99a6a', motif: '열쇠',
    text: '상자를 옆 칸으로 굴려 노란 자리까지 옮기세요. 도착했을 때 등불이 그려진 빨간 면이 위로 와야 해요. 웅덩이로는 못 가요.',
    hints: ['같은 쪽으로 네 번 굴리면 처음 면이 다시 위로 와요. 하지만 그럴 자리가 없네요.', '옆으로 굴리고, 위아래로 굴리고, 다시 옆으로 굴리면 면이 돌아앉아요. 작은 고리를 돌아 보세요.', '열 번이면 돼요. 빨간 면이 바닥에 닿을 때 어디로 가는지 테두리 색으로 따라가 보세요.'],
    clue: '부두에 온 상자에는 노을 씨가 주문한 배 등불이 있었다. 먼 바다의 그 불빛과 빛깔이 같다.', why: '곧장 가면 빨간 면이 옆이나 바닥에 가요. 고리를 한 바퀴 돌면 같은 칸에 와도 면이 바뀌어 있어요.',
    fresh: () => ({ p: 0, f: 0, n: 0 }),
    mount(b, S, api) {
      const c = p => [O + (p % 4 + .5) * U, O + ((p >> 2) + .5) * U];
      add(b, table('stone', '#9a8f80', 7) + grid(16, i => { const [x, y] = c(i); return L.ROLL.hole.includes(i) ? `${cut(`M${x - 48} ${y}q4-44 44-44t52 40q-6 46-50 46t-46-42z`, '#2f8fae', 0, 4)}<path d="M${x - 24} ${y - 6}q12-8 24 0t24 0M${x - 30} ${y + 14}q12-8 24 0t24 0" stroke="#bdf0fa" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<path d="${rr(x - 55, y - 55, 110, 110, 14)}" fill="${i === 15 ? '#ffd55c' : '#e9dcc0'}" opacity="${i === 15 ? .95 : .35}" stroke="#4a3a2a" stroke-width="3"/>${i === 15 ? `<circle cx="${x}" cy="${y}" r="40" fill="none" stroke="#b9862f" stroke-width="5" stroke-dasharray="9 8"/>` : ''}`; }).join(''));
      const hit = add(b, '<rect x="40" y="40" width="520" height="520" fill="transparent"/>'), g = add(b, ''); g.classList.add('mv'); g.style.pointerEvents = 'none';
      const go = d => { const r = L.roll(S.st.p, S.st.f, ...d); if (!r) { sfx('no'); return; } S.st = { p: r[0], f: r[1], n: S.st.n + 1 }; sfx('slide'); sfx('put'); draw(); api.save(); if (r[0] === 15 && r[1]) api.say('자리는 맞는데 빨간 면이 위가 아니에요'); };
      hand(hit, { move: () => { }, up: (p, s) => p && go(swipe(p, s)), tap: p => { const [x, y] = c(S.st.p), dx = p[0] - x, dy = p[1] - y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 50) go(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); } }); arrows(hit, go, '상자.');
      const t = add(b, ''); t.style.pointerEvents = 'none';
      const draw = () => { const f = S.st.f, w = '#c98a50', r = '#e5402f', col = k => f === k ? r : w, a = 34; const tz = (k, d) => `<path d="${d}" fill="${col(k)}" stroke="#4a2414" stroke-width="3.4" stroke-linejoin="round"/>`; g.innerHTML = `<rect x="${-q + 4}" y="${-q + 9}" width="${2 * q + 4}" height="${2 * q + 6}" rx="8" fill="#04121c" opacity=".4"/>${tz(2, `M${-q - 6} ${-q - 6}L${-a} ${-a}V${a}L${-q - 6} ${q + 6}z`)}${tz(3, `M${q + 6} ${-q - 6}L${a} ${-a}V${a}L${q + 6} ${q + 6}z`)}${tz(5, `M${-q - 6} ${-q - 6}L${-a} ${-a}H${a}L${q + 6} ${-q - 6}z`)}${tz(4, `M${-q - 6} ${q + 6}L${-a} ${a}H${a}L${q + 6} ${q + 6}z`)}<rect x="${-q - 6}" y="${-q - 6}" width="${2 * q + 12}" height="${2 * q + 12}" fill="url(#shade)"/><rect x="${-a}" y="${-a}" width="${2 * a}" height="${2 * a}" fill="${f ? '#e0a868' : r}" stroke="#4a2414" stroke-width="3.4"/>${f ? `<path d="M${-a} ${-10}h${2 * a}M${-a} 12h${2 * a}" stroke="#8a5428" stroke-width="3"/>` : `<g>${cut('M-10 14v-22h20v22z', '#ffe27a', 0)}${cut('M-14-8h28l-8-11h-12z', '#fffaf0', 0)}${cut('M-14 14h28v7h-28z', '#fffaf0', 0)}</g>`}`; at(g, ...c(S.st.p)); t.innerHTML = W(300, 577, 19, `빨간 면: ${['위', '바닥', '왼쪽', '오른쪽', '아래쪽 옆', '위쪽 옆'][f]} · ${S.st.n}번`); };
      return draw;
    },
    done: s => s.p === 15 && s.f === 0, steps: () => L.bfs([0, 0], ([p, f]) => D.map(d => L.roll(p, f, ...d)).filter(Boolean), ([p, f]) => p === 15 && !f).map(([p, f], n) => ({ p, f, n })),
  });
}

// 열여섯 창문 --------------------------------------------------
{
  const U = 116, O = 68;
  put({
    id: 'lamps', name: '열여섯 창문', lv: 3, who: '보름', say: '이 집은 배선이 엉켜서, 창문 하나를 끄면 옆집까지 바뀌어요!', color: '#7f96d8', motif: '등불',
    text: '창문을 누르면 그 창문과 위아래 왼쪽 오른쪽 창문의 불이 켜지거나 꺼져요. 모든 불을 끄세요.',
    hints: ['같은 창문을 두 번 누르면 안 누른 것과 같아요. 누르는 순서도 상관없어요.', '맨 윗줄에 켜진 불은 바로 아랫줄 창문을 눌러 끄세요. 그렇게 한 줄씩 내려가 보세요.', '윗줄을 끄려고 아랫줄을 누르는 일을 맨 아랫줄까지 되풀이하세요. 이 집에서는 그러면 마지막 줄까지 저절로 다 꺼져요.'],
    clue: '마을 불을 모두 끄자, 바다 밑에서 낮고 긴 노랫소리가 들렸다.', why: '윗줄의 불은 바로 아랫줄로만 끄기로 정하면 할 일이 하나로 정해져요. 끝까지 내려오면 다 꺼져요. 가장 적게는 다섯 번이에요.',
    fresh: () => ({ m: L.LAMP.start, n: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#a5566a', 2));
      const N = grid(16, i => { const x = O + i % 4 * U, y = O + (i >> 2) * U, g = add(b, `<circle class="gw" cx="${x + 58}" cy="${y + 58}" r="82" fill="url(#glow)"/>${cut(`M${x + 14} ${y + 104}V${y + 44}q44-52 88 0v60z`, '#f3e2c0', 4, 3.4)}<path class="p" d="M${x + 24} ${y + 95}V${y + 48}q34-40 68 0v47z" stroke="#4a2414" stroke-width="3.4"/><path d="M${x + 58} ${y + 28}v67M${x + 24} ${y + 64}h68" stroke="#4a2414" stroke-width="5"/><path d="M${x + 32} ${y + 58}l14-18" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>${cut(`M${x + 8} ${y + 100}h100v10h-100z`, '#d2452f', 3, 3)}`); press(g, `${(i >> 2) + 1}째 줄 ${i % 4 + 1}째 창문`, () => { S.st = { m: L.lampPress(S.st.m, i), n: S.st.n + 1 }; sfx('tap'); draw(); api.save(); }); return g; });
      const t = add(b, ''), draw = () => { N.forEach((g, i) => { const on = S.st.m >> i & 1; g.querySelector('.p').setAttribute('fill', on ? '#ffdf6a' : '#1c3352'); g.querySelector('.gw').style.opacity = on ? .7 : 0; }); t.innerHTML = W(300, 52, 19, `켜진 창문 ${S.st.m.toString(2).split('1').length - 1}개 · ${S.st.n}번 누름`); };
      return draw;
    },
    done: s => !s.m, steps: () => L.bfs(L.LAMP.start, m => grid(16, i => L.lampPress(m, i)), m => !m).map((m, n) => ({ m, n })),
  });
}

// 줄 서기 ------------------------------------------------------
P.push({
  ...flag, id: 'line', name: '빵집 앞 다섯 사람', lv: 2, who: '보름', say: '그날 아침 우리 가게 앞에 누가 어떤 순서로 섰더라?', color: '#f0c070', motif: '빵', check: 1,
  text: '네 가지 말이 모두 맞도록 다섯 사람을 줄 세우세요. 사람을 끌거나, 두 사람을 차례로 누르면 자리가 바뀌어요. 왼쪽이 맨 앞이에요.',
  hints: ['덕배와 무진은 늘 붙어 다녀요. 둘을 한 덩어리로 묶어 생각하세요.', '덕배는 보름보다 뒤, 무진은 덕배 바로 뒤예요. 보름, 덕배, 무진 순서가 나와요.', '보름과 반디 사이에 한 사람만 들어가고 반디가 은초보다 앞이려면, 반디가 맨 앞이에요.'],
  clue: '바닷가에서 가장 먼저 온 사람은 반디였다. 검은 등이 물 위로 올라왔다가 사라지는 걸 봤다고 한다.', why: '보름 뒤에 덕배와 무진이 붙어 서니, 보름과 반디 사이의 한 사람은 은초예요. 순서는 반디, 은초, 보름, 덕배, 무진이에요.',
  fresh: () => ({ p: [...L.LINE.start], sel: -1 }),
  mount(b, S, api) {
    add(b, table('wood', '#c08048', 14) + L.LINE.clue.map((t, i) => `<g transform="translate(44 ${40 + i * 62})">${cut(rr(0, 0, 512, 50, 14), '#fffaf0', 4, 3)}<circle cx="28" cy="25" r="14" fill="#ef4b3a" stroke="#7d1524" stroke-width="2.4"/>${T(28, 32, 19, i + 1, '#fff')}<text x="56" y="34" font-size="24" font-weight="700" fill="${C.ink}">${t}</text></g>`).join('') + `<path d="${rr(34, 320, 532, 200, 20)}" fill="#0b1230" opacity=".4"/>` + W(76, 552, 20, '← 맨 앞') + W(520, 552, 20, '맨 뒤'));
    const X = k => 90 + k * 105, fr = add(b, ''), N = L.LINE.who.map((n, i) => { const g = add(b, `<ellipse class="s1" cx="4" cy="62" rx="44" ry="13" fill="#04121c" opacity=".5"/>${cut(rr(-50, -64, 100, 128, 16), ['#ffb38a', '#c9b6ea', '#ffc2d0', '#9fd0dc', '#a9dcb4'][i], 5, 3.4)}<g transform="translate(-46 -62)">${who(n, .46)}</g>${W(0, 56, 22, n)}`); g.classList.add('mv'); const sw = k => { const p = S.st.p, a = p.indexOf(i); [p[a], p[k]] = [p[k], p[a]]; S.st.sel = -1; sfx('put'); api.save(); draw(); }; hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, p[0], p[1]), up: p => { if (!p) return draw(); sw(Math.max(0, Math.min(4, Math.round((p[0] - 90) / 105)))); }, tap: () => { const s = S.st; if (s.sel < 0) s.sel = i; else if (s.sel === i) s.sel = -1; else return sw(s.p.indexOf(s.sel)); draw(); } }); key(g, n, () => { const s = S.st; if (s.sel < 0) { s.sel = i; draw(); } else sw(s.p.indexOf(s.sel)); }); return g; });
    const draw = () => { N.forEach((g, i) => at(g, X(S.st.p.indexOf(i)), 420)); fr.innerHTML = S.st.sel >= 0 ? `<path d="${rr(X(S.st.p.indexOf(S.st.sel)) - 57, 349, 114, 142, 20)}" fill="#ffe27a"/>` : ''; };
    return draw;
  },
  done: s => L.LINE.ok.every(f => f(s.p)), no: s => `${L.LINE.ok.findIndex(f => !f(s.p)) + 1}번 말이 안 맞아요`,
  steps: () => [[4, 2, 3, 1, 0], [4, 1, 3, 2, 0], [4, 1, 2, 3, 0], [4, 1, 2, 0, 3]].map(p => ({ p, sel: -1 })),
});

// 동굴 전선 ----------------------------------------------------
{
  const U = 87, O = 39, col = ['#ff5a4a', '#ffd23a', '#5fd07a', '#5ab8ff', '#e07aff'], c = i => [O + (i % 6 + .5) * U, O + ((i / 6 | 0) + .5) * U];
  put({
    id: 'wire', name: '동굴 전선', lv: 3, who: '무진', say: '같은 색 전구끼리 이어 주게. 물이 샐 틈이 없게, 바닥을 전선으로 다 덮어야 해.', color: '#7aa8c8', motif: '등불',
    text: '같은 색 전구 두 개를 끌어서 이으세요. 전선끼리 겹치면 안 되고, 빈칸이 하나도 남으면 안 돼요.',
    hints: ['벽을 따라 도는 긴 전선부터 생각하세요. 구석 칸은 지나는 길이 하나뿐이에요.', '왼쪽 위 빨간 전선은 윗벽과 오른쪽 벽을 따라가요.', '보라 전선은 아랫벽과 왼쪽 벽을 따라 돌아요. 남은 셋은 안쪽에서 이으세요.'],
    clue: '동굴 안쪽에 불이 켜졌다. 벽에 눈금이 서른 개 새겨져 있고, 날짜는 모두 같은 날이다.', why: '빈칸이 없어야 하니 구석 칸이 길을 정해 주고, 바깥 두 전선이 정해지면 안쪽은 하나씩 풀려요.',
    fresh: () => ({ p: L.WIRE.ends.map(() => []) }),
    mount(b, S, api) {
      add(b, table('stone', '#56657e', 9) + `<path d="${rr(O - 6, O - 6, U * 6 + 12, U * 6 + 12, 14)}" fill="#0b1230" opacity=".62"/><path d="${grid(5, i => `M${O + (i + 1) * U} ${O}v${U * 6}M${O} ${O + (i + 1) * U}h${U * 6}`).join('')}" stroke="#4a628a" stroke-width="2.4"/>`);
      const bg = add(b, ''), w = add(b, ''); add(b, L.WIRE.ends.map((e, i) => e.map(k => { const [x, y] = c(k); return `<circle cx="${x}" cy="${y}" r="42" fill="url(#glow)" opacity=".5"/>${ball(x, y, 27, col[i], 4)}${shine(x - 9, y - 12, 8, 4, -36, .9)}`; }).join('')).join(''));
      const hit = add(b, `<path d="M${O} ${O}h${U * 6}v${U * 6}H${O}z" fill="transparent"/>`), cell = p => { const x = Math.floor((p[0] - O) / U), y = Math.floor((p[1] - O) / U); return x >= 0 && y >= 0 && x < 6 && y < 6 ? y * 6 + x : -1; }; let cur = -1;
      const full = q => q.length > 1 && L.WIRE.ends.some(e => e.includes(q[0]) && e.includes(q.at(-1)));
      const step = k => { const p = S.st.p, q = p[cur], h = q.at(-1); if (k < 0 || k === h) return; const j = q.indexOf(k); if (j >= 0) { q.length = j + 1; return sfx('tap'); } if (!L.next6(h, k) || full(q)) return; const e = L.WIRE.ends.findIndex(v => v.includes(k)); if (e >= 0 && e !== cur) return; p.forEach((r, i) => { const m = r.indexOf(k); if (i !== cur && m >= 0) r.length = m; }); q.push(k); sfx(full(q) ? 'put' : 'tap'); };
      hand(hit, { down: p => { const k = cell(p), e = L.WIRE.ends.findIndex(v => v.includes(k)); if (e >= 0) { cur = e; S.st.p[e] = [k]; } else { cur = S.st.p.findIndex(q => q.includes(k)); if (cur < 0) return false; S.st.p[cur].length = S.st.p[cur].indexOf(k) + 1; } draw(); }, move: p => { const k = cell(p); if (k < 0) return; for (let n = 0; n < 12; n++) { const h = S.st.p[cur].at(-1); if (h === k) break; const dx = k % 6 - h % 6, dy = (k / 6 | 0) - (h / 6 | 0), m = Math.abs(dx) >= Math.abs(dy) ? h + Math.sign(dx) : h + 6 * Math.sign(dy), l = S.st.p[cur].length; step(m); if (S.st.p[cur].length === l) break; } draw(); }, up: () => { S.st.p.forEach(q => { if (q.length === 1) q.length = 0; }); draw(); api.save(); }, tap: () => { S.st.p.forEach(q => { if (q.length === 1) q.length = 0; }); draw(); api.save(); } });
      const draw = () => { bg.innerHTML = S.st.p.map((q, i) => q.map(k => `<rect x="${O + k % 6 * U + 3}" y="${O + (k / 6 | 0) * U + 3}" width="${U - 6}" height="${U - 6}" rx="10" fill="${col[i]}" opacity=".24"/>`).join('')).join(''); w.innerHTML = S.st.p.map((q, i) => q.length > 1 ? `<path d="M${q.map(c).join('L')}" fill="none" stroke="${dark(col[i], .6)}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="M${q.map(c).join('L')}" fill="none" stroke="${col[i]}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M${q.map(c).join('L')}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".45" transform="translate(-3 -5)"/>` : '').join(''); };
      return draw;
    },
    done: s => L.wireDone(s.p), steps: () => { const o = [], p = L.WIRE.ends.map(() => []); L.WIRE.sol.forEach((q, i) => { p[i] = q; o.push({ p: [...p] }); }); return o; },
  });
}

// 케이크 -------------------------------------------------------
{
  const { berry, r } = L.CAKE;
  put({
    id: 'cake', name: '일곱 조각 케이크', lv: 2, who: '보름', say: '딸기가 일곱 개니까 일곱 조각으로요. 칼질은 딱 세 번만요!', color: '#f7b8c8', motif: '빵',
    text: '케이크를 가로질러 끌면 끝에서 끝까지 똑바로 잘려요. 세 번만 잘라 조각마다 딸기가 하나씩 있게 하세요.',
    hints: ['세 번을 모두 한가운데에서 만나게 자르면 여섯 조각뿐이에요.', '세 줄이 서로 만나되 한 점에서 만나지 않게 하면, 가운데에 작은 세모 조각이 하나 더 생겨요.', '가운데 딸기 하나를 세 줄로 둘러싸는 세모를 만든다고 생각하세요.'],
    clue: '케이크를 주문한 사람은 노을 씨였다. “새끼가 태어난 지 꼭 한 해 되는 밤이라서요.”', why: '새 줄은 앞의 줄들과 만날 때마다 조각을 하나씩 더 만들어요. 1에 1, 2, 3을 더해 일곱 조각이에요.',
    fresh: () => ({ l: [] }),
    mount(b, S, api) {
      add(b, table('felt', '#4f9aa8', 6) + `<ellipse cx="306" cy="322" rx="${r + 36}" ry="${r + 34}" fill="#04121c" opacity=".35"/><circle cx="300" cy="306" r="${r + 32}" fill="#e9eef2" stroke="#5b7f8a" stroke-width="4"/><circle cx="300" cy="304" r="${r + 20}" fill="none" stroke="#9fc0d0" stroke-width="3"/><circle cx="300" cy="312" r="${r + 3}" fill="#c9783a" stroke="#5a2a18" stroke-width="4"/><circle cx="300" cy="300" r="${r}" fill="#fff3e6" stroke="#5a2a18" stroke-width="3.4"/><circle cx="300" cy="300" r="${r}" fill="url(#shade)" opacity=".5"/>${grid(24, i => { const a = i * Math.PI / 12; return ball(300 + Math.cos(a) * (r - 17), 300 + Math.sin(a) * (r - 17), 11, '#fffaf4', 2); }).join('')}`);
      const cutg = add(b, ''), live = add(b, ''); add(b, berry.map(([x, y]) => `<g transform="translate(${x} ${y})">${cut('M0 22q-26-14-21-33 9-14 21-7 12-7 21 7 5 19-21 33z', '#ee2f45', 4)}<g fill="#ffe27a"><circle cx="-9" cy="-3" r="2"/><circle cx="3" cy="-7" r="2"/><circle cx="10" cy="1" r="2"/><circle cx="-2" cy="7" r="2"/></g>${cut('M-13-17q13 7 26 0-5-9-13-7-8-2-13 7z', '#4fa35e', 0, 2)}</g>`).join(''));
      const ang = p => Math.atan2(p[1] - 300, p[0] - 300) * 180 / Math.PI, ext = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], a = dx * dx + dy * dy, B = (p[0] - 300) * dx + (p[1] - 300) * dy, c = (p[0] - 300) ** 2 + (p[1] - 300) ** 2 - r * r, D = B * B - a * c; if (a < 900 || D <= 0) return null; const t = [(-B - Math.sqrt(D)) / a, (-B + Math.sqrt(D)) / a]; return t.map(k => Math.round(ang([p[0] + dx * k, p[1] + dy * k]) * 10) / 10); };
      const hit = add(b, '<rect x="20" y="20" width="560" height="560" fill="transparent"/>');
      const knife = (l, o = 1) => { const [p, q] = L.chord(l); return `<path d="M${p}L${q}" stroke="#7a3a22" stroke-width="11" stroke-linecap="round" opacity="${o}"/><path d="M${p}L${q}" stroke="#c9783a" stroke-width="5" stroke-linecap="round" opacity="${o}"/>`; };
      hand(hit, { move: (p, s) => { if (S.st.l.length >= 3) return; const e = ext(s, p); live.innerHTML = e ? `${knife(e, .5)}` : ''; }, up: (p, s) => { live.innerHTML = ''; if (!p) return; if (S.st.l.length >= 3) { sfx('no'); return api.say('세 번 다 잘랐어요. 되돌리거나 처음부터 하세요'); } const e = ext(s, p); if (!e) return; if (berry.some(q => L.cakeSign([e], q)[0] === 0)) { sfx('no'); return api.say('딸기가 잘려요. 조금 비켜서 잘라요'); } S.st.l.push(e); sfx('slide'); draw(); api.save(); if (S.st.l.length === 3 && !L.cakeDone(S.st.l)) api.say('딸기가 둘 이상 든 조각이 있어요'); }, tap: () => api.say('케이크를 가로질러 길게 끌어 보세요') });
      const t = add(b, ''), draw = () => { cutg.innerHTML = S.st.l.map(l => knife(l)).join(''); t.innerHTML = W(300, 578, 20, `${S.st.l.length} / 3번 자름`); };
      return draw;
    },
    done: s => L.cakeDone(s.l), steps: () => [1, 2, 3].map(n => ({ l: L.CAKE.sol.slice(0, n) })),
  });
}

// 마지막: 동굴 물길 --------------------------------------------
{
  const U = 84, O = 48;
  put({
    id: 'pipe', name: '동굴 물길', lv: 3, last: 1, who: '반디', say: '동굴에 물이 가득해서 안이 안 보여요. 관을 이어서 물을 빼 주세요!', color: '#6fc0c8', motif: '물결',
    text: '관을 누르면 돌아가요. 왼쪽 위에서 들어온 물이 모든 관을 지나 오른쪽 아래로 빠지게 이으세요. 새는 끝이 하나도 없어야 해요.',
    hints: ['벽 쪽 관부터 보세요. 벽으로 뚫린 끝이 있으면 물이 새요.', '구석의 관은 놓는 방법이 거의 하나뿐이에요. 구석에서 안쪽으로 맞춰 가세요.', '파란 관은 물이 닿은 곳이에요. 물이 닿은 끝에서 한 칸씩 이어 가면 돼요.'],
    clue: '', why: '물이 한 방울도 새지 않고 동굴 밖으로 빠져나갔어요.',
    fresh: () => ({ m: [...L.PIPE.start] }),
    mount(b, S, api) {
      add(b, table('stone', '#4f7f8c', 11) + `<path d="${rr(O - 6, O - 6, U * 6 + 12, U * 6 + 12, 12)}" fill="#0b1230" opacity=".5"/><path d="M14 ${O + U / 2 - 15}h34v30H14z" fill="#5ab8ff" stroke="#17345c" stroke-width="4"/><path d="M552 ${O + U * 5.5 - 15}h34v30h-34z" fill="#8a97a8" stroke="#17345c" stroke-width="4"/>`);
      const T0 = [0, 1, 2, 3].map(() => 0), turn = S.st.m.map(() => 0);
      const N = grid(36, i => { const x = O + (i % 6 + .5) * U, y = O + ((i / 6 | 0) + .5) * U, g = add(b, `<rect x="${x - 40}" y="${y - 40}" width="80" height="80" rx="9" fill="#35506e" opacity=".55" stroke="#5f82a8" stroke-width="2"/><g class="mv q"></g>`); press(g, `${(i / 6 | 0) + 1}째 줄 ${i % 6 + 1}째 관`, () => { S.st.m[i] = L.spin4(S.st.m[i]); turn[i]++; sfx('tap'); draw(); api.save(); }); return [g.querySelector('.q'), x, y]; });
      const base = [...S.st.m];
      const draw = () => { const { wet } = L.pipeFlow(S.st.m); N.forEach(([g, x, y], i) => { let v = base[i]; for (let k = 0; k < turn[i] % 4; k++) v = L.spin4(v); if (v !== S.st.m[i]) { base[i] = S.st.m[i]; turn[i] = 0; } const m = base[i], on = wet.has(i), arm = [[1, 'M0 0V-42'], [2, 'M0 0H42'], [4, 'M0 0V42'], [8, 'M0 0H-42']].filter(q => m & q[0]).map(q => q[1]).join(''); g.innerHTML = `<path d="${arm}" stroke="#17243c" stroke-width="35" stroke-linecap="butt"/><circle r="17.5" fill="#17243c"/><path d="${arm}" stroke="${on ? '#3fa8f0' : '#9aa8b8'}" stroke-width="26"/><circle r="13" fill="${on ? '#3fa8f0' : '#9aa8b8'}"/><path d="${arm}" stroke="#fff" stroke-width="5" opacity="${on ? .65 : .4}"/><circle r="8" fill="${on ? '#bdeaff' : '#c9d3de'}" stroke="#17243c" stroke-width="2.4"/>`; at(g, x, y, ` rotate(${turn[i] * 90}deg)`); }); };
      return draw;
    },
    done: s => L.pipeDone(s.m), steps: s => { const o = [], m = [...s.m]; for (let i = 0; i < 36; i++) if (m[i] !== L.PIPE.sol[i]) { m[i] = L.PIPE.sol[i]; o.push({ m: [...m] }); } return o; },
  });
}
