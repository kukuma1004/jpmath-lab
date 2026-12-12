/* 지침서 그림: 함수식에서 바로 그리는 SVG.
   - 캔버스 대신 SVG라서 화면과 인쇄(책)에서 똑같이 선명하다.
   - 색은 CSS 변수(.fig-*)로만 정한다. 그림 함수는 문자열만 돌려준다(브라우저·노드 둘 다). */

const W = 640;

function plot({ x: [x0, x1], y: [y0, y1], h = 300, dimRows = 1 }) {
  const pad = { l: 18, r: 18, t: 16, b: 44 + (dimRows - 1) * 26 };
  h += (dimRows - 1) * 26;
  const iw = W - pad.l - pad.r, ih = h - pad.t - pad.b;
  const X = x => pad.l + ((x - x0) / (x1 - x0)) * iw;
  const Y = y => pad.t + ((y1 - y) / (y1 - y0)) * ih;
  const out = [];
  const clip = `c${Math.random().toString(36).slice(2, 8)}`;
  const f2 = n => Math.round(n * 10) / 10;
  const api = {
    X, Y,
    axis() {
      if (y0 < 0 && y1 > 0) {
        out.push(`<line class="fig-axis" x1="${pad.l}" y1="${f2(Y(0))}" x2="${W - pad.r}" y2="${f2(Y(0))}"/>`);
        out.push(`<path class="fig-axis-head" d="M${W - pad.r} ${f2(Y(0))} l-8 -4 v8 z"/>`);
        out.push(`<text class="fig-axis-name" x="${W - pad.r - 4}" y="${f2(Y(0) - 8)}" text-anchor="end">x</text>`);
      }
      return api;
    },
    curve(f, cls = 'fig-curve', a = x0, b = x1, n = 220) {
      const pts = [];
      for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; pts.push(`${f2(X(x))} ${f2(Y(f(x)))}`); }
      out.push(`<path class="${cls}" clip-path="url(#${clip})" d="M${pts.join(' L')}"/>`);
      return api;
    },
    fill(top, bottom, a, b, cls = 'fig-fill-a', n = 120) {
      const up = [], down = [];
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n;
        up.push(`${f2(X(x))} ${f2(Y(top(x)))}`);
        down.unshift(`${f2(X(x))} ${f2(Y(bottom(x)))}`);
      }
      out.push(`<path class="${cls}" clip-path="url(#${clip})" d="M${up.join(' L')} L${down.join(' L')} Z"/>`);
      return api;
    },
    seg(xa, ya, xb, yb, cls = 'fig-line') {
      out.push(`<line class="${cls}" clip-path="url(#${clip})" x1="${f2(X(xa))}" y1="${f2(Y(ya))}" x2="${f2(X(xb))}" y2="${f2(Y(yb))}"/>`);
      return api;
    },
    vguide(x, ya = 0, yb = 0) {
      out.push(`<line class="fig-guide" x1="${f2(X(x))}" y1="${f2(Y(ya))}" x2="${f2(X(x))}" y2="${f2(Y(yb))}"/>`);
      return api;
    },
    hguide(y, xa = x0, xb = x1) {
      out.push(`<line class="fig-guide" x1="${f2(X(xa))}" y1="${f2(Y(y))}" x2="${f2(X(xb))}" y2="${f2(Y(y))}"/>`);
      return api;
    },
    dot(x, y, cls = 'fig-dot') {
      out.push(`<circle class="${cls}" cx="${f2(X(x))}" cy="${f2(Y(y))}" r="5"/>`);
      return api;
    },
    text(x, y, s, { cls = 'fig-label', anchor = 'middle', dx = 0, dy = 0 } = {}) {
      out.push(`<text class="${cls}" x="${f2(X(x) + dx)}" y="${f2(Y(y) + dy)}" text-anchor="${anchor}">${s}</text>`);
      return api;
    },
    /* 축 아래 눈금 이름(α, β, m …) */
    tick(x, s) {
      const yy = Y(Math.min(Math.max(0, y0), y1));
      out.push(`<line class="fig-tick" x1="${f2(X(x))}" y1="${f2(yy - 5)}" x2="${f2(X(x))}" y2="${f2(yy + 5)}"/>`);
      out.push(`<text class="fig-tick-label" x="${f2(X(x))}" y="${f2(yy + 22)}" text-anchor="middle">${s}</text>`);
      return api;
    },
    /* 그림 맨 아래 치수선 */
    dim(xa, xb, s, row = 0) {
      const yy = h - 12 - (dimRows - 1 - row) * 26;
      const a = X(xa) + 2, b = X(xb) - 2;
      out.push(`<path class="fig-dim" d="M${f2(a)} ${yy - 5} v10 M${f2(a)} ${yy} H${f2(b)} M${f2(b)} ${yy - 5} v10"/>`);
      out.push(`<text class="fig-dim-label" x="${f2((a + b) / 2)}" y="${yy - 6}" text-anchor="middle">${s}</text>`);
      return api;
    },
    svg(title) {
      return `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">` +
        `<defs><clipPath id="${clip}"><rect x="${pad.l}" y="${pad.t}" width="${iw}" height="${ih}"/></clipPath></defs>` +
        out.join('') + '</svg>';
    }
  };
  return api;
}

const I = s => `<tspan class="fig-i">${s}</tspan>`; /* 수식 글자(기울임) */
const Hi = s => `<i class="fig-i">${s}</i>`; /* 표 안의 수식 글자 */
const cubic = t => t ** 3 - 3 * t; /* 대칭 중심 0, 극점 ±1 */

const figures = {
  sixth() {
    const p = x => x * x - 1, l = x => x + 1;
    return plot({ x: [-2.1, 3.1], y: [-1.7, 5.2] }).axis()
      .fill(l, p, -1, 2)
      .curve(p).curve(l, 'fig-line')
      .vguide(-1, 0, 0).vguide(2, 3, 0)
      .dot(-1, 0).dot(2, 3)
      .tick(-1, I('α')).tick(2, I('β'))
      .text(0.55, 1.1, 'S', { cls: 'fig-area' })
      .dim(-1, 2, I('d'))
      .svg('포물선과 직선이 두 점에서 만나 둘러싼 넓이 S, 두 교점의 간격 d');
  },
  fiveOneFive() {
    const p = x => (x * x - 1) * 0.55;
    return plot({ x: [-3.3, 3.3], y: [-1.1, 4.9] }).axis()
      .fill(p, () => 0, -3, -1).fill(() => 0, p, -1, 1, 'fig-fill-b').fill(p, () => 0, 1, 3)
      .curve(p, 'fig-curve', -3.25, 3.25)
      .vguide(-3, 0, p(-3)).vguide(3, 0, p(3))
      .tick(-3, '') .tick(-1, I('α')).tick(1, I('β')).tick(3, '')
      .text(-2.45, 0.75, '5', { cls: 'fig-area' }).text(0, -0.32, '1', { cls: 'fig-area' }).text(2.45, 0.75, '5', { cls: 'fig-area' })
      .dim(-3, -1, I('d')).dim(-1, 1, I('d')).dim(1, 3, I('d'))
      .svg('이차함수의 두 근 사이와 바깥 같은 폭 구간의 넓이 5:1:5');
  },
  twoTangents() {
    /* 포물선을 4만큼 올려 그림 전체가 x축 위에 오게 한다 */
    const p = x => x * x + 4, tA = x => -2 * x + 3, tB = x => 6 * x - 5, chord = x => 2 * x + 7;
    return plot({ x: [-2.1, 4.1], y: [-1.2, 14.5] }).axis()
      .fill(chord, p, -1, 3, 'fig-fill-b')
      .fill(p, x => Math.max(tA(x), tB(x)), -1, 3)
      .curve(p).curve(tA, 'fig-line', -2.1, 1.7).curve(tB, 'fig-line', 0.3, 3.6)
      .seg(-1, 5, 3, 13, 'fig-chord')
      .vguide(-1, 5, 0).vguide(1, 1, 0).vguide(3, 13, 0)
      .dot(-1, 5).dot(3, 13).dot(1, 1, 'fig-dot-accent')
      .tick(-1, I('α')).tick(1, I('m')).tick(3, I('β'))
      .text(1, 3.3, 'T', { cls: 'fig-area' }).text(1.75, 9.2, '활꼴', { cls: 'fig-note' })
      .text(1.15, 0.55, '두 접선의 교점', { cls: 'fig-note', anchor: 'start' })
      .dim(-1, 1, I('d') + '/2').dim(1, 3, I('d') + '/2')
      .svg('포물선 위 두 점의 접선은 가운데 x에서 만나고, 접선과 포물선 사이 넓이 T');
  },
  twelfth() {
    const f = x => x ** 3 - 3 * x, a = 1.2, s = 3 * a * a - 3, l = x => f(a) + s * (x - a);
    return plot({ x: [-2.8, 2.15], y: [-7.6, 3.2] }).axis()
      .fill(f, l, -2.4, a)
      .curve(f).curve(l, 'fig-line')
      .vguide(-2.4, l(-2.4), 0).vguide(a, l(a), 0)
      .dot(-2.4, f(-2.4)).dot(a, f(a))
      .tick(-2.4, I('β')).tick(a, I('α'))
      .text(-0.55, -1.6, 'S', { cls: 'fig-area' }).text(a + 0.12, f(a) - 0.55, '접점', { cls: 'fig-note', anchor: 'start' })
      .dim(-2.4, a, I('d'))
      .svg('삼차함수와 x=α에서 그은 접선이 둘러싼 넓이, 접점과 다시 만나는 점의 간격 d');
  },
  thirtieth() {
    const f = x => (x * x - 1) ** 2 + 0.6 * x, l = x => 0.6 * x;
    return plot({ x: [-1.75, 1.75], y: [-1.35, 2.9] }).axis()
      .fill(f, l, -1, 1)
      .curve(f).curve(l, 'fig-line')
      .vguide(-1, -0.6, 0).vguide(1, 0.6, 0)
      .dot(-1, -0.6).dot(1, 0.6)
      .tick(-1, I('α')).tick(1, I('β'))
      .text(0, 0.42, 'S', { cls: 'fig-area' })
      .dim(-1, 1, I('d'))
      .svg('사차함수에 두 점에서 접하는 직선과 둘러싼 넓이');
  },
  center() {
    const f = x => cubic(x - 1) * 0.55 + 1, s = 1.45;
    const df = x => 0.55 * (3 * (x - 1) ** 2 - 3);
    const tan = x0 => x => f(x0) + df(x0) * (x - x0);
    const p = 1 - s, q = 1 + s;
    return plot({ x: [-1.4, 3.4], y: [-2.6, 4.6] }).axis()
      .curve(f)
      .curve(tan(p), 'fig-line', p - 0.75, p + 0.75).curve(tan(q), 'fig-line', q - 0.75, q + 0.75)
      .vguide(p, f(p), 0).vguide(q, f(q), 0).vguide(1, f(1), 0)
      .dot(p, f(p)).dot(q, f(q)).dot(1, f(1), 'fig-dot-accent')
      .tick(p, I('p')).tick(1, I('m')).tick(q, I('q'))
      .text(1.12, f(1) + 0.55, '대칭 중심', { cls: 'fig-note', anchor: 'start' })
      .dim(p, 1, I('t')).dim(1, q, I('t'))
      .svg('기울기가 같은 두 접선의 접점 p, q는 대칭 중심 m에서 같은 거리');
  },
  oneTwo() {
    const al = -1.1, be = 2.2, s = 3 * al * al - 3, l = x => cubic(al) + s * (x - al);
    return plot({ x: [-2.15, 2.65], y: [-2.6, 5.2] }).axis()
      .curve(cubic).curve(l, 'fig-line')
      .vguide(al, cubic(al), 0).vguide(be, cubic(be), 0)
      .dot(al, cubic(al)).dot(be, cubic(be)).dot(0, 0, 'fig-dot-accent')
      .tick(al, I('α')).tick(0, I('m')).tick(be, I('β'))
      .text(al - 0.12, cubic(al) + 0.6, '접점', { cls: 'fig-note', anchor: 'end' })
      .dim(al, 0, '1').dim(0, be, '2')
      .svg('접점 α, 대칭 중심 m, 다시 만나는 점 β의 가로 간격 1:2');
  },
  equalSpacing() {
    return plot({ x: [-2.55, 2.55], y: [-2.9, 2.9] }).axis()
      .hguide(2, -1.3, 2.4).hguide(-2, -2.4, 1.3)
      .curve(cubic)
      .vguide(-2, -2, 0).vguide(-1, 2, 0).vguide(1, -2, 0).vguide(2, 2, 0)
      .dot(-1, 2).dot(2, 2).dot(1, -2).dot(-2, -2).dot(0, 0, 'fig-dot-accent')
      .tick(-2, `${I('m')}−2${I('k')}`).tick(-1, `${I('m')}−${I('k')}`).tick(0, I('m')).tick(1, `${I('m')}+${I('k')}`).tick(2, `${I('m')}+2${I('k')}`)
      .dim(-2, -1, I('k')).dim(-1, 0, I('k')).dim(0, 1, I('k')).dim(1, 2, I('k'))
      .svg('극대·극소와 같은 높이의 점까지 다섯 x좌표가 같은 간격 k');
  },
  rootThree() {
    const r3 = Math.sqrt(3);
    return plot({ x: [-2.25, 2.25], y: [-2.6, 2.6], dimRows: 2 }).axis()
      .curve(cubic)
      .vguide(-1, 2, 0).vguide(1, -2, 0)
      .dot(-r3, 0).dot(r3, 0).dot(0, 0, 'fig-dot-accent').dot(-1, 2).dot(1, -2)
      .tick(-r3, `${I('m')}−√3${I('k')}`).tick(0, I('m')).tick(r3, `${I('m')}+√3${I('k')}`)
      .text(-1, 2.25, `${I('m')}−${I('k')}`, { cls: 'fig-note' }).text(1, -2.42, `${I('m')}+${I('k')}`, { cls: 'fig-note' })
      .dim(0, 1, I('k')).dim(0, r3, `√3${I('k')}`, 1)
      .svg('대칭 중심 높이의 수평선과 만나는 점 m±√3k, 극점 m±k');
  },
  extremeGap() {
    return plot({ x: [-2.3, 3.2], y: [-2.8, 2.8] }).axis()
      .hguide(2, -1, 2.25).hguide(-2, 1, 2.25)
      .curve(cubic, 'fig-curve', -2.3, 2.15)
      .vguide(-1, 2, 0).vguide(1, -2, 0)
      .dot(-1, 2).dot(1, -2)
      .seg(2.25, 2, 2.25, -2, 'fig-bracket')
      .text(2.33, 0.15, '높이 차', { cls: 'fig-note', anchor: 'start' })
      .tick(-1, `${I('m')}−${I('k')}`).tick(1, `${I('m')}+${I('k')}`)
      .dim(-1, 1, `${I('d')} = 2${I('k')}`)
      .svg('극대와 극소의 높이 차와 두 극점의 가로 간격 d');
  },
  bisect() {
    const f = x => x ** 3 - 2 * x, l = x => 0.6 * x, r = Math.sqrt(2.6);
    return plot({ x: [-2.1, 2.1], y: [-3.2, 3.2] }).axis()
      .fill(f, l, -r, 0).fill(l, f, 0, r)
      .curve(f).curve(l, 'fig-line')
      .dot(-r, l(-r)).dot(r, l(r)).dot(0, 0, 'fig-dot-accent')
      .text(-0.8, 0.35, 'S', { cls: 'fig-area' }).text(0.8, -0.75, 'S', { cls: 'fig-area' })
      .text(0.12, 0.5, '대칭 중심', { cls: 'fig-note', anchor: 'start' })
      .dim(-r, 0, I('h')).dim(0, r, I('h'))
      .svg('대칭 중심을 지나는 직선이 나누는 두 부분의 넓이 S는 같다');
  },
  rootTwo() {
    const f = x => (x * x - 1) ** 2, r2 = Math.SQRT2;
    return plot({ x: [-1.85, 1.85], y: [-0.55, 2.45], dimRows: 2 }).axis()
      .hguide(1, -1.75, 1.75)
      .curve(f)
      .vguide(-1, 0, 0).vguide(1, 0, 0).vguide(-r2, 1, 0).vguide(r2, 1, 0)
      .dot(-r2, 1).dot(r2, 1).dot(0, 1, 'fig-dot-accent').dot(-1, 0).dot(1, 0)
      .tick(-r2, `−√2${I('k')}`).tick(-1, `−${I('k')}`).tick(0, I('m')).tick(1, I('k')).tick(r2, `√2${I('k')}`)
      .dim(0, 1, I('k')).dim(0, r2, `√2${I('k')}`, 1)
      .svg('극솟값이 같은 사차함수: 극댓값 높이의 수평선과 만나는 점 m±√2k');
  },
  scaleTable() {
    const rows = [[1, 1, '1/6'], [1, 2, '1/12'], [1, 3, '1/20'], [2, 2, '1/30'], [2, 3, '1/60'], [3, 3, '1/140']];
    const cell = ([m, n, v]) => `<tr><td>${m}</td><td>${n}</td><td class="fig-table-v">${v}</td><td>${m + n + 1}</td></tr>`;
    return `<table class="fig-table"><caption>폭 1, 계수 1일 때의 넓이</caption>
      <thead><tr><th scope="col">${Hi('m')}</th><th scope="col">${Hi('n')}</th><th scope="col">넓이</th><th scope="col">${Hi('d')}의 지수</th></tr></thead>
      <tbody>${rows.map(cell).join('')}</tbody></table>`;
  }
};

export function figure(id) {
  const make = figures[id];
  return make ? make() : '';
}
