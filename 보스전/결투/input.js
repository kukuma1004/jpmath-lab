/* 보스전 장전: 문제은행의 문제를 '고르는 문제'에서 '맞추는 문제'로 바꾼다.

   보기 넷이 모두 같은 틀의 수면 보기를 보여 주지 않고 값을 직접 맞추게 한다.
     drag  겨눔선을 끌어서 맞춘다(눈금이 넉넉할 때)
     keys  숫자를 눌러 장전한다(분수, 큰 수)
   식이나 구간처럼 틀이 제각각이면
     card  보기 넷 가운데 하나를 골라 장전한다

   단위(π, °, √3, 항…)는 넷이 모두 같을 때만 미리 붙여 두므로 답의 힌트가 되지 않는다. */
(function (g) {
  'use strict';
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 };
  const bare = s => String(s).replace(/\\displaystyle\s*/g, '').trim();
  /* 보기 하나 → {pre, n, d, unit, post} */
  function read(s) {
    s = bare(s); let pre = '', post = '', t = s;
    const m = /^([^$]*)\$([^$]+)\$([^$]*)$/.exec(s);
    if (m) { pre = m[1]; t = m[2]; post = m[3] } else if (/[가-힣]/.test(s)) { const k = /^(제)?(-?\d+)([가-힣]+)$/.exec(s); if (!k || /사분면/.test(k[3])) return null; return { pre: k[1] || '', n: +k[2], d: 1, unit: '', post: k[3] } }
    if (pre || post) return null;
    t = t.replace(/\s|\{,\}/g, '');
    let sg = 1; if (t[0] === '-') { sg = -1; t = t.slice(1) }
    const part = u => { const k = /^(\d+)?(\\pi|\\sqrt\{\d+\})?$/.exec(u); return k && u ? [k[1] ? +k[1] : 1, k[2] || ''] : null };
    let k = /^(\d+)\^\{\\circ\}$/.exec(t); if (k) return { pre, n: sg * k[1], d: 1, unit: '^{\\circ}', post };
    k = /^\\d?frac\{([^{}]+(?:\{\d+\})?)\}\{(\d+)\}$/.exec(t); if (k) { const p = part(k[1]); return p && { pre, n: sg * p[0], d: +k[2], unit: p[1], post } }
    const p = part(t); return p && { pre, n: sg * p[0], d: 1, unit: p[1], post };
  }
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  /* 틀리게 쏜 값에 맞는 까닭. 보기에 있던 값이면 문제은행이 적어 둔 이유를 쓴다. */
  function reason(q, Q) {
    return v => {
      if (Q.input === 'card') return q.why && q.why[v] || '';
      for (let i = 0; i < Q.reads.length; i++) if (near(Q.values[i], v) && q.choices[i] !== q.correct) return q.why && q.why[q.choices[i]] || '';
      if (v && near(v, -Q.answer)) return '크기는 맞고 부호가 반대예요.';
      if (v && Q.answer && near(v * Q.answer, 1)) return '분자와 분모가 뒤집혔어요.';
      return '';
    };
  }
  function load(q) {
    const R = q.choices.map(read), good = R[q.choices.indexOf(q.correct)];
    const Q = { raw: q, kind: q.kind, type: q.type, eq: q.equation, ask: q.prompt, correct: q.correct, work: q.explanation || '', reads: R };
    const m = [...String(q.prompt).matchAll(/\$([a-z])\$의 값/g)].pop(); Q.unknown = m && m[1];
    const nz = R.filter(r => r && r.n), u = nz.length ? nz[0] : R[0];
    // 0 은 단위가 붙지 않으므로 어느 틀에나 맞는다
    if (R.every(r => r && (r.unit === u.unit || r.n === 0 && !r.unit) && r.pre === u.pre && r.post === u.post)) {
      Object.assign(Q, { input: 'num', unit: u.unit, pre: u.pre, post: u.post, values: R.map(r => r.n / r.d), frac: [good.n, good.d], answer: good.n / good.d, whole: R.every(r => r.d === 1) });
      if (u.unit === '^{\\circ}') Q.answerDeg = Q.answer; else if (u.unit === '\\pi') Q.answerDeg = Q.answer * 180;
    } else {
      Q.input = 'card'; Q.cards = q.choices.slice(); Q.values = [];
      const v = g.JPDuelScenes.value(q.correct); Q.answer = v === null || !Number.isFinite(v) ? 0 : v; Q.cardOk = v => v === q.correct;
      const d = /(-?\d+)\^\{\\circ\}/.exec(q.correct); Q.answerDeg = d ? +d[1] : Q.answer * 180 / Math.PI;
    }
    Q.scene = g.JPDuelScenes.pick(Q); Q.why = reason(q, Q);
    // 끌어서 맞추기: 정수 답이고, 눈금 하나가 손끝으로 가려낼 만큼 넓을 때
    if (Q.input === 'num') {
      Q.mode = 'keys'; const S = Q.scene, r = S.role;
      if (Q.whole && (r === 'y' || r === 'x' || r === 'turn' || r === 'arm')) {
        let lo, hi, step = 1;
        if (r === 'arm') { step = Q.values.reduce(gcd, 0) || 5; if (step > 30) step = 15; lo = 0; hi = 360 - step }
        else if (r === 'turn') { hi = Math.ceil(Math.max(8, ...Q.values.map(Math.abs)) * 1.3); lo = -hi }
        else { const [a, b] = S.range(); lo = Math.ceil(a); hi = Math.floor(b) }
        if (Q.values.every(v => v >= lo && v <= hi) && (hi - lo) / step <= 40) {
          let s = Math.round((lo + hi) / 2 / step) * step; while (s === Q.answer) s += step * (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3));
          Object.assign(Q, { mode: 'drag', min: lo, max: hi, step, start: Math.max(lo, Math.min(hi, s)) });
        }
      }
    } else Q.mode = 'card';
    return Q;
  }
  const equal = (Q, n, d) => d > 0 && Q.frac && n * Q.frac[1] === Q.frac[0] * d;
  g.JPDuelInput = { load, read, equal };
})(typeof window !== 'undefined' ? window : globalThis);
