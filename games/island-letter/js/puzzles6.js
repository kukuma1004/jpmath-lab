// 6부 불을 켜는 밤
import * as L from './logic3.js?v=2';
import { P } from './puzzles.js?v=2';
import { C, cut, el, ball, shine, dark, mix, WHO } from './art.js?v=2';
import { add, at, hand, key, press, T, W, rr, plate, btn, well, arrows } from './kit.js?v=2';
import { grid, run, later, lerp, panel, cord, nogrip, seats, shellPic, starPic, towerPic, boatPic, lampPic } from './kit2.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';
const put = p => P.push({ part: 6, ...p }), head = (n, s) => `<g transform="scale(${s}) translate(-100 -112)">${WHO[n]()}</g>`;
// 이름표 달린 동그란 얼굴
const coin = (n, r = 40, f = '#5fb4c4') => `<circle r="${r}" fill="#04121c" opacity=".3" transform="translate(3 7)"/><circle r="${r}" fill="${f}" stroke="#fff6d8" stroke-width="4"/><svg x="${-r + 3}" y="${-r + 3}" width="${2 * r - 6}" height="${2 * r - 6}" viewBox="0 0 200 200"><clipPath id="cc"><circle cx="100" cy="100" r="100"/></clipPath><g clip-path="url(#cc)">${WHO[n]()}</g></svg><circle r="${r}" fill="none" stroke="#1c2c44" stroke-width="2.4"/>`;

// 엉킨 연줄 ----------------------------------------------------
{
  const K = L.KITE, X = i => 76 + i * 112, d = q => 'M' + q.map(p => p.map(v => v.toFixed(1))).join('L'), cv = K.line.map(L.ropeCurve), col = ['#ef6a4a', '#fff0c8', '#f0b03a', '#7fbf6a', '#c98ad8'];
  put({
    id: 'kite', name: '엉킨 연줄', lv: 1, who: '보름', say: '연을 띄웠는데 줄이 몽땅 엉켰어요! 누가 어느 연을 쥐고 있는지 모르겠어요.', color: '#a8d4f0', motif: '별', check: 1,
    text: '줄을 눈으로 따라가서, 연 위의 얼굴을 그 연을 쥔 사람으로 바꿔 놓으세요. 얼굴을 끌거나 차례로 눌러 자리를 바꿔요.',
    hints: ['줄은 엇갈리는 곳에서 꺾이지 않아요. 가던 쪽으로 곧장 이어져요.', '연 하나에서 끝까지 내려왔으면 그 줄은 잊고, 남은 줄만 보세요. 점점 쉬워져요.', '맨 왼쪽 연은 덕배, 맨 오른쪽 연은 보름이의 것이에요.'],
    clue: '연에서 내려다보니 고래 등이 줄지어 보였다. 고래 떼는 오늘 밤 섬 앞을 지난다.', why: '엇갈린 곳마다 곧장 나아가면 돼요. 네 줄을 찾으면 마지막 한 줄은 저절로 정해져요.',
    fresh: () => ({ p: [...K.start], sel: -1 }),
    mount(b, S, api) {
      add(b, table('felt', '#4f9aa8', 6) + `<path d="M22 474q140-40 278-20t278-14v138H22z" fill="#5fae62" stroke="#2c6a3c" stroke-width="4"/>`);
      const cu = cv.map((q, i) => [q, i]); add(b, cu.map(([q]) => cord(d(q), 6, '#fffaf0', '#1c3a4c')).join(''));
      // 엇갈리는 곳은 위로 가는 줄을 한 번 더 그려 또렷하게
      add(b, cu.flatMap(([q, i]) => cu.slice(i + 1).flatMap(([r, j]) => { const o = []; for (let a = 0; a < q.length - 1; a++) for (let e = 0; e < r.length - 1; e++) { const [p, u, s, v] = [q[a], q[a + 1], r[e], r[e + 1]], x = u[0] - p[0], y = u[1] - p[1], m = v[0] - s[0], n = v[1] - s[1], D = x * n - y * m; if (!D) continue; const f = ((s[0] - p[0]) * n - (s[1] - p[1]) * m) / D, g = ((s[0] - p[0]) * y - (s[1] - p[1]) * x) / D; if (f >= 0 && f < 1 && g >= 0 && g < 1) { const t = (i + j + o.length) % 2 ? q : r, k = t === q ? a : e; o.push(`<path d="${d(t.slice(Math.max(0, k - 1), k + 3))}" fill="none" stroke="#1c3a4c" stroke-width="13"/><path d="${d(t.slice(Math.max(0, k - 2), k + 4))}" fill="none" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>`); } } return o; })).join(''));
      grid(5, i => add(b, `<g class="bob" style="animation-delay:${-i}s">${cut('M0-44L32 0 0 44-32 0z', col[i], 5, 3)}<path d="M0-44V44M-32 0H32" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M-32 0L0-44 32 0z" fill="#fff" opacity=".22"/></g>`).setAttribute('transform', `translate(${X(i)} 128)`));
      grid(5, i => add(b, `${coin(K.who[i], 42, '#ffe0a0')}${W(0, 64, 20, K.who[i])}`).setAttribute('transform', `translate(${X(i)} 474)`));
      return seats(b, S, api, { pos: grid(5, i => [X(i), 58]), label: K.who, near: 70, ring: (x, y) => `<circle cx="${x}" cy="${y}" r="41" fill="#ffe27a"/>`, art: K.who.map(n => coin(n, 32)) });
    },
    done: s => s.p + '' === L.kiteWant + '', no: s => `제 연을 찾은 사람은 ${s.p.filter((v, i) => v === L.kiteWant[i]).length}명이에요`,
    steps: s => { const p = [...s.p], o = []; L.kiteWant.forEach((w, i) => { const k = p.indexOf(w); if (k !== i) { [p[i], p[k]] = [p[k], p[i]]; o.push({ p: [...p], sel: -1 }); } }); return o; },
  });
}

// 바람개비 무늬 ------------------------------------------------
{
  const n = 7, U = 70, X = 55, Y = 34, D = L.PIN, need = L.pinFull.filter(i => !D.start.includes(i));
  put({
    id: 'pin', name: '바람개비 무늬', lv: 1, who: '보름', say: '바람개비를 칠하다 말았어요. 반의반 바퀴만 돌려도 똑같아 보여야 예쁜 바람개비래요.', color: '#f4a8c4', motif: '별',
    text: '빈칸 8개를 더 칠하세요. 판을 시계 방향으로 반의반 바퀴씩 돌릴 때마다 처음과 똑같은 무늬가 되어야 해요.',
    hints: ['칠해진 칸 하나를 골라 보세요. 그 칸이 돌면 어디로 갈까요?', '한 칸은 네 자리를 돌아요. 맨 윗줄의 칸은 맨 오른쪽 줄, 맨 아랫줄, 맨 왼쪽 줄에 짝이 있어요.', '바깥쪽부터 짝을 채우고 안쪽으로 오세요. 한가운데 칸은 돌아도 제자리예요.'],
    clue: '바람개비가 돌기 시작했다. 고래 떼가 타고 오는 바람이다.', why: '칸 하나마다 짝이 셋씩 있어요. 짝이 모두 있어야 돌려도 달라지지 않아요.',
    fresh: () => ({ a: [] }),
    mount(b, S, api) {
      add(b, table('felt', '#c25b3c') + panel(X - 12, Y - 12, U * n + 24, U * n + 24, 18, .5)); const all = add(b, ''), N = grid(n * n, i => { const fix = D.start.includes(i), g = add(all, `<path class="t" d="${rr(-32, -32, 64, 64, 9)}" stroke="#1c1030" stroke-width="2.6"/><path d="${rr(-32, -32, 64, 64, 9)}" fill="url(#shade)" opacity=".5"/>${fix && i !== 24 ? '<circle r="5" fill="#fff" opacity=".8"/>' : i === 24 ? ball(0, 0, 13, '#d9a441', 4) : ''}`); at(g, X + (i % n + .5) * U, Y + ((i / n | 0) + .5) * U); press(g, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, () => { const s = S.st; if (fix) { sfx('no'); return api.say('처음부터 칠해진 칸이에요'); } if (s.a.includes(i)) s.a = s.a.filter(v => v !== i); else { if (s.a.length >= need.length) { sfx('no'); return api.say('여덟 칸을 다 썼어요. 하나를 다시 눌러 지우세요'); } s.a.push(i); } s.a.sort((p, q) => p - q); sfx('put'); draw(); api.save(); }); return g.querySelector('.t'); });
      const t = add(b, ''); api.fin = () => { const cx = X + n * U / 2, cy = Y + n * U / 2; run(1900, k => { all.setAttribute('transform', `rotate(${k * 360} ${cx} ${cy})`); }); return 1900; };
      const draw = () => { N.forEach((e, i) => e.setAttribute('fill', D.start.includes(i) || S.st.a.includes(i) ? '#ef5a7a' : '#3a2a4a')); t.innerHTML = W(300, 564, 22, `칠한 칸 ${S.st.a.length} / ${need.length}`, '#ffe27a'); };
      return draw;
    },
    done: s => s.a + '' === need + '', steps: () => need.map((_, i) => ({ a: need.slice(0, i + 1) })),
  });
}

// 먼저 차는 통 -------------------------------------------------
{
  const w = 96, h = 84, at_ = { A: [252, 74], B: [110, 188], C: [420, 188], D: [204, 306], E: [32, 438], F: [282, 474], G: [420, 356] }, bot = k => at_[k][1] + h, lv = (k, v) => bot(k) - v;
  const path = [ // 관이 지나는 길. 순서는 L.DRIP.pipe와 같다
    `M256 ${lv('A', 38)}H158V${at_.B[1] + 6}`, `M344 ${lv('A', 20)}H468V${at_.C[1] + 6}`, `M202 ${lv('B', 30)}H252V${at_.D[1] + 6}`, `M114 ${lv('B', 12)}H86V${lv('B', 60)}H58V${at_.E[1] + 6}`, `M296 ${lv('D', 24)}H318V${at_.F[1] + 6}`, `M296 ${lv('D', 52)}H468V${at_.G[1] + 6}`, `M424 ${lv('G', 16)}H356V${at_.F[1] + 6}`];
  const plug = { 1: [406, lv('A', 20)], 4: [318, 420] };
  put({
    id: 'drip', name: '먼저 차는 통', lv: 1, who: '무진', say: '등대 유리를 닦을 물이 필요해. 어느 통이 맨 먼저 가득 찰지 알면 거기서 기다리면 되지.', color: '#9ccce8', motif: '물결', check: 1,
    text: '맨 위 통에 물을 천천히 부어요. 가장 먼저 가득 찰 통을 골라 누르세요. 빨간 마개가 있는 관은 막혔어요.',
    hints: ['물은 통의 관 구멍까지 차오르면 그 관으로 빠져나가요. 그래서 위에 있는 통은 가득 차지 않아요.', '구멍이 낮아도 관이 위로 꺾여 올라가면 물은 그 높이까지 차야 넘어가요.', '가운데 통에서는 막힌 관을 지나쳐 오른쪽으로 가요. 거기서 다시 왼쪽 아래로 흘러요.'],
    clue: '받아 온 물로 등대 유리를 닦았다. 구석에 누가 그려 둔 작은 고래가 나왔다.', why: '통마다 물이 나갈 수 있는 가장 낮은 자리를 찾으면 돼요. 나갈 데가 없는 통이 가장 먼저 차요.',
    fresh: () => ({ k: '' }),
    mount(b, S, api) {
      add(b, table('stone', '#56657e', 9)); const wt = {}, hot = add(b, '');
      const tank = k => { const [x, y] = at_[k]; return `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#0b1c30" opacity=".62"/>`; }; add(b, Object.keys(at_).map(tank).join(''));
      Object.keys(at_).forEach(k => { const [x, y] = at_[k]; wt[k] = add(b, `<rect class="w" x="${x + 3}" y="${bot(k)}" width="${w - 6}" height="0" fill="#4fc0ea" opacity=".9"/>`).firstChild; });
      add(b, path.map((d, i) => `<path d="${d}" fill="none" stroke="#1c2c3c" stroke-width="20" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#b8c4cc" stroke-width="14" stroke-linejoin="round"/><path class="p${i}" d="${d}" fill="none" stroke="#4fc0ea" stroke-width="8" stroke-linejoin="round" opacity="0"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" opacity=".5" transform="translate(-3 -3)"/>`).join('')); const flow = i => b.querySelector('.p' + i);
      Object.entries(plug).forEach(([i, [x, y]]) => add(b, `<circle cx="${x}" cy="${y}" r="16" fill="#d8392b" stroke="#5a1018" stroke-width="4"/><path d="M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`));
      add(b, `<path d="M276 22h34v22h-34z" fill="#b8c4cc" stroke="#1c2c3c" stroke-width="3"/>`); const drop = nogrip(add(b, `<path d="M293 46V150" stroke="#4fc0ea" stroke-width="10" stroke-linecap="round" opacity="0"/>`)).firstChild;
      Object.keys(at_).forEach(k => { const [x, y] = at_[k], g = add(b, `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#dff4ff" opacity=".12"/><path d="M${x} ${y - 4}v${h + 4}h${w}v${-h - 4}" fill="none" stroke="#1c2c3c" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x} ${y - 4}v${h + 4}h${w}v${-h - 4}" fill="none" stroke="#e8f2f6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${W(x + w / 2, y + h / 2 + 10, 27, '가나다라마바사'['ABCDEFG'.indexOf(k)])}`); press(g, '가나다라마바사'['ABCDEFG'.indexOf(k)] + ' 통', () => { S.st.k = S.st.k === k ? '' : k; sfx('tap'); draw(); api.save(); }); });
      api.fin = () => { const seq = [['A', 38, 0], ['B', 30, 2], ['D', 52, 5], ['G', 16, 6], ['F', 80, -1]]; drop.setAttribute('opacity', 1); let i = 0; const go = () => { const [k, v, p] = seq[i]; run(v * 11 + 120, (_, t) => { wt[k].setAttribute('y', bot(k) - v * t); wt[k].setAttribute('height', Math.max(0, v * t - 3)); }, () => { if (p >= 0) flow(p).setAttribute('opacity', 1); if (++i < seq.length) go(); }); }; go(); sfx('pour'); return 3400; };
      const draw = () => { hot.innerHTML = S.st.k ? `<path d="M${at_[S.st.k][0] - 10} ${at_[S.st.k][1] - 14}h${w + 20}v${h + 26}h${-w - 20}z" fill="#ffe27a"/>` : ''; }; return draw;
    },
    done: s => s.k === L.DRIP.answer, no: s => s.k ? `${'가나다라마바사'['ABCDEFG'.indexOf(s.k)]} 통은 먼저 차지 않아요. 물이 새 나갈 자리를 보세요` : '기다릴 통을 골라 주세요', steps: () => [{ k: 'F' }],
  });
}

// 호떡 뒤집기 --------------------------------------------------
{
  const D = L.HOT, H = 58, half = v => 88 + v * 25;
  put({
    id: 'hotteok', name: '호떡 뒤집기', lv: 2, who: '보름', say: '큰 호떡이 밑에 있어야 안 무너져요. 뒤집개를 다섯 번 넘게 쓰면 다 찢어져요!', color: '#f2c080', motif: '빵',
    text: '호떡을 누르면 그 장부터 위에 있는 것이 통째로 뒤집혀요. 다섯 번 안에 작은 것이 위, 큰 것이 아래로 오게 쌓으세요.',
    hints: ['가장 큰 호떡부터 자리를 잡아 주세요. 맨 아래로 보내려면 먼저 맨 위로 올려야 해요.', '큰 것을 맨 위로, 다시 맨 아래로. 두 번이면 한 장이 자리를 잡아요. 이미 붙어 있는 이웃은 떼지 마세요.', '처음에는 가장 큰 호떡을 누르세요. 다음은 맨 아래 장을 눌러 통째로 뒤집어요.'],
    clue: '호떡 여섯 장 가운데 한 장은 남겨 두었다. 새벽 할머니가 좋아하던 팥이 든 것이다.', why: '이웃해야 할 두 장이 이미 붙어 있으면 그대로 두는 것이 비결이에요. 떨어진 곳의 수만큼은 꼭 뒤집어야 해요.',
    fresh: () => ({ s: [...D.start], n: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#a8714a', 12) + `<ellipse cx="300" cy="498" rx="246" ry="44" fill="#04121c" opacity=".4"/>${cut('M58 470h484q-6 52-84 60H142q-78-8-84-60z', '#4a5563', 6, 4)}<ellipse cx="300" cy="470" rx="242" ry="26" fill="#2c3642" stroke="#1c2430" stroke-width="4"/>`);
      const N = grid(6, v => { const r = half(v), g = add(b, `${cut(`M${-r} -10q0-20 ${r * .4}-20h${r * 1.2}q${r * .4} 0 ${r * .4} 20v14q0 20-${r * .4} 20h${-r * 1.2}q-${r * .4} 0-${r * .4}-20z`, '#e0a050', 5, 3.4)}<path d="M${-r * .74}-23h${r * 1.48}" stroke="#ffe0a0" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M${-r * .8} 10h${r * 1.6}" stroke="#a8601c" stroke-width="9" stroke-linecap="round" opacity=".6"/>${grid(2 + (v >> 1), i => `<circle cx="${(i - (1 + (v >> 1)) / 2) * 46}" cy="${i % 2 ? -4 : -9}" r="5" fill="#8a4a14" opacity=".55"/>`).join('')}`); g.classList.add('mv'); press(g, `${v + 1}째로 작은 호떡`, () => { const s = S.st, k = s.s.indexOf(v); if (s.n >= D.max) { sfx('no'); return api.say('다섯 번을 다 썼어요. 되돌리거나 처음부터 해 보세요'); } if (!k) { sfx('no'); return api.say('맨 위 한 장만 뒤집으면 그대로예요'); } S.st = { s: L.flipTop(s.s, k), n: s.n + 1 }; sfx('slide'); draw(); if (S.st.n === D.max && S.st.s + '' !== '0,1,2,3,4,5') api.say('다섯 번을 다 썼어요. 되돌리거나 처음부터 해 보세요'); api.save(); }); return g; });
      const t = add(b, ''), draw = () => { [...S.st.s].reverse().forEach((v, i) => { b.appendChild(N[v]); at(N[v], 300, 448 - i * H); }); t.innerHTML = grid(D.max, i => `<g transform="translate(${204 + i * 48} 62)" opacity="${i < D.max - S.st.n ? 1 : .22}">${cut('M-13-20h26l3 20h-32z', '#dfe6ea', 3, 2.6)}<path d="M0 0v22" stroke="#6b3a1c" stroke-width="7" stroke-linecap="round"/></g>`).join(''); };
      return draw;
    },
    done: s => s.n <= D.max && s.s + '' === '0,1,2,3,4,5', steps: () => L.bfs(D.start, s => grid(5, k => L.flipTop(s, k + 1)), s => s + '' === '0,1,2,3,4,5').slice(1).map((s, i) => ({ s, n: i + 1 })),
  });
}

// 사다리 타기 --------------------------------------------------
{
  const D = L.LADDER, U = 112, X = i => 76 + i * U, Y = r => 142 + r * 47, who = ['여울', '덕배', '보름', '무진', '은초'], col = ['#ef6a4a', '#4fa3c8', '#f0b03a', '#6fb86a', '#c98ad8'], job = ['불 돌리기', '종 치기', '밥 짓기', '배 젓기', '별 보기'];
  put({
    id: 'ladder', name: '사다리 타기', lv: 2, who: '여울', say: '오늘 밤 맡을 일을 사다리로 정해요. 그런데 모두 하고 싶은 일이 따로 있대요!', color: '#e8b0a0', motif: '열쇠',
    text: '가로대를 딱 세 개 더 놓아, 모두 제 색깔의 등불로 내려가게 하세요. 빈자리를 누르면 놓이고, 놓은 것을 다시 누르면 빠져요.',
    hints: ['얼굴을 누르면 지금 어디로 내려가는지 볼 수 있어요. 자리가 어긋난 사람부터 찾으세요.', '가로대 하나는 거기에 온 두 사람만 서로 바꿔요. 다른 사람은 달라지지 않아요.', '가로대는 왼쪽에서 둘째, 셋째, 넷째 사이에 하나씩 놓여요. 넷째 사이의 것이 가장 위에 있어요.'],
    clue: '오늘 밤 할 일이 정해졌다. 등대 불을 켜는 자리만은 노을 할아버지에게 비워 두었다.', why: '가로대 하나는 이웃한 두 줄의 끝을 맞바꾸는 일이에요. 어긋난 짝을 이웃끼리 풀면 세 번이면 돼요.',
    fresh: () => ({ a: [] }),
    mount(b, S, api) {
      add(b, table('wood', '#7a4a78', 5) + grid(5, i => cord(`M${X(i)} 118V470`, 14, '#d9a05a', '#3a1c0c')).join('') + D.bars.map(([c, r]) => cord(`M${X(c) + 8} ${Y(r)}H${X(c + 1) - 8}`, 11, '#c98a50', '#3a1c0c')).join(''));
      grid(5, c => grid(7, r => { if (!L.barFits(D.bars, [c, r]) || c > 3) return; const g = add(b, `<rect x="${X(c) + 9}" y="${Y(r) - 22}" width="${U - 18}" height="44" fill="transparent"/><path class="g" d="M${X(c) + 24} ${Y(r)}H${X(c + 1) - 24}" stroke="#fff" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".5"/>`); press(g, `${c + 1}째 사이 ${r + 1}층`, () => { const s = S.st, k = s.a.findIndex(v => v[0] === c && v[1] === r); if (k >= 0) { s.a.splice(k, 1); sfx('pick'); } else { if (s.a.length >= D.add) { sfx('no'); return api.say('가로대 세 개를 다 썼어요'); } if (!L.barFits([...D.bars, ...s.a], [c, r])) { sfx('no'); return api.say('바로 옆 가로대와 맞닿아요'); } s.a.push([c, r]); s.a.sort((p, q) => p[0] - q[0] || p[1] - q[1]); sfx('put'); } draw(); api.save(); }); }));
      const mine = nogrip(add(b, '')), low = nogrip(add(b, '')), walk = nogrip(add(b, '')); let go = 0;
      who.forEach((n, i) => { const g = add(b, coin(n, 36, col[i])); at(g, X(i), 74); press(g, n, () => { if (go) return; const { path, end } = L.climb(5, 7, [...D.bars, ...S.st.a], i), q = path.map(([c, r]) => [X(c), r < 0 ? 118 : r >= 7 ? 474 : Y(r)]), len = q.slice(1).map((p, k) => Math.hypot(p[0] - q[k][0], p[1] - q[k][1])), all = len.reduce((p, r) => p + r, 0); go = 1; sfx('tap'); run(1500, (_, t) => { let u = t * all, k = 0; while (k < len.length - 1 && u > len[k]) u -= len[k++]; const f = Math.min(1, u / (len[k] || 1)), p = [lerp(q[k][0], q[k + 1][0], f), lerp(q[k][1], q[k + 1][1], f)]; walk.innerHTML = `<path d="M${q.slice(0, k + 1).join('L')}L${p}" fill="none" stroke="${col[i]}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(${p})">${ball(0, 0, 13, col[i], 3)}</g>`; }, () => { go = 0; if (D.want[i] !== end) api.say(`${n}: 여기가 아니에요`); later(700, () => { if (!go) walk.innerHTML = ''; }); }); }); });
      const draw = () => { mine.innerHTML = S.st.a.map(([c, r]) => cord(`M${X(c) + 8} ${Y(r)}H${X(c + 1) - 8}`, 13, '#ffe27a', '#5a3208')).join(''); const e = L.ladderEnd(S.st.a); low.innerHTML = grid(5, k => { const w = D.want.indexOf(k), on = e[w] === k; return `<g transform="translate(${X(k)} 504)" opacity="${on ? 1 : .8}">${on ? '<circle r="50" fill="url(#glow)"/>' : ''}${cut('M-20-24h40l7 34h-54z', col[w], 4, 3)}<path d="M-12-24q12-18 24 0" fill="none" stroke="#3a1c0c" stroke-width="4"/>${on ? '<path d="M-9-6l7 8 12-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g>${W(X(k), 548, 17, job[w])}`; }).join('') + W(300, 575, 18, `더 놓은 가로대 ${S.st.a.length} / ${D.add}`, '#ffe27a'); };
      return draw;
    },
    done: s => L.ladderDone(s.a), steps: () => D.sol.map((_, i) => ({ a: D.sol.slice(0, i + 1).map(v => [...v]) })),
  });
}

// 둥근 상 ------------------------------------------------------
{
  const D = L.TABLE, pos = grid(6, i => [300 + 196 * Math.sin(i * Math.PI / 3), 300 - 196 * Math.cos(i * Math.PI / 3)]);
  put({
    id: 'table', name: '둥근 상', lv: 2, who: '은초', say: '저녁상을 차렸는데 앉는 자리를 두고 다들 말이 많구나. 나는 맨 위 이 자리란다.', color: '#e8c8a0', motif: '빵', check: 1,
    text: '① 덕배와 무진 사이에 딱 한 사람. ② 여울에서 시계 방향 바로 옆은 무진. ③ 덕배와 반디는 마주 앉기. ④ 반디는 은초 옆이 아님. 얼굴을 옮겨 앉히세요.',
    hints: ['마주 앉는 덕배와 반디가 차지할 수 있는 자리는 몇 쌍뿐이에요. 거기부터 정하세요.', '④ 때문에 반디는 은초 할머니 바로 옆 두 자리에 못 앉아요. 마주 앉은 덕배 자리도 그만큼 줄어요.', '은초에서 시계 방향으로 바로 옆이 덕배, 그 맞은편이 반디예요. 무진은 덕배에서 시계 방향으로 한 사람 건너에 앉아요.'],
    clue: '상에 빈 밥그릇을 하나 더 놓았다. 서른한 해 동안 치우지 않은 그릇이다.', why: '자리를 가장 많이 묶어 두는 말부터 쓰면 살필 경우가 금방 줄어요.',
    fresh: () => ({ p: [...D.start], sel: -1 }),
    mount(b, S, api) {
      add(b, table('wood', '#8a5a34') + `<circle cx="303" cy="312" r="150" fill="#04121c" opacity=".4"/><circle cx="300" cy="300" r="148" fill="#c98a50" stroke="#4a2414" stroke-width="6"/><circle cx="300" cy="300" r="148" fill="url(#shade)"/><circle cx="300" cy="300" r="128" fill="none" stroke="#f0c890" stroke-width="4" opacity=".6"/>${pos.map(([x, y]) => { const X = lerp(300, x, .5), Y = lerp(300, y, .5); return `${el(X, Y, 23, 21, '#fffaf0', 4, 3)}${el(X, Y - 1, 15, 13, '#f3e6c8', 0, 2)}`; }).join('')}${el(300, 300, 36, 32, '#4f7f8c', 5, 3)}${el(300, 298, 27, 23, '#e8a04a', 0, 2)}<path d="M286 294q6-5 12 0M300 304q7-5 13 0" stroke="#fff4c4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M160 128a196 196 0 0 1 60-34" fill="none" stroke="#ffe27a" stroke-width="6" stroke-linecap="round" opacity="0"/>`);
      return seats(b, S, api, { pos, label: D.who, lock: [0], near: 84, ring: (x, y) => `<circle cx="${x}" cy="${y}" r="62" fill="#ffe27a"/>`, art: D.who.map((n, i) => `${coin(n, 52, i ? '#5fb4c4' : '#f0b03a')}${W(0, 60, 22, n)}`) });
    },
    done: s => D.ok.every(f => f(s.p)), no: s => `지켜진 말은 넷 가운데 ${D.ok.filter(f => f(s.p)).length}개예요`,
    steps: s => { const p = [...s.p], o = []; D.sol.forEach((w, i) => { const k = p.indexOf(w); if (k !== i) { [p[i], p[k]] = [p[k], p[i]]; o.push({ p: [...p], sel: -1 }); } }); return o; },
  });
}

// 두 배에 똑같이 -----------------------------------------------
{
  const D = L.LOAD, home = i => [96 + i % 4 * 136, 110 + (i / 4 | 0) * 104], bx = [0, 162, 438], WY = 440;
  put({
    id: 'load', name: '두 배에 똑같이', lv: 2, who: '덕배', say: '짐이 모두 100근이오. 한쪽에 더 실으면 그 배는 뒤집히오. 똑같이 나눠 주시오.', color: '#a0d0d8', motif: '물결',
    text: '자루 여덟 개를 두 배에 나눠 실으세요. 두 배의 무게가 똑같아야 해요. 자루를 끌거나 눌러서 옮겨요.',
    hints: ['모두 100근이니 한 배에 50근이에요. 큰 자루부터 갈라 보세요.', '홀수 자루는 17근과 9근 두 개뿐이에요. 50은 짝수니까 둘은 꼭 같은 배에 타야 해요.', '17근과 9근을 한 배에 실으면 24근이 더 필요해요. 10근과 14근이면 딱 맞아요.'],
    clue: '두 배는 고래가 지나가는 동안 노를 멈추기로 했다. 뱃전에 등불도 달지 않는다.', why: '홀수가 둘뿐이라는 것을 보면 두 자루가 한 배에 묶여요. 하나하나 다 해 보지 않아도 돼요.',
    fresh: () => ({ s: Array(8).fill(0) }),
    mount(b, S, api) {
      add(b, table('sea', '#1f7f96', 7) + panel(34, 40, 532, 224, 18, .42)); const B = [1, 2].map(k => { const g = nogrip(add(b, `${cut('M-122 0h244q-10 74-62 84H-60q-52-10-62-84z', k === 1 ? '#ef4b3a' : '#4f86bd', 6, 4)}<path d="M-116 16h232" stroke="#fff" stroke-width="7" opacity=".8"/>`)); g.classList.add('mv'); return g; });
      const N = D.w.map((w, i) => { const r = 24 + w * .85, g = add(b, `<rect x="-56" y="-60" width="112" height="86" fill="transparent"/>${cut(`M${-r} 18q-8-${r * 1.1} ${r * .5}-${r * 1.4}l-7-12h${r + 14}l-7 12q${r * .5 + 8} ${r * .3} ${r * .5} ${r * 1.4}q-${r} 9-${2 * r} 0z`, '#e6cf9c', 4, 3)}<path d="M${-r * .5} ${18 - r * 1.4}h${r}" stroke="#a8541c" stroke-width="5"/>${W(0, 10, 25, w)}`); g.classList.add('mv');
        const go = k => { if (k !== S.st.s[i]) { S.st.s[i] = k; sfx(k ? 'weigh' : 'pick'); draw(); api.save(); } else draw(); };
        hand(g, { down: () => { b.insertBefore(g, sea); sfx('pick'); }, move: p => at(g, ...p), up: p => go(p ? p[1] < 268 ? 0 : p[0] < 300 ? 1 : 2 : S.st.s[i]), tap: () => go((S.st.s[i] + 1) % 3) }); key(g, `${w}근 자루`, () => go((S.st.s[i] + 1) % 3)); return g; });
      const sea = nogrip(add(b, `<path d="M22 484q23-10 46 0${'t46 0'.repeat(11)}V578H22z" fill="#155468" opacity=".9"/><path d="M22 484q23-10 46 0${'t46 0'.repeat(11)}" fill="none" stroke="#c9f2ea" stroke-width="4" opacity=".7"/>`)), t = nogrip(add(b, ''));
      const draw = () => { const v = [0, L.loadOf(S.st.s, 1), L.loadOf(S.st.s, 2)], y = k => WY - 32 + Math.min(64, v[k] * .64); B.forEach((g, k) => at(g, bx[k + 1], y(k + 1), ` rotate(${v[1] === v[2] ? 0 : (k ? 1 : -1) * Math.sign(v[k + 1] - v[2 - k]) * 0}deg)`)); [0, 1, 2].forEach(k => { const o = S.st.s.flatMap((q, i) => q === k ? i : []); if (!k) return o.forEach(i => at(N[i], ...home(i))); o.forEach((i, j) => { const n = o.length, row = n > 4 ? (j < Math.ceil(n / 2) ? 0 : 1) : 0, m = n > 4 ? (row ? n - Math.ceil(n / 2) : Math.ceil(n / 2)) : n, q = row ? j - Math.ceil(n / 2) : j; at(N[i], bx[k] + (q - (m - 1) / 2) * (m > 3 ? 58 : 66), y(k) - 14 - row * 48, ' scale(.8)'); }); }); t.innerHTML = [1, 2].map(k => W(bx[k], 562, 30, `${v[k]}근`, v[1] === v[2] && v[1] ? '#9df0b8' : '#ffe27a')).join(''); };
      return draw;
    },
    done: s => L.loadDone(s.s), steps: () => grid(8, i => ({ s: D.sol.map((v, j) => j <= i ? v : 0) })),
  });
}

// 골목을 지키는 등불 -------------------------------------------
{
  const D = L.GUARD;
  put({
    id: 'guard', name: '골목을 지키는 등불', lv: 2, who: '여울', say: '고래가 놀라지 않게 등불을 아껴 켜야 해요. 그래도 캄캄한 골목은 무서운걸요.', color: '#c8b8f0', motif: '등불',
    text: '갈림길을 누르면 등불이 켜져요. 등불은 거기에 닿은 골목을 끝까지 비춰요. 다섯 개만 켜서 모든 골목을 밝히세요.',
    hints: ['골목이 가장 많이 모인 갈림길부터 보세요.', '양 끝을 다 꺼 두면 그 골목은 캄캄해요. 한쪽을 끄기로 했다면 다른 쪽은 꼭 켜야 해요.', '맨 위와 맨 아래 줄은 하나도 켜지 않아요. 가운데 높이의 넷과 그 아래 하나를 켜세요.'],
    clue: '등불 다섯 개만 남기고 모두 껐다. 섬이 어두워지자 먼 바다의 낮은 별이 또렷해졌다.', why: '갈림길을 끄면 이웃한 갈림길을 모두 켜야 해요. 그러니 이웃이 적은 곳을 끄는 것이 이로워요.',
    fresh: () => ({ s: [] }),
    mount(b, S, api) {
      add(b, table('grass', '#4aa35c') + `<path d="M22 22h556v556H22z" fill="#0b1c48" opacity=".52"/>`); const ln = add(b, D.line.map(([p, q]) => `<path d="M${D.at[p]}L${D.at[q]}" stroke="#0a1428" stroke-width="30" stroke-linecap="round"/><path class="l" d="M${D.at[p]}L${D.at[q]}" stroke-width="22" stroke-linecap="round" style="transition:stroke .25s"/>`).join('')), Z = [...ln.querySelectorAll('.l')];
      [[52, 180], [215, 150], [400, 140], [556, 190], [210, 340], [410, 350], [52, 390], [560, 400]].forEach(([x, y], i) => nogrip(add(b, `<g transform="translate(${x} ${y}) scale(.7)">${cut('M-24 22V-6h48v28z', ['#e9cf94', '#d8a8a0', '#a8c4d0'][i % 3], 4, 3)}${cut('M-32-4L0-32 32-4z', ['#a8443a', '#4a5f8a', '#7a4a78'][i % 3], 3, 3)}<path d="M-7 22V4H7v18z" fill="#4a2414"/></g>`)));
      const N = D.at.map((p, i) => { const g = add(b, `<circle r="42" fill="transparent"/><g class="o"></g>`); at(g, ...p); press(g, `갈림길 ${i + 1}`, () => { const s = S.st, on = s.s.includes(i); if (!on && s.s.length >= D.max) { sfx('no'); return api.say('등불 다섯 개를 다 켰어요. 하나를 끄고 옮기세요'); } s.s = on ? s.s.filter(v => v !== i) : [...s.s, i].sort((a, c) => a - c); sfx(on ? 'tap' : 'put'); draw(); api.save(); }); return g.querySelector('.o'); });
      const t = add(b, ''), draw = () => { Z.forEach((e, i) => e.setAttribute('stroke', D.line[i].some(v => S.st.s.includes(v)) ? '#ffe07a' : '#3a4a6a')); N.forEach((g, i) => { const on = S.st.s.includes(i); if (g.dataset.o === '' + on) return; g.dataset.o = on; g.innerHTML = on ? `<circle r="70" fill="url(#glow)"/>${lampPic(1)}` : `${ball(0, 0, 21, '#7f8ba0', 4)}<path d="M-7-7h14v14h-14z" fill="#22334f"/>`; }); t.innerHTML = W(300, 568, 22, `켠 등불 ${S.st.s.length} / ${D.max} · 밝은 골목 ${D.line.filter(e => e.some(v => S.st.s.includes(v))).length} / ${D.line.length}`, '#ffe27a'); };
      return draw;
    },
    done: s => L.guardDone(s.s), steps: () => D.sol.map((_, i) => ({ s: D.sol.slice(0, i + 1) })),
  });
}

// 섞인 구슬 병 -------------------------------------------------
{
  const D = L.JARS, X = i => 96 + i * 136, col = ['#ef5a4a', '#ffd04a', '#4fb0e0'];
  put({
    id: 'jars', name: '섞인 구슬 병', lv: 2, who: '은초', say: '불빛 신호를 적을 때 쓰던 구슬이란다. 아이들이 쏟았다가 아무렇게나 주워 담았지 뭐니.', color: '#e0b8d8', motif: '등불',
    text: '병을 누르고 옮길 병을 누르면 맨 위 구슬 하나가 옮겨 가요. 빈 병이나 같은 색 위에만 놓을 수 있어요. 색깔별로 한 병씩 모으세요.',
    hints: ['빈 병은 하나뿐이에요. 거기에 어느 색을 모을지 먼저 정하세요.', '맨 위에 같은 색이 겹쳐 있는 병을 보세요. 그 색부터 옮기면 밑이 빨리 드러나요.', '노란 구슬을 빈 병으로 옮기며 시작하세요. 병 하나를 비우면 그 병이 새 빈 병이 돼요.'],
    clue: '구슬로 적은 약속이 남아 있었다. 불빛 하나는 ‘안녕’, 둘은 ‘조심해’, 셋은 ‘돌아와도 돼’.', why: '빈 병이 늘 하나는 있어야 움직일 수 있어요. 빈 병을 채우기 전에 다음에 비울 병을 생각하면 돼요.',
    fresh: () => ({ s: D.start.map(v => [...v]), sel: -1, n: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#6a5aa0', 4) + `${cut('M34 486h532v26H34z', '#a8683a', 5, 4)}`);
      const back = add(b, ''), balls = add(b, ''), Q = grid(12, () => nogrip(add(balls, ''))); Q.forEach(g => g.classList.add('mv')); const ids = []; let last;
      const seed = s => { let k = 0; ids.length = 0; s.forEach((v, i) => ids.push(v.map(c => { const g = Q[k]; g.innerHTML = ball(0, 0, 34, col[c], 4) + ['', '<path d="M-10 0h20M0-10v20" stroke="#8a5a10" stroke-width="5" stroke-linecap="round" opacity=".55"/>', '<circle r="9" fill="none" stroke="#1c4a7a" stroke-width="5" opacity=".55"/>'][c]; return k++; }))); };
      const N = grid(4, i => { const g = add(b, `<rect x="-62" y="-210" width="124" height="330" fill="transparent"/><path d="M-46-190v272q0 28 28 28h36q28 0 28-28v-272" fill="#dff4ff" fill-opacity=".13" stroke="#1c2c3c" stroke-width="9"/><path d="M-46-190v272q0 28 28 28h36q28 0 28-28v-272" fill="none" stroke="#e8f6ff" stroke-width="4"/><path d="M-56-192h20M36-192h20" stroke="#e8f6ff" stroke-width="9" stroke-linecap="round"/><path d="M-30-150v190" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>`); at(g, X(i), 376); press(g, `병 ${i + 1}`, () => { const s = S.st; if (s.sel < 0) { if (!s.s[i].length) { sfx('no'); return api.say('빈 병이에요'); } s.sel = i; sfx('pick'); return draw(); } if (s.sel === i) { s.sel = -1; sfx('tap'); return draw(); } const m = L.jarMove(s.s, s.sel, i); if (!m) { sfx('no'); api.say(s.s[i].length > 3 ? '가득 찬 병이에요' : '다른 색 위에는 못 놓아요'); s.sel = -1; return draw(); } ids[i].push(ids[s.sel].pop()); S.st = { s: m, sel: -1, n: s.n + 1 }; last = JSON.stringify(m); sfx('put'); draw(); api.save(); }); return g; });
      const t = add(b, ''), draw = () => { const j = JSON.stringify(S.st.s); if (j !== last) { last = j; seed(S.st.s); } ids.forEach((v, i) => v.forEach((k, h) => at(Q[k], X(i), S.st.sel === i && h === v.length - 1 ? 136 : 448 - h * 70))); back.innerHTML = S.st.sel >= 0 ? `<path d="${rr(X(S.st.sel) - 58, 172, 116, 324, 24)}" fill="#ffe27a" opacity=".3"/>` : ''; t.innerHTML = W(300, 560, 22, `${S.st.n}번 옮김`); };
      return draw;
    },
    done: s => L.jarDone(s.s), steps: s => L.bfs(s.s, v => grid(16, k => L.jarMove(v, k >> 2, k & 3)).filter(Boolean), v => L.jarDone(v), JSON.stringify).map((v, i) => ({ s: v, sel: -1, n: s.n + i })),
  });
}

// 한꺼번에 터지는 폭죽 -----------------------------------------
{
  const D = L.FUSE, col = ['#ff7a6a', '#ffd55c', '#7fd8f4', '#c9a0ff'];
  put({
    id: 'fuse', name: '한꺼번에 터지는 폭죽', lv: 2, who: '반디', say: '폭죽 네 발이 똑같이 팡! 터져야 해요. 불은 한 군데에만 붙일 수 있대요.', color: '#f0a0a0', motif: '별', check: 1,
    text: '숫자는 심지가 타는 시간이에요. 불은 갈라져서 양쪽으로 타요. 폭죽 네 발이 한꺼번에 터질 매듭 하나를 골라 누르세요.',
    hints: ['불은 여러 길로 갈 수 있지만, 폭죽은 가장 빨리 닿은 불에 터져요.', '매듭마다 네 폭죽까지 가장 빠른 길을 적어 보세요. 한 발만 달라도 답이 아니에요.', '네 폭죽까지 모두 6이 걸리는 매듭이 있어요. 한가운데를 보세요.'],
    clue: '폭죽은 고래가 모두 지나간 다음에 터뜨리기로 했다. 반가운 소식이 온 다음에.', why: '가장 빠른 길만 따지면 돼요. 한가운데 매듭에서는 네 길이 모두 6이에요.',
    fresh: () => ({ k: -1 }),
    mount(b, S, api) {
      add(b, table('night', '#35308a', 12)); add(b, D.line.map(([p, q]) => cord(`M${D.at[p]}L${D.at[q]}`, 9, '#c9a878', '#1c1030') + `<path d="M${D.at[p]}L${D.at[q]}" stroke="#7d5a34" stroke-width="9" stroke-dasharray="3 8"/>`).join(''));
      const fire = nogrip(add(b, '')); add(b, D.line.map(([p, q, w]) => { const [x, y] = [(D.at[p][0] + D.at[q][0]) / 2, (D.at[p][1] + D.at[q][1]) / 2]; return `<circle cx="${x}" cy="${y}" r="17" fill="#fffaf0" stroke="#1c1030" stroke-width="3"/>${T(x, y + 8, 23, w)}`; }).join(''));
      const boom = [0, 1, 2, 3].map(i => { const [x, y] = D.at[i]; add(b, `<g transform="translate(${x} ${y})">${cut('M-20 34v-52L0-46l20 28v52z', col[i], 5, 3.4)}<path d="M-20-2h40M-20 16h40" stroke="#fff" stroke-width="7" opacity=".7"/></g>`); return nogrip(add(b, '')); });
      const N = D.pick.map(i => { const g = add(b, `<circle r="38" fill="transparent"/><circle class="r" r="30" fill="none" stroke="#ffe27a" stroke-width="7"/>${ball(0, 0, 20, '#d9a441', 4)}<path d="M-8-6l16 12M-8 6L8-6" stroke="#5a3208" stroke-width="4" stroke-linecap="round"/>`); at(g, ...D.at[i]); press(g, `매듭 ${i - 3}`, () => { if (go) return; S.st.k = S.st.k === i ? -1 : i; sfx('tap'); draw(); api.save(); }); return g.querySelector('.r'); }); let go = 0;
      const burn = (k, end) => { const d = L.dists(11, D.line, k), m = Math.max(...d.slice(0, 4)) + 1.6; go = 1; const hit = [0, 0, 0, 0]; run(m * 330, (_, u) => { const t = u * m; fire.innerHTML = D.line.map(([p, q, w]) => { const A = D.at[p], B = D.at[q], pt = f => [lerp(A[0], B[0], f), lerp(A[1], B[1], f)], f = Math.max(0, Math.min(1, (t - d[p]) / w)), g = Math.max(0, Math.min(1, (t - d[q]) / w)), met = f + g >= 1, h = `<path d="M${A}L${pt(f)}M${B}L${pt(1 - g)}" stroke="#2a2030" stroke-width="12" stroke-linecap="round"/>`; return f + g ? h + (met ? '' : [f ? pt(f) : 0, g ? pt(1 - g) : 0].filter(Boolean).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="7" fill="#fff4c4" stroke="#ff8a3a" stroke-width="4"/>`).join('')) : ''; }).join(''); boom.forEach((g, i) => { const a = (t - d[i]) / 1.5; if (a <= 0) return; if (!hit[i]) { hit[i] = 1; sfx('thud'); } const r = 26 + 62 * Math.min(1, a * 1.4), o = Math.max(0, 1 - a * .7); g.innerHTML = `<g transform="translate(${D.at[i]})" opacity="${o}"><circle r="${r * 1.2}" fill="url(#glow)"/>${grid(12, j => { const c = Math.cos(j * Math.PI / 6), s = Math.sin(j * Math.PI / 6); return `<path d="M${c * r * .45} ${s * r * .45}L${c * r} ${s * r}" stroke="${j % 2 ? '#fff' : col[i]}" stroke-width="7" stroke-linecap="round"/>`; }).join('')}</g>`; }); }, () => { go = 0; end?.(); }); return m * 330; };
      api.fin = () => burn(D.answer) - 500; api.tight = k => { if (!go) burn(k, () => { sfx('no'); api.say('네 발이 따로따로 터졌어요'); later(700, () => { fire.innerHTML = ''; boom.forEach(g => { g.innerHTML = ''; }); }); }); };
      const draw = () => { N.forEach((g, i) => g.setAttribute('opacity', D.pick[i] === S.st.k ? 1 : 0)); if (!go) { fire.innerHTML = ''; boom.forEach(g => { g.innerHTML = ''; }); } }; return draw;
    },
    done: s => s.k === D.answer, no: (s, api) => { if (s.k < 0) return '불을 붙일 매듭을 골라 주세요'; api.tight(s.k); return '불을 붙였어요!'; }, steps: () => [{ k: D.answer }],
  });
}

// 윷판 ---------------------------------------------------------
{
  const D = L.YUT, a = 66, z = 424, X0 = 55, Y0 = 0, q = (z - a) / 5; const pos = i => { let x, y; if (i < 0) return [z + 58, z]; if (i <= 5) [x, y] = [z, z - i * q]; else if (i <= 10) [x, y] = [z - (i - 5) * q, a]; else if (i <= 15) [x, y] = [a, a + (i - 10) * q]; else if (i < 20) [x, y] = [a + (i - 15) * q, z]; else { const m = (a + z) / 2, k = { 20: [z, a, 1], 21: [z, a, 2], 22: [m, m, 0], 23: [a, z, 2], 24: [a, z, 1], 25: [a, a, 1], 26: [a, a, 2], 27: [z, z, 2], 28: [z, z, 1] }[i]; [x, y] = k[2] ? [lerp(k[0], m, k[2] / 3), lerp(k[1], m, k[2] / 3)] : [m, m]; } return [x + X0, y + Y0]; };
  const nm = ['', '도', '개', '걸', '윷', '모'], line = r => `<path d="M${r.map(pos).join('L')}" fill="none" stroke="#8a5a34" stroke-width="7" opacity=".7"/>`;
  put({
    id: 'yut', name: '한 바퀴 윷말', lv: 3, who: '덕배', say: '우리 섬 윷놀이는 떡을 다 먹고 와야 이기오. 말 하나로 다섯 번에 끝내 보겠소?', color: '#e8b078', motif: '빵', check: 1,
    text: '윷패 다섯 장의 차례를 바꾸세요. 말은 떡이 있는 두 곳에 꼭 멈춰 서고, 마지막에 출발 자리에 딱 맞게 돌아와야 해요. 모퉁이와 한가운데에 멈추면 지름길로 꺾어요.',
    hints: ['첫 번째 떡은 출발에서 네 칸 떨어져 있어요. 한 장으로 갈까요, 두 장으로 갈까요?', '한가운데 떡에 서려면 먼저 모퉁이에 딱 멈춰야 해요. 바로 앞 모퉁이에서 꺾으면 패가 남아요. 모퉁이는 하나 더 있어요.', '윷, 모, 도로 왼쪽 위 모퉁이에 딱 서세요. 거기서 한가운데까지도, 한가운데에서 출발 자리까지도 세 칸이에요.'],
    clue: '윷판 뒷면에 낡은 글씨가 있다. ‘누나 하나, 나 하나. 진 사람이 등대 계단 닦기.’', why: '가까운 모퉁이에서 꺾으면 너무 빨리 돌아와 패가 남아요. 다섯 장을 다 쓰려면 먼 모퉁이까지 가야 해요.',
    fresh: () => ({ p: [0, 1, 2, 3, 4], sel: -1 }),
    mount(b, S, api) {
      const u = c => D.cards[c]; add(b, table('paper', '#e3c793') + line([0, 5, 10, 15, 0]) + line([5, 15]) + line([10, 0]) + grid(29, i => { const [x, y] = pos(i), big = [0, 5, 10, 15, 22].includes(i); return `<g transform="translate(${x} ${y})"><circle r="${big ? 24 : 16}" fill="#fffaf0" stroke="#4a2414" stroke-width="4"/>${big ? `<circle r="15" fill="${i ? '#f0d49a' : '#ef6a4a'}" stroke="#4a2414" stroke-width="2.6"/>` : ''}${D.cake.includes(i) ? `<circle r="34" fill="url(#glow)"/><path d="M-17 4q0-16 17-16t17 16q0 9-17 9t-17-9z" fill="#ff9ab0" stroke="#7d2f4a" stroke-width="3"/><path d="M-9-1q9-7 18 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}</g>`; }).join('') + W(...((p) => [p[0], p[1] + 46])(pos(0)), 18, '출발') + panel(34, 482, 532, 92, 16, .55));
      const tr = nogrip(add(b, '')), h = nogrip(add(b, `<ellipse cy="14" rx="17" ry="6" fill="#04121c" opacity=".35"/>${cut('M-15 14q0-14 9-20-7-4-6-13 2-10 12-10t12 10q1 9-6 13 9 6 9 20-15 7-30 0z', '#4f86bd', 0, 3.4)}`)); let go = 0;
      const ride = end => { const r = L.yutRun(S.st.p.map(u)), pts = [[-1, 0]]; r.paths.forEach((w, k) => w.forEach((v, j) => pts.push([v, j === w.length - 1 ? k + 1 : 0]))); if (r.end === 'over') pts.push([-1, 0]); go = 1; let was = -1; const ms = pts.length * 210; run(ms, (_, t) => { const x = t * (pts.length - 1), i = Math.min(pts.length - 2, x | 0), f = x - i, A = pos(pts[i][0]), B = pos(pts[i + 1][0]); at(h, lerp(A[0], B[0], f), lerp(A[1], B[1], f) - 8 - 16 * Math.sin(Math.PI * f)); if (i !== was) { was = i; sfx('tap'); tr.innerHTML = pts.slice(0, i + 1).filter(v => v[1]).map(([v, k]) => { const [x, y] = pos(v); return `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#2f6fae" stroke-width="5"/>${W(x + 20, y - 16, 19, k, '#ffe27a')}`; }).join(''); } }, () => { go = 0; end?.(r); }); return ms; };
      api.fin = () => ride(); api.tight = () => { if (!go) ride(r => { sfx('no'); api.say(r.end === 'over' || r.end === 'early' ? '출발 자리에 딱 맞게 서지 못했어요' : r.end === 'short' ? '출발 자리까지 못 갔어요' : '떡을 하나 지나쳤어요'); later(1600, draw); }); };
      const base = seats(b, S, api, { pos: grid(5, i => [90 + i * 105, 528]), label: D.cards.map(k => nm[k]), near: 80, ring: (x, y) => `<path d="${rr(x - 48, y - 42, 96, 84, 14)}" fill="#ffe27a"/>`, art: D.cards.map(k => `${cut(rr(-42, -36, 84, 72, 11), '#fffaf0', 4, 3)}${T(0, 4, 29, nm[k])}${T(0, 26, 17, k + '칸', '#a8541c')}`) });
      const draw = () => { base(); if (!go) { at(h, ...pos(-1)); tr.innerHTML = ''; } }; return draw;
    },
    done: s => L.yutDone(s.p.map(c => D.cards[c])), no: (s, api) => { api.tight(); return '말이 나가요!'; }, steps: () => [{ p: [1, 4, 0, 2, 3], sel: -1 }, { p: D.sol, sel: -1 }],
  });
}

// 렌즈 고리 ----------------------------------------------------
{
  const D = L.RING, R = [212, 160, 108, 56], cx = 300, cy = 296, ps = (r, i) => [cx + r * Math.sin(i * Math.PI / 4), cy - r * Math.cos(i * Math.PI / 4)], col = ['#c98a3a', '#4f8fb8', '#8a6ab8', '#4f9a78'];
  put({
    id: 'ring', name: '렌즈 고리 맞추기', lv: 3, who: '무진', say: '등대 렌즈는 고리 네 겹이라네. 여덟 갈래의 수가 모두 같아야 빛이 한 줄로 모이지.', color: '#a8c8e8', motif: '등불',
    text: '안쪽 고리를 누르면 한 칸씩 돌아가요. 바깥 고리는 움직이지 않아요. 여덟 갈래 모두 네 수의 합이 24가 되게 맞추세요.',
    hints: ['여덟 갈래의 수를 다 더하면 192예요. 그래서 한 갈래는 꼭 24가 돼야 해요.', '한 갈래만 24로 맞추면 우연일 수 있어요. 고리 둘씩 짝지어 어긋난 갈래가 줄어드는 쪽을 찾으세요.', '지금 자리에서 둘째 고리는 다섯 번, 셋째 고리는 두 번, 맨 안쪽 고리는 세 번 누르면 돼요.'],
    clue: '고리가 맞물리자 등대 불빛이 바늘처럼 가늘어졌다. 이제 고래를 비켜 갈 수 있다.', why: '고리 하나를 돌리면 여덟 갈래가 한꺼번에 바뀌어요. 그래서 한 갈래만 맞는 자리는 많아도 다 맞는 자리는 하나예요.',
    fresh: () => ({ t: [...D.start] }),
    mount(b, S, api) {
      add(b, table('night', '#24407e', 6) + `<circle cx="${cx + 4}" cy="${cy + 10}" r="242" fill="#04121c" opacity=".4"/>`);
      const RG = R.map((r, j) => { const g = add(b, `<circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="${col[j]}" stroke="#1c1030" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${r + 26}" fill="url(#shade)" opacity=".7"/><circle cx="${cx}" cy="${cy}" r="${r + 20}" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>`); if (j) press(g, `${j + 1}째 고리`, () => { S.st.t[j - 1] = (S.st.t[j - 1] + 1) % 8; sfx('slide'); draw(); api.save(); }); else press(g, '바깥 고리', () => { sfx('no'); api.say('바깥 고리는 못으로 박혀 있어요'); }); return g; });
      const N = D.ring.map((q, j) => q.map(v => { const g = nogrip(add(b, `<circle r="${j === 3 ? 17 : 20}" fill="#fffaf0" stroke="#1c1030" stroke-width="2.6"/>${T(0, j === 3 ? 8 : 9, j === 3 ? 23 : 26, v)}`)); g.classList.add('mv'); return g; }));
      nogrip(add(b, ball(cx, cy, 24, '#ffe98f', 4))); const t = nogrip(add(b, '')); let turn = [...S.st.t];
      const draw = () => { N.forEach((q, j) => q.forEach((g, i) => at(g, ...ps(R[j], i + (j ? S.st.t[j - 1] : 0))))); t.innerHTML = grid(8, i => { const s = L.ringSum(S.st.t, i), ok = s === D.sum, [x, y] = ps(257, i); return `<g transform="translate(${x} ${y})"><circle r="19" fill="${ok ? '#ffe27a' : '#22335c'}" stroke="${ok ? '#8a5a10' : '#0b1230'}" stroke-width="3"/>${T(0, 8, 21, s, ok ? '#1c2c44' : '#cfe0f4')}</g>`; }).join(''); };
      return draw;
    },
    done: s => L.ringDone(s.t), steps: s => { const t = [...s.t], o = []; [0, 1, 2].forEach(j => { while (t[j]) { t[j] = (t[j] + 1) % 8; o.push({ t: [...t] }); } }); return o; },
  });
}

// 키 큰 등탑 ---------------------------------------------------
{
  const D = L.TOWER, U = 100, X = 100, Y = 88, c = i => [X + (i % 4 + .5) * U, Y + ((i / 4 | 0) + .5) * U], col = ['', '#8fc4d8', '#7fbf8a', '#f0b84a', '#ef6a4a'];
  const eye = (k) => { const s = k / 4 | 0, i = k % 4, v = X + (i + .5) * U, h = Y + (i + .5) * U; return [[v, Y - 34, 180], [X + 4 * U + 38, h, 270], [v, Y + 4 * U + 38, 0], [X - 38, h, 90]][s]; };
  put({
    id: 'tower', name: '키 큰 등탑', lv: 3, who: '무진', say: '옛 등탑은 층수가 저마다 달랐지. 높은 탑 뒤에 숨은 탑은 앞에서 안 보인다네.', color: '#b0b8e8', motif: '등불',
    text: '1층부터 4층까지의 탑을 가로줄과 세로줄마다 하나씩 세우세요. 둘레의 숫자는 거기서 볼 때 보이는 탑의 수예요. 칸을 누르면 한 층씩 높아져요.',
    hints: ['숫자가 3이면 앞에서 멀어질수록 높아지는 탑이 셋 보여요. 맨 앞은 1층이나 2층이에요.', '오른쪽 숫자들이 많이 알려 줘요. 4층 탑이 줄의 어디쯤에 있어야 할지 생각해 보세요.', '맨 윗줄은 왼쪽부터 1, 2, 3, 4층이고, 둘째 줄은 2, 1, 4, 3층이에요.'],
    clue: '가장 높은 등탑 자리에서 보면 등대와 낮은 별이 한 줄로 선다. 불을 비출 쪽을 알아냈다.', why: '4층 탑이 선 자리 뒤는 아무것도 보이지 않아요. 숫자마다 4층의 자리를 먼저 정하면 나머지는 한 번씩만 쓰는 규칙으로 풀려요.',
    fresh: () => ({ g: Array(16).fill(0) }),
    mount(b, S, api) {
      add(b, table('stone', '#9a8f80', 7) + panel(X - 10, Y - 10, 4 * U + 20, 4 * U + 20, 16, .5) + Object.entries(D.clue).map(([k, v]) => { const [x, y, r] = eye(+k); return `<g transform="translate(${x} ${y})"><circle r="26" fill="#fffaf0" stroke="#4a2414" stroke-width="4"/><path d="M-10-32h20L0-44z" fill="#ffe27a" stroke="#4a2414" stroke-width="3" stroke-linejoin="round" transform="rotate(${r})"/>${T(0, 11, 30, v, '#c9382b')}</g>`; }).join(''));
      const N = grid(16, i => { const g = add(b, `<path d="${rr(-46, -46, 92, 92, 10)}" fill="#d9c49a" stroke="#4a3a28" stroke-width="3"/><g class="v"></g>`); at(g, ...c(i)); press(g, `${(i / 4 | 0) + 1}줄 ${i % 4 + 1}칸`, () => { S.st.g[i] = (S.st.g[i] + 1) % 5; sfx(S.st.g[i] ? 'put' : 'pick'); draw(); api.save(); }); return g.querySelector('.v'); });
      const draw = () => N.forEach((g, i) => { const v = S.st.g[i], r = i / 4 | 0, k = i % 4, bad = v && grid(4, j => j).some(j => j !== k && S.st.g[r * 4 + j] === v || j !== r && S.st.g[j * 4 + k] === v), z = v + '.' + bad; if (g.dataset.z === z) return; g.dataset.z = z; g.innerHTML = v ? `${bad ? `<path d="${rr(-43, -43, 86, 86, 8)}" fill="none" stroke="#e03a2a" stroke-width="6"/>` : ''}${grid(v, j => { const w = 26 - j * 3.4, y = 34 - j * 16; return cut(`M${-w} ${y}l3-16h${2 * w - 6}l3 16z`, col[v], j ? 0 : 5, 2.8); }).join('')}${cut(`M${-(26 - v * 3.4)} ${34 - v * 16}L0 ${20 - v * 16}L${26 - v * 3.4} ${34 - v * 16}z`, '#fffaf0', 0, 2.8)}${W(30, 38, 25, v)}` : '<circle r="5" fill="#4a3a28" opacity=".5"/>'; });
      return draw;
    },
    done: s => L.towerDone(s.g), steps: () => { const g = Array(16).fill(0); return D.sol.map((v, i) => { g[i] = v; return { g: [...g] }; }); },
  });
}

// 세 번의 불빛 -------------------------------------------------
{
  const D = L.BLINK, cx = 300, cy = 258, R = 188, ps = (d, r = R) => [cx + r * Math.sin(d * Math.PI / 6), cy - r * Math.cos(d * Math.PI / 6)];
  const pod = `${cut('M-34 6q0-26 34-28 26 0 36 18 8-1 11-11-10-1-10-10 9-1 13 6 6-5 13-1-1 8-11 9-1 13-15 20z', '#4f86bd', 3, 3)}<path d="M-33 6q10-10 34-8 24 2 38 9z" fill="#d7eaf3"/><circle cx="-19" cy="-6" r="3.6" fill="#101a2b"/>`;
  put({
    id: 'blink', name: '세 번의 불빛', lv: 3, who: '노을', last: 1, say: '고래는 비추지 말고, 누나 쪽으로 불을 꼭 세 번. 서른한 해 만에 이 손잡이를 잡는구나.', color: '#ffe08a', motif: '등불',
    text: '한 박자마다 불빛을 어느 쪽으로든 한 칸 돌리거나 멈춰 두세요. 고래는 흐릿하게 그려진 다음 자리로 움직여요. 고래를 비추지 않고 섬을 세 번 비추면 돼요.',
    hints: ['섬에 불빛을 오래 두어도 한 번이에요. 벗어났다가 다시 와야 한 번이 늘어요.', '흐린 고래가 다음 자리예요. 지금 고래가 있는 칸도, 한 박자 뒤에는 비어 있을 수 있어요.', '서두르지 말고 고래가 섬 앞을 지나가게 기다리세요. 처음에는 고래와 반대쪽으로 돌아가는 길도 있어요.'],
    clue: '등대가 세 번 빛났다. 지도에 없는 섬도 세 번 대답했다.', why: '고래의 다음 자리를 보고 한 박자 먼저 움직이면 돼요. 멈춰 기다리는 것도 한 수예요.',
    fresh: () => ({ d: D.start, t: 0, n: 0, k: 0 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f6fa8', 16) + `<path d="M22 22h556v556H22z" fill="#0a1440" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="${R + 34}" fill="#0b1a4c" opacity=".5" stroke="#6f9ad0" stroke-width="2"/>${grid(12, d => { const [x, y] = ps(d + .5, R + 34), [u, v] = ps(d + .5, 70); return `<path d="M${u} ${v}L${x} ${y}" stroke="#6f9ad0" stroke-width="1.6" opacity=".4"/>`; }).join('')}`);
      const beam = nogrip(add(b, `<path d="M0-30L-62-226Q0-246 62-226z" fill="#fff3b8" opacity=".62"/><path d="M0-30L-30-230Q0-238 30-230z" fill="#fffbe0" opacity=".6"/>`)); beam.classList.add('mv');
      const [ix, iy] = ps(D.isle, R + 26), is = nogrip(add(b, '')); const gh = nogrip(add(b, '')), wh = grid(D.pod.length, () => { const g = nogrip(add(b, pod)); g.classList.add('mv'); g.style.transitionProperty = 'transform,opacity'; return g; });
      nogrip(add(b, `<g transform="translate(${cx} ${cy + 14})">${el(0, 18, 48, 20, '#5fae62', 4, 3)}${towerPic(1.35)}</g>`));
      let ang = S.st.d; const go = k => { const s = S.st; if (L.blinkDone(s)) return; if (s.t >= D.max) { sfx('no'); return api.say('밤이 다 갔어요. 되돌리거나 처음부터 해 보세요'); } const r = L.blinkGo(D, s, k); if (r.hit !== undefined) { sfx('no'); return api.say('그러면 고래를 비추게 돼요'); } ang += k; S.st = { ...r, k: 0 }; sfx(r.n > s.n ? 'horn' : 'slide'); draw(); api.save(); };
      [[-1, 176], [0, 300], [1, 424]].forEach(([k, x]) => { const g = add(b, `<rect x="-58" y="-34" width="116" height="68" fill="transparent"/>${cut(rr(-54, -29, 108, 58, 16), k ? '#ffd55c' : '#dfe6ea', 6, 3.4)}${k ? `<g transform="scale(${k} 1)"><path d="M-15 9A17 17 0 1 1 9 14" fill="none" stroke="#5a3208" stroke-width="7" stroke-linecap="round"/><path d="M13 3l2 18-17-3z" fill="#5a3208" stroke="#5a3208" stroke-width="3" stroke-linejoin="round"/></g>` : T(0, 9, 23, '멈춤')}`); at(g, x, 534); press(g, ['시계 반대 방향으로 한 칸', '그대로 두기', '시계 방향으로 한 칸'][k + 1], () => go(k)); }); const pad = add(b, ''); arrows(pad, ([x, y]) => go(x), '등대 불빛.');
      const t = nogrip(add(b, '')); const draw = () => { const s = S.st; ang += ((s.d - ang) % 12 + 18) % 12 - 6; at(beam, cx, cy, ` rotate(${ang * 30}deg)`); const now = L.podAt(D, s.t), nx = L.podAt(D, s.t + 1); wh.forEach((g, i) => { const d = now[i] < 0 ? nx[i] >= 0 ? nx[i] : D.pod[i].way.at(-1) : now[i]; at(g, ...ps(d, now[i] < 0 ? R + 60 : R), ` scale(${ps(d)[0] > cx ? -.78 : .78},.78)`); g.style.opacity = now[i] < 0 ? 0 : 1; }); gh.innerHTML = s.t >= D.max ? '' : nx.map((d, i) => { if (d < 0) return ''; const [x, y] = ps(d), p = now[i] >= 0 && now[i] !== d ? ps(now[i]) : null; return `${p ? `<path d="M${p}L${x} ${y}" stroke="#bfe4ff" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round" opacity=".8"/>` : ''}<g opacity=".34" transform="translate(${x} ${y}) scale(${x > cx ? -.78 : .78} .78)">${pod}</g>${now[i] < 0 ? `<g transform="translate(${x} ${y - 26})" stroke="#d6f6ff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"><path d="M0 0q-4-14-14-16M0 0q3-16 14-18"/></g>` : ''}`; }).join(''); is.innerHTML = `<g transform="translate(${ix} ${iy})">${s.d === D.isle ? '<circle r="70" fill="url(#glow)"/>' : '<circle r="26" fill="url(#glow)"/>'}${cut('M-30 10q4-22 28-24 26 0 32 24-30 10-60 0z', '#8a7a58', 3, 3)}<circle cx="2" cy="-18" r="6" fill="#fffbe0" stroke="#a8641c" stroke-width="2"/></g>`; t.innerHTML = `${grid(3, i => `<g transform="translate(${62 + i * 44} 60)">${ball(0, 0, 16, i < s.n ? '#ffe27a' : '#33456e', 3)}</g>`).join('')}${W(516, 66, 20, `${D.max - s.t}박자 남음`)}`; };
      return draw;
    },
    done: s => L.blinkDone(s), steps: () => L.bfs({ d: D.start, t: 0, n: 0 }, s => [0, 1, -1].map(k => L.blinkGo(D, s, k)).filter(r => r && r.hit === undefined), s => s.n >= 3, s => `${s.d},${s.t},${s.n}`).slice(1).map(s => ({ ...s, k: 0 })),
  });
}
