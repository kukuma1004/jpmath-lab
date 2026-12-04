const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function releaseMotion(samples, x, y, time) {
  while (samples.length > 1 && samples[0].time < time - 86) samples.shift();
  const first = samples[0];
  const forward = first.y - y;
  const speed = clamp(forward / Math.max(26, time - first.time), 0, 1);
  if (samples.at(-1).time !== time) samples.push({ x, y, time });
  return { speed, direction: (x - first.x) / Math.max(18, forward) };
}

export function ballGesture(button, { canPlay, read, update, unlockSound, release }) {
  const stage = button.parentElement;
  const cue = button.querySelector('#spin-cue');
  let grip = null;
  let twist = null;

  function present(next, held, amount = 0) {
    const spin = next.hook > 0.04 ? '오른쪽 회전' : next.hook < -0.04 ? '왼쪽 회전' : '직진';
    button.dataset.state = held ? 'held' : 'ready';
    button.dataset.spin = next.hook > 0.04 ? 'right' : next.hook < -0.04 ? 'left' : 'none';
    button.style.setProperty('--spin-sweep', (Math.abs(next.hook) * 0.8) + 'turn');
    cue.textContent = spin === '직진' ? '↑ 밀기' : (next.hook > 0 ? '↻ ' : '↺ ') + spin;
    update(next, held, amount, held ? spin + ' · 앞으로 밀어 놓으세요.' : '투구 준비');
  }

  function dropCapture(id) {
    if (id != null && button.hasPointerCapture(id)) button.releasePointerCapture(id);
  }

  function finish(shoot) {
    if (!grip) return;
    const hand = grip;
    const second = twist?.id;
    grip = twist = null;
    dropCapture(hand.id);
    dropCapture(second);
    present(shoot ? read() : hand.before, false);
    if (shoot && canPlay()) release();
  }

  const angle = (x, y) => Math.atan2(y - grip.y, x - grip.x);
  button.addEventListener('pointerdown', event => {
    if (!canPlay() || event.button !== 0) return;
    event.preventDefault();
    if (grip) {
      if (twist || grip.stroke || event.pointerType !== 'touch') return;
      twist = { id: event.pointerId, angle: angle(event.clientX, event.clientY), x: event.clientX, y: event.clientY };
    } else {
      const before = read();
      const x = event.clientX, y = event.clientY;
      const touch = event.pointerType === 'touch';
      grip = { id: event.pointerId, x, y, originX: x, originY: y,
        stroke: false, before, distance: 0, samples: [{ x, y, time: event.timeStamp }],
        throwDistance: touch
          ? clamp(Math.min(window.innerWidth * 0.14, window.innerHeight * 0.12), 44, 66)
          : clamp(window.innerHeight * 0.135, 44, 104),
        twistDistance: touch ? 32 : clamp(window.innerWidth * 0.03, 32, 44) };
      unlockSound();
      button.focus({ preventScroll: true });
      present(before, true);
    }
    button.setPointerCapture(event.pointerId);
  });

  function move(event) {
    if (!grip) return;
    const x = event.clientX, y = event.clientY;
    const next = read();
    if (twist) {
      if (event.pointerId === twist.id) {
        twist.x = x; twist.y = y;
      } else if (event.pointerId === grip.id) {
        grip.x = x; grip.y = y;
        grip.originX = x; grip.originY = y;
      } else return;
      const a = angle(twist.x, twist.y);
      const delta = a - twist.angle;
      next.hook = clamp(next.hook + Math.atan2(Math.sin(delta), Math.cos(delta)) * 1.32, -1, 1);
      twist.angle = a;
      present(next, true);
      return;
    }
    if (event.pointerId !== grip.id) return;
    const dx = x - grip.originX;
    const dy = grip.originY - y;
    if (!grip.stroke && Math.abs(dy) <= 7 && Math.abs(dx) >= 3 && Math.abs(dx) > Math.abs(dy) * 1.7) {
      next.hook = clamp(next.hook + dx / grip.twistDistance, -1, 1);
      grip.originX = x;
      grip.samples = [{ x, y, time: event.timeStamp }];
    } else if (grip.stroke || dy > 7) {
      grip.stroke = true;
      grip.distance = Math.max(0, dy);
      const distance = Math.sqrt(clamp(grip.distance / grip.throwDistance, 0, 1));
      const { speed, direction } = releaseMotion(grip.samples, x, y, event.timeStamp);
      const strokeDirection = dx / Math.max(32, dy);
      const releaseDirection = clamp(direction - strokeDirection, -0.24, 0.24);
      next.aim = clamp(grip.before.aim + (strokeDirection + releaseDirection * speed * 0.33) * 1.25, -0.82, 0.82);
      next.power = clamp(0.29 + distance * 0.45 + speed * 0.32, 0.2, 1);
      next.loft = clamp(0.12 + speed * 0.8, 0, 1);
    }
    grip.x = x; grip.y = y;
    present(next, true, grip.stroke ? (next.power - 0.2) / 0.8 : 0);
  }

  button.addEventListener('pointermove', move);
  button.addEventListener('pointerup', event => {
    if (!grip) return;
    move(event);
    if (event.pointerId === twist?.id) {
      twist = null;
      grip.originX = grip.x; grip.originY = grip.y;
      grip.samples = [{ x: grip.x, y: grip.y, time: event.timeStamp }];
      return;
    }
    if (event.pointerId === grip.id) finish(!twist && grip.distance >= Math.max(14, grip.throwDistance * 0.16));
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (event.pointerId === grip?.id || event.pointerId === twist?.id) finish(false);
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
