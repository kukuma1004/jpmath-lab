import { clamp, measureStroke } from './stroke.js';

export function ballGesture(button, { canPlay, read, update, unlockSound, release }) {
  const stage = button.parentElement;
  const cue = button.querySelector('#spin-cue');
  let grip = null;

  function present(next, held, amount = 0) {
    const spin = next.hook > 0.04 ? '오른쪽 회전' : next.hook < -0.04 ? '왼쪽 회전' : '직진';
    button.dataset.state = held ? 'held' : 'ready';
    button.dataset.spin = next.hook > 0.04 ? 'right' : next.hook < -0.04 ? 'left' : 'none';
    button.style.setProperty('--spin-sweep', (Math.abs(next.hook) * 0.8) + 'turn');
    cue.textContent = spin === '직진' ? '↑ 밀기' : (next.hook > 0 ? '↻ ' : '↺ ') + spin;
    update(next, held, amount, held ? (spin === '직진' ? '밀면서 끝을 휘면 훅이 걸려요.' : spin) : '투구 준비');
  }

  function dropCapture(id) {
    if (id != null && button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }

  function finish(shoot) {
    if (!grip) return;
    const hand = grip;
    grip = null;
    dropCapture(hand.id);
    present(shoot ? read() : hand.before, false);
    if (shoot && canPlay()) release();
  }

  button.addEventListener('pointerdown', event => {
    if (!canPlay() || grip || event.button !== 0) return;
    event.preventDefault();
    const before = read();
    grip = {
      id: event.pointerId, before, forward: 0, furthest: 0,
      samples: [{ x: event.clientX, y: event.clientY, time: event.timeStamp }],
      throwDistance: event.pointerType === 'touch'
        ? clamp(Math.min(window.innerWidth * 0.14, window.innerHeight * 0.12), 44, 66)
        : clamp(window.innerHeight * 0.135, 44, 104),
    };
    unlockSound();
    button.focus({ preventScroll: true });
    present({ ...before, hook: 0 }, true);
    button.setPointerCapture(event.pointerId);
  });

  function sample(event) {
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const last = grip.samples.at(-1);
    if (time >= last.time && (x !== last.x || y !== last.y)) {
      if (grip.samples.length >= 160) grip.samples.splice(1, 1);
      grip.samples.push({ x, y, time });
      grip.furthest = Math.max(grip.furthest, grip.samples[0].y - y);
    }
  }

  function move(event) {
    if (event.pointerId !== grip?.id) return;
    for (const coalesced of event.getCoalescedEvents?.() ?? []) sample(coalesced);
    sample(event);
    const { forward, aim, hook, power, loft } = measureStroke(grip.samples, grip.throwDistance, event.timeStamp);
    grip.forward = forward;
    if (grip.furthest < 8) return;
    present({ x: grip.before.x, aim, hook, power, loft }, true, (power - 0.2) / 0.8);
  }

  button.addEventListener('pointermove', move);
  button.addEventListener('pointerup', event => {
    if (event.pointerId !== grip?.id) return;
    move(event);
    finish(grip.forward >= Math.max(14, grip.throwDistance * 0.16)
      && grip.forward >= grip.furthest * 0.72);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (event.pointerId === grip?.id) finish(false);
    });
  }
  window.addEventListener('blur', () => finish(false));
  button.addEventListener('keydown', event => {
    if (!canPlay()) return;
    if (event.key === 'Escape') { finish(false); return; }
    if (grip) return;
    const next = read();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) release();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const step = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : -1;
    if (['ArrowUp', 'ArrowDown'].includes(event.key)) next.power = clamp(next.power + step * 0.1, 0.2, 1);
    else if (event.shiftKey) next.hook = clamp(next.hook + step * 0.15, -1, 1);
    else next.aim = clamp(next.aim + step * 0.08, -0.82, 0.82);
    present(next, false);
    update(next, false, 0, '방향 ' + Math.round(next.aim * 100) + ' · 회전 ' + Math.round(next.hook * 100) + ' · 세기 ' + Math.round(next.power * 100));
  });

  return {
    cancel: () => finish(false),
    position(point) {
      const rect = stage.getBoundingClientRect();
      const x = (point?.x ?? rect.left + rect.width / 2) - rect.left - stage.clientLeft;
      const y = (point?.y ?? rect.top + rect.height * 0.82) - rect.top - stage.clientTop;
      const hitSize = Math.max(52, (point?.radius ?? 19) * 2 + 16);
      const margin = hitSize / 2;
      button.style.left = clamp(x, margin, stage.clientWidth - margin) + 'px';
      button.style.top = clamp(y, margin, stage.clientHeight - margin) + 'px';
      button.style.width = hitSize + 'px';
    },
  };
}
