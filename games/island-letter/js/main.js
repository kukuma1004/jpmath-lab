import { P } from './puzzles.js';
import './puzzles2.js';
import './puzzles3.js';
import { C, WHO, DEFS, WINDOWS, face, island, icon, mark, flap, spk, cut } from './art.js';
import { backdrop } from './tex.js';
import { burst } from './fx.js';
import { sfx, wake, rest, setSound, hook } from './sound.js';

// 글꼴은 늦게 와도 화면을 붙잡지 않게 뒤에서 부른다
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@500;700&family=Hahmlet:wght@800;900&family=Gaegu:wght@700&display=swap' }));
const $ = i => document.getElementById(i), KEY = 'letter-to-the-dark-1', NEED = 8;
const PART = [null,
  { name: '불을 끈 사람', last: '등대 빛길', open: '등대 꼭대기로 가는 문이 열렸어요', color: '#e2553f' },
  { name: '바다의 대답', last: '동굴 물길', open: '등대 아래 동굴로 내려가는 길이 열렸어요', color: '#2f8fae' },
  { name: '고래가 가는 길', last: '고래 길', open: '바다로 나갈 시간이 됐어요', color: '#6a55b8' }];
P.forEach(p => { p.part ||= 1; });
const parts = [1, 2, 3].filter(k => P.some(p => p.part === k)), list = k => P.filter(p => p.part === k && !p.last), last = k => P.find(p => p.part === k && p.last);
const ALL = P.filter(p => !p.last);
let G = { done: {}, hint: {}, st: {}, mute: false, met: false, end: false, ends: {} };
const load = d => { if (d && typeof d === 'object') { G = { ...G, ...d }; G.ends = { ...d.ends }; if (G.end) G.ends[1] = true; } }; // 첫 시험판의 기록도 그대로 이어 쓴다
try { load(JSON.parse(localStorage.getItem(KEY))); } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch { } };
const count = k => list(k).filter(p => G.done[p.id]).length, opened = p => !p.last || count(p.part) >= NEED || G.done[p.id];
$('defs').innerHTML = `<defs>${DEFS}</defs>`;

// ---- 첫 화면 ----
const seal = '<svg class="seal" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4q8-1 12 5 8 0 9 8 7 5 4 13 3 9-5 13-3 9-12 8-7 6-14 0-9 1-12-7-8-4-5-13-4-9 4-13 2-9 10-8 4-6 9-6z" fill="#d8392b" stroke="#7d1524" stroke-width="2.4"/><circle cx="30" cy="30" r="16" fill="none" stroke="#7d1524" stroke-width="2.4" opacity=".6"/><path d="M26 40l2-15h4l2 15zM26 24h8l-4-7z" fill="#ffb7a4" stroke="#7d1524" stroke-width="1.6"/><path d="M16 18q6-8 14-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
function home() {
  const n = ALL.filter(p => G.done[p.id]).length, h = $('hero');
  $('isle').innerHTML = island(Math.ceil(n * WINDOWS / ALL.length), G.ends[1] && !G.ends[2], G.ends[1], h.clientWidth / h.clientHeight > 2.1, G.ends[3]);
  $('lead').textContent = G.ends[3] ? '고래가 바다로 돌아갔어요. 편지도 주인을 찾았고요.' : G.ends[2] ? '쿵 소리의 주인은 아기 고래였어요. 바다로 보내 주세요.' : G.ends[1] ? '먼 바다에서 누가 불빛으로 대답했어요.' : n ? `섬에 불이 돌아오고 있어요.` : '불 꺼진 등대섬에 이상한 편지가 왔어요.';
  $('letter').textContent = '받는 사람: 등대 불을 끈 사람';
  $('count').textContent = `${P.length}개 가운데 ${n + parts.filter(k => G.ends[k]).length}개를 풀었어요`;
  $('notes').hidden = !n;
  $('env').innerHTML = parts.map(k => { const c = count(k), z = last(k), o = opened(z), e = G.ends[k]; return `<section class="part" style="--k:${PART[k].color}"><h2><span>${k}부</span> ${PART[k].name}</h2><div class="bar" role="img" aria-label="${list(k).length}개 가운데 ${c}개"><i style="width:${c / list(k).length * 100}%"></i></div><div class="grid">`
    + list(k).map(p => `<button type="button" class="e" data-p="${p.id}" style="--c:${p.color}" aria-label="${p.name}, 난이도 ${p.lv}${G.done[p.id] ? ', 풀었음' : ''}">${flap}<i aria-hidden="true">${[1, 2, 3].map(q => `<u class="${q <= p.lv ? 'on' : ''}"></u>`).join('')}</i><span class="st">${icon(p.id)}</span>${G.done[p.id] ? `<span class="pm">${mark(G.done[p.id] === 'seen' ? '봄' : '해결')}</span>` : seal}<b>${p.name}</b></button>`).join('')
    + `<button type="button" data-p="${z.id}" class="last ${o ? 'open' : 'shut'}" ${o ? '' : 'aria-disabled="true"'}><span class="st">${icon(z.id)}</span><span><b>${k}부 마지막: ${PART[k].last}</b>${e ? '다시 풀 수 있어요' : o ? PART[k].open : `${k}부에서 ${NEED - c}개를 더 풀면 열려요`}</span></button></div></section>`; }).join('');
  $('snd').innerHTML = spk(!G.mute);
}
$('env').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!opened(P.find(p => p.id === b.dataset.p))) return sfx('no'); go(b.dataset.p); });
$('letter').onclick = letter; $('notes').onclick = notes;
$('snd').onclick = () => { G.mute = !G.mute; setSound(!G.mute); save(); $('snd').innerHTML = spk(!G.mute); sfx('tap'); };

// ---- 주소 뒤 #이름으로 퍼즐을 연다. 뒤로 가기도 된다 ----
addEventListener('resize', () => { if (!$('home').hidden) home(); });
const go = id => { sfx('open'); if (location.hash === '#' + id) route(); else location.hash = id; };
const out = () => { if (location.hash) location.hash = 'home'; else route(); };
addEventListener('hashchange', route);
let was = 0; addEventListener('scroll', () => { if (!$('home').hidden) was = scrollY; }, { passive: true });
function route() { shut(); const p = P.find(q => '#' + q.id === location.hash); if (p && opened(p)) play(p); else { stop(); $('play').hidden = true; $('home').hidden = false; home(); if (was) scrollTo(0, was); } }

// ---- 표정과 조각 효과 ----
let calmAt; const feel = m => { $('face').innerHTML = face(now.who, m); $('face').className = m; clearTimeout(calmAt); if (m === 'no') calmAt = setTimeout(() => now && feel('calm'), 1300); };
hook.f = k => { if (!now) return; if (k === 'put') burst('dust'); if (k === 'tap') burst('tap'); if (k === 'pour') burst('splash'); if (k === 'no') { feel('no'); const b = $('board'); b.classList.remove('shake'); void b.getBoundingClientRect(); b.classList.add('shake'); } };
// ---- 퍼즐 ----
let now, S, draw, past = [], auto, saidAt;
const stop = () => { clearInterval(auto); auto = 0; now = null; };
const snap = () => JSON.stringify(S.st);
function play(p) {
  stop(); now = p; S = { st: null }; const kept = G.st[p.id];
  S.st = kept ? structuredClone(kept) : p.fresh(); past = [snap()];
  $('home').hidden = true; $('play').hidden = false;
  scrollTo(0, 0); $('play').style.background = backdrop(p.color, p.motif || '물결'); $('pname').textContent = p.name; feel('calm'); $('say').textContent = p.say; $('rule').textContent = p.text;
  $('undo').hidden = !!p.noUndo; $('ok').hidden = !p.check;
  build(); $('msg').classList.remove('on');
}
function build() { const b = $('board'); b.innerHTML = ''; b.setAttribute('class', ''); b.style.pointerEvents = ''; draw = now.mount(b, S, api); draw(); btns(); }
function btns() { $('undo').disabled = past.length < 2 || !!auto; $('redo').disabled = $('ok').disabled = $('hint').disabled = !!auto; const h = G.hint[now.id] || 0; $('hint').textContent = h ? `귀띔 ${h}/3` : '귀띔'; }
const api = {
  save() { const s = snap(); if (s === past.at(-1)) return; past.push(s); if (past.length > 200) past.splice(1, 1); G.st[now.id] = JSON.parse(s); save(); btns(); if (!now.check && now.done(S.st)) win(); },
  say(t) { const m = $('msg'); m.textContent = t; m.classList.add('on'); clearTimeout(saidAt); saidAt = setTimeout(() => m.classList.remove('on'), 2600); },
  redraw() { draw(); },
  restart() { S.st = now.fresh(); past = [snap()]; delete G.st[now.id]; save(); draw(); btns(); },
};
$('back').onclick = () => { sfx('tap'); out(); };
$('undo').onclick = () => { if (past.length < 2) return; past.pop(); S.st = JSON.parse(past.at(-1)); G.st[now.id] = JSON.parse(past.at(-1)); save(); sfx('tap'); draw(); btns(); };
$('redo').onclick = () => { sfx('open'); api.restart(); };
$('ok').onclick = () => { if (now.done(S.st)) return win(); sfx('no'); api.say(now.no?.(S.st, api) || '아직이에요'); };
$('hint').onclick = () => hints(true);

function hints(more) {
  const id = now.id; let n = G.hint[id] || 0; if (more && n === 0) n = G.hint[id] = 1; save(); btns(); sfx('open');
  sheet(`<h3>귀띔</h3><ol>${now.hints.slice(0, n).map(h => `<li>${h}</li>`).join('')}</ol><div class="row">${n < 3 ? '<button class="q" type="button" data-a="more">하나 더 보기</button>' : '<button class="q" type="button" data-a="show">풀이 보기</button>'}<button class="go" type="button" data-a="x">풀어 볼게요</button></div>`,
    { more() { G.hint[id] = Math.min(3, n + 1); hints(); }, show: watch, x: shut });
}
// 풀이를 한 수씩 보여 주고 넘어간다. 막혀서 못 나아가는 일이 없게 한다
function watch() {
  shut(); const p = now; if (!['note', 'rope', 'light'].includes(p.id)) S.st = p.fresh();
  const list = p.steps(S.st); let i = 0; $('board').style.pointerEvents = 'none'; const each = Math.min(850, 9000 / list.length);
  auto = setInterval(() => { if (now !== p) return; if (i < list.length) { S.st = structuredClone(list[i++]); draw(); sfx('put'); } else { clearInterval(auto); auto = 0; win(true); } }, each); btns();
}
function win(seen) {
  const p = now, was = G.done[p.id]; $('board').style.pointerEvents = 'none';
  G.done[p.id] = seen ? was || 'seen' : 'yes'; delete G.st[p.id]; if (seen) delete G.hint[p.id]; save(); feel('joy'); $('board').classList.add('hop'); { const q = $('board').getBoundingClientRect(); burst('spark', q.left + q.width / 2, q.top + q.height / 2); }
  setTimeout(() => { if (now !== p) return; sfx('thud'); sfx('win'); if (!seen) burst('party'); p.last ? finale(p.part) : result(p, seen); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 250 : 750);
}
function result(p, seen) {
  const mine = list(p.part), i = mine.indexOf(p), nx = [...mine.slice(i + 1), ...mine.slice(0, i), ...ALL].find(q => !G.done[q.id]), full = count(p.part) >= NEED && !G.ends[p.part];
  sheet(`<div class="big thud">${mark(seen ? '봄' : '해결')}</div><h3>${p.name}</h3><p>${p.why}</p><p class="clue">${p.clue}</p>${count(p.part) === NEED && !G.ends[p.part] ? `<p>${PART[p.part].open}.</p>` : ''}<div class="row"><button class="q" type="button" data-a="home">봉투로</button>${full ? '<button class="go" type="button" data-a="end">마지막 수수께끼</button>' : ''}${nx ? `<button class="${full ? 'q' : 'go'}" type="button" data-a="next">다음: ${nx.name}</button>` : ''}</div>`,
    { home: out, next: () => go(nx.id), end: () => go(last(p.part).id) }, true);
}

// ---- 종이 창 ----
let back;
function sheet(html, acts = {}, stay, wide) { const s = $('sheet'); if ($('veil').hidden) back = document.activeElement; s.className = wide ? 'wide' : ''; s.innerHTML = html; $('veil').hidden = false; $('veil').scrollTop = 0; s.focus({ preventScroll: true }); s.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { sfx('tap'); acts[a]?.(); } }; $('veil').dataset.stay = stay ? 1 : ''; }
function shut() { if ($('veil').hidden) return; $('veil').hidden = true; $('sheet').innerHTML = ''; back?.isConnected && back.focus?.({ preventScroll: true }); }
$('veil').onclick = e => { if (e.target === $('veil') && !$('veil').dataset.stay) shut(); };
addEventListener('keydown', e => {
  if ($('veil').hidden) return;
  if (e.key === 'Escape' && !$('veil').dataset.stay) shut();
  if (e.key === 'Tab') { const f = [...$('sheet').querySelectorAll('button')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});
function letter() {
  sfx('open'); G.met = true; save();
  sheet(`<div class="mail">${mark('물마루', '어제 아침')}<p class="hand">받는 사람\n등대 불을 끈 사람에게</p></div><p>등대는 <b>어젯밤</b>에 꺼졌어요. 그런데 소인은 <b>어제 아침</b>이에요. 불이 꺼지기도 전에 누가 이 편지를 부쳤을까요?</p><p>수수께끼를 하나 풀 때마다 단서가 하나 나와요. 아무 봉투나 열어 시작하세요.</p><div class="row"><button class="go" type="button" data-a="x">좋아요</button></div>`, { x: shut });
}
function notes() { sfx('open'); sheet(`<h3>모은 단서</h3>${parts.filter(count).map(k => `<h4>${k}부 ${PART[k].name}</h4><ul>${list(k).filter(p => G.done[p.id]).map(p => `<li>${p.clue}</li>`).join('')}</ul>`).join('')}<div class="row"><button class="go" type="button" data-a="x">닫기</button></div>`, { x: shut }); }

// ---- 끝 이야기 ----
const letterPic = (t, hot) => `<svg viewBox="80 0 440 310" preserveAspectRatio="xMidYMid meet" style="overflow:visible"><path fill="#2a5f8c" d="M-900-500h2400v1300H-900z"/><path d="M-900 100L1500-60v860H-900z" fill="#ffe27a" opacity=".32"/>${cut('M112 18h376v274H112z', '#fffbea', 9, 3)}<g fill="${C.ink}" style="font:700 27px Gaegu,cursive">${t.map((l, i) => `<text x="${i === t.length - 1 ? 400 : 142}" y="${64 + i * 41}"${i === hot ? ' fill="#d8392b"' : ''}>${l}</text>`).join('')}</g></svg>`;
const near = (h, b) => h.replace('viewBox="0 0 1600 760"', `viewBox="${b}"`).replace('xMidYMax', 'xMidYMid').replace('meet', 'slice');
function finale(k) {
  G.ends[k] = true; if (k === 1) G.end = true; save(); let i = 0; const n = Math.ceil(ALL.filter(p => G.done[p.id]).length * WINDOWS / ALL.length), wide = innerWidth > 760;
  const page = { 1: [
    [island(n, true, false, wide), '<h3>등대에 불이 들어왔어요</h3><p>반디가 빛에 편지를 비춰 읽어요. “할아버지가 불을 끄라고 했어요. 까닭은 안 알려 주셨고요.”</p>', '편지 읽기'],
    [letterPic(['반디에게', '불을 꺼 주어 고맙다.', '내가 돌아올 때까지', '절대 다시 켜지 말거라.', '', '노을'], 3), '<h3>방금 켰는데요?</h3><p>모두 창밖을 돌아봤어요.</p>', '창밖 보기'],
    [near(island(n, true, true), '0 300 620 380'), '<h3>바다가 대답했어요</h3><p>지도에 아무것도 없는 먼 바다에서, 불빛 하나가 똑같이 깜박였어요.</p><p>1부 끝</p>', '2부로', 'horn'],
  ], 2: [
    [`<svg viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice"><path fill="#10264a" d="M0 0h600v320H0z"/><path d="M0 0h600v70q-60 40-110 10-50 50-120 14-60 44-130 6-60 40-120 0-70 40-120-6z" fill="#2c4a74" stroke="#0a1730" stroke-width="4"/><ellipse cx="300" cy="190" rx="270" ry="120" fill="url(#glow)" opacity=".45"/><path d="M0 236q50-14 100 0t100 0 100 0 100 0 100 0 100 0v90H0z" fill="#2f8fae"/><path d="M180 246q0-86 110-92 90 0 126 58 26-4 34-34-30-4-32-30 28-4 40 16 18-14 40-4-4 26-34 30-4 40-44 62z" fill="#4f86bd" stroke="#17345c" stroke-width="5" stroke-linejoin="round"/><path d="M182 246q30-32 110-26 70 8 122 26z" fill="#d7eaf3"/><circle cx="236" cy="204" r="9" fill="#101a2b"/><circle cx="239" cy="200" r="3.4" fill="#fff"/><path d="M216 224q12-9 26-1" stroke="#101a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 258q50-14 100 0t100 0 100 0 100 0 100 0 100 0v70H0z" fill="#1d6f90" opacity=".85"/></svg>`, '<h3>물이 빠지자 등이 보였어요</h3><p>쿵 소리의 주인은 아기 고래였어요. 등대 불빛을 따라왔다가 동굴에 갇혔어요.</p>', '일지 다시 읽기'],
    [letterPic(['등대 일지', '해마다 이 밤, 고래가 지나간다.', '등대가 밝으면 새끼가 길을 잃는다.', '그래서 저녁 8시에 불을 끈다.', '올해는 바다에서 기다린다.', '노을'], 3), '<h3>올해는 50분 늦었어요</h3><p>먼 바다의 불빛은 노을 할아버지의 배였어요. 어미 고래 곁에서 기다리고 있어요.</p><p>2부 끝</p>', '3부로'],
  ], 3: [
    [island(n, false, true, wide, true), '<h3>아기 고래가 바다로 나갔어요</h3><p>등대는 껐고, 마을 창문도 하나씩 껐어요. 바다에는 별빛과 작은 배의 불빛만 남았어요.</p>', '새로 온 편지'],
    [letterPic(['불을 끈 사람들에게', '덕분에 둘이 만났습니다.', '내년 오늘도 불을', '꺼 주시겠습니까?', '', '노을'], 0), '<h3>이번엔 받는 사람이 많아요</h3><p>여울이는 집집마다 편지를 돌렸어요. 섬 사람 모두가 받는 사람이니까요.</p><p>끝</p>', '봉투로 돌아가기', 'win'],
  ] }[k];
  const show = () => { const [pic, t, b, snd] = page[i]; if (snd) sfx(snd); sheet(`<div class="pic">${pic}</div><div class="txt">${t}<div class="row"><button class="go" type="button" data-a="n">${b}</button></div></div>`, { n() { if (++i < page.length) show(); else { was = 0; out(); if (k < 3 && parts.includes(k + 1)) setTimeout(() => document.querySelectorAll('.part')[k]?.scrollIntoView({ behavior: 'smooth' }), 120); } } }, true, true); };
  show();
}

// ---- 시작 ----
setSound(!G.mute);
addEventListener('pointerdown', wake, { capture: true }); addEventListener('keydown', wake, { capture: true });
document.addEventListener('visibilitychange', () => document.hidden ? rest() : wake());
const start = d => { load(d); route(); if (!G.met && !location.hash) letter(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => G);
hot?.ready ? hot.ready(start) : start(hot?.data);
if (new URLSearchParams(location.search).has('test')) window.T = { P, get G() { return G; }, get S() { return S; }, get now() { return now; }, win, count, ALL, set(s) { S.st = structuredClone(s); draw(); } };
