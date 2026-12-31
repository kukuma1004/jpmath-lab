// 5부 지도에 없는 섬
import * as L from './logic3.js?v=2';
import { P } from './puzzles.js?v=2';
import { C, cut, el, ball, shine, dark, mix } from './art.js?v=2';
import { add, at, hand, key, press, T, W, rr, plate, btn, swipe, arrows, hhmm } from './kit.js?v=2';
import { grid, run, later, lerp, panel, paper, cord, nogrip, seats, towerPic, buoy, rock, boatPic, lampPic } from './kit2.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';
const put = p => P.push({ part: 5, ...p }), isle = (s = 1) => `<g transform="scale(${s})">${cut('M-34 10q4-26 32-28 30 0 36 28-34 12-68 0z', '#e9cf94', 4, 3)}${cut('M-22 2q4-18 22-20 20 2 22 20-22 8-44 0z', '#5fae62', 0, 2.6)}</g>`;

// 병이 떠온 길 -------------------------------------------------
{
  const U = 72, X = 48, Y = 40, c = i => [X + (i % 7 + .5) * U, Y + ((i / 7 | 0) + .5) * U], nm = '가나다라마바';
  const bottle = `${cut('M-9-28h18v10q12 6 12 20v22q0 8-8 8h-26q-8 0-8-8V2q0-14 12-20z', '#8fd6c0', 4, 3)}${cut('M-7-37H7v11H-7z', '#b9804a', 0, 2.6)}<path d="M-12 6h24v18h-24z" fill="#fffaf0" stroke="#a8864a" stroke-width="2"/>${shine(-12, -4, 3, 9, 0, .7)}`;
  put({
    id: 'drift', name: '병이 떠온 길', lv: 1, who: '끼루', say: '해마다 이맘때면 병이 하나씩 떠와. 어디서 떠나온 거야, 끼룩?', color: '#8fd0c8', motif: '물결', check: 1,
    text: '병은 물살 화살표가 가리키는 옆 칸으로만 떠가요. 등대 앞까지 떠올 병을 하나 골라 확인을 누르세요.',
    hints: ['병마다 하나하나 따라가도 되지만, 거꾸로 하면 한 번에 끝나요.', '등대 칸으로 흘러드는 화살표를 찾고, 다시 그 칸으로 흘러드는 화살표를 찾아보세요.', '등대에서 거꾸로 올라가면 왼쪽 가장자리에 닿아요. 셋째 줄 맨 왼쪽 병이에요.'],
    clue: '병은 해마다 같은 물길로 떠왔다. 마개마다 작은 등대가 새겨져 있었다.', why: '끝에서부터 거꾸로 따라가면 갈림길이 거의 없어서, 여섯 병을 다 띄워 보지 않아도 돼요.',
    fresh: () => ({ k: -1 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f8a96') + grid(49, i => { const [x, y] = c(i); return `<path d="${rr(x - 33, y - 33, 66, 66, 12)}" fill="${(i % 7 + (i / 7 | 0)) % 2 ? '#0b3f58' : '#0b1230'}" opacity=".26"/>${i === L.DRIFT.goal ? '' : L.DRIFT.from.includes(i) ? `<path transform="translate(${x} ${y}) rotate(${L.DRIFT.g[i] * 90})" d="M22-11l12 11-12 11" fill="none" stroke="#ffe27a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` : `<g transform="translate(${x} ${y}) rotate(${L.DRIFT.g[i] * 90})"><path d="M-20-8q8-7 16 0t14 0M-20 8q8-7 16 0t14 0" fill="none" stroke="#c9f2ea" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M6-14l17 14-17 14" fill="none" stroke="#fffaf0" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g>`}`; }).join(''));
      add(b, `<circle r="46" fill="url(#glow)"/>${isle(.9)}<g transform="translate(0 -18)">${towerPic(.8)}</g>`).setAttribute('transform', `translate(${c(L.DRIFT.goal)})`);
      const fr = add(b, ''), N = L.DRIFT.from.map((f, i) => { const g = add(b, `<circle r="34" fill="transparent"/><g transform="scale(.74)">${bottle}</g>${W(0, 17, 19, nm[i], '#ffe27a')}`); g.classList.add('mv'); press(g, `병 ${nm[i]}`, () => { if (go) return; S.st.k = S.st.k === i ? -1 : i; sfx('tap'); draw(); api.save(); }); return g; });
      let go = 0; const ride = (k, end) => { const r = L.drift(L.DRIFT, L.DRIFT.from[k]), q = r.path.map(c); if (r.end === 'out') q.push([X + (r.to[0] + .5) * U, Y + (r.to[1] + .5) * U]); go = 1; b.appendChild(N[k]); N[k].style.transition = 'none'; run(150 * q.length, (_, t) => { const u = t * (q.length - 1), i = Math.min(q.length - 2, u | 0), f = u - i; at(N[k], lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f)); }, () => { N[k].style.transition = ''; go = 0; end?.(r); }); return 150 * q.length; };
      api.fin = () => ride(L.DRIFT.answer) + 200; api.tight = k => { if (!go) ride(k, r => { sfx('no'); api.say(r.end === 'out' ? '먼 바다로 떠가 버렸어요' : '같은 자리를 빙빙 돌기만 해요'); later(700, draw); }); };
      const draw = () => { N.forEach((g, i) => at(g, ...c(L.DRIFT.from[i]))); fr.innerHTML = S.st.k < 0 ? '' : `<circle cx="${c(L.DRIFT.from[S.st.k])[0]}" cy="${c(L.DRIFT.from[S.st.k])[1]}" r="37" fill="none" stroke="#ffe27a" stroke-width="6"/>`; };
      return draw;
    },
    done: s => s.k === L.DRIFT.answer, no: (s, api) => { if (s.k < 0) return '띄워 볼 병을 골라 주세요'; api.tight(s.k); return `${nm[s.k]} 병을 띄웠어요`; }, steps: () => [{ k: L.DRIFT.answer }],
  });
}

// 똑같은 물고기 둘 ---------------------------------------------
{
  const c = i => [106 + i % 4 * 129, 116 + (i / 4 | 0) * 180];
  const pic = ([t, s, d, e, o]) => `${cut(['M34 0L66-24 58 0 66 24z', 'M32 0Q50-32 64-14 70 0 64 14 50 32 32 0z', 'M34 0L62-30V30z'][t], '#e8823a', 0, 3)}${cut(['M-20-24Q2-50 28-20z', 'M-22-24l4-20 12 12 6-18 12 16 10-12 6 26z', 'M-4-26l6-26 20 30z'][d], '#e8823a', 0, 3)}${cut('M-48 2Q-36-30 0-30T44 0Q32 30 0 30T-48 2z', '#f6b13d', 5, 3)}${['', '<path d="M4-28q12 28 0 56h14q10-28 0-54z" fill="#c9512a"/>', '<path d="M2-28q11 28 0 56M18-25q9 25 0 50" fill="none" stroke="#c9512a" stroke-width="6"/>'][s]}${['', '<circle cx="-8" cy="13" r="6" fill="#7d2f5a"/>', '<circle cx="-16" cy="15" r="4.5" fill="#7d2f5a"/><circle cx="-5" cy="18" r="4.5" fill="#7d2f5a"/><circle cx="-8" cy="7" r="4.5" fill="#7d2f5a"/>'][o]}${['<circle cx="-28" cy="-6" r="6.5" fill="#101a2b"/><circle cx="-30" cy="-8" r="2.2" fill="#fff"/>', '<path d="M-36-5q8 7 15 0" fill="none" stroke="#101a2b" stroke-width="4" stroke-linecap="round"/>', '<circle cx="-27" cy="-6" r="11" fill="#fff" stroke="#101a2b" stroke-width="3"/><circle cx="-29" cy="-6" r="5" fill="#101a2b"/>'][e]}<path d="M-44 9q7 3 12 0" stroke="#7d3a14" stroke-width="3" fill="none" stroke-linecap="round"/>${shine(-8, -20, 12, 4, -4, .6)}`;
  put({
    id: 'same', name: '똑같은 물고기 둘', lv: 1, who: '덕배', say: '남쪽에서 온 물고기들이오. 다 다르게 생겼는데 딱 두 마리만 쏙 빼닮았소.', color: '#f0c070', motif: '조개',
    text: '생김새가 똑같은 물고기 두 마리를 찾아 누르세요. 바라보는 쪽은 달라도 돼요.',
    hints: ['한 번에 다 보지 말고 꼬리 모양부터 보세요. 꼬리가 다르면 바로 제쳐도 돼요.', '꼬리, 등지느러미, 줄무늬, 점, 눈. 다섯 군데를 차례로 견주면 돼요.', '점이 하나 있고 줄무늬가 두 줄인 물고기를 보세요. 둘째 줄과 셋째 줄에 한 마리씩 있어요.'],
    clue: '줄무늬 물고기는 따뜻한 물에만 산다. 고래 떼가 새끼를 키우는 바다와 같은 곳이다.', why: '꼬리만 보고 네 마리로, 줄무늬를 보고 다시 절반으로 줄이면 열두 마리도 금방이에요.',
    fresh: () => ({ p: [] }),
    mount(b, S, api) {
      add(b, table('sea', '#2a8fa8', 9)); const fr = add(b, '');
      const N = L.SAME.fish.map((f, i) => { const g = add(b, `<rect x="-62" y="-72" width="124" height="144" fill="transparent"/><g class="bob" style="animation-delay:${-i * .7}s;animation-duration:${3 + i % 4 * .5}s"><g transform="scale(${L.SAME.dir[i] * .87} .87)">${pic(f)}</g></g>`); at(g, ...c(i)); press(g, `물고기 ${i + 1}`, () => { const s = S.st; if (s.p.length > 1) return; s.p = s.p.includes(i) ? [] : [...s.p, i]; sfx('tap'); draw(); if (s.p.length === 2 && !L.SAME.pair.every(v => s.p.includes(v))) { sfx('no'); const [a, d] = s.p.map(v => L.SAME.fish[v]), k = [0, 2, 1, 4, 3].find(v => a[v] !== d[v]); api.say(`${['꼬리', '줄무늬', '등지느러미', '눈', '점'][k]}${'가이가이이'[k]} 달라요`); later(800, () => { S.st.p = []; draw(); }); } else api.save(); }); return g; });
      const draw = () => { fr.innerHTML = S.st.p.map(i => { const [x, y] = c(i); return `<path d="${rr(x - 61, y - 74, 122, 148, 26)}" fill="#ffe27a" fill-opacity=".3" stroke="#ffe27a" stroke-width="6"/>`; }).join(''); }; return draw;
    },
    done: s => s.p.length === 2 && L.SAME.pair.every(v => s.p.includes(v)), steps: () => [{ p: [5] }, { p: [5, 9] }],
  });
}

// 세모 그물 ----------------------------------------------------
{
  const D = L.LASSO;
  put({
    id: 'lasso', name: '세모 그물', lv: 1, who: '덕배', say: '노란 부표만 건져야 하오. 빨간 건 옆 마을 거라 건드리면 큰일나오.', color: '#e8c860', motif: '물결',
    text: '그물의 세 귀퉁이를 끌어 말뚝에 거세요. 노란 부표 다섯 개는 모두 안에, 빨간 부표는 모두 밖에 두세요.',
    hints: ['세 귀퉁이를 한꺼번에 생각하지 말고, 한 변씩 노랑과 빨강 사이를 지나게 해 보세요.', '왼쪽 아래 노란 부표를 담으려면 한 귀퉁이는 왼쪽 아래로 꽤 내려와야 해요.', '맨 오른쪽 가운데의 말뚝, 왼쪽 아래 끝의 말뚝, 위 오른쪽의 말뚝이에요.'],
    clue: '건져 올린 노란 부표마다 ‘새벽’이라는 이름이 적혀 있었다. 칠이 마른 지 한 해도 안 됐다.', why: '세모는 변이 셋뿐이라, 변 하나가 빨간 부표를 몇 개나 밀어내는지 보면 자리가 거의 정해져요.',
    fresh: () => ({ c: [...D.start] }),
    mount(b, S, api) {
      add(b, table('sea', '#1f7f96', 7) + D.post.map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cy="12" rx="22" ry="9" fill="#04121c" opacity=".35"/>${cut('M-11-14h22v26q-11 7-22 0z', '#a8683a', 0, 3)}${el(0, -14, 11, 6, '#d9a05a', 0, 3)}</g>`).join(''));
      const net = nogrip(add(b, '')), bo = nogrip(add(b, [...D.inn.map(p => [p, '#ffd55c']), ...D.out.map(p => [p, '#ef4b3a'])].map(([[x, y], f], i) => `<g transform="translate(${x} ${y})"><circle class="z" r="27" fill="none" stroke-width="5"/><g class="bob" style="animation-delay:${-i * .5}s">${buoy(17, f)}</g></g>`).join(''))), Z = [...bo.querySelectorAll('.z')]; const pos = S.st.c.map(i => D.post[i]);
      const show = q => { const d = `M${q.join('L')}z`; net.innerHTML = `<path d="${d}" fill="#ffe9b0" fill-opacity=".2"/><clipPath id="nt"><path d="${d}"/></clipPath><path clip-path="url(#nt)" d="${grid(28, i => `M${i * 44 - 600} 0l600 600M${i * 44} 0l-600 600`).join('')}" stroke="#ffeec4" stroke-width="2.4" opacity=".55"/><path d="${d}" fill="none" stroke="#4a2414" stroke-width="13" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f0d49a" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#a8743a" stroke-width="8" stroke-dasharray="3 9" stroke-linejoin="round"/>`; [...D.inn, ...D.out].forEach((p, i) => { const a = L.inTri(q, p); Z[i].setAttribute('stroke', i < D.inn.length ? a ? '#9df0b8' : 'none' : a ? '#ff6a5a' : 'none'); }); };
      const N = grid(3, i => { const g = add(b, `<circle r="36" fill="transparent"/>${ball(0, 0, 20, '#fffaf0', 6)}<circle r="8" fill="#a8743a" stroke="#4a2414" stroke-width="3"/>`); g.classList.add('mv'); const put = k => { if (k >= 0 && !S.st.c.includes(k)) { S.st.c[i] = k; sfx('put'); api.save(); } draw(); };
        hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => { at(g, ...p); show(S.st.c.map((k, j) => j === i ? p : D.post[k])); }, up: p => { let k = -1, m = 90; if (p) D.post.forEach((q, j) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) m = d, k = j; }); put(k); }, tap: () => { } }); arrows(g, ([x, y]) => { let k = S.st.c[i]; do k = (k + (x + y > 0 ? 1 : 11)) % 12; while (S.st.c.includes(k)); put(k); }, `그물 귀퉁이 ${i + 1}.`); return g; });
      const draw = () => { N.forEach((g, i) => at(g, ...D.post[S.st.c[i]])); show(S.st.c.map(k => D.post[k])); }; return draw;
    },
    done: s => L.lassoDone(s.c), steps: s => { const o = [], c = [...s.c]; [0, 1, 2].forEach(i => { c[i] = D.sol[i]; o.push({ c: [...c] }); }); return o; },
  });
}

// 세 색 해도 ---------------------------------------------------
{
  const col = ['#f2a24e', '#58b0cf', '#8cc46a'], X = 40, Y = 28, pots = [[190, 548], [300, 548], [410, 548]];
  put({
    id: 'paint', name: '세 색으로 칠한 바다', lv: 2, who: '반디', say: '해도를 칠하는데 물감이 세 통뿐이에요. 맞닿은 바다끼리 같은 색이면 헷갈린대요!', color: '#a8d890', motif: '물결',
    text: '물감을 고르고 바다를 눌러 칠하세요. 변이 맞닿은 두 바다는 색이 달라야 해요. 못이 박힌 세 곳은 정해져 있어요.',
    hints: ['정해진 곳 두 군데와 한꺼번에 맞닿은 바다부터 보세요. 남는 색이 하나뿐일 때가 있어요.', '아무 데나 칠하지 말고, 이미 칠한 두 색에 끼인 칸을 다음 차례로 고르세요.', '왼쪽 가운데 바다는 주황과 초록에 닿으니 파랑이에요. 그러면 그 오른쪽 바다는 주황이고, 거기서 위로 이어 가면 돼요.'],
    clue: '다 칠하고 나니 해도 한 귀퉁이만 이름이 없었다. 누가 일부러 지운 자국이 있다.', why: '세 색뿐이라서 두 이웃이 정해지면 나머지 하나도 정해져요. 그렇게 이어 가면 답은 하나예요.',
    fresh: () => ({ c: grid(13, i => L.MAP.fix[i] ?? -1) }),
    mount(b, S, api) {
      let pot = 0; add(b, table('paper', '#ecd196', 8) + `<g transform="translate(${X} ${Y})"><path d="M-8-8h536v486H-8z" fill="#4a2414"/></g>`);
      const N = L.MAP.poly.map((p, i) => { const g = add(b, `<g transform="translate(${X} ${Y})"><path class="f" d="M${p.join('L')}z" stroke="#4a2414" stroke-width="5" stroke-linejoin="round"/><g opacity=".45" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" transform="translate(${L.MAP.at[i]})"><path d="M-26 22q8-7 16 0t16 0M-4 34q8-7 16 0t16 0"/></g>${i in L.MAP.fix ? `<g transform="translate(${L.MAP.at[i]})">${ball(0, -4, 12, '#d9a441', 4)}</g>` : ''}</g>`); press(g, `바다 ${i + 1}`, () => { if (i in L.MAP.fix) { sfx('no'); return api.say('정해져 있는 바다예요'); } S.st.c[i] = S.st.c[i] === pot ? -1 : pot; sfx('pour'); draw(); api.save(); }); return g.querySelector('.f'); });
      const bad = nogrip(add(b, '')), K = pots.map((p, i) => { const g = add(b, `<circle r="44" fill="transparent"/><circle class="r" r="36" fill="none" stroke="#fff" stroke-width="7"/>${cut('M-26-16h52l-5 36h-42z', '#dfe6ea', 5, 3)}${el(0, -16, 26, 9, col[i], 0, 3)}<path d="M8-14q3 14 0 22" stroke="${col[i]}" stroke-width="7" stroke-linecap="round" fill="none"/>`); at(g, ...p); press(g, ['주황', '파랑', '초록'][i] + ' 물감', () => { pot = i; sfx('tap'); draw(); }); return g.querySelector('.r'); });
      const draw = () => { N.forEach((n, i) => n.setAttribute('fill', S.st.c[i] < 0 ? '#f6ecd2' : col[S.st.c[i]])); K.forEach((k, i) => k.setAttribute('opacity', i === pot ? 1 : 0)); bad.innerHTML = L.mapClash(S.st.c).map(([p, q]) => { const [a, c, d, e] = [...L.MAP.at[p], ...L.MAP.at[q]]; return `<g transform="translate(${X} ${Y})"><path d="M${a} ${c}L${d} ${e}" stroke="#7d1524" stroke-width="10" stroke-linecap="round"/><path d="M${a} ${c}L${d} ${e}" stroke="#ff8a78" stroke-width="5" stroke-linecap="round"/></g>`; }).join(''); };
      return draw;
    },
    done: s => L.mapDone(s.c), steps: () => { const c = grid(13, i => L.MAP.fix[i] ?? -1), o = []; [6, 10, 9, 7, 11, 4, 8, 5, 1, 12, 0, 3, 2].forEach(i => { if (c[i] < 0) { c[i] = L.MAP.sol[i]; o.push({ c: [...c] }); } }); c.forEach((v, i) => { if (v < 0) { c[i] = L.MAP.sol[i]; o.push({ c: [...c] }); } }); return o; },
  });
}

// 숨은 암초 ----------------------------------------------------
{
  const n = 6, U = 82, X = 54, Y = 34, c = i => [X + (i % n + .5) * U, Y + ((i / n | 0) + .5) * U];
  put({
    id: 'reef', name: '숨은 암초', lv: 2, who: '무진', say: '물속 암초를 못 보면 배가 깨져. 잠수부가 적어 온 숫자가 있으니 짚어 보게나.', color: '#88c0c8', motif: '조개', check: 1,
    text: '숫자는 둘레 여덟 칸에 숨은 암초의 수예요. 암초 8개가 숨은 칸을 모두 누르세요. 한 번 더 누르면 빈 물 표시가 돼요.',
    hints: ['0 둘레에는 암초가 없어요. 거기부터 빈 물로 지우세요.', '4처럼 큰 숫자는 둘레에 남은 칸이 몇 개인지 세어 보세요.', '오른쪽 위 0을 지우면 맨 오른쪽 줄의 1과 2가 차례로 풀리고, 이어서 넷째 줄의 4가 풀려요.'],
    clue: '암초 사이에 배 한 척이 지나갈 길이 나 있었다. 바위에 흰 칠로 표시한 사람이 있다.', why: '확실히 빈 칸을 지울수록 큰 숫자 둘레에 남는 칸이 줄어서 자리가 정해져요.',
    fresh: () => ({ f: [], o: [] }),
    mount(b, S, api) {
      add(b, table('sea', '#1f6fa8', 16) + panel(X - 10, Y - 10, U * n + 20, U * n + 20, 20, .4));
      const N = grid(n * n, i => { const [x, y] = c(i), v = L.REEF.num[i], g = add(b, `<path d="${rr(-38, -38, 76, 76, 13)}" fill="${v === undefined ? '#2f8fb8' : '#d9f0ea'}" stroke="#0b2a48" stroke-width="3"/>${v === undefined ? '<path d="M-22-12q7-6 14 0t14 0t14 0M-18 10q7-6 14 0t14 0" fill="none" stroke="#bfeaf0" stroke-width="3.4" stroke-linecap="round" opacity=".55"/><g class="v"></g>' : T(0, 15, 42, v, ['#5a7a88', '#1f6fa8', '#2f7d4a', '#c9512a', '#8c1530'][v])}`); at(g, x, y); if (v === undefined) press(g, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, () => { const s = S.st, r = s.f.includes(i), o = s.o.includes(i); s.f = s.f.filter(k => k !== i); s.o = s.o.filter(k => k !== i); if (r) s.o.push(i); else if (!o) s.f.push(i); s.f.sort((a, b) => a - b); s.o.sort((a, b) => a - b); sfx(r || o ? 'tap' : 'put'); draw(); api.save(); }); return g.querySelector('.v'); });
      const t = add(b, ''), draw = () => { N.forEach((g, i) => { if (g) { const k = S.st.f.includes(i) ? 1 : S.st.o.includes(i) ? 2 : 0; if (g.dataset.k !== '' + k) { g.dataset.k = k; g.innerHTML = ['', rock(.92), '<circle r="9" fill="#fff" opacity=".75"/>'][k]; } } }); t.innerHTML = W(300, 566, 24, `암초 ${S.st.f.length} / ${L.REEF.rocks}`, S.st.f.length > L.REEF.rocks ? '#ff9a8a' : '#ffe27a'); };
      return draw;
    },
    done: s => s.f + '' === L.REEF.rock + '',
    no: s => { if (s.f.length !== L.REEF.rocks) return `암초는 모두 ${L.REEF.rocks}개예요. 지금은 ${s.f.length}개를 골랐어요`; const k = Object.keys(L.REEF.num).find(i => L.around(6, +i).filter(j => s.f.includes(j)).length !== L.REEF.num[i]); return `${(k / 6 | 0) + 1}번째 줄 숫자 ${L.REEF.num[k]}의 둘레를 다시 세어 보세요`; },
    steps: () => L.REEF.rock.map((_, i) => ({ f: L.REEF.rock.slice(0, i + 1), o: [] })),
  });
}

// 배 시간표 ----------------------------------------------------
{
  const D = L.FERRY, xy = k => [D.port[k][0] + 18, D.port[k][1] + 2], tell = path => { let t = D.start, a = path[0]; const o = []; for (const k of path.slice(1)) { const r = L.sail(D.line, a, t, k); o.push(r); t = r.arr; a = k; } return { t, o }; };
  put({
    id: 'ferry', name: '작은 배 시간표', lv: 2, who: '은초', say: '먼바위 뱃사람은 9시 10분이면 떠난단다. 지금은 8시야. 곧장 간다고 빠르진 않지.', color: '#b8c8f0', motif: '별', check: 1,
    text: '배는 적힌 분마다 떠나고, 굵은 숫자만큼 걸려요. 이웃 섬을 차례로 눌러 9시 10분까지 먼바위에 닿으세요.',
    hints: ['배를 타는 시간만 보면 안 돼요. 부두에서 기다리는 시간도 흘러요.', '8시에 가장 먼저 떠나는 배를 타 보세요. 5분에 떠나는 배가 있어요.', '조개섬, 모래섬, 갈매기섬을 거쳐 먼바위로 가세요. 섬을 하나 더 거치는데도 가장 일러요.'],
    clue: '먼바위 뱃사람도 해마다 같은 밤에 낮은 별을 본다고 했다. 여기서보다 훨씬 밝게 보인단다.', why: '이르게 닿는 것이 먼저예요. 섬마다 가장 이른 때를 적어 가면 9시 10분에 닿는 길은 이것뿐이에요.',
    fresh: () => ({ p: [D.from] }),
    mount(b, S, api) {
      add(b, table('sea', '#1f8a96', 4));
      const ln = add(b, D.line.map(([a, c]) => `<path class="l" d="M${xy(a)}L${xy(c)}" stroke="#eafff8" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>`).join(''));
      add(b, D.line.map(([a, c, m, t]) => { const p = xy(a), q = xy(c), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return `<g transform="translate(${x} ${y})">${cut(rr(-46, -23, 92, 46, 9), '#fffaf0', 3, 2.6)}${T(0, -4, 16, m.join(', ') + '분', '#5b4a2c')}${T(0, 16, 19, t + '분', '#c9382b')}</g>`; }).join(''));
      Object.keys(D.port).forEach(k => { const g = add(b, `<circle r="46" fill="transparent"/>${isle(1.15)}${k === D.to ? `<g transform="translate(0 -34)">${towerPic(.8)}</g>` : k === D.from ? `<g transform="translate(0 -24) scale(.8)">${cut('M-16 14V-6h32v20zM-21-6L0-24 21-6z', '#ef4b3a', 0, 3)}</g>` : ''}${W(0, 40, 20, k)}`); at(g, ...xy(k)); press(g, k, () => { const s = S.st, a = s.p.at(-1); if (k === a || go) return; if (k === s.p.at(-2) && s.p.length > 1 && 0) return; const r = L.sail(D.line, a, tell(s.p).t, k); if (!r) { sfx('no'); return api.say('거기로 바로 가는 배는 없어요'); } if (a === D.to) { sfx('no'); return api.say('이미 먼바위예요. 되돌리기를 눌러 보세요'); } s.p.push(k); sfx('slide'); draw(); api.save(); }); });
      let go = 0; const bt = nogrip(add(b, `<g transform="translate(0 -26) scale(.86)">${boatPic()}</g>`)); bt.classList.add('mv'); bt.style.transitionDuration = '.7s'; const t = nogrip(add(b, ''));
      const draw = () => { const { t: m, o } = tell(S.st.p), l = o.at(-1); at(bt, ...xy(S.st.p.at(-1))); t.innerHTML = `${cut(rr(196, 24, 226, 52, 14), m > D.goal ? '#ffb7a4' : '#ffe27a', 5, 3)}${T(309, 60, 27, hhmm(m))}${l ? W(300, 582, 18, `${hhmm(l.dep)}에 떠나 ${hhmm(l.arr)}에 닿음`) : W(300, 582, 18, '마을 부두에서 떠나요')}`; [...ln.children].forEach((e, i) => { const [a, c] = D.line[i], on = S.st.p.some((k, j) => j && (S.st.p[j - 1] === a && k === c || S.st.p[j - 1] === c && k === a)); e.setAttribute('stroke', on ? '#ffe27a' : '#eafff8'); e.setAttribute('stroke-width', on ? 9 : 5); e.setAttribute('stroke-dasharray', on ? 'none' : '3 12'); }); };
      return draw;
    },
    done: s => s.p.at(-1) === D.to && tell(s.p).t <= D.goal, no: s => s.p.at(-1) !== D.to ? '아직 먼바위에 닿지 않았어요' : `${hhmm(tell(s.p).t)}에 닿았어요. 뱃사람은 떠났어요`,
    steps: () => D.sol.map((_, i) => ({ p: [D.from, ...D.sol.slice(0, i + 1)] })),
  });
}

// 되풀이 노 젓기 -----------------------------------------------
{
  const R = L.ROW, U = 66, X = 102, Y = 28, c = (x, y) => [X + (x + .5) * U, Y + (y + .5) * U], nm = { F: '앞으로 한 칸', J: '앞으로 두 칸', R: '오른쪽으로 돌기', L: '왼쪽으로 돌기' };
  const ar = { F: '<path d="M0 26V-20M-15-8L0-24 15-8" />', J: '<path d="M0 28V-20M-15 4L0-12 15 4M-15-10L0-26 15-10"/>', R: '<path d="M-14 26V2q0-16 16-16h8M2-28l14 14L2 0"/>', L: '<path d="M14 26V2q0-16-16-16h-8M-2-28l-14 14L-2 0"/>' };
  const boat = `${cut('M0-28q16 14 14 38-2 12-14 14T-14 10Q-16-14 0-28z', '#ef4b3a', 4, 3)}<path d="M-8-4h16M-9 8h18" stroke="#fff" stroke-width="4"/><path d="M-12 2l-16 10M12 2l16 10" stroke="#e9cf94" stroke-width="5" stroke-linecap="round"/>`;
  const word = p => p.map(i => R.cards[i]);
  put({
    id: 'orders', name: '되풀이 노 젓기', lv: 2, who: '반디', say: '이 배는 카드 다섯 장을 읽고 똑같이 되풀이해요. 한 번만 잘 짜면 끝까지 알아서 가요!', color: '#f4b890', motif: '물결', check: 1,
    text: '카드 다섯 장의 차례를 바꾸고 확인을 누르세요. 배는 왼쪽부터 읽고, 다 읽으면 처음부터 되풀이해요. 바위와 가장자리에 닿으면 안 돼요.',
    hints: ['돌기 카드 두 장이 하나는 왼쪽, 하나는 오른쪽이에요. 한 바퀴를 돌면 처음과 같은 쪽을 보게 돼요.', '그러니 한 바퀴마다 똑같은 모양으로 나아가요. 계단처럼 오르는 길을 떠올려 보세요.', '첫 카드는 앞으로 한 칸, 다음은 오른쪽으로 돌기, 그다음은 앞으로 두 칸이에요.'],
    clue: '노 젓기 카드 뒷면에 어린 글씨로 ‘새벽 누나가 만듦’이라고 적혀 있었다.', why: '한 바퀴의 움직임은 오른쪽 두 칸과 위로 두 칸이에요. 작은 되풀이 하나가 바다를 다 건너게 해 줘요.',
    fresh: () => ({ p: [0, 1, 2, 3, 4], sel: -1 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f8fa8', 14) + panel(X - 8, Y - 8, U * 6 + 16, U * 6 + 16, 14, .35) + grid(36, i => { const [x, y] = c(i % 6, i / 6 | 0); return `<path d="${rr(x - 31, y - 31, 62, 62, 9)}" fill="#bfeaf0" opacity="${(i % 6 + (i / 6 | 0)) % 2 ? .22 : .32}"/>${R.rock.includes(i) ? `<g transform="translate(${x} ${y})">${rock(.8)}</g>` : i === R.goal ? `<g transform="translate(${x} ${y + 4})"><circle r="40" fill="url(#glow)"/>${isle(.75)}<g transform="translate(0 -14)">${towerPic(.6)}</g></g>` : ''}`; }).join('') + panel(34, 452, 532, 124, 18, .5));
      const tr = nogrip(add(b, '')), bt = nogrip(add(b, boat)); let go = 0; const place = (x, y, d) => at(bt, ...c(x, y), ` rotate(${d * 90 + 90}deg)`);
      const ride = end => { const r = L.rowRun(R, word(S.st.p)); go = 1; const q = r.path; let a = q[0][2] * 90; const ang = [a]; for (let i = 1; i < q.length; i++) { let e = (q[i][2] - q[i - 1][2] + 4) % 4; a += (e === 3 ? -1 : e) * 90; ang.push(a); } const ms = Math.min(6500, 230 * q.length); run(ms, (_, t) => { const u = t * (q.length - 1), i = Math.min(q.length - 2, u | 0), f = u - i, hit = r.end === 'crash' && i === q.length - 2 ? Math.min(f, .42) : f; const p = c(lerp(q[i][0], q[i + 1][0], hit), lerp(q[i][1], q[i + 1][1], hit)); at(bt, ...p, ` rotate(${lerp(ang[i], ang[i + 1], f) + 90}deg)`); tr.innerHTML = `<path d="M${q.slice(0, i + 1).map(v => c(v[0], v[1])).join('L')}L${p}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>`; }, () => { go = 0; end?.(r); }); return ms; };
      api.fin = () => ride(); api.tight = () => { if (!go) ride(r => { sfx('no'); api.say(r.end === 'crash' ? '쿵! 부딪쳤어요' : '아무리 저어도 섬에 닿지 않아요'); later(900, draw); }); };
      const base = seats(b, S, api, { pos: grid(5, i => [90 + i * 105, 514]), label: R.cards.map(k => nm[k]), near: 80, ring: (x, y) => `<path d="${rr(x - 49, y - 55, 98, 110, 16)}" fill="#ffe27a"/>`, art: R.cards.map((k, i) => `${cut(rr(-43, -49, 86, 98, 12), k === 'F' || k === 'J' ? '#fffaf0' : '#ffe9b0', 5, 3)}<g fill="none" stroke="${k === 'F' ? '#2f7fae' : k === 'J' ? '#2f8f5a' : '#c9512a'}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${ar[k]}</g>`) });
      const draw = () => { base(); if (!go) { place(R.start.x, R.start.y, R.start.d); tr.innerHTML = ''; } };
      return draw;
    },
    done: s => L.rowRun(R, word(s.p)).end === 'goal', no: (s, api) => { api.tight(); return '노를 저어요!'; }, steps: () => [{ p: [0, 3, 2, 1, 4], sel: -1 }, { p: [...R.answer], sel: -1 }],
  });
}

// 등유 자루 ----------------------------------------------------
{
  const D = L.POISE, home = i => [110 + i * 127, 516], CX = 300, CY = 150;
  put({
    id: 'poise', name: '양쪽에 놓는 추', lv: 2, who: '보름', say: '등유 10근을 재야 하는데 추가 3, 9, 11, 15근뿐이에요. 10이 안 돼요!', color: '#f0d090', motif: '빵',
    text: '추 네 개를 저울 접시에 끌어 놓으세요. 자루가 있는 접시에 올려도 돼요. 저울이 반듯해지면 10근이에요.',
    hints: ['자루 쪽에 추를 올리면 그만큼 자루가 무거워진 셈이에요. 반대쪽에 덜 올린 것과 같아요.', '10에 몇을 더해야 남은 추의 합과 같아질까요?', '네 추를 다 써요. 자루 쪽에 3근과 11근을 올리면 모두 24근이에요.'],
    clue: '등유는 해마다 한 자루, 꼭 10근씩 팔렸다. 작은 등불 하나를 하룻밤 켤 만큼이다.', why: '10 + 3 + 11 = 9 + 15. 추를 자루 쪽에도 놓을 수 있으면 빼기도 할 수 있어요.',
    fresh: () => ({ s: [0, 0, 0, 0] }),
    mount(b, S, api) {
      add(b, table('wood', '#c08048', 14) + panel(34, 452, 532, 124, 18, .45) + `${cut('M284 150h32l10 246h-52z', '#d9a441', 7, 4)}${cut('M210 396h180l16 30H194z', '#a8641c', 6, 4)}<path d="M300 90v-28" stroke="#5a3208" stroke-width="0"/>`);
      const pan = k => `<path d="M0 0L-80 150M0 0L80 150" stroke="#5a3208" stroke-width="5"/><path d="M0 0L-80 150M0 0L80 150" stroke="#ffe9a0" stroke-width="2"/>${cut('M-96 148h192q-14 38-52 40h-88q-38-2-52-40z', '#e0b050', 6, 4)}<path d="M-82 156H82" stroke="#fff" stroke-width="4" opacity=".6"/><rect x="-100" y="-10" width="200" height="206" fill="transparent"/>`;
      const PA = add(b, pan(1)), PB = add(b, pan(2)), beam = nogrip(add(b, `${cut('M-182-9h364v18h-364z', '#d9a441', 5, 4)}${ball(0, 0, 21, '#ffd55c', 5)}<path d="M0-14V-52l-7 10M0-52l7 10" stroke="#7d1524" stroke-width="5" stroke-linecap="round" fill="none"/>`)); nogrip(PA); nogrip(PB); at(beam, CX, CY); beam.classList.add('mv'); PA.classList.add('mv'); PB.classList.add('mv');
      const bag = nogrip(add(b, `${cut('M-34 0q-10-46 18-60l-8-14h48l-8 14q28 14 18 60z', '#e6d2a4', 5, 3)}<path d="M-18-60h36" stroke="#a8541c" stroke-width="5"/>${T(0, -16, 22, '등유')}`)); bag.classList.add('mv');
      const N = D.w.map((w, i) => { const k = 24 + w * 1.1, g = add(b, `<rect x="-48" y="-72" width="96" height="84" fill="transparent"/>${cut(`M${-k} 0l5 ${-k * 1.35}h${2 * k - 10}l5 ${k * 1.35}z`, '#8f9ca6', 5, 3)}<path d="M-8 ${-k * 1.35}v-6a8 8 0 1 1 16 0v6" fill="none" stroke="#33496b" stroke-width="5"/>${W(0, -k * .42, 25, w)}`); g.classList.add('mv');
        const go = k => { if (k !== S.st.s[i]) { S.st.s[i] = k; sfx('weigh'); draw(); api.save(); } else draw(); };
        hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, p[0], p[1] + 24), up: p => go(p ? p[1] > 440 ? 0 : p[0] < 300 ? 1 : 2 : S.st.s[i]), tap: () => go((S.st.s[i] + 1) % 3) }); key(g, `${w}근 추`, () => go((S.st.s[i] + 1) % 3)); return g; });
      const t = nogrip(add(b, '')); const draw = () => { const v = L.poiseTilt(S.st.s), a = Math.max(-12, Math.min(12, v * 1.1)), r = a * Math.PI / 180, e = s => [CX + s * 176 * Math.cos(r), CY + s * 176 * Math.sin(r)]; at(beam, CX, CY, ` rotate(${a}deg)`); const A = e(-1), B = e(1); at(PA, ...A); at(PB, ...B); const on = [null, S.st.s.flatMap((q, i) => q === 1 ? i : []), S.st.s.flatMap((q, i) => q === 2 ? i : [])]; const w1 = on[1].length, xs = [w1 ? -62 : 0, 6, 62, 90]; at(bag, A[0] + (w1 ? -54 : 0), A[1] + 146, w1 > 1 ? ' scale(.86)' : ''); N.forEach((g, i) => { const q = S.st.s[i]; if (!q) return at(g, home(i)[0], home(i)[1] + 34); const o = on[q], j = o.indexOf(i), n = o.length, x = q === 1 ? (n === 1 ? 32 : j * (84 / (n - 1 || 1)) - 4) : n === 1 ? 0 : -54 + j * 108 / (n - 1), P = q === 1 ? A : B; at(g, P[0] + x, P[1] + 146, n > 2 ? ' scale(.74)' : n > 1 ? ' scale(.88)' : ''); }); t.innerHTML = W(300, 52, 22, v === 0 ? '꼭 맞아요' : v > 0 ? '오른쪽이 무거워요' : '왼쪽이 무거워요', '#ffe27a'); };
      return draw;
    },
    done: s => L.poiseTilt(s.s) === 0, steps: () => grid(4, i => ({ s: D.sol.map((v, j) => j <= i ? v : 0) })),
  });
}

// 산호 울타리 --------------------------------------------------
{
  const n = 5, U = 96, X = 60, Y = 46, V = (n + 1) * n, pq = e => L.edgeEnds(n, e).map(p => [X + p % (n + 1) * U, Y + (p / (n + 1) | 0) * U]);
  put({
    id: 'fence', name: '산호 울타리', lv: 3, who: '여울', say: '산호 울타리가 끊기지 않고 한 바퀴 이어져 있었대요. 숫자만 남았어요!', color: '#f4a8a0', motif: '조개',
    text: '점과 점 사이를 눌러 울타리를 이으세요. 숫자는 그 칸의 네 변 가운데 울타리가 있는 변의 수예요. 울타리는 갈라지지 않는 고리 하나예요.',
    hints: ['0 둘레의 변은 모두 비워요. 그러면 옆의 3은 남은 세 변이 저절로 정해져요.', '울타리는 끊기지도 갈라지지도 않아요. 점 하나에는 변이 없거나 꼭 두 개예요.', '둘째 줄의 3 셋이 나란해요. 셋 사이의 세로 변은 모두 울타리예요. 거기서 위아래로 번갈아 이으세요.'],
    clue: '울타리는 새끼 고래가 다치지 않게 막아 둔 것이었다. 누가 여러 해 동안 산호를 하나씩 날랐다.', why: '숫자가 정해 주는 변과 ‘점마다 0개나 2개’라는 규칙을 번갈아 쓰면 고리는 하나만 남아요.',
    fresh: () => ({ e: [], x: [] }),
    mount(b, S, api) {
      add(b, table('sea', '#2590a0', 5) + panel(X - 30, Y - 28, U * n + 60, U * n + 56, 26, .38) + grid(n * n, i => { const v = L.FENCE.num[i], x = X + (i % n + .5) * U, y = Y + ((i / n | 0) + .5) * U; return v === undefined ? '' : W(x, y + 15, 42, v, '#fffaf0', `class="ot n${i}"`); }).join(''));
      const g = nogrip(add(b, '')), H = grid(V * 2, e => { const [p, q] = pq(e), h = e < V, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = add(b, `<path d="M${p}L${h ? [m[0], m[1] - 34] : [m[0] + 34, m[1]]}L${q}L${h ? [m[0], m[1] + 34] : [m[0] - 34, m[1]]}z" fill="transparent"/>`); press(k, `${h ? '가로' : '세로'} 변 ${e + 1}`, () => { const s = S.st, on = s.e.includes(e), x = s.x.includes(e); s.e = s.e.filter(v => v !== e); s.x = s.x.filter(v => v !== e); if (on) s.x.push(e); else if (!x) s.e.push(e); s.e.sort((a, c) => a - c); s.x.sort((a, c) => a - c); sfx(on || x ? 'tap' : 'put'); draw(); api.save(); }); return k; });
      const dots = nogrip(add(b, grid(36, i => `<circle cx="${X + i % 6 * U}" cy="${Y + (i / 6 | 0) * U}" r="7" fill="#fffaf0" stroke="#0b2a48" stroke-width="3"/>`).join('')));
      const coral = e => { const [p, q] = pq(e), h = e < V, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], t = [.25, .5, .75].map((u, i) => { const x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), s = (i + e) % 2 ? 1 : -1; return h ? `M${x} ${y}q${4 * s} ${-8 * s} ${10 * s} ${-13 * s}` : `M${x} ${y}q${8 * s} ${-4 * s} ${13 * s} ${-10 * s}`; }).join(''); return cord(`M${p}L${q}`, 11, '#ff8a78', '#7d1f2c') + `<path d="${t}" stroke="#7d1f2c" stroke-width="9" stroke-linecap="round" fill="none"/><path d="${t}" stroke="#ffb0a0" stroke-width="5" stroke-linecap="round" fill="none"/>`; };
      const draw = () => { g.innerHTML = S.st.e.map(coral).join('') + S.st.x.map(e => { const [p, q] = pq(e), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return `<path d="M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14" stroke="#cfe6f0" stroke-width="4.5" stroke-linecap="round" opacity=".8"/>`; }).join(''); }; return draw;
    },
    done: s => L.fenceDone(L.FENCE, s.e), steps: () => { const o = [], a = L.FENCE.sol; for (let i = 2; i <= a.length; i += 2) o.push({ e: a.slice(0, i), x: [] }); return o; },
  });
}

// 두 그림자 ----------------------------------------------------
{
  const a = 54, h = 27, z = 50, O = [300, 282], q = (x, y, t = 0) => [O[0] + (x - y) * a, O[1] + (x + y) * h - t * z], poly = (p, f, w = 2.6, s = '#4a2414', o = 1) => `<path d="M${p.join('L')}z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" opacity="${o}"/>`;
  const { front, side, max } = L.SHADE;
  put({
    id: 'shadow', name: '두 벽의 그림자', lv: 2, who: '무진', say: '벽 두 곳에 상자 그림자가 남아 있네. 상자를 그대로 다시 쌓아 보게. 여덟 개뿐이라네.', color: '#c8a8e0', motif: '등불',
    text: '바닥을 누르면 상자가 하나씩 쌓이고, 세 개 위에서 다시 누르면 비워져요. 상자 8개로 두 벽의 그림자를 점선과 똑같이 만드세요.',
    hints: ['그림자는 그 줄에서 가장 높은 상자만큼만 져요. 뒤에 숨은 상자는 보이지 않아요.', '높이 3은 오른쪽 벽에도 왼쪽 벽에도 한 번씩 있어요. 상자 셋을 한 군데에 쌓으면 두 벽을 함께 채워요.', '높이 2도 마찬가지예요. 두 벽에서 같은 높이끼리 짝지어 만나는 자리에만 쌓으세요.'],
    clue: '상자 그림자를 이으면 작은 등대가 된다. 지도에 없는 섬에도 등대가 있다.', why: '한 무더기가 두 벽의 그림자를 한꺼번에 채우면 상자가 적게 들어요. 그래서 여덟 개로도 돼요.',
    fresh: () => ({ h: Array(16).fill(0) }),
    mount(b, S, api) {
      const wall = (f, k) => poly([q(...f(0), 0), q(...f(4), 0), q(...f(4), 3.6), q(...f(0), 3.6)], k), out = (f, v) => { let p = [q(...f(0), 0)]; v.forEach((t, i) => p.push(q(...f(i), t), q(...f(i + 1), t))); p.push(q(...f(4), 0)); return p; };
      const R = i => [i, 0], Lf = i => [0, i]; add(b, table('stone', '#8a8478', 13) + wall(R, '#f3e6c8') + wall(Lf, '#e4d2aa'));
      const sh = nogrip(add(b, '')); nogrip(add(b, [[R, front], [Lf, side]].map(([f, v]) => `<path d="M${out(f, v).join('L')}" fill="none" stroke="#c9382b" stroke-width="5" stroke-dasharray="9 8" stroke-linejoin="round"/>`).join('')));
      const N = grid(16, i => i).sort((p, r) => (p % 4 + (p / 4 | 0)) - (r % 4 + (r / 4 | 0))).map(i => { const x = i % 4, y = i / 4 | 0, g = add(b, `${poly([q(x, y), q(x + 1, y), q(x + 1, y + 1), q(x, y + 1)], (x + y) % 2 ? '#b99a6a' : '#cdb083', 3)}<g class="k"></g>`); press(g, `${y + 1}줄 ${x + 1}칸`, () => { S.st.h[i] = (S.st.h[i] + 1) % 4; sfx(S.st.h[i] ? 'put' : 'pick'); draw(); if (S.st.h[i]) { const m = L.shades(S.st.h); if (m.front + '' === front + '' && m.side + '' === side + '' && !L.shadeDone(S.st.h)) api.say('그림자는 맞는데 상자가 너무 많아요'); } api.save(); }); g.dataset.i = i; return g; });
      const t = add(b, ''), draw = () => { const m = L.shades(S.st.h); sh.innerHTML = [[R, m.front], [Lf, m.side]].map(([f, v]) => poly(out(f, v), '#3a2c5a', 0, 'none', .55)).join(''); N.forEach(g => { const i = +g.dataset.i, n = S.st.h[i], x = i % 4, y = i / 4 | 0, k = g.querySelector('.k'); if (k.dataset.n === '' + n) return; k.dataset.n = n; k.innerHTML = grid(n, j => poly([q(x, y + 1, j), q(x + 1, y + 1, j), q(x + 1, y + 1, j + 1), q(x, y + 1, j + 1)], '#e0944a') + poly([q(x + 1, y, j), q(x + 1, y + 1, j), q(x + 1, y + 1, j + 1), q(x + 1, y, j + 1)], '#b9682a') + (j === n - 1 ? poly([q(x, y, n), q(x + 1, y, n), q(x + 1, y + 1, n), q(x, y + 1, n)], '#f7c27a') + `<path d="M${q(x + .2, y + .5, n)}L${q(x + .8, y + .5, n)}M${q(x + .5, y + .2, n)}L${q(x + .5, y + .8, n)}" stroke="#8a4f1c" stroke-width="3" opacity=".5"/>` : '')).join(''); }); const c = S.st.h.reduce((p, r) => p + r); t.innerHTML = W(300, 560, 24, `상자 ${c} / ${max}`, c > max ? '#ff9a8a' : '#ffe27a'); };
      return draw;
    },
    done: s => L.shadeDone(s.h), steps: () => { const r = Array(16).fill(0), o = []; L.SHADE.sol.forEach((v, i) => { for (let k = 0; k < v; k++) { r[i]++; o.push({ h: [...r] }); } }); return o; },
  });
}

// 거울 배 ------------------------------------------------------
{
  const D = L.TWIN, U = 66, Xs = [26, 310], Y = 28, c = (k, i) => [Xs[k] + (i % 4 + .5) * U, Y + ((i / 4 | 0) + .5) * U];
  put({
    id: 'twin', name: '거울처럼 가는 배', lv: 3, who: '반디', say: '두 배를 밧줄 하나로 저어요. 왼쪽 배가 오른쪽으로 가면 오른쪽 배는 왼쪽으로 가요!', color: '#a0c8f0', motif: '물결',
    text: '판을 밀거나 화살표를 눌러요. 위아래는 함께, 왼쪽과 오른쪽은 거울처럼 거꾸로 가요. 바위에 막힌 배는 제자리에 서요. 두 배를 함께 깃발에 넣으세요.',
    hints: ['둘 다 막히지 않으면 두 배는 늘 거울 짝으로 움직여요. 한쪽만 바위에 막힐 때 짝이 어긋나요.', '깃발 자리에서 거꾸로 생각해 보세요. 마지막에 어느 쪽에서 들어와야 할까요?', '열일곱 번이면 돼요. 막히면 풀이 보기로 처음 몇 번을 보고 다시 해 보세요.'],
    clue: '두 배가 만난 곳에서는 낮은 별빛이 물에 길게 비쳤다. 하늘의 별이라면 그렇게 낮을 수가 없다.', why: '막힘이 도구예요. 한 배를 바위에 기대 세워 두고 다른 배만 옮기는 거예요.',
    fresh: () => ({ s: [...D.start], n: 0 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f6fa8', 16) + [0, 1].map(k => panel(Xs[k] - 8, Y - 8, U * 4 + 16, U * 6 + 16, 14, .35) + grid(24, i => { const [x, y] = c(k, i); return `<path d="${rr(x - 31, y - 31, 62, 62, 9)}" fill="${k ? '#ffd9c0' : '#c0f0e4'}" opacity="${(i % 4 + (i / 4 | 0)) % 2 ? .3 : .42}"/>${D.rock[k].includes(i) ? `<g transform="translate(${x} ${y})">${rock(.8)}</g>` : i === D.goal[k] ? `<g transform="translate(${x} ${y})"><circle r="25" fill="none" stroke="#ffe27a" stroke-width="5" stroke-dasharray="8 7"/><path d="M-6 18V-20" stroke="#5a3218" stroke-width="5" stroke-linecap="round"/>${cut('M-4-20l24 8-24 9z', k ? '#4fa3c8' : '#ef4b3a', 0, 2.6)}</g>` : ''}`; }).join('')).join('') + `<path d="M300 24v408" stroke="#dff6ff" stroke-width="5" stroke-dasharray="12 10" opacity=".7"/>`);
      const pad = add(b, `<rect x="0" y="0" width="600" height="440" fill="transparent"/>`), N = [0, 1].map(k => { const g = nogrip(add(b, `<g transform="scale(${k ? -.8 : .8} .8)">${boatPic(k ? '#4fa3c8' : '#ef4b3a')}</g>`)); g.classList.add('mv'); return g; });
      const go = d => { if (L.twinDone(S.st.s)) return; const s = L.twinGo(D, S.st.s, d); if (!s) { sfx('no'); return; } S.st = { s, n: S.st.n + 1 }; sfx('slide'); draw(); api.save(); }, vec = ([x, y]) => go(x ? x > 0 ? 0 : 2 : y > 0 ? 1 : 3);
      hand(pad, { move: () => { }, up: (p, s) => p && vec(swipe(p, s)), tap: () => { } }); arrows(pad, vec, '두 배.');
      [[380, 520, 0], [300, 548, 1], [220, 520, 2], [300, 480, 3]].forEach(([x, y, d]) => { const g = add(b, `<circle r="35" fill="transparent"/>${ball(0, 0, 30, '#ffd55c', 5)}<path d="M-6-12L8 0-6 12" fill="none" stroke="#5a3208" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${d * 90})"/>`); at(g, x, y); press(g, ['왼쪽 배를 오른쪽으로', '아래로', '왼쪽 배를 왼쪽으로', '위로'][d], () => go(d)); });
      const t = add(b, ''), draw = () => { N.forEach((g, k) => at(g, ...c(k, S.st.s[k]))); t.innerHTML = W(490, 528, 20, `${S.st.n}번 저음`); }; return draw;
    },
    done: s => L.twinDone(s.s), steps: s => L.bfs(s.s, v => grid(4, d => L.twinGo(D, v, d)).filter(Boolean), L.twinDone).map((v, i) => ({ s: v, n: s.n + i })),
  });
}

// 가장 짧은 밧줄 -----------------------------------------------
{
  const M = L.MOOR, post = f => `<ellipse cy="16" rx="26" ry="10" fill="#04121c" opacity=".35"/>${cut('M-15-22h30v38q-15 8-30 0z', f, 0, 3.4)}${el(0, -22, 15, 7, mix(f, '#ffffff', .3), 0, 3)}`, clampA = x => Math.max(60, Math.min(490, x)), clampB = y => Math.max(130, Math.min(540, y));
  put({
    id: 'moor', name: '가장 짧은 밧줄', lv: 3, who: '덕배', say: '배 묶을 밧줄이 빠듯하오. 두 난간에 한 번씩 걸고 맞은편 말뚝까지 가야 하는데.', color: '#a8d8c8', motif: '물결',
    text: '난간의 두 고리를 밀어 밧줄이 가장 짧아지는 자리를 찾으세요. 밧줄이 말뚝에서 두 난간을 거쳐 다른 말뚝까지 닿으면 풀려요.',
    hints: ['난간이 거울이라고 생각해 보세요. 거울 속 말뚝까지 곧은 줄을 그으면 어떨까요?', '가장 짧을 때는 난간에 닿는 각과 떠나는 각이 똑같아요. 빛이 거울에 튕기는 것처럼요.', '위 고리는 난간 가운데보다 꽤 오른쪽, 옆 고리는 옆 난간의 가운데보다 조금 위예요.'],
    clue: '난간에 남은 매듭은 누구나 아는 매듭이 아니었다. 노을 할아버지에게 이 매듭을 가르친 사람은 누나였다.', why: '난간을 거울로 보면 꺾인 줄이 곧은 줄 하나로 펴져요. 곧은 줄보다 짧은 길은 없어요.',
    fresh: () => ({ a: 150, b: 480 }),
    mount(b, S, api) {
      add(b, table('wood', '#3f7f8e', 9) + `<path d="M40 110H510V560" fill="none" stroke="#04121c" stroke-width="34" stroke-linejoin="round" opacity=".35" transform="translate(5 9)"/><path d="M40 110H510V560" fill="none" stroke="#4a2414" stroke-width="32" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 110H510V560" fill="none" stroke="#c98a50" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 103H503" stroke="#fff" stroke-width="4" opacity=".4"/>`);
      const rp = nogrip(add(b, '')); [M.S, M.E].forEach((p, i) => nogrip(add(b, post(i ? '#4fa3c8' : '#ef4b3a'))).setAttribute('transform', `translate(${p})`));
      let live = [S.st.a, S.st.b]; const t = nogrip(add(b, '')); let slack = 0;
      const show = () => { const [a, q] = live, over = L.moorOver(a, q), d = `M${M.S}L${a} ${M.top}L${M.right} ${q}L${M.E}`, k = Math.max(0, Math.min(1, over / 260)); rp.innerHTML = cord(d, 10, over <= 0 ? '#ffe27a' : '#f0d49a', '#3a1c0c') + `<path d="${d}" fill="none" stroke="#a8743a" stroke-width="10" stroke-dasharray="3 10" stroke-linejoin="round" opacity=".7"/>`; t.innerHTML = `${cut(rr(70, 26, 360, 44, 14), '#fffaf0', 4, 3)}<path d="${rr(82, 38, 336, 20, 9)}" fill="#0b1230" opacity=".14"/><path d="${rr(82, 38, Math.max(20, 336 * k), 20, 9)}" fill="${over <= 0 ? '#8fdcaa' : k < .12 ? '#ffd27a' : '#ff9f8c'}"/>${T(250, 55, 18, over <= 0 ? '딱 닿았어요!' : `밧줄이 ${Math.ceil(over / 4)}뼘 모자라요`, C.ink)}`; };
      const ring = (i, f) => { const g = add(b, `<circle r="40" fill="transparent"/><circle r="19" fill="none" stroke="#3a1c0c" stroke-width="15"/><circle r="19" fill="none" stroke="url(#brass)" stroke-width="10"/>`); const set = v => { live[i] = v; at(g, ...(i ? [M.right, v] : [v, M.top])); show(); }, end = () => { S.st = { a: Math.round(live[0] * 10) / 10, b: Math.round(live[1] * 10) / 10 }; sfx('put'); draw(); api.save(); }; let o;
        hand(g, { down: () => { o = live[i]; sfx('pick'); }, move: (p, s) => set((i ? clampB : clampA)(o + p[i] - s[i])), up: p => { if (p) end(); else { live = [S.st.a, S.st.b]; draw(); } }, tap: () => { } }); arrows(g, ([x, y]) => { set((i ? clampB : clampA)(live[i] + (i ? y : x) * 3)); end(); }, i ? '옆 난간 고리.' : '위 난간 고리.'); return set; };
      const A = ring(0), B = ring(1); const draw = () => { live = [S.st.a, S.st.b]; A(S.st.a); B(S.st.b); }; return draw;
    },
    done: s => L.moorOver(s.a, s.b) <= 0, steps: () => [{ a: 376, b: 480 }, { a: 376, b: 285 }],
  });
}

// 낮은 별의 자리 -----------------------------------------------
{
  const U = 58, X = 68, Y = 60, c = ([x, y]) => [X + x * U, Y + y * U], D = L.ISLE, nm = { A: '가', B: '나', C: '다', D: '라', E: '마', F: '바' }, col = { A: '#ef6a4a', B: '#ef6a4a', C: '#4fa3c8', D: '#4fa3c8', E: '#f0b03a', F: '#f0b03a' };
  put({
    id: 'locus', name: '낮은 별의 자리', lv: 3, who: '노을', last: 1, say: '배마다 낮은 별을 본 자리가 다르구나. 셋을 모으면 별이 어디에 떠 있는지 알 수 있겠어.', color: '#ffd884', motif: '별', check: 1,
    text: '별을 끌어 낮은 별이 있는 자리에 놓으세요. ① 가와 나에서 똑같이 멀다. ② 별에서 다와 라를 보면 직각이다. ③ 바보다 마에 가깝다.',
    hints: ['①만 생각하면 가와 나 한가운데를 가로지르는 곧은 줄 위의 점이 모두 돼요. 눈으로 그어 보세요.', '②는 다와 라를 지름의 두 끝으로 하는 원 위의 점이에요. 줄과 원은 두 곳에서 만나요.', '두 곳 가운데 마에 가까운 쪽을 고르세요. 왼쪽에서 다섯째, 위에서 넷째 점이에요.'],
    clue: '낮은 별은 하늘이 아니라 바다 위에 있었다. 지도에 없는 섬에서 누가 등불을 켜고 있다.', why: '같은 거리는 곧은 줄, 직각은 원이에요. 줄과 원이 만나는 두 점 가운데 하나만 셋째 말과 맞아요.',
    fresh: () => ({ q: [7, 1] }),
    mount(b, S, api) {
      add(b, table('night', '#173a6b') + `<path d="${rr(X - 34, Y - 34, U * 8 + 68, U * 8 + 68, 22)}" fill="#0b1230" opacity=".5"/>${grid(9, i => `<path d="M${X} ${Y + i * U}h${8 * U}M${X + i * U} ${Y}v${8 * U}" stroke="#5f8fc0" stroke-width="2" opacity=".55"/>`).join('')}${grid(81, i => `<circle cx="${X + i % 9 * U}" cy="${Y + (i / 9 | 0) * U}" r="4.5" fill="#bcd8f4"/>`).join('')}`);
      const hit = add(b, `<rect x="${X - 30}" y="${Y - 30}" width="${8 * U + 60}" height="${8 * U + 60}" fill="transparent"/>`), ln = nogrip(add(b, '')); Object.keys(nm).forEach(k => { nogrip(add(b, `<g transform="translate(${c(D[k])})"><g transform="translate(0 -4) scale(.66)">${boatPic(col[k])}</g>${W(19, 26, 21, nm[k], '#ffe27a')}</g>`)); });
      const st = add(b, `<circle r="40" fill="transparent"/><circle r="38" fill="url(#glow)"/>${cut('M0-24q5 2 7 15 16 0 17 4 0 5-13 12 5 14 1 17-5 1-12-9-8 10-13 8-3-4 2-17-13-7-12-12 2-4 16-3 2-14 7-15z', '#fff2a8', 3, 3)}`); st.classList.add('mv');
      const lines = p => { const z = k => `M${p}L${c(D[k])}`; ln.innerHTML = `<path d="${z('A')}${z('B')}" stroke="#ff9a80" stroke-width="4" stroke-dasharray="10 8"/><path d="${z('C')}${z('D')}" stroke="#7fd0f4" stroke-width="4"/><path d="${z('E')}${z('F')}" stroke="#ffd884" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`; };
      const near = p => [0, 1].map(i => Math.max(0, Math.min(8, Math.round((p[i] - (i ? Y : X)) / U)))), go = q => { if (Object.keys(nm).some(k => D[k] + '' === q + '')) { sfx('no'); api.say('거기는 배가 있는 자리예요'); return draw(); } if (q + '' !== S.st.q + '') { S.st.q = q; sfx('put'); api.save(); } draw(); };
      hand(st, { down: () => sfx('pick'), move: p => { at(st, ...p); lines(p); }, up: p => p ? go(near(p)) : draw(), tap: () => { } }); hand(hit, { tap: p => go(near(p)) }); arrows(st, ([x, y]) => go([Math.max(0, Math.min(8, S.st.q[0] + x)), Math.max(0, Math.min(8, S.st.q[1] + y))]), '별.');
      const draw = () => { at(st, ...c(S.st.q)); lines(c(S.st.q)); }; return draw;
    },
    done: s => L.isleTests(s.q).every(Boolean), no: s => { const t = L.isleTests(s.q), k = t.filter(Boolean).length; return k ? `맞는 말이 ${k}개, 어긋나는 말이 ${3 - k}개예요` : '세 말이 모두 어긋나요'; },
    steps: () => [{ q: [...D.answer] }],
  });
}
