// 손으로 공 던지기: 옆으로 끌면 자리를 잡고, 위로 밀면 던진다. 끝을 휘면 회전이 걸린다.
import { clamp, measureStroke } from './stroke.js';

export function hand(layer, { canPlay, start, metre, change, release, drop, wake }) {
  let grip = null;
  const height = () => layer.clientHeight;

  layer.addEventListener('pointerdown', e => {
    wake();
    if (!canPlay() || grip || e.button > 0) return;
    const box = layer.getBoundingClientRect();
    if (e.clientY - box.top < box.height * 0.42) return;
    e.preventDefault();
    const s = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    const touch = e.pointerType !== 'mouse';
    grip = { id: e.pointerId, from: s, ballX: start(), x: start(), base: s, stroke: [s], reach: clamp(height() * (touch ? 0.17 : 0.15), 60, 170), low: 0 };
    try { layer.setPointerCapture(e.pointerId); } catch { /* 없는 포인터 */ }
    show(e.timeStamp);
  });

  function add(e) {
    const g = grip, s = { x: e.clientX, y: e.clientY, time: e.timeStamp }, last = g.stroke.at(-1);
    if (s.time < last.time || (s.x === last.x && s.y === last.y)) return;
    const up = g.base.y - s.y, side = Math.abs(s.x - g.base.x);
    // 아직 밀기 전이면(뒤로 빼거나 옆으로 끄는 중) 자리를 옮긴다
    if (up <= 0 || (up < 16 && side > up * 1.7)) {
      g.base = s; g.stroke = [s];
      g.x = clamp(g.ballX + (s.x - g.from.x) / metre(), -0.42, 0.42);
      g.low = Math.max(0, s.y - g.from.y);
    } else { if (g.stroke.length > 160) g.stroke.splice(1, 1); g.stroke.push(s); }
  }
  function measure(time) {
    const m = measureStroke(grip.stroke, grip.reach, time);
    return { ...m, intent: { x: grip.x, aim: clamp(grip.x + m.aim, -0.82, 0.82), hook: m.hook, power: m.power, loft: m.loft } };
  }
  function show(time) {
    const m = grip.stroke.length > 1 ? measure(time) : null, pushing = m && m.forward > 10;
    change({ x: grip.x, intent: pushing ? m.intent : null, pull: grip.low / metre(), push: pushing ? clamp(m.forward / grip.reach, 0, 1.6) : 0 });
    return m;
  }
  function move(e) {
    if (e.pointerId !== grip?.id) return;
    for (const c of e.getCoalescedEvents?.() ?? []) add(c);
    add(e);
    show(e.timeStamp);
  }
  layer.addEventListener('pointermove', move);
  layer.addEventListener('pointerup', e => {
    if (e.pointerId !== grip?.id) return;
    move(e);
    const m = grip.stroke.length > 1 ? measure(e.timeStamp) : null, far = m && m.forward >= Math.max(22, grip.reach * 0.2) && m.power >= 0.47;
    const x = grip.x;
    grip = null;
    if (far && canPlay()) release(m.intent); else drop(x);
  });
  const lose = e => { if (e.pointerId === grip?.id) { const x = grip.x; grip = null; drop(x); } };
  layer.addEventListener('pointercancel', lose);
  layer.addEventListener('lostpointercapture', lose);
  return { cancel() { if (grip) { const x = grip.x; grip = null; drop(x); } }, get held() { return Boolean(grip); } };
}
