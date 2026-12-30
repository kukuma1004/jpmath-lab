/* 보스전 그림: 문제은행의 문제 하나를 받아, 겨누는 화면과 풀이 그림을 고른다.
   그림에 쓰는 함수는 화면에 보이는 식을 그대로 읽어 만든다(tex.js).

   scene 이 가진 것
     role     'y' 높이를 맞춘다 · 'x' 자리를 맞춘다 · 'turn' 기울기를 맞춘다
              'arm' 각을 맞춘다 · 'fill' 전체 가운데 얼마를 칠할지 맞춘다 · 'none' 숫자만
     aim      쏘기 전. 답을 짐작할 수 있는 그림은 그리지 않는다
     reveal   쏜 뒤. 숨어 있던 그림이 드러난다. p 는 0→1
     core     핵이 숨어 있던 곳(정답 자리)
     pointer  손가락 자리 → 값 */
(function (g) {
  'use strict';
  const T = g.JPTex, { parse, D, zeros, lim, piece, cases } = T, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const F = (tex, v = 'x', env = {}) => { const f = parse(tex); return x => f(Object.assign({}, env, { [v]: x })) };
  const nums = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const maths = s => [...String(s).matchAll(/\$([^$]+)\$/g)].map(m => m[1].replace(/\\displaystyle\s*/g, ''));
  const value = s => { try { return parse(String(s).replace(/\$/g, '').replace(/[가-힣→]+/g, ''))({}) } catch (e) { return null } };
  const FONT = (z, w = 500) => `${w} ${z}px "IBM Plex Sans KR",sans-serif`;
  const bad = m => { throw new Error(m || '그림 없음') };

  // 겨눔 고리: 끌 것이 없는 문제에서 장전을 기다리는 표시
  function sight(c, R, ink, t) {
    const x = R.x + R.w * .5, y = R.y + R.h * .5, r = Math.min(R.w, R.h) * .24; c.save(); c.translate(x, y); c.strokeStyle = ink.me; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.lineWidth = 3; for (let k = 0; k < 3; k++) { const a = t * .5 + k * TAU / 3; c.beginPath(); c.arc(0, 0, r * 1.22, a, a + .7); c.stroke() } c.lineWidth = 1.25; for (let k = 0; k < 4; k++) { const a = k * TAU / 4, C = Math.cos(a), Z = Math.sin(a); c.beginPath(); c.moveTo(C * r * .5, Z * r * .5); c.lineTo(C * r * 1.4, Z * r * 1.4); c.stroke() } for (let k = 0; k < 48; k++) { const a = k * TAU / 48, q = k % 4 ? .95 : .88; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(a) * r * q, Math.sin(a) * r * q); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke() } c.restore();
  }

  // ── 좌표평면 ──
  function Plane(q, s) {
    const S = Object.assign({ role: 'none', xs: [-5, 5], ys: [-5, 5], curves: [] }, s);
    // 화면 끝을 흔들어 둔다. 그러지 않으면 정답이 늘 화면의 같은 자리에 놓여, 풀지 않고도 맞힌다.
    const loose = a => { const w = a[1] - a[0], m = Math.max(0, (q.whole === false ? 1 : 6) - w) / 2; return [a[0] - m - Math.random() * w * .45, a[1] + m + Math.random() * w * .45] };
    if (S.role === 'y') S.ys = loose(S.ys); if (S.role === 'x') S.xs = loose(S.xs);
    const V = r => {
      const kx = (r.w - 46) / (S.xs[1] - S.xs[0]), ky = (r.h - 40) / (S.ys[1] - S.ys[0]);
      return { r, kx, ky, X: x => r.x + 23 + (x - S.xs[0]) * kx, Y: y => r.y + r.h - 20 - (y - S.ys[0]) * ky, ix: p => (p - r.x - 23) / kx + S.xs[0], iy: p => (r.y + r.h - 20 - p) / ky + S.ys[0] };
    };
    const inY = (v, y) => clamp(v.Y(y), v.r.y + 26, v.r.y + v.r.h - 26), inX = (v, x) => clamp(v.X(x), v.r.x + 26, v.r.x + v.r.w - 26);
    const tick = (a, n) => { const s = a / n, e = 10 ** Math.floor(Math.log10(s)), m = s / e; return Math.max(S.fine || (q.whole === false ? .1 : 1), (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e) };
    const G = {
      curve(c, v, f, col, p = 1, o = {}) { // 가운데에서 바깥으로 자라난다
        const a = o.a ?? v.ix(v.r.x), b = o.b ?? v.ix(v.r.x + v.r.w), m = o.m ?? (a + b) / 2, L = lerp(m, a, p), R = lerp(m, b, p), n = 150;
        for (const [al, w] of o.thin ? [[.9, 1.75]] : [[.17, 11], [1, 3]]) {
          c.globalAlpha = al * (o.al ?? 1); c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; if (o.dash) c.setLineDash([5, 6]); c.beginPath(); let up = false;
          for (let i = 0; i <= n; i++) { const x = L + (R - L) * (i + .013) / n, y = f(x), Y = v.Y(y); if (!Number.isFinite(y) || Math.abs(Y - v.r.y) > v.r.h * 6) { up = false; continue } up ? c.lineTo(v.X(x), Y) : c.moveTo(v.X(x), Y); up = true }
          c.stroke();
        } c.setLineDash([]); c.globalAlpha = 1;
      },
      dot(c, x, y, col, r = 5.5) { if (!Number.isFinite(x + y)) return; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() },
      hole(c, x, y, col, bg, r = 5.5) { c.fillStyle = bg; c.strokeStyle = col; c.lineWidth = 2.25; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke() },
      h(c, v, y, col, w = 2.25, dash) { c.strokeStyle = col; c.lineWidth = w; if (dash) c.setLineDash([5, 6]); c.beginPath(); c.moveTo(v.r.x, v.Y(y)); c.lineTo(v.r.x + v.r.w, v.Y(y)); c.stroke(); c.setLineDash([]) },
      v(c, v, x, col, w = 2.25, dash) { c.strokeStyle = col; c.lineWidth = w; if (dash) c.setLineDash([5, 6]); c.beginPath(); c.moveTo(v.X(x), v.r.y); c.lineTo(v.X(x), v.r.y + v.r.h); c.stroke(); c.setLineDash([]) },
      ray(c, v, m, k, col, w = 2.5, dash) { const a = v.ix(v.r.x - 20), b = v.ix(v.r.x + v.r.w + 20); c.strokeStyle = col; c.lineWidth = w; if (dash) c.setLineDash([5, 6]); c.beginPath(); c.moveTo(v.X(a), v.Y(m * a + k)); c.lineTo(v.X(b), v.Y(m * b + k)); c.stroke(); c.setLineDash([]) },
      area(c, v, f, h, a, b, p, pos, neg) { const n = 90, e = lerp(a, b, p); for (const s of [1, -1]) { c.fillStyle = s > 0 ? pos : neg; c.globalAlpha = .5; c.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(a, e, i / n), y = Math.max(0, s * (f(x) - h(x))); const Y = v.Y(h(x) + s * y); i ? c.lineTo(v.X(x), Y) : c.moveTo(v.X(x), Y) } for (let i = n; i >= 0; i--) { const x = lerp(a, e, i / n); c.lineTo(v.X(x), v.Y(h(x))) } c.closePath(); c.fill() } c.globalAlpha = 1 },
      tag(c, s, x, y, col, z = 14, al = 'center') { c.font = FONT(z, 700); c.textAlign = al; c.lineWidth = 4; c.strokeStyle = 'rgba(4,9,15,.85)'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y) }
    };
    return {
      role: S.role, spec: S, view: V, G, plane: true, range: () => S.role === 'x' ? S.xs : S.ys,
      pointer(v, px, py, k) {
        if (S.role === 'y') return v.iy(py); if (S.role === 'x') return v.ix(px);
        if (S.role === 'turn') { const [a, b] = S.pivot, dx = v.ix(px) - a; return Math.abs(dx) * v.kx < 24 ? null : (v.iy(py) - b) / dx }
        return null;
      },
      grid(c, v, ink, quiet) {
        const { r } = v, sx = tick(S.xs[1] - S.xs[0], Math.max(2, r.w / 58)), sy = tick(S.ys[1] - S.ys[0], Math.max(2, r.h / 46)), x0 = Math.ceil(v.ix(r.x) / sx) * sx, y0 = Math.ceil(v.iy(r.y + r.h) / sy) * sy, X1 = v.ix(r.x + r.w), Y1 = v.iy(r.y);
        c.lineWidth = .75; c.strokeStyle = ink.grid; c.beginPath(); for (let x = x0; x <= X1; x += sx) { c.moveTo(v.X(x), r.y); c.lineTo(v.X(x), r.y + r.h) } for (let y = y0; y <= Y1; y += sy) { c.moveTo(r.x, v.Y(y)); c.lineTo(r.x + r.w, v.Y(y)) } c.stroke();
        const ax = v.X(0), ay = v.Y(0), hx = ax > r.x + 4 && ax < r.x + r.w - 4, hy = ay > r.y + 4 && ay < r.y + r.h - 4; c.strokeStyle = ink.axis; c.lineWidth = 1.25; c.beginPath(); if (hx) { c.moveTo(ax, r.y); c.lineTo(ax, r.y + r.h) } if (hy) { c.moveTo(r.x, ay); c.lineTo(r.x + r.w, ay) } c.stroke();
        if (quiet) return; c.fillStyle = ink.label; c.font = FONT(12); const ly = hy ? Math.min(ay + 15, r.y + r.h - 5) : r.y + r.h - 6, lx = hx ? ax + 6 : r.x + 5, n = t => String(+t.toFixed(3)).replace('-', '−'), sc = S.pi ? 1 : 0;
        c.textAlign = 'center'; if (S.pi) for (const [t, w] of [[Math.PI / 2, 'π/2'], [Math.PI, 'π'], [Math.PI * 1.5, '3π/2'], [TAU, '2π']]) { if (t < X1) c.fillText(w, v.X(t), ly) } else for (let x = x0; x <= X1; x += sx) if (Math.abs(x) > 1e-9 && v.X(x) > r.x + 14 && v.X(x) < r.x + r.w - 10) c.fillText(n(x), v.X(x), ly);
        c.textAlign = 'left'; for (let y = y0; y <= Y1; y += sy) if (Math.abs(y) > 1e-9 && v.Y(y) > r.y + 16 && v.Y(y) < r.y + r.h - 18) c.fillText(n(y), lx, v.Y(y) - 4);
      },
      aim(c, v, val, ink, t) {
        if (S.show) S.show(c, v, ink, G);
        const R = v.r; if (S.role === 'none') return sight(c, R, ink, t);
        if (val === null) return sight(c, R, ink, t);
        const beam = d => { c.strokeStyle = ink.me; for (const [a, w] of [[.16, 11], [1, 2.25]]) { c.globalAlpha = a; c.lineWidth = w; d() } c.globalAlpha = 1 };
        if (S.role === 'y') { const Y = v.Y(val); beam(() => { c.beginPath(); c.moveTo(R.x, Y); c.lineTo(R.x + R.w, Y); c.stroke() }); const X = S.atX !== undefined ? inX(v, S.atX) : R.x + R.w * .5; if (S.atX !== undefined) G.v(c, v, S.atX, ink.axis, 1, true); G.hole(c, X, Y, ink.me, ink.bg, 6.5) }
        else if (S.role === 'x') { const X = v.X(val); beam(() => { c.beginPath(); c.moveTo(X, R.y); c.lineTo(X, R.y + R.h); c.stroke() }); G.hole(c, X, inY(v, 0), ink.me, ink.bg, 6.5) }
        else if (S.role === 'turn') { const [a, b] = S.pivot; beam(() => { const x = v.ix(R.x - 20), y = v.ix(R.x + R.w + 20); c.beginPath(); c.moveTo(v.X(x), v.Y(b + val * (x - a))); c.lineTo(v.X(y), v.Y(b + val * (y - a))); c.stroke() }); G.hole(c, v.X(a), v.Y(b), ink.me, ink.bg, 6.5) }
      },
      reveal(c, v, val, p, ink, ok) {
        const good = ok ? ink.me : ink.good; if (S.under) S.under(c, v, p, ink, G, good);
        for (const k of S.curves) G.curve(c, v, k.f, k.col ? ink[k.col] || k.col : ink.boss, p, k);
        if (!ok && val !== null) { c.globalAlpha = .6; if (S.role === 'y') G.h(c, v, val, ink.me, 1.75, true); else if (S.role === 'x') G.v(c, v, val, ink.me, 1.75, true); else if (S.role === 'turn') G.ray(c, v, val, S.pivot[1] - val * S.pivot[0], ink.me, 1.75, true); c.globalAlpha = 1 }
        c.globalAlpha = p; if (S.role === 'y') { G.h(c, v, S.ans, good, 2.25); } else if (S.role === 'x') G.v(c, v, S.ans, good, 2.25); else if (S.role === 'turn') { G.ray(c, v, S.ans, S.pivot[1] - S.ans * S.pivot[0], good); G.dot(c, v.X(S.pivot[0]), v.Y(S.pivot[1]), good) } c.globalAlpha = 1;
        if (S.over) S.over(c, v, p, ink, G, good);
      },
      core(v) {
        const R = v.r; if (S.core) { const [x, y] = S.core; return [inX(v, x), inY(v, y)] }
        if (S.role === 'y') return [S.atX !== undefined ? inX(v, S.atX) : R.x + R.w - 44, inY(v, S.ans)];
        if (S.role === 'x') return [inX(v, S.ans), S.curves[0] ? inY(v, S.curves[0].f(S.ans)) : inY(v, 0)];
        if (S.role === 'turn') { const [a, b] = S.pivot; let x = v.ix(R.x + R.w - 40); const y = v.Y(b + S.ans * (x - a)), lo = R.y + 30, hi = R.y + R.h - 30; if (y < lo) x = a + (v.iy(lo) - b) / S.ans; else if (y > hi) x = a + (v.iy(hi) - b) / S.ans; return [v.X(x), v.Y(b + S.ans * (x - a))] }
        return [R.x + R.w * .5, R.y + R.h * .5];
      },
      path(v, val, ok) {
        const R = v.r, [cx, cy] = this.core(v);
        if (S.role === 'y') { const y = clamp(v.Y(val), R.y, R.y + R.h); return [[R.x, y], ok ? [cx, cy] : [R.x + R.w, y]] }
        if (S.role === 'x') { const x = clamp(v.X(val), R.x, R.x + R.w); return [[x, R.y + R.h], ok ? [cx, cy] : [x, R.y]] }
        if (S.role === 'turn') { const [a, b] = S.pivot, at = x => [v.X(x), v.Y(b + val * (x - a))], cut = P => { for (const e of [R.y, R.y + R.h]) if (e === R.y ? P[1] < e : P[1] > e) return at(a + (v.iy(e) - b) / val); return P }; return [cut(at(v.ix(R.x))), ok ? [cx, cy] : cut(at(v.ix(R.x + R.w)))] }
        return Lock(q).path(v, val, ok);
      }
    };
  }

  // ── 자물쇠: 값만 맞추는 문제. 겹겹의 고리가 맞물리면 핵이 드러난다 ──
  function Lock(q, draw) {
    const mid = v => [v.r.x + v.r.w * .5, v.r.y + v.r.h * .5];
    return {
      role: 'none', view: r => ({ r }), pointer: () => null, grid() { },
      aim(c, v, val, ink, t, seed = 0) {
        if (draw && draw.show) return draw.show(c, v, ink, val, t);
        const [x, y] = mid(v), R = Math.min(v.r.w, v.r.h) * .42; c.save(); c.translate(x, y);
        for (let i = 0; i < 4; i++) { const r = R * (1 - i * .2), a = t * (.12 + i * .05) * (i % 2 ? -1 : 1) + (seed || 0) * (.35 + i * .2), n = 5 + i * 2; c.strokeStyle = i % 2 ? ink.axis : ink.boss; c.lineWidth = i % 2 ? 1.25 : 2; for (let k = 0; k < n; k++) { c.beginPath(); c.arc(0, 0, r, a + k * TAU / n, a + (k + .62) * TAU / n); c.stroke() } if (!(i % 2)) for (let k = 0; k < n * 4; k++) { const b = a + k * TAU / n / 4; c.lineWidth = 1; c.beginPath(); c.moveTo(Math.cos(b) * r * .94, Math.sin(b) * r * .94); c.lineTo(Math.cos(b) * r * .985, Math.sin(b) * r * .985); c.stroke() } }
        c.strokeStyle = ink.me; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const b = k * TAU / 4; c.beginPath(); c.moveTo(Math.cos(b) * R * .16, Math.sin(b) * R * .16); c.lineTo(Math.cos(b) * R * .34, Math.sin(b) * R * .34); c.stroke() } c.restore();
      },
      reveal(c, v, val, p, ink, ok) {
        if (draw && draw.reveal) return draw.reveal(c, v, p, ink, ok ? ink.me : ink.good, val);
        const [x, y] = mid(v), R = Math.min(v.r.w, v.r.h) * .42; c.save(); c.translate(x, y); c.strokeStyle = ok ? ink.me : ink.good; for (let i = 0; i < 4; i++) { c.globalAlpha = 1 - i * .16; c.lineWidth = 2.5 - i * .4; c.beginPath(); c.arc(0, 0, R * (1 - i * .2) * (1 + (ok ? p * .5 * (4 - i) / 4 : 0)), -Math.PI / 2, -Math.PI / 2 + TAU * p); c.stroke() } c.restore();
      },
      core(v) { return draw && draw.core ? draw.core(v) : mid(v) },
      path(v, val, ok) { const [x, y] = this.core(v), R = v.r; return [[R.x + R.w * .5, R.y + R.h], ok ? [x, y] : [R.x + (x > R.x + R.w * .6 ? .2 : .86) * R.w, R.y]] }
    };
  }

  /* 막대 줄: 수열의 항을 막대로 세운다. ask 번째 막대의 높이를 맞춘다. */
  function Bars(q, s) {
    const n = s.a.length, all = s.a.concat(q.values, 0), w0 = Math.max(6, Math.max(...all) - Math.min(...all)), lo = Math.min(...all) - (s.ask !== undefined && !s.sum ? w0 * Math.random() * .4 : 0), hi = Math.max(...all) + (s.ask !== undefined && !s.sum ? w0 * Math.random() * .4 : 0), sum = s.sum;
    const V = r => { const w = (r.w - 40) / n, k = (r.h - 62) / ((hi - lo) || 1); return { r, w, X: i => r.x + 20 + w * (i + .5), Y: y => r.y + r.h - 28 - (y - lo) * k, iy: p => (r.y + r.h - 28 - p) / k + lo } };
    const bar = (c, v, i, h, col, al, solid = true) => { const x = v.X(i) - v.w * .36, w = v.w * .72, y0 = v.Y(0), y1 = v.Y(h); c.globalAlpha = al; if (solid) { c.fillStyle = col; c.fillRect(x, Math.min(y0, y1), w, Math.max(2, Math.abs(y1 - y0))) } else { c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x, Math.min(y0, y1), w, Math.max(2, Math.abs(y1 - y0))) } c.globalAlpha = 1 };
    const lab = (c, v, i, s2, y, col, z) => { if (v.w < 22 && i % Math.ceil(22 / v.w)) return; c.font = FONT(z || Math.min(14, 9 + v.w * .14), 600); c.textAlign = 'center'; c.fillStyle = col; c.fillText(String(s2).replace('-', '−'), v.X(i), y) };
    const known = s.known || [], tall = (v, h) => h >= 0 ? v.Y(h) - 7 : v.Y(h) + 16, role = s.ask !== undefined && !sum ? 'y' : 'none';
    const base = (c, v, ink) => { c.strokeStyle = ink.axis; c.lineWidth = 1.25; c.beginPath(); c.moveTo(v.r.x + 10, v.Y(0)); c.lineTo(v.r.x + v.r.w - 10, v.Y(0)); c.stroke(); for (let i = 0; i < n; i++) lab(c, v, i, (s.from || 1) + i, v.r.y + v.r.h - 9, ink.label, 12) };
    return {
      role, view: V, grid() { }, range: () => [lo, hi], pointer: (v, px, py) => role === 'y' ? v.iy(py) : null,
      aim(c, v, val, ink, t) { base(c, v, ink); for (const i of known) { bar(c, v, i, s.a[i], ink.boss, .8); lab(c, v, i, s.a[i], tall(v, s.a[i]), '#fff') } for (let i = 0; i < n; i++) if (!known.includes(i) && i !== s.ask) { c.strokeStyle = ink.grid; c.lineWidth = 1; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(v.X(i), v.Y(0)); c.lineTo(v.X(i), v.r.y + 18); c.stroke(); c.setLineDash([]) } if (role === 'y' && val !== null) { bar(c, v, s.ask, val, ink.me, .22); bar(c, v, s.ask, val, ink.me, 1, false) } },
      reveal(c, v, val, p, ink, ok) {
        base(c, v, ink); const good = ok ? ink.me : ink.good; let acc = 0;
        for (let i = 0; i < n; i++) { const k = clamp(p * (n + 3) - i) , hit = i === s.ask || s.mark && s.mark(i); bar(c, v, i, s.a[i] * k, hit ? good : ink.boss, hit ? 1 : .75); if (k > .9) lab(c, v, i, +s.a[i].toFixed(2), tall(v, s.a[i]), '#fff'); acc += s.a[i] * k }
        if (s.note) { c.font = FONT(16, 700); c.textAlign = 'left'; c.fillStyle = good; c.globalAlpha = p; c.fillText(s.note, v.r.x + 18, v.r.y + 26); c.globalAlpha = 1 }
        if (!ok && role === 'y' && val !== null) { c.setLineDash([5, 5]); bar(c, v, s.ask, val, ink.me, .8, false); c.setLineDash([]) }
      },
      core: v => { const i = s.ask ?? n - 1; return [clamp(v.X(i), v.r.x + 26, v.r.x + v.r.w - 26), clamp(v.Y(s.a[i]), v.r.y + 26, v.r.y + v.r.h - 40)] },
      path(v, val, ok) { const [x, y] = this.core(v), R = v.r; if (role !== 'y') return Lock(q).path.call(this, v, val, ok); const Y = clamp(v.Y(val), R.y, R.y + R.h); return [[R.x, Y], ok ? [x, y] : [R.x + R.w, Y]] }
    };
  }

  /* 뜀뛰기: 지수와 로그. 한 걸음이 밑을 한 번 곱하는 것이다. */
  function Hops(q, s) {
    let at = 0; const P = [0]; s.hops.forEach(h => P.push(at += h)); const lo = Math.min(0, ...P, ...q.values) - .6 - Math.random() * 4, hi = Math.max(0, ...P, ...q.values) + .6 + Math.random() * 4, end = at;
    const V = r => { const k = (r.w - 50) / (hi - lo); return { r, X: x => r.x + 25 + (x - lo) * k, ix: p => (p - r.x - 25) / k + lo, y: r.y + r.h * .66 } };
    const axis = (c, v, ink) => { c.strokeStyle = ink.axis; c.lineWidth = 1.5; c.beginPath(); c.moveTo(v.r.x + 12, v.y); c.lineTo(v.r.x + v.r.w - 12, v.y); c.stroke(); const st = Math.max(1, Math.ceil((hi - lo) / 12)); c.font = FONT(13); c.textAlign = 'center'; for (let i = Math.ceil(lo / st) * st; i <= hi; i += st) { c.strokeStyle = ink.axis; c.lineWidth = 1; c.beginPath(); c.moveTo(v.X(i), v.y - 6); c.lineTo(v.X(i), v.y + 6); c.stroke(); c.fillStyle = ink.label; c.fillText(String(i).replace('-', '−'), v.X(i), v.y + 23) } };
    return {
      role: 'x', view: V, grid() { }, range: () => [lo, hi], pointer: (v, px) => v.ix(px),
      aim(c, v, val, ink, t) { axis(c, v, ink); if (val === null) return; const x = v.X(val); c.strokeStyle = ink.me; for (const [a, w] of [[.16, 11], [1, 2.25]]) { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.moveTo(x, v.r.y); c.lineTo(x, v.r.y + v.r.h); c.stroke() } c.globalAlpha = 1; c.fillStyle = ink.bg; c.lineWidth = 2; c.beginPath(); c.arc(x, v.y, 7, 0, TAU); c.fill(); c.stroke() },
      reveal(c, v, val, p, ink, ok) {
        axis(c, v, ink); const n = s.hops.length, H = v.r.h * .46;
        s.hops.forEach((h, i) => { const k = clamp(p * n - i); if (k <= 0) return; const a = v.X(P[i]), b = v.X(P[i + 1]), side = h < 0 && s.hops.some(z => z > 0) ? -.5 : 1, up = Math.min(H, 26 + Math.abs(b - a) * .5); for (const [al, w] of [[.18, 10], [1, 3]]) { c.globalAlpha = al; c.strokeStyle = h < 0 ? ink.red : ink.boss; c.lineWidth = w; c.beginPath(); for (let j = 0; j <= 24 * k; j++) { const u = j / 24, x = lerp(a, b, u), y = v.y - 4 * up * u * (1 - u) * side; j ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke() } c.globalAlpha = 1; if (k > .6 && (i === 0 || i === n - 1 || Math.abs(b - a) > 24)) { c.font = FONT(15, 700); c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText((s.labels && s.labels[i]) || (h < 0 ? '−' : '+') + +Math.abs(h).toFixed(3), (a + b) / 2, side > 0 ? v.y - up - 8 : v.y + up * .5 + 40) } });
        if (!ok && val !== null) { c.setLineDash([5, 6]); c.strokeStyle = ink.me; c.lineWidth = 1.75; c.beginPath(); c.moveTo(v.X(val), v.r.y); c.lineTo(v.X(val), v.r.y + v.r.h); c.stroke(); c.setLineDash([]) }
        c.globalAlpha = clamp(p * 3 - 2); c.fillStyle = ok ? ink.me : ink.good; c.beginPath(); c.arc(v.X(end), v.y, 8, 0, TAU); c.fill(); c.globalAlpha = 1;
      },
      core: v => [v.X(end), v.y],
      path(v, val, ok) { const x = clamp(v.X(val), v.r.x, v.r.x + v.r.w); return [[x, v.r.y + v.r.h], ok ? [v.X(end), v.y] : [x, v.r.y]] }
    };
  }

  /* 원: 각과 삼각비 */
  function Circle(q, s) {
    const V = r => ({ r, x: r.x + r.w * .5, y: r.y + r.h * .5, R: Math.min(r.w, r.h) * .4 });
    const ring = (c, v, ink) => { c.strokeStyle = ink.grid; c.lineWidth = 1; for (let k = 0; k < 24; k++) { const a = k * TAU / 24, r = k % 6 ? .95 : .9; c.beginPath(); c.moveTo(v.x + Math.cos(a) * v.R * r, v.y + Math.sin(a) * v.R * r); c.lineTo(v.x + Math.cos(a) * v.R, v.y + Math.sin(a) * v.R); c.stroke() } c.strokeStyle = ink.axis; c.lineWidth = 1.5; c.beginPath(); c.arc(v.x, v.y, v.R, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(v.x - v.R * 1.15, v.y); c.lineTo(v.x + v.R * 1.15, v.y); c.moveTo(v.x, v.y - v.R * 1.15); c.lineTo(v.x, v.y + v.R * 1.15); c.stroke() };
    const arm = (c, v, a, col, w = 3) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(v.x, v.y); c.lineTo(v.x + Math.cos(a) * v.R, v.y - Math.sin(a) * v.R); c.stroke(); c.lineCap = 'butt'; c.fillStyle = col; c.beginPath(); c.arc(v.x + Math.cos(a) * v.R, v.y - Math.sin(a) * v.R, w * 2, 0, TAU); c.fill() };
    const role = s.toAngle ? 'arm' : 'none';
    return {
      role, view: V, grid() { },
      pointer: (v, px, py) => role === 'arm' ? s.fromAngle((Math.atan2(v.y - py, px - v.x) + TAU) % TAU) : null,
      aim(c, v, val, ink, t) { ring(c, v, ink); if (role === 'arm' && val !== null) { const a = s.toAngle(val); c.globalAlpha = .16; arm(c, v, a, ink.me, 9); c.globalAlpha = 1; arm(c, v, a, ink.me, 2.5) } else { c.globalAlpha = .5; arm(c, v, t * .6, ink.me, 1.5); c.globalAlpha = 1 } },
      reveal(c, v, val, p, ink, ok) {
        ring(c, v, ink); const good = ok ? ink.me : ink.good, a = s.a * p;
        if (s.pie) { c.fillStyle = ink.boss; c.globalAlpha = .4; c.beginPath(); c.moveTo(v.x, v.y); c.arc(v.x, v.y, v.R, 0, -a, true); c.fill(); c.globalAlpha = 1; c.strokeStyle = ink.boss; c.lineWidth = 5; c.beginPath(); c.arc(v.x, v.y, v.R, 0, -a, true); c.stroke(); arm(c, v, 0, ink.boss, 3) }
        c.strokeStyle = ink.boss; c.lineWidth = 3; c.beginPath(); const turns = Math.abs(a); for (let i = 0; i <= 80; i++) { const u = a * i / 80, r = v.R * (.2 + .045 * Math.abs(u) / TAU * 2); const X = v.x + Math.cos(u) * r, Y = v.y - Math.sin(u) * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y) } c.stroke();
        if (s.more) s.more.forEach((b, i) => arm(c, v, b * p, i ? ink.red : ink.boss, 2.5));
        if (!ok && role === 'arm' && val !== null) { c.globalAlpha = .45; arm(c, v, s.toAngle(val), ink.me, 1.75); c.globalAlpha = 1 }
        arm(c, v, a, good, 3);
        if (s.legs) { const X = v.x + Math.cos(a) * v.R, Y = v.y - Math.sin(a) * v.R; c.lineWidth = 3; c.strokeStyle = ink.red; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, v.y); c.stroke(); c.strokeStyle = ink.boss; c.beginPath(); c.moveTo(v.x, v.y); c.lineTo(X, v.y); c.stroke(); c.globalAlpha = p; c.font = FONT(15, 700); c.fillStyle = ink.red; c.textAlign = Math.cos(a) > 0 ? 'left' : 'right'; c.fillText('sin', X + (Math.cos(a) > 0 ? 9 : -9), (Y + v.y) / 2 + 5); c.fillStyle = ink.boss; c.textAlign = 'center'; c.fillText('cos', (v.x + X) / 2, v.y + (Math.sin(a) > 0 ? 20 : -10)); c.globalAlpha = 1 }
      },
      core: v => [v.x + Math.cos(s.a) * v.R, v.y - Math.sin(s.a) * v.R],
      path(v, val, ok) { const b = role === 'arm' && !ok && val !== null ? s.toAngle(val) : s.a + (ok ? 0 : 1.1), R = v.R * (ok ? 1 : 1.5); return [[v.x, v.y], [v.x + Math.cos(b) * R, v.y - Math.sin(b) * R]] }
    };
  }

  /* 칠하기: 전체를 같은 크기로 나누고 그 가운데 몇을 칠하는가 */
  function Tiles(q, s) {
    if (!q.frac || q.answer < 0 || q.answer > 1) bad('확률');
    const V = r => ({ r, x: r.x + 24, y: r.y + 34, w: r.w - 48, h: r.h - 68 });
    const cells = (c, v, n, d, col, al, p = 1) => { d = Math.max(1, Math.min(d, 1296)); const cols = Math.max(1, Math.ceil(Math.sqrt(d * v.w / v.h))), rows = Math.ceil(d / cols), w = v.w / cols, h = v.h / rows, g2 = Math.min(3, w * .1); for (let i = 0; i < d; i++) { const x = v.x + (i % cols) * w, y = v.y + Math.floor(i / cols) * h, on = i < n * p; c.globalAlpha = on ? al : .16; c.fillStyle = on ? col : '#9fc3d3'; c.fillRect(x + g2 / 2, y + g2 / 2, w - g2, h - g2) } c.globalAlpha = 1 };
    return {
      role: 'fill', view: V, grid() { }, pointer: (v, px) => clamp((px - v.x) / v.w),
      aim(c, v, val, ink, t, seed, nd) { if (nd) cells(c, v, nd[0], nd[1], ink.me, .85); else cells(c, v, 0, 24, ink.me, 1) },
      reveal(c, v, val, p, ink, ok, nd) { const m = q.frac; let k = 1; while (m[1] * k < 24) k++; cells(c, v, m[0] * k, m[1] * k, ok ? ink.me : ink.good, .9, p); c.font = FONT(17, 700); c.textAlign = 'center'; c.fillStyle = '#fff'; c.globalAlpha = p; c.fillText(`${m[1] * k}칸 가운데 ${m[0] * k}칸`, v.x + v.w / 2, v.y + v.h + 24); c.globalAlpha = 1 },
      core: v => [v.x + v.w * clamp(q.answer, .08, .92), v.y + v.h * .5],
      path(v, val, ok) { const [x, y] = this.core(v), R = v.r, X = ok ? x : v.x + v.w * clamp(val === null ? .5 : val, 0, 1); return [[X, R.y + R.h], ok ? [x, y] : [X, R.y]] }
    };
  }

  /* 자리 채우기: 경우의 수. 풀이에 나온 곱을 한 칸씩 채운다 */
  function Slots(q, s) {
    const V = r => ({ r }), L = s.f, box = (c, v, i, k, on, ink, col) => { const n = L.length, w = Math.min(92, (v.r.w - 30) / n - 26), x = v.r.x + v.r.w / 2 + (i - (n - 1) / 2) * (w + 26), y = v.r.y + v.r.h * .46; c.save(); c.translate(x, y - (1 - k) * 60); c.globalAlpha = k; c.fillStyle = on ? col : 'rgba(4,9,15,.7)'; c.strokeStyle = on ? '#fff' : ink.axis; c.lineWidth = 2; c.beginPath(); c.rect(-w / 2, -w * .56, w, w * 1.12); c.fill(); c.stroke(); c.font = `400 ${w * .5}px "Black Han Sans",sans-serif`; c.textAlign = 'center'; c.fillStyle = on ? '#06131c' : ink.axis; c.fillText(on ? L[i] : '?', 0, w * .18); if (i) { c.fillStyle = '#fff'; c.font = FONT(22, 700); c.fillText(s.op || '×', -w / 2 - 13, 8) } c.restore() };
    return Lock(q, {
      show(c, v, ink, val, t) { L.forEach((_, i) => box(c, v, i, 1, false, ink)) },
      reveal(c, v, p, ink, good) { L.forEach((_, i) => { const k = clamp(p * L.length * 1.2 - i); box(c, v, i, 1, false, ink); if (k > 0) box(c, v, i, k, true, ink, good) }) },
      core: v => [v.r.x + v.r.w / 2, v.r.y + v.r.h * .46]
    });
  }
  /* 직사각형 넓이: 곱의 미분 */
  function Rect(q, s) {
    return Lock(q, {
      reveal(c, v, p, ink, good) {
        const w = v.r.w * .5, d = Math.min(26, v.r.h * .14) * p, h = v.r.h - 84 - 26, x = v.r.x + v.r.w * .2, y = v.r.y + 40 + 30; c.fillStyle = ink.boss; c.globalAlpha = .32; c.fillRect(x, y, w, h); c.globalAlpha = s.hot === 'l' ? .95 : .5; c.fillStyle = s.hot === 'l' ? good : ink.me; c.fillRect(x + w + 3, y, d, h); c.globalAlpha = s.hot === 'r' ? .95 : .5; c.fillStyle = s.hot === 'r' ? good : ink.me; c.fillRect(x, y - 3 - d, w, d); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
        c.font = FONT(18, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(`u = ${s.u}`.replace('-', '−'), x + w / 2, y + h + 24); c.save(); c.translate(x - 16, y + h / 2); c.rotate(-Math.PI / 2); c.fillText(`v = ${s.v}`.replace('-', '−'), 0, 0); c.restore(); c.globalAlpha = p; c.textAlign = 'left'; c.fillText("u′v", x + w + d + 12, y + h / 2 + 6); c.textAlign = 'center'; c.fillText("uv′", x + w / 2, y - d - 12); c.globalAlpha = 1
      }
    });
  }
  /* 삼각형 */
  function Tri(q, s) {
    const place = v => { const { b, c: cc, a } = s, A = Math.acos(clamp((b * b + cc * cc - a * a) / (2 * b * cc), -1, 1)), P = [[0, 0], [cc, 0], [b * Math.cos(A), -b * Math.sin(A)]], x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = P[2][1], k = Math.min((v.r.w - 110) / (x1 - x0), (v.r.h - 84) / -y0); return P.map(p => [v.r.x + v.r.w / 2 + (p[0] - (x0 + x1) / 2) * k, v.r.y + v.r.h - 40 + p[1] * k]) };
    const lab = (c, s2, x, y, col) => { c.font = FONT(17, 700); c.textAlign = 'center'; c.fillStyle = col; c.fillText(s2, x, y) };
    return Lock(q, {
      reveal(c, v, p, ink, good) {
        const P = place(v), M = (i, j) => [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2]; if (s.circle) { const [ax, ay] = P[0], [bx, by] = P[1], [cx, cy] = P[2], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d, uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d; c.strokeStyle = ink.axis; c.lineWidth = 1.75; c.beginPath(); c.arc(ux, uy, Math.hypot(ax - ux, ay - uy), 0, TAU * p); c.stroke() }
        c.fillStyle = ink.boss; c.globalAlpha = .28 * p; c.beginPath(); P.forEach((q2, i) => i ? c.lineTo(...q2) : c.moveTo(...q2)); c.fill(); c.globalAlpha = 1; c.lineJoin = 'round'; [[1, 2, 'a'], [2, 0, 'b'], [0, 1, 'c']].forEach(([i, j, n], k) => { const u = clamp(p * 3 - k), hot = s.hot === n; c.strokeStyle = hot ? good : ink.boss; c.lineWidth = hot ? 5 : 3; c.beginPath(); c.moveTo(...P[i]); c.lineTo(lerp(P[i][0], P[j][0], u), lerp(P[i][1], P[j][1], u)); c.stroke(); const m = M(i, j), o = P[3 - i - j], dx = m[0] - o[0], dy = m[1] - o[1], l = Math.hypot(dx, dy) || 1; if (u > .5) lab(c, s.lab && s.lab[n] || n, m[0] + dx / l * 20, m[1] + dy / l * 20 + 5, hot ? good : '#fff') });
        ['A', 'B', 'C'].forEach((n, i) => { const g0 = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], dx = P[i][0] - g0[0], dy = P[i][1] - g0[1], l = Math.hypot(dx, dy); lab(c, n, P[i][0] + dx / l * 17, P[i][1] + dy / l * 17 + 5, ink.label) })
      },
      core: v => { const P = place(v); return [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3] }
    });
  }

  /* 수직선: 그림이 따로 없는 계산 문제. 장전한 값이 어디쯤인지, 핵과 얼마나 떨어졌는지 보인다. */
  function Line(q) {
    if (q.input !== 'num') bad(); const A = q.values.concat(q.answer, 0), min = q.whole ? 20 : 2, big = Math.max(...A.map(Math.abs)); let a = Math.min(...A), b = Math.max(...A);
    if (Math.min(...q.values, q.answer) > big * .5 && big > 60) a = Math.min(...q.values, q.answer);
    const w = Math.max(min, (b - a) * 1.2), z = w - (b - a), j = Math.random() * .7 + .15; a -= z * j + w * .1 * Math.random(); b += z * (1 - j) + w * .1 * Math.random();
    const V = r => { const k = (r.w - 40) / (b - a); return { r, X: x => r.x + 20 + (x - a) * k, ix: p => (p - r.x - 20) / k + a, y: r.y + r.h * .56 } }, end = q.answer;
    const axis = (c, v, ink) => { const s0 = (b - a) / Math.max(3, v.r.w / 62), e = 10 ** Math.floor(Math.log10(s0)), m = s0 / e, st = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e, sub = st / 5; c.strokeStyle = ink.axis; c.lineWidth = 1.5; c.beginPath(); c.moveTo(v.r.x, v.y); c.lineTo(v.r.x + v.r.w, v.y); c.stroke(); c.font = FONT(13); c.textAlign = 'center'; c.lineWidth = 1; if (!q.whole || sub >= 1) for (let x = Math.ceil(a / sub) * sub; x <= b; x += sub) { c.globalAlpha = .55; c.beginPath(); c.moveTo(v.X(x), v.y - 4); c.lineTo(v.X(x), v.y + 4); c.stroke() } c.globalAlpha = 1; for (let x = Math.ceil(a / st - 1e-9) * st; x <= b; x += st) { c.beginPath(); c.moveTo(v.X(x), v.y - 10); c.lineTo(v.X(x), v.y + 10); c.stroke(); c.fillStyle = ink.label; c.fillText(String(+x.toFixed(4)).replace('-', '−'), v.X(x), v.y + 28) } };
    const beam = (c, v, val, ink, col) => { const x = v.X(val), R = v.r; c.strokeStyle = col; for (const [al, w] of [[.16, 11], [1, 2.25]]) { c.globalAlpha = al; c.lineWidth = w; c.beginPath(); c.moveTo(x, R.y); c.lineTo(x, R.y + R.h); c.stroke() } c.globalAlpha = 1 };
    return {
      role: 'x', line: true, view: V, grid() { }, range: () => [a, b], pointer: (v, px) => v.ix(px),
      aim(c, v, val, ink, t) { axis(c, v, ink); if (val === null) return sight(c, { x: v.r.x, y: v.y - v.r.h * .5, w: v.r.w, h: v.r.h }, ink, t); beam(c, v, clamp(val, a, b), ink, ink.me); c.fillStyle = ink.bg; c.strokeStyle = ink.me; c.lineWidth = 2; c.beginPath(); c.arc(v.X(clamp(val, a, b)), v.y, 7, 0, TAU); c.fill(); c.stroke() },
      reveal(c, v, val, p, ink, ok) { axis(c, v, ink); const good = ok ? ink.me : ink.good, X = v.X(end); c.strokeStyle = good; c.lineWidth = 2.25; c.beginPath(); c.moveTo(X, v.y - v.r.h * p); c.lineTo(X, v.y + v.r.h * p); c.stroke(); for (let i = 1; i < 4; i++) { c.globalAlpha = (1 - i * .22) * p; c.beginPath(); c.arc(X, v.y, 16 * i * p, 0, TAU); c.stroke() } c.globalAlpha = 1; if (!ok && val !== null) { const x = v.X(clamp(val, a, b)); c.setLineDash([5, 6]); c.strokeStyle = ink.me; c.lineWidth = 1.75; c.beginPath(); c.moveTo(x, v.r.y); c.lineTo(x, v.r.y + v.r.h); c.stroke(); c.setLineDash([]); c.strokeStyle = ink.red; c.lineWidth = 3; c.beginPath(); c.moveTo(x, v.y - 20); c.lineTo(lerp(x, X, p), v.y - 20); c.stroke() } },
      core: v => [v.X(end), v.y],
      path(v, val, ok) { const x = clamp(val === null ? v.r.x : v.X(val), v.r.x, v.r.x + v.r.w); return [[x, v.r.y + v.r.h], ok ? [v.X(end), v.y] : [x, v.r.y]] }
    };
  }
  /* 바둑판 길: 갈림길마다 거기까지 가는 길의 수를 더해 간다 */
  function Paths(q) {
    const [m, n] = nums(q.eq.split('\\to')[1]), [a, b] = nums(/P\(([^)]*)\)/.exec(q.ask)[1]), no = /지나지 않/.test(q.ask), N = [];
    for (let i = 0; i <= m; i++) { N.push([]); for (let j = 0; j <= n; j++) { const gone = no ? i === a && j === b : (i > a && j < b) || (i < a && j > b); N[i][j] = gone ? 0 : i + j === 0 ? 1 : (i ? N[i - 1][j] : 0) + (j ? N[i][j - 1] : 0) } }
    if (N[m][n] !== q.answer) bad('길'); const at = v => { const k = Math.min((v.r.w - 70) / m, (v.r.h - 56) / n), x = v.r.x + (v.r.w - k * m) / 2, y = v.r.y + (v.r.h + k * n) / 2; return (i, j) => [x + i * k, y - j * k] };
    const net = (c, v, ink) => { const P = at(v); c.strokeStyle = ink.axis; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= m; i++) { c.moveTo(...P(i, 0)); c.lineTo(...P(i, n)) } for (let j = 0; j <= n; j++) { c.moveTo(...P(0, j)); c.lineTo(...P(m, j)) } c.stroke(); for (const [i, j, t] of [[0, 0, 'A'], [m, n, 'B'], [a, b, 'P']]) { const [x, y] = P(i, j); c.fillStyle = t === 'P' && no ? ink.red : ink.me; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); c.font = FONT(15, 700); c.textAlign = t === 'B' ? 'left' : 'right'; c.fillText(t, x + (t === 'B' ? 9 : -9), y + (t === 'A' ? 18 : -8)) } };
    return Lock(q, { show: net, reveal(c, v, p, ink, good) { net(c, v, ink); const P = at(v); c.font = FONT(14, 700); c.textAlign = 'center'; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const k = clamp(p * (m + n + 2) - i - j); if (!N[i][j] || !k) continue; const [x, y] = P(i, j), last = i === m && j === n; c.globalAlpha = k; c.fillStyle = last ? good : ink.boss; c.beginPath(); c.arc(x, y, (last ? 17 : 12) * k, 0, TAU); c.fill(); c.fillStyle = '#04090f'; c.fillText(N[i][j], x, y + 5) } c.globalAlpha = 1 }, core: v => at(v)(m, n) });
  }

  // ══ 문제 → 그림 ══
  const fit = (a, pad = .22, min = 4) => { a = a.filter(Number.isFinite); let lo = Math.min(...a), hi = Math.max(...a); const m = (min - (hi - lo)) / 2; if (m > 0) { lo -= m; hi += m } const p = (hi - lo) * pad; return [lo - p, hi + p] };
  const see = (f, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * (i + .017) / n)).filter(Number.isFinite);
  const rhs = s => s.slice(s.indexOf('=') + 1).split('\\quad')[0].replace(/,$/, '').trim();
  const box = (xs, extra, fs, q) => fit(extra.concat(q.values, fs.flatMap(f => { const v = see(f, xs[0], xs[1]).sort((a, b) => a - b); return [v[v.length >> 3], v[v.length - 1 - (v.length >> 3)]] })), .22, q.whole === false ? .8 : 4);
  // 미정계수: 묻지 않은 글자는 식이 성립하는 정수를 찾아 채운다
  const known = (q, test, L) => { const u = L.find(z => z !== q.unknown); if (!u) return { [q.unknown]: q.answer }; for (let i = -400; i <= 400; i++) { const e = { [q.unknown]: q.answer, [u]: i }; let r; try { r = test(e) } catch (x) { continue } if (r) return e } bad('계수') };

  // 양쪽에서 정말로 L 에 다가가는가(발산하는 식이 좌우 평균으로 속이지 못하게 한쪽씩 본다)
  const tends = (f, a, L) => [1e-4, -1e-4].every(h => Math.abs(f(a + h) - L) < .02);
  const LIM = /^\\lim_\{x\\to\s*(-?(?:\d+|\\infty))([+-]?)\}([\s\S]*)$/;
  function limit(q) {
    const m = LIM.exec(q.eq) || bad(), inf = /infty/.test(m[1]), sgn = m[1][0] === '-' ? -1 : 1, a = inf ? 0 : +m[1], sd = m[2] === '-' ? -1 : m[2] === '+' ? 1 : 0; let body = m[3], L = null, env = {};
    const eqi = (() => { let d = 0; for (let i = 0; i < body.length; i++) { if (body[i] === '{') d++; if (body[i] === '}') d--; if (body[i] === '=' && !d) return i } return -1 })();
    if (eqi > 0) { L = value(body.slice(eqi + 1)); body = body.slice(0, eqi); const letters = [...new Set(body.replace(/\\[a-zA-Z]+/g, '').match(/[abk]/g) || [])]; env = known(q, e => inf ? Math.abs(lim(F(body, 'x', e), sgn * 1e9, sd) - L) < 1e-3 : tends(F(body, 'x', e), a, L), letters) }
    const f = F(body, 'x', env), ans = L ?? lim(f, inf ? sgn * 1e9 : a, sd), role = L === null && q.input === 'num' ? 'y' : 'none';
    if (Math.abs(ans) > 1e6) { const xs = sgn > 0 ? [0, 24] : [-24, 0]; return Plane(q, { xs, ys: [-60, 60], curves: [{ f }] }) }
    if (inf) {
      const xs = sgn > 0 ? [0, 30] : [-30, 0], ys = fit(q.values.concat(ans, f(sgn * 8), f(sgn * 20)));
      return Plane(q, { role, ans, xs, ys, curves: [{ f, m: sgn > 0 ? 0 : 0 }], core: [sgn * 27, ans], over(c, v, p, ink, G, good) { if (role === 'none') G.h(c, v, ans, good, 2.25); const x = sgn * lerp(3, 28, p); G.dot(c, v.X(x), clamp(v.Y(f(x)), v.r.y, v.r.y + v.r.h), good) } });
    }
    const xs = [a - 4.4, a + 4.4], ys = box(xs, [ans], [f], q);
    return Plane(q, { role, ans, atX: a, xs, ys, curves: [{ f, m: a }], over(c, v, p, ink, G, good) { const Y = clamp(v.Y(ans), v.r.y, v.r.y + v.r.h); for (const s of sd ? [sd] : [-1, 1]) { const x = a + s * lerp(3.4, .06, p); G.dot(c, v.X(x), clamp(v.Y(f(x)), v.r.y, v.r.y + v.r.h), good, 6) } G.hole(c, v.X(a), Y, good, ink.bg, 7) } });
  }
  function pieces(q, env, a, o = {}) {
    const f = piece(q.eq, env), xs = [a - 4.4, a + 4.4], ys = box(xs, [o.ans ?? 0], [f], q);
    return Plane(q, Object.assign({ role: 'none', xs, ys, curves: [{ f, b: a - 1e-6, m: a - 1e-6 }, { f, a: a + 1e-6, m: a + 1e-6 }] }, o));
  }
  const at = q => { const m = /(?:x=|t=|f'\(|F'\(|f\(|f\^\{-1\}\()(-?\d+)/.exec(q.ask) || bad(); return +m[1] };
  const curve = (q, o = {}) => { const f = F(rhs(q.eq), o.v || 'x', o.env || {}); return f };
  // f' 이 0 인 곳(극값 후보)
  const crit = (f, a = -14, b = 14) => zeros(x => D(f, x), a, b);
  function ext(q, f, o = {}) { // 극값이 있는 그래프
    const C = crit(f), sp = C.length ? [C[0], C[C.length - 1]] : [0, 0], w = Math.max(2.2, (sp[1] - sp[0]) * .55), xs = [sp[0] - w, sp[1] + w], ys = fit((C.length > 1 ? C : [C[0] || 0, sp[0] - 1, sp[0] + 1]).map(f).concat(o.extra || [], o.role === 'y' ? q.values : []), .35);
    return Plane(q, Object.assign({ xs, ys, curves: [{ f }], over(c, v, p, ink, G, good) { C.forEach(x => { if (Math.sign(D(f, x - .05)) === Math.sign(D(f, x + .05))) return; const X = v.X(x), Y = v.Y(f(x)); c.globalAlpha = p; c.strokeStyle = good; c.lineWidth = 2.25; c.beginPath(); c.moveTo(X - 34, Y); c.lineTo(X + 34, Y); c.stroke(); G.dot(c, X, Y, good); G.tag(c, String(+f(x).toFixed(2)).replace('-', '−'), X, Y + (D(f, x - .05) > 0 ? -13 : 24), '#fff'); c.globalAlpha = 1 }) } }, o));
  }
  function slope(q, f, a, ans) { // 접선의 기울기를 돌려 맞춘다
    const b = f(a), M = Math.max(4, ...q.values.map(Math.abs)), xs = [a - 4.4, a + 4.4], h = M * 3.1; return Plane(q, { role: 'turn', pivot: [a, b], ans, xs, ys: [b - h, b + h], curves: [{ f, m: a }] });
  }
  function area(q, f, a, b, h = () => 0, o = {}) {
    const w = Math.max(1, (b - a) * .22), xs = [Math.min(a, b) - w, Math.max(a, b) + w], ys = fit([0].concat(see(f, Math.min(a, b), Math.max(a, b)), see(h, Math.min(a, b), Math.max(a, b))), .14);
    return Plane(q, Object.assign({ xs, ys, curves: [{ f }].concat(o.two ? [{ f: h, col: 'good', thin: true }] : []), show(c, v, ink, G) { if (o.hide) return; G.v(c, v, a, ink.axis, 1.5, true); G.v(c, v, b, ink.axis, 1.5, true); c.globalAlpha = .12; c.fillStyle = ink.me; c.fillRect(v.X(Math.min(a, b)), v.r.y, Math.abs(v.X(b) - v.X(a)), v.r.h); c.globalAlpha = 1 }, under(c, v, p, ink, G) { G.area(c, v, f, h, a, b, p, ink.boss, o.abs ? ink.boss : ink.red) }, core: [(a + b) / 2, (f((a + b) / 2) + h((a + b) / 2)) / 2] }, o));
  }
  const INT = /^\\int_\{(-?\d+)\}\^\{(-?\d+)\}([\s\S]*?)\\,dx/;
  const integral = (q, env, o) => { const m = INT.exec(q.eq) || bad(), t = m[3].trim(); return area(q, F(/^\(.*\)$/.test(t) ? t.slice(1, -1) : t, 'x', env), +m[1], +m[2], undefined, o) };
  function signs(q, d, o = {}) { // 도함수의 부호
    const Z = zeros(d, -14, 14), w = Math.max(1.8, (Z[Z.length - 1] - Z[0]) * .4), xs = [Z[0] - w, Z[Z.length - 1] + w], ys = fit(see(d, Z[0] - w * .4, Z[Z.length - 1] + w * .4).concat(0), .2);
    return Plane(q, Object.assign({ xs, ys, curves: [{ f: d }], under(c, v, p, ink, G) { G.area(c, v, d, () => 0, xs[0], xs[1], p, ink.boss, ink.red) }, over(c, v, p, ink, G, good) { c.globalAlpha = p; Z.forEach(z => G.dot(c, v.X(z), v.Y(0), '#fff')); const E = [xs[0], ...Z, xs[1]]; for (let i = 0; i + 1 < E.length; i++) { const m = (E[i] + E[i + 1]) / 2; G.tag(c, d(m) > 0 ? '+' : '−', v.X(m), v.Y(0) + (d(m) > 0 ? -12 : 26), d(m) > 0 ? '#fff' : ink.red, 24) } c.globalAlpha = 1 } }, o));
  }
  const lineAt = (f, a) => { const m = D(f, a); return [m, f(a) - m * a] };
  const levels = (q, L, o = {}) => { const f = F(L), C = crit(f); return ext(q, f, Object.assign({ under(c, v, p, ink, G) { if (C.length < 2) return; const a = v.Y(Math.max(...C.map(f))), b = v.Y(Math.min(...C.map(f))); c.fillStyle = ink.me; c.globalAlpha = .13 * p; c.fillRect(v.r.x, a, v.r.w, b - a); c.globalAlpha = 1 } }, o)) };
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  const sum = a => a.reduce((x, y) => x + y, 0);
  const trigF = q => { const f = F(q.eq.split('\\quad')[0].replace(/^y=/, '')); return f };
  const wave = (q, f, o = {}) => Plane(q, Object.assign({ xs: [0, TAU], pi: true, ys: fit(see(f, 0, TAU, 160).concat(o.role === 'y' ? q.values : []), .2, 1.6), fine: .5, curves: [{ f, m: 0 }] }, o));
  const bell = (q, m, s, a, b, marks = []) => { const f = x => Math.exp(-((x - m) ** 2) / (2 * s * s)); return Plane(q, { xs: [m - 3.6 * s, m + 3.6 * s], ys: [-.12, 1.15], fine: Math.min(1, s / 2), curves: [{ f, m }], under(c, v, p, ink, G) { G.area(c, v, f, () => 0, Math.max(a, m - 3.6 * s), Math.min(b, m + 3.6 * s), p, ink.boss, ink.red) }, over(c, v, p, ink, G, good) { c.globalAlpha = p; G.v(c, v, m, '#fff', 1.25, true); marks.forEach(x => { G.v(c, v, x, good, 2.25); G.tag(c, String(+x.toFixed(2)).replace('-', '−'), clamp(v.X(x), v.r.x + 26, v.r.x + v.r.w - 26), v.r.y + 22, good) }); c.globalAlpha = 1 }, core: [(Math.max(a, m - 2 * s) + Math.min(b, m + 2 * s)) / 2, .3] }) };
  const hist = (q, n, p0, mark) => { const mu = n * p0, sd = Math.sqrt(n * p0 * (1 - p0)), lo = Math.max(0, Math.floor(mu - 3.4 * sd)), hi = Math.min(n, Math.ceil(mu + 3.4 * sd)), lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i)); const P = k => Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p0) + (n - k) * Math.log(1 - p0)), M = P(Math.round(mu)); return Plane(q, { xs: [lo - 1, hi + 1], ys: [-.12, 1.2], fine: 1, curves: [], under(c, v, p, ink) { for (let k = lo; k <= hi; k++) { const u = clamp(p * 1.6 - Math.abs(k - mu) / (3.4 * sd) * .6), h = P(k) / M * u; c.fillStyle = ink.boss; c.globalAlpha = .85; c.fillRect(v.X(k - .42), v.Y(h), v.X(k + .42) - v.X(k - .42), v.Y(0) - v.Y(h)) } c.globalAlpha = 1 }, over(c, v, p, ink, G, good) { c.globalAlpha = p; G.v(c, v, mu, good, 2.5); G.tag(c, `평균 ${+mu.toFixed(2)}`, clamp(v.X(mu), v.r.x + 50, v.r.x + v.r.w - 50), v.r.y + 22, good); c.strokeStyle = good; c.lineWidth = 2.5; c.beginPath(); c.moveTo(v.X(mu - sd), v.Y(1.08)); c.lineTo(v.X(mu + sd), v.Y(1.08)); c.stroke(); c.globalAlpha = 1 }, core: [mu, .5] }) };
  const NP = s => { const m = /B\\left\((\d+),\\ (.+?)\\right\)/.exec(s) || bad(); return [+m[1], value(m[2])] };
  const NMS = s => { const m = /N\((-?\d+),\\ (\d+)\^\{2\}\)/.exec(s) || bad(); return [+m[1], +m[2]] };
  const deg = Math.PI / 180;

  const K = {
    // ── 극한·연속 ──
    lf: limit, lr: limit, li: limit, ld: limit, lh: limit,
    'os-piece': q => { const m = /\\to (-?\d+)([+-])/.exec(q.ask), a = +m[1], s = m[2] === '+' ? 1 : -1, f = piece(q.eq, {}), o = f(a - s * 1e-7); return pieces(q, {}, a, { role: 'y', ans: q.answer, atX: a, ans2: o, over(c, v, p, ink, G, good) { const x = a + s * lerp(3.2, .03, p); G.dot(c, v.X(x), clamp(v.Y(f(x)), v.r.y, v.r.y + v.r.h), good, 6); G.hole(c, v.X(a), v.Y(q.answer), good, ink.bg, 7) } }) },
    'os-mix': q => { const L = [...q.eq.matchAll(/=(-?\d+)/g)].map(m => +m[1]), a = +/\\to (-?\d+)/.exec(q.eq)[1], f = x => (x < a ? L[0] : L[1]) + (x - a) * (x < a ? .5 : -.4); return Plane(q, { xs: [a - 4.4, a + 4.4], ys: fit(L, .5, 6), curves: [{ f, b: a - 1e-6, m: a - 1e-6 }, { f, a: a + 1e-6, m: a + 1e-6, col: 'good' }], over(c, v, p, ink, G, good) { L.forEach((y, i) => { G.hole(c, v.X(a), v.Y(y), good, ink.bg, 7); G.tag(c, String(y).replace('-', '−'), v.X(a) + (i ? 24 : -24), v.Y(y) - 10, '#fff', 15) }) }, core: [a, (L[0] + L[1]) / 2] }) }, os: limit,
    'cp-join': q => { const a = nums(cases(q.eq)[0][1])[0]; return pieces(q, { k: q.answer }, a, { over(c, v, p, ink, G, good) { G.v(c, v, a, ink.axis, 1, true); G.dot(c, v.X(a), v.Y(piece(q.eq, { k: q.answer })(a)), good, 7) } }) },
    'cp-hole': q => { const a = at(q); return pieces(q, { k: q.answer }, a, { role: 'y', ans: q.answer, atX: a, over(c, v, p, ink, G, good) { G.dot(c, v.X(a), v.Y(q.answer), good, 7) } }) },
    'cp-two': q => { const C = cases(q.eq), a = nums(C[0][1])[0], b = nums(C[2][1])[0], A = parse(C[0][0])({ x: a }), B = parse(C[2][0])({ x: b }), k = (B - A) / (b - a), f = piece(q.eq, { a: k, b: A - k * a }), m = (a + b) / 2, xs = [a - 3, b + 3]; return Plane(q, { xs, ys: box(xs, [A, B], [f], { values: [] }), curves: [{ f, b: a, m: a }, { f, a, b, col: 'good', m }, { f, a: b, m: b }], over(c, v, p, ink, G, good) { G.dot(c, v.X(a), v.Y(A), good, 7); G.dot(c, v.X(b), v.Y(B), good, 7) } }) },
    'cp-coef': q => { const a = at(q), L = value(cases(q.eq)[1][0]), top = cases(q.eq)[0][0], e = known(q, z => tends(F(top, 'x', z), a, L), ['a', 'b']); return pieces(q, e, a, { over(c, v, p, ink, G, good) { G.dot(c, v.X(a), v.Y(L), good, 7) } }) },
    'cp-root': q => K['cp-hole'](q),
    sq: q => {
      let m, lo, hi, a = 0, L = q.answer, inf = false; const to = /\\to\s*(-?(?:\d+|\\infty))/.exec(q.ask); if (to && /infty/.test(to[1])) inf = true; else if (to) a = +to[1];
      if (q.kind === 'sq-abs') { m = /^\|f\(x\)([+-]\d+)?\|\\le (.+)$/.exec(q.eq) || bad(); const g0 = F(m[2]); L = q.answer; lo = x => L - g0(x); hi = x => L + g0(x) }
      else { m = /^(.+?)\\le\s*(.*?)f\(x\)\\le\s*(.+?)(?:\\quad.*)?$/.exec(q.eq) || bad(); const k = m[2].trim() ? F(m[2]) : () => 1, env = q.kind === 'sq-cond' ? (() => { for (let i = -60; i <= 60; i++) if (Math.abs(parse(m[1])({ x: 1e9, k: i }) - q.answer) < 1e-4) return { k: i }; bad() })() : {}; lo = x => F(m[1], 'x', env)(x) / k(x); hi = x => F(m[3], 'x', env)(x) / k(x); if (q.kind === 'sq-ratio') { const l = lo, h = hi; lo = x => l(x) / x; hi = x => h(x) / x } }
      const xs = inf ? [.4, 24] : [a - 3, a + 3], f = x => (lo(x) + hi(x)) / 2 + (hi(x) - lo(x)) * .42 * Math.sin(x * 9), ys = fit(q.values.concat(L, lo(a + 1), hi(a + 1), inf ? [lo(3), hi(3)] : []));
      return Plane(q, { role: q.input === 'num' ? 'y' : 'none', ans: L, xs, ys, atX: inf ? undefined : a, curves: [{ f: lo, m: inf ? 0 : a }, { f: hi, m: inf ? 0 : a }, { f, col: 'me', thin: true, m: inf ? 0 : a }], core: inf ? [22, L] : undefined });
    },
    // ── 미분 ──
    'dd-h': q => { const f = F(rhs(maths(q.ask)[0])), m = /\\to\s*(-?\d+)/.exec(q.eq), a = /\\to\s*0\}/.test(q.eq) ? +(/f\((-?\d+)\s*[+-]/.exec(q.eq) || bad())[1] : +m[1]; const P = slope(q, f, a, D(f, a)); if (Math.abs(D(f, a) - q.answer) > .01) { P.role = 'none'; P.spec.role = 'none'; P.spec.over = (c, v, p, ink, G, good) => { const [k, b] = lineAt(f, a); G.ray(c, v, k, b, good) } } const base = P.spec.over; P.spec.over = (c, v, p, ink, G, good) => { if (base) base(c, v, p, ink, G, good); const h = lerp(3.2, .05, p), s = (f(a + h) - f(a)) / h; c.globalAlpha = .7 * (1 - p); G.ray(c, v, s, f(a) - s * a, ink.good, 1.75); G.dot(c, v.X(a + h), v.Y(f(a + h)), ink.good); c.globalAlpha = 1 }; return P },
    // f 의 식은 없고 값만 있는 문제: 그 기울기를 가진 곡선 하나를 그려, 할선이 접선으로 모이는 모습을 보인다
    dd: q => { const m = +(/f'\(-?\d+\)=(-?\d+)/.exec(q.eq) || bad())[1], a = +/f'\((-?\d+)\)/.exec(q.eq)[1], b = +((/f\(-?\d+\)=(-?\d+)/.exec(q.eq) || [0, 0])[1]), k = Math.max(.35, Math.abs(m) * .14), f = x => b + m * (x - a) + k * (x - a) ** 2, h0 = Math.max(5, Math.abs(m) * 3.4); return Plane(q, { xs: [a - 4.4, a + 4.4], ys: [b - h0, b + h0], curves: [{ f, m: a }], over(c, v, p, ink, G, good) { const h = lerp(3.2, .05, p), z = m + k * h; G.ray(c, v, z, b - z * a, good); G.dot(c, v.X(a + h), v.Y(f(a + h)), ink.good); G.dot(c, v.X(a), v.Y(b), good, 6); if (p > .9) G.tag(c, `기울기 ${m}`.replace('-', '−'), v.r.x + v.r.w - 60, v.r.y + 24, good) }, core: [a, b] }) },
    'dp-x': q => { const f = curve(q), m = value(rhs(maths(q.ask)[0])), xs = [Math.min(-6, ...q.values.map(v => v - 2)), Math.max(6, ...q.values.map(v => v + 2))]; return Plane(q, { role: 'x', ans: q.answer, xs, ys: fit(see(f, q.answer - 2.4, q.answer + 2.4), .3), curves: [{ f, m: q.answer }], over(c, v, p, ink, G, good) { G.ray(c, v, m, f(q.answer) - m * q.answer, good); G.dot(c, v.X(q.answer), v.Y(f(q.answer)), good, 6) } }) },
    'dp-coef': q => { const a = +(/f'\((-?\d+)\)/.exec(q.ask) || bad())[1], f = curve(q, { env: { [q.unknown]: q.answer } }); const P = slope({ ...q, values: [D(f, a)] }, f, a, D(f, a)); P.role = P.spec.role = 'none'; P.spec.over = (c, v, p, ink, G, good) => { const [k, b] = lineAt(f, a); G.ray(c, v, k, b, good); G.dot(c, v.X(a), v.Y(f(a)), good) }; return P },
    'dp-two': () => bad(), dp: q => { const f = curve(q), a = at(q); return slope(q, f, a, q.answer) },
    'pr-tab': q => { const n = [...q.eq.matchAll(/([fg])\(-?\d+\)=(-?\d+)/g)]; return Rect(q, { u: +n[0][2], v: +n[1][2], hot: '' }) }, 'pr-xf': q => { const m = /g\(x\)=\((.+)\)f\(x\)/.exec(q.ask) || bad(), a = nums(q.eq)[0], y = nums(q.eq)[1]; return Rect(q, { u: F(m[1])(a), v: y, hot: '' }) }, 'pr-lin': q => slope(q, curve(q), at(q), q.answer), 'pr-quad': q => K['pr-lin'](q), 'pr-dbl': q => K['pr-lin'](q),
    bl: q => { const [U, W] = q.eq.split('\\quad').map(s => F(rhs(s))), a = at(q); return Rect(q, { u: U(a), v: W(a), hot: /u'v\$/.test(q.ask) ? 'l' : /uv'\$/.test(q.ask) ? 'r' : '' }) },
    'tl-slope': q => { if (/접점의/.test(q.ask)) { const f = curve(q), m = value(maths(q.ask)[0]); return K['dp-x']({ ...q, ask: `$f'(a)=${m}$` }) } const f = curve(q), m = value(/y=(.*?)x\+k/.exec(q.ask)[1].replace(/^$/, '1').replace(/^-$/, '-1')), t = zeros(x => D(f, x) - m, -14, 14)[0], xs = [t - 4.4, t + 4.4]; return Plane(q, { xs, ys: fit([q.answer, f(t), f(t + 2.4), f(t - 2.4)], .4), curves: [{ f, m: t }], over(c, v, p, ink, G, good) { const k = lerp(q.answer + (v.iy(v.r.y) - v.iy(v.r.y + v.r.h)) * .3, q.answer, p); G.ray(c, v, m, k, good); if (p > .95) G.dot(c, v.X(t), v.Y(f(t)), good, 6) }, core: [t, f(t)] }) },
    'tl-out': q => { const f = F(rhs(q.eq)), P = nums(maths(q.ask)[0]), px = P[0], py = P[1], T2 = zeros(t => f(t) + D(f, t) * (px - t) - py, -14, 14), w = Math.max(...T2.map(Math.abs)) + 2; return Plane(q, { xs: [-w, w], ys: fit([py, 0].concat(T2.map(f)), .2), curves: [{ f }], over(c, v, p, ink, G, good) { T2.forEach(t => { const [m, k] = lineAt(f, t); c.globalAlpha = p; G.ray(c, v, m, k, good); G.dot(c, v.X(t), v.Y(f(t)), good) }); G.hole(c, v.X(px), v.Y(py), '#fff', ink.bg); c.globalAlpha = 1 }, core: [px, py] }) },
    tl: q => { const f = curve(q), a = +(/\$\((-?\d+),/.exec(q.ask) || bad())[1], [m, k] = lineAt(f, a), again = q.kind === 'tl-again', w = Math.max(4.4, Math.abs(a) + 1.4, again ? Math.abs(q.answer) + 1.4 : 0), xs = [-w, w], int = /절편/.test(q.ask); return Plane(q, { role: again ? 'x' : int ? 'y' : 'none', ans: q.answer, atX: int ? 0 : undefined, xs, ys: fit([k, f(a), 0].concat(int ? q.values : [], again ? [f(q.answer)] : []), .3), curves: [{ f, m: a }], over(c, v, p, ink, G, good) { G.ray(c, v, m, k, ink.good, 2.25); G.dot(c, v.X(a), v.Y(f(a)), '#fff') } }) },
    sn: q => bad(),
    'mi-d': q => signs(q, curve(q)), 'mi-f': q => { const f = curve(q); return signs(q, x => D(f, x)) },
    'mi-coef': q => { const [r, t] = nums(maths(q.ask).find(z => /\\le/.test(z)) || bad()), p = F(rhs(q.eq), 'x', { a: 0, b: 0 })(1); return signs(q, x => 3 * p * (x - r) * (x - t)) }, 'mi-cnt': () => bad(), 'mi-cond': () => bad(),
    'ex-x': q => signs(q, curve(q), { role: 'x', ans: q.answer, core: [q.answer, 0] }), 'ex-dbl': q => K['ex-x'](q),
    'ex-val': q => ext(q, curve(q), { role: 'y', ans: q.answer }),
    'ex-two': q => { const [x0, m] = maths(q.ask).map(z => z.replace('x=', '')).filter(z => /^-?\d+$/.test(z)).map(Number), p = F(rhs(q.eq), 'x', { a: 0, b: 0 })(1), a = -3 * p * x0 * x0, b = m - p * x0 ** 3 - a * x0; return ext(q, F(rhs(q.eq), 'x', { a, b })) },
    'ex-coef': q => { const [r, t] = maths(q.ask).filter(z => /^x=/.test(z)).map(z => +z.slice(2)), p = F(rhs(q.eq), 'x', { a: 0, b: 0, c: 0 })(1); return ext(q, F(rhs(q.eq), 'x', { a: -1.5 * p * (r + t), b: 3 * p * r * t, c: 0 })) },
    'cu-gap': q => ext(q, curve(q)), 'cu-other': q => { const m = /\$x=(-?\d+)\$에서 극값/.exec(q.ask) || bad(), k = -D(F(rhs(q.eq), 'x', { b: 0 }), +m[1]); return ext(q, curve(q, { env: { b: Math.round(k) } })) }, cu: () => bad(),
    'qs-cnt': q => signs(q, curve(q)), 'qs-mid': q => K['ex-x'](q), 'qs-val': q => ext(q, curve(q), { role: 'y', ans: q.answer }), 'qs-min': q => K['qs-val'](q), qs: () => bad(),
    'rr-cnt': q => { const [L, R] = q.eq.split('='), k = value(R); return levels(q, L, { extra: [k], over(c, v, p, ink, G, good) { G.h(c, v, k, good, 2.5); zeros(x => F(L)(x) - k, -14, 14).forEach(z => G.dot(c, v.X(z), v.Y(k), '#fff', 6)) } }) },
    'rr-ineq': () => bad(), rr: q => levels(q, q.eq.split('=')[0]),
    // ── 평균값 정리, 속도 ──
    'mv-bound': q => { const a = nums(q.eq)[0], y = nums(q.eq)[1], m = nums(q.eq.split('\\quad')[1]).pop(), b = +(/f\((-?\d+)\)\$의 최/.exec(q.ask) || bad())[1], up = /\\ge/.test(q.eq) === b > a, f = x => y + m * (x - a), w = Math.abs(b - a) * .35 + 1; if (Math.abs(f(b) - q.answer) > 1e-6) bad(); return Plane(q, { xs: [Math.min(a, b) - w, Math.max(a, b) + w], ys: fit([y, f(b)], .5, 6), curves: [{ f, m: a }], over(c, v, p, ink, G, good) { c.fillStyle = good; c.globalAlpha = .16 * p; c.beginPath(); c.moveTo(v.X(a), v.Y(y)); c.lineTo(v.X(b), v.Y(f(b))); c.lineTo(v.X(b), up ? v.r.y : v.r.y + v.r.h); c.lineTo(v.X(a), up ? v.r.y : v.r.y + v.r.h); c.fill(); c.globalAlpha = 1; G.v(c, v, b, ink.axis, 1.5, true); G.dot(c, v.X(a), v.Y(y), '#fff', 6); G.dot(c, v.X(b), v.Y(f(b)), good, 7) }, core: [b, f(b)] }) }, 'mv-avg': q => { const f = curve(q), N = maths(q.ask).map(value).filter(x => x !== null), [a, b] = N, P = slope(q, f, a, q.answer); P.spec.xs = [Math.min(a, b) - 2.6, Math.max(a, b) + 2.6]; P.spec.over = (c, v, p, ink, G, good) => G.dot(c, v.X(b), v.Y(f(b)), good); return P },
    mv: q => { const f = curve(q), end = q.kind === 'mv-end', N = end ? [nums(q.ask)[0], q.answer] : nums(q.eq.split('\\quad')[1]), [a, b] = N, m = (f(b) - f(a)) / (b - a), c0 = zeros(x => D(f, x) - m, a, b).filter(x => x > a && x < b), w = (b - a) * .2; return Plane(q, { role: 'x', ans: q.answer, xs: [Math.min(a, ...(end ? q.values : [])) - w, Math.max(b, ...(end ? q.values : [])) + w], ys: fit(see(f, a, b), .25), curves: [{ f }], show: end ? undefined : (c, v, ink, G) => { G.v(c, v, a, ink.axis, 1.5, true); G.v(c, v, b, ink.axis, 1.5, true) }, over(c, v, p, ink, G, good) { G.ray(c, v, m, f(a) - m * a, ink.axis, 1.75); G.dot(c, v.X(a), v.Y(f(a)), '#fff'); G.dot(c, v.X(b), v.Y(f(b)), '#fff'); c0.forEach(x => { G.ray(c, v, m, f(x) - m * x, ink.good, 2.25); G.dot(c, v.X(x), v.Y(f(x)), good, 6) }) } }) },
    'mr-two': q => { if (/거리/.test(q.ask)) bad(); const [A, B] = q.eq.split('\\quad').map(s => F(rhs(s).replace(/,$/, ''), 't')), d = x => D(A, x), e = x => D(B, x), xs = [0, Math.max(...q.values, q.answer) + 2]; return Plane(q, { role: 'x', ans: q.answer, xs, ys: fit([d(0), e(0), d(xs[1]), e(xs[1])], .15), curves: [{ f: d, m: 0 }, { f: e, m: 0, col: 'good' }] }) },
    mr: q => { if (/때의 (가속도|위치|속도)/.test(q.ask)) bad(); const f = F(rhs(q.eq), 't'), x = q.kind === 'mr-turn' || q.kind === 'mr-up', d = t => D(f, t); if (q.kind === 'mr-up' && !/시각/.test(q.ask)) { if (/\$\d+\$초 후의/.test(q.ask)) return slope(q, f, value((/\$(\d+)\$초 후의/.exec(q.ask) || bad())[1]), q.answer); const t = crit(f)[0]; return Plane(q, { role: 'y', ans: q.answer, xs: [-.5, t * 2 + 1], ys: fit(q.values.concat(0), .2), curves: [{ f, m: t }], core: [t, q.answer] }) } if (q.kind === 'mr-va') { const t = at(q), acc = /가속도/.test(q.ask), h = acc ? d : f; return slope(q, h, t, q.answer) } if (q.kind === 'mr-a0') { const z = zeros(t => D(d, t), 0, 14)[0]; return Plane(q, { role: 'y', ans: q.answer, xs: [Math.min(0, z - 3), z + 3.4], ys: fit(q.values.concat(d(0)), .3), curves: [{ f: d, m: z }], core: [z, q.answer] }) } const Z = Math.max(...q.values, q.answer) + 2; return Plane(q, { role: 'x', ans: q.answer, xs: [0, Z], ys: fit([0].concat(zeros(d, 0, Z).map(f)), .5), curves: [{ f, m: 0 }], over(c, v, p, ink, G, good) { zeros(d, .01, Z).forEach(t => G.dot(c, v.X(t), v.Y(f(t)), good, 6)) } }) },
    'ht-y': q => { const f = curve(q), t = crit(f)[0], xs = [t - 4, t + 4]; return Plane(q, { role: 'y', ans: q.answer, xs, ys: fit(q.values.concat(f(t + 2)), .3), curves: [{ f, m: t }], core: [t, q.answer] }) },
    'ht-cond': () => bad(), ht: q => ext(q, curve(q)),
    // ── 적분 ──
    'ad-prod': q => { const f = F(rhs(q.eq)), b = +(/F\((-?\d+)\)/.exec(q.ask) || bad())[1]; return area(q, f, 0, b) },
    'ad-back': q => { const f = F(q.eq.slice(q.eq.indexOf('=') + 1).replace(/\+C$/, '')); return slope(q, f, at(q), q.answer) }, ad: () => bad(),
    'ia-1': q => { const f = F(rhs(q.eq)), a = +(/[Ff]\((-?\d+)\)=/.exec(q.eq) || bad())[1], b = +(/[Ff]\((-?\d+)\)/.exec(q.ask) || bad())[1]; return area(q, f, a, b) }, 'ia-2': q => K['ia-1'](q),
    'ia-ext': q => { const f = F(rhs(q.eq)), Z = zeros(f, -14, 14); return area(q, f, Z[0], Z[1], undefined, { hide: 1 }) }, 'ia-slope': q => { const f = F(q.eq.slice(q.eq.lastIndexOf('=') + 1)), a = nums(maths(q.ask).find(z => /^\(/.test(z)))[0], b = +(/f\((-?\d+)\)/.exec(q.ask) || bad())[1]; return area(q, f, a, b) }, ia: () => bad(),
    'di-split': () => bad(), 'di-coef': q => integral(q, { k: q.answer }), di: q => integral(q, {}),
    'is-1': q => integral(q, {}), 'is-coef': q => integral(q, { k: q.answer }), 'is-od': q => { const [a, V0] = nums(q.eq.split('\\quad')[1].replace(/\\int_\{0\}/, '')), f = x => 4 * V0 / a ** 4 * x ** 3; return area(q, f, -a, a) }, 'is-ev': q => { const [a, V0] = nums(q.eq.split('\\quad')[1].replace(/\\int_\{0\}/, '')), f = x => 3 * V0 / a ** 3 * x * x; return area(q, f, -a, a) }, is: () => bad(),
    'aa-1': q => { const f = F(rhs(q.eq)), Z = zeros(f, -14, 14); return area(q, f, Z[0], Z[Z.length - 1], undefined, { abs: 1, hide: 1 }) }, 'aa-cub': q => K['aa-1'](q),
    'aa-line': q => { const f = F(rhs(q.eq)), [a, b] = nums(q.eq.split('\\quad')[1]); return area(q, f, a, b, undefined, { abs: 1 }) }, 'aa-par': q => K['aa-line'](q),
    'aa-eq': q => { const f = F(rhs(q.eq), 'x', { k: q.answer }), b = nums(q.eq.split('\\quad')[1])[1]; return area(q, f, 0, b) },
    'ab-tan': q => { const f = F(rhs(q.eq)), [a, b] = nums(q.ask), [m, k] = lineAt(f, a); return area(q, f, Math.min(a, b), Math.max(a, b), x => m * x + k, { two: 1, abs: 1 }) },
    ab: q => { const [A, B] = q.eq.split('\\quad').map(s => F(rhs(s).replace(/,$/, ''))), Z = zeros(x => A(x) - B(x), -14, 14); return area(q, A, Z[0], Z[Z.length - 1], B, { two: 1, abs: 1, hide: 1 }) },
    'dv-1': q => { const f = F(rhs(q.eq), 't'), N = [...q.ask.matchAll(/t=(\d+)/g)].map(m => +m[1]); return area(q, f, N[0], N[1], undefined, { abs: /움직인 거리/.test(q.ask) }) }, 'dv-2': q => K['dv-1'](q),
    'dv-pos': q => { const f = F(rhs(q.eq), 't'); if (/돌아오는/.test(q.ask)) return area(q, f, 0, q.answer, undefined, { hide: 1 }); return area(q, f, 0, zeros(f, 0, 30)[0], undefined, { hide: 1 }) }, dv: () => bad(),
    'ft-1': q => { const m = /\\int_\{(-?\d+)\}\^\{x\}\((.+)\)\\,dt/.exec(q.eq) || bad(), f = F(m[2], 't'), a = at(q), xs = [a - 3, a + 3]; return Plane(q, { role: 'y', ans: q.answer, atX: a, xs, ys: box(xs, [q.answer], [f], q), curves: [{ f, m: a }] }) },
    'ft-ext': q => { const m = /\\int_\{(-?\d+)\}\^\{x\}\((.+)\)\\,dt/.exec(q.eq) || bad(), f = F(m[2], 't'); return signs(q, f) }, ft: () => bad(),

    // ══ 대수 ══
    'exp-pow': q => { const [a, b, c] = [...q.eq.matchAll(/\^\{(-?\d+)\}/g)].map(m => +m[1]); if (Math.abs(b) > 12) bad(); const s = Math.sign(b), H = Array(Math.abs(b)).fill(a * s).concat(c || []); if (Math.abs(sum(H) - q.answer) > 1e-9) bad(); return Hops(q, { hops: H }) },
    'exp-law': q => { const E = [...q.eq.split('=')[0].matchAll(/(\\div\s*|\\times\s*)?\d+\^\{(-?\d+)\}/g)].map(m => /div/.test(m[1] || '') ? -m[2] : +m[2]); if (Math.abs(sum(E) - q.answer) > 1e-9) bad(); return Hops(q, { hops: E }) },
    'log-def': q => { if (Math.abs(q.answer) > 12 || !Number.isInteger(q.answer)) bad(); const b = nums(q.eq)[0], s = Math.sign(q.answer); return Hops(q, { hops: Array(Math.abs(q.answer)).fill(s), labels: Array(Math.abs(q.answer)).fill((s > 0 ? '×' : '÷') + b) }) },
    'log-sum': q => { const [A, B] = q.eq.split(/(?=[+-]\\log)/), x = parse(A)({}), y = parse(B.replace(/^\+/, ''))({}); if (Math.abs(x + y - q.answer) > 1e-6 || !Number.isInteger(+(x * 1).toFixed(6))) bad(); return Hops(q, { hops: [x, y] }) },
    exp: () => bad(), root: () => bad(), log: () => bad(),
    'expf-fix': q => { const m = /a\^\{(.+?)\}(.*?)\\quad/.exec(q.eq) || bad(), [px, py] = nums(q.correct); return Plane(q, { xs: [px - 4, px + 4], ys: [py - 3, py + 5], curves: [2, 3, .5, 1.5].map(a => ({ f: x => a ** (x - px) + py - 1, m: px, thin: true, col: 'boss' })), over(c, v, p, ink, G, good) { G.dot(c, v.X(px), v.Y(py), good, 8) }, core: [px, py] }) },
    'expf-asy': q => { const f = F(rhs(q.eq)), k = nums(q.correct)[0]; return Plane(q, { xs: [-6, 6], ys: [k - 3, k + 9], curves: [{ f }], over(c, v, p, ink, G, good) { G.h(c, v, k, good, 2.5) }, core: [0, k] }) },
    'expf-val': q => { const f = curve(q), a = at(q), xs = [a - 3, a + 2]; return Plane(q, { role: 'y', ans: q.answer, atX: a, xs, ys: fit(q.values.concat(f(a - 2)), .25), curves: [{ f, m: a }] }) },
    'expf-ext': q => { const f = F(rhs(q.eq)), [a, b] = nums(q.eq.split('\\quad')[1]), w = Math.max(1, (b - a) * .3), x = Math.abs(f(a) - q.answer) < Math.abs(f(b) - q.answer) ? a : b; return Plane(q, { role: 'y', ans: q.answer, xs: [a - w, b + w], ys: fit(q.values.concat(see(f, a, b)), .2), curves: [{ f, thin: true, al: .5 }, { f, a, b }], show(c, v, ink, G) { G.v(c, v, a, ink.axis, 1.5, true); G.v(c, v, b, ink.axis, 1.5, true) }, core: [x, q.answer] }) },
    'expf-sqext': q => { const f = F(rhs(q.eq)), [a, b] = nums(q.eq.split('\\quad')[1]), xs = [a - .6, b + .6]; let x = a; for (let i = 0; i <= 400; i++) { const t = a + (b - a) * i / 400; if (Math.abs(f(t) - q.answer) < Math.abs(f(x) - q.answer)) x = t } return Plane(q, { role: 'y', ans: q.answer, xs, ys: fit(q.values.concat(see(f, a, b)), .15), curves: [{ f }], show(c, v, ink, G) { G.v(c, v, a, ink.axis, 1.5, true); G.v(c, v, b, ink.axis, 1.5, true) }, core: [x, q.answer] }) },
    'expf-move': q => { const f = F(rhs(q.eq)), [dx, dy] = maths(q.ask).filter(s => /^-?\d+$/.test(s)).map(Number), h = x => f(x - dx) + dy; if (Math.abs(h(0) - q.answer) > 1e-6) bad(); return Plane(q, { role: 'y', ans: q.answer, atX: 0, xs: [-5, 5], ys: fit(q.values.concat(dy, h(0) + 2), .25), curves: [{ f, thin: true, al: .6, m: 0 }, { f: h, m: 0 }] }) }, 'expf-eq': q => { const [L, R] = q.eq.split('=').map(z => F(z)), x0 = q.answer, y = L(x0); return Plane(q, { role: 'x', ans: x0, xs: [Math.min(-3, x0 - 3, ...q.values), Math.max(3, x0 + 3, ...q.values)], ys: [-y * .4, y * 2.4], curves: [{ f: L, m: x0 }, { f: R, m: x0, col: 'good' }] }) },
    'expf-quad': q => { const f = F(q.eq.split('=')[0]), Z = zeros(f, -8, 8, .02); if (Z.length < 2) bad(); const m = see(f, Z[0], Z[1]); return Plane(q, { xs: [Z[0] - 1.6, Z[1] + .9], ys: fit([0, Math.min(...m), -Math.min(...m) * .8], .15, 1), curves: [{ f, m: (Z[0] + Z[1]) / 2 }], over(c, v, p, ink, G, good) { Z.forEach(z => G.dot(c, v.X(z), v.Y(0), good, 7)) }, core: [(Z[0] + Z[1]) / 2, 0] }) }, expf: () => bad(),
    'logf-dom': q => { const f = F(rhs(q.eq)), k = nums(q.correct).pop(); return Plane(q, { xs: [k - 7, k + 7], ys: [-4, 4], curves: [{ f, m: k }], over(c, v, p, ink, G, good) { G.v(c, v, k, good, 2.5) }, core: [k, 0] }) },
    'logf-val': q => { const f = curve(q), a = at(q), w = Math.max(3, Math.abs(a) * .5); return Plane(q, { role: 'y', ans: q.answer, atX: a, xs: [a - w * 1.6, a + w], ys: fit(q.values.concat(q.answer), .3), curves: [{ f, m: a }] }) },
    'logf-ext': q => { const p = K['expf-ext'](q); return p },
    'logf-invexp': q => { const f = F(rhs(q.eq)), h = F(rhs(q.correct.replace(/\$/g, ''))); return Plane(q, { xs: [-9, 9], ys: [-6, 6], curves: [{ f }, { f: h, col: 'good' }], over(c, v, p, ink, G) { G.ray(c, v, 1, 0, ink.axis, 1.5, true) } }) }, 'logf-inv': q => { const f = F(rhs(q.eq)), k = +(/\^\{-1\}\((-?\d+)\)/.exec(q.ask) || bad())[1], x0 = q.answer; if (Math.abs(f(x0) - k) > 1e-6) bad(); return Plane(q, { role: 'x', ans: x0, xs: [Math.min(-3, ...q.values) - 1, Math.max(3, ...q.values) + 1], ys: fit([k, f(x0 - 2), 0], .5), curves: [{ f, m: x0 }], over(c, v, p, ink, G) { G.h(c, v, k, '#fff', 1.75, true) } }) },
    'logf-dist': q => { const [A, B] = q.eq.split('\\quad').map(z => F(rhs(z).replace(/,$/, ''))), k = value(maths(q.ask)[0].split('=')[1]), b = q.eq.match(/log_\{(\d+)\}/g).map(z => +z.match(/\d+/)[0]).map(z => z ** k).sort((x, y) => x - y); if (Math.abs(b[1] - b[0] - q.answer) > 1e-6) bad(); return Plane(q, { xs: [-b[1] * .08, b[1] * 1.15], ys: [-1, k + 1.4], curves: [{ f: A, m: 0 }, { f: B, m: 0, col: 'good' }], over(c, v, p, ink, G, good) { G.h(c, v, k, '#fff', 1.25, true); c.strokeStyle = good; c.lineWidth = 6; c.beginPath(); c.moveTo(v.X(b[0]), v.Y(k)); c.lineTo(v.X(lerp(b[0], b[1], p)), v.Y(k)); c.stroke(); b.forEach(x => G.dot(c, v.X(x), v.Y(k), '#fff', 6)) }, core: [(b[0] + b[1]) / 2, k] }) }, logf: () => bad(),
    quad: q => { const d = nums(q.eq)[0]; return Circle(q, { a: d * deg }) },
    rad: q => Circle(q, { a: nums(q.eq)[0] * deg, pie: 1 }), deg: q => Circle(q, Object.assign({ a: q.answerDeg * deg, pie: 1 }, q.input === 'num' ? { toAngle: v => v * deg, fromAngle: a => Math.round(a / deg / 15) * 15 } : {})),
    coterm: q => Circle(q, Object.assign({ a: q.answerDeg * deg }, q.input === 'num' ? { toAngle: v => v * deg, fromAngle: a => Math.round(a / deg / 10) * 10 } : {})),
    coin: q => { const a = value(q.correct), n = nums(q.ask.replace(/\s/g, '').match(/각\$(\d+)\\theta/)[1])[0]; return Circle(q, { a, more: [a * n] }) },
    sector: q => { const m = /\\theta=(.+)$/.exec(q.eq); return Circle(q, { a: m ? value(m[1]) : 1.2, pie: 1 }) }, 'sector-back': q => { const [l, S0] = nums(q.eq), a = l * l / (2 * S0); return a < TAU ? Circle(q, { a, pie: 1 }) : bad() }, 'sector-peri': q => { const [r, S0] = nums(q.eq), a = 2 * S0 / r / r; return a < TAU ? Circle(q, { a, pie: 1 }) : bad() }, 'sector-max': q => Circle(q, { a: 2, pie: 1 }),
    'trig-pt': q => { const [x, y] = nums(q.eq); return Circle(q, { a: (Math.atan2(y, x) + TAU) % TAU, legs: 1 }) }, 'trig-val': q => { const z = q.eq.replace(/^\\(sin|cos|tan)\s*/, ''); return Circle(q, { a: /circ/.test(z) ? nums(z)[0] * deg : value(z), legs: 1 }) }, 'trig-quad': q => Circle(q, { a: ({ 1: 40, 2: 140, 3: 220, 4: 320 })[nums(q.correct)[0]] * deg, legs: 1 }),
    'trig-rel': q => { const v0 = value(rhs(q.eq)), Q = nums(/제(\d)/.exec(q.ask)[1])[0], w = /sin/.test(q.eq) ? 's' : /cos/.test(q.eq) ? 'c' : bad(); const s = [1, 1, -1, -1][Q - 1], c = [1, -1, -1, 1][Q - 1], S = w === 's' ? v0 : s * Math.sqrt(1 - v0 * v0), C = w === 'c' ? v0 : c * Math.sqrt(1 - v0 * v0); return Circle(q, { a: (Math.atan2(S, C) + TAU) % TAU, legs: 1 }) },
    'trig-shift': q => { const [s, c] = q.eq.split('\\quad').map(z => value(rhs(z).replace(/,$/, ''))); return Circle(q, { a: (Math.atan2(s, c) + TAU) % TAU, legs: 1 }) }, trig: () => bad(),
    'tg-ext': q => wave(q, trigF(q), { role: 'y', ans: q.answer }), 'tg-abs': q => K[/주기/.test(q.ask) ? 'tg-per' : 'tg-ext'](q), 'tg-quadext': q => K['tg-ext'](q),
    'tg-per': q => { const f = trigF(q), T0 = value(q.correct); return wave(q, f, { xs: [0, Math.max(TAU, T0 * 1.12)], over(c, v, p, ink, G, good) { c.fillStyle = good; c.globalAlpha = .2 * p; c.fillRect(v.X(0), v.r.y, v.X(T0) - v.X(0), v.r.h); c.globalAlpha = p; G.v(c, v, 0, good, 2); G.v(c, v, T0, good, 2.5); c.globalAlpha = 1 }, core: [T0, f(T0)] }) },
    'tg-count': q => { const [L, R] = q.eq.split('\\quad')[0].split('='), f = F(L), k = value(R); return wave(q, f, { over(c, v, p, ink, G, good) { G.h(c, v, k, good, 2.25); zeros(x => f(x) - k, 0, TAU - 1e-3, .01).filter(z => z >= -1e-6 && z < TAU - 1e-3).forEach(z => G.dot(c, v.X(z), v.Y(k), '#fff', 5.5)) }, core: [Math.PI, k] }) },
    'tg-ineq': q => { const m = /^(.+?)(>|<|\\ge|\\le)(.+)$/.exec(q.eq.split('\\quad')[0]) || bad(), f = F(m[1]), k = value(m[3]), up = /^(>|\\ge)$/.test(m[2]); return wave(q, f, { under(c, v, p, ink, G) { G.area(c, v, f, () => k, 0, TAU, p, up ? ink.boss : 'transparent', up ? 'transparent' : ink.boss) }, over(c, v, p, ink, G, good) { G.h(c, v, k, good, 2.25) } }) },
    'tg-eqsum': q => { const f = F(q.eq.split('=')[0]), Z = zeros(f, 0, TAU - 1e-3, .01); return wave(q, f, { over(c, v, p, ink, G, good) { Z.forEach(z => G.dot(c, v.X(z), v.Y(0), good, 6)) } }) }, 'tg-coef': q => { const n = maths(q.ask).filter(z => /^-?\d+$/.test(z)).map(Number), M = Math.max(...n), m = Math.min(...n); if (n.length < 2) bad(); return wave(q, x => (M + m) / 2 + (M - m) / 2 * Math.sin(2 * x), { over(c, v, p, ink, G, good) { G.h(c, v, M, good, 2); G.h(c, v, m, good, 2); G.h(c, v, (M + m) / 2, '#fff', 1.25, true) } }) }, tg: () => bad(),
    'cos-side': q => { const [a, b, C] = nums(q.eq); return Tri(q, { a, b, c: Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * deg)), hot: 'c', lab: { a, b } }) }, 'tri-area': q => { const t = K['cos-side'](q); return t },
    'tri-3side': q => { const [a, b, c] = nums(q.eq); return Tri(q, { a, b, c, lab: { a, b, c } }) }, 'cos-angle': q => { const [a, b, c] = nums(/:/.test(q.eq) ? q.eq.split('=')[1] : q.eq); return Tri(q, { a, b, c, lab: /:/.test(q.eq) ? { a: a + 'k', b: b + 'k', c: c + 'k' } : { a, b, c } }) },
    'cos-R': q => { const [a, b, C] = nums(q.eq), c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * deg)); return Tri(q, { a, b, c, circle: 1, lab: { a, b } }) }, 'sin-R': q => { const m = /([ABC])=(\d+)\^/.exec(q.eq) || bad(), A = +m[2] * deg, B = (Math.PI - A) * .55, C = Math.PI - A - B; if (m[1] !== 'A') bad(); return Tri(q, { a: Math.sin(A), b: Math.sin(B), c: Math.sin(C), circle: 1, hot: 'a' }) }, cos: () => bad(), sin: () => bad(),
    'ar-term': q => { const [, a, , d] = [0, ...nums(q.eq.replace(/_\{\d+\}/g, '')).slice(0, 1), 0, nums(q.eq.replace(/_\{\d+\}/g, ''))[1]], n = nums(maths(q.ask)[0])[0], A = seq(n, i => a + (i - 1) * d); if (A[n - 1] !== q.answer) bad(); return Bars(q, { a: A, known: [0], ask: n - 1 }) },
    'ar-jump': q => { const k = +/a_\{(\d+)\}/.exec(q.eq)[1], [ak, d] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(maths(q.ask)[0])[0], lo = Math.min(k, n), m = Math.abs(n - k) + 1, A = Array.from({ length: m }, (_, i) => ak + (lo + i - k) * d); if (A[n - lo] !== q.answer) bad(); return Bars(q, { a: A, from: lo, known: [k - lo], ask: n - lo }) },
    'ar-mid': q => { const L = q.eq.split(',\\ ').map(s => s === 'x' ? q.answer : +s); if (L.length !== 3 || L.some(isNaN)) bad(); return Bars(q, { a: L, known: [0, 1, 2].filter(i => !/x/.test(q.eq.split(',\\ ')[i])), ask: q.eq.split(',\\ ').indexOf('x') }) }, 'ge-mid': q => K['ar-mid'](q),
    'ar-two': q => { const I2 = [...q.eq.matchAll(/a_\{(\d+)\}=(-?\d+)/g)].map(m => [+m[1], +m[2]]), d = (I2[1][1] - I2[0][1]) / (I2[1][0] - I2[0][0]); if (/공차/.test(q.ask)) return Bars({ ...q, values: [] }, { a: seq(I2[1][0], i => I2[0][1] + (i - I2[0][0]) * d), known: I2.map(x => x[0] - 1), sum: 1, note: `한 칸에 ${d > 0 ? '+' : ''}${d}`.replace('-', '−') }); const n = /첫째항/.test(q.ask) ? 1 : nums(maths(q.ask).pop())[0], N = Math.max(n, I2[1][0]), A = seq(N, i => I2[0][1] + (i - I2[0][0]) * d); if (Math.abs(A[n - 1] - q.answer) > 1e-9) bad(); return Bars(q, { a: A, known: I2.map(x => x[0] - 1), ask: n - 1 }) },
    'ar-sn': q => { const S = F(rhs(q.eq), 'n'), n = nums(maths(q.ask).pop())[0], A = seq(n, i => S(i) - (i > 1 ? S(i - 1) : 0)); if (A[n - 1] !== q.answer) bad(); return Bars(q, { a: A, ask: n - 1 }) }, 'ge-sn': q => K['ar-sn'](q),
    'ar-first': q => { const [a, d] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(q.correct)[0], A = seq(n + 1, i => a + (i - 1) * d); return Bars({ ...q, values: [] }, { a: A, mark: i => i === n - 1 }) }, ar: () => bad(),
    'ge-term': q => { const [a, r] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(maths(q.ask)[0])[0], A = seq(n, i => a * r ** (i - 1)); if (A[n - 1] !== q.answer) bad(); return Bars(q, { a: A, known: [0], ask: n - 1 }) },
    'ge-jump': q => { const k = +/a_\{(\d+)\}/.exec(q.eq)[1], [ak, r] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(maths(q.ask)[0])[0], lo = Math.min(k, n), A = Array.from({ length: Math.abs(n - k) + 1 }, (_, i) => ak * r ** (lo + i - k)); if (Math.abs(A[n - lo] - q.answer) > 1e-9) bad(); return Bars(q, { a: A, from: lo, known: [k - lo], ask: n - lo }) },
    'ge-two': q => { const I2 = [...q.eq.matchAll(/a_\{(\d+)\}=(-?\d+)/g)].map(m => [+m[1], +m[2]]), n = (nums(maths(q.ask).pop()) || [0])[0], g0 = I2[1][0] - I2[0][0], r = Math.sign(I2[1][1] / I2[0][1]) * Math.abs(I2[1][1] / I2[0][1]) ** (1 / g0); if (/공비/.test(q.ask)) return Bars({ ...q, values: [] }, { a: seq(I2[1][0], i => +(I2[0][1] * r ** (i - I2[0][0])).toFixed(6)), known: I2.map(x => x[0] - 1), sum: 1, note: `한 칸에 ×${+r.toFixed(4)}`.replace('-', '−') }); const N = Math.max(n, I2[1][0]), A = seq(N, i => +(I2[0][1] * r ** (i - I2[0][0])).toFixed(6)); if (Math.abs(A[n - 1] - q.answer) > 1e-6) bad(); return Bars(q, { a: A, known: I2.map(x => x[0] - 1), ask: n - 1 }) },
    'ge-sum': q => { const [a, r] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(maths(q.ask)[0])[0] || nums(q.ask)[0], A = seq(n, i => a * r ** (i - 1)); if (Math.abs(sum(A) - q.answer) > 1e-6) bad(); return Bars({ ...q, values: [] }, { a: A, sum: 1, known: [0], note: `모두 더하면 ${q.answer}`.replace('-', '−') }) },
    'ge-over': q => { const [a, r] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = q.answer, A = seq(n, i => a * (r ** i - 1) / (r - 1)); return Bars({ ...q, values: [] }, { a: A, sum: 1, ask: undefined, mark: i => i === n - 1, note: '첫째항부터 더한 값' }) }, ge: () => bad(),
    'se-ar': q => { const [a, d] = nums(q.eq.replace(/_\{\d+\}/g, '')), n = nums(q.ask)[0], A = seq(n, i => a + (i - 1) * d); if (Math.abs(sum(A) - q.answer) > 1e-6) bad(); return Bars({ ...q, values: [] }, { a: A, sum: 1, known: [0], note: `모두 더하면 ${q.answer}`.replace('-', '−') }) },
    'se-lin': q => { const m = /^\\sum_\{k=1\}\^\{(\d+)\}(.+)$/.exec(q.eq) || bad(), f = F(m[2], 'k'), A = seq(+m[1], f); if (A.length > 24 || Math.abs(sum(A) - q.answer) > 1e-6) bad(); return Bars({ ...q, values: [] }, { a: A.map(x => +x.toFixed(4)), sum: 1, note: q.input === 'num' ? `모두 더하면 ${maths(q.correct)[0].replace(/\\dfrac\{(-?\d+)\}\{(\d+)\}/, '$1/$2')}`.replace('-', '−') : '' }) }, 'se-sq': q => K['se-lin'](q), 'se-tele': q => K['se-lin'](q),
    'se-sub': q => { const m = /a_\{k\}=(.+)$/.exec(q.eq), S = F(m[1], 'n'), n = nums(maths(q.ask)[0].match(/\^\{(\d+)\}/)[1])[0], A = seq(2 * n, i => S(i) - (i > 1 ? S(i - 1) : 0)), odd = /2k-1/.test(q.ask), s = sum(A.filter((_, i) => (i % 2 === 0) === odd)); if (Math.abs(s - q.answer) > 1e-6) bad(); return Bars({ ...q, values: [] }, { a: A, sum: 1, mark: i => (i % 2 === 0) === odd, note: `칠한 항의 합 ${s}` }) },
    'se-mod': q => { const m = +/\\text\{을 \}(\d+)|\}(\d+)\\text\{으로|\}(\d+)\\text\{로/.exec(q.eq).slice(1).find(Boolean), n = +/\^\{(\d+)\}/.exec(q.ask)[1], A = seq(n, i => i % m); if (sum(A) !== q.answer) bad(); return Bars({ ...q, values: [] }, { a: A, sum: 1, note: `모두 더하면 ${q.answer}` }) }, se: () => bad(),
    'in-lin': q => { const m = /^a_\{1\}=(-?\d+),\\quad a_\{n\+1\}=(.+)$/.exec(q.eq) || bad(), R0 = m[2].replace(/a_\{n\}/g, 'y'), n = nums(maths(q.ask).pop())[0], f = parse(R0), A = [+m[1]]; for (let i = 1; i < n; i++) A.push(f({ y: A[i - 1], n: i })); if (Math.abs(A[n - 1] - q.answer) > 1e-6) bad(); return Bars(q, { a: A, known: [0], ask: n - 1 }) }, 'in-add': q => K['in-lin'](q),
    'in-parity': q => { const a = +/=(-?\d+)/.exec(q.eq)[1], n = nums(maths(q.ask).pop())[0], c = +(/a_\{n\}([+-]\d+)/.exec(q.eq) || [0, 1])[1], A = [a]; for (let i = 1; i < n; i++) A.push(A[i - 1] % 2 ? A[i - 1] + c : A[i - 1] / 2); if (A[n - 1] !== q.answer) bad(); return Bars(q, { a: A, known: [0], ask: n - 1 }) },
    'in-start': q => { const m = /^(.+?)>(.+)$/.exec(q.eq) || bad(), f = F(m[1], 'n'), h = F(m[2], 'n'), n = q.answer; return Plane(q, { role: 'x', ans: n, xs: [0, Math.max(...q.values) + 2], ys: fit([0, h(n + 1), f(n)], .2), curves: [{ f, m: 0 }, { f: h, m: 0, col: 'good' }] }) }, in: () => bad(),

    // ══ 확통 ══
    pr: q => Tiles(q, {}), cd: q => Tiles(q, {}), id: q => Tiles(q, {}),
    'bi-ev': q => hist(q, ...NP(q.eq)), 'bi-lin': q => hist(q, ...NP(q.eq)), 'bi-sq': q => hist(q, ...NP(q.eq)), 'bi-word': q => { const n = nums(q.eq)[0], a = q.ask, p = /앞면|뒷면/.test(a) ? 1 / 2 : /\$3\$의 배수/.test(a) ? 1 / 3 : /\$6\$의 약수/.test(a) ? 2 / 3 : /짝수|홀수/.test(a) ? 1 / 2 : /던져 \$[1-6]\$[이가]/.test(a) ? 1 / 6 : 0; return p ? hist(q, n, p) : bad() }, 'bi-score': q => { const m = /p=(.+?),\\quad n=(\d+)/.exec(q.eq) || bad(); return hist(q, +m[2], value(m[1])) }, bi: () => bad(),
    'nm-z': q => { const [m, s] = NMS(q.eq), x = +/X=(-?\d+)/.exec(q.ask)[1]; return bell(q, m, s, Math.min(m, x), Math.max(m, x), [x]) },
    'nm-back': q => { const G0 = w => { const m = new RegExp(w + '=(-?[\\d.]+)').exec(q.eq); return m ? +m[1] : q.answer }, x = G0('x'), m = G0('(?:^|[^a-z])m'), s = G0('sigma'); return bell(q, m, s, Math.min(m, x), Math.max(m, x), [x]) },
    'nm-prob': q => { const [m, s] = NMS(q.eq), t = maths(q.ask)[0], N = nums(t); const a = /^P\(X\\le/.test(t) ? -1e9 : N[0], b = /^P\(X\\ge/.test(t) ? 1e9 : N.length > 1 ? N[1] : N[0]; return bell(q, m, s, /^P\(X\\le/.test(t) ? -1e9 : a, b, N) },
    'nm-find': q => { const [m, s] = NMS(q.eq), t = maths(q.ask)[0], k = q.answer; if (/-k/.test(t)) return bell(q, m, s, m - k, m + k, [m - k, m + k]); return bell(q, m, s, /\\ge/.test(t) ? k : -1e9, /\\ge/.test(t) ? 1e9 : k, [k]) },
    'nm-eq': q => { const m = /Y\\sim N\((-?\d+),\\ (\d+)/.exec(q.eq) || bad(), k = q.answer, up = /P\(Y\\ge/.test(q.ask); return bell(q, +m[1], +m[2], up ? k : -1e9, up ? 1e9 : k, [k]) }, 'nm-binom': q => { const [n, p] = NP(q.eq), t = maths(q.ask)[0], N = nums(t), m = n * p, s = Math.sqrt(m * (1 - p)); return bell(q, m, s, /X\\ge/.test(t) ? N[0] : /X\\le/.test(t) && N.length === 1 ? -1e9 : N[0], /X\\ge/.test(t) ? 1e9 : N[N.length - 1], N) }, nm: () => bad(),
    'sm-prob': q => { const m = /N\((-?\d+),\\ (\d+)\^\{2\}\),\\quad n=(\d+)/.exec(q.eq) || bad(), t = maths(q.ask).find(z => /^P\(/.test(z)), N = nums(t), s = +m[2] / Math.sqrt(+m[3]); return bell(q, +m[1], s, /X\}\\le/.test(t) && N.length === 1 ? -1e9 : N[0], /X\}\\ge/.test(t) ? 1e9 : N[N.length - 1], N) }, sm: () => bad(),
    'cf-int': q => { const [x, s, n] = nums(q.eq), z = +/\\le(\d\.\d+)/.exec(q.ask)[1], e = z * s / Math.sqrt(n); return bell(q, x, s / Math.sqrt(n), x - e, x + e, [x - e, x + e]) }, 'cf-err': q => { const [s, n] = nums(q.eq), e = value(q.correct); return bell(q, 0, s / Math.sqrt(n), -e, e, [-e, e]) }, cf: () => bad()
  };
  /* 경우의 수: 풀이에 적힌 곱셈을 그대로 칸으로 옮긴다 */
  K['pm-path'] = Paths;
  const slots = q => { for (const m of maths(q.work)) { const r = /(\d+(?:\s*\\times\s*\d+)+)/.exec(m); if (r) { const f = r[1].split(/\s*\\times\s*/).map(Number); if (f.length <= 6 && f.reduce((a, b) => a * b, 1) === q.answer) return Slots(q, { f }) } } return bad() };

  function pick(q) {
    const f = K[q.kind] || (/^(pm|cb|hr)-/.test(q.kind) ? slots : K[q.kind.split('-')[0]]);
    const spare = () => { try { return Line(q) } catch (e) { return Lock(q) } };
    try { if (!f) bad(); const s = f(q); if (s.spec) { const { xs, ys } = s.spec; if (![...xs, ...ys].every(Number.isFinite) || xs[0] >= xs[1] || ys[0] >= ys[1]) bad('범위') } return s } catch (e) { if (g.JPDuelDebug && e.message !== '그림 없음') g.JPDuelDebug(q, e); return spare() }
  }
  g.JPDuelScenes = { pick, value, nums, maths, kinds: K };
})(typeof window !== 'undefined' ? window : globalThis);
