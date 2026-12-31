// 3부 고래가 가는 길
import * as L from './logic2.js?v=2';
import { P } from './puzzles.js?v=2';
import { fish } from './puzzles2.js?v=2';
import { C, cut, el, ball, shine, dark, mix, WHO } from './art.js?v=2';
import { add, at, hand, key, press, T, W, rr, plate, btn, well, swipe, arrows } from './kit.js?v=2';
import { table } from './tex.js?v=2';
import { sfx } from './sound.js?v=2';
const grid = (n, f) => [...Array(n)].map((_, i) => f(i)), who = (n, s) => `<g transform="scale(${s})">${WHO[n]()}</g>`, put = p => P.push({ part: 3, ...p });
export const whale = (s = 1, calf = 1) => `<g transform="scale(${s})"><path d="M-52 16Q-52-34 6-36q46 0 58 34 14-2 18-18-15-2-16-15 14-2 21 8 9-7 20-2-2 13-17 15-2 20-24 32-10 20-40 20h-40q-36 0-38-22z" fill="#04121c" opacity=".3" transform="translate(4 9)"/><path d="M-52 16Q-52-34 6-36q46 0 58 34 14-2 18-18-15-2-16-15 14-2 21 8 9-7 20-2-2 13-17 15-2 20-24 32-10 20-40 20h-40q-36 0-38-22z" fill="${calf ? '#5f9ad0' : '#3d6fa3'}" stroke="#17345c" stroke-width="4" stroke-linejoin="round"/><path d="M-50 18q18-12 52-8 34 4 58 10-10 16-34 16h-36q-36 0-40-18z" fill="#e2f0f6"/><path d="M-38-8q14-20 40-22" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".4"/><circle cx="-26" cy="-2" r="6" fill="#101a2b"/><circle cx="-24" cy="-5" r="2.2" fill="#fff"/><path d="M-44 12q9 7 18 1" stroke="#101a2b" stroke-width="3.6" fill="none" stroke-linecap="round"/><ellipse cx="-14" cy="8" rx="6" ry="3.6" fill="#f0503f" opacity=".45"/></g>`;

// 모눈 해도 ----------------------------------------------------
{
  const U = 47, X = 146, Y = 134;
  put({
    id: 'nono', name: '모눈 해도', lv: 3, who: '반디', say: '할아버지 해도인데 숫자만 있어요. 칠하면 뭐가 나온대요.', color: '#8fb8dc', motif: '별',
    text: '줄 끝의 수는 그 줄에 이어서 칠할 칸 수예요. 수가 여럿이면 순서대로, 사이를 한 칸 이상 띄워요. 한 번 누르면 칠하기, 두 번 누르면 ×표예요.',
    hints: ['큰 수가 있는 줄부터 보세요. 아홉 칸 가운데 여덟 칸을 잇는 줄은 가운데 일곱 칸이 반드시 칠해져요.', '‘1 7’은 사이 한 칸까지 더해 꼭 아홉 칸이에요. 여섯째 줄이 바로 정해져요.', '칠할 수 없는 칸에 ×표를 하면서 가로줄과 세로줄을 번갈아 보세요. 찍지 않아도 끝까지 풀려요.'],
    clue: '해도를 칠하니 고래가 나타났다. 동굴에서 먼 바다까지 이어지는 물길 위에 그려져 있다.', why: '물을 뿜는 고래예요. 한 칸도 찍지 않고 가로세로를 번갈아 따지면 하나로 정해져요.',
    fresh: () => ({ c: Array(81).fill(0) }),
    mount(b, S, api) {
      add(b, table('paper', '#e3c793', 3) + `<path d="${rr(X - 4, Y - 4, U * 9 + 8, U * 9 + 8, 6)}" fill="#fffdf4" stroke="#5a3a1c" stroke-width="5"/>`);
      const rc = L.nonoRow.map((q, r) => add(b, T(X - 14, Y + r * U + 32, 24, q.join('&#160;&#160;'), '#4a2814', 'style="text-anchor:end"'))), cc = L.nonoCol.map((q, k) => add(b, q.map((v, i) => T(X + k * U + 23.5, Y - 14 - (q.length - 1 - i) * 26, 24, v, '#4a2814')).join('')));
      const cells = grid(81, i => { const x = X + i % 9 * U, y = Y + (i / 9 | 0) * U; return add(b, `<rect class="f" x="${x + 2}" y="${y + 2}" width="43" height="43" rx="7" fill="#2f6fa8"/><rect class="f" x="${x + 2}" y="${y + 2}" width="43" height="43" rx="7" fill="url(#shade)" stroke="#17345c" stroke-width="2.4"/><path class="x" d="M${x + 15} ${y + 15}l17 17M${x + 32} ${y + 15}l-17 17" stroke="#c07a5a" stroke-width="4" stroke-linecap="round"/>`); });
      add(b, `<path d="${grid(8, i => `M${X + (i + 1) * U} ${Y}v${U * 9}M${X} ${Y + (i + 1) * U}h${U * 9}`).join('')}" stroke="#b99868" stroke-width="1.6"/><path d="M${X + 3 * U} ${Y}v${U * 9}M${X + 6 * U} ${Y}v${U * 9}M${X} ${Y + 3 * U}h${U * 9}M${X} ${Y + 6 * U}h${U * 9}" stroke="#5a3a1c" stroke-width="3"/>`);
      const hit = add(b, `<path d="M${X} ${Y}h${U * 9}v${U * 9}H${X}z" fill="transparent"/>`), cell = p => { const x = Math.floor((p[0] - X) / U), y = Math.floor((p[1] - Y) / U); return x >= 0 && y >= 0 && x < 9 && y < 9 ? y * 9 + x : -1; }; let ink = 1, last = -1, foc = 40, prev;
      const paint = k => { if (k < 0 || k === last) return; last = k; if (S.st.c[k] !== ink) { S.st.c[k] = ink; sfx('tap'); draw(); } };
      hand(hit, { down: p => { const k = cell(p); if (k < 0) return false; ink = (S.st.c[k] + 1) % 3; last = -1; prev = p; paint(k); }, move: p => { const n = Math.ceil(Math.hypot(p[0] - prev[0], p[1] - prev[1]) / 20) || 1; for (let i = 1; i <= n; i++) paint(cell([0, 1].map(j => prev[j] + (p[j] - prev[j]) * i / n))); prev = p; }, up: () => api.save(), tap: () => api.save() });
      hit.setAttribute('tabindex', '0'); hit.setAttribute('role', 'application'); hit.setAttribute('aria-label', '모눈. 화살표로 옮기고 스페이스로 칠해요'); const cur = add(b, ''); cur.style.pointerEvents = 'none'; const mark = () => { cur.innerHTML = document.activeElement === hit && hit.matches(':focus-visible') ? `<rect x="${X + foc % 9 * U}" y="${Y + (foc / 9 | 0) * U}" width="${U}" height="${U}" fill="none" stroke="#ef4b3a" stroke-width="5"/>` : ''; }; hit.addEventListener('focus', mark); hit.addEventListener('blur', mark);
      hit.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -9, ArrowDown: 9 }[e.key]; if (d) { e.preventDefault(); foc = (foc + d + 81) % 81; mark(); } if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ink = (S.st.c[foc] + 1) % 3; last = -1; paint(foc); api.save(); } });
      const draw = () => { S.st.c.forEach((v, i) => { cells[i].querySelectorAll('.f').forEach(e => e.style.opacity = v === 1 ? 1 : 0); cells[i].querySelector('.x').style.opacity = v === 2 ? 1 : 0; }); rc.forEach((g, r) => g.style.opacity = L.nonoLine(S.st.c, r) ? .35 : 1); cc.forEach((g, k) => g.style.opacity = L.nonoLine(S.st.c, -1, k) ? .35 : 1); };
      return draw;
    },
    done: s => L.nonoDone(s.c), steps: () => grid(9, r => ({ c: L.NONO.map((q, k) => [...q].map(v => k <= r && v === '#' ? 1 : 0)).flat() })),
  });
}

// 겹친 유리판 --------------------------------------------------
{
  const U = 62, X = 145, Y = 38, col = ['#d8485f', '#2f8fc8', '#d9a02a'], RG = ['216,72,95', '47,143,200', '217,160,42'];
  put({
    id: 'glass', name: '겹친 유리판', lv: 1, who: '은초', say: '노을이가 쓰던 별 보는 유리야. 석 장을 바르게 겹치면 길잡이별 다섯 개가 보인다더구나.', color: '#b48fd8', motif: '별',
    text: '아래 유리판 세 장을 누르면 돌아가요. 뚫린 자리가 겹쳐서 별 다섯 개가 모두 보이게 맞추세요.',
    hints: ['한 장씩 돌려 보세요. 별이 하나라도 새로 가려지면 그 방향은 아니에요.', '별은 오른쪽 아래에 몰려 있어요. 뚫린 자리가 그쪽에 많이 오게 돌려 보세요.', '빨간 판은 세 번, 파란 판은 한 번, 노란 판은 두 번 돌리면 돼요. 처음 놓인 자리에서 세는 거예요.'],
    clue: '유리판 석 장을 겹치니 별 다섯 개가 보인다. 고래는 해마다 그 별 쪽으로 간다.', why: '세 장이 모두 바른 쪽을 볼 때만 뚫린 자리가 다섯 별 위에 한꺼번에 겹쳐요.',
    fresh: () => ({ r: [...L.GLASS.start] }),
    mount(b, S, api) {
      const star = (x, y, r = 22) => `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="url(#glow)"/><path d="M${x} ${y - r}l${r * .3} ${r * .62} ${r * .68} ${r * .1}-${r * .5} ${r * .48} ${r * .12} ${r * .68}-${r * .6}-${r * .33}-${r * .6} ${r * .33} ${r * .12}-${r * .68}-${r * .5}-${r * .48} ${r * .68}-${r * .1}z" fill="#ffe27a" stroke="#8a5a10" stroke-width="2.6" stroke-linejoin="round"/>`;
      add(b, table('wood', '#6a5aa0', 4) + `<path d="${rr(X - 12, Y - 12, U * 5 + 24, U * 5 + 24, 14)}" fill="url(#brass)" stroke="#4a2806" stroke-width="4"/><path d="M${X} ${Y}h${U * 5}v${U * 5}H${X}z" fill="#0f2350"/>${L.GLASS.star.map(k => star(X + (k % 5 + .5) * U, Y + ((k / 5 | 0) + .5) * U)).join('')}`);
      const over = add(b, ''), turn = [...S.st.r];
      const pat = (i, u, solid) => { const h = new Set(L.GLASS.pl[i]); return `<path d="${grid(25, k => h.has(k) ? '' : `M${(k % 5 - 2.5) * u} ${((k / 5 | 0) - 2.5) * u}h${u + .5}v${u + .5}h${-u - .5}z`).join('')}" fill="rgba(${RG[i]},${solid})"/>`; };
      const big = [0, 1, 2].map(i => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = pat(i, U, .9); g.classList.add('mv'); over.appendChild(g); return g; });
      const N = [0, 1, 2].map(i => { const x = 116 + i * 184, g = add(b, `<rect x="${x - 76}" y="392" width="152" height="152" rx="16" fill="#04121c" opacity=".35" transform="translate(3 8)"/><rect x="${x - 76}" y="392" width="152" height="152" rx="16" fill="#e8f4fa" stroke="${dark(col[i])}" stroke-width="5"/><g class="mv q">${pat(i, 26, 1)}<path d="M-6-73h12l-6 8z" fill="${dark(col[i])}"/></g><path d="M${x - 66} 402h132v136" fill="none" stroke="#fff" stroke-width="4" opacity=".6"/>`); press(g, `${['빨간', '파란', '노란'][i]} 유리판 돌리기`, () => { S.st.r[i] = (S.st.r[i] + 1) % 4; turn[i]++; sfx('slide'); draw(); api.save(); }); return [g.querySelector('.q'), x]; });
      const t = add(b, ''), draw = () => { [0, 1, 2].forEach(i => { if ((turn[i] % 4) !== S.st.r[i]) turn[i] = S.st.r[i]; at(big[i], X + U * 2.5, Y + U * 2.5, ` rotate(${turn[i] * 90}deg)`); at(N[i][0], N[i][1], 468, ` rotate(${turn[i] * 90}deg)`); }); const s = L.glassSee(S.st.r); t.innerHTML = W(300, 577, 19, `보이는 별 ${L.GLASS.star.filter(k => s.includes(k)).length} / 5`); };
      return draw;
    },
    done: s => L.glassDone(s.r), steps: s => { const o = [], r = [...s.r]; for (let i = 0; i < 3; i++) while (r[i]) { r[i] = (r[i] + 1) % 4; o.push({ r: [...r] }); } return o; },
  });
}

// 톱니바퀴 -----------------------------------------------------
{
  const col = ['#c98a50', '#c98a50', '#7fb0c8', '#7fb0c8', '#d9a441'], home = [[96, 492], [232, 492], [354, 492], [462, 492], [548, 492]].map(([x, y], i) => [[92, 488], [226, 488], [346, 488], [450, 488], [538, 488]][i]);
  const gear = (r, f, o = 5) => { const n = Math.round(r / 5), k = r - 5, R = r + 5; let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, w = Math.PI / n, p = (q, t) => `${(q * Math.cos(t)).toFixed(1)} ${(q * Math.sin(t)).toFixed(1)}`; d += `${i ? 'L' : 'M'}${p(k, a - w * .62)}L${p(R, a - w * .3)}L${p(R, a + w * .3)}L${p(k, a + w * .62)}`; } d += 'z'; return `${cut(d, f, o, 3)}<circle r="${r * .62}" fill="${dark(f, .22)}" stroke="${dark(f)}" stroke-width="2.6"/>${[0, 1, 2].map(i => `<path d="M0 0V${-r * .6}" transform="rotate(${i * 120})" stroke="${f}" stroke-width="${r * .2}"/>`).join('')}<circle r="${r * .24}" fill="url(#brass)" stroke="#4a2806" stroke-width="3"/>`; };
  put({
    id: 'gear', name: '수문 톱니바퀴', lv: 2, who: '무진', say: '손잡이를 오른쪽으로 돌리면 수문도 오른쪽으로 돌아야 열린다네. 반대로 돌면 더 꽉 닫혀.', color: '#c8a878', motif: '열쇠',
    text: '톱니바퀴를 못에 끼워, 왼쪽 손잡이의 힘이 오른쪽 수문까지 이어지게 하세요. 수문은 손잡이와 같은 쪽으로 돌아야 해요. 다 쓰지 않아도 돼요.',
    hints: ['맞물린 두 톱니바퀴는 서로 반대쪽으로 돌아요.', '사이에 톱니바퀴가 두 개면 수문이 거꾸로 돌아요. 사이에 몇 개가 있어야 같은 쪽일까요?', '사이에 세 개를 놓으세요. 가운데 줄 못을 비우고 위쪽 못 세 개에 파랑, 갈색, 파랑을 끼워요.'],
    clue: '동굴 수문은 오래된 톱니바퀴로 움직인다. 이제 밖에서도 열 수 있다.', why: '하나를 지날 때마다 도는 쪽이 바뀌니, 사이에 홀수 개가 있어야 양 끝이 같은 쪽으로 돌아요.',
    fresh: () => ({ p: [-1, -1, -1, -1, -1] }),
    mount(b, S, api) {
      add(b, table('stone', '#8a8478', 13) + `<path d="${rr(26, 424, 548, 140, 18)}" fill="#0b1230" opacity=".45"/>` + W(110, 384, 20, '손잡이') + W(490, 384, 20, '수문') + L.GEAR.peg.map(([x, y]) => `<circle cx="${x + 2}" cy="${y + 5}" r="13" fill="#04121c" opacity=".5"/><circle cx="${x}" cy="${y}" r="12" fill="url(#brass)" stroke="#4a2806" stroke-width="3"/>`).join(''));
      const fix = [L.GEAR.motor, L.GEAR.bell].map(([x, y, r], i) => { const g = add(b, `<g>${gear(r, i ? '#8fd0a8' : '#ef6a4a')}${i ? '' : `<path d="M0 0V-34" stroke="#4a2806" stroke-width="9" stroke-linecap="round"/>${ball(0, -36, 9, '#ffd55c', 0)}`}</g>`); at(g, x, y); return g.firstChild; });
      const ar = add(b, ''); ar.style.pointerEvents = 'none';
      const N = L.GEAR.tray.map((r, i) => { const g = add(b, `<g>${gear(r, col[i])}</g>`); g.classList.add('mv'); hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, ...p), up: p => { let k = -1, m = 48; if (p) L.GEAR.peg.forEach(([x, y], j) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m && !S.st.p.some((v, q) => v === j && q !== i)) m = d, k = j; }); if (k >= 0 && L.gearHit(S.st.p, i, k)) { sfx('no'); api.say('옆 톱니바퀴와 부딪혀요'); k = -1; } S.st.p[i] = k; if (k >= 0) sfx('put'); draw(); api.save(); }, tap: () => { S.st.p[i] = -1; sfx('tap'); draw(); api.save(); } }); key(g, `반지름 ${r} 톱니바퀴`, () => { let k = S.st.p[i]; for (let n = 0; n < 7; n++) { k = k + 1 >= L.GEAR.peg.length ? -1 : k + 1; if (k < 0 || !S.st.p.includes(k) && !L.gearHit(S.st.p, i, k)) break; } S.st.p[i] = k; sfx('put'); draw(); api.save(); }); return g; });
      let v = [], ph = []; const small = matchMedia('(prefers-reduced-motion:reduce)').matches;
      // 도는 일은 브라우저 합성기에 맡겨 판 전체를 다시 칠하지 않게 한다
      const E = [fix[0], fix[1], ...N.map(n => n.firstChild)], run = []; E.forEach(e => e.style.willChange = 'transform');
      const turn = () => E.forEach((e, i) => { run[i]?.cancel(); const q = ph[i] || 0; run[i] = e.animate([{ transform: `rotate(${q}deg)` }, { transform: `rotate(${q + (small ? 0 : (v[i] || 0) * 360)}deg)` }], { duration: Math.abs(360 / ((v[i] || 1) * 44)) * 1000, iterations: Infinity }); if (small || !v[i]) run[i].pause(); });
      const draw = () => { N.forEach((g, i) => { const k = S.st.p[i]; at(g, ...(k >= 0 ? L.GEAR.peg[k] : home[i]), k < 0 ? ' scale(.82)' : ''); }); const s = L.gearSpin(S.st.p); v = s.jam ? s.v.map(() => 0) : s.v.map(x => x);
        // 맞물린 이가 서로 엇갈리게 처음 각도를 맞춘다
        const G = [L.GEAR.motor, L.GEAR.bell, ...S.st.p.map((k, j) => k >= 0 ? [...L.GEAR.peg[k], L.GEAR.tray[j]] : null)], seen = new Set([0]), st = [0]; ph[0] ||= 0; while (st.length) { const a = st.pop(); G.forEach((q, c) => { if (!q || seen.has(c) || Math.abs(Math.hypot(q[0] - G[a][0], q[1] - G[a][1]) - q[2] - G[a][2]) > 1.5) return; const f = Math.atan2(q[1] - G[a][1], q[0] - G[a][0]) * 180 / Math.PI, n1 = Math.round(G[a][2] / 5), n2 = Math.round(q[2] / 5); ph[c] = f + 180 + 180 / n2 - (ph[a] - f) * n1 / n2; seen.add(c); st.push(c); }); }
        turn(); ar.innerHTML = s.jam ? W(300, 60, 22, '서로 맞물려 꼼짝하지 않아요', '#ffb3a4') : s.bell < 0 ? W(300, 60, 22, '수문이 거꾸로 돌아요', '#ffb3a4') : s.bell > 0 ? W(300, 60, 22, '수문이 열려요!', '#b9ecab') : W(300, 60, 20, '아직 수문까지 힘이 닿지 않아요'); };
      return draw;
    },
    done: s => L.gearDone(s.p), steps: () => [[-1, -1, 2, -1, -1], [-1, -1, 2, 3, -1], [4, -1, 2, 3, -1]].map(p => ({ p })),
  });
}

// 모래시계 -----------------------------------------------------
{
  const X = [170, 430], HH = [112, 152], Wd = [54, 66];
  put({
    id: 'sand', name: '모래시계 둘', lv: 3, who: '은초', say: '밀물이 들기까지 꼭 9분을 재야 해. 그런데 4분짜리와 7분짜리밖에 없구나.', color: '#e8c98a', motif: '별',
    text: '모래시계를 눌러 뒤집고, ‘흐르게 두기’를 누르면 한쪽 모래가 다 떨어질 때까지 시간이 흘러요. 두 모래시계로 꼭 9분을 재세요.',
    hints: ['처음에 둘을 함께 뒤집으세요. 4분짜리가 끝날 때 7분짜리에는 3분이 남아요.', '4분짜리가 끝날 때마다 바로 다시 뒤집으세요. 8분까지는 셀 수 있어요. 마지막 1분이 문제예요.', '7분이 되면 7분짜리를 뒤집으세요. 4분짜리가 끝나는 8분에 7분짜리에는 꼭 1분어치가 흘러내려 있어요. 그때 다시 뒤집어요.'],
    clue: '밀물이 동굴 입구를 채우는 데 꼭 9분이 걸린다. 고래가 나갈 수 있는 때는 그 9분뿐이다.', why: '7분에 뒤집은 큰 모래시계는 8분까지 1분어치만 흘러요. 그 1분을 되돌려 재면 8+1=9분이에요.',
    fresh: () => ({ a: 0, b: 0, t: 0 }),
    mount(b, S, api) {
      add(b, table('felt', '#3f7fa0', 9) + `<path d="${rr(60, 34, 480, 62, 18)}" fill="#0b1230" opacity=".5"/>`);
      const G = X.map((x, i) => { const h = HH[i], w = Wd[i], g = add(b, `<rect x="${-w - 24}" y="${-h - 24}" width="${2 * w + 48}" height="${2 * h + 48}" fill="transparent"/><g class="r mv"><path d="M${-w - 10} ${-h + 4}V${h - 4}M${w + 10} ${-h + 4}V${h - 4}" stroke="#6b3f1c" stroke-width="9"/><path d="M${-w} ${-h}C${-w} ${-h * .35} -7 -22 -7 0S${-w} ${h * .35} ${-w} ${h}H${w}C${w} ${h * .35} 7 22 7 0S${w} ${-h * .35} ${w} ${-h}z" fill="#dff4fb" opacity=".35"/></g><g class="s"></g><path d="M${-w} ${-h}C${-w} ${-h * .35} -7 -22 -7 0S${-w} ${h * .35} ${-w} ${h}H${w}C${w} ${h * .35} 7 22 7 0S${w} ${-h * .35} ${w} ${-h}z" fill="url(#glass)" stroke="#1c3a5c" stroke-width="4"/>${[-1, 1].map(q => cut(rr(-w - 20, q * h - (q < 0 ? 20 : 0), 2 * w + 40, 20, 8), '#c0713a', 4, 3.4)).join('')}${W(0, h + 47, 22, `${L.SAND.cap[i]}분짜리`)}<defs><clipPath id="sd${i}"><path d="M${-w} ${-h}C${-w} ${-h * .35} -7 -22 -7 0S${-w} ${h * .35} ${-w} ${h}H${w}C${w} ${h * .35} 7 22 7 0S${w} ${-h * .35} ${w} ${-h}z"/></clipPath></defs>`); at(g, x, 292); press(g, `${L.SAND.cap[i]}분짜리 뒤집기`, () => { const k = i ? 'b' : 'a'; S.st[k] = L.SAND.cap[i] - S.st[k]; sfx('slide'); draw(); api.save(); }); return g; });
      const bt = add(b, btn(210, 58, '흐르게 두기')); at(bt, 300, 538);
      press(bt, '흐르게 두기', () => { const n = L.sandRun(S.st); if (!n) { sfx('no'); return api.say('흐르는 모래가 없어요. 모래시계를 뒤집으세요'); } if (n.t > 9) { sfx('no'); api.say(`${n.t}분이 됐어요. 9분을 넘겼어요. 되돌리거나 처음부터 해요`); S.st = n; draw(); api.save(); return; } S.st = n; sfx('pour'); draw(); api.save(); });
      const t = add(b, '');
      const draw = () => { G.forEach((g, i) => { const v = i ? S.st.b : S.st.a, c = L.SAND.cap[i], h = HH[i], w = Wd[i], up = v / c, dn = 1 - up; g.querySelector('.s').innerHTML = `<g clip-path="url(#sd${i})"><path d="M${-w} ${-h * (.1 + .74 * up)}h${2 * w}V0H${-w}z" fill="#f5b942" opacity="${up ? 1 : 0}"/><path d="M${-w} ${h}V${h - h * .62 * dn}Q0 ${h - h * 1.0 * dn} ${w} ${h - h * .62 * dn}V${h}z" fill="#f5b942" opacity="${dn ? 1 : 0}"/>${up ? `<path d="M0-6V${h}" stroke="#f5b942" stroke-width="5"/>` : ''}</g>${W(0, -h * .5, 26, v ? `${v}분` : '')}${W(0, h * .82, 22, dn > .1 ? `${c - v}분` : '')}`; }); t.innerHTML = W(300, 74, 27, `지난 시간 ${S.st.t}분 / 9분`, S.st.t > 9 ? '#ff9a8a' : '#ffe27a'); };
      return draw;
    },
    done: s => s.t === L.SAND.goal, steps: () => [{ a: 4, b: 7, t: 0 }, { a: 0, b: 3, t: 4 }, { a: 4, b: 3, t: 4 }, { a: 1, b: 0, t: 7 }, { a: 1, b: 7, t: 7 }, { a: 0, b: 6, t: 8 }, { a: 0, b: 1, t: 8 }, { a: 0, b: 0, t: 9 }],
  });
}

// 뒤집힌 조개 세모 ---------------------------------------------
put({
  id: 'flip', name: '뒤집힌 조개 세모', lv: 2, who: '덕배', say: '바닷가에 놓인 조개 세모가 거꾸로요. 뾰족한 쪽이 바다를 봐야 하는데.', color: '#f0a8b8', motif: '조개',
  text: '조개를 3개만 옮겨, 위로 뾰족한 세모를 아래로 뾰족한 세모로 바꾸세요.',
  hints: ['움직이지 않는 조개 일곱 개는 어떤 모양일까요? 돌려도 똑같이 보이는 모양이에요.', '한가운데 조개를 여섯 개가 둘러싼 꽃 모양은 뒤집어도 그대로예요. 그 일곱 개는 건드리지 마세요.', '세모의 세 꼭짓점 조개만 옮기세요. 맨 위는 맨 아래로, 아래 두 귀퉁이는 둘째 줄 양 끝으로 가요.'],
  clue: '조개 세모는 노을 씨가 놓은 표시였다. 뾰족한 쪽으로 해마다 고래가 온다.', why: '가운데 꽃 모양 일곱 개는 위아래로 뒤집어도 같아요. 그래서 세 귀퉁이만 옮기면 충분해요.',
  fresh: () => ({ s: [...L.FLIP.start] }),
  mount(b, S, api) {
    add(b, table('paper', '#ecd196', 8) + `<path d="M19 500q90-26 190-6t190-4 182-4v55q0 40-40 40H59q-40 0-40-40z" fill="#3fa8b8" stroke="#fff" stroke-width="7"/>` + L.FSLOT.map(k => { const [x, y] = L.flipXY(k); return `<circle cx="${x}" cy="${y}" r="8" fill="#a97a3a" opacity=".28"/>`; }).join(''));
    const N = S.st.s.map((_, i) => { const g = add(b, `<circle r="34" fill="transparent"/>${cut('M0 25Q-34 10-27-11q7-16 27-16t27 16Q34 10 0 25z', ['#f59ab2', '#ffb98a', '#f7d27a'][i % 3], 5, 3)}<path d="M0 23V-24M0 23L-15-21M0 23L15-21M0 23L-25-8M0 23L25-8" stroke="#8c3a50" stroke-width="2.4" opacity=".7"/>${shine(-10, -15, 9, 4, -24)}`); g.classList.add('mv'); hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, ...p), up: p => { let m = 44, k = null; if (p) for (const q of L.FSLOT) { const [x, y] = L.flipXY(q), d = Math.hypot(x - p[0], y - p[1]); if (d < m && (!S.st.s.includes(q) || q === S.st.s[i])) m = d, k = q; } if (k && k !== S.st.s[i]) { const t = [...S.st.s]; t[i] = k; if (L.FLIP.start.filter(q => !t.includes(q)).length > 3) { sfx('no'); api.say('세 개까지만 옮길 수 있어요. 하나를 제자리로 돌려놓으세요'); } else { S.st.s = t; sfx('put'); } } draw(); api.save(); }, tap: () => draw() }); return g; });
    const t = add(b, ''), draw = () => { N.forEach((g, i) => at(g, ...L.flipXY(S.st.s[i]))); t.innerHTML = W(300, 566, 20, `옮긴 조개 ${L.FLIP.start.filter(q => !S.st.s.includes(q)).length} / 3`); };
    return draw;
  },
  done: s => L.flipDone(s.s), steps: () => { let s = [...L.FLIP.start]; return [['2,3', '6,3'], ['5,1', '3,1'], ['5,4', '3,4']].map(([a, c]) => { s = s.map(x => x === a ? c : x); return { s }; }); },
});

// 그물 걷기 (네모 나누기) --------------------------------------
{
  const U = 86, O = 42, col = ['#ef6a4a', '#4fa3c8', '#f0b03a', '#7fc08a', '#b07ac0', '#e88aa8', '#5b78c8', '#5fb8b0', '#d98a4a', '#a0a84a'];
  put({
    id: 'field', name: '네모 그물', lv: 2, who: '덕배', say: '그물을 네모반듯하게 나눠야 한 번에 걷지. 부표에 적힌 게 칸 수요.', color: '#7fc4b0', motif: '물결',
    text: '끌어서 네모를 그려 판 전체를 빈틈없이 나누세요. 네모마다 부표가 하나씩 들어가고, 부표의 수가 네모의 칸 수와 같아야 해요.',
    hints: ['5처럼 한 줄로만 놓을 수 있는 수부터 보세요. 1×5밖에 안 돼요.', '구석 칸은 누군가의 네모에 들어가야 해요. 왼쪽 아래 구석에 닿을 수 있는 부표는 어느 것일까요?', '8은 2×4로 세로로 서요. 5는 셋째 칸을 비우고 넷째 줄에 세로로 서고요.'],
    clue: '덕배가 바다에 친 그물을 모두 걷었다. 이제 고래가 걸릴 것이 없다.', why: '한 줄로만 놓이는 5와 구석을 맡을 8이 먼저 정해지면, 나머지는 하나씩 자리가 나와요.',
    fresh: () => ({ r: [] }),
    mount(b, S, api) {
      add(b, table('sea', '#1f7f96', 7) + `<path d="M${O} ${O}h${U * 6}v${U * 6}H${O}z" fill="#0b2440" opacity=".3"/><path d="${grid(7, i => `M${O + i * U} ${O}v${U * 6}M${O} ${O + i * U}h${U * 6}`).join('')}" stroke="#d8f4ee" stroke-width="2.6" stroke-dasharray="7 5" opacity=".6"/>`);
      const g = add(b, ''), live = add(b, ''), nn = add(b, Object.entries(L.FIELD.num).map(([k, v]) => { const x = O + (k % 6 + .5) * U, y = O + ((k / 6 | 0) + .5) * U; return `${ball(x, y, 27, '#fff3dc', 5)}<path d="M${x - 26} ${y - 5}q26 12 52 0v10q-26 12-52 0z" fill="#ef4b3a" opacity="0"/>${T(x, y + 12, 34, v)}`; }).join(''));
      nn.style.pointerEvents = 'none'; const hit = add(b, `<path d="M${O} ${O}h${U * 6}v${U * 6}H${O}z" fill="transparent"/>`), cl = p => [0, 1].map(i => Math.max(0, Math.min(5, Math.floor((p[i] - O) / U)))); let a, r;
      const box = ([x, y, w, h], f, ok) => `<path d="${rr(O + x * U + 5, O + y * U + 5, w * U - 10, h * U - 10, 14)}" fill="${f}" opacity="${ok ? .72 : .38}"/><path d="${rr(O + x * U + 5, O + y * U + 5, w * U - 10, h * U - 10, 14)}" fill="${ok ? 'url(#shade)' : 'none'}" stroke="${ok ? '#fffaf0' : '#7d1524'}" stroke-width="5" ${ok ? '' : 'stroke-dasharray="10 7"'}/>`;
      const mk = p => { const c = cl(p); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.abs(a[0] - c[0]) + 1, Math.abs(a[1] - c[1]) + 1]; };
      hand(hit, { down: p => { a = cl(p); }, move: p => { r = mk(p); live.innerHTML = box(r, '#ffe27a', true) + W(O + (r[0] + r[2] / 2) * U, O + r[1] * U - 6 + (r[1] ? 0 : 28), 24, r[2] * r[3]); }, up: p => { live.innerHTML = ''; if (!p) return; r = mk(p); const c = new Set(L.cellsOf(r)); S.st.r = [...S.st.r.filter(q => !L.cellsOf(q).some(k => c.has(k))), r]; sfx(L.fieldOk(r) ? 'put' : 'tap'); draw(); api.save(); if (!L.fieldOk(r)) { const n = L.cellsOf(r).filter(k => L.FIELD.num[k]).length; api.say(n === 1 ? '부표의 수와 칸 수가 달라요' : n ? '부표가 둘 이상 들어갔어요' : '부표가 없는 네모예요'); } }, tap: p => { const c = cl(p), k = c[1] * 6 + c[0], n = S.st.r.length; S.st.r = S.st.r.filter(q => !L.cellsOf(q).includes(k)); if (S.st.r.length < n) { sfx('tap'); draw(); api.save(); } } });
      const draw = () => { g.innerHTML = S.st.r.map(q => box(q, col[(q[1] * 6 + q[0]) * 7 % 10], L.fieldOk(q))).join(''); };
      return draw;
    },
    done: s => L.fieldDone(s.r), steps: () => L.FIELD.sol.map((_, i) => ({ r: L.FIELD.sol.slice(0, i + 1) })),
  });
}

// 서로 안 비추는 등불 ------------------------------------------
{
  const U = 84, O = 48, xy = k => [O + (k % 6 + .5) * U, O + ((k / 6 | 0) + .5) * U];
  const lamp = f => `<circle r="44" fill="url(#glow)"/>${cut('M-15 18v-34h30v34z', f, 3, 3)}${cut('M-20-14h40L9-28H-9z', '#ef4b3a', 0, 3)}${cut(rr(-20, 16, 40, 11, 4), '#ef4b3a', 0, 3)}<path d="M-6-28q6-13 12 0" fill="none" stroke="#5a1420" stroke-width="4"/>`;
  put({
    id: 'beam', name: '서로 안 비추는 등불', lv: 2, who: '반디', say: '등불끼리 마주 비추면 고래가 눈부시대요. 여섯 개를 다 따로 놓아 볼래요?', color: '#6f7fd0', motif: '등불',
    text: '등불은 가로, 세로, 대각선으로 끝까지 비춰요. 서로 비추지 않게 등불 여섯 개를 놓으세요. 하나는 이미 놓여 있어요.',
    hints: ['가로줄마다 하나, 세로줄마다 하나씩 들어가야 여섯 개가 돼요.', '놓여 있는 등불이 비추는 칸을 먼저 지워 보세요. 둘째 줄에는 갈 수 있는 칸이 몇 개 안 남아요.', '둘째 줄은 넷째 칸, 셋째 줄은 여섯째 칸이에요.'],
    clue: '등불 여섯 개를 서로 비추지 않게 놓았다. 이만큼 어두우면 고래가 놀라지 않는다.', why: '위에서부터 한 칸씩 오른쪽으로 두 칸 옮긴 모양이 두 번 나와요. 체스의 말처럼 뛰는 자리예요.',
    fresh: () => ({ c: [L.BEAM.fix] }),
    mount(b, S, api) {
      add(b, table('night', '#24407e', 6) + grid(36, i => { const [x, y] = xy(i); return `<rect x="${x - 40}" y="${y - 40}" width="80" height="80" rx="9" fill="${(i % 6 + (i / 6 | 0)) % 2 ? '#3a5ca0' : '#4a72bc'}" stroke="#17244c" stroke-width="2"/>`; }).join(''));
      const ray = add(b, ''), g = add(b, ''), hit = add(b, '');
      grid(36, i => { const [x, y] = xy(i), e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<rect x="${x - 42}" y="${y - 42}" width="84" height="84" fill="transparent"/>`; hit.appendChild(e); press(e, `${(i / 6 | 0) + 1}째 줄 ${i % 6 + 1}째 칸`, () => { const c = S.st.c; if (i === L.BEAM.fix) { sfx('no'); return api.say('이 등불은 붙박이예요'); } if (c.includes(i)) S.st.c = c.filter(v => v !== i); else if (c.length >= 6) { sfx('no'); return api.say('등불은 여섯 개뿐이에요'); } else S.st.c = [...c, i]; sfx('put'); draw(); api.save(); }); });
      const t = add(b, ''), draw = () => { const x = L.beamClash(S.st.c), bad = new Set(x.flat()); ray.innerHTML = x.map(([p, q]) => `<path d="M${xy(p)}L${xy(q)}" stroke="#ff5a4a" stroke-width="13" opacity=".75" stroke-linecap="round"/><path d="M${xy(p)}L${xy(q)}" stroke="#ffe0b0" stroke-width="4" stroke-linecap="round"/>`).join(''); g.innerHTML = S.st.c.map(k => `<g transform="translate(${xy(k)})">${lamp(bad.has(k) ? '#ffb08a' : '#ffe98f')}${k === L.BEAM.fix ? '<circle cx="0" cy="22" r="4" fill="#ffd55c" stroke="#5a1420" stroke-width="2"/>' : ''}</g>`).join(''); t.innerHTML = W(300, 576, 19, `등불 ${S.st.c.length} / 6`); };
      return draw;
    },
    done: s => s.c.length === 6 && !L.beamClash(s.c).length, steps: () => L.BEAM.answer.map((_, i) => ({ c: L.BEAM.answer.slice(0, i + 1).map((x, y) => y * 6 + x) })),
  });
}

// 조개 저울 ----------------------------------------------------
{
  const conch = s => `<g transform="scale(${s})">${cut('M-26 18q-10-30 14-38 6-14 16-6 22 0 26 22 4 24-22 30-22 6-34-8z', '#f5c26a', 3)}<path d="M-12-18q22 4 20 22-2 14-16 12-10-4-4-12" fill="none" stroke="#9a5a18" stroke-width="3" stroke-linecap="round"/></g>`, star = s => `<g transform="scale(${s})">${cut('M0-30q6 0 9 17 20-3 21 3 0 6-15 16 8 18 3 22-6 3-18-10-12 13-18 10-5-4 3-22-15-10-15-16 1-6 21-3 3-17 9-17z', '#ef7a5a', 3)}<g fill="#ffd0b0"><circle r="3"/><circle cy="-16" r="2.4"/><circle cx="14" cy="-5" r="2.4"/><circle cx="-14" cy="-5" r="2.4"/><circle cx="9" cy="14" r="2.4"/><circle cx="-9" cy="14" r="2.4"/></g></g>`, clam = s => `<g transform="scale(${s})">${cut('M0 25Q-34 10-27-11q7-16 27-16t27 16Q34 10 0 25z', '#b8a4e0', 3)}<path d="M0 23V-24M0 23L-15-21M0 23L15-21" stroke="#5a3f8c" stroke-width="2.4"/></g>`;
  const row = (n, f, x, y, d) => grid(n, i => `<g transform="translate(${x + (i - (n - 1) / 2) * d} ${y})">${f}</g>`).join('');
  const scale = (x, y, l, r, w = 236) => `<g transform="translate(${x} ${y})"><path d="M-7 0h14l8 46h-30z" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/><path d="M${-w / 2} 0H${w / 2}" stroke="#5a3208" stroke-width="11" stroke-linecap="round"/><path d="M${-w / 2} 0H${w / 2}" stroke="#f0cc72" stroke-width="5" stroke-linecap="round"/>${[-1, 1].map(q => `<path d="M${q * w / 4 - 55} -4h110q-8 13-24 13h-62q-16 0-24-13z" fill="url(#brass)" stroke="#5a3208" stroke-width="3" stroke-linejoin="round"/>`).join('')}${l}${r}</g>`;
  put({
    id: 'shell', name: '조개 저울', lv: 2, who: '보름', say: '빵 재료 저울로 바닷가에서 주운 걸 달아 봤어요. 하나만 더 알면 돼요.', color: '#c0a4e4', motif: '조개', check: 1,
    text: '위의 두 저울은 똑바로 균형이 맞아요. 아래 저울도 맞으려면 불가사리 하나에 조개를 몇 개 놓아야 할까요?',
    hints: ['둘째 저울을 두 배로 해 보세요. 불가사리가 둘이 되면 첫째 저울을 쓸 수 있어요.', '소라 둘과 불가사리 둘은 조개 스무 개예요. 불가사리 둘은 소라 셋과 같고요.', '그러면 소라 다섯이 조개 스무 개, 소라 하나가 조개 네 개예요. 열 개에서 네 개를 빼 보세요.'],
    clue: '아기 고래는 덕배의 배 여섯 척만큼 무겁다. 물이 깊을 때가 아니면 동굴에서 못 나온다.', why: '소라 5개 = 조개 20개라 소라는 조개 4개, 불가사리는 10−4 = 6개예요.',
    fresh: () => ({ n: 0, t: 0 }),
    mount(b, S, api) {
      add(b, table('wood', '#4f9080', 10) + scale(158, 130, row(2, star(.86), -59, -28, 48), row(3, conch(.62), 59, -22, 34)) + scale(442, 130, `<g transform="translate(-82 -24)">${conch(.72)}</g><g transform="translate(-34 -28)">${star(.8)}</g>`, `${row(5, clam(.38), 59, -14, 20)}${row(5, clam(.38), 59, -34, 20)}`) + W(442, 226, 21, '조개 10개') + W(158, 226, 21, '불가사리 2 · 소라 3') + `<path d="${rr(36, 246, 528, 322, 20)}" fill="#0b1230" opacity=".35"/>`);
      const bar = add(b, ''), n = add(b, '');
      const mk = (x, t, d) => { const g = add(b, btn(92, 62, t)); at(g, x, 520); press(g, d > 0 ? '조개 하나 더 놓기' : '조개 하나 빼기', () => { const v = S.st.n + d; if (v < 0 || v > 12) return; S.st = { n: v, t: 0 }; sfx(d > 0 ? 'put' : 'tap'); draw(); api.save(); }); return g; };
      mk(180, '−', -1); mk(420, '+', 1);
      const draw = () => { const a = S.st.t * 7, k = S.st.n; bar.innerHTML = `<g transform="translate(300 412)"><path d="M-10 0h20l12 60h-44z" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/><g transform="rotate(${a})"><path d="M-190 0H190" stroke="#5a3208" stroke-width="15" stroke-linecap="round"/><path d="M-190 0H190" stroke="#f0cc72" stroke-width="7" stroke-linecap="round"/>${[-1, 1].map(q => `<path d="M${q * 110 - 84} -6h168q-12 18-34 18h-100q-22 0-34-18z" fill="url(#brass)" stroke="#5a3208" stroke-width="3"/>`).join('')}<g transform="translate(-110 -42)">${star(1.2)}</g>${grid(k, i => `<g transform="translate(${110 - 62 + i % 6 * 25} ${-22 - (i / 6 | 0) * 30})">${clam(.52)}</g>`).join('')}</g><circle r="9" fill="#ef4b3a" stroke="#5a3208" stroke-width="3"/></g>`; n.innerHTML = W(300, 532, 34, `${k}개`); };
      return draw;
    },
    done: s => s.n === L.SHELL.star, no: (s, api) => { s.t = s.n < 6 ? -1 : 1; api.redraw(); return s.n < 6 ? '불가사리 쪽이 더 무거워요' : '조개 쪽이 더 무거워요'; },
    steps: () => grid(6, i => ({ n: i + 1, t: 0 })),
  });
}

// 바위섬 다리 --------------------------------------------------
{
  const U = 82, O = 54, xy = ([x, y]) => [O + x * U + 10 - 10, O + y * U], E = L.bridgeEdges, I = L.BRIDGE.isl;
  const D = 60;
  put({
    id: 'bridge', name: '바위섬 다리', lv: 3, who: '여울', say: '바위섬마다 필요한 다리 수가 적혀 있어요. 다 걸어서 갈 수 있게 이어 주세요!', color: '#8ccfc0', motif: '물결',
    text: '바위섬을 이웃 섬으로 끌거나 두 섬을 차례로 눌러 다리를 놓으세요. 섬에 적힌 수만큼 다리가 이어지고, 모든 섬이 하나로 이어져야 해요. 같은 두 섬 사이는 두 개까지, 다리끼리는 못 엇갈려요.',
    hints: ['이웃이 적은 섬부터 보세요. 6이 적힌 섬은 세 쪽으로만 이을 수 있으니 모두 두 개씩이에요.', '6이 적힌 섬 둘에서 나가는 다리를 두 개씩 놓으세요. 그러면 옆 섬들의 남은 수가 줄어요.', '1끼리만 이으면 그 둘이 외딴섬이 돼요. 모두 이어져야 한다는 것도 잊지 마세요.'],
    clue: '바위섬마다 다리가 놓였다. 마을 사람들이 물길 양쪽에서 지켜볼 수 있다.', why: '세 쪽으로만 뻗는 6은 모두 두 개씩일 수밖에 없어요. 거기서 시작하면 나머지가 따라와요.',
    fresh: () => ({ n: E.map(() => 0) }),
    mount(b, S, api) {
      const X = I.map(([x, y]) => [96 + (x - 1) * 102, 70 + y * 78]);
      add(b, table('sea', '#2a8fa8', 9)); const br = add(b, ''), live = add(b, ''); let sel = -1;
      const cyc = (i, j) => { const k = E.findIndex(e => e.includes(i) && e.includes(j)); if (k < 0) { sfx('no'); return api.say('바로 이어지는 이웃 섬이 아니에요'); } const v = (S.st.n[k] + 1) % 3; if (v === 1 && E.some((e, q) => S.st.n[q] && L.bridgeCross(e, E[k]))) { sfx('no'); return api.say('다리끼리 엇갈려요'); } S.st.n[k] = v; sfx(v ? 'put' : 'tap'); draw(); api.save(); };
      const N = X.map(([x, y], i) => { const g = add(b, `<circle cx="${x}" cy="${y}" r="42" fill="transparent"/><circle class="r" cx="${x}" cy="${y}" r="38" fill="#ffe27a"/><ellipse cx="${x}" cy="${y + 7}" rx="37" ry="34" fill="#dff6f2" opacity=".5"/>${cut(`M${x - 32} ${y + 4}q-2-30 26-34 34-2 38 26 4 30-26 36-34 4-38-28z`, '#b8a98c', 5, 3.4)}<path d="M${x - 26} ${y - 8}q8-22 28-20 24 0 28 18-14 10-28 6-16 6-28-4z" fill="#6cbf6a" stroke="#2a6a40" stroke-width="2.6"/><circle class="n" cx="${x}" cy="${y + 1}" r="20" fill="#fffaf0" stroke="#33496b" stroke-width="3"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="26" font-weight="700" fill="${C.ink}">${I[i][2]}</text>`);
        hand(g, { down: () => { }, move: p => { live.innerHTML = `<path d="M${X[i]}L${p}" stroke="#fff6d8" stroke-width="8" stroke-dasharray="3 14" stroke-linecap="round"/>`; }, up: (p) => { live.innerHTML = ''; if (!p) return; const dx = p[0] - x, dy = p[1] - y, h = Math.abs(dx) > Math.abs(dy); let j = -1; E.forEach(e => { if (!e.includes(i)) return; const o = e[0] === i ? e[1] : e[0]; if (h ? X[o][1] === y && Math.sign(X[o][0] - x) === Math.sign(dx) : X[o][0] === x && Math.sign(X[o][1] - y) === Math.sign(dy)) j = o; }); sel = -1; if (j >= 0) cyc(i, j); else draw(); }, tap: () => pick(i) }); key(g, `섬 ${i + 1}, 다리 ${I[i][2]}개`, () => pick(i)); return g; });
      const pick = i => { if (sel < 0) { sel = i; sfx('tap'); draw(); } else { const s = sel; sel = -1; if (s !== i) cyc(s, i); draw(); } };
      const draw = () => { br.innerHTML = E.map(([i, j], k) => { const v = S.st.n[k], [a, c] = [X[i], X[j]], h = a[1] === c[1]; return grid(v, q => { const o = v === 2 ? (q ? 10 : -10) : 0, d = `M${a[0] + (h ? 0 : o)} ${a[1] + (h ? o : 0)}L${c[0] + (h ? 0 : o)} ${c[1] + (h ? o : 0)}`; return `<path d="${d}" stroke="#04121c" stroke-width="15" opacity=".3" transform="translate(2 6)"/><path d="${d}" stroke="#4a2414" stroke-width="15"/><path d="${d}" stroke="#d9a060" stroke-width="10"/><path d="${d}" stroke="#7a4a24" stroke-width="10" stroke-dasharray="2.4 9"/>`; }).join(''); }).join(''); N.forEach((g, i) => { const s = E.reduce((t, e, k) => t + (e.includes(i) ? S.st.n[k] : 0), 0), c = g.querySelector('.n'); g.querySelector('.r').style.opacity = sel === i ? 1 : 0; c.setAttribute('fill', s === I[i][2] ? '#a9e6a0' : s > I[i][2] ? '#ff9a8a' : '#fffaf0'); }); };
      return draw;
    },
    done: s => L.bridgeDone(s.n), steps: () => { const n = E.map(() => 0); return L.BRIDGE.sol.map(([i, j, v]) => { n[E.findIndex(e => e[0] === i && e[1] === j)] = v; return { n: [...n] }; }); },
  });
}

// 등불 하나로 밤다리 -------------------------------------------
{
  const X = i => 82 + i * 96;
  put({
    id: 'night', name: '등불 하나로 밤다리', lv: 3, who: '덕배', say: '등불은 하나, 기름은 15분 치요. 나는 다리가 아파 8분은 걸리는데.', color: '#8a96c8', motif: '등불',
    text: '네 사람이 15분 안에 모두 건너게 하세요. 다리에는 두 명까지 오르고, 건널 때는 꼭 등불이 있어야 해요. 둘이 가면 느린 사람 걸음에 맞춰요.',
    hints: ['가장 빠른 여울이가 한 명씩 데려다주면 18분이 걸려요. 어디서 시간을 아낄까요?', '느린 두 사람이 따로 건너면 6분과 8분을 다 써요. 같이 건너면 8분이면 돼요.', '여울이와 반디가 먼저 건너고 한 명이 등불을 가져와요. 이번엔 은초와 덕배가 함께 건너고, 건너편에 남아 있던 빠른 사람이 등불을 가져오세요.'],
    clue: '마을 사람 넷이 등불 하나로 동굴 앞에 모였다. 밖에서 어미 고래의 노래가 들렸다.', why: '느린 둘을 한 번에 보내려면 등불을 돌려줄 빠른 사람이 건너편에 미리 가 있어야 해요. 2+1+8+2+2=15분이에요.',
    fresh: () => ({ far: [0, 0, 0, 0], side: 0, on: [], t: 0 }),
    mount(b, S, api) {
      add(b, table('night', '#2a3f78', 3) + `<path d="M19 178q140 22 281 4t281 8V40q0-21-21-21H40q-21 0-21 21z" fill="#3f7f5a" stroke="#14382c" stroke-width="4"/><path d="M19 420q140-22 281-2t281-4v146q0 21-21 21H40q-21 0-21-21z" fill="#3f7f5a" stroke="#14382c" stroke-width="4"/><path d="M19 200h562v196H19z" fill="#173a6b" opacity=".6"/><path d="M50 250q20-10 40 0t40 0M430 230q20-10 40 0t40 0M70 350q20-10 40 0t40 0M440 340q20-10 40 0t40 0" stroke="#9fd0f0" stroke-width="3" fill="none" opacity=".5"/>${grid(9, i => cut(rr(238, 178 + i * 27, 124, 21, 5), '#b9804a', 3, 2.6)).join('')}<path d="M238 172v252M362 172v252" stroke="#5a3218" stroke-width="7"/>` + W(90, 52, 20, '동굴') + W(90, 566, 20, '마을'));
      const lamp = add(b, `<circle r="80" fill="url(#glow)"/>${cut('M-13 16v-30h26v30z', '#ffe98f', 3, 3)}${cut('M-18-12h36L8-24H-8z', '#ef4b3a', 0, 3)}${cut(rr(-18, 14, 36, 10, 4), '#ef4b3a', 0, 3)}`); lamp.classList.add('mv'); lamp.style.pointerEvents = 'none';
      const N = L.NIGHT.who.map(([n, w], i) => { const g = add(b, `<ellipse class="s1" cx="3" cy="44" rx="36" ry="10" fill="#04121c" opacity=".5"/><rect x="-44" y="-50" width="88" height="100" fill="transparent"/><g transform="translate(-42 -48)">${who(n, .42)}</g><path d="${rr(8, 14, 44, 30, 9)}" fill="#ffd55c" stroke="#33496b" stroke-width="3"/>${T(30, 37, 21, w + '분')}`); g.classList.add('mv'); press(g, `${n} ${w}분`, () => { const s = S.st; if (s.on.includes(i)) s.on = s.on.filter(v => v !== i); else if (s.far[i] !== s.side) { sfx('no'); return api.say('등불이 저쪽에 있어요'); } else if (s.on.length === 2) { sfx('no'); return api.say('다리에는 두 명까지만 올라요'); } else s.on = [...s.on, i]; sfx('put'); draw(); api.save(); }); return g; });
      const bt = add(b, btn(136, 54, '건너기')); at(bt, 480, 298);
      press(bt, '건너기', () => { const s = S.st; if (!s.on.length) { sfx('no'); return api.say('건널 사람을 한두 명 눌러 주세요'); } const t = s.t + Math.max(...s.on.map(i => L.NIGHT.who[i][1])), far = s.far.map((v, i) => s.on.includes(i) ? 1 - v : v); S.st = { far, side: 1 - s.side, on: [], t }; sfx('slide'); draw(); api.save(); if (t > L.NIGHT.max) { sfx('no'); api.say(`${t}분이 지나 등불이 꺼졌어요. 되돌리거나 처음부터 해요`); } });
      const t = add(b, ''), draw = () => { const s = S.st; N.forEach((g, i) => { const k = s.on.indexOf(i); k >= 0 ? at(g, 270 + k * 62, s.side ? 230 : 372) : at(g, X(i) + 60, s.far[i] ? 116 : 488); }); at(lamp, 528, s.side ? 110 : 480); lamp.style.opacity = s.t > 15 ? .35 : 1; t.innerHTML = W(112, 304, 30, `${s.t} / 15분`, s.t > 15 ? '#ff9a8a' : '#ffe27a'); };
      return draw;
    },
    done: s => s.far.every(Boolean) && s.t <= L.NIGHT.max, steps: () => { const o = [], s = { far: [0, 0, 0, 0], side: 0, on: [], t: 0 }; for (const g of [[0, 1], [0], [2, 3], [1], [0, 1]]) { s.on = g; o.push(structuredClone(s)); s.far = s.far.map((v, i) => g.includes(i) ? 1 - v : v); s.side = 1 - s.side; s.t += Math.max(...g.map(i => L.NIGHT.who[i][1])); s.on = []; o.push(structuredClone(s)); } return o; },
  });
}

// 성냥 셈 ------------------------------------------------------
{
  const w = 74, h = 78, X0 = [66, 270, 456], Y0 = 206, pos = k => { if (k === 21) return [206, Y0 + h, 90]; const x = X0[k / 7 | 0], [a, c, r] = [[w / 2, 0, 0], [0, h / 2, 90], [w, h / 2, 90], [w / 2, h, 0], [0, h * 1.5, 90], [w, h * 1.5, 90], [w / 2, h * 2, 0]][k % 7]; return [x + a, Y0 + c, r]; };
  const stick = (f = '#f3d9a4', tip = '#e5402f') => `<path d="M-31 5h62" stroke="#04121c" stroke-width="12" stroke-linecap="round" opacity=".35"/><path d="M-31 0h62" stroke="#6b3f1c" stroke-width="15" stroke-linecap="round"/><path d="M-31 0h60" stroke="${f}" stroke-width="10" stroke-linecap="round"/><path d="M-28-3h54" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>${tip ? ball(30, 0, 8.5, tip, 0) : ''}`;
  put({
    id: 'sum', name: '성냥 셈', lv: 1, who: '끼루', say: '끼룩! 셈이 틀렸잖아. 성냥 한 개만 옮기면 맞는대.', color: '#f0b060', motif: '등불',
    text: '성냥을 딱 한 개만 옮겨 셈을 맞게 고치세요. 빈자리에 끌어 놓으면 돼요.',
    hints: ['숫자만 고칠 수 있는 건 아니에요.', '더하기는 성냥 두 개로 되어 있어요. 하나를 빼면 무엇이 될까요?', '더하기의 세로 성냥을 빼서 3의 왼쪽 위에 놓아 보세요.'],
    clue: '셈을 고치니 남은 날이 나왔다. 어미 고래는 오늘 밤이 지나면 떠난다.', why: '더하기에서 성냥 하나를 빼 3에 붙이면 9 − 5 = 4예요. 기호도 성냥이라는 게 열쇠였어요.',
    fresh: () => ({ s: [...L.sumStart] }),
    mount(b, S, api) {
      add(b, table('felt', '#2f6f8c', 4) + grid(22, k => { const [x, y, r] = pos(k); return `<path d="M-30 0h60" transform="translate(${x} ${y}) rotate(${r})" stroke="#0b1230" stroke-width="13" stroke-linecap="round" opacity=".28"/>`; }).join('') + `<g transform="translate(206 ${Y0 + h})">${stick('#c9b28a', '#8a5a4a')}</g><g transform="translate(400 ${Y0 + h - 16})">${stick('#c9b28a', '#8a5a4a')}</g><g transform="translate(400 ${Y0 + h + 16})">${stick('#c9b28a', '#8a5a4a')}</g>`);
      const N = S.st.s.map((_, i) => { const g = add(b, `<path d="M-40-20h80v40h-80z" fill="transparent"/>${stick()}`); g.classList.add('mv'); let r = 0; const near = p => { let m = 62, q = null; grid(22, k => { if (S.st.s.includes(k) && k !== S.st.s[i]) return; const [x, y] = pos(k), d = Math.hypot(x - p[0], y - p[1]); if (d < m) m = d, q = k; }); return q; }; hand(g, { down: () => { b.appendChild(g); r = pos(S.st.s[i])[2]; sfx('pick'); }, move: p => { const q = near(p); if (q != null) r = pos(q)[2]; at(g, ...p, ` rotate(${r}deg)`); }, up: p => { const q = p && near(p); if (q != null && q !== S.st.s[i]) { const t = [...S.st.s]; t[i] = q; if (L.sumStart.filter(k => !t.includes(k)).length > 1) { sfx('no'); api.say('한 개만 옮길 수 있어요. 옮긴 성냥을 먼저 제자리에 돌려놓으세요'); } else { S.st.s = t; sfx('put'); } } draw(); api.save(); }, tap: () => draw() }); return g; });
      const t = add(b, ''), draw = () => { N.forEach((g, i) => { const [x, y, r] = pos(S.st.s[i]); at(g, x, y, ` rotate(${r}deg)`); }); const { d, plus } = L.sumRead(S.st.s); t.innerHTML = W(300, 470, 28, d.every(v => v >= 0) ? `${d[0]} ${plus ? '+' : '−'} ${d[1]} = ${d[2]}` : '숫자가 아닌 게 있어요') + W(300, 110, 22, `옮긴 성냥 ${L.sumStart.filter(k => !S.st.s.includes(k)).length} / 1`); };
      return draw;
    },
    done: s => L.sumDone(s.s), steps: () => [{ s: L.sumStart.map(k => k === 21 ? 1 : k) }],
  });
}

// 별자리 숫자 --------------------------------------------------
{
  const V = [[300, 92], [201, 250], [102, 408], [300, 408], [498, 408], [399, 250]];
  put({
    id: 'star', name: '별자리 숫자', lv: 2, who: '은초', say: '별마다 1부터 6까지 하나씩, 세 변의 합이 모두 같아지게 넣으면 물때가 나온단다.', color: '#9a8fe0', motif: '별',
    text: '1부터 6까지를 별 여섯 개에 하나씩 넣어, 세모의 세 변마다 별 세 개의 합이 모두 10이 되게 하세요.',
    hints: ['세 변의 합을 모두 더하면 30이에요. 그런데 1부터 6까지 더하면 21이에요. 왜 다를까요?', '꼭짓점 별은 두 번씩 더해져요. 그래서 꼭짓점 세 수의 합은 30−21=9예요.', '꼭짓점에 1, 3, 5를 넣어 보세요. 나머지는 10에서 빼면 나와요.'],
    clue: '별자리 숫자로 물때를 알아냈다. 오늘 물이 가장 깊은 때는 저녁 8시다.', why: '꼭짓점의 합이 9여야 하고, 그 가운데 1, 3, 5만 나머지를 겹치지 않게 만들어요.',
    fresh: () => ({ a: [0, 0, 0, 0, 0, 0] }),
    mount(b, S, api) {
      add(b, table('night', '#35308a', 12) + L.STAR.sides.map(s => `<path d="M${s.map(i => V[i]).join('L')}" stroke="#c9d0ff" stroke-width="7" opacity=".55" stroke-dasharray="3 12" stroke-linecap="round"/>`).join('') + V.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="47" fill="#1a1c58" stroke="#c9d0ff" stroke-width="4" stroke-dasharray="8 7"/>`).join('') + `<path d="${rr(34, 474, 532, 96, 20)}" fill="#0b1230" opacity=".45"/>`);
      const sm = add(b, ''), home = i => [80 + i * 88, 522], N = grid(6, i => { const g = add(b, `<circle r="46" fill="transparent"/>${cut('M0-42q6 0 13 20 25-2 28 5 2 7-19 21 9 23 3 28-7 4-25-12-18 16-25 12-6-5 3-28-21-14-19-21 3-7 28-5 7-20 13-20z', '#ffd84a', 5, 3.4)}${shine(-9, -16, 8, 4, -50, .8)}${T(0, 13, 34, i + 1)}`); g.classList.add('mv'); const v = i + 1; const set = k => { const a = S.st.a, o = a.indexOf(v); if (k >= 0) { const w = a[k]; if (o >= 0) a[o] = w; a[k] = v; } else if (o >= 0) a[o] = 0; sfx('put'); draw(); api.save(); if (S.st.a.every(Boolean) && !L.starDone(S.st.a)) api.say('세 변의 합이 모두 10은 아니에요'); }; hand(g, { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, ...p), up: p => { let k = -1, m = 62; if (p) V.forEach((q, j) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) m = d, k = j; }); set(k); }, tap: () => set(S.st.a.includes(v) ? -1 : S.st.a.indexOf(0)) }); key(g, `별 ${v}`, () => { let k = S.st.a.indexOf(v); do k++; while (k < 6 && S.st.a[k]); set(k < 6 ? k : -1); }); return g; });
      const M = [[128, 224], [300, 452], [472, 224]], draw = () => { N.forEach((g, i) => { const k = S.st.a.indexOf(i + 1); at(g, ...(k >= 0 ? V[k] : home(i))); }); sm.innerHTML = L.STAR.sides.map((s, i) => { const t = s.reduce((q, j) => q + S.st.a[j], 0), f = s.every(j => S.st.a[j]); return W(M[i][0], M[i][1] + 8, 28, t || '', f ? t === 10 ? '#b9f0a8' : '#ff9a8a' : '#fffaf0'); }).join(''); };
      return draw;
    },
    done: s => L.starDone(s.a), steps: () => { const a = [0, 0, 0, 0, 0, 0]; return [[0, 1], [2, 5], [4, 3], [1, 4], [3, 2], [5, 6]].map(([k, v]) => { a[k] = v; return { a: [...a] }; }); },
  });
}

// 좁은 부두 자리 바꾸기 ----------------------------------------
{
  const X = i => 66 + i * 78;
  const boat = (d, f) => `<g transform="scale(${d} 1)">${cut('M-34 12h62q14-2 16-12-6 32-24 36h-40q-16-4-14-24z', f, 5, 3.4)}<path d="M-32 18h58" stroke="#fff" stroke-width="5"/><path d="M-4 12V-46" stroke="#5a3218" stroke-width="5"/>${cut('M2-44Q32-24 30 4H2z', '#fffaf0', 3, 3)}${cut('M-10-40Q-28-20-28 2h18z', mix(f, '#ffffff', .45), 2, 3)}</g>`;
  put({
    id: 'swap', name: '좁은 부두', lv: 3, who: '덕배', say: '빨간 배는 오른쪽, 파란 배는 왼쪽으로만 가오. 뒤로는 못 물러나고.', color: '#80b4e0', motif: '물결',
    text: '빨간 배 셋과 파란 배 셋의 자리를 통째로 바꾸세요. 배는 앞의 빈자리로 한 칸 가거나, 맞은편 색 배 하나를 넘어 빈자리로 갈 수 있어요.',
    hints: ['같은 색 배 둘이 나란히 붙어 상대를 막으면 길이 막혀요. 색이 번갈아 서게 하세요.', '한 색이 한 칸 가면, 다음엔 다른 색이 넘어가요. 넘을 수 있으면 넘는 게 먼저예요.', '움직이는 횟수가 1, 2, 3, 3, 3, 2, 1로 이어져요. 색을 바꿔 가며 그 수만큼 움직이세요.'],
    clue: '부두의 배 여섯 척이 자리를 바꿔 길을 터 주었다. 동굴 앞이 활짝 열렸다.', why: '넘기 아홉 번, 한 칸 가기 여섯 번이라 꼭 열다섯 번이에요. 색이 번갈아 서는 가운데 모양이 고비였어요.',
    fresh: () => ({ s: [1, 1, 1, 0, -1, -1, -1], n: 0 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f8fa8', 14) + cut('M24 366h552v26H24z', '#c98a50', 6, 3.4) + grid(8, i => cut(`M${27 + i * 78 - 8} 236h16v168h-16z`, '#8f5a30', 4, 3)).join('') + `<g fill="#fffaf0" opacity=".85">${grid(7, i => `<circle cx="${X(i)}" cy="380" r="5"/>`).join('')}</g>`);
      const id = grid(6, i => i), who0 = [0, 1, 2, -1, 3, 4, 5]; let ord = null; const N = id.map(i => { const g = add(b, `<rect x="-38" y="-60" width="76" height="110" fill="transparent"/>${boat(i < 3 ? 1 : -1, i < 3 ? '#ef4b3a' : '#3f86d0')}`); g.classList.add('mv'); press(g, i < 3 ? `빨간 배 ${i + 1}` : `파란 배 ${i - 2}`, () => { const k = ord.indexOf(i), q = L.swapMove(S.st.s, k); if (!q) { sfx('no'); return api.say('이 배는 지금 갈 수 없어요'); } S.st = { s: q, n: S.st.n + 1 }; sfx('slide'); draw(); api.save(); if (!done(S.st) && !q.some((_, j) => L.swapMove(q, j))) api.say('모두 막혔어요. 되돌리기를 눌러 보세요'); }); return g; });
      const done = s => s.s + '' === '-1,-1,-1,0,1,1,1', t = add(b, '');
      const draw = () => { let a = 0, c = 3; ord = S.st.s.map(v => v === 1 ? a++ : v ? c++ : -1); ord.forEach((i, k) => i >= 0 && at(N[i], X(k), 312)); t.innerHTML = W(300, 470, 22, `${S.st.n}번 움직임`) + W(300, 120, 24, '빨강은 오른쪽으로 →   ← 파랑은 왼쪽으로'); };
      return draw;
    },
    done: s => s.s + '' === '-1,-1,-1,0,1,1,1', steps: () => L.bfs([1, 1, 1, 0, -1, -1, -1], s => s.map((_, i) => L.swapMove(s, i)).filter(Boolean), s => s + '' === '-1,-1,-1,0,1,1,1').map((s, n) => ({ s, n })),
  });
}

// 마지막: 고래 길 ----------------------------------------------
{
  const U = 66, O = 32, D = [[1, 0], [-1, 0], [0, 1], [0, -1]], xy = p => p === 64 ? [600, O + (L.WHALE.gate + .5) * U] : [O + (p % 8 + .5) * U, O + ((p >> 3) + .5) * U];
  put({
    id: 'whale', name: '고래 길', lv: 3, last: 1, who: '반디', say: '불은 다 껐어요. 아기 고래는 한번 헤엄치면 부딪힐 때까지 못 멈춰요. 길을 찾아 주세요!', color: '#6fb8dc', motif: '물결',
    text: '끌어서 고래가 갈 쪽을 정하세요. 고래는 바위나 벽에 닿을 때까지 똑바로 헤엄쳐요. 오른쪽 벽의 열린 문으로 나가면 돼요.',
    hints: ['문에서 거꾸로 생각하세요. 문과 같은 줄에서 오른쪽으로 헤엄치기 시작할 수 있는 자리는 어디일까요?', '문이 있는 줄에 멈추려면, 위아래로 가다가 바위에 막혀 그 줄에 서야 해요.', '어디로 가도 갇히지 않으니 마음 놓고 다녀 보세요. 가장 짧게는 열 번이에요.'],
    clue: '', why: '바위에 몸을 기대며 방향을 바꿔 바다로 나갔어요.',
    fresh: () => ({ p: L.WHALE.start, n: 0 }),
    mount(b, S, api) {
      add(b, table('sea', '#1f6fa8', 16) + `<path d="M${O} ${O}h${U * 8}v${U * 8}H${O}z" fill="#0b2a5c" opacity=".22"/><path d="${grid(7, i => `M${O + (i + 1) * U} ${O}v${U * 8}M${O} ${O + (i + 1) * U}h${U * 8}`).join('')}" stroke="#bfeaf6" stroke-width="1.6" opacity=".22"/><path d="M${O + 8 * U - 4} ${O + U + 3}h44v${U - 6}h-44z" fill="#2f9fc8"/><circle cx="582" cy="${O + 1.5 * U}" r="40" fill="url(#glow)" opacity=".9"/><path d="M566 ${O + 1.5 * U - 13}l16 13-16 13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + L.WHALE.rock.map((k, i) => { const [x, y] = xy(k); return `<ellipse cx="${x}" cy="${y + 14}" rx="33" ry="22" fill="#dff6ff" opacity=".35"/>${cut(`M${x - 29} ${y + 18}q-6-30 ${10 + i % 3 * 5}-42 ${12 + i % 2 * 6}-12 26 2 20 10 ${20 - i % 3 * 5} 40-28 12-56 0z`, ['#8a93a8', '#9a8f9c', '#7f98a0'][i % 3], 5, 3.4)}${shine(x - 6, y - 14, 9, 4, -34, .5)}`; }).join(''));
      const tr = add(b, ''), hit = add(b, '<rect x="20" y="20" width="560" height="560" fill="transparent"/>'), g = add(b, `<g class="w">${whale(.5)}</g>`); g.classList.add('mv'); g.style.pointerEvents = 'none'; let face = 1, path = [];
      const go = d => { const r = L.whaleGo(S.st.p, ...d); if (r.p === S.st.p) { sfx('no'); return; } if (d[0]) face = -d[0]; path = [S.st.p, r.p]; S.st = { p: r.p, n: S.st.n + 1 }; sfx('slide'); draw(); api.save(); };
      hand(hit, { move: () => { }, up: (p, s) => p && go(swipe(p, s)), tap: p => { const [x, y] = xy(S.st.p), a = p[0] - x, c = p[1] - y; if (Math.hypot(a, c) > 26) go(Math.abs(a) > Math.abs(c) ? [Math.sign(a), 0] : [0, Math.sign(c)]); } }); arrows(hit, go, '아기 고래.');
      const t = add(b, ''); t.style.pointerEvents = 'none'; const draw = () => { at(g, ...xy(S.st.p)); g.firstChild.setAttribute('transform', `scale(${face} 1)`); if (path[1] !== S.st.p) path = []; tr.innerHTML = path.length ? `<path d="M${xy(path[0])}L${xy(path[1])}" stroke="#e8fbff" stroke-width="16" stroke-linecap="round" stroke-dasharray="1 22" opacity=".7"/>` : ''; t.innerHTML = W(300, 578, 17, `${S.st.n}번 헤엄침`); };
      return draw;
    },
    done: s => s.p === 64, steps: () => L.bfs(L.WHALE.start, p => p === 64 ? [] : D.map(d => L.whaleGo(p, ...d).p), p => p === 64).map((p, n) => ({ p, n })),
  });
}
