import type { MatchConfig, MatchState } from './rules/types';
import { goalOf } from './rules/types';
import type { BallState } from './physics/types';
import { groupOf, numberOf } from './rules/events';
import { POOL_COLORS } from './game/PoolGuide';

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
export function el(tag: string, props: Record<string, unknown> = {}, ...kids: (Node | string)[]): HTMLElement { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k === 'style') e.setAttribute('style', String(v)); else if (k in e) (e as unknown as Record<string, unknown>)[k] = v; else e.setAttribute(k, String(v)); e.append(...kids); return e; }
export const starRow = (n: number, of = 3) => { const s = el('span', { className: 'stars' }); s.setAttribute('aria-label', `별 ${n}개`); for (let i = 0; i < of; i++) s.append(i < n ? el('u', {}, '★') : '★'); return s; };

/** The club scoreboard: names either side, a gold rule under whoever is at the table. */
export class ScoreBoard {
  private key = '';
  constructor(private readonly host: HTMLElement) {}
  match(config: MatchConfig, state: MatchState, balls: readonly BallState[], ids: [string, string]) {
    const pool = config.discipline === 'eight-ball', shape = `m${pool}`, all = Array.from(balls);
    if (this.key !== shape || !this.host.querySelector('.side')) { this.key = shape; const side = () => el('div', { className: 'side' }, el('div', { className: 'who' }), el('div', { className: 'n' }), el('div', { className: 'sub' })); this.host.replaceChildren(side(), el('div', { className: 'mid' }, el('small', {}), el('strong', {})), side()); }
    this.host.querySelector('.mid small')!.textContent = pool ? '8볼' : config.discipline === 'three-cushion' ? '3쿠션' : '4구';
    this.host.querySelector('.mid strong')!.textContent = `${state.inning}이닝`;
    this.host.querySelectorAll<HTMLElement>('.side').forEach((side, i) => {
      const p = state.players[i], n = side.querySelector('.n')!, sub = side.querySelector('.sub')!; side.classList.toggle('on', state.currentPlayer === i && state.status === 'playing'); side.setAttribute('aria-label', `${p.name} ${p.score}점${state.currentPlayer === i ? ', 지금 차례' : ''}`);
      side.querySelector('.who')!.textContent = ids[i];
      if (!pool) { n.textContent = String(p.score); const sig = `${goalOf(config, i as 0 | 1)}`; if (sub.getAttribute('data-s') !== sig) { sub.setAttribute('data-s', sig); sub.replaceChildren(el('i', { className: `b ${i ? 'y' : 'w'}` }), `${sig}점 내기`); } return; }
      const mine = all.filter(b => numberOf(b.id, all) !== 8 && b.id !== 'white' && groupOf(numberOf(b.id, all)) === p.group), left = mine.filter(b => !b.pocketed).length;
      n.textContent = p.group ? left ? String(left) : '⑧' : ''; const sig = p.group + mine.map(b => b.pocketed ? 1 : 0).join(''); if (sub.getAttribute('data-s') === sig) return; sub.setAttribute('data-s', sig); sub.classList.toggle('balls', !!p.group);
      sub.replaceChildren(...(p.group ? mine.sort((a, b) => a.number! - b.number!).map(b => el('i', { className: `${b.number! > 8 ? 's' : ''}${b.pocketed ? ' gone' : ''}`, style: `--c:${POOL_COLORS[(b.number! - 1) % 8]}` })) : ['무늬 미정']));
    });
  }
  solo(title: string, sub: string, right: Node | string) { this.key = 'solo'; this.host.replaceChildren(el('div', { className: 'solo' }, el('b', {}, title, el('small', {}, sub)), typeof right === 'string' ? el('strong', {}, right) : right)); }
  lives(n: number, of: number) { const e = el('span', { className: 'lives' }); e.setAttribute('aria-label', `기회 ${n}번 남음`); for (let i = 0; i < of; i++) e.append(el('i', { className: i < n ? '' : 'off' })); return e; }
}

/** The textbook picture of thickness: how much of the object ball your cue ball covers. */
export function drawThickness(canvas: HTMLCanvasElement, side: number | null, cueColor: string, objectColor: string) {
  const g = canvas.getContext('2d')!, W = canvas.width, H = canvas.height, r = 36, cx = W / 2; g.clearRect(0, 0, W, H);
  const ball = (x: number, color: string, alpha: number) => { const k = g.createRadialGradient(x - 12, H / 2 - 14, 2, x, H / 2, r); k.addColorStop(0, '#fff'); k.addColorStop(.22, color); k.addColorStop(.8, color); k.addColorStop(1, '#0006'); g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.arc(x, H / 2, r, 0, 7); g.fill(); g.fillStyle = k; g.fill(); g.globalAlpha = 1; };
  if (side === null) { g.setLineDash([7, 6]); g.lineWidth = 3; g.strokeStyle = '#9aa4a7'; g.beginPath(); g.arc(cx, H / 2, r, 0, 7); g.stroke(); g.setLineDash([]); return; }
  const off = Math.max(-1, Math.min(1, side)) * r; ball(cx + off, objectColor, 1); ball(cx - off, cueColor, .72);
  g.lineWidth = 3; g.strokeStyle = '#15181b'; g.beginPath(); g.arc(cx - off, H / 2, r, 0, 7); g.stroke();
}

/** The cue in its groove. Works lying down or standing up, whichever way the page has laid it out. */
export class CueSlider {
  pull = 0; private id: number | null = null; private from = 0; private range = 240; private vertical = false;
  onGrip: () => boolean = () => false; onDraw: (p: number) => void = () => {}; onRelease: () => void = () => {}; onCancel: () => void = () => {};
  constructor(private readonly root: HTMLElement) {
    root.addEventListener('pointerdown', e => { if (e.button !== 0 || this.id !== null) return; this.measure(); if (!this.onGrip()) return; e.preventDefault(); this.id = e.pointerId; root.setPointerCapture(e.pointerId); this.from = this.vertical ? e.clientY : e.clientX;
      // Grabbing near the far end would leave no room to pull, so the travel is measured from where the finger lands.
      const b = root.getBoundingClientRect(), room = (this.vertical ? innerHeight : innerWidth) - this.from - 12; void b; this.range = Math.max(110, Math.min(this.range, room)); this.show(0, true); });
    root.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; const p = Math.max(0, Math.min(1, ((this.vertical ? e.clientY : e.clientX) - this.from) / this.range)); this.show(p, true); this.onDraw(p); });
    const end = (e: PointerEvent) => { if (e.pointerId !== this.id) return; this.id = null; if (e.type === 'pointerup') this.onRelease(); else this.onCancel(); this.show(0, false); };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
  }
  get held() { return this.id !== null; }
  drop() { if (this.id !== null) { this.id = null; this.show(0, false); } }
  measure() { const b = this.root.getBoundingClientRect(); this.vertical = b.height > b.width; this.range = Math.max(120, Math.min(300, (this.vertical ? b.height : b.width) * .66)); this.root.style.setProperty('--w', `${this.range}px`); }
  show(p: number, held: boolean, power?: number) {
    this.pull = p; const r = this.root, d = p * this.range; r.classList.toggle('held', held); r.classList.toggle('home', !held); r.style.setProperty('--p', `${d}px`);
    const fill = r.querySelector<HTMLElement>('#fill')!; fill.style[this.vertical ? 'height' : 'width'] = `${d}px`; fill.style[this.vertical ? 'width' : 'height'] = '';
    const v = Math.round((power ?? p) * 100); r.setAttribute('aria-valuenow', String(v)); r.querySelector('#pct')!.textContent = String(v);
  }
}
