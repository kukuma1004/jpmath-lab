const lookup = document.querySelector('#lookup');
const status = document.querySelector('#search-status');
const chapterLinks = Array.from(document.querySelectorAll('.chapter-index a'));
const chapters = Array.from(document.querySelectorAll('.subject'), section => ({
  section,
  cards: Array.from(section.querySelectorAll('.card'), card => ({
    card,
    text: [
      section.querySelector('h2').textContent,
      ...Array.from(card.querySelectorAll('h3, .lead, .clue'), node => node.textContent)
    ].join(' ').toLowerCase()
  }))
}));

function renderFormulas(container) {
  if (!window.katex) return;
  for (const formula of container.querySelectorAll('.formula')) {
    if (formula.dataset.rendered) continue;
    window.katex.render(formula.textContent, formula, { throwOnError: false, strict: false });
    formula.dataset.rendered = 'true';
  }
}

function activeFragment() {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return '';
  }
}

function updateGuide() {
  const fragment = activeFragment();
  const query = lookup.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const selected = chapters.find(({ section, cards }) =>
    section.id === fragment || cards.some(({ card }) => card.id === fragment)
  ) || chapters[0];

  let total = 0;
  for (const chapter of chapters) {
    const { section, cards } = chapter;
    const available = query.length > 0 || fragment === 'all' || chapter === selected;
    let found = 0;
    for (const { card, text } of cards) {
      card.hidden = !available || !query.every(word => text.includes(word));
      if (card.hidden) continue;
      renderFormulas(card);
      found++;
    }
    section.hidden = found === 0;
    total += found;
  }

  const current = fragment === 'all' ? '#all' : '#' + selected.section.id;
  for (const link of chapterLinks) {
    if (!query.length && link.hash === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  status.hidden = query.length === 0;
  if (query.length) {
    status.textContent = total ? `검색 결과 ${total}개` : '맞는 항목이 없어요. 짧은 단어로 다시 검색해 보세요.';
  }
}

function followFragment() {
  updateGuide();
  const fragment = activeFragment();
  const target = fragment === 'all' ? document.querySelector('#topics') : document.getElementById(fragment);
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}

lookup.addEventListener('input', () => {
  updateGuide();
  if (lookup.value.trim()) status.scrollIntoView({ block: 'start' });
});
for (const link of chapterLinks) {
  link.addEventListener('click', () => {
    lookup.value = '';
    if (link.hash === location.hash) followFragment();
  });
}
window.addEventListener('hashchange', followFragment);
document.querySelector('.chapter-jump').addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('chapter-list').scrollIntoView();
});
followFragment();

const graphSpecs = [
  { id: 'graph-f', curve: x => x ** 4 / 4 - 3 * x ** 2 / 2, range: [-2.5, 1.1], tangents: [2, -2] },
  { id: 'graph-first', curve: x => x ** 3 - 3 * x, range: [-3, 3] },
  { id: 'graph-second', curve: x => 3 * (x ** 2 - 1), range: [-4, 7], fill: true }
];

function drawGraph({ id, curve, range, tangents, fill }) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const width = 330;
  const height = 150;
  const pad = 12;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const X = x => pad + (x + 1.8) * (width - pad * 2) / 3.6;
  const Y = y => height - pad - (y - range[0]) * (height - pad * 2) / (range[1] - range[0]);

  if (fill) {
    ctx.beginPath();
    ctx.moveTo(X(-1), Y(0));
    for (let i = 0; i <= 40; i++) {
      const x = -1 + i / 20;
      ctx.lineTo(X(x), Y(curve(x)));
    }
    ctx.closePath();
    ctx.fillStyle = '#b6d9c5';
    ctx.fill();
  }

  ctx.strokeStyle = '#84998d';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(pad, Y(0));
  ctx.lineTo(width - pad, Y(0));
  ctx.stroke();
  for (const x of [-1, 1]) {
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(X(x), pad);
    ctx.lineTo(X(x), height - pad);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.strokeStyle = '#165c4b';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(X(-1.76), Y(curve(-1.76)));
  for (let i = 1; i <= 90; i++) {
    const x = -1.76 + i * 3.52 / 90;
    ctx.lineTo(X(x), Y(curve(x)));
  }
  ctx.stroke();

  ctx.strokeStyle = '#9c4b26';
  ctx.fillStyle = '#9c4b26';
  ctx.lineWidth = 2.3;
  for (const [index, x] of [-1, 1].entries()) {
    const y = curve(x);
    if (tangents) {
      const dy = tangents[index] * .33;
      ctx.beginPath();
      ctx.moveTo(X(x - .33), Y(y - dy));
      ctx.lineTo(X(x + .33), Y(y + dy));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(X(x), Y(y), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(index === 0 ? 'a' : 'b', X(x), height - 1);
  }
}

graphSpecs.forEach(drawGraph);
