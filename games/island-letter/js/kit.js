// 퍼즐 화면에서 함께 쓰는 도구
import { C } from './art.js?v=2';
const NS = 'http://www.w3.org/2000/svg';
export function add(p, html) { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.appendChild(g); return g; }
export const at = (g, x, y, more = '') => { g.style.transform = `translate(${x}px,${y}px)${more}`; };
export const pt = e => { const s = document.getElementById('board'), m = s.getScreenCTM().inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
// 누르기와 끌기를 한곳에서. move가 없으면 누르기만
export function hand(g, { down, move, up, tap }) {
  let s = null, far = false;
  g.classList.add(move ? 'grab' : 'tap');
  g.addEventListener('pointerdown', e => { if (s || e.button > 0) return; const p = pt(e); if (down && down(p) === false) return; s = p; far = false; try { g.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); });
  g.addEventListener('pointermove', e => { if (!s) return; const p = pt(e); if (!far && Math.hypot(p[0] - s[0], p[1] - s[1]) < 9) return; far = true; if (move) g.classList.add('hold'); move?.(p, s); });
  const end = e => { if (!s) return; const p = pt(e), a = s; s = null; g.classList.remove('hold'); if (e.type === 'pointercancel') { up?.(null, a); return; } far && move ? up?.(p, a) : (tap || up)?.(p, a); };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
}
export function key(g, label, fn) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', label); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); }
export const press = (g, label, fn) => { hand(g, { tap: fn }); key(g, label, fn); };
export const T = (x, y, s, t, f = C.ink, more = '') => `<text font-weight="700" x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" ${more}>${t}</text>`;
export const hhmm = m => `${(m / 60 | 0) || 12}시 ${m % 60 ? m % 60 + '분' : ''}`.trim();

// 밝은 글자에 어두운 테두리를 둘러 어떤 재질 위에서도 읽히게 한다
export const W = (x, y, s, t, f = '#fffaf0', more = '') => T(x, y, s, t, f, `class="ot" ${more}`);
import { cut, dark, ball, shine } from './art.js?v=2';
export const rr = (x, y, w, h, r = 12) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r}-${r} ${r}h${2 * r - w}q-${r} 0-${r}-${r}v${2 * r - h}q0-${r} ${r}-${r}z`;
export const plate = (x, y, w, h, f = '#fffaf0', r = 12, o = 5) => cut(rr(x, y, w, h, r), f, o, 3);
export const btn = (w, h, t, f = '#ffd55c') => `${cut(rr(-w / 2, -h / 2, w, h, 12), f, 6, 3)}${T(0, 9, 23, t)}`;
export const well = (x, y, w, h, r = 12) => `<path d="${rr(x, y, w, h, r)}" fill="#0b1230" opacity=".5"/><path d="${rr(x, y, w, h, r)}" fill="none" stroke="#0b1230" stroke-width="4"/>`;
// 옆칸으로 밀기: 끈 쪽 [dx, dy]
export const swipe = (p, s) => { const x = p[0] - s[0], y = p[1] - s[1]; return Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]; };
export const arrows = (g, fn, label) => { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'application'); g.setAttribute('aria-label', label + ' 화살표 글쇠로 움직여요'); g.addEventListener('keydown', e => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); fn(d); } }); };
