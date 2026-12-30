// 색종이를 오려 붙인 그림. 빛은 왼쪽 위에서 온다.
export const C = { sea: '#0f3d42', deep: '#0a2a2f', fog: '#cfe6de', paper: '#f1f7f1', ink: '#16343a', coral: '#f0553c', lamp: '#ffe27a', mint: '#8fd0b5', sky: '#8cc3dc', lilac: '#b9a4d8', pink: '#f4a9a0', moss: '#5f8f5a' };
// 색 셈
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dark = (h, t = .52) => mix(h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h.slice(0, 7), '#101a2b', t);
// 물건 하나: 바닥 그림자 둘 + 색 + 빛과 그늘 + 테두리
export const cut = (d, f, o = 4, s = 2.6) => { const flat = f[0] !== '#'; return (o ? `<path class="s2" d="${d}" transform="translate(${o * 1.1} ${o * 2.1})" fill="#04121c" opacity=".16"/><path class="s1" d="${d}" transform="translate(${o * .5} ${o})" fill="#04121c" opacity=".34"/>` : '') + `<path d="${d}" fill="${f}"/>` + (flat ? '' : `<path d="${d}" fill="url(#${rgb((f + 'ffffff').slice(0, 7)).reduce((a, v) => a + v) > 690 ? 'shadeL' : 'shade'})"${s ? ` stroke="${dark(f)}" stroke-width="${s}" stroke-linejoin="round"` : ''}/>`); };
export const el = (x, y, rx, ry, f, o = 3, s = 2.6) => cut(`M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`, f, o, s);
export const shine = (x, y, w, h, r = 0, o = .55) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity="${o}"/>`;
export const DEFS = `<linearGradient id="shadeL" x1=".15" y1="0" x2=".6" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8a4a18" stop-opacity=".2"/></linearGradient><linearGradient id="shade" x1=".15" y1="0" x2=".6" y2="1"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".62" stop-color="#4a1038" stop-opacity=".02"/><stop offset="1" stop-color="#4a1038" stop-opacity=".32"/></linearGradient>
<radialGradient id="ball" cx=".35" cy=".28" r=".85"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".65" stop-color="#0a1024" stop-opacity=".04"/><stop offset="1" stop-color="#0a1024" stop-opacity=".45"/></radialGradient>
<radialGradient id="glow"><stop stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd860" stop-opacity=".45"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0"/></radialGradient>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbe7a4"/><stop offset=".3" stop-color="#d9a441"/><stop offset=".55" stop-color="#f0cc72"/><stop offset="1" stop-color="#935f18"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#cdefff" stop-opacity=".22"/><stop offset="1" stop-color="#8fd0ea" stop-opacity=".4"/></linearGradient>`;
export const ball = (x, y, r, f, o = 4) => `${o ? `<ellipse class="s1" cx="${x + r * .12}" cy="${y + o + r * .1}" rx="${r}" ry="${r * .96}" fill="#04121c" opacity=".34"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ball)" stroke="${f[0] === '#' ? dark(f) : '#5a3a10'}" stroke-width="2.4"/>`;
let MOOD = 'calm';
const eye = (x, y, s = 1) => { s *= 1.28; if (MOOD === 'joy') return `<path d="M${x - 6 * s} ${y + 2 * s}q${6 * s}-${9 * s} ${12 * s} 0" fill="none" stroke="${C.ink}" stroke-width="${3.4 * s}" stroke-linecap="round"/>`; const k = x < 100 ? 1 : -1; if (MOOD === 'no') return `<path d="M${x - 5 * s * k} ${y - 5 * s}L${x + 4 * s * k} ${y}L${x - 5 * s * k} ${y + 5 * s}" fill="none" stroke="${C.ink}" stroke-width="${3.2 * s}" stroke-linecap="round" stroke-linejoin="round"/>`; return `<g class="bl" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${4.9 * s}" ry="${6.6 * s}" fill="${C.ink}"/><circle cx="${x + 1.5 * s}" cy="${y - 2.6 * s}" r="${2 * s}" fill="#fff"/><circle cx="${x - 1.8 * s}" cy="${y + 2.6 * s}" r="${1 * s}" fill="#fff" opacity=".8"/></g>`; };
const mouth = (x, y, w = 9) => MOOD === 'joy' ? `<path d="M${x - w} ${y - 1}q${w} ${w * 1.9} ${w * 2} 0z" fill="#8c2434" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M${x - w} ${y}${MOOD === 'no' ? `q${w / 2}-5 ${w} 0t${w} 0` : `q${w} ${w * .9} ${w * 2} 0`}" fill="none" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/>`;
const line = (d, w = 4, c = C.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cheek = (x, y, c = '#f0553c55') => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${c}"/>`;

// 인물 여섯 (200x200, 가슴 위)
export const WHO = {
  여울: () => `${cut('M20 205C24 160 54 140 100 140s76 20 80 65z', C.coral)}
    ${cut('M100 14C60 26 38 66 42 112c3 32 26 48 58 48s55-16 58-48C162 66 140 26 100 14z', C.coral, 5)}
    <path d="M100 14C60 26 38 66 42 112c1 9 3 17 7 23C52 90 66 44 100 14z" fill="#ff7a5e"/>
    ${cut('M57 100c0-32 18-48 43-48s43 16 43 48-20 48-43 48-43-16-43-48z', '#f7cdb0', 2)}
    <path d="M57 100c-2-34 18-50 43-50s45 16 43 50c-8-14-14-20-18-30-14 10-40 12-52 8-4 8-10 12-16 22z" fill="#2c3540"/>
    ${eye(83, 106)}${eye(118, 106)}${line('M76 91q7-5 13-1M112 90q7-4 13 1', 3)}${mouth(101, 126)}${cheek(72, 121)}${cheek(129, 121)}
    ${cut('M58 150q42 22 84 0l6 18q-48 22-96 0z', '#2d8c86', 2)}<path d="M30 205l34-44 10 6-26 38z" fill="${C.lamp}"/>`,
  덕배: () => `${cut('M4 205C10 156 48 138 100 138s90 18 96 67z', '#3f6b52')}${line('M30 176l16 10 16-10 16 10 16-10 16 10 16-10 16 10 16-10 16 10', 5, '#8fb98f')}
    ${cut('M52 92c0-34 20-50 48-50s48 16 48 50v24H52z', '#e2a583', 2)}
    ${cut('M44 100c10 8 20 10 28 6 14-8 42-8 56 0 8 4 18 2 28-6 6 46-18 84-56 84S38 146 44 100z', '#c9d2cf', 4)}
    <path d="M44 100c10 8 20 10 28 6-6 26 0 58 18 76C56 178 39 142 44 100z" fill="#e4ebe8"/>
    ${cut('M46 70C48 34 70 18 100 18s52 16 54 52q-54-16-108 0z', '#e8862e', 4)}${cut('M42 68q58-20 116 0l2 14q-60-18-120 0z', '#c96a1c', 2)}<circle cx="100" cy="16" r="10" fill="#f6b46a"/>
    ${eye(80, 94)}${eye(120, 94)}${line('M68 84q10-7 20-1M112 83q10-6 20 1', 5, '#a9b5b1')}${cut('M100 94q14 12 8 20-8 6-16 0-4-8 8-20z', '#d08765', 1)}${mouth(100, 131, 11)}`,
  은초: () => `${cut('M26 205C30 164 58 146 100 146s70 18 74 59z', '#7d5a9c')}<path d="M100 146l-22 59h44z" fill="${C.paper}"/><circle cx="100" cy="176" r="6" fill="${C.lamp}"/>
    ${cut('M78 40a24 22 0 1 1 44 0z', '#dfe6ea', 3)}${line('M64 18l70 26M122 12l-34 38', 5, C.coral)}
    ${cut('M46 104c-4-44 22-66 54-66s58 22 54 66c-2 12-8 18-12 20H58c-4-2-10-8-12-20z', '#dfe6ea', 4)}
    ${cut('M58 104c0-26 18-40 42-40s42 14 42 40-18 48-42 48-42-22-42-48z', '#f0c4a4', 2)}<path d="M58 100c4-26 22-38 42-38s38 12 42 38c-20-6-30-14-42-28-12 14-22 22-42 28z" fill="#eef3f5"/>
    ${eye(80, 108, .9)}${eye(120, 108, .9)}<g fill="#ffffff44" stroke="#c79a2c" stroke-width="4"><circle cx="80" cy="107" r="17"/><circle cx="120" cy="107" r="17"/></g>${line('M97 106q3-3 6 0', 3.5, '#c79a2c')}
    ${mouth(100, 134, 10)}${line('M66 128l-5 4M134 128l5 4', 2.5, '#b98468')}`,
  보름: () => `${cut('M14 205C18 160 50 142 100 142s82 18 86 63z', '#f7e3b0')}${cut('M62 148h76l8 57H54z', '#ffffff', 2)}
    ${cut('M42 104c0-38 24-60 58-60s58 22 58 60-26 54-58 54-58-16-58-54z', '#f9cfae', 4)}
    <path d="M42 104c0-38 24-60 58-60-26 12-44 40-40 92-12-8-18-18-18-32z" fill="#ffdfc6"/>
    ${cut('M38 84C40 40 66 22 100 22s60 18 62 62q-18-24-62-24T38 84z', '#e46f8a', 4)}${cut('M150 60q26-8 30 8-12 12-28 6zM152 72q20 10 16 26-14-2-22-20z', '#e46f8a', 2)}
    <g fill="#fff"><circle cx="70" cy="46" r="5"/><circle cx="100" cy="38" r="5"/><circle cx="130" cy="46" r="5"/></g>
    <path d="M52 84q8-14 24-18l-14 24zM148 84q-8-14-24-18l14 24z" fill="#8a4b2d"/>
    ${eye(80, 106)}${eye(120, 106)}${line('M72 90q8-5 14 0M114 90q8-5 14 0', 3)}${mouth(100, 128, 10)}${cheek(64, 122, '#f0553c66')}${cheek(136, 122, '#f0553c66')}<path d="M130 134l12-4 2 8z" fill="#fff"/>`,
  무진: () => `${cut('M28 205C32 164 60 150 100 150s68 14 72 55z', '#b9862f')}<path d="M62 158l12 47h52l12-47-14-4-8 30H84l-8-30z" fill="#4c6f7f"/>
    ${cut('M62 84c0-34 14-54 38-54s38 20 38 54v36c0 26-16 42-38 42s-38-16-38-42z', '#d9a27c', 4)}
    <path d="M62 84c0-34 14-54 38-54-18 20-24 60-20 122-12-8-18-20-18-32z" fill="#e9b793"/>
    ${cut('M56 66c0-34 18-50 44-50s44 16 44 50q-44-14-88 0z', '#2f4a57', 4)}<path d="M50 64q50-16 100 0v10q-50-14-100 0z" fill="#223843"/>${el(100, 44, 14, 14, '#eaf4f2', 2)}<circle cx="100" cy="44" r="8" fill="${C.lamp}"/>
    ${eye(83, 92)}${eye(117, 92)}${line('M74 80l16 3M126 80l-16 3', 4)}${cut('M100 92q10 18 5 26h-12q0-10 7-26z', '#c4835c', 1)}
    ${cut('M100 122c-12-6-30-2-46 16 20 0 38 2 46-6 8 8 26 6 46 6-16-18-34-22-46-16z', '#3a2a24', 2)}${mouth(100, 146, 8)}<path d="M126 108l10 5-8 4z" fill="#3a2a24aa"/>`,
  반디: () => `${cut('M36 205C38 168 62 152 100 152s62 16 64 53z', '#56a892')}<g fill="#f1f7f1aa"><circle cx="70" cy="184" r="6"/><circle cx="98" cy="172" r="6"/><circle cx="128" cy="188" r="6"/></g>
    ${cut('M62 60q-26-26-10-40 18 2 26 30zM138 60q26-26 10-40-18 2-26 30z', '#6b3f2a', 3)}
    ${cut('M48 104c-4-42 20-64 52-64s56 22 52 64z', '#6b3f2a', 4)}
    ${cut('M52 104c0-30 20-46 48-46s48 16 48 46-22 52-48 52-48-22-48-52z', '#f9d3b4', 2)}<path d="M50 98c4-30 24-44 50-44s46 14 50 44c-16-6-22-14-26-22-10 12-18 14-28 14-18 0-32 0-46 8z" fill="#7d4b32"/>
    ${eye(80, 112, 1.1)}${eye(120, 112, 1.1)}${line('M70 95q8-7 16-3M114 92q8-4 16 3', 3)}${mouth(100, 134, 9)}${cheek(66, 128)}${cheek(134, 128)}`,
  끼루: () => `${cut('M40 205C30 130 50 60 104 56s72 60 62 149z', '#f6faf8', 5)}<path d="M40 205C34 150 42 104 62 80c-4 50 6 90 30 125z" fill="#9fb4ba"/>
    ${eye(92, 96, 1.3)}${eye(132, 96, 1.3)}${line('M80 80l18 3M144 80l-14 3', 4)}${cut('M100 106q14-8 28 0 8 14-14 34-22-20-14-34z', '#f7b733', 2)}<path d="M103 117q12 5 24-1" stroke="#a96f0c" stroke-width="3" fill="none"/>
    ${cut('M62 66q46-36 94-4l4-16q-46-36-96 2z', C.coral, 3)}<rect x="100" y="34" width="20" height="14" fill="#fff"/><path d="M100 34l10 8 10-8" fill="none" stroke="${C.coral}" stroke-width="2.5"/>`,
};
export const face = (n, m = 'calm') => { MOOD = m; const s = `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="br">${WHO[n]()}</g>${m === 'no' ? '<path d="M160 50q12 18 0 24t0-24z" fill="#cdf0ff" stroke="#3f86a8" stroke-width="3"/>' : ''}</svg>`; MOOD = 'calm'; return s; };

// 소인
export const mark = (a, b) => `<svg class="pmk" viewBox="0 0 120 84" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="42" cy="42" r="37"/><circle cx="42" cy="42" r="28" stroke-width="2"/><path d="M80 24q10-7 19 0t19 0M82 36q9-6 18 0t18 0M82 48q9-6 18 0t18 0M80 60q10-7 19 0t19 0"/></g><text x="42" y="${b ? 40 : 49}" text-anchor="middle" font-family="Hahmlet,serif" font-weight="800" font-size="${b ? 17 : 20}" fill="currentColor">${a}</text>${b ? `<text x="42" y="57" text-anchor="middle" font-family="Hahmlet,serif" font-weight="800" font-size="13" fill="currentColor">${b}</text>` : ''}</svg>`;
export const flap = '<svg class="b" viewBox="0 0 142 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100L58 48h26l58 52z" fill="#00000012"/><path d="M0 0l71 58L142 0z" fill="#ffffff38"/><path d="M0 0l71 58L142 0" fill="none" stroke="#00000022" stroke-width="1"/></svg>';

// 우표 그림 (48x56)
const I = {
  note: `<path d="M8 10l14 3 3 8-4 9-13 1zM27 13l13-4v20l-12 2-3-7zM9 35l12-1 6 3-1 11-17 1zM30 35l10-2v15l-12 1z" fill="${C.coral}"/>`,
  rope: `<path d="M8 14C30 8 38 26 22 30S10 44 40 44M40 14C20 10 8 22 24 28s16 14-14 18" fill="none" stroke="#c98a2f" stroke-width="5"/><circle cx="8" cy="14" r="5" fill="${C.sea}"/><circle cx="40" cy="14" r="5" fill="${C.sea}"/>`,
  clock: `<circle cx="24" cy="28" r="18" fill="#7d5a9c"/><circle cx="24" cy="28" r="13" fill="#fff"/><path d="M24 28V18M24 28l-7-4" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>`,
  tray: `<g stroke="#e8862e" stroke-width="4.5" stroke-linecap="round"><path d="M8 14h12M28 14h12M8 16v11M20 16v11M8 29h12M22 29h12M34 31v12M22 31v12M22 45h12"/></g>`,
  road: `<path d="M9 14L38 18 12 34 38 46 24 26" fill="none" stroke="${C.coral}" stroke-width="4"/><g fill="${C.sea}"><circle cx="9" cy="14" r="5"/><circle cx="38" cy="18" r="5"/><circle cx="12" cy="34" r="5"/><circle cx="38" cy="46" r="5"/></g>`,
  scale: `<path d="M24 12v32M12 46h24M8 22l32-6" stroke="#4c6f7f" stroke-width="4"/><path d="M2 26h14l-3 8H5zM33 20h14l-3 8h-8z" fill="${C.coral}"/>`,
  lock: `<path d="M14 26V18a10 10 0 0 1 20 0v8" fill="none" stroke="#4c6f7f" stroke-width="5"/><rect x="8" y="25" width="32" height="22" rx="3" fill="#c79a2c"/><circle cx="24" cy="35" r="4" fill="${C.ink}"/>`,
  boat: `<path d="M6 34h36l-7 11H13z" fill="${C.coral}"/><path d="M23 8v23H9z" fill="${C.sky}"/><path d="M26 13v18h12z" fill="${C.sea}"/>`,
  jug: `<path d="M10 14h14l3 6v26H7V20z" fill="${C.mint}"/><path d="M7 32h20v14H7z" fill="#c98a2f"/><path d="M31 28h10v18H31z" fill="${C.mint}"/><path d="M31 38h10v8H31z" fill="#c98a2f"/>`,
  fold: `<path d="M8 10h32v24L28 46H8z" fill="${C.sky}"/><path d="M40 34L28 46V34z" fill="${C.sea}"/><g fill="#fff"><circle cx="17" cy="20" r="3.5"/><circle cx="30" cy="20" r="3.5"/><circle cx="17" cy="34" r="3.5"/></g>`,
  crate: `<rect x="6" y="12" width="20" height="20" fill="${C.coral}"/><rect x="28" y="12" width="13" height="20" fill="#c98a2f"/><rect x="6" y="34" width="13" height="13" fill="${C.mint}"/><rect x="21" y="34" width="20" height="13" fill="#4c6f7f"/>`,
  talk: `<path d="M6 10h25v17H18l-7 7v-7H6z" fill="${C.lilac}"/><path d="M18 32h24v13h-5v6l-6-6H18z" fill="${C.coral}"/>`,
};
Object.assign(I, {
  glyph: `<path d="M6 18q18-14 36 0 4 18-2 28-16 6-32 0-6-14-2-28z" fill="#c9a26a"/><circle cx="17" cy="31" r="6" fill="none" stroke-width="3"/><path d="M28 27l8 8M36 27l-8 8" stroke-width="3"/>`,
  dice: `<path d="M24 6l16 9-16 9-16-9z" fill="#fff"/><path d="M8 15l16 9v24L8 39z" fill="#ffe3c0"/><path d="M40 15l-16 9v24l16-9z" fill="#e0b98a"/><path d="M8 27l16 9 16-9" fill="none"/><circle cx="24" cy="15" r="3" fill="#ef4b3a"/><circle cx="13" cy="24" r="2"/><circle cx="19" cy="42" r="2"/><circle cx="33" cy="30" r="2"/>`,
  label: `<rect x="7" y="24" width="34" height="22" rx="3" fill="#d98a4a"/><path d="M7 24q17-16 34 0z" fill="#b5673a"/><rect x="13" y="30" width="22" height="10" rx="2" fill="#fff"/><path d="M19 35h10" stroke="#ef4b3a" stroke-width="3"/>`,
  diff: `<rect x="5" y="8" width="38" height="18" rx="2" fill="#8cc3dc"/><rect x="5" y="30" width="38" height="18" rx="2" fill="#8cc3dc"/><path d="M12 22h12l-3 4h-6zM12 44h12l-3 4h-6z" fill="#ef4b3a"/><circle cx="34" cy="17" r="5" fill="#ffd55c"/><circle cx="34" cy="39" r="8" fill="none" stroke="#ef4b3a" stroke-width="3"/>`,
  hop: `<ellipse cx="14" cy="42" rx="10" ry="7" fill="#a9b4c2"/><ellipse cx="33" cy="30" rx="10" ry="7" fill="#a9b4c2"/><ellipse cx="17" cy="16" rx="10" ry="7" fill="#ffd55c"/><path d="M14 36q10-16 18-10M32 22q-4-12-12-10" fill="none" stroke="#ef4b3a" stroke-width="3"/>`,
  mobile: `<path d="M24 5v9M6 14h36M10 14v12M36 14v8M28 22h16M30 22v14M42 22v8" fill="none" stroke-width="2.6"/><ellipse cx="10" cy="33" rx="7" ry="5" fill="#ef4b3a"/><ellipse cx="29" cy="42" rx="7" ry="5" fill="#8cc3dc"/><ellipse cx="42" cy="34" rx="5" ry="4" fill="#ffd55c"/>`,
  pack: `<rect x="6" y="17" width="36" height="30" rx="4" fill="#b5673a"/><path d="M17 17v-6h14v6" fill="none" stroke-width="3"/><path d="M11 22h13v9H11z" fill="#ef6a4a"/><path d="M26 22h11v18h-6v-9h-5z" fill="#4fa3c8"/><path d="M11 33h13v8H11z" fill="#f0b03a"/>`,
  roll: `<rect x="9" y="17" width="28" height="28" rx="3" fill="#c98a50"/><rect x="15" y="23" width="16" height="16" fill="#ef4b3a"/><path d="M12 11q12-8 24 0l4-4v11H29l4-4q-9-5-18 0z" fill="#ffd55c"/>`,
  lamps: `<rect x="5" y="8" width="38" height="40" rx="3" fill="#a5566a"/><path d="M10 13h12v13H10zM26 31h12v13H26z" fill="#ffe27a"/><path d="M26 13h12v13H26zM10 31h12v13H10z" fill="#1c3352"/>`,
  line: `<g fill="#ffd0a0"><circle cx="10" cy="23" r="6"/><circle cx="24" cy="23" r="6"/><circle cx="38" cy="23" r="6"/></g><path d="M3 45q0-15 7-15t7 15z" fill="#ef4b3a"/><path d="M17 45q0-15 7-15t7 15z" fill="#5b3f86"/><path d="M31 45q0-15 7-15t7 15z" fill="#3f8a66"/>`,
  wire: `<path d="M9 14h28v14H13v16h24" fill="none" stroke="#5a3208" stroke-width="7"/><path d="M9 14h28v14H13v16h24" fill="none" stroke="#ffd55c" stroke-width="4"/><circle cx="9" cy="14" r="6" fill="#ef4b3a"/><circle cx="38" cy="44" r="6" fill="#ef4b3a"/>`,
  cake: `<circle cx="24" cy="28" r="19" fill="#fff3e6"/><path d="M8 18l32 18M12 42L34 12M5 32l38-8" stroke="#c9783a" stroke-width="2.6"/><circle cx="23" cy="28" r="4" fill="#ee2f45"/><circle cx="13" cy="27" r="3.4" fill="#ee2f45"/><circle cx="33" cy="22" r="3.4" fill="#ee2f45"/><circle cx="27" cy="39" r="3.4" fill="#ee2f45"/>`,
  pipe: `<path d="M4 16h22v24h18" fill="none" stroke-width="13"/><path d="M4 16h22v24h18" fill="none" stroke="#5ab8ff" stroke-width="9"/><path d="M4 14h22" stroke="#fff" stroke-width="2.4"/>`,
  nono: `<rect x="5" y="9" width="38" height="38" fill="#fff"/><path d="M5 30h9v9h20v-9h9v9h-9v8H14v-8H5z" fill="#2f6fa8"/><path d="M14 9v38M24 9v38M34 9v38M5 18h38M5 28h38M5 38h38" stroke-width="1"/>`,
  glass: `<rect x="5" y="9" width="24" height="24" fill="#d8485f" opacity=".8"/><rect x="12" y="16" width="24" height="24" fill="#2f8fc8" opacity=".7"/><rect x="19" y="23" width="24" height="24" fill="#ffc53a" opacity=".75"/><path d="M24 24l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#fff"/>`,
  gear: `<circle cx="18" cy="22" r="12" fill="#c98a50" stroke-dasharray="4 3" stroke-width="5"/><circle cx="18" cy="22" r="5" fill="#ffd55c"/><circle cx="35" cy="39" r="9" fill="#7fb0c8" stroke-dasharray="4 3" stroke-width="4"/><circle cx="35" cy="39" r="3.4" fill="#ffd55c"/>`,
  sand: `<path d="M11 10h26M11 47h26" stroke="#8a4a24" stroke-width="5"/><path d="M14 12h20q0 11-8 16 8 5 8 17H14q0-12 8-17-8-5-8-16z" fill="#dff4fb"/><path d="M17 17h14l-7 9zM17 43q7-9 14 0z" fill="#f5b942"/>`,
  flip: `<g fill="#f59ab2"><circle cx="24" cy="14" r="5"/><circle cx="18" cy="24" r="5"/><circle cx="30" cy="24" r="5"/><circle cx="12" cy="34" r="5"/><circle cx="24" cy="34" r="5"/><circle cx="36" cy="34" r="5"/></g><path d="M24 40v10M19 46l5 5 5-5" fill="none" stroke="#ef4b3a" stroke-width="3"/>`,
  field: `<path d="M5 9h22v14H5z" fill="#ef6a4a"/><path d="M27 9h16v26H27z" fill="#4fa3c8"/><path d="M5 23h22v24H5z" fill="#f0b03a"/><path d="M27 35h16v12H27z" fill="#7fc08a"/><path d="M12 9v38M20 9v38M35 9v38M5 16h38M5 29h38M5 41h38" stroke-width=".8" opacity=".5"/>`,
  beam: `<path d="M24 28L4 10M24 28L44 10M24 28v24" stroke="#ffe27a" stroke-width="5"/><path d="M17 20h14v18H17z" fill="#ffe98f"/><path d="M14 20h20l-6-8h-8zM14 38h20v5H14z" fill="#ef4b3a"/>`,
  shell: `<path d="M8 30h32M24 18v26M14 45h20" stroke="#8a5a10" stroke-width="3.4"/><path d="M13 12l2 5 5 1-4 3 1 6-4-3-5 3 1-6-4-3 6-1z" fill="#ef7a5a"/><path d="M36 28q-9-4-7-10 7-7 14 0 2 6-7 10z" fill="#b8a4e0"/>`,
  bridge: `<path d="M12 16h24v26M12 16v26" fill="none" stroke="#8a4a24" stroke-width="6"/><circle cx="12" cy="16" r="8" fill="#6cbf6a"/><circle cx="36" cy="16" r="8" fill="#6cbf6a"/><circle cx="36" cy="43" r="8" fill="#6cbf6a"/><circle cx="12" cy="43" r="8" fill="#6cbf6a"/>`,
  night: `<rect x="4" y="8" width="40" height="40" rx="3" fill="#24407e"/><path d="M4 38q20-14 40 0v5q-20-14-40 0z" fill="#c98a50"/><circle cx="24" cy="20" r="9" fill="#ffe27a" stroke="none" opacity=".6"/><path d="M20 15h8v10h-8z" fill="#ffe98f"/><path d="M18 15h12l-3-4h-6z" fill="#ef4b3a"/>`,
  sum: `<g fill="none" stroke-linecap="round"><path d="M8 14h11v28H8M10 28h9M25 28h14M32 20v16" stroke="#8a4a24" stroke-width="6"/><path d="M8 14h11v28H8M10 28h9M25 28h14M32 20v16" stroke="#ffd9a0" stroke-width="3.4"/></g><circle cx="32" cy="20" r="3" fill="#ef4b3a"/>`,
  star: `<path d="M24 12L8 42h32z" fill="none" stroke="#5b4a9c" stroke-width="3"/><g fill="#ffd84a"><circle cx="24" cy="12" r="6"/><circle cx="8" cy="42" r="6"/><circle cx="40" cy="42" r="6"/><circle cx="16" cy="27" r="5"/><circle cx="32" cy="27" r="5"/><circle cx="24" cy="42" r="5"/></g>`,
  swap: `<path d="M4 26h17l-4 8H8z" fill="#ef4b3a"/><path d="M12 25V11l8 12z" fill="#fff"/><path d="M27 26h17l-4 8h-9z" fill="#3f86d0"/><path d="M36 25V11l-8 12z" fill="#fff"/><path d="M12 45h22M29 40l6 5-6 5M18 40l-6 5 6 5" fill="none" stroke="#5a3218" stroke-width="3"/>`,
  whale: `<path d="M5 36q0-18 20-18 13 0 16 12 5-1 5-7 0 14-8 17-3 7-13 7H15q-10 0-10-11z" fill="#5f9ad0"/><path d="M6 38q14-6 30 2-4 7-12 7h-9q-8 0-9-9z" fill="#e2f0f6"/><circle cx="14" cy="32" r="2.4" fill="#101a2b"/><path d="M22 16q-1-7-6-8M22 16q1-7 6-8" fill="none" stroke="#5ab8ff" stroke-width="3"/>`,
});
I.light = `<path d="M16 48l4-30h8l4 30z" fill="#fff"/><path d="M18 36h12l1 6H17zM19 24h10l1 5H18z" fill="${C.coral}"/><circle cx="24" cy="13" r="6" fill="#ffc53a"/><path d="M31 12l12-5v13zM17 12L5 7v13z" fill="#ffe27a"/>`;
export const icon = k => `<svg viewBox="0 0 48 56" aria-hidden="true"><g stroke="#1c2c44" stroke-width="1.5" stroke-linejoin="round" class="ic">${I[k] || ''}</g></svg>`;

// 섬 그림. n = 켜진 창문 수, lit = 등대 빛, far = 먼 불빛, wh = 고래
const HS = [[505, 470, 82, 96, '#7fb4cf', '#5b3f86', 2, 2], [598, 430, 66, 112, '#e8896b', '#8d3140', 1, 3], [676, 404, 96, 134, '#f0d792', '#d2452f', 2, 3], [786, 440, 82, 106, '#9fd0b4', '#2f6283', 2, 2], [872, 484, 66, 72, '#f2a7b4', '#6a3d7c', 1, 1], [462, 566, 72, 82, '#f4b85e', '#a83a2a', 2, 2], [548, 556, 84, 92, '#cda6dc', '#40407c', 2, 2], [648, 548, 74, 100, '#8ccbd6', '#a5432e', 1, 2], [736, 556, 92, 92, '#ef9c84', '#22615c', 2, 2], [842, 568, 74, 80, '#e9d58a', '#734a8c', 2, 1]];
const WIN = HS.flatMap(([x, y, w, h, , , cx, cy]) => [...Array(cx * cy)].map((_, i) => [x + w * (cx > 1 ? .28 + .44 * (i % cx) : .5), y + 22 + (i / cx | 0) * (h - 30) / cy])).map((p, i) => [p, (i * 17) % 41]).sort((a, b) => a[1] - b[1]).map(p => p[0]);
export const WINDOWS = WIN.length;
export function island(n = 0, lit = false, far = false, wide = false, wh = false) {
  const house = ([x, y, w, h, c, r], i) => `${cut(`M${x} ${y}h${w}v${h}h${-w}z`, c, 5, 3)}<path d="M${x + w * .74} ${y + 1}h${w * .26 - 1}v${h - 2}h${-w * .26 + 1}z" fill="#0b1630" opacity=".2"/><path d="M${x + 7} ${y + h * .55}h10M${x + 12} ${y + h * .62}h8M${x + 6} ${y + h - 14}h9" stroke="${dark(c, .3)}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>${i % 2 ? `${cut(`M${x + w * .7} ${y - 44}h13v26h-13z`, '#b8a59a', 0, 2.4)}<g class="smk"><circle cx="${x + w * .7 + 7}" cy="${y - 54}" r="6" fill="#fff" opacity=".5"/><circle cx="${x + w * .7 + 14}" cy="${y - 68}" r="9" fill="#fff" opacity=".3"/></g>` : ''}${cut(i % 3 ? `M${x - 11} ${y + 4}L${x + w / 2} ${y - 42}L${x + w + 11} ${y + 4}z` : `M${x - 9} ${y + 4}l13-34h${w - 8}l13 34z`, r, 4, 3)}<path d="M${x + 6} ${y - 6}h${w - 14}M${x + 16} ${y - 17}h${w - 34}" stroke="${dark(r, .35)}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="9 7" opacity=".8"/>`;
  const win = (i) => { const [x, y] = WIN[i], on = i < n; return `${on ? `<circle class="fl" style="animation-delay:${-i * .7}s" cx="${x}" cy="${y}" r="26" fill="url(#glow)" opacity=".6"/>` : ''}<path d="M${x - 9} ${y + 11}v-16q9-11 18 0v16z" fill="${on ? '#ffe98f' : '#123240'}" stroke="${on ? '#a8641c' : '#0a1c2a'}" stroke-width="2.6"/><path d="M${x} ${y - 9}v20M${x - 9} ${y + 2}h18" stroke="${on ? '#c9822a' : '#274c5c'}" stroke-width="2"/>${on ? '' : `<path d="M${x - 6} ${y - 1}l5-6" stroke="#7fb4c4" stroke-width="1.8" opacity=".7"/>`}`; };
  const cloud = (x, y, s, o, k) => `<g class="cl" style="animation-duration:${k}s"><path transform="translate(${x} ${y}) scale(${s})" d="M0 0q-22-2-20-20 6-20 30-16 14-30 48-20 22-22 50-4 34-8 42 20 30 0 28 22-4 18-24 18z" fill="#dff3f0" opacity="${o}"/></g>`;
  const wave = (y, c, k, o, f) => { let d = `M-1700 ${y}`; for (let i = 0; i < 26; i++) d += `q50-${k} 100 0t100 0`; return `<g class="wv${f}"><path d="${d}V900H-1700z" fill="${c}" opacity="${o}"/><path d="${d}" fill="none" stroke="#c9f2ea" stroke-width="3.4" opacity=".45"/></g>`; };
  const tree = (x, y, k) => `<path d="M${x} ${y + 10}v${26 * k}" stroke="#4b3020" stroke-width="${7 * k}" stroke-linecap="round"/>${cut(`M${x - 24 * k} ${y}q-4-${26 * k} ${10 * k}-${34 * k} ${14 * k}-${26 * k} ${28 * k} 0 ${16 * k} ${10 * k} ${10 * k} ${34 * k}-${24 * k} ${18 * k}-${48 * k} 0z`, '#4fa35e', 3, 2.6)}<path d="M${x - 10 * k} ${y - 14 * k}q6-8 12-6" stroke="#b9ecab" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
  return `<svg viewBox="0 0 1600 760" preserveAspectRatio="xMidYMax ${wide ? 'meet' : 'slice'}" style="overflow:visible" aria-hidden="true">
  <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#142a5c"/><stop offset=".45" stop-color="#1f5f80"/><stop offset=".68" stop-color="#58b0a8"/><stop offset=".74" stop-color="#a9dcc0"/></linearGradient><linearGradient id="bm" x1="1" x2="0"><stop stop-color="#fff6c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5cb377"/><stop offset=".5" stop-color="#2c7d5e"/><stop offset="1" stop-color="#174f4e"/></linearGradient></defs>
  <path fill="url(#sk)" d="M-1600-300h4800v1100h-4800z"/>
  ${wide ? `<g transform="translate(660 112)"><circle r="96" fill="url(#glow)" opacity=".35"/><path d="M16-44a46 46 0 1 0 26 66 38 38 0 1 1-26-66z" fill="#fff2bf" stroke="#d9b45c" stroke-width="3"/></g>` : ''}
  <g fill="#fff">${[[120, 90], [420, 210], [520, 50], [610, 170], [700, 70], [840, 150], [1180, 60], [1290, 190], [1420, 90], [1520, 230], [70, 280], [1080, 40], [-120, 130], [-330, 60], [-520, 210], [1700, 120], [1900, 60], [2080, 220], [-760, 110], [2300, 90]].map(([x, y], i) => `<path class="tw" style="animation-delay:${-i * .6}s" d="M${x} ${y - 9}q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9z" opacity="${.5 + i % 3 * .22}"/>`).join('')}</g>
  ${cloud(60, 210, 1.5, .2, 90)}${cloud(1240, 250, 1.8, .22, 120)}${cloud(1700, 130, 1.4, .16, 110)}${cloud(-600, 260, 1.7, .16, 130)}
  ${wave(520, '#2f8f98', 9, 1, 3)}
  ${far ? `<g class="fl"><circle cx="190" cy="500" r="80" fill="url(#glow)"/><circle cx="190" cy="500" r="9" fill="#fffbe0"/></g>` : ''}
  ${lit ? `<g class="beam"><path d="M1010 150L-900 90V640z" fill="url(#bm)"/><path d="M1052 150l1900-130v380z" fill="#fff3b8" opacity=".26"/></g>` : ''}
  <path d="M330 668q30-138 160-160 60-86 180-116 110-44 210-46 50-94 150-104 100 10 140 116 84 66 106 190 24 60 84 120z" fill="#0d3a44" transform="translate(8 8)" opacity=".5"/>
  <path d="M330 668q30-138 160-160 60-86 180-116 110-44 210-46 50-94 150-104 100 10 140 116 84 66 106 190 24 60 84 120z" fill="url(#hl)" stroke="#0f3f41" stroke-width="4" stroke-linejoin="round"/>
  <path d="M1170 358q84 66 106 190 24 60 84 120h-190q-10-130-70-196-50-60-120-92 60-40 190-22z" fill="#0b2f3c" opacity=".32"/>
  <g stroke="#a5e39a" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"><path d="M420 590q4-14 0-20M428 590q2-10 8-16M560 470q4-14 0-20M568 470q2-10 8-16M930 420q4-14 0-20M938 420q2-10 8-16M1120 470q4-14 0-20M1128 470q2-10 8-16M1010 560q4-14 0-20M1018 560q2-10 8-16M1190 610q4-14 0-20M1198 610q2-10 8-16"/></g>
  ${line('M930 650q90-40 36-104t52-152', 22, '#8b6b3c')}${line('M930 650q90-40 36-104t52-152', 15, '#ecd9a0')}
  ${cut('M930 372q70-34 190 0l22 34q-120 26-236 0z', '#8f9ca6', 5, 3)}<path d="M950 392q70 12 160 0" stroke="#5a6772" stroke-width="3" fill="none"/>
  <g>${cut('M978 378l16-196h76l16 196z', '#fbfaf2', 7, 4)}<path d="M1044 184h25l15 192h-32z" fill="#2a4a70" opacity=".28"/>${cut('M990 236l4-44h76l4 44zM982 330l5-52h90l5 52z', '#ef4b3a', 0, 0)}<path d="M1044 192h26l4 44h-27zM1048 278h29l5 52h-31z" fill="#8c1530" opacity=".45"/><path d="M1000 192l-4 44M996 280l-5 48" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/>
  ${cut('M976 184h112v-14H976z', '#33496b', 4, 3)}<path d="M980 170v-16M1000 170v-16M1020 170v-16M1044 170v-16M1064 170v-16M1084 170v-16M978 154h108" stroke="#22334f" stroke-width="3.4"/>${lit ? '<circle cx="1032" cy="138" r="120" fill="url(#glow)"/>' : ''}<path d="M1000 170v-56h64v56z" fill="${lit ? '#fffbe0' : '#1c4b62'}" stroke="#22334f" stroke-width="4"/>${lit ? '' : '<path d="M1006 164l24-46" stroke="#a7d6e2" stroke-width="7" opacity=".35"/>'}<path d="M1021 114v56M1043 114v56" stroke="#22334f" stroke-width="4"/>${cut('M990 116q42-60 84 0z', '#ef4b3a', 3, 4)}${shine(1016, 100, 12, 4, -34)}<path d="M1032 86V66" stroke="#22334f" stroke-width="5"/><circle cx="1032" cy="64" r="6" fill="#ffd55c" stroke="#22334f" stroke-width="3"/>${cut('M1018 378v-32q14-18 28 0v32z', '#6b3f2a', 0, 3)}<circle cx="1040" cy="364" r="2.6" fill="#ffd55c"/></g>
  ${HS.slice(0, 5).map(house).join('')}${tree(586, 552, .9)}${tree(932, 552, 1.1)}${HS.slice(5).map((h, i) => house(h, i + 5)).join('')}
  ${WIN.map((_, i) => win(i)).join('')}
  ${tree(440, 634, .9)}${tree(636, 634, .7)}${tree(832, 636, .8)}
  <g class="gl"><path d="M0 0q14-16 26 0 12-16 26 0-14-6-26 6-12-12-26-6z" fill="#fff" stroke="#33496b" stroke-width="2.4" stroke-linejoin="round"/></g>
  ${cut('M400 652h300v16H400z', '#a8713f', 0, 3)}<path d="M424 668v60M520 668v60M616 668v60" stroke="#5e3b20" stroke-width="13" stroke-linecap="round"/><path d="M430 652v16M470 652v16M512 652v16M556 652v16M600 652v16M650 652v16" stroke="#6d4524" stroke-width="2.6"/>
  ${wh ? `<g class="bob" style="transform-origin:180px 660px"><path d="M60 676q0-86 110-92 90 0 126 58 26-4 34-34-30-4-32-30 28-4 40 16 18-14 40-4-4 26-34 30-4 40-44 62z" fill="#3d6fa3" stroke="#17345c" stroke-width="4" stroke-linejoin="round"/><path d="M62 676q30-32 110-26 70 8 122 26z" fill="#cfe4ee"/><circle cx="112" cy="634" r="7" fill="#101a2b"/><circle cx="114" cy="631" r="2.4" fill="#fff"/><path d="M98 652q12 10 26 2" stroke="#101a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M160 582q-6-34-26-40M160 582q4-36 26-42" stroke="#d6f6ff" stroke-width="7" stroke-linecap="round" fill="none"/></g>` : ''}
  ${wave(676, '#1d6f80', 10, 1, 1)}
  <g class="bob" style="transform-origin:330px 690px"><path d="M332 562v112" stroke="#6d4524" stroke-width="7" stroke-linecap="round"/>${cut('M322 660v-88q-50 34-62 82z', '#fffaf0', 3, 3)}${cut('M342 656v-72q42 28 52 68z', '#ffd55c', 3, 3)}${cut('M250 674h170q-8 40-36 44h-96q-30-4-38-44z', '#ef4b3a', 5, 3.4)}<path d="M256 684h158" stroke="#fff" stroke-width="5" opacity=".75"/></g>
  ${wave(712, '#155468', 9, 1, 2)}${wave(742, '#0f3f55', 8, 1, 1)}</svg>`;
}
export const spk = on => `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 10v6h4l6 5V5l-6 5z" fill="currentColor"/>${on ? '<path d="M18 9q3 4 0 8M21 6q6 7 0 14"/>' : '<path d="M18 10l6 6M24 10l-6 6"/>'}</svg>`;
