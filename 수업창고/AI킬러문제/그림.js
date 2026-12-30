/* AI 킬러문제 · 교사용 그림 (수업창고 전용)

   다섯 문항 중 넷은 "그래프를 움직여야 보이는" 문항이다. 정지된 그림으로는
   그 움직임을 보여 줄 수 없어서, 손으로 밀 수 있는 판을 하나씩 붙였다.

     k01  t 를 밀면 현이 회전하고, 평행한 접선이 구간을 드나든다
     k02  y=t 를 위아래로 밀면 교점이 몇 개인지 센다 — 변곡접선을 지나도 안 바뀐다
     k03  p 를 밀면 접어 올린 넓이가 커진다. 8 이 되는 자리가 하나뿐이다
     k04  창을 밀고, 곡선을 통째로 올렸다 내렸다 한다. 두 넓이의 차는 안 변한다
     k05  β 를 밀면 f(0) 이 훑고 지나간다. 36 이 되는 자리가 하나뿐이다

   좌표는 가로세로 배율이 다르다. 기울기의 값은 달라지지만 평행은 평행 그대로
   보존되므로(아핀변환), k01 에서 "현과 접선이 나란하다"는 그대로 읽힌다. */
window.JPKillerFigures = (function () {
  'use strict';

  const INK = '#1f2937', GRID = '#eef0f4', AXIS = '#9aa3af';
  const CURVE = '#4c1d95', HOT = '#dc2626', COOL = '#0e7490', FILL = 'rgba(109,40,217,.16)';

  /* ── 판 하나 ─────────────────────────────────────────────────── */
  function board(host, o) {
    const cv = document.createElement('canvas');
    cv.className = 'fig-canvas';
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0;

    const px = (x) => (x - o.xmin) / (o.xmax - o.xmin) * W;
    const py = (y) => H - (y - o.ymin) / (o.ymax - o.ymin) * H;

    function size() {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth || 640; H = o.height || 260;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const b = {
      get W() { return W }, get H() { return H }, px, py, ctx,
      clear() {
        size();
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      },
      grid(stepX, stepY) {
        ctx.strokeStyle = GRID; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = Math.ceil(o.xmin / stepX) * stepX; x <= o.xmax; x += stepX) { ctx.moveTo(px(x), 0); ctx.lineTo(px(x), H) }
        for (let y = Math.ceil(o.ymin / stepY) * stepY; y <= o.ymax; y += stepY) { ctx.moveTo(0, py(y)); ctx.lineTo(W, py(y)) }
        ctx.stroke();
      },
      axes() {
        ctx.strokeStyle = AXIS; ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (o.ymin < 0 && o.ymax > 0) { ctx.moveTo(0, py(0)); ctx.lineTo(W, py(0)) }
        if (o.xmin < 0 && o.xmax > 0) { ctx.moveTo(px(0), 0); ctx.lineTo(px(0), H) }
        ctx.stroke();
      },
      curve(f, color, width) {
        ctx.strokeStyle = color || CURVE; ctx.lineWidth = width || 2.4;
        ctx.beginPath();
        let on = false;
        for (let i = 0; i <= 700; i++) {
          const x = o.xmin + (o.xmax - o.xmin) * i / 700, y = f(x);
          if (!isFinite(y) || y < o.ymin - 1e4 || y > o.ymax + 1e4) { on = false; continue }
          if (on) ctx.lineTo(px(x), py(y)); else { ctx.moveTo(px(x), py(y)); on = true }
        }
        ctx.stroke();
      },
      shade(f, a, c, color) {                       // 곡선과 x축 사이
        ctx.fillStyle = color || FILL;
        ctx.beginPath(); ctx.moveTo(px(a), py(0));
        for (let i = 0; i <= 200; i++) { const x = a + (c - a) * i / 200; ctx.lineTo(px(x), py(f(x))) }
        ctx.lineTo(px(c), py(0)); ctx.closePath(); ctx.fill();
      },
      line(x1, y1, x2, y2, color, dash, width) {
        ctx.save(); ctx.setLineDash(dash || []);
        ctx.strokeStyle = color; ctx.lineWidth = width || 1.8;
        ctx.beginPath(); ctx.moveTo(px(x1), py(y1)); ctx.lineTo(px(x2), py(y2)); ctx.stroke();
        ctx.restore();
      },
      hline(y, color, dash) { b.line(o.xmin, y, o.xmax, y, color, dash) },
      vline(x, color, dash) { b.line(x, o.ymin, x, o.ymax, color, dash) },
      /* 기울기 m 인 직선을 (x0,y0) 을 지나게 화면 끝까지 긋는다 */
      through(x0, y0, m, color, dash, width) {
        b.line(o.xmin, y0 + m * (o.xmin - x0), o.xmax, y0 + m * (o.xmax - x0), color, dash, width);
      },
      dot(x, y, color, r) {
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px(x), py(y), r || 4.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
      },
      text(x, y, s, color, align) {
        ctx.fillStyle = color || INK;
        ctx.font = '600 12px "IBM Plex Sans KR",system-ui,sans-serif';
        ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s, px(x), py(y));
      }
    };
    return b;
  }

  /* ── 미는 손잡이 ─────────────────────────────────────────────── */
  function slider(host, o, onInput) {
    const row = document.createElement('label');
    row.className = 'fig-slider';
    row.innerHTML = '<span class="fig-slider-name"></span>'
      + '<input type="range"><output class="fig-slider-val"></output>';
    row.querySelector('.fig-slider-name').textContent = o.name;
    const input = row.querySelector('input'), out = row.querySelector('output');
    input.min = o.min; input.max = o.max; input.step = o.step; input.value = o.value;
    host.appendChild(row);
    const read = () => Number(input.value);
    const show = () => { out.textContent = o.format ? o.format(read()) : read().toFixed(2) };
    input.addEventListener('input', () => { show(); onInput(read()) });
    return { get value() { return read() }, show };
  }

  function readout(host) {
    const p = document.createElement('p');
    p.className = 'fig-readout';
    host.appendChild(p);
    return p;
  }

  /* ── K01 · 현이 회전하고 접점이 구간을 드나든다 ─────────────── */
  function k01(host) {
    const f = (x) => x * (x - 3) * (x - 3), df = (x) => 3 * x * x - 12 * x + 9;
    const b = board(host, { xmin: -0.7, xmax: 7.2, ymin: -9, ymax: 62, height: 280 });
    const out = readout(host);

    function draw(t) {
      const m = f(t) / t, u = Math.sqrt((m + 3) / 3);
      const cs = [2 - u, 2 + u].filter((c) => c > 0 && c < t);
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f);
      b.line(0, f(0), t, f(t), COOL, [], 2.2);          // 현
      cs.forEach((c) => { b.through(c, f(c), df(c), HOT, [6, 4], 1.8); b.dot(c, f(c), HOT) });
      b.dot(0, 0, COOL, 4); b.dot(t, f(t), COOL, 4);
      b.vline(t, '#cbd5e1', [3, 4]);
      b.text(t, -5.5, 't', COOL);
      out.innerHTML = 'N(' + t.toFixed(2) + ') = <b>' + cs.length + '</b>'
        + ' &nbsp;·&nbsp; 현의 기울기 (t−3)² = ' + m.toFixed(2)
        + (cs.length ? ' &nbsp;·&nbsp; 접점 c = ' + cs.map((c) => c.toFixed(2)).join(', ') : '');
    }
    const s = slider(host, { name: 't', min: 0.2, max: 8, step: 0.01, value: 4 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* ── K02 · y=t 를 밀어도 변곡접선에서는 개수가 안 바뀐다 ────── */
  function k02(host) {
    const f = (x) => x * x * x * x - 4 * x * x * x;
    const b = board(host, { xmin: -1.7, xmax: 4.8, ymin: -42, ymax: 46, height: 300 });
    const out = readout(host);

    function roots(t) {                               // f(x)=t 의 서로 다른 실근
      const rs = []; let prev = f(-1.7) - t;
      for (let x = -1.7; x < 4.8; x += 0.002) {
        const cur = f(x + 0.002) - t;
        if (prev === 0 || prev * cur < 0) rs.push(x + 0.001);
        prev = cur;
      }
      return rs;
    }
    function draw(t) {
      const rs = roots(t);
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f);
      b.hline(t, HOT, [6, 4]);
      rs.forEach((r) => b.dot(r, t, HOT));
      b.dot(0, 0, '#f59e0b', 5);                      // 변곡접선의 접점
      b.line(-0.9, 0, 0.9, 0, '#f59e0b', [], 2.4);    // 그 자리의 수평 접선
      b.dot(3, -27, COOL, 5);
      b.text(0.05, 7, 'x=0 · 접선은 수평인데 극값이 아니다', '#b45309', 'left');
      b.text(3.05, -34, '극소 −27', COOL, 'left');
      out.innerHTML = 'g(' + t.toFixed(1) + ') = <b>' + rs.length + '</b>'
        + (Math.abs(t) < 0.6 ? ' &nbsp;·&nbsp; <b style="color:#b45309">t가 0을 지나도 개수가 그대로다</b>'
          : Math.abs(t + 27) < 0.6 ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기서만 개수가 바뀐다</b>' : '');
    }
    const s = slider(host, { name: 't', min: -40, max: 40, step: 0.5, value: 10, format: (v) => v.toFixed(1) }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* ── K03 · 접어 올린 넓이가 8 이 되는 자리 ──────────────────── */
  function k03(host) {
    const b = board(host, { xmin: -0.6, xmax: 3.6, ymin: -10, ymax: 26, height: 280 });
    const out = readout(host);

    function draw(p) {
      const f = (x) => Math.pow(x - p, 3), g = (x) => Math.abs(f(x)) - f(x);
      const area = p <= 0 ? 0 : p < 3 ? Math.pow(p, 4) / 2 : (Math.pow(p, 4) - Math.pow(p - 3, 4)) / 2;
      b.clear(); b.grid(1, 5); b.axes();
      if (p > 0) b.shade(g, 0, Math.min(p, 3));
      b.curve(f, '#c4b5fd', 2);
      b.curve(g, CURVE, 2.8);
      b.vline(0, '#cbd5e1', [3, 4]); b.vline(3, '#cbd5e1', [3, 4]);
      b.dot(p, 0, HOT, 5);
      b.text(p, -6, 'x=p', HOT);
      out.innerHTML = '∫₀³ g dx = <b>' + area.toFixed(2) + '</b>'
        + (Math.abs(area - 8) < 0.05 ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기가 8. p=2</b>' : '')
        + ' &nbsp;·&nbsp; 옅은 선이 f, 진한 선이 g=|f|−f';
    }
    const s = slider(host, { name: 'p', min: -0.4, max: 3.4, step: 0.01, value: 1.2 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* ── K04 · 창을 밀고, 곡선을 통째로 올렸다 내렸다 ───────────── */
  function k04(host) {
    const b = board(host, { xmin: -1.8, xmax: 3.8, ymin: -17, ymax: 12, height: 290 });
    const out = readout(host);
    let t = 0, c = 0;

    const F = (x) => x * x * x * x / 4 - x * x * x - x * x / 2 + c * x;
    const g = (u) => F(u + 2) - F(u);

    function draw() {
      const f = (x) => x * x * x - 3 * x * x - x + c;
      b.clear(); b.grid(1, 5); b.axes();
      b.shade(f, t, t + 2);
      b.curve(f);
      b.vline(t, COOL, [3, 4]); b.vline(t + 2, COOL, [3, 4]);
      b.dot(t, f(t), COOL, 4); b.dot(t + 2, f(t + 2), COOL, 4);
      b.text(t + 1, -15, '폭 2', COOL);
      out.innerHTML = 'g(' + t.toFixed(2) + ') = <b>' + g(t).toFixed(2) + '</b>'
        + ' &nbsp;·&nbsp; g(−1) = ' + g(-1).toFixed(2)
        + ' &nbsp;·&nbsp; g(1) = ' + g(1).toFixed(2)
        + ' &nbsp;·&nbsp; <b style="color:#0e7490">g(−1)−g(1) = ' + (g(-1) - g(1)).toFixed(2) + '</b>'
        + ' &nbsp; ← c를 아무리 움직여도 8';
    }
    const st = slider(host, { name: '창의 왼끝 t', min: -1.8, max: 1.8, step: 0.01, value: -1 }, (v) => { t = v; draw() });
    const sc = slider(host, { name: '상수항 c', min: -5, max: 5, step: 0.1, value: 0, format: (v) => v.toFixed(1) }, (v) => { c = v; draw() });
    return () => { t = st.value; c = sc.value; st.show(); sc.show(); draw() };
  }

  /* ── K05 · α+β=2 를 지킨 채 β 를 밀면 f(0) 이 36 을 한 번 지난다 ── */
  function k05(host) {
    const b = board(host, { xmin: -2.8, xmax: 4.8, ymin: -8, ymax: 60, height: 280 });
    const out = readout(host);

    function draw(beta) {
      const al = 2 - beta;
      const f = (x) => Math.pow(x - al, 2) * Math.pow(x - beta, 2);
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f);
      b.dot(al, 0, HOT, 5); b.dot(beta, 0, HOT, 5);
      b.dot(1, f(1), COOL, 5);
      b.line(-0.3, f(1), 2.3, f(1), COOL, [], 2.2);   // f'(1)=0 — 가운데 극대
      b.dot(0, f(0), '#f59e0b', 5);
      b.hline(36, '#f59e0b', [6, 4]);
      b.text(-2.4, 40, 'f(0)=36', '#b45309', 'left');
      b.text(1, f(1) + 6, "f′(1)=0", COOL);
      out.innerHTML = 'α = ' + al.toFixed(3) + ', β = ' + beta.toFixed(3)
        + ' &nbsp;·&nbsp; αβ = ' + (al * beta).toFixed(3)
        + ' &nbsp;·&nbsp; f(0) = <b>' + f(0).toFixed(2) + '</b>'
        + (Math.abs(f(0) - 36) < 0.4 ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기 — αβ=−6, β=1+√7</b>' : '')
        + ' &nbsp;·&nbsp; f(3) = ' + f(3).toFixed(2);
    }
    const s = slider(host, { name: 'β (α=2−β 로 묶여 있다)', min: 1.05, max: 5, step: 0.005, value: 2.6, format: (v) => v.toFixed(3) }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* ── SET 02 ─────────────────────────────────────────────────────
     이쪽은 넷 다 조각함수다. 조각을 붙이는 자리가 어떻게 벌어지고 꺾이는지는
     식으로는 잘 안 보인다 — 이어지는 순간과 꺾이지 않는 순간을 손으로
     찾아 보게 하는 것이 이 판들의 일이다. */

  /* S01 · 두 조각을 이어 붙이는 자리 */
  function s01(host) {
    const f = (x) => x * (x - 2) * (x - 4);
    const b = board(host, { xmin: -0.8, xmax: 6.6, ymin: -18, ymax: 40, height: 290 });
    const out = readout(host);
    let t = 3, a = 0;

    function draw() {
      const L = f(t), R = f(t - 2) + a, gap = L - R;
      b.clear(); b.grid(1, 5); b.axes();
      // 왼쪽 조각과 오른쪽 조각을 각자의 정의역에서만 그린다
      b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(0, 0, b.px(t), b.H); b.ctx.clip();
      b.curve(f, CURVE, 2.6); b.ctx.restore();
      b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(b.px(t), 0, b.W - b.px(t), b.H); b.ctx.clip();
      b.curve((x) => f(x - 2) + a, COOL, 2.6); b.ctx.restore();
      b.vline(t, '#cbd5e1', [3, 4]);
      b.dot(t, L, CURVE, 5); b.dot(t, R, COOL, 5);
      if (Math.abs(gap) > 0.3) b.line(t, L, t, R, HOT, [4, 3], 2.4);   // 벌어진 틈
      b.text(t, -15, 'x=t', '#6b7280');
      out.innerHTML = '좌극한 f(t) = <b>' + L.toFixed(2) + '</b>'
        + ' &nbsp;·&nbsp; 우극한 f(t−2)+a = <b>' + R.toFixed(2) + '</b>'
        + ' &nbsp;·&nbsp; 차이 D(t)−a = ' + gap.toFixed(2)
        + (Math.abs(gap) < 0.05 ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기서 이어진다</b>'
          : ' &nbsp;·&nbsp; <b style="color:#dc2626">끊긴다</b>');
    }
    const st = slider(host, { name: '이음매 t', min: -0.5, max: 6.3, step: 0.01, value: 3 }, (v) => { t = v; draw() });
    const sa = slider(host, { name: '올림 a', min: -12, max: 12, step: 0.1, value: 0, format: (v) => v.toFixed(1) }, (v) => { a = v; draw() });
    return () => { t = st.value; a = sa.value; st.show(); sa.show(); draw() };
  }

  /* S02 · 절댓값이 꺾이지 않는 자리 */
  function s02(host) {
    const f = (x) => x * x * (x - 3);
    const b = board(host, { xmin: -1.1, xmax: 4.3, ymin: -32, ymax: 58, height: 290 });
    const out = readout(host);

    function draw(a) {
      const g = (x) => f(x) * Math.abs(x - a);
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f, '#c4b5fd', 2);
      b.curve(g, CURVE, 2.8);
      b.dot(a, 0, HOT, 5);
      b.text(a, -26, 'x=a', HOT);
      const smooth = Math.abs(f(a)) < 1e-9;
      out.innerHTML = 'f(a) = <b>' + f(a).toFixed(3) + '</b>'
        + ' &nbsp;·&nbsp; 좌미분계수 ' + (-f(a)).toFixed(3) + ' / 우미분계수 ' + f(a).toFixed(3)
        + (smooth ? ' &nbsp;·&nbsp; <b style="color:#0e7490">부호가 같아져 꺾이지 않는다</b>'
          : ' &nbsp;·&nbsp; <b style="color:#dc2626">여기서 꺾인다</b>')
        + ' &nbsp;·&nbsp; 옅은 선이 f, 진한 선이 g';
    }
    const s = slider(host, { name: 'a', min: -1, max: 4.2, step: 0.01, value: 1.4 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* S03 · 한 점에서 그은 접선의 개수 */
  function s03(host) {
    const f = (x) => x ** 3 - 6 * x * x + 12 * x + 2, df = (x) => 3 * x * x - 12 * x + 12;
    const b = board(host, { xmin: -1.6, xmax: 5.2, ymin: -34, ymax: 46, height: 300 });
    const out = readout(host);

    function touches(k) {                            // f(t) − t f′(t) = k 의 실근
      const y = (t) => -2 * t ** 3 + 6 * t * t + 2 - k;
      const rs = []; let prev = y(-6);
      for (let t = -6; t < 8; t += 0.0005) { const cur = y(t + 0.0005); if (prev === 0 || prev * cur < 0) rs.push(t); prev = cur }
      // 중근은 부호가 안 바뀐다 — 따로 줍는다
      for (let t = -6; t < 8; t += 0.0005) if (Math.abs(y(t)) < 5e-4 && !rs.some((r) => Math.abs(r - t) < 0.05)) rs.push(t);
      const u = []; for (const r of rs.sort((p, q) => p - q)) if (!u.some((v) => Math.abs(v - r) < 0.05)) u.push(r);
      return u;
    }
    function draw(k) {
      const ts = touches(k);
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f);
      ts.forEach((t) => { b.through(t, f(t), df(t), HOT, [6, 4], 1.8); b.dot(t, f(t), HOT) });
      b.dot(0, k, '#f59e0b', 6);
      b.text(0.15, k + 4, 'A(0, ' + k.toFixed(0) + ')', '#b45309', 'left');
      out.innerHTML = '접선의 개수 = <b>' + ts.length + '</b>'
        + (ts.length ? ' &nbsp;·&nbsp; 접점 t = ' + ts.map((t) => t.toFixed(2)).join(', ') : '')
        + (ts.length === 2 ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기가 두 개 — 중근이 생긴 자리</b>' : '');
    }
    const s = slider(host, { name: 'A 의 높이 k', min: -8, max: 26, step: 0.5, value: 6, format: (v) => v.toFixed(1) }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* S04 · 접어 뒤집어도 꺾이지 않는 자리 */
  function s04(host) {
    const f = (x) => x * (x - 4) * (x - 5) * (x + 1);
    const df = (x) => { const y = x * x - 4 * x; return (2 * x - 4) * (2 * y - 5) };
    const b = board(host, { xmin: -1.7, xmax: 5.7, ymin: -26, ymax: 46, height: 300 });
    const out = readout(host);

    /* f'(x)=0 의 세 근. 가운데는 2 지만 나머지 둘은 2±√6.5 라 무리수다.
       슬라이더로는 정확히 짚을 수 없으므로 x축에 눈금으로 찍어 두고,
       판정에도 눈으로 구별되지 않을 만큼의 여유를 준다. */
    const ROOTS = [2 - Math.sqrt(6.5), 2, 2 + Math.sqrt(6.5)];

    function draw(raw) {
      /* 눈금 가까이 가면 그 자리로 붙여 준다. 무리수를 슬라이더로 정확히
         맞출 수는 없는데, 붙여 주지 않으면 f′(t) 가 0 근처를 맴돌기만 해서
         "꺾이지 않는다" 를 끝내 못 본다. */
      const snapped = ROOTS.find((r) => Math.abs(raw - r) < 0.03);
      const t = snapped === undefined ? raw : snapped;
      const g = (x) => (x < t ? f(x) : 2 * f(t) - f(x));
      b.clear(); b.grid(1, 10); b.axes();
      b.curve(f, '#ddd6fe', 2);                      // 원래 곡선을 옅게 남겨 둔다
      ROOTS.forEach((r) => b.line(r, -3.5, r, 3.5, COOL, [], 2.2));
      b.hline(f(t), '#cbd5e1', [3, 4]);              // 뒤집는 기준선
      b.curve(g, CURVE, 2.8);
      b.vline(t, '#cbd5e1', [3, 4]);
      b.dot(t, f(t), HOT, 5);
      b.text(t, -22, 'x=t', '#6b7280');
      out.innerHTML = 't = ' + t.toFixed(3)
        + ' &nbsp;·&nbsp; f′(t) = <b>' + df(t).toFixed(3) + '</b>'
        + ' &nbsp;·&nbsp; 좌 ' + df(t).toFixed(2) + ' / 우 ' + (-df(t)).toFixed(2)
        + (snapped !== undefined ? ' &nbsp;·&nbsp; <b style="color:#0e7490">여기서는 꺾이지 않는다</b>'
          : ' &nbsp;·&nbsp; <b style="color:#dc2626">꺾인다</b>')
        + ' &nbsp;·&nbsp; 청록 눈금이 f′(x)=0 인 세 자리 — 2−√6.5, 2, 2+√6.5 (합 6)';
    }
    const s = slider(host, { name: '접는 자리 t', min: -1.5, max: 5.5, step: 0.005, value: 3 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* ── SET 03 ─────────────────────────────────────────────────────
     짝 기출이 있는 두 문항. 기출에서 익힌 요령이 어디서 뒤집히는지를
     손으로 확인하게 하는 판이다. */

  /* T01 · 근이 근을 부르는 규칙 S(β)=(β+1)/2 */
  function t01(host) {
    const b = board(host, { xmin: -3.2, xmax: 4.2, ymin: -14, ymax: 14, height: 300 });
    const out = readout(host);
    let p = 0, start = 3;

    function roots() {                               // (x-1)(x^2+px+1) 의 서로 다른 실근
      const rs = [1], D = p * p - 4;
      if (D === 0) rs.push(-p / 2);
      else if (D > 0) rs.push((-p - Math.sqrt(D)) / 2, (-p + Math.sqrt(D)) / 2);
      return rs.filter((v, i, a) => a.findIndex((w) => Math.abs(w - v) < 1e-9) === i).sort((u, v) => u - v);
    }
    function draw() {
      const f = (x) => (x - 1) * (x * x + p * x + 1);
      const rs = roots();
      const broken = rs.filter((beta) => Math.abs(f((beta + 1) / 2)) > 1e-9);   // 분자가 0 이 아닌 위험한 자리
      b.clear(); b.grid(1, 2); b.axes();
      b.curve(f);
      rs.forEach((beta) => {
        const al = (beta + 1) / 2, bad = Math.abs(f(al)) > 1e-9;
        b.dot(beta, 0, CURVE, 5);
        if (Math.abs(beta - 1) > 1e-9) {
          b.line(beta, -1.2, al, -1.2, bad ? HOT : COOL, [5, 3], 2);
          b.dot(al, f(al), bad ? HOT : COOL, 5);
          b.text(al, f(al) + (f(al) >= 0 ? 1.6 : -1.6), bad ? 'f≠0 → 극한 깨짐' : 'f=0', bad ? HOT : COOL);
        }
      });
      // 반씩 다가서는 사슬
      let x = start;
      for (let i = 0; i < 7; i++) { b.dot(x, 11.5, i ? '#a78bfa' : '#f59e0b', i ? 3.5 : 5); x = (x + 1) / 2 }
      b.line(1, 10.3, 1, 12.7, COOL, [], 2);
      b.text(start, 13.2, 'β', '#b45309');
      const f3 = f(3);
      out.innerHTML = 'p = <b>' + p + '</b> · 실근 ' + rs.map((r) => r.toFixed(3)).join(', ')
        + ' &nbsp;·&nbsp; 판별식 p²−4 = ' + (p * p - 4)
        + (broken.length ? ' &nbsp;·&nbsp; <b style="color:#dc2626">탈락 — 극한이 깨지는 자리가 있다</b>'
          : ' &nbsp;·&nbsp; <b style="color:#0e7490">조건을 만족한다</b> · f(3) = ' + f3)
        + ' &nbsp;·&nbsp; 위쪽 점들: β 에서 시작해 규칙을 되풀이한 사슬 (1 까지 거리가 반씩)';
    }
    const sp = slider(host, { name: '이차식의 p', min: -4, max: 4, step: 1, value: 0, format: (v) => String(v) }, (v) => { p = v; draw() });
    const ss = slider(host, { name: '사슬의 시작 β', min: -3, max: 4, step: 0.05, value: 3 }, (v) => { start = v; draw() });
    return () => { p = sp.value; start = ss.value; sp.show(); ss.show(); draw() };
  }

  /* T02 · 교점 개수의 계단과 합 6 */
  function t02(host) {
    const L = (x) => 8 * x ** 3 - 24 * x * x + 20;
    const b = board(host, { xmin: -1.8, xmax: 6.2, ymin: -14, ymax: 30, height: 310 });
    const out = readout(host);
    let a = 12, bb = 3, t = 10;

    /* 왼쪽 교점: 증가 구간 (-∞,0] 에서 t≤20 이면 하나, 감소 구간 (0,1] 에서 4≤t<20 이면 하나 */
    const left = (s) => (s <= 20 ? 1 : 0) + (s >= 4 && s < 20 ? 1 : 0);
    const right = (s) => {
      const A = a, B = -a * (1 + bb), C = a * bb + 16 - s, D = B * B - 4 * A * C;
      if (D < -1e-9) return 0;
      const rs = Math.abs(D) <= 1e-9 ? [-B / (2 * A)] : [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)];
      return rs.filter((x) => x > 1 + 1e-9).length;
    };
    const g = (s) => left(s) + right(s);
    const heights = () => {
      const hs = [4, 16, 20];
      if (bb > 1) hs.push(16 - a * (bb - 1) ** 2 / 4);
      return [...new Set(hs)].sort((u, v) => u - v);
    };
    function verdict() {
      const hs = heights();
      const probes = [hs[0] - 1, ...hs.slice(0, -1).map((h, i) => (h + hs[i + 1]) / 2), hs[hs.length - 1] + 1];
      if (probes.some((s) => g(s) === 2)) return { n: Infinity, ks: [] };
      const ks = hs.filter((k, i) => g(probes[i]) + g(k) + g(probes[i + 1]) === 6);
      return { n: ks.length, ks };
    }
    function draw() {
      const c = bb > 1 ? 16 - a * (bb - 1) ** 2 / 4 : null;
      b.clear(); b.grid(1, 5); b.axes();
      b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(0, 0, b.px(1), b.H); b.ctx.clip(); b.curve(L); b.ctx.restore();
      b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(b.px(1), 0, b.W - b.px(1), b.H); b.ctx.clip();
      b.curve((x) => a * (x - 1) * (x - bb) + 16, COOL, 2.6); b.ctx.restore();
      b.dot(1, 4, CURVE, 5);                          // 채운 점 (x=1 은 왼쪽)
      b.ctx.fillStyle = '#fff'; b.ctx.strokeStyle = COOL; b.ctx.lineWidth = 2;   // 빈 점 (1,16)
      b.ctx.beginPath(); b.ctx.arc(b.px(1), b.py(16), 5, 0, 7); b.ctx.fill(); b.ctx.stroke();
      if (c !== null) b.hline(c, '#f59e0b', [2, 4]);
      b.hline(4, '#cbd5e1', [3, 4]);
      b.hline(t, HOT, [6, 4]);
      const e = 1e-6, sum = g(t - e) + g(t) + g(t + e), v = verdict();
      out.innerHTML = 'g(t−) · g(t) · g(t+) = ' + g(t - e) + ' · ' + g(t) + ' · ' + g(t + e)
        + ' &nbsp;→ 합 <b>' + sum + '</b>'
        + ' &nbsp;·&nbsp; 바닥 c = ' + (c === null ? '없음 (b=1)' : c.toFixed(2)) + ' (노란 점선, 회색은 4)'
        + ' &nbsp;·&nbsp; 합이 6 인 k 의 개수: '
        + (v.n === Infinity ? '<b style="color:#dc2626">무수히 많다 (g=2 인 구간)</b>'
          : '<b style="color:' + (v.n === 1 ? '#0e7490' : '#dc2626') + '">' + v.n + '</b> (' + v.ks.map((k) => 'k=' + k).join(', ') + ')');
    }
    const sa = slider(host, { name: 'a', min: 1, max: 60, step: 1, value: 12, format: (v) => String(v) }, (v) => { a = v; draw() });
    const sb = slider(host, { name: 'b', min: 1, max: 8, step: 1, value: 3, format: (v) => String(v) }, (v) => { bb = v; draw() });
    const st = slider(host, { name: '직선 y=t', min: -12, max: 28, step: 0.25, value: 10, format: (v) => v.toFixed(2) }, (v) => { t = v; draw() });
    return () => { a = sa.value; bb = sb.value; t = st.value; sa.show(); sb.show(); st.show(); draw() };
  }

  /* ── 난이도별 추가 문항 · 핵심 구조를 한눈에 보는 정적 판 ─────── */
  function u01(host) {
    const f = (x) => x * x * x - 6 * x * x + 9 * x + 4;
    const b = board(host, { xmin: -0.4, xmax: 4.3, ymin: 2, ymax: 9, height: 250 });
    return () => { b.clear(); b.grid(1, 1); b.axes(); b.curve(f, CURVE, 3); [1, 3].forEach((x) => { b.dot(x, f(x), HOT); b.line(x - .6, f(x), x + .6, f(x), HOT, [], 2) }) };
  }
  function u02(host) {
    const f = (x) => x * (x - 1) * (x - 3);
    const b = board(host, { xmin: -.5, xmax: 3.5, ymin: -3, ymax: 5, height: 250 });
    return () => { b.clear(); b.grid(1, 1); b.axes(); b.shade(f, 0, 3); b.curve(f, CURVE, 3); [0, 1, 3].forEach((x) => b.dot(x, 0, HOT)) };
  }
  function u03(host) {
    const p = (x) => x * x * x - 3 * x - 2;
    const b = board(host, { xmin: -3, xmax: 3.3, ymin: -7, ymax: 10, height: 250 });
    return () => { b.clear(); b.grid(1, 2); b.axes(); b.curve(p, CURVE, 3); b.dot(-1, 0, HOT); b.dot(2, 0, HOT); b.text(-1, 1.5, '중근', HOT); b.text(2, -1.4, '단순근', HOT) };
  }
  function u04(host) {
    const f = (x) => x * x * x - 3 * x;
    const b = board(host, { xmin: -2.5, xmax: 2.5, ymin: -4, ymax: 4, height: 250 });
    return () => { b.clear(); b.grid(1, 1); b.axes(); b.curve(f, CURVE, 3); b.hline(2, HOT, [6, 5]); b.hline(-2, COOL, [6, 5]); b.dot(-1, 2, HOT); b.dot(1, -2, COOL) };
  }
  function u05(host) {
    const f = (x) => x ** 4 - 4 * x ** 3 + 2 * x * x + 4 * x + 1;
    const b = board(host, { xmin: -.7, xmax: 2.7, ymin: -2, ymax: 12, height: 250 });
    return () => { b.clear(); b.grid(1, 2); b.axes(); b.curve(f, CURVE, 3); b.through(0, 1, 4, HOT, [7, 5], 2); b.through(2, 1, -4, COOL, [7, 5], 2); b.dot(0, 1, HOT); b.dot(2, 1, COOL) };
  }
  function u06(host) {
    const f = (x) => x * x * x - 3 * x;
    const b = board(host, { xmin: -2.5, xmax: 2.5, ymin: -4, ymax: 4, height: 250 });
    return () => { b.clear(); b.grid(1, 1); b.axes(); b.curve(f, CURVE, 3); b.hline(2, HOT, [6, 5]); b.hline(-2, HOT, [6, 5]); [-2, -1, 1, 2].forEach((x) => b.dot(x, f(x), x < 0 ? COOL : HOT)) };
  }

  function u07(host) {
    const f = (x) => x * (x - 6) ** 2 + 3;
    const b = board(host, { xmin: -.45, xmax: 7.55, ymin: 0, ymax: 41, height: 250 });
    return () => {
      b.clear(); b.grid(1, 5); b.axes();
      b.hline(10, HOT, [5, 4]); b.hline(19, COOL, [5, 4]);
      b.curve((x) => x >= 0 && x <= 7 ? f(x) : NaN, CURVE, 3);
      b.line(1, 0.8, 4, 0.8, COOL, [], 3);
      [0, 1, 2, 4, 6, 7].forEach((x) => b.dot(x, f(x), x === 1 || x === 4 ? COOL : HOT));
      b.text(6.95, 13, '(7, 10)', HOT, 'right');
      b.text(4, 22, '(4, 19)', COOL);
      b.text(2, 38, '(2, 35)', HOT);
    };
  }
  function u08(host) {
    const F = (x) => x ** 3 - 3 * x * x + 4 * x + 1;
    const b = board(host, { xmin: -1.45, xmax: 3.65, ymin: -13, ymax: 26, height: 250 });
    return () => {
      b.clear(); b.grid(1, 5); b.axes();
      b.through(2, 5, 4, COOL, [7, 4], 2); b.curve(F, CURVE, 3);
      b.dot(0, 1, COOL); b.dot(2, 5, HOT);
      b.text(0, 4, 'F(0)=1', COOL);
      b.text(2.29, 2.5, '접점 (2, 5)', HOT);
    };
  }
  function u09(host) {
    const H = (s) => 5 + 2 * (s * s - 1) * (s + 2);
    const b = board(host, { xmin: -2.45, xmax: 2.45, ymin: -5, ymax: 38, height: 250 });
    return () => {
      b.clear(); b.grid(1, 5); b.axes();
      b.hline(5, COOL, [5, 4]); b.curve(H, CURVE, 3);
      [-2, -1, 0, 1, 2].forEach((s) => b.dot(s, H(s), s === 2 ? HOT : COOL));
      b.text(0, 8.5, 'H(s)=5', COOL);
      b.text(2.16, 33, '29', HOT);
    };
  }
  function u10(host) {
    const v = (t) => 3 * (t - 1) * (t - 4);
    const b = board(host, { xmin: -.35, xmax: 6.35, ymin: -10, ymax: 33, height: 250 });
    return () => {
      b.clear(); b.grid(1, 5); b.axes();
      b.shade(v, 0, 1); b.shade(v, 4, 6);
      b.shade(v, 1, 4, 'rgba(220,38,38,.18)');
      b.curve((t) => t >= 0 && t <= 6 ? v(t) : NaN, CURVE, 3);
      [0, 1, 4, 6].forEach((t) => b.dot(t, v(t), t === 1 || t === 4 ? HOT : COOL));
      b.text(2.5, -8.5, '되돌아간 구간', HOT);
    };
  }

  function formulaBoard(host, bounds, spacing, draw) {
    const b = board(host, { ...bounds, height: 250 });
    return () => { b.clear(); b.grid(...spacing); b.axes(); draw(b) };
  }

  function u11(host) {
    const f = (x) => { const t = x - 3; return t ** 3 + 3 * t * t + 5 * t + 11 };
    return formulaBoard(host, { xmin: .45, xmax: 6.5, ymin: -5, ymax: 94 }, [1, 10], (b) => {
      b.shade(f, 1, 5); b.curve(f); b.through(3, 11, 5, HOT, [6, 4]);
      [1, 3, 5].forEach((x) => b.dot(x, f(x), COOL));
      b.vline(6, '#9aa3af', [4, 5]); b.dot(6, 26, HOT);
    });
  }
  function u12(host) {
    const f = (x) => { const t = x - 2; return t * (t * t - t + 4) };
    return formulaBoard(host, { xmin: -.3, xmax: 4.3, ymin: -25, ymax: 17 }, [1, 5], (b) => {
      b.shade(f, 0, 2, 'rgba(220,38,38,.18)'); b.shade(f, 2, 4); b.curve(f);
      [0, 1, 2, 3, 4].forEach((x) => b.dot(x, f(x), x === 2 ? HOT : COOL));
    });
  }
  function u13(host) {
    const f = (x) => { const t = x - 2; return t ** 4 - 1.5 * t ** 3 + 9 * t + 7.3 };
    const g = (t) => f(t + 2) - f(t);
    return formulaBoard(host, { xmin: -.24, xmax: 2.25, ymin: -22, ymax: 31 }, [.5, 5], (b) => {
      b.shade(g, 0, 2); b.curve(g);
      [0, 1, 2].forEach((x) => b.dot(x, g(x), x === 1 ? HOT : COOL));
      b.text(1, 19, 'g(1) = 15', HOT);
    });
  }
  function u14(host) {
    const f = (x) => (x - 6) ** 3 - 27 * (x - 6);
    return formulaBoard(host, { xmin: -.6, xmax: 12.6, ymin: -82, ymax: 82 }, [3, 10], (b) => {
      b.hline(54, HOT, [6, 4]); b.hline(-54, COOL, [6, 4]); b.curve(f);
      [0, 3, 9, 12].forEach((x) => b.dot(x, f(x), x === 3 || x === 12 ? HOT : COOL));
      b.text(3, 65, '극대', HOT); b.text(9, -65, '극소', COOL);
    });
  }
  function u15(host) {
    const g = (x) => (x - 4) * ((x - 4) ** 2 - 9);
    return formulaBoard(host, { xmin: .45, xmax: 7.55, ymin: -16, ymax: 16 }, [1, 5], (b) => {
      b.vline(4, '#9aa3af', [4, 5]); b.curve(g);
      [1, 4, 7].forEach((x) => b.dot(x, 0, COOL));
      [4 - Math.sqrt(3), 4 + Math.sqrt(3)].forEach((x) => b.dot(x, g(x), HOT));
    });
  }
  function u16(host) {
    const h1 = (x) => 9 - (x - 3) ** 2, h2 = (x) => 4 - (x - 3) ** 2;
    return formulaBoard(host, { xmin: -.45, xmax: 6.45, ymin: -3, ymax: 11 }, [1, 1], (b) => {
      b.shade(h1, 0, 6); b.shade(h2, 1, 5, 'rgba(14,116,144,.24)'); b.curve(h1); b.curve(h2, COOL);
      [0, 6].forEach((x) => b.dot(x, 0, CURVE));
      [1, 5].forEach((x) => b.dot(x, 0, COOL));
      b.vline(3, '#9aa3af', [4, 5]);
    });
  }
  function u17(host) {
    const f = (x) => x * (x - 4) * (x - 8);
    return formulaBoard(host, { xmin: -.45, xmax: 8.45, ymin: -70, ymax: 70 }, [1, 10], (b) => {
      b.shade(f, 0, 4); b.shade(f, 4, 8, 'rgba(14,116,144,.24)'); b.curve(f);
      [0, 4, 8].forEach((x) => b.dot(x, 0, x === 4 ? HOT : COOL));
      b.text(2, 23, '넓이 64', CURVE); b.text(6, -23, '넓이 64', COOL);
    });
  }
  function u18(host) {
    const g = (x) => (x - 1) ** 2 * (x - 7);
    return formulaBoard(host, { xmin: .35, xmax: 7.55, ymin: -40, ymax: 18 }, [1, 5], (b) => {
      b.shade(g, 1, 7); b.curve(g); b.hline(-32, HOT, [6, 4]);
      [1, 5, 7].forEach((x) => b.dot(x, g(x), x === 5 ? HOT : COOL));
    });
  }

  function u19(host) {
    const g = (x) => (x - 2) * (x - 8);
    return formulaBoard(host, { xmin: -5, xmax: 15, ymin: -25, ymax: 82 }, [2, 10], (b) => {
      b.shade(g, -4, 2);
      b.shade(g, 2, 8, 'rgba(220,38,38,.24)');
      b.shade(g, 8, 14);
      [-4, 14].forEach((x) => b.line(x, 0, x, g(x), COOL, [4, 5]));
      b.curve(g);
      [-4, 2, 8, 14].forEach((x) => {
        b.dot(x, 0, COOL);
        b.text(x, -20, String(x), COOL);
      });
      b.text(-2.45, 17, '180', CURVE);
      b.text(5, -4.5, '36', HOT);
      b.text(12.45, 17, '180', CURVE);
    });
  }

  function u20(host) {
    const H = (t) => 6 + t ** 3 / 3 - t;
    return formulaBoard(host, { xmin: -3.3, xmax: 3.3, ymin: -1, ymax: 13 }, [1, 1], (b) => {
      b.curve((t) => Math.abs(t) <= 3 ? H(t) : NaN, CURVE, 3);
      b.hline(6, HOT, [6, 4]);
      [-Math.sqrt(3), 0, Math.sqrt(3)].forEach((t, i) => {
        b.dot(t, 6, HOT);
        b.text(t, i === 1 ? 4.7 : 7.4, ['−√3', '0', '√3'][i], HOT);
      });
      b.dot(-3, 0, COOL);
    });
  }
  function u21(host) {
    const g = (t) => t ** 3 - 12 * t;
    return formulaBoard(host, { xmin: -5, xmax: 5, ymin: -27, ymax: 27 }, [1, 8], (b) => {
      b.curve(g, CURVE, 3);
      b.hline(16, COOL, [6, 4]);
      b.hline(-16, HOT, [6, 4]);
      [-4, -2, 2, 4].forEach((t, i) => {
        b.dot(t, g(t), i === 0 || i === 2 ? HOT : COOL);
        b.text(t, g(t) + 4, ['a', 'p', 'q', 'b'][i], i === 0 || i === 2 ? HOT : COOL);
      });
      [[-4, -2], [-2, 2], [2, 4]].forEach(([a, c], i) => {
        b.line(a + .08, -22.5, c - .08, -22.5, i === 1 ? HOT : COOL, [], 2);
        b.text((a + c) / 2, -25, String(i === 1 ? 2 : 1), INK);
      });
    });
  }
  function u22(host) {
    const f = (x) => (x - 6) ** 3 - 12 * (x - 6) + 14;
    return formulaBoard(host, { xmin: 2.1, xmax: 10.6, ymin: -10, ymax: 40 }, [1, 5], (b) => {
      b.curve(f, '#9aa3af', 1.5);
      b.curve((x) => x >= 3 && x <= 10 ? f(x) : NaN, CURVE, 3);
      b.hline(23, HOT, [6, 4]); b.hline(30, COOL, [5, 5]);
      b.vline(3, '#9aa3af', [4, 6]);
      [3, 4, 8, 10].forEach((x) => b.dot(x, f(x), x === 3 ? HOT : COOL));
      b.text(3.04, 18, '(3, 23)', HOT);
      b.text(4.35, 34, '극댓값 30', COOL);
    });
  }

  function u23(host) {
    const g = (x) => 2 * x * (x - 2) * (x - 5);
    return formulaBoard(host, { xmin: -.38, xmax: 5.42, ymin: -20, ymax: 14 }, [1, 5], (b) => {
      b.shade(g, 0, 2);
      b.shade(g, 2, 5, 'rgba(220,38,38,.24)');
      b.curve(g, CURVE, 3);
      [0, 2, 5].forEach((x) => b.dot(x, 0, COOL));
      [1, 3.5].forEach((x) => b.dot(x, g(x), HOT));
      b.text(1.07, 10.4, 'g(1)=8', COOL);
      b.text(3.5, -18.1, 'g(3.5)=−15.75', HOT);
    });
  }
  function u24(host) {
    const h = (x) => 2 * (x - 1) * (x - 5) * (x - 7);
    return formulaBoard(host, { xmin: .38, xmax: 7.57, ymin: -31, ymax: 45 }, [1, 10], (b) => {
      b.curve(h, CURVE, 3);
      b.through(5, 0, -16, HOT, [6, 4]);
      [1, 7].forEach((x) => b.dot(x, 0, COOL));
      [3, 5].forEach((x) => b.dot(x, h(x), HOT));
      b.text(3.24, 38, 's=3', HOT);
      b.text(5.02, 8, 'r=5', HOT);
    });
  }
  function u25(host) {
    const g = (x) => (x - 2) ** 2 * (x - 5);
    return formulaBoard(host, { xmin: -.3, xmax: 5.62, ymin: -27, ymax: 12 }, [1, 5], (b) => {
      b.curve(g, CURVE, 3);
      b.vline(4, '#9aa3af', [4, 6]);
      [0, 2, 4, 5].forEach((x) => b.dot(x, g(x), x === 5 ? HOT : COOL));
      b.through(5, 0, 9, HOT, [5, 4]);
      b.text(.32, -22, 'g(0)=−20', COOL, 'left');
      b.text(2, 3, 'p=2', COOL);
      b.text(4, 3, 'q=4', COOL);
      b.text(5, 6, 'b=5', HOT);
    });
  }

  /* ── SET 05 (CALC-101~106) ───────────────────────────────────── */
  const N2 = (v) => (Math.abs(v) < 5e-7 ? 0 : v).toFixed(2).replace(/\.00$/, '').replace('-', '−');

  /* v01 · 세 번째 근 c 를 밀며 극한값의 집합을 본다 */
  function v01(host) {
    const b = board(host, { xmin: -4.2, xmax: 7.2, ymin: -36, ymax: 36, height: 260 });
    const out = readout(host);
    function draw(c) {
      const near0 = Math.abs(c) < 1e-9, near3 = Math.abs(c - 3) < 1e-9;
      const g = (x) => x * (x - 3) * (x - c);
      const L = { 0: 3 * c + 2, 3: 11 - 3 * c, c: c * (c - 3) + 2 };
      const vals = near0 || near3 ? [L[0], L[3]] : [L[0], L[3], L.c];
      const set = []; vals.forEach((v) => { if (!set.some((u) => Math.abs(u - v) < 1e-9)) set.push(v) });
      const sum = set.reduce((p, q) => p + q, 0), ok = set.length === 2 && Math.abs(sum - 13) < 1e-9;
      b.clear(); b.grid(1, 10); b.axes(); b.curve(g);
      [[0, L[0]], [3, L[3]], [c, L.c]].forEach(([x, v]) => b.through(x, 0, v - 2, 'rgba(14,116,144,.45)', [5, 4], 1.4));
      b.dot(0, 0, COOL); b.dot(3, 0, COOL); b.dot(c, 0, HOT, 5.5);
      b.text(c, 5.5, 'c', HOT);
      out.innerHTML = '극한값의 집합 {' + set.sort((p, q) => p - q).map(N2).join(', ') + '}'
        + ' &nbsp;·&nbsp; 원소 ' + set.length + '개 &nbsp;·&nbsp; 합 ' + N2(sum)
        + (ok ? ' &nbsp;→&nbsp; <b>조건을 만족시킨다</b>' : '');
    }
    const s = slider(host, { name: 'c', min: -4, max: 7, step: 0.5, value: 1, format: N2 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* v02 · 수평선을 내리며 가장 큰 실근과 가장 작은 실근을 좇는다. f=x^3-3x^2-9x 로 그린다 */
  function v02(host) {
    const f = (x) => x * x * x - 3 * x * x - 9 * x;
    const b = board(host, { xmin: -5.4, xmax: 7.4, ymin: -52, ymax: 32, height: 280 });
    const out = readout(host);
    const solve = (lo, hi, t) => { for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; ((f(mid) - t) * (f(hi) - t) <= 0) ? lo = mid : hi = mid } return (lo + hi) / 2 };
    function draw(t) {
      const xs = [];
      if (t <= 5) xs.push(solve(-9, -1, t));
      if (t < 5 && t > -27) xs.push(solve(-1, 3, t));
      if (t >= -27) xs.push(solve(3, 9, t));
      const m = Math.min(...xs), M = Math.max(...xs);
      b.clear(); b.grid(1, 10); b.axes(); b.curve(f);
      b.hline(5, '#cbd5e1', [3, 4]); b.hline(-27, '#cbd5e1', [3, 4]);
      b.hline(t, '#9aa3af');
      xs.forEach((x) => b.dot(x, t, '#9aa3af', 3.5));
      b.dot(m, t, COOL, 5.5); b.dot(M, t, HOT, m === M ? 3.5 : 5.5);
      b.text(-4.9, 9, '극댓값', '#6b7280', 'left'); b.text(5.1, -31, '극솟값', '#6b7280', 'left');
      out.innerHTML = 'M(t) = ' + N2(M) + ', |M(t)| = <b>' + N2(Math.abs(M)) + '</b>'
        + '<br>m(t) = ' + N2(m) + ', |m(t)−2| = <b>' + N2(Math.abs(m - 2)) + '</b>';
    }
    const s = slider(host, { name: '높이 t', min: -45, max: 25, step: 0.25, value: 0 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* v03 · t 를 밀면 곡선에서 접선으로 갈아탄다. k 를 밀면 x=3 의 불연속이 숨었다 나타난다 */
  function v03(host) {
    const df = (x) => 4 * x * (x - 3) * (x - 3);
    const b = board(host, { xmin: -2.6, xmax: 6.2, ymin: -70, ymax: 60, height: 290 });
    const out = readout(host);
    let t = 1.2, k = -32;
    function draw() {
      const f = (x) => x ** 4 - 8 * x ** 3 + 18 * x * x + k;
      const roots = [];
      [[-6, 0], [0, 9]].forEach(([lo, hi]) => {
        if (f(lo) * f(hi) >= 0) return;
        let p = lo, q = hi; for (let i = 0; i < 60; i++) { const mid = (p + q) / 2; f(mid) * f(q) <= 0 ? p = mid : q = mid }
        roots.push((p + q) / 2);
      });
      if (Math.abs(k) < 1e-9) roots.push(0);
      const at = (x) => roots.some((r) => Math.abs(r - x) < 1e-7);
      const left = roots.filter((r) => r < t - 1e-7), ft = at(t) ? 0 : f(t), dt = df(t);
      const flat = Math.abs(dt) < 1e-9;
      const cross = !flat && ft * dt <= 0 ? [t - ft / dt] : [];
      b.clear(); b.grid(1, 20); b.axes();
      b.curve(f, '#ddd6fe', 2);
      b.curve((x) => x < t ? f(x) : NaN, CURVE, 3);
      b.line(t, f(t), 60, f(t) + dt * (60 - t), HOT, [], 3);
      b.vline(t, '#cbd5e1', [3, 4]);
      left.forEach((r) => b.dot(r, 0, CURVE, 5)); cross.forEach((r) => b.dot(r, 0, HOT, 5));
      b.dot(t, f(t), COOL, 5);
      out.innerHTML = flat && Math.abs(ft) < 1e-9 ? '접선이 x축이다. 실근이 무수히 많다.'
        : '곡선에서 ' + left.length + '개 + 접선에서 ' + cross.length + '개 &nbsp;→&nbsp; h(' + N2(t) + ') = <b>' + (left.length + cross.length) + '</b>';
    }
    const st = slider(host, { name: 't', min: -2, max: 6, step: 0.05, value: 1.2, format: N2 }, (v) => { t = Math.round(v * 100) / 100; draw() });
    const sk = slider(host, { name: '상수항 k', min: -60, max: 20, step: 1, value: -32, format: N2 }, (v) => { k = v; draw() });
    return () => { st.show(); sk.show(); draw() };
  }

  /* v04 · k 마다 근의 개수가 가장 적은 f' 의 예. 꺾은선의 정적분은 네 구간에서 4, −4, 5, 3 이다 */
  const V04 = {"-3": [[0.0, -2.4], [0.5, 10.4], [1.0, -2.4], [2.0, -1.6], [3.0, -2.4], [3.5, 12.4], [4.0, -2.4], [5.5, 4.4], [7.0, -2.4]], "-2": [[0.0, -1.4], [0.5, 9.4], [1.0, -1.4], [1.25, -1.3], [1.5, -2.0], [2.0, -3.0], [2.5, -2.0], [2.75, -1.3], [3.0, -1.4], [3.5, 11.4], [4.0, -1.4], [5.5, 3.4000000000000004], [7.0, -1.4]], "-1": [[0.0, -0.4], [0.5, 8.4], [1.0, -0.4], [1.25, 0.0], [1.5, -1.0], [2.0, -6.3], [2.5, -1.0], [2.75, 0.0], [3.0, -0.4], [3.5, 10.4], [4.0, -0.4], [5.5, 2.4], [7.0, -0.4]], "0": [[0.0, 0.6], [0.5, 7.4], [1.0, 0.6], [1.25, 1.0], [1.5, 0.0], [2.0, -9.3], [2.5, 0.0], [2.75, 1.0], [3.0, 0.6], [3.5, 9.4], [4.0, 0.6], [5.5, 1.4], [7.0, 0.6]], "1": [[0.0, 1.6], [0.5, 6.4], [1.0, 1.6], [1.5, 2.0], [2.0, 1.0], [2.5, -12.0], [3.0, 0.4], [3.1, 0.0], [3.2, 1.0], [3.6, 11.025000000000002], [4.0, 1.6], [4.5, 3.3], [5.0, 1.0], [6.0, 0.0], [7.0, 0.4]], "2": [[0.0, 2.6], [0.5, 5.4], [1.0, 2.6], [1.5, 3.0], [2.0, 2.0], [2.5, -15.0], [3.0, 1.4], [3.25, 1.0], [3.5, 2.0], [3.75, 15.0], [4.0, 2.6], [4.5, 3.0], [5.0, 2.0], [6.0, -1.35], [7.0, 1.4]], "3": [[0.0, 3.6], [0.5, 4.4], [1.0, 3.6], [1.5, 4.0], [2.0, 3.0], [2.5, -18.0], [3.0, 2.4], [3.25, 2.0], [3.5, 3.0], [3.75, 12.0], [4.0, 3.6], [4.5, 4.0], [5.0, 3.0], [6.0, -3.3499999999999996], [7.0, 2.4]], "4": [[0.0, 4.6], [0.25, 5.0], [0.5, 4.0], [0.75, 3.0], [1.0, 3.4], [2.0, -7.4], [3.0, 3.4], [3.25, 3.0], [3.5, 4.0], [3.75, 9.0], [4.0, 4.6], [4.5, 5.0], [5.0, 4.0], [6.0, -5.35], [7.0, 3.4]], "5": [[0.0, 4.4], [0.5, 3.6], [1.0, 4.4], [2.0, -8.4], [3.0, 4.4], [3.125, 4.0], [3.25, 5.0], [3.5, 6.3], [3.75, 5.0], [3.875, 4.0], [4.0, 4.4], [5.5, -2.4000000000000004], [7.0, 4.4]], "6": [[0.0, 5.4], [0.5, 2.6], [1.0, 5.4], [2.0, -9.4], [3.0, 5.4], [3.5, 4.6], [4.0, 5.4], [5.5, -3.4000000000000004], [7.0, 5.4]]};
  function v04(host) {
    const b = board(host, { xmin: -0.25, xmax: 7.25, ymin: -19, ymax: 17, height: 290 });
    const out = readout(host);
    const avg = [[0, 1, 4], [1, 3, -2], [3, 4, 5], [4, 7, 1]];
    function draw(k) {
      const pts = V04[k], roots = [];
      for (let i = 0; i < pts.length; i++) {
        if (i && i < pts.length - 1 && Math.abs(pts[i][1] - k) < 1e-9) roots.push(pts[i][0]);
        if (i && (pts[i - 1][1] - k) * (pts[i][1] - k) < -1e-12) roots.push(pts[i - 1][0] + (k - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1]) * (pts[i][0] - pts[i - 1][0]));
      }
      b.clear(); b.grid(1, 5); b.axes();
      avg.forEach(([p, q, v]) => { b.line(p, v, q, v, 'rgba(14,116,144,.85)', [], 3); b.text((p + q) / 2, -16.8, (q - p > 1 ? '평균 ' : '') + N2(v), COOL) });
      [1, 3, 4].forEach((x) => b.vline(x, '#cbd5e1', [3, 4]));
      for (let i = 1; i < pts.length; i++) b.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], CURVE, [], 2.2);
      b.hline(k, HOT, [6, 4]);
      roots.forEach((x) => b.dot(x, k, HOT, 5));
      out.innerHTML = 'k = ' + N2(k) + '일 때 가장 적은 근의 개수 m(k) = <b>' + roots.length + '</b>';
    }
    const s = slider(host, { name: 'k', min: -3, max: 6, step: 1, value: -2, format: N2 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  /* v05 · 접점 α 를 밀며 네 정적분값이 몇 가지인지 본다. 그린 것은 D(x)=p(x)−2x 이다 */
  function v05(host) {
    const b = board(host, { xmin: -1.3, xmax: 5.3, ymin: -20, ymax: 26, height: 270 });
    const out = readout(host);
    function draw(a) {
      const g = (x) => x * (x - 4) * (x - a) * (x - a);
      const G = (x) => x ** 5 / 5 - (2 * a + 4) * x ** 4 / 4 + (a * a + 8 * a) * x ** 3 / 3 - 2 * a * a * x * x;
      const A = G(a) - G(0), B = G(4) - G(a), inside = a > 1e-9 && a < 4 - 1e-9;
      const vals = inside ? [16, 16 + A, 16 + B, 16 + A + B] : [16, 16 + G(4) - G(0)];
      const set = []; vals.forEach((v) => { if (!set.some((u) => Math.abs(u - v) < 1e-6)) set.push(v) });
      b.clear(); b.grid(1, 5);
      if (inside) { b.shade(g, 0, a); b.shade(g, a, 4, 'rgba(220,38,38,.20)') }
      b.axes(); b.curve(g);
      b.dot(0, 0, COOL); b.dot(4, 0, COOL); b.dot(a, 0, HOT, 5.5); b.text(a, 3.4, 'α', HOT);
      out.innerHTML = '미분가능한 함수들의 ∫₀⁴ f(x)dx: ' + set.sort((p, q) => p - q).map(N2).join(', ')
        + ' &nbsp;→&nbsp; <b>' + set.length + '가지</b>';
    }
    const s = slider(host, { name: '접점 α', min: -1, max: 5, step: 0.1, value: 1.2, format: N2 }, (v) => draw(Math.round(v * 10) / 10));
    return () => { s.show(); draw(Math.round(s.value * 10) / 10) };
  }

  /* v06 · 수평선을 밀며 아래쪽 길이와 넓이를 함께 본다 */
  function v06(host) {
    const f = (x) => (x - 1) * (x - 3) * (x - 6);
    const b = board(host, { xmin: -0.4, xmax: 8.4, ymin: -26, ymax: 42, height: 290 });
    const out = readout(host);
    function draw(t) {
      const y = f(t), n = 4000; let area = 0, low = 0;
      for (let i = 0; i < n; i++) { const d = f((i + .5) * 8 / n) - y; area += Math.abs(d); if (d < 0) low++ }
      area *= 8 / n; low *= 8 / n;
      b.clear(); b.grid(1, 10); b.axes();
      const c = b.ctx;
      for (let i = 0; i < 320; i++) {
        const x = i / 40, d = f(x + .0125) - y;
        c.fillStyle = d < 0 ? 'rgba(220,38,38,.20)' : FILL;
        const p = b.py(y), q = b.py(f(x + .0125)); c.fillRect(b.px(x), Math.min(p, q), b.px(x + .025) - b.px(x) + .4, Math.abs(p - q));
      }
      b.curve((x) => x >= 0 && x <= 8 ? f(x) : NaN);
      b.hline(y, HOT, [6, 4]); b.dot(t, y, HOT, 5.5);
      out.innerHTML = '수평선 아래에 있는 길이 ' + low.toFixed(2) + ' &nbsp;·&nbsp; 넓이 g(' + N2(t) + ') = <b>' + area.toFixed(1) + '</b>';
    }
    const s = slider(host, { name: 't', min: 0, max: 8, step: 0.05, value: 4.5, format: N2 }, draw);
    return () => { s.show(); draw(s.value) };
  }

  const FIGURES = {
    k01, k02, k03, k04, k05, s01, s02, s03, s04, t01, t02,
    u01, u02, u03, u04, u05, u06, u07, u08, u09, u10, u11, u12, u13, u14, u15, u16, u17, u18, u19, u20, u21, u22,
    u23, u24, u25,
    v01, v02, v03, v04, v05, v06
  };
  const CAPTION = {
    k01: 't 를 밀어 보세요. 현이 회전하면서 평행한 접선이 구간 안팎을 드나듭니다 — 개수가 바뀌는 것은 접점이 끝을 지날 때뿐입니다.',
    k02: 'y=t 를 위아래로 밀어 보세요. t 가 0 을 지날 때 곡선은 평평해지지만 교점의 개수는 그대로입니다. 바뀌는 곳은 −27 하나뿐입니다.',
    k03: 'p 를 밀어 보세요. f 의 음수 부분을 접어 올린 것이 g 입니다. 색칠된 넓이가 8 이 되는 자리는 하나뿐입니다.',
    k04: '창을 밀면 넓이가 오르내립니다. 그런데 상수항 c 를 움직여 곡선을 통째로 올렸다 내려도 g(−1)−g(1) 은 꿈쩍하지 않습니다.',
    k05: 'α+β=2 를 지킨 채 β 를 밀어 보세요. 두 겹근이 벌어지면서 f(0) 이 훑고 지나가고, 36 이 되는 자리는 하나뿐입니다.',
    s01: '이음매 t 와 올림 a 를 각각 밀어 보세요. 붉은 세로선이 두 조각 사이에 벌어진 틈입니다. a 를 정해 놓고 t 를 밀면 틈이 닫히는 자리가 몇 군데인지 세어 볼 수 있습니다 — 그것이 N(a) 입니다.',
    s02: 'a 를 밀어 보세요. 대부분의 자리에서는 x=a 에서 뾰족하게 꺾입니다. 꺾이지 않는 자리는 f 가 x축에 닿는 곳뿐입니다.',
    s03: '점 A 를 위아래로 밀어 보세요. 대개 접선이 세 개인데, 딱 두 자리에서 두 개로 줄어듭니다. 그때 접점 두 개 중 하나가 중근입니다.',
    s04: 't 를 밀어 보세요. 오른쪽 조각이 회색 가로선을 기준으로 뒤집힙니다. 대부분은 이음매에서 뾰족하게 꺾이고, 꺾이지 않는 자리는 셋뿐입니다.',
    t01: 'p 를 −4 부터 4 까지 바꿔 보세요. 1 이 아닌 실근 β 가 생기면 (β+1)/2 에서 분자가 0 이 아닌지 붉게 표시됩니다. 판별식이 0 인 p=2 와 p=−2 가 서로 다르게 끝나는 것을 보세요. 위쪽 점들은 β 에서 시작해 규칙을 되풀이한 사슬입니다.',
    t02: 'a 와 b 를 바꾸면 오른쪽 포물선의 바닥 c(노란 점선)가 움직입니다. 바닥이 4 보다 높으면 g=2 인 구간이 생기고, 4 보다 낮으면 그 구간은 없지만 합이 6 인 k 가 둘이 됩니다. (48,2), (12,3), (3,5) 에서만 하나가 됩니다.',
    u01: '수평 접선 두 개가 도함수의 두 근을 정합니다.',
    u02: '누적함수의 정지는 원래 함수의 근입니다. 0, 1, 3 세 근을 한꺼번에 보세요.',
    u03: '접선이 둘뿐인 경계에서는 접점 방정식의 한 근이 중근이 됩니다.',
    u04: '수평선이 극값 높이에 닿을 때 중근은 남지만 절댓값 그래프는 그 자리에서 꺾이지 않습니다.',
    u05: '두 접선은 접점마다 함수값과 미분값, 모두 네 조건을 줍니다.',
    u06: 't=2에서 두 수평선은 각각 한 번 가로지르고 한 번 접하여 서로 다른 네 근을 만듭니다.',
    u07: '붉은 점선 높이 10에서는 오른쪽 끝점 (7, 10)도 교점입니다. 청록색으로 표시한 [1, 4]의 최솟값은 19입니다.',
    u08: '청록색 점선 y=4x−3은 x=2에서 원시함수에 접합니다. 높이와 기울기가 함께 일치하는 점입니다.',
    u09: '가로축은 적분구간의 중심 s, 세로축은 정적분값 H(s)입니다. 중심이 −1과 1인 두 구간의 적분값은 모두 5입니다.',
    u10: '이동거리와 변위를 빼면 붉은 부분의 넓이만 두 배로 남습니다. 위치의 범위를 구할 때는 속도의 근 1, 4뿐 아니라 시각 0과 6도 비교합니다.',
    u11: '색칠한 적분구간의 양 끝과 가운데를 확인하세요. 붉은 점선은 x=3에서의 접선이고, 붉은 점은 그 접선 위의 x=6인 점입니다.',
    u12: '붉은 쪽의 정적분은 음수이지만, 넓이는 양수입니다. 가운데 근을 경계로 나눠 계산해야 합니다.',
    u13: '사차함수 자체가 아니라 한 가지 가능한 차함수 g(t)=f(t+2)−f(t)의 그림입니다. 양 끝 높이의 합과 가운데 높이가 적분값을 정합니다.',
    u14: '각 수평선에는 곡선과 접하는 점 하나, 통과하는 점 하나가 있습니다. 같은 수평선 위의 접점에서 다른 극점까지 거리는 나머지 거리의 두 배입니다.',
    u15: '직선을 뺀 차함수의 예입니다. 중심에서 보면 붉은 극점까지의 거리와 청록색 바깥 근까지의 거리의 비가 1:√3입니다.',
    u16: '두 직선에서 포물선을 뺀 높이 차를 그렸습니다. 대칭축은 같고, 청록색 영역의 폭은 보라색 영역 폭의 2/3입니다.',
    u17: '가운데 근이 4라면 양쪽 영역은 가운데 근을 중심으로 점대칭이고 넓이는 각각 64입니다.',
    u18: '접선을 뺀 차함수입니다. x축과 곡선 사이의 넓이가 108이고, 붉은 점이 나타내는 높이 차이가 원래 두 평행 접선의 높이 차이입니다.',
    u19: '포물선에서 직선을 뺀 차함수입니다. 세 구간의 폭은 모두 6이고, 두 교점 사이만 x축 아래에 있습니다. 실제 넓이 180:36:180은 5:1:5입니다.',
    u20: '대칭축을 원점으로 옮긴 좌표에서, 왼쪽 끝 −3부터 t까지의 누적 적분을 그렸습니다. 수평선 높이 6과 만나는 세 점이 0을 놓을 수 있는 세 위치입니다.',
    u21: '기울기 14를 뺀 뒤, 두 폭 후보 중 h=2인 경우를 그렸습니다. a와 q는 아래 수평선에, p와 b는 위 수평선에 있습니다. 두 경우 모두 가로 간격 비는 1:2:1입니다.',
    u22: '보라색 곡선은 [3,10]에 남은 부분입니다. 높이 23에서는 왼쪽 끝점을 포함해 세 곳에서 만나지만, 높이 30에서는 극대점에 닿으면서 교점이 하나 줄어듭니다.',
    u23: '세 점을 지나는 직선을 빼면 가로축과 0, 2, 5에서 만납니다. 두 붉은 점은 부호가 다른 두 적분구간의 가운데입니다.',
    u24: '수평선 y=f(1)을 뺀 그래프입니다. x=5인 점의 접선(붉은 점선)은 x=3에서 곡선과 다시 만납니다.',
    u25: '직선 y=5x+2를 뺀 차함수의 그래프입니다. x=2에서는 x축에 접하고 x=5에서는 가로지릅니다. 붉은 접선의 기울기 9에 뺀 직선의 기울기 5를 더해야 합니다.',
    v01: 'f(x)−x=x(x−3)(x−c)의 그래프입니다. 점선은 각 근에서의 접선이고, 극한값은 그 기울기에 2를 더한 수입니다. c를 0.5씩 밀어 조건에 맞는 네 자리를 찾아보세요.',
    v02: '상수항을 0으로 둔 f의 그래프입니다. 높이 t를 천천히 내리면 붉은 점 M은 극솟값의 높이에서, 청록색 점 m은 극댓값의 높이에서 건너뜁니다. 그 순간 절댓값은 그대로입니다.',
    v03: 't를 밀면 보라색 곡선이 접점에서 붉은 접선으로 바뀝니다. f의 근 4를 지날 때는 개수가 그대로이고, 0과 3에서만 바뀝니다. 상수항 k를 −27보다 크게 하면 3에서의 불연속이 사라집니다.',
    v04: '청록색은 네 구간의 평균변화율이고, 보라색은 y=k와 가장 적게 만나는 f′의 예입니다. 꺾은선이지만 연속이고, 네 구간의 정적분값도 조건과 같습니다.',
    v05: 'p(x)−2x의 그래프입니다. 접점 α가 0과 4 사이에 있으면 두 넓이가 생깁니다. 두 넓이가 같아지는 α=2에서만 정적분값이 3가지입니다.',
    v06: 't를 밀면 붉은 수평선이 오르내립니다. 수평선 아래에 있는 길이가 4가 되는 순간에 넓이가 가장 작습니다. t=1, 3, 6이 모두 그 높이입니다.'
  };

  return {
    mount(host, id) {
      const make = FIGURES[id];
      if (!make) return false;
      host.innerHTML = '';
      const cap = document.createElement('p');
      cap.className = 'fig-caption';
      cap.textContent = CAPTION[id] || '';
      host.appendChild(cap);
      const redraw = make(host);
      redraw();
      /* 폭이 바뀌면 캔버스 픽셀이 어긋난다. 인쇄 미리보기에서도 한 번 다시 그린다. */
      window.addEventListener('resize', redraw);
      return true;
    }
  };
})();
