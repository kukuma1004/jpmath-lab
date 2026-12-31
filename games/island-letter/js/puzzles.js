// 퍼즐 열세 개의 화면. 상태 st는 모두 그대로 저장할 수 있는 자료이고, draw()가 상태를 보고 그린다.
import * as L from './logic.js?v=2';
import { C, cut, el, ball, shine, dark, mix, WHO } from './art.js?v=2';
import { add, at, pt, hand, key, press, T, W, hhmm } from './kit.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';

export const P = [];

// 1 찢어진 쪽지 ------------------------------------------------
{
  const PW = 440, PH = 320, OX = 80, OY = 30, gx = [0, 150, 290, 440], gy = [0, 165, 320];
  const V = [[[0, 0], [150, 0], [290, 0], [440, 0]], [[0, 175], [138, 150], [305, 178], [440, 158]], [[0, 320], [160, 320], [282, 320], [440, 320]]];
  const rag = (a, b, k) => { const n = 9, o = []; for (let i = 1; i < n; i++) { const t = i / n, w = ((k * 37 + i * 53) % 23 - 11) * 1.15; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); o.push([a[0] + dx * t - dy / l * w, a[1] + dy * t + dx / l * w]); } return o; };
  const h = (r, c) => r === 1 ? [V[r][c], ...rag(V[r][c], V[r][c + 1], c + 3), V[r][c + 1]] : [V[r][c], V[r][c + 1]];
  const v = (r, c) => c === 1 || c === 2 ? [V[r][c], ...rag(V[r][c], V[r + 1][c], r * 2 + c + 11), V[r + 1][c]] : [V[r][c], V[r + 1][c]];
  const cells = [0, 1].flatMap(r => [0, 1, 2].map(c => [...h(r, c), ...v(r, c + 1).slice(1), ...h(r + 1, c).slice().reverse().slice(1), ...v(r, c).slice().reverse().slice(1, -1)]));
  const mid = [0, 1].flatMap(r => [0, 1, 2].map(c => [(gx[c] + gx[c + 1]) / 2, (gy[r] + gy[r + 1]) / 2]));
  const d = q => 'M' + q.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'z';
  const face = `<path d="M0 0h440v320H0z" fill="#fffbea"/><path d="M0 0h440v320H0z" fill="url(#shade)" opacity=".5"/><g stroke="#8cc3dc" stroke-width="1.6" opacity=".7">${[62, 114, 166, 218, 270].map(y => `<path d="M18 ${y}h404"/>`).join('')}</g><path d="M320 226l0-74 14-10 14 10 0 74z" fill="${C.coral}" opacity=".85"/><path d="M308 232q26-14 54 0z" fill="#3f8a66"/><path d="M334 152L250 128v44z" fill="${C.lamp}"/>
   <g fill="${C.ink}" style="font:700 33px Gaegu,cursive"><text x="28" y="54">카드는 빵집에</text><text x="28" y="106">맡겨 두었다.</text><text x="28" y="158">까닭은 묻지</text><text x="28" y="210">말아 다오.</text><text x="300" y="290" font-size="30">노을</text></g>`;
  const home = i => [OX + mid[i][0], OY + mid[i][1]];
  P.push({
    id: 'note', name: '찢어진 쪽지', lv: 1, who: '보름', say: '문 앞에 이게 찢긴 채 떨어져 있었어요!', color: C.pink,
    text: '조각을 끌어 틀 안에 맞추세요. 톡 누르면 돌아가요.',
    hints: ['반듯한 가장자리가 있는 조각은 틀의 가장자리에 놓여요.', '파란 줄이 가로로 눕도록 조각부터 바로 돌려 보세요.', '빨간 등대가 오른쪽 가운데, ‘카드는’이 왼쪽 위예요.'],
    clue: '등지기 노을 씨가 누군가에게 쪽지를 남겼다. “카드는 빵집에 맡겨 두었다.”', why: '여섯 조각이 제자리를 찾으니 글이 이어져요.',
    fresh: () => ({ p: [[110, 490, 1], [490, 420, 2], [305, 495, 3], [480, 505, 1], [105, 405, 2], [300, 405, 1]], ok: [0, 0, 0, 0, 0, 0] }),
    mount(b, S, api) {
      add(b, table('wood', '#8a5a34') + `<path d="M${OX - 6} ${OY - 6}h${PW + 12}v${PH + 12}H${OX - 6}z" fill="#2c1208" opacity=".5"/><path d="M${OX} ${OY}h${PW}v${PH}H${OX}z" fill="none" stroke="${C.fog}" stroke-width="2.5" stroke-dasharray="7 7" opacity=".7"/><defs>${cells.map((q, i) => `<clipPath id="tp${i}"><path d="${d(q)}"/></clipPath>`).join('')}</defs>`);
      const low = add(b, ''), top = add(b, '');
      const g = cells.map((q, i) => { const n = add(top, `<g transform="translate(${-mid[i][0]} ${-mid[i][1]})"><path d="${d(q)}" transform="translate(3 5)" class="s1" fill="#1c0a04" opacity=".45"/><path d="${d(q)}" fill="#fff" stroke="#b9a98a" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#tp${i})">${face}</g></g>`); n.classList.add('mv');
        let o;
        hand(n, {
          down: () => { if (S.st.ok[i]) return false; top.appendChild(n); o = S.st.p[i].slice(); sfx('pick'); },
          move: (p, s) => { n.classList.add('hold'); const q = S.st.p[i]; q[0] = Math.max(20, Math.min(580, o[0] + p[0] - s[0])); q[1] = Math.max(20, Math.min(580, o[1] + p[1] - s[1])); put(i); },
          up: () => { n.classList.remove('hold'); snap(i); api.save(); draw(); },
          tap: () => { S.st.p[i][2] = (S.st.p[i][2] + 1) % 4; turn[i]++; sfx('tap'); snap(i); api.save(); draw(); },
        }); return n; });
      const turn = S.st.p.map(q => q[2]);
      const snap = i => { const q = S.st.p[i], [x, y] = home(i); if (q[2] === 0 && Math.hypot(q[0] - x, q[1] - y) < 34) { q[0] = x; q[1] = y; S.st.ok[i] = 1; sfx('put'); } };
      const put = i => at(g[i], S.st.p[i][0], S.st.p[i][1], ` rotate(${turn[i] * 90}deg)`);
      const draw = () => { g.forEach((n, i) => { if ((turn[i] % 4 + 4) % 4 !== S.st.p[i][2]) turn[i] = S.st.p[i][2]; put(i); if (S.st.ok[i]) low.appendChild(n); else if (n.parentNode !== top) top.appendChild(n); }); };
      return draw;
    },
    done: s => s.ok.every(Boolean),
    steps: s => { const o = [], q = structuredClone(s); for (let i = 0; i < 6; i++) { if (q.ok[i]) continue; q.p[i] = [...home(i), 0]; q.ok[i] = 1; o.push(structuredClone(q)); } return o; },
  });
}

// 2 엉킨 밧줄 --------------------------------------------------
P.push({
  id: 'rope', name: '엉킨 밧줄', lv: 1, who: '덕배', say: '밤새 밧줄이 다 엉켰소. 이래서야 배를 못 묶지.', color: C.sky,
  text: '말뚝을 끌어 옮겨, 밧줄이 하나도 겹치지 않게 푸세요. 꼬인 밧줄은 빨간색이에요.',
  hints: ['밧줄이 많이 묶인 말뚝은 가운데로, 적게 묶인 말뚝은 바깥으로 보내 보세요.', '밧줄이 다섯 개나 묶인 말뚝이 둘 있어요. 그 둘을 가운데에 나란히 놓아 보세요.', '나머지 여섯 말뚝은 둘레에 둥글게 놓되, 서로 묶인 것끼리 이웃하게 하세요.'],
  clue: '어제 아침 배로 섬을 떠난 사람은 등지기 노을 씨 한 명뿐이다.', why: '밧줄이 어떻게 엉켜 보여도, 이 매듭은 겹치지 않게 펼칠 수 있어요.',
  fresh: () => ({ p: structuredClone(L.ROPE.start) }),
  mount(b, S, api) {
    add(b, table('sea', '#1f8a96'));
    const E = L.ROPE.edges.map(() => add(b, '<line stroke="#04181c" stroke-width="13" opacity=".3" stroke-linecap="round"/><line stroke-width="14" stroke-linecap="round"/><line stroke-width="9" stroke-linecap="round"/><line stroke-width="8" stroke-dasharray="3 7" stroke="#5a2c10" opacity=".32"/><line stroke-width="2.4" stroke="#fff" opacity=".5"/>'));
    const N = S.st.p.map((_, i) => { const n = add(b, `<circle r="34" fill="transparent"/><ellipse class="s1" cx="5" cy="12" rx="25" ry="22" fill="#04121c" opacity=".4"/><circle r="24" fill="#6b3f22" stroke="#2c140a" stroke-width="3"/><circle cx="-1" cy="-4" r="20" fill="#c98d55" stroke="#6b3f22" stroke-width="2.4"/><circle cx="-1" cy="-4" r="13" fill="none" stroke="#8f5a30" stroke-width="2.4"/><circle cx="-1" cy="-4" r="6" fill="none" stroke="#8f5a30" stroke-width="2.4"/><circle cx="-1" cy="-4" r="20" fill="url(#shade)"/>${shine(-8, -13, 7, 3, -30)}`); let o;
      hand(n, { down: () => { o = S.st.p[i].slice(); sfx('pick'); }, move: (p, s) => { S.st.p[i] = [Math.max(42, Math.min(558, o[0] + p[0] - s[0])), Math.max(42, Math.min(558, o[1] + p[1] - s[1]))]; draw(); }, up: () => { sfx('put'); api.save(); } }); return n; });
    const draw = () => { const p = S.st.p, bad = L.tangled(p); E.forEach((g, i) => { const [a, c] = L.ROPE.edges[i]; [...g.children].forEach((l, k) => { const o = k ? 0 : 5; l.setAttribute('x1', p[a][0]); l.setAttribute('y1', p[a][1] + o); l.setAttribute('x2', p[c][0]); l.setAttribute('y2', p[c][1] + o); if (k === 1) l.setAttribute('stroke', bad.has(i) ? '#7d1524' : '#7a5320'); if (k === 2) l.setAttribute('stroke', bad.has(i) ? '#f0503f' : '#f0cf8a'); }); }); N.forEach((n, i) => at(n, ...p[i])); };
    return draw;
  },
  done: s => L.tangled(s.p).size === 0,
  steps: s => { const o = [], p = structuredClone(s.p); L.ROPE.goal.forEach((g, i) => { p[i] = g; o.push({ p: structuredClone(p) }); }); return o; },
});

// 3 멈춘 시계 셋 -----------------------------------------------
{
  const dial = (r, m, big) => `<ellipse cx="5" cy="${r * .08 + 5}" rx="${r}" ry="${r}" fill="#04121c" opacity=".4"/><circle r="${r}" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/><circle r="${r * .87}" fill="#fffdf2" stroke="#5a3208" stroke-width="2.4"/><circle r="${r * .87}" fill="url(#ball)" opacity=".35"/>${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return big ? T(Math.sin(a) * r * .69, -Math.cos(a) * r * .69 + 9, 26, i || 12) : `<path d="M0 ${-r * .8}v${r * (i % 3 ? .1 : .2)}" transform="rotate(${i * 30})" stroke="${C.ink}" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join('')}`;
  const hands = (r, m) => `<path d="M0 8V${-r * .42}" transform="rotate(${m / 2})" stroke="${C.ink}" stroke-width="${r * .085}" stroke-linecap="round"/><path d="M0 8V${-r * .7}" transform="rotate(${m * 6})" stroke="${C.coral}" stroke-width="${r * .055}" stroke-linecap="round"/><circle r="${r * .085}" fill="url(#brass)" stroke="${C.ink}" stroke-width="2.4"/>${shine(-r * .35, -r * .5, r * .3, r * .1, -36, .5)}`;
  P.push({
    id: 'clock', name: '멈춘 시계 셋', lv: 2, who: '은초', say: '불이 꺼질 때 섬이 쿵 흔들려서, 우리 가게 시계가 한꺼번에 멈췄어.', color: C.lilac, check: 1,
    text: '세 시계 가운데 하나는 15분 빠르고, 하나는 25분 느려요. 나머지 하나도 틀렸는데 얼마나 틀렸는지는 몰라요. 바늘을 끌어 불이 꺼진 진짜 시각을 맞추세요.',
    hints: ['15분 빠른 시계와 25분 느린 시계는 서로 몇 분 차이가 날까요?', '40분 차이가 나는 두 시계를 찾으세요.', '9시 5분이 15분 빠른 시계예요. 15분을 빼면 돼요.'],
    clue: '불이 꺼진 시각은 어젯밤 8시 50분이다.', why: '40분 차이가 나는 시계는 9시 5분과 8시 25분뿐이에요. 9시 5분에서 15분을 빼도, 8시 25분에 25분을 더해도 8시 50분이에요.',
    fresh: () => ({ m: 0 }),
    mount(b, S, api) {
      add(b, table('felt', '#5b4a9c'));
      L.CLOCK.shown.forEach((m, i) => add(b, `<g transform="translate(${115 + i * 185} 98)">${dial(62, m)}${hands(62, m)}${T(0, 92, 21, hhmm(m), '#fffaf0', 'class="ot"')}</g>`));
      const g = add(b, `<g transform="translate(300 385)">${dial(150, 0, 1)}</g>`), n = add(b, ''), t = add(b, ''); let who, last;
      const ang = p => (Math.atan2(p[0] - 300, 385 - p[1]) * 180 / Math.PI + 360) % 360, gap = (a, c) => Math.abs((a - c + 540) % 360 - 180);
      const turn = p => { const a = ang(p); if (who === 'h') { const k = Math.round((a - S.st.m % 60 / 2) / 30); S.st.m = (((k + 12) % 12) * 60 + S.st.m % 60) % 720; } else { const m = Math.round(a / 30) * 5 % 60; let h = S.st.m / 60 | 0; const old = S.st.m % 60; if (old >= 45 && m <= 15) h++; if (old <= 15 && m >= 45) h--; S.st.m = ((h + 12) % 12) * 60 + m; } if (S.st.m !== last) { last = S.st.m; sfx('tap'); draw(); } };
      const hit = add(b, '<circle cx="300" cy="385" r="155" fill="transparent"/>');
      hand(hit, { down: p => { const a = ang(p), r = Math.hypot(p[0] - 300, p[1] - 385); last = S.st.m; who = r < 84 && gap(a, S.st.m / 2) < 40 || r >= 84 && gap(a, S.st.m / 2) < 14 && gap(a, S.st.m % 60 * 6) > 28 ? 'h' : 'm'; }, move: turn, up: p => { if (p) turn(p); api.save(); }, tap: p => { who = 'm'; turn(p); api.save(); } });
      hit.setAttribute('tabindex', '0'); hit.setAttribute('role', 'slider'); hit.setAttribute('aria-label', '시계 바늘. 왼쪽 오른쪽 화살표로 5분씩');
      hit.addEventListener('keydown', e => { const k = { ArrowRight: 5, ArrowUp: 60, ArrowLeft: -5, ArrowDown: -60 }[e.key]; if (k) { e.preventDefault(); S.st.m = (S.st.m + k + 720) % 720; sfx('tap'); draw(); api.save(); } });
      const draw = () => { n.innerHTML = `<g transform="translate(300 385)">${hands(150, S.st.m)}</g>`; t.innerHTML = W(300, 571, 27, hhmm(S.st.m), C.lamp); hit.setAttribute('aria-valuetext', hhmm(S.st.m)); };
      return draw;
    },
    done: s => s.m === L.CLOCK.answer, no: () => '이 시각이면 두 시계 말이 안 맞아요',
    steps: () => [{ m: 525 }, { m: 530 }],
  });
}

// 4 네모 빵틀 --------------------------------------------------
{
  const A = 90, U = 140, xy = s => { const r = +s[1], c = +s[2]; return s[0] === 'h' ? [A + c * U + U / 2, A + r * U, 0] : [A + c * U, A + r * U + U / 2, 90]; };
  P.push({
    id: 'tray', name: '네모 빵틀', lv: 2, who: '보름', say: '빵틀 살이 흐트러져서 네모 빵을 못 굽고 있어요.', color: '#f7cf5e',
    text: '살을 3개만 옮겨, 크기가 같은 네모를 꼭 4개 만드세요. 남는 살이 있으면 안 돼요.',
    hints: ['살은 모두 16개예요. 네모 4개가 살을 하나도 나눠 쓰지 않아야 딱 맞아요.', '네모끼리 변이 아니라 모서리만 닿게 놓아 보세요.', '맨 위 두 네모와 정가운데 네모는 그대로 둬요. 아래 구석에 새 네모를 하나 만드세요.'],
    clue: '빵을 식히던 보름이가 봤다. 8시 50분이 되기 전, 작은 등불 하나가 언덕을 올라갔다.', why: '네모 4개에 살이 16개. 하나도 나눠 쓰지 않으니 네모들은 모서리로만 만나요.',
    fresh: () => ({ s: [...L.TRAY.start] }),
    mount(b, S, api) {
      add(b, table('felt', '#c25b3c') + `<rect x="46" y="52" width="508" height="508" rx="22" fill="#2a0f10" opacity=".45"/><rect x="42" y="42" width="516" height="516" rx="22" fill="#4b4f5e" stroke="#1a1c28" stroke-width="4"/><rect x="54" y="54" width="492" height="492" rx="14" fill="#2d303d"/><rect x="42" y="42" width="516" height="516" rx="22" fill="url(#shade)"/>` + L.SLOTS.map(s => { const [x, y, r] = xy(s); return `<path d="M-50 0h100" transform="translate(${x} ${y}) rotate(${r})" stroke="#454a5c" stroke-width="8" stroke-linecap="round"/>`; }).join(''));
      const fill = add(b, ''), dots = add(b, [0, 1, 2, 3].flatMap(r => [0, 1, 2, 3].map(c => `<circle cx="${A + c * U}" cy="${A + r * U}" r="9" fill="url(#brass)" stroke="#5a3208" stroke-width="2"/>`)).join(''));
      const N = S.st.s.map((_, i) => { const n = add(b, `<path d="M-62-24h124v48H-62z" fill="transparent"/><path d="M-54 5h108" stroke="#04181c" stroke-width="15" stroke-linecap="round" opacity=".35"/><path d="M-52 0h104" stroke="#1a2436" stroke-width="20" stroke-linecap="round"/><path class="c" d="M-52 0h104" stroke-width="14.5" stroke-linecap="round"/><path d="M-50 4h100" stroke="#0a1024" stroke-width="4" stroke-linecap="round" opacity=".22"/><path d="M-50-4h98" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`); n.classList.add('mv'); let r;
        hand(n, { down: () => { b.appendChild(n); r = xy(S.st.s[i])[2]; sfx('pick'); }, move: p => { n.classList.add('hold'); const q = best(p, i); if (q) r = xy(q)[2]; at(n, ...p, ` rotate(${r}deg)`); },
          up: p => { n.classList.remove('hold'); const q = p && best(p, i), old = S.st.s[i]; if (q && q !== old) { const t = [...S.st.s]; t[i] = q; if (L.trayMoved(t) > L.TRAY.max) { sfx('no'); api.say('세 개까지만 옮길 수 있어요. 하나를 제자리에 돌려놓으세요'); } else { S.st.s = t; sfx('put'); api.save(); } } draw(); }, tap: () => draw() }); return n; });
      const best = (p, i) => { let m = 74, k = null; for (const s of L.SLOTS) { if (S.st.s.includes(s) && s !== S.st.s[i]) continue; const [x, y] = xy(s), d = Math.hypot(x - p[0], y - p[1]); if (d < m) m = d, k = s; } return k; };
      const lab = add(b, '');
      const draw = () => { const q = L.squares(S.st.s), mv = L.trayMoved(S.st.s); N.forEach((n, i) => { const [x, y, r] = xy(S.st.s[i]); at(n, x, y, ` rotate(${r}deg)`); n.querySelector('.c').setAttribute('stroke', L.TRAY.start.includes(S.st.s[i]) ? '#b9c9d6' : '#ffcb45'); });
        fill.innerHTML = q.list.map(([r, c, k]) => `<rect x="${A + c * U + 15}" y="${A + r * U + 15}" width="${k * U - 30}" height="${k * U - 30}" rx="26" fill="#e39a45" opacity="${k > 1 ? .22 : 1}"/>${k > 1 ? '' : `<g transform="translate(${A + c * U + 15} ${A + r * U + 15})"><rect width="110" height="110" rx="26" fill="url(#ball)" stroke="#8a4a16" stroke-width="3.4"/><path d="M26 34q30-20 58 0M24 56q32-20 62 0M26 78q30-20 58 0" stroke="#ffe0a0" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M26 39q30-20 58 0M24 61q32-20 62 0M26 83q30-20 58 0" stroke="#a65a1c" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/></g>`}`).join('');
        lab.innerHTML = W(300, 578, 20, `네모 ${q.list.length}개 · 남는 살 ${q.spare}개 · 옮긴 살 ${mv}/3`); };
      return draw;
    },
    done: s => L.trayDone(s.s),
    steps: () => { let s = [...L.TRAY.start]; return [['h20', 'h32'], ['v10', 'v22'], ['v13', 'v23']].map(([a, c]) => { s = s.map(x => x === a ? c : x); return { s }; }); },
  });
}

// 5 배달길 -----------------------------------------------------
P.push({
  id: 'road', name: '한 번씩만 배달길', lv: 2, who: '여울', say: '밀린 편지가 산더미예요. 같은 골목을 두 번 걷기는 싫은데!', color: C.mint,
  text: '집에서 집으로 줄을 이어, 모든 골목을 꼭 한 번씩만 지나세요. 어느 집에서 시작해도 돼요.',
  hints: ['집에 들어가면 나와야 해요. 골목이 짝수 개인 집은 들어온 만큼 나갈 수 있어요.', '골목이 홀수 개인 집은 두 채뿐이에요. 거기서 시작하거나 끝나야 해요.', '골목이 다섯 개인 집에서 시작하세요. 가운데 왼쪽과 가운데 오른쪽 집이에요.'],
  clue: '이상한 편지는 등대 앞 우체통에서 나왔다. 부친 때는 불이 꺼지기 전인 어제 아침이다.', why: '골목이 홀수 개 모인 집이 딱 두 채라, 그 둘이 시작과 끝이 될 때만 한 번에 지날 수 있어요.',
  fresh: () => ({ p: '' }),
  mount(b, S, api) {
    const R = L.ROAD.at, K = Object.keys(R);
    add(b, table('grass', '#4aa35c') + L.ROAD.edges.map(e => `<path d="M${R[e[0]]}L${R[e[1]]}" stroke="#5a4420" stroke-width="34" stroke-linecap="round" opacity=".85"/>`).join('') + L.ROAD.edges.map(e => `<path d="M${R[e[0]]}L${R[e[1]]}" stroke="#efdba4" stroke-width="27" stroke-linecap="round"/><path d="M${R[e[0]]}L${R[e[1]]}" stroke="#c9ab68" stroke-width="20" stroke-dasharray="3 17" stroke-linecap="round" opacity=".6"/>`).join(''));
    const w = add(b, ''), live = add(b, ''), col = ['#e6a08e', '#8fb7c6', '#f0c37a', '#c8a9cf', '#e9d7a4', '#a5c8b6', '#d98a6a', '#8cc3dc'];
    const N = {}; K.forEach((k, i) => { const n = N[k] = add(b, `<circle r="44" fill="transparent"/><circle class="r" r="39" fill="none" stroke-width="6"/><g transform="scale(1.18)">${cut('M-22-6h44v31h-44z', col[i], 4)}${cut('M-31-3L0-34 31-3z', ['#d2452f', '#5b3f86', '#22706a'][i % 3], 3)}<path d="M-20-8h40M-12-17h24" stroke="#0a1024" stroke-width="2.4" stroke-dasharray="7 5" opacity=".4"/><path d="M-14 24v-13q6-7 12 0v13z" fill="#5a3320" stroke="#2c140a" stroke-width="2"/><rect x="4" y="5" width="11" height="10" fill="#ffe98f" stroke="#2c140a" stroke-width="2"/></g>`); at(n, ...R[k]); });
    const step = k => { const p = S.st.p; if (!p) { S.st.p = k; sfx('tap'); api.save(); draw(); return true; } const c = p.at(-1); if (k === c) return false; const left = L.roadLeft(p + k); if (!left) return false; S.st.p = p + k; sfx('put'); api.save(); draw(); return true; };
    const at0 = p => K.find(k => Math.hypot(p[0] - R[k][0], p[1] - R[k][1]) < 42);
    const hit = add(b, '<path d="M14 14h572v572H14z" fill="transparent"/>'); let n0;
    hand(hit, {
      down: p => { n0 = at0(p); if (!n0) return false; }, move: p => { if (!S.st.p) step(n0); const k = at0(p); if (k) step(k); const c = R[S.st.p.at(-1)]; live.innerHTML = `<path d="M${c}L${p}" stroke="${C.coral}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>`; },
      up: () => { live.innerHTML = ''; }, tap: () => { if (S.st.p.length === 1 && S.st.p !== n0 && !L.roadLeft(S.st.p + n0)) S.st.p = ''; if (n0 !== S.st.p.at(-1) && !step(n0)) { sfx('no'); api.say(S.st.p && L.ROAD.edges.some(e => e.includes(n0) && e.includes(S.st.p.at(-1))) ? '그 골목은 이미 지났어요' : '바로 이어진 골목이 없어요'); } },
    });
    K.forEach(k => key(N[k], k + ' 집', () => step(k)));
    let stuck = '';
    const draw = () => { const p = S.st.p; let o = ''; for (let i = 1; i < p.length; i++) o += `<path d="M${R[p[i - 1]]}L${R[p[i]]}" stroke="#7d1524" stroke-width="15" stroke-linecap="round"/><path d="M${R[p[i - 1]]}L${R[p[i]]}" stroke="#f0503f" stroke-width="9.5" stroke-linecap="round"/><path d="M${R[p[i - 1]]}L${R[p[i]]}" stroke="#ffd0b8" stroke-width="2.6" stroke-dasharray="6 9" stroke-linecap="round"/>`; w.innerHTML = o;
      K.forEach(k => { N[k].querySelector('.r').setAttribute('stroke', p.at(-1) === k ? C.lamp : 'none'); });
      const left = p ? L.roadLeft(p) : L.ROAD.edges; if (p && left.length && !left.some(e => e.includes(p.at(-1))) && stuck !== p) { stuck = p; api.say(`막혔어요. 골목이 ${left.length}개 남았어요. 되돌려 보세요`); } };
    return draw;
  },
  done: s => s.p.length === L.ROAD.edges.length + 1 && L.roadLeft(s.p)?.length === 0,
  steps() { const o = []; const go = p => { const l = L.roadLeft(p); if (!l.length) return p; for (const e of l) if (e.includes(p.at(-1))) { const r = go(p + (e[0] === p.at(-1) ? e[1] : e[0])); if (r) return r; } }; const a = go('D'); for (let i = 1; i <= a.length; i++) o.push({ p: a.slice(0, i) }); return o; },
});

// 6 물 섞인 기름통 ---------------------------------------------
{
  const can = i => `<path d="M-32-40h64v84h-64z" fill="transparent"/>${cut('M10-38h13l9 14-9 6z', '#33496b', 0)}${cut('M-25-22q0-10 10-10h20l20 14v52q0 6-6 6h-38q-6 0-6-6z', ['#ef6a4a', '#4fa3c8', '#f0b03a', '#5fb078'][i % 4], 5)}<path d="M-16-32v-8h16v8" fill="none" stroke="#33496b" stroke-width="5" stroke-linejoin="round"/><circle cy="10" r="14.5" fill="#fffaf0" stroke="#33496b" stroke-width="2.6"/>${T(0, 17, 20, i + 1)}${shine(-17, -4, 3, 13, 6, .6)}`;
  P.push({
    id: 'scale', name: '물 섞인 기름통', lv: 2, who: '무진', say: '기름통 하나에 물이 섞였네. 등대로 간 게 그거라면 큰일인데.', color: '#9fc3cc', check: 1, noUndo: 1,
    text: '8통 가운데 하나만 물이 섞여 조금 더 무거워요. 저울은 두 번만 쓸 수 있어요. 통을 접시에 올려 달아 보고, 물 섞인 통을 빨간 자리에 놓으세요.',
    hints: ['한 번 달면 결과는 셋이에요. 왼쪽이 무겁거나, 오른쪽이 무겁거나, 똑같거나.', '처음부터 네 통씩 올리면 네 통이 남아요. 저울에 안 올린 통도 쓸모가 있어요.', '세 통씩 달아 보세요. 기울면 그 셋 가운데 두 통을, 똑같으면 남은 두 통을 다시 달면 돼요.'],
    clue: '등대로 간 기름은 멀쩡했다. 불은 저절로 꺼진 게 아니라 누가 껐다.', why: '3통, 3통, 2통으로 나누면 어느 쪽이 나와도 많아야 3통이 남고, 한 번 더 달면 하나로 좁혀져요.',
    fresh: () => ({ w: Array(8).fill(0), n: 0, cand: [0, 1, 2, 3, 4, 5, 6, 7], log: [], tip: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#3f7f8e', 9) + cut('M32 540h536v18H32z', '#a8713f', 5) + cut('M291 110h18v200h-18z', 'url(#brass)', 5) + cut('M232 322q0-22 40-22h56q40 0 40 22z', 'url(#brass)', 5) + '<path d="M291 110h18v200h-18zM232 322q0-22 40-22h56q40 0 40 22z" fill="none" stroke="#5a3208" stroke-width="3"/>' + `<g transform="translate(508 372)"><circle r="48" fill="#8c1530" opacity=".55"/><circle r="48" fill="none" stroke="#ff8a78" stroke-width="5" stroke-dasharray="11 8"/></g>${W(508, 312, 19, '물 섞인 통', '#ffd2c8')}`);
      const arm = add(b, '<path d="M-184-3q184-22 368 0v9q-184-14-368 0z" fill="url(#brass)" stroke="#5a3208" stroke-width="3" stroke-linejoin="round"/><circle r="15" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/><circle r="5" fill="#ef4b3a" stroke="#5a3208" stroke-width="2"/>'); arm.classList.add('mv');
      const pan = [-1, 1].map(() => { const g = add(b, `<path d="M0 0L-76 96M0 0L76 96" stroke="#5a3208" stroke-width="5"/><path d="M0 0L-76 96M0 0L76 96" stroke="#f0cc72" stroke-width="2" stroke-dasharray="5 4"/><path d="M-94 94h188q-12 30-42 30H-52q-30 0-42-30z" fill="url(#brass)" stroke="#5a3208" stroke-width="3" stroke-linejoin="round"/>${shine(-50, 105, 22, 4, 0)}<circle r="7" fill="url(#brass)" stroke="#5a3208" stroke-width="2.4"/>`); g.classList.add('mv'); return g; });
      const btn = add(b, `${cut('M-54-24h108q12 0 12 12v24q0 12-12 12h-108q-12 0-12-12v-24q0-12 12-12z', '#ffd55c', 6, 3)}<text class="t" y="8" text-anchor="middle" font-size="22" fill="${C.ink}"></text>`); at(btn, 92, 372);
      const log = add(b, '');
      const N = S.st.w.map((_, i) => { const n = add(b, can(i)); n.classList.add('mv'); hand(n, { down: () => { b.appendChild(n); sfx('pick'); }, move: p => { n.classList.add('hold'); at(n, ...p); }, up: p => { n.classList.remove('hold'); if (p) go(i, Math.hypot(p[0] - 508, p[1] - 372) < 66 ? 3 : p[1] < 320 ? (p[0] < 300 ? 1 : 2) : 0); draw(); }, tap: () => { go(i, S.st.w[i] ? 0 : S.st.w.filter(v => v === 1).length <= S.st.w.filter(v => v === 2).length ? 1 : 2); draw(); } }); key(n, `${i + 1}번 통`, () => { go(i, (S.st.w[i] + 1) % 4); draw(); }); return n; });
      const go = (i, k) => { if (k === 3) S.st.w = S.st.w.map(v => v === 3 ? 0 : v); if (S.st.w[i] !== k && (k === 1 || k === 2 || S.st.w[i] < 3)) S.st.tip = 0; S.st.w[i] = k; sfx('put'); api.save(); };
      const side = k => S.st.w.flatMap((v, i) => v === k ? [i] : []);
      press(btn, '저울 달기', () => { const l = side(1), r = side(2); if (S.st.n >= 2) { sfx('no'); return api.say('저울은 두 번 다 썼어요. 통을 골라 빨간 자리에 놓으세요'); } if (!l.length || l.length !== r.length) { sfx('no'); return api.say('양쪽에 같은 수만큼 올려 주세요'); } const [t, c] = L.weigh(S.st.cand, l, r); S.st.cand = c; S.st.tip = t; S.st.n++; S.st.log.push([l, r, t]); sfx('weigh'); api.save(); draw(); api.say(t ? (t < 0 ? '왼쪽이 무거워요' : '오른쪽이 무거워요') : '양쪽이 똑같아요'); });
      const draw = () => { const a = S.st.tip * 9; at(arm, 300, 126, ` rotate(${a}deg)`); const Y = [0, 1].map(k => 126 + (k ? 1 : -1) * Math.sin(a * Math.PI / 180) * 172), X = [128, 472]; pan.forEach((g, k) => at(g, X[k], Y[k]));
        const seat = [0, 0, 0]; let shelf = 0; N.forEach((n, i) => { const k = S.st.w[i]; if (k === 3) return at(n, 508, 374); if (!k) return at(n, 62 + i * 68, 500 - 0); const j = seat[k]++, m = S.st.w.filter(v => v === k).length, s = m > 4 ? 40 : 46; at(n, X[k - 1] + (j - (m - 1) / 2) * (m > 3 ? s * .82 : s + 4), Y[k - 1] + 60 - (m > 3 && j % 2 ? 26 : 0), m > 3 ? ' scale(.8)' : ''); });
        btn.querySelector('.t').textContent = S.st.n < 2 ? `달기 (${2 - S.st.n}번)` : '다 썼어요'; btn.style.opacity = S.st.n < 2 ? 1 : .45;
        log.innerHTML = S.st.log.map(([l, r, t], i) => W(290, 366 + i * 30, 21, `${l.map(v => v + 1).join(' ')}  ${t < 0 ? '＞' : t ? '＜' : '＝'}  ${r.map(v => v + 1).join(' ')}`)).join('') + ''; };
      return draw;
    },
    done: s => s.cand.length === 1 && s.w[s.cand[0]] === 3,
    no: (s, api) => { const k = s.w.indexOf(3); if (k < 0) return '물 섞인 통을 빨간 자리에 놓아 주세요'; const o = s.cand.find(c => c !== k); api.restart(); return s.cand.includes(k) ? `아직 하나로 안 좁혀졌어요. 이번엔 ${o + 1}번이었어요. 다시 해 볼까요?` : `${k + 1}번은 멀쩡해요. 저울 결과를 다시 보세요. 처음부터 해요`; },
    steps: () => { const s = { w: Array(8).fill(0), n: 0, cand: [0, 1, 2, 3, 4, 5, 6, 7], log: [], tip: 0 }, o = [], put = () => o.push(structuredClone(s)); const run = (l, r) => { s.w = s.w.map((_, i) => l.includes(i) ? 1 : r.includes(i) ? 2 : 0); s.tip = 0; put(); [s.tip, s.cand] = L.weigh(s.cand, l, r); s.n++; s.log.push([l, r, s.tip]); put(); }; run([0, 1, 2], [3, 4, 5]); const c = s.cand; run([c[0]], [c[1]]); s.w = Array(8).fill(0); s.tip = 0; s.w[s.cand[0]] = 3; put(); return o; },
  });
}

// 7 세 칸 자물쇠 -----------------------------------------------
P.push({
  id: 'lock', name: '세 칸 자물쇠', lv: 2, who: '끼루', say: '끼룩! 등지기 책상 서랍이 잠겨 있어. 누가 틀린 번호를 적어 놨네.', color: '#e7c66b', check: 1,
  text: '번호는 1부터 6까지 가운데 서로 다른 세 수예요. 틀린 번호 네 개를 견주어 진짜 번호를 맞추세요.',
  hints: ['세 번째 줄에는 맞는 숫자가 둘이나 있어요. 5, 3, 4 가운데 하나만 빠져요.', '첫 줄과 둘째 줄에 4가 모두 있어요. 4가 정답에 있다면 6, 5, 3은 모두 빠져야 해요. 세 번째 줄과 맞나요?', '4는 없고 5와 3이 있어요. 5는 첫 칸도 둘째 칸도 아니니 셋째 칸이에요.'],
  clue: '서랍 속 등대 일지. 해마다 어제 날짜에만 “불을 껐다”고 적혀 있다. 30년째다.', why: '4가 있다면 첫 두 줄 때문에 5와 3이 모두 빠져 셋째 줄과 어긋나요. 그래서 5와 3이 있고, 5는 셋째 칸, 3은 첫 칸이에요. 가운데가 2라면 마지막 줄에서 둘이나 제자리가 되니 1이에요.',
  fresh: () => ({ d: [1, 2, 3] }),
  mount(b, S, api) {
    add(b, table('wood', '#7a4a78', 5) + L.LOCK.clues.map(([g, a, c], i) => `<g transform="translate(60 ${38 + i * 70})">${cut('M0 0h480v58H0z', C.paper, 4)}${g.map((v, k) => `<rect x="${16 + k * 50}" y="8" width="42" height="42" rx="6" fill="#16343a1c"/>${T(37 + k * 50, 40, 29, v)}`).join('')}<circle cx="196" cy="29" r="9" fill="${a ? C.coral : 'none'}" stroke="${C.coral}" stroke-width="3"/><text x="212" y="36" font-size="19" fill="${C.ink}">자리까지 맞음 ${a}</text><circle cx="356" cy="29" r="9" fill="none" stroke="#7d5a9c" stroke-width="3" stroke-dasharray="4 3"/><text x="372" y="36" font-size="19" fill="${C.ink}">숫자만 ${c}</text></g>`).join('') + '<rect x="96" y="348" width="420" height="222" rx="26" fill="#04121c" opacity=".45"/><rect x="90" y="334" width="420" height="222" rx="26" fill="url(#brass)" stroke="#4a2806" stroke-width="5"/><rect x="102" y="346" width="396" height="198" rx="18" fill="none" stroke="#fff2bd" stroke-width="2.4" opacity=".7"/>' + [[112, 356], [488, 356], [112, 534], [488, 534]].map(([x, y]) => ball(x, y, 7, '#a8713f', 2)).join(''));
    const N = [0, 1, 2].map(i => { const x = 180 + i * 120, g = add(b, ''), up = add(b, `<path d="M${x - 46} 344h92v62h-92z" fill="transparent"/><path d="M${x - 18} 386l18-20 18 20z" fill="#6b2f10" stroke="#fff0b4" stroke-width="1.6"/>`), dn = add(b, `<path d="M${x - 46} 488h92v62h-92z" fill="transparent"/><path d="M${x - 18} 508l18 20 18-20z" fill="#6b2f10" stroke="#fff0b4" stroke-width="1.6"/>`); const go = d => () => { S.st.d[i] = (S.st.d[i] - 1 + d + 6) % 6 + 1; sfx('tap'); api.save(); draw(); }; press(up, `${i + 1}번째 칸 올리기`, go(1)); press(dn, `${i + 1}번째 칸 내리기`, go(-1)); return [g, x]; });
    const draw = () => N.forEach(([g, x], i) => { g.innerHTML = `<rect x="${x - 44}" y="406" width="88" height="82" rx="12" fill="#fffaf0" stroke="#4a2806" stroke-width="5"/>${T(x, 468, 60, S.st.d[i])}<path d="M${x - 41} 418a9 9 0 0 1 9-9h64a9 9 0 0 1 9 9v12h-82zM${x - 41} 466h82v10a9 9 0 0 1-9 9h-64a9 9 0 0 1-9-9z" fill="#1c1030" opacity=".3"/>`; });
    return draw;
  },
  done: s => s.d.join() === L.LOCK.code.join(),
  no: s => { const k = L.LOCK.clues.findIndex(([g, a, c]) => { const e = g.filter((v, i) => v === s.d[i]).length; return e !== a || g.filter(v => s.d.includes(v)).length - e !== c; }); return new Set(s.d).size < 3 ? '세 수는 서로 달라야 해요' : k < 0 ? '안 열려요' : `이 번호라면 ${k + 1}번째 줄 설명이 안 맞아요`; },
  steps: () => [{ d: [3, 2, 3] }, { d: [3, 1, 3] }, { d: [3, 1, 5] }],
});

// 8 무거운 뱃길 ------------------------------------------------
{
  const IC = { 고양이: `${cut('M22 60V30l8-22 14 12h14l14-12 8 22v30q-28 14-58 0z', '#4a5068', 3)}<circle cx="40" cy="38" r="7" fill="#ffe27a"/><circle cx="62" cy="38" r="7" fill="#ffe27a"/><ellipse cx="41" cy="38" rx="2.6" ry="5" fill="#101a2b"/><ellipse cx="61" cy="38" rx="2.6" ry="5" fill="#101a2b"/><path d="M26 46l-14-2M26 51l-14 3M76 46l14-2M76 51l14 3" stroke="#101a2b" stroke-width="2"/><path d="M46 46h10l-5 6z" fill="#f4a9a0"/>`, 생선: `${cut('M12 30h78v34H12z', '#a97d52', 3)}<path d="M12 46h78" stroke="#7b5a3c" stroke-width="3"/>${cut('M20 28q20-24 44-4l14-10v24l-14-8q-24 14-44-2z', C.sky, 2)}<circle cx="32" cy="24" r="3" fill="${C.ink}"/>`, 기름통: cut('M24 14l8-10h26l20 14v48H24z', '#4c8fa0', 3) + `<path d="M24 34h54v14H24z" fill="${C.lamp}"/>` };
  const pic = (n) => IC[n] || `<g transform="translate(6 -14) scale(.44)">${WHO[n]()}</g>`;
  P.push({
    id: 'boat', name: '무거운 뱃길', lv: 3, who: '덕배', say: '배가 작아 무게 9까지만 싣소. 고양이는 생선만 보면 눈이 뒤집히고.', color: '#f29a84',
    text: '모두 물을 건너게 하세요. 사람이 한 명은 타야 배가 가요. 사람 없이 고양이와 생선만 한쪽에 두면 고양이가 먹어 버려요.',
    hints: ['덕배(8)는 고양이(1)하고만 같이 탈 수 있어요. 누군가는 배를 도로 가져와야 해요.', '먼저 여울이와 반디가 함께 건너고, 한 명만 돌아오세요. 건너편에 남은 한 명이 나중에 배를 가져와요.', '덕배가 혼자 건너면, 건너편의 반디가 배를 가져와요. 그다음 여울이가 생선을 옮기세요.'],
    clue: '어젯밤 섬을 나간 배는 한 척도 없다. 불을 끈 사람은 아직 섬에 있다.', why: '아이들이 배를 되돌려 주는 덕분에 무거운 덕배도, 짐 두 개도 건널 수 있어요. 가장 적게는 아홉 번이에요.',
    fresh: () => ({ far: [0, 0, 0, 0, 0, 0], boat: 0, on: [], n: 0 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f8a96', 4) + `<path d="M19 160q130 26 281 8t281-4V40q0-21-21-21H40q-21 0-21 21z" fill="#0a3a44" opacity=".4" transform="translate(0 9)"/><path d="M19 156q130 26 281 8t281-4V40q0-21-21-21H40q-21 0-21 21z" fill="#5cb365" stroke="#1c5a40" stroke-width="4"/><path d="M22 150q130 26 278 8t278-4" fill="none" stroke="#c9ef9a" stroke-width="4" opacity=".7"/><path d="M19 442q130-24 281-4t281 2v120q0 21-21 21H40q-21 0-21-21z" fill="#f0d695" stroke="#96713a" stroke-width="4"/><path d="M22 450q130-24 278-4t278 2" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><g fill="#c9a55c">${[[60, 560], [140, 474], [250, 566], [350, 470], [430, 560], [540, 480]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/><circle cx="${x + 12}" cy="${y + 5}" r="2.4"/>`).join('')}</g>` + W(300, 50, 21, '마을') + W(300, 570, 21, '선착장'));
      const ship = add(b, `${cut('M-196-28h392q-6 58-44 72h-304q-38-14-44-72z', '#ef4b3a', 8, 4)}<path d="M-190-18h380" stroke="#fff" stroke-width="8" opacity=".9"/><path d="M-182 2h364M-172 18h344" stroke="#7d1524" stroke-width="2.4" opacity=".5"/><rect x="-104" y="-6" width="208" height="36" rx="18" fill="#7d1524"/><text class="t" font-weight="700" y="20" text-anchor="middle" font-size="22" fill="#fff"></text>`); ship.classList.add('mv');
      const btn = add(b, `${cut('M-52-25h104q12 0 12 12v26q0 12-12 12h-104q-12 0-12-12v-26q0-12 12-12z', '#ffd55c', 6, 3)}${T(0, 9, 24, '건너기')}`);
      const N = L.BOAT.who.map(([n, w], i) => { const g = add(b, `<path d="M4-14h92v92H4z" fill="transparent"/>${pic(n)}<circle cx="80" cy="66" r="16" fill="#ffd55c" stroke="#33496b" stroke-width="3"/>${T(80, 73.5, 21, w)}`); g.classList.add('mv'); press(g, `${n} 무게 ${w}`, () => { const s = S.st; if (s.on.includes(i)) s.on = s.on.filter(v => v !== i); else if (s.far[i] !== s.boat) { sfx('no'); return api.say('배가 저쪽에 있어요'); } else if (s.on.length >= 4) { sfx('no'); return api.say('자리가 없어요'); } else s.on = [...s.on, i]; sfx('put'); api.save(); draw(); }); return g; });
      press(btn, '건너기', () => { const s = S.st, e = L.boatBad(s.far, s.on, s.boat); if (e) { sfx('no'); return api.say({ row: s.on.length ? '노를 저을 사람이 타야 해요' : '먼저 누를 태울지 골라 주세요', heavy: '너무 무거워서 배가 가라앉아요. 9까지예요', cat: '고양이가 생선을 노려봐요. 둘만 두면 안 돼요' }[e]); } sfx('slide'); S.st = { far: s.far.map((v, i) => s.on.includes(i) ? 1 - v : v), boat: 1 - s.boat, on: [], n: s.n + 1 }; api.save(); draw(); });
      const draw = () => { const s = S.st, y = s.boat ? 226 : 356; at(ship, 300, y); at(btn, 300, s.boat ? 345 : 212); const w = s.on.reduce((a, i) => a + L.BOAT.who[i][1], 0), t = ship.querySelector('.t'); t.textContent = `무게 ${w} / 9 · ${s.n}번 건넘`; t.setAttribute('fill', w > 9 ? '#ffd55c' : '#fff');
        N.forEach((g, i) => { const k = s.on.indexOf(i); k >= 0 ? at(g, 122 + k * 90, y - 98) : at(g, 14 + i * 93, s.far[i] ? 62 : 466); }); [ship, ...N].forEach((g, i) => { if (i === 0 || !s.on.includes(i - 1)) return; b.insertBefore(g, null); }); };
      return draw;
    },
    done: s => s.far.every(Boolean),
    steps: () => { const s = { far: [0, 0, 0, 0, 0, 0], boat: 0, on: [], n: 0 }, o = []; for (const g of [[1, 2], [1], [0], [2], [1, 4], [1], [1, 2], [1], [1, 3, 5]]) { s.on = g; o.push(structuredClone(s)); s.far = s.far.map((v, i) => g.includes(i) ? 1 - v : v); s.boat = 1 - s.boat; s.on = []; s.n++; o.push(structuredClone(s)); } return o; },
  });
}

// 9 기름 반씩 나누기 -------------------------------------------
{
  const H = 24, X = [120, 310, 490], Wd = [150, 130, 104], base = 440;
  P.push({
    id: 'jug', name: '기름 반씩 나누기', lv: 3, who: '무진', say: '기름을 큰 통과 가운데 통에 똑같이 나눠야 하네. 눈금은 없고.', color: '#a8d5b8',
    text: '기름 12를 큰 통에 6, 가운데 통에 6으로 나누세요. 통을 누르고 부을 통을 누르면, 한쪽이 비거나 다른 쪽이 찰 때까지 부어요.',
    hints: ['세 통의 크기는 12, 9, 5예요. 작은 통을 채웠다 비우며 새로운 양을 만들어 보세요.', '작은 통에 기름 1을 남길 수 있으면, 거기에 5를 더해 6이 돼요.', '작은 통으로 가운데 통에 두 번 부으면 9가 차고 작은 통에 1이 남아요. 가운데 통을 비우고 그 1을 옮기세요.'],
    clue: '등대 등잔에는 기름이 넉넉히 남아 있었다. 불을 끈 사람은 다시 켤 수 있게 해 두었다.', why: '작은 통을 두 번 부으면 5+5=10에서 9가 차고 1이 남아요. 그 1에 다시 5를 더하면 6이에요.',
    fresh: () => ({ a: [12, 0, 0], sel: -1, n: 0 }),
    mount(b, S, api) {
      const tapAt = [];
      add(b, table('wood', '#4c7aa8', 7) + cut(`M30 ${base + 6}h540v22H30z`, '#c98a50', 6));
      const N = X.map((x, i) => { const h = L.JUG.cap[i] * H, w = Wd[i], g = add(b, `<path d="M${-w / 2 - 14}-330h${w + 28}v370h${-w - 28}z" fill="transparent"/><path d="M${-w / 2} ${-h}h${w}v${h}h${-w}z" fill="#0a2034" opacity=".35"/><rect class="f" x="${-w / 2 + 5}" y="${-h}" width="${w - 10}" height="${h - 4}" fill="#f5b52e" style="transform-origin:0 -4px;transition:transform .45s cubic-bezier(.3,1.4,.5,1)"/><path d="M${-w / 2} ${-h}h${w}v${h}h${-w}z" fill="url(#glass)"/><path d="M${-w / 2 + 14} ${-h + 16}v${h - 46}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="M${-w / 2 - 8} ${-h - 4}l8 8v${h - 4}h${w}v${-h + 4}l8-8" fill="none" stroke="#1c3a5c" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M${-w / 2 - 8} ${-h - 4}l8 8v${h - 4}h${w}v${-h + 4}l8-8" fill="none" stroke="#dff4fb" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path class="s" d="M${-w / 2 - 15} ${-h - 20}h${w + 30}v${h + 30}h${-w - 30}z" fill="none" stroke-width="5" stroke-dasharray="12 8"/>${T(0, 56, 20, ['큰 통 12', '가운데 9', '작은 통 5'][i], '#fffaf0', 'class="ot"')}<text class="v ot" font-weight="700" y="${-h - 34}" font-size="36" text-anchor="middle" fill="${C.lamp}"></text>`); g.classList.add('mv'); at(g, x, base);
        const tap = () => { const s = S.st; if (s.sel < 0) { if (!s.a[i]) { sfx('no'); return api.say('비어 있는 통이에요'); } s.sel = i; sfx('tap'); } else if (s.sel === i) s.sel = -1; else { const q = L.pour(s.a, s.sel, i); if (q.join() === s.a.join()) { sfx('no'); api.say('그 통은 가득 찼어요'); s.sel = -1; return draw(); } S.st = { a: q, sel: -1, n: s.n + 1 }; sfx('pour'); api.save(); } draw(); };
        hand(g, { down: () => { }, tap, move: p => { if (S.st.sel < 0 && S.st.a[i]) S.st.sel = i, draw(); if (S.st.sel === i) { g.classList.add('hold'); at(g, p[0], Math.min(base, p[1] + L.JUG.cap[i] * H / 2)); } }, up: p => { g.classList.remove('hold'); const k = p && X.findIndex((v, j) => j !== i && Math.abs(v - p[0]) < 88); at(g, x, base); if (p && k >= 0 && S.st.sel === i) { S.st.sel = i; tapAt[k](); } else { S.st.sel = -1; draw(); } } });
        key(g, ['큰 통', '가운데 통', '작은 통'][i], tap); tapAt.push(tap); return g; });
      const n = add(b, '');
      const draw = () => { N.forEach((g, i) => { g.querySelector('.f').style.transform = `scaleY(${S.st.a[i] / L.JUG.cap[i]})`; g.querySelector('.v').textContent = S.st.a[i]; g.querySelector('.s').setAttribute('stroke', S.st.sel === i ? C.lamp : 'none'); }); n.innerHTML = W(300, 554, 22, `목표 6, 6, 0 · ${S.st.n}번 부음`); };
      return draw;
    },
    done: s => s.a.join() === L.JUG.goal.join(),
    steps: () => [[12, 0, 0], [7, 0, 5], [7, 5, 0], [2, 5, 5], [2, 9, 1], [11, 0, 1], [11, 1, 0], [6, 1, 5], [6, 6, 0]].map((a, n) => ({ a, sel: -1, n })),
  });
}
// 10 접은 종이 열쇠 --------------------------------------------
{
  const F = '#fffdf4', B = '#6db7e0';
  const demo = (k) => { // k번 접은 뒤의 그림. 칸 14
    const u = k > 2 ? 26 : 19, o = []; const r = (x, y, w, h, f) => o.push(`<rect x="${x * u}" y="${y * u}" width="${w * u}" height="${h * u}" fill="${f}" stroke="#5b7f8a" stroke-width="1"/>`);
    const x0 = k > 0 ? 2 : 0, x1 = k > 1 ? 5 : 6, y1 = k > 2 ? 4 : 6; r(x0, 0, x1 - x0, y1, F); if (k > 0) r(2, 0, 2, y1, B); if (k > 1) r(4, 0, 1, y1, B); if (k > 2) { r(2, 2, 3, 2, B); }
    let g = ''; for (let x = x0 + 1; x < x1; x++) g += `M${x * u} 0v${y1 * u}`; for (let y = 1; y < y1; y++) g += `M${x0 * u} ${y * u}h${(x1 - x0) * u}`; o.push(`<path d="${g}" stroke="#5b7f8a" stroke-width=".8" opacity=".5"/>`);
    const A = (a, c, q) => `<path d="${a}" stroke="${C.coral}" stroke-width="2.5" stroke-dasharray="5 4"/><path d="${c}" stroke="${C.coral}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="${q}" fill="${C.coral}"/>`;
    if (k === 0) o.push(A('M38-7v128', 'M10-9q26-18 48-3', 'M66-6l-13-1 7-11z')); if (k === 1) o.push(A('M95-7v128', 'M108-9q-14-16-30-3', 'M70-5l6-12 7 10z')); if (k === 2) o.push(A('M30 76h74', 'M102 102q14-22 2-44', 'M99 51l13 4-9 8z'));
    if (k === 3) o.push(L.FOLD.punch.map(([x, y]) => `<circle cx="${(x + .5) * u}" cy="${(y + .5) * u}" r="8" fill="${C.ink}"/>`).join('')); return o.join('');
  };
  const U = 54, OX = 138, OY = 226;
  P.push({
    id: 'fold', name: '접은 종이 열쇠', lv: 3, who: '끼루', say: '끼룩! 등대 문은 구멍 뚫린 종이 카드로 열린대. 만드는 법만 남아 있어.', color: '#b7dbe8', check: 1,
    text: '그림 차례대로 종이를 세 번 접고 구멍을 두 번 뚫었어요. 다시 펼치면 구멍은 어디에 있을까요? 모두 누르세요.',
    hints: ['거꾸로 펼쳐 보세요. 한 번 펼칠 때마다 구멍은 접은 줄을 거울 삼아 건너편에도 생겨요.', '마지막에 접은 건 아래 두 줄이에요. 위쪽 구멍은 아래 두 줄이 덮지 않은 곳에 있어요.', '위쪽 구멍은 2개, 아래쪽 구멍은 4개가 돼요. 모두 6개예요.'],
    clue: '등대 문에는 부순 흔적이 없다. 구멍 카드를 가진 사람이 문을 열고 들어갔다.', why: '위쪽 구멍은 두 겹, 아래쪽 구멍은 네 겹을 뚫었어요. 접은 줄마다 거울처럼 뒤집으면 여섯 곳이에요.',
    fresh: () => ({ h: [] }),
    mount(b, S, api) {
      add(b, table('felt', '#5b4a9c') + [0, 1, 2, 3].map(k => `<g transform="translate(${30 + k * 138} 54)"><rect x="-6" y="-27" width="128" height="148" rx="12" fill="#1c1248" opacity=".5"/><g transform="translate(${k > 2 ? -33 : 1} ${k > 2 ? -4 : 0})">${demo(k)}</g>${T(58, 142, 18, ['1. 접기', '2. 접기', '3. 접기', '4. 뚫기'][k], '#fffaf0', 'class="ot"')}</g>`).join('') + cut(`M${OX} ${OY}h${U * 6}v${U * 6}h${-U * 6}z`, F, 6));
      const N = [...Array(36)].map((_, i) => { const x = OX + i % 6 * U, y = OY + (i / 6 | 0) * U, g = add(b, `<rect x="${x}" y="${y}" width="${U}" height="${U}" fill="transparent" stroke="#9fb8bd" stroke-width="1.5"/><circle cx="${x + U / 2}" cy="${y + U / 2}" r="16" fill="#1c1248"/><path d="M${x + U / 2 - 15} ${y + U / 2 + 4}a16 16 0 0 0 30 0" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>`); press(g, `${(i / 6 | 0) + 1}째 줄 ${i % 6 + 1}째 칸`, () => { const s = S.st; s.h = s.h.includes(i) ? s.h.filter(v => v !== i) : [...s.h, i]; sfx('tap'); api.save(); draw(); }); return g; });
      const t = add(b, ''); const draw = () => { N.forEach((g, i) => { g.children[1].style.opacity = g.children[2].style.opacity = S.st.h.includes(i) ? 1 : 0; }); t.innerHTML = W(300, 574, 20, `구멍 ${S.st.h.length}개`); };
      return draw;
    },
    done: s => [...s.h].sort((a, c) => a - c).join() === L.foldAnswer().join(),
    no: s => { const a = L.foldAnswer(), k = s.h.filter(v => a.includes(v)).length; return !s.h.length ? '구멍 자리를 눌러 주세요' : s.h.length === a.length ? `구멍 수는 맞아요. ${a.length}개 가운데 ${k}개가 제자리예요` : s.h.length > a.length ? '구멍이 더 많아요' : '구멍이 모자라요'; },
    steps: () => { const o = [], h = []; for (const v of L.foldAnswer()) { h.push(v); o.push({ h: [...h] }); } return o; },
  });
}

// 11 창고 짐 빼기 ----------------------------------------------
{
  const U = 104, O = 40;
  P.push({
    id: 'crate', name: '창고 짐 빼기', lv: 3, who: '무진', say: '등대 렌즈가 든 빨간 상자가 맨 안쪽에 박혔네. 들어 올릴 수는 없어.', color: '#d9b38a',
    text: '짐을 밀어 길을 내고, 빨간 상자를 오른쪽 아래 문 앞까지 옮기세요.',
    hints: ['빈칸이 두 칸 나란히 모여야 큰 상자가 한 칸 움직여요.', '빨간 상자는 아래로 먼저 내려가기보다, 문 쪽 짐을 위로 올려 보내는 게 먼저예요.', '막히면 되돌리기를 쓰세요. 가장 짧게는 열세 번이면 돼요. 풀이 보기로 한 수씩 볼 수도 있어요.'],
    clue: '렌즈는 멀쩡하다. 창고 먼지 위에 어른 것이 아닌 작은 발자국이 남아 있다.', why: '작은 짐을 빈칸 쪽으로 돌려 두면 큰 상자가 지나갈 두 칸짜리 길이 생겨요.',
    fresh: () => ({ p: L.CRATE.box.map(v => [v[0], v[1]]), n: 0 }),
    mount(b, S, api) {
      add(b, table('stone', '#7f8ba0') + `<path d="M${O - 8} ${O - 8}h${U * 5 + 16}v${U * 5 + 16}H${O - 8}z" fill="#1c2338" fill-opacity=".55" stroke="#1c2338" stroke-width="4"/><path d="M${O + 3 * U + 6} ${O + 3 * U + 6}h${2 * U - 12}v${2 * U - 12}h${-2 * U + 12}z" fill="none" stroke="#ffd55c" stroke-width="6" stroke-dasharray="14 10"/><path d="M${O + 5 * U + 8} ${O + 3 * U}h22v${2 * U}h-22z" fill="#ffe27a" stroke="#8a5a10" stroke-width="3"/>`);
      const col = [C.coral, '#c98a2f', '#4c8fa0', '#8fd0b5', '#a9708f', '#5f8f5a', '#8fd0b5', '#d6a64a', '#4c6f7f', '#8fd0b5'];
      const N = L.CRATE.box.map(([, , w, h], i) => { const X = w * U, Y = h * U, slat = X >= Y ? [...Array(h * 3 - 1)].map((_, k) => `<path d="M18 ${17 + (Y - 34) * (k + 1) / (h * 3)}h${X - 36}"/>`) : [...Array(w * 3 - 1)].map((_, k) => `<path d="M${17 + (X - 34) * (k + 1) / (w * 3)} 18v${Y - 36}"/>`), g = add(b, `${cut(`M14 4h${X - 28}q10 0 10 10v${Y - 28}q0 10-10 10H14q-10 0-10-10V14q0-10 10-10z`, col[i], 7, 4)}<rect x="17" y="17" width="${X - 34}" height="${Y - 34}" rx="5" fill="#0a1024" opacity=".16"/><g stroke="${dark(col[i], .4)}" stroke-width="3">${slat.join('')}</g><path d="M15 10h${X - 30}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>${[[13, 13], [X - 13, 13], [13, Y - 13], [X - 13, Y - 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="url(#brass)" stroke="#4a2806" stroke-width="1.4"/>`).join('')}${i ? '' : `<circle cx="${U}" cy="${U}" r="64" fill="url(#brass)" stroke="#5a3208" stroke-width="4"/>${ball(U, U, 50, '#7cc8ea', 0)}<circle cx="${U}" cy="${U}" r="33" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/><circle cx="${U}" cy="${U}" r="17" fill="#ffe27a" stroke="#b9862f" stroke-width="3"/>${shine(U - 20, U - 27, 17, 7, -36, .9)}`}`); g.classList.add('mv'); let o, from;
        hand(g, { down: () => { from = S.st.p[i].slice(); o = from.slice(); sfx('pick'); }, move: (p, s) => { g.classList.add('hold'); const tx = (p[0] - s[0]) / U + from[0], ty = (p[1] - s[1]) / U + from[1]; let c = S.st.p[i];
          for (let k = 0; k < 10; k++) { const dx = tx - c[0], dy = ty - c[1], tr = Math.abs(dx) >= Math.abs(dy) ? [[Math.sign(dx), 0, dx], [0, Math.sign(dy), dy]] : [[0, Math.sign(dy), dy], [Math.sign(dx), 0, dx]]; const m = tr.find(([a, d, v]) => Math.abs(v) > .55 && L.crateFree(S.st.p, i, c[0] + a, c[1] + d)); if (!m) break; c = [c[0] + m[0], c[1] + m[1]]; S.st.p[i] = c; sfx('slide'); }
          const fx = tx - c[0], fy = ty - c[1], ax = Math.abs(fx) >= Math.abs(fy), sg = Math.sign(ax ? fx : fy), can = sg && L.crateFree(S.st.p, i, c[0] + (ax ? sg : 0), c[1] + (ax ? 0 : sg)), sh = can ? Math.max(-.5, Math.min(.5, ax ? fx : fy)) : 0; at(g, O + (c[0] + (ax ? sh : 0)) * U, O + (c[1] + (ax ? 0 : sh)) * U); },
          up: () => { g.classList.remove('hold'); if (S.st.p[i].join() !== from.join()) { S.st.n++; api.save(); } draw(); }, tap: () => { const m = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, d]) => L.crateFree(S.st.p, i, from[0] + a, from[1] + d)); if (m.length === 1) { S.st.p[i] = [from[0] + m[0][0], from[1] + m[0][1]]; S.st.n++; sfx('slide'); api.save(); } else if (m.length) api.say('밀 쪽으로 끌어 주세요'); draw(); } });
        g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', i ? `짐 ${i}` : '빨간 렌즈 상자'); g.addEventListener('keydown', e => { const k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); const [x, y] = S.st.p[i]; if (L.crateFree(S.st.p, i, x + k[0], y + k[1])) { S.st.p[i] = [x + k[0], y + k[1]]; S.st.n++; sfx('slide'); api.save(); draw(); } }); return g; });
      const t = add(b, ''); const draw = () => { N.forEach((g, i) => at(g, O + S.st.p[i][0] * U, O + S.st.p[i][1] * U)); t.innerHTML = W(300, 31, 17, `${S.st.n}번 옮김`); };
      return draw;
    },
    done: s => s.p[0][0] === 3 && s.p[0][1] === 3,
    steps: () => L.crateSolve(L.CRATE.box.map(v => [v[0], v[1]])).map((p, n) => ({ p, n })),
  });
}

// 12 네 사람의 말 ----------------------------------------------
P.push({
  id: 'talk', name: '네 사람의 말', lv: 3, who: '여울', say: '어젯밤 구멍 카드를 가지고 있던 사람은 이 넷 가운데 한 사람이에요.', color: '#d3bfe6', check: 1,
  text: '넷 가운데 꼭 한 사람만 거짓말을 해요. 얼굴을 눌러 카드를 가졌던 사람을, 말풍선을 눌러 거짓말한 사람을 고르세요.',
  hints: ['한 사람씩 ‘이 사람이 카드를 가졌다면?’ 하고 네 사람의 말을 따져 보세요.', '무진과 보름의 말은 서로 부딪혀요. 거짓말은 둘 중 한 명이 했고, 덕배와 은초의 말은 참이에요.', '덕배와 은초의 말이 모두 참이려면 카드를 가진 사람은 한 명뿐이에요.'],
  clue: '카드는 보름이가 가지고 있었다. 반디가 “하룻밤만 비밀로 해 달라”며 빌려 갔다.', why: '보름과 무진의 말이 부딪히니 거짓말은 둘 중 하나예요. 그러면 덕배와 은초의 말은 참이고, 덕배도 은초도 아니면서 ‘덕배 아니면 보름’이려면 보름뿐이에요.',
  fresh: () => ({ key: -1, liar: -1 }),
  mount(b, S, api) {
    add(b, table('felt', '#2f8a7a'));
    const wrap = t => { const w = t.split(' '), o = ['']; for (const x of w) (o.at(-1) + ' ' + x).length > 12 ? o.push(x) : o[o.length - 1] = (o.at(-1) + ' ' + x).trim(); return o; };
    const N = L.TALK.who.map((n, i) => { const y = 32 + i * 138, f = add(b, `<rect x="36" y="${y}" width="124" height="122" rx="14" fill="#8fd4dc" stroke="#14404a" stroke-width="3.4"/><g transform="translate(42 ${y}) scale(.56)">${WHO[n]()}</g><rect class="k" x="36" y="${y}" width="124" height="122" rx="14" fill="none" stroke-width="7"/>${W(98, y + 113, 21, n)}<g class="c" transform="translate(134 ${y + 20}) rotate(12)">${cut('M-26-18h52v38h-52z', '#ffd55c', 4)}<g fill="${C.ink}"><circle cx="-12" cy="-6" r="4"/><circle cx="2" cy="8" r="4"/><circle cx="13" cy="-5" r="4"/></g></g>`);
      const L1 = wrap(L.TALK.say[i]), q = add(b, `${cut(`M188 ${y + 8}h374v106H188v-40l-18-12 18-12z`, '#fffaf0', 5)}${L1.map((s, k) => `<text x="208" y="${y + 70 + (k - (L1.length - 1) / 2) * 32}" font-size="25" font-weight="700" fill="${C.ink}">${s}</text>`).join('')}<g class="x" transform="translate(498 ${y + 61}) rotate(-10)" fill="none" stroke="#b32514" stroke-width="4"><rect x="-50" y="-24" width="100" height="48" rx="6" fill="#fff"/>${T(0, 9, 24, '거짓말', '#b32514', 'stroke="none"')}</g>`);
      press(f, `카드를 가진 사람: ${n}`, () => { S.st.key = S.st.key === i ? -1 : i; sfx('tap'); api.save(); draw(); }); press(q, `거짓말한 사람: ${n}`, () => { S.st.liar = S.st.liar === i ? -1 : i; sfx('tap'); api.save(); draw(); }); return [f, q]; });
    const draw = () => N.forEach(([f, q], i) => { f.querySelector('.c').style.opacity = S.st.key === i ? 1 : 0; f.querySelector('.k').setAttribute('stroke', S.st.key === i ? C.lamp : 'none'); q.querySelector('.x').style.opacity = S.st.liar === i ? 1 : 0; });
    return draw;
  },
  done: s => s.key === L.TALK.answer.key && s.liar === L.TALK.answer.liar,
  no: s => { if (s.key < 0 || s.liar < 0) return s.key < 0 ? '카드를 가졌던 사람의 얼굴을 눌러 주세요' : '거짓말한 사람의 말풍선을 눌러 주세요'; const f = L.TALK.ok.filter(q => !q(s.key)).length; return f > 1 ? `${['덕배가', '은초가', '보름이가', '무진이'][s.key]} 가졌다면 거짓말이 ${f}명이 돼요` : '카드는 맞는 것 같아요. 거짓말한 사람을 다시 보세요'; },
  steps: () => [{ key: 2, liar: -1 }, { key: 2, liar: 2 }],
});

// 마지막 등대 빛길 ---------------------------------------------
{
  const U = 74, O = 41, c = i => [O + (i % 7 + .5) * U, O + ((i / 7 | 0) + .5) * U], q = ([x, y]) => [O + (x + .5) * U, O + (y + .5) * U];
  P.push({
    id: 'light', name: '등대 빛길', lv: 3, last: 1, who: '반디', say: '깜깜해서 편지를 못 읽겠어요. 불을 켜 주세요.', color: C.lamp,
    text: '거울을 눌러 방향을 바꾸세요. 등불 빛이 유리알 세 개를 모두 지나 오른쪽 창으로 나가야 해요.',
    hints: ['창에서 거꾸로 따라가 보세요. 창으로 나가려면 빛이 어느 거울에서 와야 할까요?', '빛은 거울의 앞뒤 어느 쪽에나 부딪혀 꺾여요. 같은 거울을 두 번 지나기도 해요.', '거울 열한 개를 모두 써요. 맨 아랫줄 오른쪽 거울은 위로 꺾이게 두세요.'],
    clue: '', why: '빛이 거울 열한 개를 모두 거쳐 창밖으로 나갔어요.',
    fresh: () => ({ m: L.bits(L.LIGHT.start) }),
    mount(b, S, api) {
      add(b, table('night', '#173a6b') + `<path d="M${O} ${O}h${U * 7}v${U * 7}H${O}z" fill="#0a1a3c" opacity=".45"/><g stroke="#5f8fc4" stroke-width="2" opacity=".5">${[1, 2, 3, 4, 5, 6].map(i => `<path d="M${O + i * U} ${O}v${U * 7}M${O} ${O + i * U}h${U * 7}"/>`).join('')}</g><path d="M${O + 7 * U} ${O + U + 6}h22v${U - 12}h-22z" fill="#bdeaff" stroke="#22334f" stroke-width="3"/><path d="M${O + 7 * U + 11} ${O + U + 6}v${U - 12}" stroke="${C.ink}" stroke-width="3"/><g transform="translate(24 ${O + 5.5 * U})"><circle r="46" fill="url(#glow)"/>${el(0, 0, 17, 22, '#ffe27a', 3)}${cut('M-12-22h24v-10h-24z', '#ef4b3a', 0)}</g>`);
      const ray = add(b, ''), G = L.LIGHT.glass.map(i => { const [x, y] = c(i); return add(b, `<circle class="gl2" cx="${x}" cy="${y}" r="44" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="23" class="g" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="${y}" r="23" fill="url(#ball)"/>${shine(x - 8, y - 11, 8, 4, -36, .9)}`); });
      const turn = [...S.st.m], N = L.LIGHT.at.map((k, i) => { const [x, y] = c(k), g = add(b, `<rect x="${x - 35}" y="${y - 35}" width="70" height="70" rx="12" fill="#1c335c" stroke="#5f8fc4" stroke-width="2"/><g class="mv r"><path d="M-27 3h54" stroke="#04181c" stroke-width="13" stroke-linecap="round" opacity=".5"/><path d="M-27 0h54" stroke="#33496b" stroke-width="15" stroke-linecap="round"/><path d="M-26 0h52" stroke="#9fdcf4" stroke-width="9" stroke-linecap="round"/><path d="M-22-2h44" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`); press(g, `거울 ${i + 1}`, () => { S.st.m[i] ^= 1; sfx('tap'); api.save(); draw(); }); return g; });
      const draw = () => { N.forEach((g, i) => { const [x, y] = c(L.LIGHT.at[i]); at(g.querySelector('.r'), x, y, ` rotate(${S.st.m[i] ? -45 : 45}deg)`); }); const r = L.beam(S.st.m), d = 'M' + r.pts.map(q).map(p => p.join(' ')).join('L'); ray.innerHTML = `<path d="${d}" stroke="${C.lamp}" stroke-width="22" opacity=".3" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fff6c9" stroke-width="6" fill="none" stroke-linejoin="round"/>`; G.forEach((g, i) => { g.querySelector('.g').setAttribute('fill', r.lit[i] ? '#ffd84a' : '#3f7fb4'); g.querySelector('.gl2').style.opacity = r.lit[i] ? 1 : 0; }); };
      return draw;
    },
    done: s => L.lightDone(s.m),
    steps: s => { const m = [...s.m], g = L.bits(L.LIGHT.goal), o = []; g.forEach((v, i) => { if (m[i] !== v) { m[i] = v; o.push({ m: [...m] }); } }); return o; },
  });
}
