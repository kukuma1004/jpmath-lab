import { MAX_POWER, MAX_SHOT_SCORE, MAX_SLOPE, MIN_SLOPE, scoreShot, type Target, type TargetAim, type TargetShot } from './course.ts';

export interface LadderStage extends Target {
  name: string;
  passPoints: number;
}

// This course is shared by every ranked attempt. Changes require a new board.
export const LADDER_STAGES: readonly LadderStage[] = [
  { name: '기초 사격', distance: 1060, height: 0, wind: 0, passPoints: 220 },
  { name: '높은 표적', distance: 1105, height: 75, wind: 0, passPoints: 300 },
  { name: '낮은 표적', distance: 1190, height: -58, wind: 0, passPoints: 390 },
  { name: '순풍', distance: 1220, height: 36, wind: 4, passPoints: 440 },
  { name: '맞바람', distance: 1310, height: 52, wind: -4, passPoints: 510 },
  { name: '돌벽 넘기', distance: 1350, height: 22, wind: 0, wall: { distance: 648, height: 163 }, passPoints: 570 },
  { name: '고지의 순풍', distance: 1420, height: 100, wind: 6, wall: { distance: 720, height: 178 }, passPoints: 620 },
  { name: '골짜기의 맞바람', distance: 1440, height: -69, wind: -5, wall: { distance: 680, height: 177 }, passPoints: 680 },
  { name: '높은 성벽', distance: 1530, height: 50, wind: 3, wall: { distance: 784, height: 237 }, passPoints: 730 },
  { name: '장거리 맞바람', distance: 1630, height: 44, wind: -5, wall: { distance: 760, height: 205 }, passPoints: 780 },
  { name: '협곡 너머', distance: 1680, height: -32, wind: -7, wall: { distance: 834, height: 225 }, passPoints: 830 },
  { name: '정밀 고각', distance: 1710, height: 104, wind: -6, wall: { distance: 882, height: 241 }, passPoints: 885 },
];

export const LADDER_RANK_BRANCH = 'warureuLadderV1';
export const LADDER_MAX_SCORE = LADDER_STAGES.length * MAX_SHOT_SCORE;
export const LADDER_RANK_FACTOR = LADDER_MAX_SCORE + 1;

export interface LadderResult {
  cleared: number;
  score: number;
  rank: number;
  shots: TargetShot[];
}

export function ladderShotValue(shot: TargetShot, stage: LadderStage): number {
  return shot.points + (shot.points >= stage.passPoints ? LADDER_RANK_FACTOR : 0);
}

export function summarizeLadder(aims: readonly TargetAim[]): LadderResult | null {
  if (!aims.length || aims.length > LADDER_STAGES.length) return null;
  const shots: TargetShot[] = [];
  let cleared = 0, score = 0;
  for (const [index, aim] of aims.entries()) {
    if (!aim || cleared !== index || aim.phase !== undefined ||
        !Number.isInteger(aim.power) || aim.power < 0 || aim.power > MAX_POWER ||
        !Number.isInteger(aim.slope) || aim.slope < MIN_SLOPE || aim.slope > MAX_SLOPE) return null;
    const stage = LADDER_STAGES[index]!;
    const shot = scoreShot(stage, aim);
    cleared += Number(shot.points >= stage.passPoints);
    score += shot.points;
    shots.push(shot);
  }
  if (cleared === shots.length && cleared < LADDER_STAGES.length) return null;
  return { cleared, score, rank: cleared * LADDER_RANK_FACTOR + score, shots };
}
