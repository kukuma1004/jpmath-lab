import type { Discipline, MatchConfig } from '../rules/types';

/** 수지: the handicap every Korean hall asks for first. Beat someone at your level and yours goes up. */
export interface Rival { suji: number; name: string; line: string; four: number; three: number; difficulty: MatchConfig['difficulty']; angleError: number; powerError: number }
export const RIVALS: Rival[] = [
  { suji: 30, name: '오늘 처음 온 신입생', line: '큐는 이렇게 잡는 거 맞아요?', four: 3, three: 1, difficulty: 'easy', angleError: .045, powerError: .16 },
  { suji: 50, name: '편의점 야간 알바', line: '교대까지 이십 분 남았어요.', four: 4, three: 1, difficulty: 'easy', angleError: .028, powerError: .12 },
  { suji: 80, name: '옆 학교 반장', line: '지는 쪽이 음료수 사기예요.', four: 5, three: 1, difficulty: 'easy', angleError: .018, powerError: .09 },
  { suji: 100, name: '동네 떡볶이집 막내', line: '백은 쳐야 어디 가서 친다고 하죠.', four: 6, three: 2, difficulty: 'normal', angleError: .013, powerError: .06 },
  { suji: 120, name: '퇴근한 체육 선생님', line: '몸 좀 풀어 볼까.', four: 7, three: 2, difficulty: 'normal', angleError: .0095, powerError: .05 },
  { suji: 150, name: '배달 끝낸 사장님', line: '짜장면은 내가 이기면 네가 사.', four: 8, three: 2, difficulty: 'normal', angleError: .007, powerError: .04 },
  { suji: 200, name: '주말마다 오는 택시 기사님', line: '길은 많아. 고르는 게 일이지.', four: 10, three: 3, difficulty: 'normal', angleError: .0048, powerError: .03 },
  { suji: 250, name: '당구장 사장님', line: '여기 벽은 내가 제일 잘 알아.', four: 12, three: 3, difficulty: 'hard', angleError: .003, powerError: .02 },
  { suji: 300, name: '은퇴한 선수', line: '천천히 치세요. 기다릴게요.', four: 15, three: 4, difficulty: 'hard', angleError: .0016, powerError: .012 },
  { suji: 500, name: '안경 쓴 전설의 할머니', line: '얘야, 불 끄고 가려고.', four: 20, three: 5, difficulty: 'expert', angleError: .0003, powerError: .005 },
];
export const CLOTHS = [
  { id: 'club', name: '클럽 블루', stars: 0, color: null, swatch: '#1f5f98' },
  { id: 'green', name: '진초록', stars: 12, color: 0x04502c, swatch: '#1d6b45' },
  { id: 'wine', name: '와인', stars: 25, color: 0x6a0f1a, swatch: '#7c2a33' },
  { id: 'plum', name: '자두', stars: 40, color: 0x3c1450, swatch: '#55356a' },
  { id: 'ink', name: '먹색', stars: 60, color: 0x1a2124, swatch: '#3a4448' },
  { id: 'brass', name: '황동', stars: 80, color: 0x7a5510, swatch: '#94733a' },
] as const;
export const clothColor = (id: string): number | null => (CLOTHS.find(x => x.id === id) ?? CLOTHS[0]).color;

export interface Save { suji: number; wins: number; losses: number; stars: Record<string, number>; best: Record<Discipline, number>; cloth: string; sound: boolean; guide: 'long' | 'short' | 'none'; sharp: boolean; calm: boolean; taught: number; discipline: Discipline }
const KEY = 'jpmath-billiards-v2';
const fresh = (): Save => ({ suji: 30, wins: 0, losses: 0, stars: {}, best: { 'four-ball': 0, 'three-cushion': 0, 'eight-ball': 0 }, cloth: 'club', sound: true, guide: 'long', sharp: true, calm: false, taught: 0, discipline: 'four-ball' });
export function readSave(raw: string | null): Save {
  const base = fresh(); let v: Partial<Save> = {}; try { v = JSON.parse(raw ?? '{}') ?? {}; } catch { /* damaged save starts over */ }
  const num = (n: unknown, d: number, max: number) => Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n as number))) : d;
  const stars: Record<string, number> = {}; for (const [k, n] of Object.entries(v.stars ?? {})) if (/^[ftp]\d+$/.test(k)) stars[k] = num(n, 0, 3);
  return { ...base, suji: RIVALS.some(r => r.suji === v.suji) ? v.suji! : 30, wins: num(v.wins, 0, 1e6), losses: num(v.losses, 0, 1e6), stars,
    best: { 'four-ball': num(v.best?.['four-ball'], 0, 9999), 'three-cushion': num(v.best?.['three-cushion'], 0, 9999), 'eight-ball': num(v.best?.['eight-ball'], 0, 9999) },
    cloth: CLOTHS.some(c => c.id === v.cloth) ? v.cloth! : 'club', sound: v.sound !== false, guide: v.guide === 'short' || v.guide === 'none' ? v.guide : 'long', sharp: v.sharp !== false,
    calm: v.calm ?? false, taught: num(v.taught, 0, 9), discipline: v.discipline === 'three-cushion' || v.discipline === 'eight-ball' ? v.discipline : 'four-ball' };
}
export const loadSave = (): Save => { try { return readSave(localStorage.getItem(KEY)); } catch { return fresh(); } };
export const writeSave = (s: Save): void => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on without saving */ } };
export const totalStars = (s: Save): number => Object.values(s.stars).reduce((a, b) => a + b, 0);
export const rivalAt = (suji: number): Rival => RIVALS.find(r => r.suji === suji) ?? RIVALS[0];
export const nextSuji = (suji: number): number => RIVALS[Math.min(RIVALS.length - 1, RIVALS.findIndex(r => r.suji === suji) + 1)].suji;
/** Three-cushion needs an opponent who at least looks for three cushions; the errors still set the level. */
export const brainFor = (r: Rival, d: Discipline): Rival['difficulty'] => d === 'three-cushion' && r.difficulty === 'easy' ? 'normal' : r.difficulty;
export const tuneFor = (r: Rival, d: Discipline) => ({ angleError: d === 'three-cushion' ? r.angleError * .5 : r.angleError, powerError: r.powerError });
export function goalFor(suji: number, d: Discipline): number { const r = rivalAt(suji); return d === 'three-cushion' ? r.three : r.four; }
/** Winning against your own level or better moves you up one step. */
export function settleMatch(s: Save, rival: number, won: boolean): { up: boolean } {
  if (won) s.wins++; else s.losses++;
  const up = won && rival >= s.suji && s.suji < 500; if (up) s.suji = nextSuji(s.suji); return { up };
}
export const starsFor = (tries: number): number => tries <= 1 ? 3 : tries <= 3 ? 2 : 1;
