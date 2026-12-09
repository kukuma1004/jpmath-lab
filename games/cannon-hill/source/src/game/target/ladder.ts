import { MAX_POWER, MAX_SHOT_SCORE, MAX_SLOPE, MIN_SLOPE, scoreShot, type Target, type TargetAim, type TargetShot } from './course.ts';

export interface LadderStage extends Target {
  name: string;
  passPoints: number;
}

// This course is shared by every ranked attempt. Changes require a new board.
export const LEGACY_LADDER_STAGES: readonly LadderStage[] = [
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

export const LADDER_STAGES: readonly LadderStage[] = [
  ...LEGACY_LADDER_STAGES,
  { name: '절벽 중턱', distance: 1480, height: 118, wind: -3, wall: { distance: 740, height: 311 }, passPoints: 887 },
  { name: '바람 갈림길', distance: 1610, height: -64, wind: 5, wall: { distance: 676, height: 267 }, passPoints: 889 },
  { name: '서쪽 방벽', distance: 1575, height: 62, wind: -6, wall: { distance: 834, height: 369 }, passPoints: 891 },
  { name: '낮은 처마', distance: 1445, height: 88, wind: 3, ceiling: { distance: 693, height: 348 }, passPoints: 893 },
  { name: '쌍능선 입구', distance: 1690, height: -24, wind: -7, wall: { distance: 929, height: 390 }, passPoints: 895 },
  { name: '성 위 초소', distance: 1640, height: 126, wind: 1, wall: { distance: 803, height: 444 }, passPoints: 897 },
  { name: '구름 사이 포문', distance: 1585, height: -38, wind: 6, wall: { distance: 808, height: 255 }, ceiling: { distance: 808, height: 411 }, passPoints: 899 },
  { name: '북문 봉쇄선', distance: 1730, height: 58, wind: -8, wall: { distance: 934, height: 429 }, passPoints: 901 },
  { name: '협곡 끝 깃발', distance: 1790, height: -96, wind: -8, wall: { distance: 912, height: 490 }, passPoints: 903 },
  { name: '긴 돌계단', distance: 1745, height: 92, wind: 3, wall: { distance: 1081, height: 485 }, passPoints: 905 },
  { name: '바람받이 전망대', distance: 1820, height: 12, wind: -7, wall: { distance: 764, height: 424 }, passPoints: 907 },
  { name: '절벽 아래 통로', distance: 1670, height: -80, wind: -4, ceiling: { distance: 885, height: 321 }, passPoints: 909 },
  { name: '고원의 역풍', distance: 1780, height: 94, wind: -6, wall: { distance: 836, height: 436 }, passPoints: 911 },
  { name: '건너편 옥상', distance: 1720, height: 130, wind: 5, wall: { distance: 1083, height: 451 }, passPoints: 913 },
  { name: '하부 통과 시험', distance: 1715, height: 24, wind: 2, ceiling: { distance: 737, height: 363 }, passPoints: 915 },
  { name: '협곡 옆 좁은 창', distance: 1660, height: -31, wind: -4, wall: { distance: 896, height: 328 }, ceiling: { distance: 896, height: 472 }, passPoints: 917 },
  { name: '높은 마지막 능선', distance: 1810, height: 48, wind: -7, wall: { distance: 1031, height: 448 }, passPoints: 919 },
  { name: '폭풍 속 장거리', distance: 1840, height: -46, wind: -9, wall: { distance: 846, height: 470 }, passPoints: 921 },
  { name: '동쪽 점검창', distance: 1630, height: 45, wind: 4, wall: { distance: 847, height: 332 }, ceiling: { distance: 847, height: 479 }, passPoints: 923 },
  { name: '닫힌 고가도로', distance: 1735, height: -10, wind: -4, wall: { distance: 988, height: 350 }, ceiling: { distance: 988, height: 485 }, passPoints: 925 },
  { name: '분리된 차선', distance: 1560, height: 109, wind: -6, wall: { distance: 670, height: 292 }, ceiling: { distance: 670, height: 421 }, passPoints: 927 },
  { name: '교각 옆 순풍', distance: 1840, height: -72, wind: 7, wall: { distance: 920, height: 501 }, ceiling: { distance: 920, height: 637 }, passPoints: 929 },
  { name: '방음벽과 덮개', distance: 1685, height: 22, wind: -7, wall: { distance: 943, height: 361 }, ceiling: { distance: 943, height: 477 }, passPoints: 931 },
  { name: '철교 아래 점검구', distance: 1595, height: -50, wind: 5, wall: { distance: 606, height: 207 }, ceiling: { distance: 606, height: 334 }, passPoints: 933 },
  { name: '상부 배관 틈', distance: 1770, height: 88, wind: 1, wall: { distance: 1062, height: 454 }, ceiling: { distance: 1062, height: 576 }, passPoints: 935 },
  { name: '창고 뒤 고지', distance: 1665, height: 144, wind: -3, wall: { distance: 815, height: 416 }, ceiling: { distance: 815, height: 522 }, passPoints: 937 },
  { name: '끼인 바람길', distance: 1790, height: 12, wind: -4, wall: { distance: 984, height: 422 }, ceiling: { distance: 984, height: 526 }, passPoints: 939 },
  { name: '이중 교각 관문', distance: 1705, height: -30, wind: 6, wall: { distance: 869, height: 328 }, ceiling: { distance: 869, height: 420 }, passPoints: 941 },
  { name: '회수 모듈 정밀창', distance: 1580, height: 104, wind: -5, wall: { distance: 774, height: 335 }, ceiling: { distance: 774, height: 429 }, passPoints: 943 },
  { name: '저고도 계류 통로', distance: 1700, height: -76, wind: 5, wall: { distance: 663, height: 240 }, ceiling: { distance: 663, height: 332 }, passPoints: 945 },
  { name: '장거리 외벽 틈', distance: 1775, height: 68, wind: -5, wall: { distance: 994, height: 442 }, ceiling: { distance: 994, height: 530 }, passPoints: 947 },
  { name: '격벽 뒤의 낮은 표적', distance: 1835, height: -43, wind: -7, wall: { distance: 1101, height: 413 }, ceiling: { distance: 1101, height: 519 }, passPoints: 949 },
  { name: '고압 도킹 포트', distance: 1680, height: 138, wind: -6, wall: { distance: 873, height: 462 }, ceiling: { distance: 873, height: 544 }, passPoints: 951 },
  { name: '외곽 역풍 관문', distance: 1815, height: 25, wind: -8, wall: { distance: 798, height: 444 }, ceiling: { distance: 798, height: 529 }, passPoints: 953 },
  { name: '검은 달의 좁은 창', distance: 1595, height: -98, wind: 6, wall: { distance: 765, height: 248 }, ceiling: { distance: 765, height: 325 }, passPoints: 955 },
  { name: '정거장 외벽 포문', distance: 1740, height: 126, wind: 3, wall: { distance: 1009, height: 468 }, ceiling: { distance: 1009, height: 551 }, passPoints: 957 },
  { name: '폭풍의 마지막 틈', distance: 1780, height: 49, wind: -9, wall: { distance: 907, height: 470 }, ceiling: { distance: 907, height: 542 }, passPoints: 959 },
  { name: '최종 승급 관문', distance: 1730, height: 103, wind: -9, wall: { distance: 934, height: 442 }, ceiling: { distance: 934, height: 509 }, passPoints: 961 },
];

export const LEGACY_LADDER_RANK_BRANCH = 'warureuLadderV1';
export const LEGACY_LADDER_MAX_SCORE = LEGACY_LADDER_STAGES.length * MAX_SHOT_SCORE;
export const LEGACY_LADDER_RANK_FACTOR = LEGACY_LADDER_MAX_SCORE + 1;
export const LADDER_RANK_BRANCH = 'warureuLadderV2';
export const LADDER_SECTION_SIZE = 10;
export const PRECISE_LADDER_CHARGE_MS = 4200;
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

export function summarizeLadder(aims: readonly TargetAim[], legacy = false): LadderResult | null {
  const stages = legacy ? LEGACY_LADDER_STAGES : LADDER_STAGES;
  if (!aims.length || aims.length > stages.length) return null;
  const shots: TargetShot[] = [];
  let cleared = 0, score = 0;
  for (const [index, aim] of aims.entries()) {
    if (!aim || cleared !== index || aim.phase !== undefined ||
        !Number.isInteger(aim.power) || aim.power < 0 || aim.power > MAX_POWER ||
        !Number.isInteger(aim.slope) || aim.slope < MIN_SLOPE || aim.slope > MAX_SLOPE) return null;
    const stage = stages[index]!;
    const shot = scoreShot(stage, aim);
    cleared += Number(shot.points >= stage.passPoints);
    score += shot.points;
    shots.push(shot);
  }
  if (cleared === shots.length && cleared < stages.length) return null;
  return { cleared, score, rank: cleared * (legacy ? LEGACY_LADDER_RANK_FACTOR : LADDER_RANK_FACTOR) + score, shots };
}
