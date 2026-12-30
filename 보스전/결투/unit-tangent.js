/* 단원 파일: 접선의 방정식
   공용 뼈대(duel.js)는 싸움만 안다. 무엇을 묻고, 무엇을 끌어서 답하고,
   맞고 틀림을 어떻게 그려 보이는지는 모두 이 파일이 정한다.
     페이즈 1  곡선 위의 점이 주어진 접선    → 그 점을 축으로 직선을 돌린다
     페이즈 2  기울기가 주어진 접선          → 직선을 위아래로 민다
     페이즈 3  곡선 밖의 점에서 그은 접선    → 밖의 점을 축으로 직선을 돌린다
   정답은 정수 눈금 25칸 안팎 가운데 하나라 찍어서 맞히기 어렵다. */
(function (g) {
  'use strict';
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)];
  const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v };
  const val = (c, x) => c.reduce((s, k, i) => s + k * x ** i, 0);
  const der = c => c.slice(1).map((k, i) => k * (i + 1));
  const poly = (c, x = 'x') => {
    let o = '';
    for (let i = c.length - 1; i >= 0; i--) {
      const k = c[i]; if (!k) continue;
      const a = Math.abs(k), b = i ? (a === 1 ? '' : a) + x + (i > 1 ? `^{${i}}` : '') : a;
      o += o ? (k < 0 ? '-' : '+') + b : (k < 0 ? '-' : '') + b;
    }
    return o || '0';
  };
  const line = (m, k) => poly([k, m]);
  const par = v => v < 0 ? `(${v})` : `${v}`;

  /* 한 문제. value 하나(기울기 또는 y절편)를 끌어서 맞춘다. */
  function phase1(level) {
    for (;;) {
      let c, tex;
      if (level === 'basic') c = [ri(-4, 4), ri(-5, 5), 1];
      else if (level === 'applied') c = [ri(-3, 3), ri(-6, 4), ri(-2, 2), 1];
      else { const p = nz(-4, 4), q = nz(-3, 3); c = [p * q, p, q, 1]; tex = `(x^{2}${p < 0 ? '-' : '+'}${Math.abs(p)})(x${q < 0 ? '-' : '+'}${Math.abs(q)})` }
      const a = level === 'basic' ? nz(-3, 3) : nz(-2, 2), m = val(der(c), a), y = val(c, a), lim = level === 'basic' ? 10 : 14;
      if (!m || Math.abs(m) > lim || Math.abs(y) > 30 || m === y || m === a) continue;
      const d = der(c), miss = new Map();
      miss.set(-m, '크기는 맞고 부호가 반대예요.');
      if (c[1]) miss.set(m - c[1], `$${poly([0, c[1]])}$를 미분한 $${c[1]}$이 빠졌어요.`);
      if (c.length === 4) miss.set(m - 2 * a * a, `$x^{3}$을 미분하면 $3x^{2}$이에요.`);
      miss.set(y, `$${y}$는 점의 높이 $f(${a})$예요. 기울기는 $f'(${a})$예요.`);
      miss.set(a, `$${a}$는 점의 $x$좌표예요. 기울기는 $f'(${a})$예요.`);
      return {
        phase: 1, move: 'turn', label: '기울기', tex: `y=${tex || poly(c)}`, ask: `점 $(${a},\\,${y})$에서의 접선`, hint: '끌어서 직선을 돌려요',
        c, pivot: [a, y], answer: m, min: -lim - 2, max: lim + 2, start: 0, t: a, miss, center: [a, y],
        work: `$f'(x)=${poly(d)}$, $f'(${a})=${m}$`
      };
    }
  }
  function phase2(level) {
    for (;;) {
      let c, t, extra = '';
      if (level === 'deep') {
        c = [ri(-4, 4), ri(-5, 3), pick([0, 0, 3, -3]), 1]; t = nz(-2, 2);
        const m = val(der(c), t), u = -2 * c[2] / 3 - t, kT = val(c, t) - m * t, kU = val(c, u) - m * u;
        if (u === t || Math.abs(kU - c[0]) > 16 || Math.abs(kT - c[0]) > 16 || kT === kU) continue;
        extra = kT > kU ? ' ($k$가 큰 쪽)' : ' ($k$가 작은 쪽)'; c.other = kU;
      } else { c = [ri(-5, 5), ri(-4, 4), level === 'basic' ? 1 : pick([2, -1, -2, 3])]; t = nz(-3, 3) }
      const m = val(der(c), t), y = val(c, t), k = y - m * t;
      if (!m || Math.abs(m) > 9 || Math.abs(k - c[0]) > 13 || k === c[0] || k === t || k === y) continue;
      const miss = new Map();
      miss.set(-k, '크기는 맞고 부호가 반대예요.');
      if (2 * c[0] !== k) miss.set(2 * c[0] - k, '접점에서 $y$절편으로 갈 때 더하고 빼는 방향이 바뀌었어요.');
      miss.set(c[0], `$${c[0]}$는 곡선의 $y$절편이에요. 먼저 $f'(x)=${m}$인 접점을 찾아요.`);
      miss.set(y, `$${y}$는 접점의 높이예요. 거기서 $${m}\\times${par(t)}$을 빼야 $k$예요.`);
      miss.set(t, `$${t}$는 접점의 $x$좌표예요.`);
      if (c.other !== undefined) miss.set(c.other, `이것도 접선이지만 ${extra.includes('큰') ? '$k$가 작은' : '$k$가 큰'} 쪽이에요.`);
      return {
        phase: 2, move: 'slide', label: '$y$절편 $k$', tex: `y=${poly(c)}`, ask: `접선 $y=${m === 1 ? '' : m === -1 ? '-' : m}x+k$${extra}`, hint: '끌어서 직선을 밀어요',
        c, slope: m, answer: k, min: c[0] - 16, max: c[0] + 16, start: c[0], t, miss, center: [0, c[0]],
        work: `$f'(x)=${m}$에서 접점 $(${t},\\,${y})$, $k=${k}$`
      };
    }
  }
  function phase3(level) {
    for (;;) {
      let c, P, t, u = null, extra = '';
      if (level === 'basic') { const s = ri(1, 3), h = ri(-5, 5); c = [h, ri(-3, 3), 1]; P = [0, h - s * s]; t = pick([s, -s]); u = -t; extra = t > 0 ? '기울기가 큰 쪽' : '기울기가 작은 쪽' }
      else if (level === 'applied') {
        c = [ri(-3, 3), ri(-3, 3), 1]; t = ri(-3, 3); u = ri(-3, 3); if (t === u || (t + u) % 2) continue;
        const x = (t + u) / 2; P = [x, t * u + c[1] * x + c[0]]; extra = t > u ? '기울기가 큰 쪽' : '기울기가 작은 쪽';
      } else { c = [ri(-4, 4), ri(-6, 4), 0, 1]; t = nz(-2, 2); P = [0, c[0] - 2 * t ** 3] }
      const m = val(der(c), t), y = val(c, t), other = u === null ? null : val(der(c), u);
      if (!m || Math.abs(m) > 12 || m === other || m === t || Math.abs(y - P[1]) > 26) continue;
      const miss = new Map();
      miss.set(-m, '크기는 맞고 부호가 반대예요.');
      miss.set(t, `$${t}$는 접점의 $x$좌표예요. 기울기는 $f'(${t})$예요.`);
      const fp = val(der(c), P[0]);
      miss.set(fp, `$f'(${P[0]})$을 썼어요. 점 P는 곡선 위의 점이 아니에요.`);
      if (other !== null) miss.set(other, `이것도 접선이지만 ${extra.includes('큰') ? '기울기가 작은' : '기울기가 큰'} 쪽이에요.`);
      return {
        phase: 3, move: 'turn', label: '기울기', tex: `y=${poly(c)}`, ask: `점 $\\mathrm{P}(${P[0]},\\,${P[1]})$에서 그은 접선${extra ? ` (${extra})` : ''}`, hint: '점 P를 축으로 돌려요',
        c, pivot: P, outside: true, answer: m, min: -14, max: 14, start: 0, t, miss, center: [P[0], P[1] + 4],
        work: `접점을 $(t,\\,f(t))$로 두고 P를 지나게 하면 $t=${t}$, $f'(${t})=${m}$`
      };
    }
  }

  // 직선: 지금 끌어 놓은 값으로 정해지는 m, k
  const lineOf = (q, v) => q.move === 'turn' ? { m: v, k: q.pivot[1] - v * q.pivot[0] } : { m: q.slope, k: v };

  const scene = {
    // 가로 9칸이 들어오고, 세로는 눈금을 눌러 담는다(축에 눈금 값을 적는다)
    view(q, r) {
      const sx = Math.min(r.w / 8.4, r.h / 3.6), sy = sx * .165, [cx, cy] = q.center;
      const ox = r.x + r.w * (q.move === 'slide' ? .5 : .46), oy = r.y + r.h * .52;
      return { r, sx, sy, X: x => ox + (x - cx) * sx, Y: y => oy - (y - cy) * sy, ix: p => (p - ox) / sx + cx, iy: p => (oy - p) / sy + cy };
    },
    // 손가락이 가리키는 곳 → 값
    pointer(q, V, px, py) {
      const x = V.ix(px), y = V.iy(py);
      if (q.move === 'slide') return Math.round(y - q.slope * x);
      const dx = x - q.pivot[0], w = 26 / V.sx;
      if (Math.abs(dx) < w) return null;
      return Math.round((y - q.pivot[1]) / dx);
    },
    grid(c, q, V, ink) {
      const { r } = V;
      c.lineWidth = .75; c.strokeStyle = ink.grid; c.beginPath();
      const x0 = Math.ceil(V.ix(r.x)), x1 = Math.floor(V.ix(r.x + r.w)), y0 = Math.ceil(V.iy(r.y + r.h) / 5) * 5, y1 = V.iy(r.y);
      for (let x = x0; x <= x1; x++) { c.moveTo(V.X(x), r.y); c.lineTo(V.X(x), r.y + r.h) }
      for (let y = y0; y <= y1; y += 5) { c.moveTo(r.x, V.Y(y)); c.lineTo(r.x + r.w, V.Y(y)) }
      c.stroke();
      const ax = V.X(0), ay = V.Y(0), inX = ax > r.x + 4 && ax < r.x + r.w - 4, inY = ay > r.y + 4 && ay < r.y + r.h - 4;
      c.strokeStyle = ink.axis; c.lineWidth = 1.25; c.beginPath();
      if (inX) { c.moveTo(ax, r.y); c.lineTo(ax, r.y + r.h) }
      if (inY) { c.moveTo(r.x, ay); c.lineTo(r.x + r.w, ay) }
      c.stroke();
      c.fillStyle = ink.label; c.font = '500 12px "IBM Plex Sans KR",sans-serif';
      const ly = inY ? Math.min(ay + 15, r.y + r.h - 5) : r.y + r.h - 6, lx = inX ? ax + 6 : r.x + 5;
      c.textAlign = 'center'; for (let x = x0; x <= x1; x++) if (x && V.X(x) > r.x + 14 && V.X(x) < r.x + r.w - 10) c.fillText(x, V.X(x), ly);
      c.textAlign = 'left'; for (let y = y0; y <= y1; y += 5) if (y && V.Y(y) > r.y + 16 && V.Y(y) < r.y + r.h - 20) c.fillText(y, lx, V.Y(y) - 4);
    },
    ray(c, V, m, k) { const { r } = V, a = V.ix(r.x - 30), b = V.ix(r.x + r.w + 30); c.beginPath(); c.moveTo(V.X(a), V.Y(m * a + k)); c.lineTo(V.X(b), V.Y(m * b + k)); c.stroke() },
    // 겨누는 동안. 곡선은 보이지 않는다. 보이면 계산하지 않고 눈대중으로 맞춘다.
    aim(c, q, V, v, ink, time) {
      const L = lineOf(q, v);
      c.strokeStyle = ink.me; c.globalAlpha = .16; c.lineWidth = 11; scene.ray(c, V, L.m, L.k);
      c.globalAlpha = 1; c.lineWidth = 2.25; scene.ray(c, V, L.m, L.k);
      const px = q.move === 'turn' ? V.X(q.pivot[0]) : V.X(0), py = q.move === 'turn' ? V.Y(q.pivot[1]) : V.Y(L.k);
      c.fillStyle = ink.bg; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 6.5, 0, 7); c.fill(); c.stroke();
      c.lineWidth = 1; c.globalAlpha = .55; c.beginPath(); c.arc(px, py, 17 + Math.sin(time * 3) * 1.5, 0, 7); c.stroke(); c.globalAlpha = 1;
      if (q.outside) { c.fillStyle = ink.me; c.font = '600 15px "IBM Plex Sans KR",sans-serif'; c.textAlign = 'left'; c.fillText('P', px + 13, py + 22) }
    },
    // 코어는 늘 진짜 접선 위에 숨어 있다. 화면 오른쪽에서 보이는 자리를 고른다.
    core(q, V) {
      const L = lineOf(q, q.answer), { r } = V, pad = 34;
      let x = V.ix(r.x + r.w - 40), lo = r.y + pad, hi = r.y + r.h - pad;
      const y = V.Y(L.m * x + L.k);
      if (y < lo) x = (V.iy(lo) - L.k) / L.m; else if (y > hi) x = (V.iy(hi) - L.k) / L.m;
      return [V.X(x), V.Y(L.m * x + L.k)];
    },
    // 내 총알이 지나는 길(화면 좌표): 왼쪽 끝에서 오른쪽 끝까지
    path(q, V, v, hit) {
      const L = lineOf(q, v), { r } = V, at = px => { const x = V.ix(px); return [px, V.Y(L.m * x + L.k)] };
      let a = at(r.x), b = hit ? scene.core(q, V) : at(r.x + r.w);
      const cut = (p, s) => { for (const e of [r.y, r.y + r.h]) if ((e === r.y && p[1] < e) || (e !== r.y && p[1] > e)) { const x = (V.iy(e) - L.k) / L.m; return [V.X(x), e] } return p };
      return [cut(a), hit ? b : cut(b)];
    },
    // 쏜 뒤: 숨어 있던 곡선과 진짜 접선을 겹쳐 보인다. p 는 0→1
    reveal(c, q, V, v, p, ink) {
      const L = lineOf(q, q.answer), ok = v === q.answer, x0 = q.t, w = Math.max(V.ix(V.r.x + V.r.w) - x0, x0 - V.ix(V.r.x)) * p;
      c.strokeStyle = ink.boss; c.lineJoin = 'round';
      for (const [a, lw] of [[.18, 12], [1, 3]]) {
        c.globalAlpha = a; c.lineWidth = lw; c.beginPath();
        for (let i = 0; i <= 90; i++) { const x = x0 - w + 2 * w * i / 90, X = V.X(x), Y = V.Y(val(q.c, x)); i ? c.lineTo(X, Y) : c.moveTo(X, Y) }
        c.stroke();
      }
      c.globalAlpha = 1;
      if (!ok) {
        c.save(); c.globalAlpha = .5; c.setLineDash([5, 6]); c.strokeStyle = ink.me; c.lineWidth = 1.75; const W = lineOf(q, v); scene.ray(c, V, W.m, W.k); c.restore();
        c.globalAlpha = p; c.strokeStyle = ink.good; c.lineWidth = 2.5; scene.ray(c, V, L.m, L.k); c.globalAlpha = 1;
      } else { c.strokeStyle = ink.me; c.lineWidth = 2.5; scene.ray(c, V, L.m, L.k) }
      const X = V.X(q.t), Y = V.Y(val(q.c, q.t));
      c.fillStyle = ok ? ink.me : ink.good; c.beginPath(); c.arc(X, Y, 5.5, 0, 7); c.fill();
      if (q.outside) { c.strokeStyle = ink.me; c.fillStyle = ink.bg; c.lineWidth = 2; c.beginPath(); c.arc(V.X(q.pivot[0]), V.Y(q.pivot[1]), 6, 0, 7); c.fill(); c.stroke() }
    }
  };

  g.JPUnitTangent = {
    id: 'tangent_equation', boss: '접선의 저격수', title: '접선의 방정식',
    rule: '저격수의 핵은 늘 접선 위에 숨어 있다.',
    how: '기울기를 계산해 직선을 맞추고, 쏘세요.',
    phases: [{ name: '곡선 위의 점', need: 3 }, { name: '기울기가 주어진 접선', need: 3 }, { name: '곡선 밖의 점', need: 2 }],
    levels: { basic: { name: '기본', sec: 26 }, applied: { name: '응용', sec: 38 }, deep: { name: '심화', sec: 52 } },
    make: (phase, level) => [phase1, phase2, phase3][phase](level),
    why: (q, v) => q.miss.get(v) || (q.phase === 2 ? '이 직선은 곡선에 닿지 않거나 두 점에서 만나요.' : '이 직선은 곡선을 스치지 않고 지나가요.'),
    answerText: q => { const L = lineOf(q, q.answer); return `$y=${line(L.m, L.k)}$` },
    scene, lineOf, val, der
  };
})(typeof window !== 'undefined' ? window : globalThis);
