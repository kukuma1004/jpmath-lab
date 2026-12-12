/* 지침서 그림 도구: 함수식에서 바로 그리는 SVG.
   단원별 그림은 figures/<단원 id>.js 에 두고 이 파일의 plot()으로 그린다.
   - 캔버스 대신 SVG라서 화면과 인쇄(책)에서 똑같이 선명하다.
   - 색은 CSS 변수(.fig-*)로만 정한다. 그림 함수는 문자열만 돌려준다(브라우저·노드 둘 다). */

const W = 640;

export function plot({ x: [x0, x1], y: [y0, y1], h = 300, dimRows = 1 }) {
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
    /* x축(0이 범위 안일 때). y: true면 y축도(0이 가로 범위 안일 때). 축 이름은 바꿀 수 있다(t, v …) */
    axis({ y = false, xName = 'x', yName = 'y' } = {}) {
      if (y0 < 0 && y1 > 0) {
        out.push(`<line class="fig-axis" x1="${pad.l}" y1="${f2(Y(0))}" x2="${W - pad.r}" y2="${f2(Y(0))}"/>`);
        out.push(`<path class="fig-axis-head" d="M${W - pad.r} ${f2(Y(0))} l-8 -4 v8 z"/>`);
        out.push(`<text class="fig-axis-name" x="${W - pad.r - 4}" y="${f2(Y(0) - 8)}" text-anchor="end">${xName}</text>`);
      }
      if (y && x0 < 0 && x1 > 0) {
        out.push(`<line class="fig-axis" x1="${f2(X(0))}" y1="${pad.t + ih}" x2="${f2(X(0))}" y2="${pad.t}"/>`);
        out.push(`<path class="fig-axis-head" d="M${f2(X(0))} ${pad.t} l-4 8 h8 z"/>`);
        out.push(`<text class="fig-axis-name" x="${f2(X(0) + 9)}" y="${pad.t + 12}">${yName}</text>`);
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

export const I = s => `<tspan class="fig-i">${s}</tspan>`; /* 수식 글자(기울임) */
export const Hi = s => `<i class="fig-i">${s}</i>`; /* 표 안의 수식 글자 */
