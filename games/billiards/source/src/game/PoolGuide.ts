import type { BallState } from '../physics/types';
import { groupOf, numberOf } from '../rules/events';
import type { BallGroup, MatchConfig, MatchState } from '../rules/types';

export interface PoolGuide {
  stage: 'break' | 'open' | 'group' | 'eight' | 'finished';
  targetIds: string[];
  group: BallGroup | null;
  /** Live balls in the guided group; on an open table, all ordinary object balls. */
  remaining: number;
  title: string;
  detail: string;
  requiresCall: boolean;
  autoCalledBall?: string;
}

const POCKET_LABELS: Readonly<Record<string, string>> = {
  tl: 'A', tm: 'B', tr: 'C', bl: 'D', bm: 'E', br: 'F',
};

/** Stable hole names stay valid when the table rotates for a narrow screen. */
export function getPocketLabel(id: string): string {
  return POCKET_LABELS[id] ?? '?';
}

export const POOL_COLORS = ['#f0b52d', '#2353a8', '#bf2f32', '#743d8c', '#dd742b', '#286746', '#792e39', '#101417'];

/** Same colours and band pattern as MaterialKit.poolBallTexture, without a DOM dependency. */
export function poolBallStyle(number: number): { color: string; pattern: 'solid' | 'stripe' } {
  if (!Number.isInteger(number) || number < 1 || number > 15) return { color: '#f7f0dc', pattern: 'solid' };
  return { color: POOL_COLORS[(number - 1) % 8], pattern: number > 8 ? 'stripe' : 'solid' };
}

/** Describe the next pool shot without changing the match, rules, or physics state. */
export function getPoolGuide(config: MatchConfig, state: MatchState, balls: readonly BallState[]): PoolGuide {
  const player = state.players[state.currentPlayer];
  let group = player.group;
  if (state.status === 'finished' || state.winner !== null) {
    const title = state.winner === 'draw' ? '무승부로 끝났어요'
      : state.winner !== null ? `${state.players[state.winner].name} 승리!` : '경기가 끝났어요';
    return { stage: 'finished', targetIds: [], group, remaining: 0, title,
      detail: state.message || '새 경기를 시작해 다시 도전하세요.', requiresCall: false };
  }

  // Use the rule engine's ID fallback as well as stored numbers. Never include sunk balls.
  const allBalls = Array.from(balls);
  const live = balls.filter(ball => !ball.pocketed)
    .map(ball => ({ ball, number: numberOf(ball.id, allBalls) }))
    .filter(item => item.number >= 1 && item.number <= 15)
    .sort((a, b) => a.number - b.number);
  if (state.breakShot) {
    return { stage: 'break', targetIds: live.map(item => item.ball.id), group: null,
      remaining: live.length, title: '흰 공으로 공 묶음을 깨세요',
      detail: '치는 공은 흰 공입니다. 모여 있는 공을 향해 조준하고 세게 쳐 보세요. 브레이크에서는 넣을 공이나 구멍을 미리 고르지 않아도 됩니다.',
      requiresCall: false };
  }

  const liveGroup = (candidate: BallGroup) => live.filter(item => groupOf(item.number) === candidate);
  // EightBallRules permits calling the 8 while claiming an already empty group on an open table.
  // Guide that legal winning shot and declare its ball automatically for the caller.
  if (!group) group = (['solid', 'stripe'] as const).find(candidate => liveGroup(candidate).length === 0) ?? null;
  const own = group ? liveGroup(group) : live.filter(item => groupOf(item.number) !== null);
  const practice = config.mode === 'practice';
  const requiresCall = !practice && (config.profile === 'wpa' || config.callShots);
  if (group && own.length === 0) {
    const eight = live.find(item => item.number === 8);
    return { stage: 'eight', targetIds: eight ? [eight.ball.id] : [], group, remaining: 0,
      title: '마지막 검은 8번 공을 넣으세요',
      detail: practice
        ? '내 공을 모두 넣었습니다. 흰 공으로 검은 8번 공을 먼저 맞혀 넣어 보세요. 연습에서는 구멍을 미리 고르지 않아도 됩니다.'
        : '내 공을 모두 넣었습니다. 넣을 구멍을 A~F 중 먼저 고른 뒤, 흰 공으로 검은 8번 공을 넣으면 승리합니다. 흰 공은 구멍에 빠지지 않게 하세요.',
      requiresCall: !practice, ...(eight ? { autoCalledBall: eight.ball.id } : {}) };
  }

  const callDetail = requiresCall ? ' 넣을 공과 구멍을 먼저 고르세요.' : '';
  if (!group) {
    return { stage: 'open', targetIds: own.map(item => item.ball.id), group: null, remaining: own.length,
      title: '단색 또는 띠무늬 공을 넣어 보세요',
      detail: `흰 공을 쳐서 색이 꽉 찬 단색 공이나 가운데 색띠가 있는 띠무늬 공을 먼저 맞히세요. 먼저 넣은 공의 무늬가 내 공이 됩니다. 숫자는 치는 순서가 아니며, 검은 8번은 마지막입니다.${callDetail}`,
      requiresCall };
  }

  const groupName = group === 'solid' ? '단색' : '띠무늬';
  const appearance = group === 'solid' ? '색이 꽉 찬 단색 공' : '가운데 색띠가 있는 띠무늬 공';
  return { stage: 'group', targetIds: own.map(item => item.ball.id), group, remaining: own.length,
    title: `${groupName} 공 ${own.length}개를 넣으세요`,
    detail: `흰 공을 쳐서 내 공인 ${appearance}을 먼저 맞히세요. 내 공은 어떤 순서로 넣어도 됩니다. 숫자는 치는 순서가 아니며, 검은 8번은 내 공을 모두 넣은 다음입니다.${callDetail}`,
    requiresCall };
}
