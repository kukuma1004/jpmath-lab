// 4부 불을 켤 사람
import * as L from './logic3.js?v=2';
import { P } from './puzzles.js?v=2';
import { fish } from './puzzles2.js?v=2';
import { C, cut, el, ball, shine, dark, mix, WHO } from './art.js?v=2';
import { add, at, hand, key, press, T, W, rr, plate, btn, well, swipe, arrows } from './kit.js?v=2';
import { grid, run, later, lerp, panel, paper, cord, nogrip, seats, shellPic, starPic, anchorPic, towerPic } from './kit2.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';
const put = p => P.push({ part: 4, ...p }), who = (n, s) => `<g transform="scale(${s})">${WHO[n]()}</g>`;

// 곰이라고 적힌 쪽지 -------------------------------------------
{
  const bear = `${cut('M-30-34a13 13 0 1 1 18-14h24a13 13 0 1 1 18 14q8 14 2 28 22 10 22 38 0 34-54 34t-54-34q0-28 22-38-6-14 2-28z', '#b9804a', 6, 3.4)}<circle cx="-13" cy="-26" r="4.6" fill="#1c2c44"/><circle cx="13" cy="-26" r="4.6" fill="#1c2c44"/>${el(0, -12, 13, 10, '#f0d3a4', 0)}<ellipse cy="-16" rx="5" ry="3.6" fill="#1c2c44"/><path d="M-6-9q6 6 12 0" fill="none" stroke="#1c2c44" stroke-width="3" stroke-linecap="round"/><path d="M0 8v44M-8 14l16 6M-8 26l16 6M-8 38l16 6" stroke="#6b3f1c" stroke-width="3" stroke-linecap="round"/>`;
  put({
    id: 'bear', name: '‘곰’이라고 적힌 쪽지', lv: 1, who: '보름', say: '쪽지에 분명히 ‘곰’이라고 적혀 있어서 곰 인형을 뜯어 봤는데, 솜만 나왔어요.', color: '#e8a86a', motif: '열쇠',
    text: '노을 할아버지 방이에요. 쪽지가 가리키는 것을 찾아 누르세요.',
    hints: ['쪽지는 벽에서 떼어 온 거예요. 붙어 있던 방향이 지금과 같았을까요?', '쪽지를 손가락으로 눌러 보세요.', '거꾸로 보면 다른 글자가 돼요. 그 글자가 뜻하는 것을 누르세요.'],
    clue: '쪽지는 거꾸로 붙어 있었다. 문 뒤에는 오래된 열쇠 여섯 개가 걸려 있었다.', why: '‘곰’을 거꾸로 돌리면 ‘문’이에요. 쪽지가 거꾸로 붙어 있었어요.',
    fresh: () => ({ f: 0, r: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#8a5a34') + `<path d="M22 22h556v390H22z" fill="#d9b98a"/><path d="${grid(14, i => `M${42 + i * 40} 22v390`).join('')}" stroke="#c9a06a" stroke-width="13" opacity=".55"/><path d="M22 396h556v16H22z" fill="#8a4f2a"/><path d="M22 412h556v166H22z" fill="#a8683a"/><path d="M22 452h556M22 500h556M22 548h556M150 412v40M360 412v40M250 452v48M470 452v48M120 500v48M390 500v48" stroke="#6b3a1c" stroke-width="3" opacity=".7"/>${el(300, 512, 190, 40, '#8c3140', 0, 3)}${el(300, 512, 160, 28, '#b5525c', 0, 0)}`);
      const say = t => () => { sfx('no'); api.say(t); };
      const door = add(b, `<path d="M438 146h118v266H438z" fill="#2c1208"/><g transform="translate(452 158)"><path d="M0 0h92v254H0z" fill="#ffe9a0"/><path d="M14 58h64" stroke="#8a5a10" stroke-width="5"/>${[0, 1, 2].map(i => `<g transform="translate(${20 + i * 25} 62)"><circle cy="12" r="8" fill="none" stroke="#b9862f" stroke-width="5"/><path d="M0 20v34h9M0 44h7" fill="none" stroke="#b9862f" stroke-width="5"/></g>`).join('')}</g><g class="mv leaf">${cut('M0 0h100v262H0z', '#7a4a78', 0, 4)}<path d="M14 18h72v92H14zM14 134h72v106H14z" fill="#0b1230" opacity=".2"/><path d="M14 18h72M14 134h72" stroke="#fff" stroke-width="3" opacity=".4"/>${ball(86, 134, 7, '#ffd55c', 2)}</g>`);
      press(door, '문', () => { S.st.f = 1; sfx('open'); draw(); api.save(); });
      const clock = add(b, `<g transform="translate(330 112)">${ball(0, 0, 46, '#d9a441', 6)}<circle r="36" fill="#fffdf2" stroke="#5a3208" stroke-width="3"/><path d="M0 0V-24M0 0l15 9" stroke="#1c2c44" stroke-width="5" stroke-linecap="round"/><path d="M0-31v5M0 26v5M-31 0h5M26 0h5" stroke="#1c2c44" stroke-width="3"/></g>`); press(clock, '벽시계', say('태엽 소리만 똑딱똑딱 나요'));
      const chest = add(b, `<g transform="translate(236 254)">${cut('M0 0h170v158H0z', '#c98a50', 7, 4)}<path d="M12 14h146v38H12zM12 62h146v38H12zM12 110h146v38H12z" fill="#0b1230" opacity=".16"/><path d="M12 14h146M12 62h146M12 110h146" stroke="#fff" stroke-width="3" opacity=".45"/>${[33, 81, 129].map(y => ball(85, y, 6, '#ffd55c', 2)).join('')}</g>`); press(chest, '서랍장', say('짝이 안 맞는 양말뿐이에요'));
      const plant = add(b, `<g transform="translate(320 214)">${cut('M-24 6h48l-7 36h-34z', '#d2664a', 4)}${cut('M0 6Q-6-34-34-38-38-8 0 6zM0 6Q2-46 28-54 38-14 0 6z', '#5fae62', 0)}</g>`); press(plant, '화분', say('흙만 잔뜩 묻었어요'));
      const doll = add(b, `<g transform="translate(118 394)">${cut('M-64 34h128v18h-128z', '#8a4f2a', 5)}<path d="M-52 52v60M52 52v60" stroke="#5a2c18" stroke-width="11"/><g transform="translate(0 -28)">${bear}</g></g>`); press(doll, '곰 인형', say('솜만 가득해요. 곰이 아니라면 뭘까요?'));
      const note = add(b, `<g class="mv q">${cut('M-74-76l148 4-3 148-146-3z', '#fffbea', 7, 3)}<path d="M-58-40h116M-58 0h116M-58 40h116" stroke="#8cc3dc" stroke-width="2" opacity=".6"/><g transform="translate(0 -4)">${T(0, 36, 104, '곰')}</g></g><circle cx="0" cy="0" r="0"/>`), q = note.querySelector('.q'); at(note, 134, 134); let turn = S.st.r;
      press(note, '쪽지', () => { S.st.r ^= 1; turn++; sfx('slide'); draw(); api.save(); });
      const draw = () => { if (turn % 2 !== S.st.r) turn = S.st.r; at(q, 0, 0, ` rotate(${turn * 180 - 3}deg)`); at(door.querySelector('.leaf'), 447, 151, ` scale(${S.st.f ? .16 : 1},1)`); };
      return draw;
    },
    done: s => !!s.f, steps: () => [{ f: 0, r: 1 }, { f: 1, r: 1 }],
  });
}

// 겹친 편지 ----------------------------------------------------
{
  const col = ['#e9cf94', '#9fc9dc', '#f3b4a4', '#b9dba8', '#f0d58a', '#c9b6e4', '#a8d8d0', '#f0b8cc', '#d8d2c4'];
  put({
    id: 'stack', name: '겹친 편지', lv: 1, who: '여울', say: '낡은 우체통을 떼어 내니 바닥 틈에 편지가 뒤엉켜 있었어요. 억지로 빼면 찢어져요!', color: '#9cc4e0', motif: '조개',
    text: '아무것에도 덮이지 않은 편지부터 한 통씩 누르세요. 아홉 통을 모두 꺼내면 돼요.',
    hints: ['다른 편지의 모서리가 조금이라도 올라와 있으면 아직 덮인 거예요.', '지금 꺼낼 수 있는 편지는 늘 한 통뿐이에요.', '맨 처음은 오른쪽 위 회색 편지, 그다음은 그 아래 분홍 편지예요.'],
    clue: '맨 밑에서 누렇게 바랜 편지가 나왔다. 받는 사람은 “등대 불을 켤 사람”, 소인은 서른한 해 전이다.', why: '덮인 편지를 하나씩 따라가면 언제나 맨 위 한 통이 있어요. 맨 밑의 편지가 가장 오래된 거예요.',
    fresh: () => ({ g: [] }),
    mount(b, S, api) {
      add(b, table('wood', '#4c7aa8', 7) + panel(48, 62, 504, 432, 22, .5));
      const N = L.STACK.env.map(([, , , w, h], i) => { const f = col[i], g = add(b, `${cut(rr(-w / 2, -h / 2, w, h, 6), f, 6, 3)}<path d="M${-w / 2 + 3} ${-h / 2 + 3}L0 ${h * .1}L${w / 2 - 3} ${-h / 2 + 3}" fill="#fff" fill-opacity=".28" stroke="${dark(f, .35)}" stroke-width="2.4" stroke-linejoin="round"/>${i ? `<rect x="${w / 2 - 36}" y="${-h / 2 + 9}" width="26" height="30" fill="#fffdf6" stroke="${dark(f, .3)}" stroke-width="2"/><circle cx="${w / 2 - 23}" cy="${-h / 2 + 24}" r="7" fill="${['#ef4b3a', '#4fa3c8', '#f0b03a', '#5fb078'][i % 4]}"/><path d="M-62 24h64M-62 36h44" stroke="${dark(f, .4)}" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>` : `<path d="M-62 30h52" stroke="#8a5a1c" stroke-width="0"/>${T(0, 34, 19, '등대 불을', '#5a2c10', 'style="font-family:Gaegu,cursive"')}${T(0, 52, 19, '켤 사람에게', '#5a2c10', 'style="font-family:Gaegu,cursive"')}<circle cx="0" cy="4" r="13" fill="#d8392b" stroke="#7d1524" stroke-width="2.4"/>`}`); g.classList.add('mv');
        press(g, `편지 ${i + 1}`, () => { const s = S.st; if (s.g.includes(i)) return; if (L.covered(L.STACK.env, s.g, i)) { sfx('no'); return api.say('다른 편지에 덮여 있어요'); } s.g.push(i); sfx('slide'); draw(); api.save(); }); return g; });
      const t = add(b, ''), draw = () => { N.forEach((g, i) => { const [x, y, r] = L.STACK.env[i], k = S.st.g.indexOf(i); k < 0 ? at(g, x, y, ` rotate(${r}deg)`) : i ? at(g, 92 + k * 46, 536, ` rotate(${k % 2 ? 5 : -5}deg) scale(.34)`) : at(g, 300, 260, ' rotate(-3deg) scale(1.7)'); }); t.innerHTML = W(300, 50, 20, `꺼낸 편지 ${S.st.g.length} / 9`); };
      return draw;
    },
    done: s => s.g.length === 9, steps: () => grid(9, i => ({ g: grid(i + 1, k => 8 - k) })),
  });
}

// 열쇠 여섯 개 -------------------------------------------------
{
  const U = 14, G = 40, X0 = 186, Y0 = 212;
  const blade = c => { let d = 'M0 26V-4'; c.forEach((t, i) => { d += `L${G * i + 14} ${-t * U}h24`; }); return d + `L${G * 5 + 26} 8L${G * 5 + 14} 26z`; };
  const keyArt = (c, f = '#d9a441') => `<g>${cut('M-10 26H0V-4h-10z', f, 0)}<circle cx="-46" cy="10" r="40" fill="#04121c" opacity=".3" transform="translate(3 7)"/><circle cx="-46" cy="10" r="38" fill="${f}" stroke="#5a3208" stroke-width="4"/><circle cx="-46" cy="10" r="38" fill="url(#shade)"/><circle cx="-54" cy="10" r="14" fill="#0b1230" opacity=".75"/>${cut(blade(c), f, 4, 4)}<path d="M4 17h${G * 5}" stroke="#fff" stroke-width="3.4" opacity=".45"/></g>`;
  const home = i => [128 + i % 3 * 172, 402 + (i / 3 | 0) * 108], K = .56, mid = G * 5 / 2 - 28;
  put({
    id: 'key', name: '열쇠 여섯 개', lv: 1, who: '무진', say: '노을 영감 책상 열쇠가 여섯이나 되는군. 자물쇠 속을 보면 어느 건지 알 수 있지.', color: '#d8b060', motif: '열쇠',
    text: '자물쇠 속 막대 다섯 개의 윗면이 점선에 나란히 서야 열려요. 막대를 꼭 알맞게 밀어 올릴 열쇠를 골라 누르세요.',
    hints: ['긴 막대 아래에는 낮은 이가, 짧은 막대 아래에는 높은 이가 있어야 해요.', '뒤집혀 걸린 열쇠도 있어요. 머릿속으로 돌려서 손잡이를 왼쪽에 놓고 보세요.', '가장 긴 막대가 둘째 자리에 있어요. 둘째 이가 가장 낮고 셋째 이가 가장 높은 열쇠를 찾으세요.'],
    clue: '서랍에서 뒤집어 놓은 사진 다섯 장이 나왔다. 사진마다 노을 할아버지가 누나와 함께 있다.', why: '막대 길이와 이 높이를 더하면 다섯 자리 모두 같아야 해요. 그런 열쇠는 하나뿐이에요.',
    fresh: () => ({ k: -1 }),
    mount(b, S, api) {
      add(b, table('stone', '#7f8ba0') + `<g transform="translate(168 52)">${cut(rr(0, 0, 268, 218, 24), '#c98a3a', 10, 5)}<path d="${rr(12, 12, 244, 194, 16)}" fill="none" stroke="#fff2bd" stroke-width="2.4" opacity=".6"/></g><path d="M168 146h252v96H168z" fill="#1c1030"/><path d="M${X0 + 8} ${Y0 - 5 * U}h${G * 5 + 10}" stroke="#ffe27a" stroke-width="4" stroke-dasharray="9 7"/>` + panel(34, 334, 532, 236, 20, .4));
      const N = L.KEY.keys.map((c, i) => { const g = add(b, `<rect x="-88" y="-66" width="314" height="126" fill="transparent"/>${keyArt(c, ['#d9a441', '#c9b48a', '#e0b050', '#cfa060', '#d8bc74', '#c79a4a'][i])}`); g.classList.add('mv'); press(g, `열쇠 ${i + 1}`, () => tryKey(i)); return g; });
      const pins = L.KEY.pin.map((n, i) => add(b, `<path d="M${X0 + G * i + 26} ${70}v${Y0 - 5 * U - 74}" stroke="#5a3208" stroke-width="22"/><g class="mv p"><path d="M${X0 + G * i + 18} -60l16 7-16 7 16 7-16 7 16 7-16 7 16 7" fill="none" stroke="#dfe6ea" stroke-width="3.4"/><rect class="c" x="${X0 + G * i + 16}" y="0" width="20" height="${n * U}" rx="5" stroke="#1c1030" stroke-width="3"/><rect x="${X0 + G * i + 19}" y="3" width="5" height="${n * U - 6}" fill="#fff" opacity=".5"/></g>`)); pins.forEach(nogrip);
      let cur = -1;
      const tryKey = i => { if (cur >= 0 || S.st.k >= 0) return; cur = i; b.appendChild(N[i]); pins.forEach(p => b.appendChild(p)); sfx('slide'); draw(); later(480, () => { if (i === L.KEY.answer) { cur = -1; S.st.k = i; draw(); api.save(); } else { sfx('no'); api.say('막대가 점선에 나란하지 않아요'); later(900, () => { cur = -1; draw(); }); } }); };
      const draw = () => { const k = S.st.k >= 0 ? S.st.k : cur; N.forEach((g, i) => { if (i === k) return at(g, X0, Y0); const [x, y] = home(i), r = L.KEY.rot[i], s = r ? -1 : 1; at(g, x - s * mid * K, y - s * 6 * K, ` rotate(${r}deg) scale(${K})`); }); pins.forEach((p, i) => { const t = k < 0 ? 0 : L.KEY.keys[k][i], n = L.KEY.pin[i], top = Y0 - t * U - n * U; at(p.querySelector('.p'), 0, top); p.querySelector('.c').setAttribute('fill', k >= 0 && t + n === 5 ? '#7fd0a0' : k >= 0 ? '#ff8a78' : '#e9eef2'); }); };
      return draw;
    },
    done: s => s.k === L.KEY.answer, steps: () => [{ k: L.KEY.answer }],
  });
}

// 사진 다섯 장 -------------------------------------------------
{
  const kid = (x, h, c, hair) => `<g transform="translate(${x} 168)">${cut(`M-9 0l2-${h * .55}h14l2 ${h * .55}z`, c, 0, 2.4)}<circle cy="${-h * .55 - 8}" r="9" fill="#f7cdb0" stroke="#5a3320" stroke-width="2"/><path d="M-9 ${-h * .55 - 8}a9 9 0 0 1 18 0q-9-6-18 0z" fill="${hair}"/></g>`;
  const pic = i => { const y = [30, 48, 68, 0, 0][i], done = i > 1; return `<path d="M0 0h100v178H0z" fill="#cfd8c8"/><path d="M0 0h100v104H0z" fill="#e9dcb8"/><path d="M0 108q26-12 52-4t48-6v80H0z" fill="#9fae84"/>
    <g transform="translate(52 0)">${i === 0 ? cut('M-15 116l3-36h24l3 36z', '#fffaf0', 0, 2.4) : i === 1 ? cut('M-15 116l5-66h20l5 66z', '#fffaf0', 0, 2.4) : `${cut('M-15 116l6-78H9l6 78z', '#fffaf0', 0, 2.4)}${i > 2 ? '<path d="M-10.6 58h21.2l1.5 16h-24.2zM-13 88h26l1 13h-28z" fill="#d2452f"/>' : ''}${cut('M-9 38v-14H9v14zM-12 24L0 10l12 14z', i > 2 ? '#d2452f' : '#8f9ca6', 0, 2.4)}`}${done ? '' : `<path d="M-22 118V${i ? 44 : 74}M22 118V${i ? 44 : 74}M-22 ${i ? 52 : 80}h44M-22 98h44${i ? 'M-22 74h44' : ''}" stroke="#8a5a34" stroke-width="3.4"/>`}</g>
    <g transform="translate(16 130)">${y ? `<path d="M0 0v${-y * .6}" stroke="#5a3a20" stroke-width="${4 + i * 1.5}"/>${el(0, -y * .75, 7 + i * 3, y * .42, '#5f8f5a', 0, 2.4)}` : `${cut('M-9 0v-13q9-5 18 0V0z', '#b98a5a', 0, 2.4)}<ellipse cy="-14" rx="9" ry="3.6" fill="#ecd0a0" stroke="#5a3a20" stroke-width="2"/>${i === 4 ? '<path d="M2-15v-13M2-22q-8-1-9-8 8 0 9 8M2-26q7-2 7-9-7 1-7 9" fill="#6cbf6a" stroke="#2a6a40" stroke-width="2"/>' : ''}`}</g>
    ${i > 1 ? `<g transform="translate(84 116)">${cut('M-12 0v-18h24V0z', '#e8c98a', 0, 2.4)}${cut('M-15-17L0-31l15 14z', '#a8553a', 0, 2.4)}</g>` : ''}${i === 4 ? `<g transform="translate(62 124)">${cut('M-9 0v-13H9V0z', '#c9d8e0', 0, 2.2)}${cut('M-12-12L0-23l12 11z', '#5b6f98', 0, 2.2)}</g>` : ''}
    ${kid(40, 32 + i * 6, '#c9705a', '#6b4a34')}${kid(62, 48 + i * 4, '#5f7fa8', '#2c2430')}<path d="M0 0h100v178H0z" fill="#b98a4a" opacity=".16"/>`; };
  put({
    id: 'photo', name: '사진 다섯 장', lv: 1, who: '노을', say: '누나랑 해마다 한 장씩 찍었단다. 뒤집어 두었더니 차례가 섞여 버렸구나.', color: '#d8c09a', motif: '별', check: 1,
    text: '찍은 차례대로 왼쪽부터 놓으세요. 사진을 끌거나, 두 장을 차례로 누르면 자리가 바뀌어요.',
    hints: ['등대가 지어지는 모습부터 보세요. 다 지은 다음에야 색을 칠했겠죠.', '나무가 없는 사진이 맨 처음은 아니에요. 그루터기는 큰 나무를 벤 자리예요.', '그루터기에 새싹이 나고 집이 두 채인 사진이 맨 마지막이에요.'],
    clue: '사진 속 누나의 이름은 새벽. 노을 할아버지보다 먼저 이 섬의 등대지기였다.', why: '등대가 올라가고, 색을 칠하고, 나무를 베고, 새싹이 나요. 두 아이의 키도 해마다 자랐어요.',
    fresh: () => ({ p: [...L.PHOTO.start], sel: -1 }),
    mount(b, S, api) {
      add(b, table('felt', '#4a8f7a', 5) + panel(26, 168, 548, 268, 20, .35) + `<path d="M34 190h532" stroke="#e9dcb8" stroke-width="4"/>` + W(74, 474, 20, '← 처음') + W(520, 474, 20, '마지막'));
      const pos = grid(5, k => [84 + k * 108, 300]);
      return seats(b, S, api, { pos, label: ['가', '나', '다', '라', '마'].map(v => `사진 ${v}`), near: 90, ring: (x, y) => `<path d="${rr(x - 58, y - 108, 116, 216, 10)}" fill="#ffe27a"/>`, art: grid(5, i => `<g transform="translate(-52 -100)">${cut('M0 0h104v200H0z', '#fffaf0', 5, 3)}<svg x="6" y="8" width="92" height="164" viewBox="0 0 100 178">${pic(i)}</svg></g><path d="M-9-116h18v26h-18z" fill="#c98a50" stroke="#5a2c18" stroke-width="2.4"/>`) });
    },
    done: s => s.p + '' === '0,1,2,3,4', no: s => s.p[0] > 2 ? '맨 처음 사진부터 다시 보세요. 등대가 벌써 다 지어졌어요' : `앞에서 ${s.p.findIndex((v, i) => v !== i) + 1}번째부터 차례가 달라요`,
    steps: () => [[0, 4, 2, 3, 1], [0, 1, 2, 3, 4]].map(p => ({ p, sel: -1 })),
  });
}

// 찢어진 달력 --------------------------------------------------
{
  const U = 70, V = 66, X = 55, Y = 166, xy = d => { const [c, r] = L.calAt(d); return [X + (c + .5) * U, Y + (r + .5) * V]; };
  put({
    id: 'cal', name: '아홉 날의 합', lv: 2, who: '은초', say: '서른한 해 전 달력이야. 노을이가 쇠틀을 대고 그 안의 날짜를 모두 더해 적어 두었구나.', color: '#e6b8a0', motif: '별', check: 1,
    text: '쇠틀을 끌어 달력에 대세요. 틀 안 아홉 날짜의 합이 꼭 153이 되는 자리를 찾으면 돼요.',
    hints: ['틀 안 날짜를 정말 다 더해야 할까요? 가운데 날짜와 나머지를 견주어 보세요.', '가운데를 사이에 두고 마주 보는 두 날짜를 더하면 언제나 가운데의 두 배예요.', '아홉 날의 합은 가운데 날짜의 아홉 배예요. 153을 9로 나누어 보세요.'],
    clue: '틀 한가운데 날짜에 고래가 그려져 있었다. 그 밤 뒤로 새벽 할머니를 본 사람이 없다.', why: '왼쪽과 오른쪽, 위와 아래가 서로 모자라고 남는 만큼을 채워 주니 합은 늘 가운데의 아홉 배예요. 153 ÷ 9 = 17이에요.',
    fresh: () => ({ c: 10 }),
    mount(b, S, api) {
      add(b, table('wood', '#a5566a', 2) + cut('M34 48h532v486q-19 -14-38 2q-19 14-38 -2q-19 -14-38 4q-19 14-38 -4q-19 -14-38 2q-19 14-38 -2q-19 -14-38 4q-19 14-38 -4q-19 -14-38 2q-19 14-38 -2q-19 -14-38 4q-19 14-38 -4q-19 -14-38 2q-19 14-38 -2z', '#fffaf0', 8, 3) + `<path d="M34 48h532v56H34z" fill="#c9443a"/><path d="M34 100h532" stroke="#7d1524" stroke-width="4"/>${grid(8, i => `<circle cx="${68 + i * 66}" cy="54" r="8" fill="#5a1420"/><path d="M${68 + i * 66} 32v24" stroke="#dfe6ea" stroke-width="7" stroke-linecap="round"/>`).join('')}${T(300, 90, 26, '서른한 해 전 그 달', '#fff4d8')}` + [...'일월화수목금토'].map((t, i) => T(X + (i + .5) * U, 146, 22, t, i ? '#5b6f80' : '#d8392b')).join('') + grid(30, i => { const [x, y] = xy(i + 1); return `<path d="${rr(x - 31, y - 29, 62, 58, 9)}" fill="#e9dcc0" opacity=".45"/>${T(x, y + 11, 30, i + 1, L.calAt(i + 1)[0] ? C.ink : '#d8392b')}`; }).join(''));
      const hit = add(b, grid(30, i => { const [x, y] = xy(i + 1); return `<rect x="${x - U / 2}" y="${y - V / 2}" width="${U}" height="${V}" fill="transparent"/>`; }).join(''));
      const fr = add(b, `<path d="${rr(-U * 1.5 - 9, -V * 1.5 - 9, U * 3 + 18, V * 3 + 18, 14)}" fill="#ffe27a" opacity=".3"/><path d="${rr(-U * 1.5 - 4, -V * 1.5 - 4, U * 3 + 8, V * 3 + 8, 10)}" fill="none" stroke="#04121c" stroke-width="16" opacity=".3" transform="translate(3 7)"/><path d="${rr(-U * 1.5 - 4, -V * 1.5 - 4, U * 3 + 8, V * 3 + 8, 10)}" fill="none" stroke="#5a3208" stroke-width="17"/><path d="${rr(-U * 1.5 - 4, -V * 1.5 - 4, U * 3 + 8, V * 3 + 8, 10)}" fill="none" stroke="url(#brass)" stroke-width="12"/>`); fr.classList.add('mv');
      const best = p => grid(30, i => i + 1).filter(L.calFits).reduce((a, d) => { const f = k => { const [x, y] = xy(k); return Math.hypot(x - p[0], y - p[1]); }; return f(d) < f(a) ? d : a; }, 10), go = d => { if (d !== S.st.c) { S.st.c = d; sfx('put'); api.save(); } draw(); }; let o;
      hand(fr, { down: () => { o = xy(S.st.c); sfx('pick'); }, move: (p, s) => at(fr, o[0] + p[0] - s[0], o[1] + p[1] - s[1]), up: (p, s) => p ? go(best([o[0] + p[0] - s[0], o[1] + p[1] - s[1]])) : draw(), tap: p => go(best(p)) }); hand(hit, { tap: p => go(best(p)) }); arrows(fr, ([x, y]) => { const d = S.st.c + x + 7 * y; if (L.calFits(d)) go(d); }, '쇠틀.');
      const draw = () => at(fr, ...xy(S.st.c)); return draw;
    },
    done: s => s.c === L.CAL.answer, no: s => `이 자리는 다 더하면 ${s.c * 9}이에요. ${s.c * 9 > 153 ? '너무 커요' : '모자라요'}`,
    steps: () => [{ c: 16 }, { c: 17 }],
  });
}

// 우표 떼기 ----------------------------------------------------
{
  const U = 92, X = 70, Y = 34, col = { 10: '#9fc9dc', 20: '#b9dba8', 30: '#f3c48a', 40: '#d8b6e4', 13: '#f2a5a0', 14: '#f5dd84', 26: '#8fd0c4', 27: '#e6a8c8' }, art = { 10: shellPic(.6), 20: anchorPic(.6), 30: starPic(.62), 40: towerPic(.76), 13: `<g transform="translate(2 0)">${fish('#ef6a4a', .72)}</g>`, 14: shellPic(.6, '#fff0c0'), 26: `<g transform="translate(2 0)">${fish('#4f86bd', .72)}</g>`, 27: starPic(.62, '#ff9a8a') };
  const c = i => [X + (i % 5 + .5) * U, Y + ((i / 5 | 0) + .5) * U], edge = `M-42-42${'q7 5 14 0'.repeat(6)}${'q-5 7 0 14'.repeat(6)}${'q-7-5-14 0'.repeat(6)}${'q5-7 0-14'.repeat(6)}z`;
  put({
    id: 'stamp', name: '우표 다섯 장', lv: 2, who: '여울', say: '옛날 편지 값은 139원이었대요. 우표는 이어진 채로 한 번에 떼어야 해요.', color: '#a8d0c0', motif: '조개',
    text: '서로 변이 붙은 우표 다섯 장을 골라 꼭 139원을 만드세요. 우표를 누르거나 끌어서 고르고, 다시 누르면 빠져요.',
    hints: ['대부분의 우표는 끝자리가 0이에요. 그런데 만들 값의 끝자리는 9예요.', '끝자리가 0이 아닌 우표는 13, 14, 26, 27이에요. 어떤 것들을 더해야 끝자리가 9가 될까요?', '13과 26을 하나씩 넣고 나머지 셋은 끝자리 0인 우표로 고르세요. 왼쪽 아래의 26과 맨 아랫줄의 13이에요.'],
    clue: '바랜 편지에 붙은 우표는 139원. 섬 밖으로 나가지 않고 등대에만 가는 편지 값이었다.', why: '끝자리만 보면 13과 26이 하나씩 꼭 있어야 해요. 그 둘을 잇는 다섯 장 가운데 합이 139인 것은 하나뿐이에요.',
    fresh: () => ({ s: [] }),
    mount(b, S, api) {
      add(b, table('felt', '#2f6f8c', 4)); const N = grid(25, i => { const v = L.STAMP.g[i], g = add(b, `<path class="r" d="${rr(-46, -46, 92, 92, 12)}" fill="#ffe27a"/><path d="${edge}" fill="#04121c" opacity=".3" transform="translate(2 5)"/><path d="${edge}" fill="#fffdf6" stroke="#8a7a5a" stroke-width="1.6"/><rect x="-34" y="-34" width="68" height="68" fill="${col[v]}" stroke="${dark(col[v], .4)}" stroke-width="2"/><g transform="translate(-6 -8)">${art[v]}</g>${W(14, 30, 25, v)}`); g.classList.add('mv'); nogrip(g); return g; });
      const hit = add(b, `<rect x="${X}" y="${Y}" width="${U * 5}" height="${U * 5}" fill="transparent"/>`), cell = p => { const x = Math.floor((p[0] - X) / U), y = Math.floor((p[1] - Y) / U); return x >= 0 && y >= 0 && x < 5 && y < 5 ? y * 5 + x : -1; }; let last;
      const pick = i => { const s = S.st.s; if (s.length >= 5) { sfx('no'); return api.say('다섯 장까지만 떼요. 고른 우표를 다시 누르면 빠져요'); } s.push(i); sfx('put'); draw(); api.save(); if (s.length === 5 && !L.stampDone(s)) api.say(!L.joined(s) ? '다섯 장이 모두 이어져 있어야 해요' : L.stampSum(s) > 139 ? '139원보다 많아요' : '139원이 안 돼요'); };
      hand(hit, { down: p => { last = cell(p); }, move: p => { const i = cell(p); for (const k of [last, i]) if (k >= 0 && !S.st.s.includes(k) && S.st.s.length < 5) pick(k); last = i; }, up: () => { }, tap: () => { if (last < 0) return; const s = S.st.s, k = s.indexOf(last); if (k >= 0) { s.splice(k, 1); sfx('tap'); draw(); api.save(); } else pick(last); } });
      N.forEach((g, i) => key(g, `${L.STAMP.g[i]}원 우표 ${(i / 5 | 0) + 1}째 줄 ${i % 5 + 1}째`, () => { last = i; const k = S.st.s.indexOf(i); if (k >= 0) { S.st.s.splice(k, 1); draw(); api.save(); } else pick(i); }));
      const t = add(b, ''), draw = () => { N.forEach((g, i) => { const on = S.st.s.includes(i), [x, y] = c(i); at(g, x, y, on ? ' scale(1.06)' : ''); g.querySelector('.r').style.opacity = on ? 1 : 0; }); t.innerHTML = W(300, 548, 26, `${S.st.s.length} / 5장 · ${L.stampSum(S.st.s)}원`, '#ffe27a'); };
      return draw;
    },
    done: s => L.stampDone(s.s), steps: () => grid(5, i => ({ s: L.STAMP.sol.slice(0, i + 1) })),
  });
}

// 돌림 암호판 --------------------------------------------------
{
  const O = [300, 218], ring = (r0, r1, f, n, chars, off, size, c) => `<circle r="${r1}" fill="${f}" stroke="#4a2806" stroke-width="3"/><circle r="${r1}" fill="url(#shade)" opacity=".7"/>${grid(n, i => `<path d="M0 ${-r0}V${-r1}" transform="rotate(${(i + .5) * 360 / n})" stroke="#4a2806" stroke-width="1.6" opacity=".55"/>`).join('')}${[...chars].map((t, i) => `<g transform="rotate(${i * 360 / n}) translate(0 ${-(r0 + r1) / 2})">${T(0, size * .36, size, t, c)}</g>`).join('')}`;
  put({
    id: 'cipher', name: '돌림 암호판', lv: 2, who: '끼루', say: '끼룩! 봉투 뒷면 글자가 이상해. 노을 할아버지랑 누나가 쓰던 비밀 글씨래.', color: '#c4a0dc', motif: '열쇠', check: 1,
    text: '바깥 판의 글자를 바로 안쪽 판의 글자로 바꿔 읽어요. 자음 판과 모음 판을 저마다 돌려, 아래 글이 우리말로 읽히게 하세요.',
    hints: ['자음과 모음은 돌린 칸 수가 달라요. 한 판씩 따로 맞춰 보세요.', '둘째 글자와 마지막 글자의 자음은 짐작하기 쉬워요. 받침 없는 끝 글자가 ‘이’라면 자음은 ㅇ이에요.', '자음 판은 ㅋ 안쪽에 ㅂ이, 모음 판은 ㅕ 안쪽에 ㅏ가 오게 돌리세요.'],
    clue: '봉투 뒷면의 비밀 글씨는 “바다로 간 누이”라고 읽는다.', why: '자음은 다섯 칸, 모음은 세 칸씩 밀려 있었어요. 두 판을 따로 맞추면 따져 볼 것이 훨씬 줄어요.',
    fresh: () => ({ a: 0, b: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#6a5aa0', 4) + `<g transform="translate(${O})"><circle r="196" cy="8" fill="#04121c" opacity=".4"/>${ring(152, 192, '#e9c46a', 14, L.CHO, 0, 27, '#4a1c08')}</g>`);
      const mk = (r0, r1, f, n, ch, sz, c, lab, k, sign) => { const g = add(b, `<g class="mv q">${ring(r0, r1, f, n, ch, 0, sz, c)}</g>`), q = g.querySelector('.q'); at(g, ...O); const step = 360 / n; let turn = S.st[k], a0, t0; const ang = p => Math.atan2(p[1] - O[1], p[0] - O[0]) * 180 / Math.PI, set = v => { turn = v; const m = (Math.round(v) % n + n) % n; if (S.st[k] !== m) { S.st[k] = m; sfx('tap'); text(); } };
        hand(g, { down: p => { a0 = ang(p); t0 = turn; }, move: p => { let d = ang(p) - a0; d = (d % 360 + 540) % 360 - 180; q.style.transition = 'none'; set(t0 + d / step); at(q, 0, 0, ` rotate(${turn * step}deg)`); }, up: () => { q.style.transition = ''; turn = Math.round(turn); draw(); api.save(); }, tap: () => { set(turn + 1); draw(); api.save(); } }); key(g, lab, () => { set(turn + 1); draw(); api.save(); });
        return () => { if (((Math.round(turn) % n) + n) % n !== S.st[k]) turn = S.st[k]; at(q, 0, 0, ` rotate(${turn * step}deg)`); }; };
      const d1 = mk(112, 152, '#f7e3b4', 14, L.CHO, 25, '#8c1f3a', '자음 판 한 칸 돌리기', 'a');
      nogrip(add(b, `<g transform="translate(${O})">${ring(76, 112, '#7fb8b0', 10, L.JUNG, 0, 25, '#0f3436')}</g>`));
      const d2 = mk(38, 76, '#d8f0ea', 10, L.JUNG, 24, '#8c1f3a', '모음 판 한 칸 돌리기', 'b');
      nogrip(add(b, `<g transform="translate(${O})">${ball(0, 0, 36, '#d9a441', 2)}${shine(-10, -14, 12, 5, -36, .8)}</g>${paper(46, 432, 508, 58, '#e9d2a0')}${T(300, 473, 36, L.CODED, '#5a2c10')}<path d="${rr(46, 500, 508, 64, 12)}" fill="#0b1230" opacity=".6"/>`));
      const t = nogrip(add(b, '')), text = () => { t.innerHTML = W(300, 545, 38, L.shift(L.CODED, -S.st.a, -S.st.b), '#ffe27a'); }, draw = () => { d1(); d2(); text(); };
      return draw;
    },
    done: s => s.a === L.CIPHER.a && s.b === L.CIPHER.b, no: s => s.a === L.CIPHER.a ? '자음은 맞는 것 같아요. 모음 판을 더 돌려 보세요' : s.b === L.CIPHER.b ? '모음은 맞는 것 같아요. 자음 판을 더 돌려 보세요' : '아직 우리말로 안 읽혀요',
    steps: () => [...grid(5, i => ({ a: i + 1, b: 0 })), ...grid(3, i => ({ a: 5, b: i + 1 }))],
  });
}

// 당기면 풀리는 끈 ---------------------------------------------
{
  const pos = [[44, 60], [316, 60], [44, 318], [316, 318]], col = ['#f0a860', '#7fc0e0', '#f3cf6a', '#e79ab0'], dd = q => 'M' + q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  const art = (r, f) => { const q = L.ropeCurve(r.P), c = L.ropeCross(q); let s = cord(dd(q), 13, f, '#3a1c0c') + `<path d="${dd(q)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".5"/>`; c.forEach((k, n) => { const t = r.m >> n & 1 ? k.j : k.i, i = Math.floor(t), w = q.slice(Math.max(0, i - 3), i + 6); let l = 0; const cut1 = w.filter(p => Math.hypot(p[0] - k.p[0], p[1] - k.p[1]) < 17), e = cut1.length > 1 ? cut1 : w; s += `<path d="${dd(e)}" fill="none" stroke="#3a1c0c" stroke-width="21" stroke-linecap="butt"/><path d="${dd(e)}" fill="none" stroke="${f}" stroke-width="13.4" stroke-linecap="round"/><path d="${dd(e)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".5"/>`; }); return s; };
  const tight = f => `<g transform="translate(120 100)">${cord('M-116 0H116', 13, f, '#3a1c0c')}${cord('M-20 8q-6-26 14-26t16 26q-4 18-20 14t-6-24', 13, f, '#3a1c0c')}</g>`;
  put({
    id: 'knot', name: '당기면 풀리는 끈', lv: 2, who: '덕배', say: '양 끝을 당기면 셋은 매듭이 져 버리오. 하나만 스르르 풀린다던데.', color: '#e8b088', motif: '물결', check: 1,
    text: '끈의 양 끝을 잡아당겼을 때 매듭 없이 곧게 펴지는 끈은 하나뿐이에요. 어디가 위로 지나는지 잘 보고 고르세요.',
    hints: ['끈이 지나는 모양보다, 만날 때마다 위로 가는지 아래로 가는지가 중요해요.', '왼쪽 끝에서 손가락으로 따라가며 위, 아래를 말해 보세요. 위와 아래가 꼬박꼬박 번갈아 나오면 매듭이 져요.', '하늘색 끈과 노란 끈은 지나는 길이 똑같아요. 위아래가 번갈지 않는 쪽을 고르세요.'],
    clue: '새벽 할머니의 매듭은 한 번 당기면 풀린다. 급히 배를 띄울 때 쓰는 매듭이다.', why: '위와 아래가 끝까지 번갈아 나오는 끈은 꼭 묶여요. 같은 길로 지나도 노란 끈만은 걸리는 데 없이 빠져나와요.',
    fresh: () => ({ k: -1 }),
    mount(b, S, api) {
      add(b, table('wood', '#3f7f8e', 9)); const N = L.ROPES.map((r, i) => { const g = add(b, `<path class="r" d="${rr(-8, -26, 256, 246, 20)}" fill="#ffe27a"/><path d="${rr(0, -18, 240, 230, 16)}" fill="#123440" stroke="#0b1230" stroke-width="3"/><g class="z">${art(r, col[i])}</g>${[4, 236].map((x, k) => { const p = k ? r.P.at(-1) : r.P[0]; return ball(x, p[1], 11, '#ef4b3a', 2); }).join('')}`); at(g, ...pos[i]); press(g, `끈 ${i + 1}`, () => { S.st.k = i; sfx('tap'); draw(); api.save(); }); return g; });
      const draw = () => N.forEach((g, i) => g.querySelector('.r').style.opacity = S.st.k === i ? 1 : 0);
      api.tight = k => { const z = N[k].querySelector('.z'); z.innerHTML = tight(col[k]); later(1500, () => { z.innerHTML = art(L.ROPES[k], col[k]); }); };
      api.fin = () => { const k = L.ropeAnswer, z = N[k].querySelector('.z'), q = L.ropeCurve(L.ROPES[k].P); run(1000, t => { z.innerHTML = cord(dd(q.map((p, i) => [lerp(p[0], 4 + 232 * i / (q.length - 1), t), lerp(p[1], lerp(q[0][1], q.at(-1)[1], i / (q.length - 1)), t)])), 13, col[k], '#3a1c0c'); }); return 1100; };
      return draw;
    },
    done: s => s.k === L.ropeAnswer, no: (s, api) => { if (s.k < 0) return '당겨 볼 끈을 골라 주세요'; api.tight(s.k); return '당겨 보니 매듭이 꽉 졌어요'; },
    steps: () => [{ k: L.ropeAnswer }],
  });
}

// 돌아간 사진 --------------------------------------------------
{
  const young = t => t.replace(/#(d5dee6|c3ced8|e6edf2|8fa0ae|a9b6c0|eef2f4|f4f7f8|e4eaec)/g, (_, c) => ({ d5dee6: '#54382a', c3ced8: '#5f4232', e6edf2: '#6d4c38', '8fa0ae': '#38241a' })[c] || '#5a3d2c'); // 서른한 해 전 얼굴
  const U = 158, O = 63, sc = `<path d="M0 0h474v474H0z" fill="#f0d49a"/><circle cx="96" cy="104" r="46" fill="#fff4cc"/><path d="M0 206q120-40 240-8t234-26v80H0z" fill="#7fa8a0"/><path d="M0 236h474v110H0z" fill="#5f98a4"/><path d="M20 262q24-10 48 0t48 0M210 280q24-10 48 0t48 0M60 316q24-10 48 0t48 0" stroke="#d8f0ea" stroke-width="5" fill="none"/><path d="M0 474V350q140-44 300-20 110 10 174-30v174z" fill="#9aa860"/><g transform="translate(364 330)">${cut('M-52 0l22-214h60L52 0z', '#fffaf0', 0, 5)}<path d="M-38-140h76l6 48h-88zM-48-44h96l5 38h-106z" fill="#d2452f"/>${cut('M-34-214v-44h68v44zM-44-256L0-306l44 50z', '#d2452f', 0, 5)}<circle cy="-236" r="13" fill="#ffe27a"/></g><g transform="translate(92 268) scale(.95)">${young(WHO.새벽())}</g><g transform="translate(196 296) scale(.86)">${young(WHO.노을())}</g><path d="M0 0h474v474H0z" fill="#a8642a" opacity=".22"/>`;
  put({
    id: 'twist', name: '돌아간 사진', lv: 2, who: '노을', say: '벽에 걸어 둔 큰 사진이 조각조각 돌아가 버렸구나. 누나 얼굴이 어디 갔지?', color: '#e0b48a', motif: '별',
    text: '놋쇠 손잡이를 누르면 둘레의 네 조각이 시계 방향으로 한 칸씩 자리를 바꿔요. 사진을 제자리로 돌리세요.',
    hints: ['등대는 오른쪽, 해는 왼쪽 위에 있어야 해요. 어느 조각이 어디로 가야 하는지 먼저 정하세요.', '한 손잡이를 네 번 누르면 처음으로 돌아와요. 세 번 누르면 거꾸로 한 번 돌린 것과 같아요.', '네 번이면 돼요. 막히면 처음부터 다시 하고, 풀이 보기로 한 번씩 따라가도 좋아요.'],
    clue: '큰 사진 뒷면에 노을 할아버지의 글씨가 있다. “누나는 말도 없이 떠났다.”', why: '겹치는 네 조각을 차례로 돌리면 어떤 조각이든 옮길 수 있어요. 돌린 차례를 거꾸로 밟으면 제자리예요.',
    fresh: () => ({ s: [...L.TWIST.start], n: 0 }),
    mount(b, S, api) {
      const c = i => [O + (i % 3 + .5) * U, O + ((i / 3 | 0) + .5) * U]; add(b, table('felt', '#b5493a') + `<symbol id="twp" viewBox="0 0 474 474">${sc}</symbol>` + cut(rr(O - 22, O - 22, U * 3 + 44, U * 3 + 44, 16), '#b9804a', 9, 4) + `<path d="M${O} ${O}h${U * 3}v${U * 3}H${O}z" fill="#2c140a"/>`);
      const N = grid(9, i => { const g = add(b, `<svg x="${-U / 2}" y="${-U / 2}" width="${U}" height="${U}" viewBox="${i % 3 * 158} ${(i / 3 | 0) * 158} 158 158"><use href="#twp" width="474" height="474"/></svg><path d="M${-U / 2 + 1.5} ${-U / 2 + 1.5}h${U - 3}v${U - 3}h${3 - U}z" fill="none" stroke="#fff6e0" stroke-width="3"/>`); g.classList.add('mv'); return nogrip(g); });
      grid(4, k => { const g = add(b, `<circle r="40" fill="transparent"/>${ball(0, 0, 29, '#d9a441', 6)}<circle r="29" fill="url(#brass)" stroke="#4a2806" stroke-width="3"/><path d="M-12 6a14 14 0 1 1 11 8" fill="none" stroke="#5a2408" stroke-width="5" stroke-linecap="round"/><path d="M4 7l-7 7 8 7z" fill="#5a2408" transform="rotate(12)"/>`); at(g, O + (k % 2 + 1) * U, O + ((k >> 1) + 1) * U); press(g, `${['왼쪽 위', '오른쪽 위', '왼쪽 아래', '오른쪽 아래'][k]} 손잡이`, () => { S.st = { s: L.twist(S.st.s, k), n: S.st.n + 1 }; sfx('slide'); draw(); api.save(); }); return g; });
      const t = add(b, ''), draw = () => { S.st.s.forEach((v, i) => at(N[v], ...c(i))); t.innerHTML = W(300, 38, 18, `${S.st.n}번 돌림`); };
      return draw;
    },
    done: s => s.s + '' === '0,1,2,3,4,5,6,7,8', steps: () => L.bfs(L.TWIST.start, s => grid(4, k => L.twist(s, k)), s => s + '' === '0,1,2,3,4,5,6,7,8').map((s, n) => ({ s, n })),
  });
}

// 소포 끈 ------------------------------------------------------
{
  const U = 126, O = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]].map(([x, y]) => [48 + x * U, 62 + y * U]), sd = [[.5, 0], [1, .5], [.5, 1], [0, .5]], col = ['#e8b878', '#d9a05a', '#efc68c', '#d9a05a', '#e2ae6c', '#cf9650'];
  // 접힌 각도 a에서 면 f의 점 (u, v). 앞면이 밑바탕이고 나머지는 뒤로 접힌다
  const pt = (f, u, v, a) => { const c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(2 * a), s2 = Math.sin(2 * a); return [[u, -(1 - v) * c, -(1 - v) * s], [-(1 - u) * c, v, -(1 - u) * s], [u, v, 0], [1 + u * c, v, -u * s], [1 + c + u * c2, v, -s - u * s2], [u, 1 + v * c, -v * s]][f]; };
  const cube = (r, a, yaw, pit, z, cx, cy) => { const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), pr = ([x, y, q]) => { x -= .5; y -= .5; q += .5 * Math.sin(a); const X = x * cy_ + q * sy, Z = -x * sy + q * cy_, Y = y * cp - Z * sp, D = y * sp + Z * cp; return [cx + X * z, cy + Y * z, D]; }; return grid(6, f => { const P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => pr(pt(f, u, v, a))), n = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]), e = L.ends(L.PARCEL.type[f], r[f]).map(k => pr(pt(f, ...sd[k], a))), m = pr(pt(f, .5, .5, a)); return { d: P.reduce((s, p) => s + p[2], 0), h: `<path d="M${P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}z" fill="${n > 0 ? col[f] : '#a87a44'}" stroke="#4a2414" stroke-width="3" stroke-linejoin="round"/>${n > 0 ? `<path d="M${e[0].slice(0, 2)}L${m.slice(0, 2)}L${e[1].slice(0, 2)}" fill="none" stroke="#7d1524" stroke-width="${z * .15}" stroke-linejoin="round"/><path d="M${e[0].slice(0, 2)}L${m.slice(0, 2)}L${e[1].slice(0, 2)}" fill="none" stroke="#ef4b3a" stroke-width="${z * .1}" stroke-linejoin="round"/>` : ''}` }; }).sort((p, q) => p.d - q.d).map(p => p.h).join(''); };
  put({
    id: 'parcel', name: '소포 끈', lv: 3, who: '보름', say: '소포 상자를 납작하게 펼쳤더니 빨간 끈이 어떻게 둘러 있었는지 모르겠어요.', color: '#f0a07a', motif: '빵',
    text: '펼친 상자의 면을 누르면 끈이 돌아가요. 상자를 접었을 때 끈 한 줄이 여섯 면을 모두 지나 한 바퀴로 이어지게 맞추세요. 오른쪽 아래 상자는 끌어서 돌려 볼 수 있어요.',
    hints: ['접으면 맨 왼쪽 면과 맨 오른쪽 면이 서로 붙어요. 떨어져 보이는 변끼리도 짝이 있어요.', '윗면의 왼쪽 변은 맨 왼쪽 면의 윗변과 붙어요. 윗면의 오른쪽 변은 셋째 면의 윗변과 붙고요.', '맨 왼쪽 면의 끈은 가로나 세로로 곧아요. 세로로 놓고 윗면과 아랫면으로 이어 보세요.'],
    clue: '소포 속에는 새 등잔 심지가 들어 있었다. 보낸 사람은 새벽, 받는 사람은 동생 노을.', why: '펼친 그림에서 떨어진 변도 접으면 만나요. 만나는 변마다 끈이 양쪽에 다 있거나 다 없어야 이어져요.',
    fresh: () => ({ r: [...L.PARCEL.start] }),
    mount(b, S, api) {
      add(b, table('wood', '#c08048', 14)); const turn = [...S.st.r];
      const N = O.map(([x, y], f) => { const g = add(b, `${cut(`M1 1h${U - 2}v${U - 2}H1z`, col[f], 5, 4)}<g class="mv q"><path d="${L.PARCEL.type[f] === 's' ? `M0 ${-U / 2}V${U / 2}` : `M0 ${-U / 2}V0H${U / 2}`}" fill="none" stroke="#7d1524" stroke-width="26" stroke-linejoin="round"/><path d="${L.PARCEL.type[f] === 's' ? `M0 ${-U / 2}V${U / 2}` : `M0 ${-U / 2}V0H${U / 2}`}" fill="none" stroke="#ef4b3a" stroke-width="18" stroke-linejoin="round"/><path d="${L.PARCEL.type[f] === 's' ? `M-4 ${-U / 2}V${U / 2}` : `M-4 ${-U / 2}V4H${U / 2}`}" fill="none" stroke="#ffb7a4" stroke-width="3" opacity=".8"/></g>`); at(g, x, y); at(g.querySelector('.q'), U / 2, U / 2); press(g, `${['윗면', '왼쪽 면', '앞면', '오른쪽 면', '뒷면', '아랫면'][f]} 끈 돌리기`, () => { S.st.r[f] = (S.st.r[f] + 1) % 4; turn[f]++; sfx('tap'); draw(); api.save(); }); return g; });
      let yaw = -.6; const box = add(b, `<circle cx="434" cy="440" r="104" fill="#0b1230" opacity=".34"/><g class="c"></g>`), sh = () => { box.querySelector('.c').innerHTML = cube(S.st.r, Math.PI / 2, yaw, -.5, 104, 434, 440); }; let y0; hand(box, { down: () => { y0 = yaw; }, move: (p, s) => { yaw = y0 + (p[0] - s[0]) / 70; sh(); }, up: () => { }, tap: () => { const a = yaw; run(500, t => { yaw = a + t * Math.PI / 2; sh(); }); } });
      const draw = () => { N.forEach((g, f) => { if (turn[f] % 4 !== S.st.r[f]) turn[f] = S.st.r[f]; at(g.querySelector('.q'), U / 2, U / 2, ` rotate(${turn[f] * 90}deg)`); }); sh(); };
      api.fin = () => { const r = [...S.st.r]; N.forEach(g => g.remove()); box.remove(); const g = add(b, ''); run(1500, t => { const k = Math.min(1, t * 1.25); g.innerHTML = cube(r, k * Math.PI / 2, -.6 * k, -.5 * k, lerp(U, 210, k), lerp(48 + U * 1.5, 300, k), lerp(62 + U * 1.5, 300, k)); }); return 1700; };
      return draw;
    },
    done: s => L.parcelDone(s.r), steps: s => { const o = [], r = [...s.r]; for (let i = 0; i < 6; i++) { const n = L.PARCEL.type[i] === 's' ? 2 : 4; while (r[i] % n !== L.PARCEL.sol[i] % n) { r[i] = (r[i] + 1) % 4; o.push({ r: [...r] }); } } return o; },
  });
}

// 우편 자루 밀기 -----------------------------------------------
{
  const U = 82, X = -28, Y = 14, xy = p => [X + (p % 8 + .5) * U, Y + ((p >> 3) + .5) * U], M = L.PUSH.map;
  put({
    id: 'push', name: '우편 자루 밀기', lv: 3, who: '여울', say: '옛 우체국 창고예요. 자루가 너무 무거워서 당기지는 못하고 밀 수만 있어요!', color: '#c8b088', motif: '열쇠',
    text: '갈 쪽으로 끌거나 옆 칸을 눌러 여울이를 움직이세요. 자루 세 개를 노란 자리로 하나씩 밀어 넣으면 돼요. 자루 두 개를 한꺼번에 밀 수는 없어요.',
    hints: ['구석에 박힌 자루는 다시 꺼낼 수 없어요. 밀기 전에 반대쪽에 설 자리가 있는지 보세요.', '맨 위쪽 노란 자리는 막다른 곳이에요. 거기 들어갈 자루를 어느 쪽에서 밀지 먼저 정하세요.', '막히면 되돌리기를 쓰세요. 여덟 번 밀면 다 들어가요.'],
    clue: '자루 밑에서 옛 배달 장부가 나왔다. 서른한 해 전 그 편지 한 통만 배달했다는 표시가 없다.', why: '어느 자루를 어디로 보낼지 먼저 정하고, 돌아 나올 길이 막히지 않는 차례로 밀면 돼요.',
    fresh: () => ({ me: L.PUSH.me, box: [...L.PUSH.box], n: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#7a4a78', 5) + `<path d="M18 18h564v564H18z" fill="#3a2438" opacity=".55"/>` + grid(56, i => { const [x, y] = xy(i); if (M[i] === '#') return ''; return `<path d="M${x - U / 2} ${y - U / 2}h${U}v${U}h${-U}z" fill="${(i + (i >> 3)) % 2 ? '#d9b98a' : '#cfac7a'}"/>`; }).join('') + grid(56, i => { const [x, y] = xy(i); if (M[i] !== '#' || x < 18 || x > 582 || y > 582) return ''; const near = [1, -1, 8, -8, 7, 9, -7, -9].some(d => M[i + d] === ' '); return near ? cut(rr(x - U / 2 + 2, y - U / 2 + 2, U - 4, U - 4, 10), ['#8f7a98', '#7f6f90', '#978aa0'][i % 3], 4, 3) : ''; }).join('') + L.PUSH.goal.map(g => { const [x, y] = xy(g); return `<path d="${rr(x - 34, y - 34, 68, 68, 12)}" fill="#ffd55c" opacity=".55"/><path d="${rr(x - 34, y - 34, 68, 68, 12)}" fill="none" stroke="#b9862f" stroke-width="4" stroke-dasharray="9 7"/>`; }).join(''));
      const hit = add(b, '<rect x="20" y="20" width="560" height="560" fill="transparent"/>');
      const N = grid(3, i => { const g = add(b, `${cut('M-28 26q-8-34 12-46-8-10-4-14 20 6 40 0 4 4-4 14 20 12 12 46-28 10-56 0z', '#e6d2a4', 6, 3.4)}<path d="M-15-19q15 6 30 0" stroke="#c0392b" stroke-width="5" fill="none"/><path class="k" d="M-13-2h26v18h-26zM-13-2L0 8 13-2" fill="none" stroke="#8a5a34" stroke-width="3" stroke-linejoin="round"/>`); g.classList.add('mv'); return nogrip(g); });
      const me = nogrip(add(b, `<ellipse class="s1" cx="3" cy="30" rx="28" ry="9" fill="#04121c" opacity=".4"/><g transform="translate(-33 -38)">${who('여울', .33)}</g>`)); me.classList.add('mv');
      const go = d => { const r = L.pushGo(L.PUSH, S.st, d); if (!r) { sfx('no'); return false; } const m = r.box !== S.st.box; S.st = { ...r, n: S.st.n + 1 }; sfx(m ? 'slide' : 'tap'); draw(); api.save(); return true; }, dir = (x, y) => L.DIR.findIndex(v => v[0] === x && v[1] === y);
      const walk = t => { const p = L.bfs(S.st.me, a => grid(4, d => { const r = L.pushGo(L.PUSH, { me: a, box: S.st.box }, d); return r && r.box === S.st.box ? r.me : a; }), a => a === t); if (!p) { sfx('no'); return api.say('거기까지는 걸어갈 길이 없어요'); } S.st = { ...S.st, me: t, n: S.st.n + p.length - 1 }; sfx('tap'); draw(); api.save(); };
      hand(hit, { move: () => { }, up: (p, s) => p && go(dir(...swipe(p, s))), tap: p => { const x = Math.floor((p[0] - X) / U), y = Math.floor((p[1] - Y) / U), t = y * 8 + x, dx = x - S.st.me % 8, dy = y - (S.st.me >> 3); if (Math.abs(dx) + Math.abs(dy) === 1) go(dir(dx, dy)); else if (t !== S.st.me && M[t] === ' ' && !S.st.box.includes(t)) walk(t); } }); arrows(hit, d => go(dir(...d)), '여울이.');
      const t = nogrip(add(b, '')), draw = () => { S.st.box.forEach((p, i) => { at(N[i], ...xy(p)); N[i].querySelector('.k').setAttribute('stroke', L.PUSH.goal.includes(p) ? '#2f8a4f' : '#8a5a34'); }); at(me, ...xy(S.st.me)); t.innerHTML = W(300, 566, 20, `들어간 자루 ${S.st.box.filter(p => L.PUSH.goal.includes(p)).length} / 3 · ${S.st.n}걸음`); };
      return draw;
    },
    done: s => L.pushDone(L.PUSH, s), steps: () => L.bfs({ me: L.PUSH.me, box: L.PUSH.box }, s => grid(4, d => L.pushGo(L.PUSH, s, d)).filter(Boolean), s => L.pushDone(L.PUSH, s), s => s.me + ':' + s.box).map((s, n) => ({ ...s, n })),
  });
}

// 짝 우표 ------------------------------------------------------
{
  const U = 84, X = 48, Y = 34, art = [shellPic(.72), starPic(.72), `<g transform="translate(3 0)">${fish('#4f9fd0', .78)}</g>`, anchorPic(.7), towerPic(.84)], NM = ['조개', '별', '물고기', '닻', '등대'], c = i => [X + (i % 6 + .5) * U, Y + ((i / 6 | 0) + .5) * U], kinds = [0, 1, 2, 3, 4].flatMap(a => [0, 1, 2, 3, 4].filter(q => q >= a).map(q => `${a}${q}`));
  put({
    id: 'domino', name: '짝 우표 열다섯 장', lv: 3, who: '여울', say: '그림이 둘씩 붙은 짝 우표예요. 빈틈없이 붙여 놔서 어디서 잘라야 할지 모르겠어요.', color: '#a4c8a0', motif: '별',
    text: '붙은 두 칸을 끌어서 한 장으로 묶으세요. 열다섯 장의 짝이 모두 달라야 해요. 같은 그림끼리 짝인 우표도 한 장씩 있어요. 묶은 것을 누르면 풀려요.',
    hints: ['판 전체에서 한 군데서만 붙어 있는 짝을 찾으세요. 그 짝은 거기일 수밖에 없어요.', '한 장을 묶으면 같은 짝이 붙은 다른 자리에는 금이 그어진 셈이에요. 구석 칸이 갈 곳을 다시 보세요.', '맨 아랫줄은 두 칸씩 가로로 묶으면 돼요.'],
    clue: '짝 우표 뒷면마다 날짜가 적혀 있다. 노을 할아버지가 누나에게 부치려다 만 편지가 해마다 한 통씩이다.', why: '한 군데밖에 없는 짝을 묶으면 옆 칸이 갈 곳이 줄고, 그렇게 이어 가면 열다섯 장이 하나로 정해져요.',
    fresh: () => ({ d: [] }),
    mount(b, S, api) {
      add(b, table('paper', '#e3c793', 3) + `<path d="${rr(X - 6, Y - 6, U * 6 + 12, U * 5 + 12, 8)}" fill="#fffdf4" stroke="#5a3a1c" stroke-width="4"/>`); const g = nogrip(add(b, '')), live = nogrip(add(b, ''));
      nogrip(add(b, L.DOM.g.map((v, i) => `<g transform="translate(${c(i)})">${art[v]}</g>`).join('') + `<path d="${grid(5, i => `M${X + (i + 1) * U} ${Y}v${U * 5}`).join('')}${grid(4, i => `M${X} ${Y + (i + 1) * U}h${U * 6}`).join('')}" stroke="#8a6a44" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/>`));
      const ln = nogrip(add(b, '')), hit = add(b, `<rect x="${X}" y="${Y}" width="${U * 6}" height="${U * 5}" fill="transparent"/>`), cell = p => { const x = Math.floor((p[0] - X) / U), y = Math.floor((p[1] - Y) / U); return x >= 0 && y >= 0 && x < 6 && y < 5 ? y * 6 + x : -1; };
      const box = ([i, j], f, s, w = 5) => { const [a, y] = c(Math.min(i, j)), h = Math.abs(i - j) === 1; return `<path d="${rr(a - U / 2 + 5, y - U / 2 + 5, (h ? 2 : 1) * U - 10, (h ? 1 : 2) * U - 10, 16)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`; };
      const tie = (i, j) => { S.st.d = [...S.st.d.filter(q => !q.includes(i) && !q.includes(j)), [Math.min(i, j), Math.max(i, j)]]; const k = L.domKey([i, j]), n = S.st.d.filter(q => L.domKey(q) === k).length; sfx('put'); draw(); api.save(); if (n > 1) api.say(`${k[0] === k[1] ? NM[k[0]] + '끼리인' : NM[k[0]] + '와 ' + NM[k[1]]} 짝이 둘이에요`); else if (S.st.d.length === 15 && !L.domDone(S.st.d)) api.say('같은 짝이 있어요'); }; let a, z;
      hand(hit, { down: p => { a = cell(p); z = -1; }, move: p => { const k = cell(p); if (a < 0) return; if (k === a) z = -1; else if (k >= 0 && (Math.abs(k - a) === 6 || Math.abs(k - a) === 1 && (k / 6 | 0) === (a / 6 | 0))) z = k; live.innerHTML = z < 0 ? '' : box([a, z], '#ffe27a88', '#b9862f'); }, up: p => { live.innerHTML = ''; if (p && z >= 0) tie(a, z); }, tap: () => { const n = S.st.d.length; S.st.d = S.st.d.filter(q => !q.includes(a)); if (S.st.d.length < n) { sfx('tap'); draw(); api.save(); } else api.say('옆 칸까지 끌어서 묶어 주세요'); } });
      hit.setAttribute('role', 'img'); hit.setAttribute('aria-label', '그림 칸');
      const t = nogrip(add(b, '')), draw = () => { const ks = S.st.d.map(L.domKey); g.innerHTML = S.st.d.map((q, i) => box(q, ks.filter(k => k === ks[i]).length > 1 ? '#ffb0a0' : '#cfeac0', 'none', 0)).join(''); ln.innerHTML = S.st.d.map((q, i) => box(q, 'none', ks.filter(k => k === ks[i]).length > 1 ? '#c0291f' : '#2f7a4a')).join(''); t.innerHTML = kinds.map((k, i) => { const x = 42 + i % 8 * 66 + (i > 7 ? 33 : 0), y = 488 + (i >> 3) * 44, n = ks.filter(q => q === k).length; return `<g transform="translate(${x} ${y})" opacity="${n ? .36 : 1}"><path d="${rr(-4, -18, 60, 36, 8)}" fill="${n > 1 ? '#ff9a8a' : '#fffaf0'}" stroke="#5a3a1c" stroke-width="2"/><g transform="translate(12 0) scale(.42)">${art[k[0]]}</g><g transform="translate(40 0) scale(.42)">${art[k[1]]}</g></g>`; }).join(''); };
      return draw;
    },
    done: s => L.domDone(s.d), steps: () => { const by = {}; L.DOM.sol.forEach((v, i) => (by[v] ||= []).push(i)); const d = Object.values(by); return d.map((_, i) => ({ d: d.slice(0, i + 1) })); },
  });
}

// 마지막: 빛바랜 편지 ------------------------------------------
{
  const U = 104, X = 40, Y = 40, G = L.TRACE, c = i => [X + (i % 5 + .5) * U, Y + ((i / 5 | 0) + .5) * U];
  put({
    id: 'trace', name: '빛바랜 편지', lv: 3, last: 1, who: '노을', say: '누나 글씨가 맞아. 그런데 잉크가 날아가서 한 글자씩만 남았구나. 읽어 주겠니?', color: '#e8cf9a', motif: '별',
    text: '이웃한 글자를 한 줄로 이어 편지를 읽으세요. 스무 글자를 모두 꼭 한 번씩 지나야 해요. 글자를 끌어 잇고, 지나온 글자로 돌아가면 지워져요.',
    hints: ['오른쪽 끝, 위에서 둘째 글자에서 시작해요. 편지의 첫 낱말은 바다에 사는 동물이에요.', '“고래는 비추지 말고”까지 이어 보세요. 그다음은 새벽 할머니가 있는 쪽 이야기예요.', '“고래는 비추지 말고 내 쪽으로 불을 꼭 세 번 켜 다오.”'],
    clue: '', why: '스무 글자가 한 줄로 이어져 편지가 되었어요.',
    fresh: () => ({ p: [] }),
    mount(b, S, api) {
      add(b, table('paper', '#ecd196', 8)); const w = nogrip(add(b, '')), N = grid(20, i => { const [x, y] = c(i), g = add(b, `<path class="f" d="${rr(x - 45, y - 45, 90, 90, 14)}" stroke="#8a5a2c" stroke-width="3"/>${T(x, y + 19, 54, G.g[i], '#4a2410', 'style="font-family:Gaegu,cursive"')}`); return nogrip(g); });
      const hit = add(b, `<rect x="${X}" y="${Y}" width="${U * 5}" height="${U * 4}" fill="transparent"/>`), cell = p => { const x = Math.floor((p[0] - X) / U), y = Math.floor((p[1] - Y) / U); return x >= 0 && y >= 0 && x < 5 && y < 4 ? y * 5 + x : -1; };
      const step = k => { const p = S.st.p; if (k < 0 || k === p.at(-1)) return; const j = p.indexOf(k); if (j >= 0) { p.length = j + 1; sfx('tap'); return draw(); } if (!p.length || L.traceNear(p.at(-1), k)) { p.push(k); sfx('put'); draw(); } }; let went;
      hand(hit, { down: p => { const k = cell(p); if (k < 0) return false; went = S.st.p.length; if (!S.st.p.length) step(k); }, move: p => { const [x, y] = c(cell(p)); if (Math.hypot(x - p[0], y - p[1]) < 42) step(cell(p)); }, up: () => api.save(), tap: p => { const k = cell(p), s = S.st.p; if (s.length === 1 && went && s[0] !== k && !L.traceNear(s[0], k)) S.st.p = [k]; else if (s.length === 1 && went && s[0] === k) S.st.p = []; else if (went && s.at(-1) !== k && !s.includes(k) && !L.traceNear(s.at(-1), k)) { sfx('no'); api.say('바로 옆 글자로만 이어져요'); } else step(k); draw(); api.save(); } });
      N.forEach((g, i) => key(g, `${G.g[i]} ${(i / 5 | 0) + 1}째 줄 ${i % 5 + 1}째`, () => { step(i); api.save(); }));
      const t = nogrip(add(b, '')), draw = () => { const p = S.st.p; N.forEach((g, i) => { const k = p.indexOf(i); g.querySelector('.f').setAttribute('fill', k < 0 ? '#fff8e6' : k === p.length - 1 ? '#ffd55c' : '#ffe9b0'); }); w.innerHTML = p.length > 1 ? `<path d="M${p.map(c).join('L')}" fill="none" stroke="#ef4b3a" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` : ''; const s = p.map(i => G.g[i]).join(''); t.innerHTML = `<path d="${rr(36, 474, 528, 92, 14)}" fill="#0b1230" opacity=".62"/>${W(300, 512, 29, s.slice(0, 11), '#ffe27a')}${W(300, 552, 29, s.slice(11), '#ffe27a')}`; if (p.length === 20 && !L.traceDone(p)) api.say('다 이었지만 말이 안 돼요. 조금 되돌아가 보세요'); };
      return draw;
    },
    done: s => L.traceDone(s.p), steps: () => grid(20, i => ({ p: G.sol.slice(0, i + 1) })),
  });
}
