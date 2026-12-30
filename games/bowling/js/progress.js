// 이 기기에 남는 기록과 공 모으기
export const BALLS = [
  { id: 'sea', name: '바다', how: '처음부터 있어요' },
  { id: 'cherry', name: '체리', how: '처음부터 있어요' },
  { id: 'lemon', name: '레몬', how: '스트라이크 한 번', got: s => s.strikes >= 1 },
  { id: 'melon', name: '수박', how: '스페어 5번', got: s => s.spares >= 5 },
  { id: 'basket', name: '농구공', how: '10프레임 120점', got: s => (s.best[10] ?? 0) >= 120 },
  { id: 'moon', name: '달', how: '스페어 도전 별 20개', got: s => starCount(s) >= 20 },
  { id: 'galaxy', name: '은하수', how: '3연속 스트라이크', got: s => s.streak >= 3 },
  { id: 'pi', name: '원주율', how: '스페어 도전 별 45개', got: s => starCount(s) >= 45 },
  { id: 'gold', name: '황금', how: '10프레임 180점', got: s => (s.best[10] ?? 0) >= 180 },
];
const KEY = 'jp-lane-21-club-v1', OLD_BEST = 'jp-lane-21-cpu-best-v1';
export const starCount = s => Object.values(s.stars).reduce((a, b) => a + b, 0);

function read(key) { try { return JSON.parse(localStorage.getItem(key)) ?? null; } catch { return null; } }
export const club = { games: 0, strikes: 0, spares: 0, streak: 0, ball: 'sea', best: {}, stars: {}, thrown: 0, wins: 0, ...(read(KEY) ?? {}) };
{ // 예전 판의 최고 점수를 이어받는다
  const old = read(OLD_BEST);
  if (old && !read(KEY)) for (const f of [4, 10]) if (Number(old[f]) > 0) club.best[f] = Number(old[f]);
}
export const has = id => { const b = BALLS.find(x => x.id === id); return Boolean(b) && (!b.got || b.got(club)); };
if (!has(club.ball)) club.ball = 'sea';
export function save() { try { localStorage.setItem(KEY, JSON.stringify(club)); } catch { /* 저장이 막혀도 된다 */ } }
// 바꾸는 일을 하고, 새로 열린 공을 돌려준다
export function earn(change) {
  const before = new Set(BALLS.filter(b => has(b.id)).map(b => b.id));
  change(club);
  save();
  return BALLS.filter(b => has(b.id) && !before.has(b.id));
}
