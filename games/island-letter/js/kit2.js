// 4·5·6부에서 함께 쓰는 손짓과 그림 조각
import { add, at, hand, key, W, T, rr } from './kit.js?v=2';
import { cut, shine, ball } from './art.js?v=2';
import { sfx } from './sound.js?v=2';
export const grid = (n, f) => [...Array(n)].map((_, i) => f(i));
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ms 동안 f(0..1)을 부른다. 화면을 떠나면 저절로 멎는다
export function run(ms, f, end) { if (calm) { f(1); return end?.(); } const g = document.getElementById('board').firstChild, t0 = performance.now(), ease = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2; const tick = t => { if (!g.isConnected) return; const k = Math.min(1, (t - t0) / ms); f(ease(k), k); k < 1 ? requestAnimationFrame(tick) : end?.(); }; requestAnimationFrame(tick); }
export const later = (ms, f) => { const g = document.getElementById('board').firstChild; setTimeout(() => g.isConnected && f(), calm ? 0 : ms); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const panel = (x, y, w, h, r = 18, o = .45) => `<path d="${rr(x, y, w, h, r)}" fill="#0b1230" opacity="${o}"/>`;
export const paper = (x, y, w, h, f = '#fffaf0', r = 8, o = 5) => `<g transform="translate(${x} ${y})">${cut(rr(0, 0, w, h, r), f, o, 3)}</g>`;
// 어두운 관이나 밧줄 한 줄
export const cord = (d, w, c, e = '#2c140a', more = '') => `<path d="${d}" fill="none" stroke="${e}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const nogrip = g => { g.style.pointerEvents = 'none'; return g; };
// 자리에 앉은 것 둘을 바꾼다: 끌어 놓거나 차례로 두 번 누르기. st.p[자리] = 앉은 것
export function seats(b, S, api, { pos, art, label, lock = [], near = 74, ring }) {
  const fr = add(b, ''), N = art.map((h, i) => { const g = add(b, h); g.classList.add('mv'); const fixed = lock.includes(i);
    const go = k => { const p = S.st.p, a = p.indexOf(i); S.st.sel = -1; if (k >= 0 && k !== a && !lock.includes(p[k])) { [p[a], p[k]] = [p[k], p[a]]; sfx('put'); api.save(); } draw(); };
    const pick = () => { const s = S.st; if (fixed) { sfx('no'); return api.say('여기는 정해진 자리예요'); } if (s.sel < 0) { s.sel = i; sfx('tap'); } else if (s.sel === i) s.sel = -1; else return go(s.p.indexOf(s.sel)); draw(); };
    hand(g, fixed ? { tap: pick } : { down: () => { b.appendChild(g); sfx('pick'); }, move: p => at(g, ...p), up: p => { let k = -1, m = near; if (p) pos.forEach((q, j) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) m = d, k = j; }); go(k); }, tap: pick }); key(g, label[i], pick); return g; });
  const draw = () => { N.forEach((g, i) => at(g, ...pos[S.st.p.indexOf(i)])); fr.innerHTML = S.st.sel >= 0 ? ring(...pos[S.st.p.indexOf(S.st.sel)]) : ''; };
  return draw;
}
// 작은 그림들
export const shellPic = (s = 1, f = '#f7a3b8') => `<g transform="scale(${s})">${cut('M0 26Q-38 10-30-12q8-18 30-18t30 18Q38 10 0 26z', f, 3)}<path d="M0 24V-28M0 24L-18-24M0 24L18-24M0 24L-29-8M0 24L29-8" stroke="#8c3a50" stroke-width="2.4"/></g>`;
export const starPic = (s = 1, f = '#ffd84a') => `<g transform="scale(${s})">${cut('M0-32q5 0 10 20 23-1 25 4 1 6-18 17 8 21 3 25-6 3-20-11-14 14-20 11-5-4 3-25-19-11-18-17 2-5 25-4 5-20 10-20z', f, 3)}${shine(-8, -12, 7, 4, -50, .7)}</g>`;
export const anchorPic = (s = 1, f = '#6f8fb8') => `<g transform="scale(${s})">${cut('M-5-14h10V20q14-2 18-14l-7 1 12-14 7 17-6-1Q22 30 0 34q-22-4-29-25l-6 1 7-17L-16 7l-7-1q4 12 18 14z', f, 3)}${cut('M-15-14h30v8h-30z', f, 0)}<circle cy="-23" r="8" fill="none" stroke="#22334f" stroke-width="9"/><circle cy="-23" r="8" fill="none" stroke="${f}" stroke-width="4.5"/></g>`;
export const towerPic = (s = 1) => `<g transform="scale(${s})">${cut('M-13 32l6-46H7l6 46z', '#fffaf0', 3)}<path d="M-9.5 6h19l1.5 11h-22z" fill="#ef4b3a"/>${cut('M-11-14h22l-11-17z', '#ef4b3a', 0)}</g>`;
export const buoy = (r = 18, f = '#ffd55c') => `${ball(0, 0, r, f, 4)}<path d="M${-r + 1}-3q${r - 1} ${r * .5} ${2 * r - 2} 0" stroke="#fff" stroke-width="${r * .28}" fill="none"/>`;
export const rock = (s = 1, f = '#8a93a8') => `<g transform="scale(${s})">${cut('M-29 18q-6-30 14-42 18-12 30 2 20 10 16 40-28 12-60 0z', f, 5, 3.4)}${shine(-6, -14, 9, 4, -34, .5)}</g>`;
export const boatPic = (f = '#ef4b3a') => `${cut('M-28 8h56q-3 20-16 24h-26q-12-4-14-24z', f, 4, 3)}<path d="M-26 14h52" stroke="#fff" stroke-width="4"/><path d="M-2 8V-32" stroke="#5a3218" stroke-width="5"/>${cut('M3-31Q26-16 26 3H3z', '#fffaf0', 2, 2.6)}${cut('M-8-26Q-22-12-24 2h16z', '#ffd98a', 2, 2.6)}`;
export const lampPic = (s = 1, f = '#ffe98f') => `<g transform="scale(${s})"><circle r="44" fill="url(#glow)"/>${cut('M-15 18v-34h30v34z', f, 3, 3)}${cut('M-20-14h40L9-28H-9z', '#ef4b3a', 0, 3)}${cut(rr(-20, 16, 40, 11, 4), '#ef4b3a', 0, 3)}<path d="M-6-28q6-13 12 0" fill="none" stroke="#5a1420" stroke-width="4"/></g>`;
