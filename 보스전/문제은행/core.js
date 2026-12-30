/* 보스전 문제은행 공용 도구.

   대수·확률과 통계·미적분Ⅰ 의 개념 코너(5문제·60초·보스)가 함께 쓴다.
   문제 하나는 이렇게 생겼다.

     { kind, type, equation, prompt, correct, choices[4], explanation, why{보기:이유} }

   글과 수식은 한 문자열에 섞어 적고 수식만 $…$ 로 감싼다(put 이 그린다).

   보기를 만드는 원칙
     1. 오답은 학생이 실제로 하는 실수에서 나온다. 이유를 함께 적는다.
     2. 문제를 읽지 않고 보기 생김새만 보고 정답을 고를 수 없어야 한다.
        정답이 늘 가장 크거나, 늘 가운데거나, 늘 '다른 보기의 뿌리'면 안 된다.
        balance() 가 정답의 크기 순위·절댓값 순위·닮은 정도를 매번 새로 굴린다. */
(function (g) {
  'use strict';
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const nz = (a, b) => { let n = 0; while (!n) n = ri(a, b); return n };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]] } return a };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 };
  const fact = n => { let v = 1; for (let i = 2; i <= n; i++) v *= i; return v };
  const C = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v) };
  const nP = (n, r) => { let v = 1; for (let i = 0; i < r; i++) v *= n - i; return v };
  const H = (n, r) => C(n + r - 1, r);

  // ── 값: {t: TeX, v: 크기} ──
  const V = x => typeof x === 'number' ? { t: String(x), v: x } : typeof x === 'string' ? { t: x, v: null } : x;
  // 기약분수. 분모가 1이면 정수로 적는다.
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d } const k = gcd(n, d); n /= k; d /= k; return { t: d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\dfrac{${Math.abs(n)}}{${d}}`, v: n / d, n, d } };
  // (n/d)π
  const PI = (n, d = 1) => { const f = F(n, d), a = Math.abs(f.n), s = f.n < 0 ? '-' : ''; const top = a === 1 ? '\\pi' : `${a}\\pi`; return { t: f.n === 0 ? '0' : f.d === 1 ? s + top : `${s}\\dfrac{${top}}{${f.d}}`, v: f.v * Math.PI } };
  // (n/d)√m 을 가장 간단한 꼴로
  const RT = (m, n = 1, d = 1) => {
    if (m === 0 || n === 0) return V(0);
    let o = 1;
    for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; o *= i }
    const f = F(n * o, d);
    if (m === 1) return f;
    const a = Math.abs(f.n), s = f.n < 0 ? '-' : '', top = `${a === 1 ? '' : a}\\sqrt{${m}}`;
    return { t: f.d === 1 ? s + top : `${s}\\dfrac{${top}}{${f.d}}`, v: f.v * Math.sqrt(m) };
  };
  // 유한소수. 0.1+0.2 같은 꼬리를 지운다.
  const D = (x, k = 4) => { const r = Number(x.toFixed(k)); return { t: String(r), v: r } };
  const DF = (x, k) => ({ t: x.toFixed(k), v: Number(x.toFixed(k)) });   // 끝자리 0 을 남긴다
  const neg = x => { x = V(x); return { t: x.v === 0 ? '0' : x.t[0] === '-' ? x.t.slice(1) : '-' + x.t, v: x.v === null ? null : -x.v } };

  // ── TeX 조각 ──
  const sg = k => k === 0 ? '' : k > 0 ? `+${k}` : String(k);
  const co = (k, x) => k === 1 ? x : k === -1 ? `-${x}` : `${k}${x}`;
  const tl = (k, x = '') => k === 0 ? '' : !x ? sg(k) : k > 0 ? `+${co(k, x)}` : co(k, x);
  const pw = (x, n) => n === 0 ? '1' : n === 1 ? x : `${x}^{${n}}`;
  const par = n => { n = V(n); return n.t[0] === '-' ? `(${n.t})` : n.t };
  const lin = (a, x = 'x') => a === 0 ? x : `${x}${sg(-a)}`;               // x−a
  const br = (a, x = 'x') => a === 0 ? x : `(${lin(a, x)})`;
  // 계수 [a0,a1,…] (정수 또는 F) → TeX
  const poly = (c, x = 'x') => {
    let o = '';
    for (let i = c.length - 1; i >= 0; i--) {
      const k = V(c[i]); if (!k.v) continue;
      const n = k.v < 0, a = n ? neg(k).t : k.t, b = i === 0 ? a : (a === '1' ? '' : a) + pw(x, i);
      o += o ? (n ? '-' : '+') + b : (n ? '-' : '') + b;
    }
    return o || '0';
  };
  const at = (c, x) => c.reduce((s, k, i) => s + V(k).v * x ** i, 0);
  const der = c => c.length < 2 ? [0] : c.slice(1).map((k, i) => k * (i + 1));
  const roots = (p, rs) => rs.reduce((c, r) => { const n = Array(c.length + 1).fill(0); c.forEach((k, i) => { n[i + 1] += k; n[i] -= k * r }); return n }, [p]);
  const anti = c => [0].concat(c.map((k, i) => F(k, i + 1)));
  // 정적분을 분수로 정확히
  const integ = (c, a, b) => { let n = 0, d = 1; c.forEach((k, i) => { const m = i + 1; n = n * m + k * (b ** m - a ** m) * d; d *= m; const h = gcd(n, d); n /= h; d /= h }); return F(n, d) };

  // ── 보기 고르기 ──
  const same = (a, b) => a.v !== null && b.v !== null ? Math.abs(a.v - b.v) < 1e-9 : a.t === b.t;
  const isF = x => x.t.includes('frac');
  /* 다른 보기들과 얼마나 얽혀 있는가. 오답을 모두 정답에서 만들면(부호 반대,
     두 배, 1 차이) 정답만 이 값이 커져서, 문제를 안 읽고도 정답이 보인다. */
  const tie = (x, y) => {
    const a = x.v, b = y.v; let k = 0;
    if (Math.abs(a + b) < 1e-9) k += 3;
    if (a && b) { const q = Math.abs(a / b); if (Math.abs(q - 2) < 1e-9 || Math.abs(q - .5) < 1e-9) k += 2; if (Math.abs(a * b - 1) < 1e-9) k += 2 }
    if (Math.abs(a - b) <= 1.0001) k += 1.5;
    if (isF(x) === isF(y)) k += 1;
    if (x.t.length === y.t.length) k += .5;
    return k;
  };
  // c 가 나머지 셋 사이에서 몇 번째로 큰가(같으면 반씩)
  const below = (y, x) => y < x - 1e-9 ? 1 : Math.abs(y - x) <= 1e-9 ? .5 : 0;
  /* 정답 c 가 크기, 절댓값, 얽힘, 글자 수 어느 기준으로도 네 자리를 고르게
     돌도록 오답 셋을 고른다. 셋을 고르는 경우를 모두 보므로 짝 값은 미리 구한다. */
  function balance(c, pool) {
    const n = pool.length, r4 = () => ri(0, 3), t = [r4(), r4(), r4(), r4()], av = Math.abs(c.v);
    const T = pool.map(x => pool.map(y => x === y ? 0 : tie(x, y))), C = pool.map(x => tie(c, x));
    const V = pool.map(x => below(x.v, c.v)), A = pool.map(x => below(Math.abs(x.v), av)), L = pool.map(x => below(x.t.length, c.t.length));
    let best = 1 / 0, out = null;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const m = C[i] + C[j] + C[k];
      const e = 1.3 * Math.abs(V[i] + V[j] + V[k] - t[0]) + .7 * Math.abs(A[i] + A[j] + A[k] - t[1])
        + Math.abs(below(C[i] + T[i][j] + T[i][k], m) + below(C[j] + T[i][j] + T[j][k], m) + below(C[k] + T[i][k] + T[j][k], m) - t[2])
        + .5 * Math.abs(L[i] + L[j] + L[k] - t[3]) + pool[i].f + pool[j].f + pool[k].f + Math.random() * .6;
      if (e < best) { best = e; out = [pool[i], pool[j], pool[k]] }
    }
    return out;
  }
  /* 이 문제 틀에서 실제로 정답이 될 수 있는 값들.
     틀을 미리 여러 번 돌려 정답만 모아 둔다. 정답이 될 수 없는 값(지나치게
     크거나 꼴이 다른 값)이 보기에 섞이면 읽지 않고도 지울 수 있기 때문이다. */
  const support = {}; let probing = null;
  const dollar = x => /[가-힣]/.test(x.t) ? x.t : `$${x.t}$`;

  // 정답과 크기가 가까운 이웃 문제의 답을 위아래로 넷씩
  function siblings(kind, c) {
    const A = support[kind]; if (!A) return [];
    const s = [...A.values()].sort((a, b) => a.v - b.v), i = s.findIndex(x => x.t === c.t), at0 = i < 0 ? s.findIndex(x => x.v > c.v) : i, out = [];
    for (let k = 1; k <= 4; k++) { if (s[at0 - k]) out.push(s[at0 - k]); if (s[at0 + k]) out.push(s[at0 + k]) }
    return out;
  }

  /* 수식 뒤의 조사를 읽는 소리에 맞춘다: $3$를 → $3$을, $f(4)$은 → $f(4)$는.
     받침이 없으면 0, ㄹ 이면 2, 그 밖의 받침이면 1. */
  function jong(t) {
    t = t.replace(/\\(?:left|right|displaystyle|,|;|quad|qquad)(?![a-zA-Z])/g, '').replace(/\\[}|]|[\s|]/g, '').replace(/\(\)$/, '');
    let m;
    if (/\\circ\}$|\\%$/.test(t)) return 0;
    const open = (z, i) => { let d = 0; for (; i >= 0; i--) { if (z[i] === '}') d++; else if (z[i] === '{') d--; if (!d) break } return i };
    if (/\}$/.test(t)) {
      const i = open(t, t.length - 1), inner = t.slice(i + 1, -1), before = t.slice(0, i);
      if (before.endsWith('^')) return /^C$/.test(inner) ? 0 : 1;                    // 제곱
      if (before.endsWith('}')) { const j = open(before, before.length - 1); if (/\\d?frac$/.test(before.slice(0, j))) return jong(before.slice(j + 1, -1)) }
      if (/\\overline$/.test(before)) return 0;
      return jong(inner);
    }
    if (m = /\\([a-zA-Z]+)$/.exec(t)) return /^(sin|cos)$/.test(m[1]) ? 1 : 0;
    const c = t.slice(-1);
    if (c === ')' || c === ']') return jong(t.slice(0, -1));
    if (/[가-힣]/.test(c)) { const k = (c.charCodeAt(0) - 0xac00) % 28; return k === 8 ? 2 : k ? 1 : 0 }
    if (c === '!') return 2;
    return /[178lrLR]/.test(c) ? 2 : /[036mnMN']/.test(c) ? 1 : 0;
  }
  const PAIR = { 은: 0, 는: 0, 이: 1, 가: 1, 을: 2, 를: 2, 과: 3, 와: 3, 으로: 4, 로: 4, 이에요: 5, 예요: 5, 이라서: 6, 라서: 6, 이라: 7, 라: 7 };
  const FORM = [['는', '은'], ['가', '이'], ['를', '을'], ['와', '과'], ['로', '으로'], ['예요', '이에요'], ['라서', '이라서'], ['라', '이라']];
  const josa = s => typeof s !== 'string' ? s : s.replace(/\$([^$]+)\$ ?(은|는|이|가|을|를|과|와|으로|로|이에요|예요|이라서|라서|이라|라)(?=[\s.,?!)]|$)/g, (_, t, j) => { const k = jong(t); return `$${t}$${FORM[PAIR[j]][k === 0 || k === 2 && PAIR[j] === 4 ? 0 : 1]}` })
    .replace(/\$ (에서|에서의|에서는|에서만|에서도|에|에는|의|만|도|부터|까지|까지도|인|일|이고|이면|이므로|이다|이어야|처럼|보다)(?=[\s.,?!)]|$)/g, (z, j) => `$${j}`);

  /* Q — 문제 하나.
     o.c 정답, o.w 오답 후보 [[값,'이유'],…]. 후보가 셋을 넘으면 balance 가 셋을 고른다.
     o.sib 같은 꼴의 이웃 문제에서 나올 답(이유 없는 후보).
     o.pos 1 이면 음수, 2 이면 0 까지 버린다. o.max 보다 크면 버린다. o.int 면 정수만 남긴다.
     o.sign 부호를 자주 틀리는 문제. 오답끼리도 부호 짝을 이루게 한다.
     o.keep 오답 셋을 그대로 쓴다(네 보기가 2×2 로 짜인 문제).
     o.own 적어 둔 오답 안에서만 고른다(구간·식처럼 이웃 문제의 답을 빌릴 수 없는 보기). */
  function Q(o) {
    const c = V(o.c), pool = [];
    if (probing) { if (c.v !== null && !o.keep) { const m = probing[o.kind] || (probing[o.kind] = new Map()); const k = c.t, z = m.get(k); if (z) z.n++; else m.set(k, { t: c.t, v: c.v, n: 1 }) } return {} }
    const add = (x, why, f) => {
      x = V(x);
      if (x.v !== null) {
        if (!Number.isFinite(x.v)) return;
        if (o.pos && x.v < 0 || o.pos === 2 && x.v === 0) return;
        if (o.max !== undefined && x.v > o.max) return;
        if (o.int && !Number.isInteger(x.v)) return;
      }
      if (same(x, c) || pool.some(y => same(x, y))) return;
      pool.push({ t: x.t, v: x.v, why, f });
    };
    o.w.forEach(([x, why]) => add(x, why, 0));
    (o.sib || []).forEach(x => add(x, null, 1));
    const numeric = c.v !== null && pool.every(x => x.v !== null);
    if (numeric && !o.keep && !o.own) {
      if (o.sign) { const m = pool.slice(); add(neg(c), '부호가 반대예요.', 0); m.forEach(x => add(neg(x), null, 1)) }
      siblings(o.kind, c).forEach(x => add(x, null, 1));
      const next = c.d > 1 ? (z => F(c.n + z, c.d)) : /frac|sqrt|pi/.test(c.t) ? null : (z => D(c.v + z * (o.step || 1)));
      for (let k = 1; next && pool.length < 5 && k < 9; k++) { add(next(k), null, 1); add(next(-k), null, 1) }
    }
    if (numeric && !o.keep && !o.own) {
      const A = support[o.kind];
      // 값(f): 이유가 있는 오답 0, 이웃 문제의 답 .25, 정답이 될 수 없는 값 1.3
      if (A && A.size > 3) pool.forEach(x => { x.f = (x.why ? 0 : .25) + (A.has(x.t) ? 0 : 1.3) });
      pool.sort((x, y) => x.f - y.f);
    }
    if (pool.length < 3) return null;                                   // 오답이 겹쳐 셋이 안 되면 make 가 다시 뽑는다
    const w = pool.length === 3 ? pool : numeric && !o.keep ? balance(c, pool.slice(0, 14)) : shuffle(pool).slice(0, 3);
    const why = {};
    w.forEach(x => { if (x.why) why[dollar(x)] = josa(x.why) });
    return Object.assign({ kind: o.kind, type: o.type || '', equation: o.eq, prompt: josa(o.ask), correct: dollar(c), choices: shuffle([c, ...w]).map(dollar), explanation: josa(o.ex), why }, o.x || {});
  }

  // ── 그리기: 글과 $수식$ 을 섞어 넣는다 ──
  function put(el, s, display) {
    if (!el) return;
    el.textContent = '';
    String(s).split(/(\$[^$]+\$)/).forEach(p => {
      if (!p) return;
      if (p[0] === '$' && p.length > 2) {
        const e = document.createElement('span');
        e.className = 'bank-tex';
        try { g.katex.render(p.slice(1, -1), e, { displayMode: !!display, throwOnError: false, strict: false }) } catch (x) { e.textContent = p.slice(1, -1) }
        el.appendChild(e);
      } else el.appendChild(document.createTextNode(p));
    });
    el.dataset.mathRendered = 'true';
    g.requestAnimationFrame(() => fit(el));
  }
  // 좁은 화면에서 넘치는 식은 글자를 줄인다
  function fit(el) {
    const all = [...el.querySelectorAll('.katex')];
    if (!all.length || !el.clientWidth) return;
    all.forEach(x => { x.style.fontSize = '' });
    const st = g.getComputedStyle(el), room = el.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
    const w = Math.max(...all.map(x => x.querySelector('.katex-html').scrollWidth), 1);
    if (w > room) { const now = parseFloat(g.getComputedStyle(all[0]).fontSize), base = parseFloat(st.fontSize); all.forEach(x => { x.style.fontSize = Math.max(.7, now / base * room / w * .98) + 'em' }) }
  }

  const banks = {}, recent = [];
  /* 문제 하나를 만든다. 같은 문제가 바로 이어 나오지 않게 최근 여섯 개를 피한다. */
  function make(subject, id, level = 'basic', state) {
    const set = banks[subject] && banks[subject][id];
    if (!set) throw new Error(`문제은행에 없습니다: ${subject}/${id}`);
    const list = set[level] || set.basic;
    let q;
    if (!list.ready) {
      list.ready = true; probing = {};
      list.forEach(f => { for (let i = 0; i < 260; i++) f({}) });
      Object.assign(support, probing); probing = null;
    }
    for (let i = 0; i < 60; i++) {
      q = pick(list)(state || {}) || q;
      if (!q) continue;
      const key = q.kind + q.equation + q.prompt;
      if (q.chain || !recent.includes(key)) { recent.push(key); if (recent.length > 6) recent.shift(); break }
    }
    q.level = level;
    return q;
  }
  /* 대단원 보스: 한 관문 안에서 같은 개념을 두 번 내지 않고, 전체로도 고르게 돈다.
     names 는 {id:'갈래 이름'}. 물음 앞에 붙여, 틀렸을 때 어디를 다시 볼지 알게 한다. */
  function mixed(subject, ids, level, state, names) {
    const s = state || {};
    if (!s.lockStep || !s.unitSeen) s.unitSeen = [];
    if (!s.unitBag || !s.unitBag.length) s.unitBag = shuffle(ids);
    const fresh = ids.filter(x => !s.unitSeen.includes(x) && x !== s.unitLast), bag = s.unitBag.filter(x => fresh.includes(x)), id = pick(bag.length ? bag : fresh.length ? fresh : ids);
    s.unitBag = s.unitBag.filter(x => x !== id); s.unitSeen.push(id); s.unitLast = id;
    const q = make(subject, id, level, {});
    q.from = id; if (names && names[id]) q.prompt = `[${names[id]}] ${q.prompt}`;
    return q;
  }
  // 수식 하나를 가운데에 크게
  const show = (el, q) => put(el, `$${q.equation}$`, true);
  // 난이도별로 문제 하나에 주는 시간(초). 보스전의 제한시간이 여기서 나온다.
  const pace = { basic: 13, applied: 20, deep: 28 };
  g.JPBank = { banks, make, mixed, put, show, pace, fit, Q, tools: { ri, pick, nz, shuffle, gcd, fact, C, nP, H, V, F, PI, RT, D, DF, neg, sg, co, tl, pw, par, lin, br, poly, at, der, roots, anti, integ } };
})(typeof window !== 'undefined' ? window : globalThis);
