import { describe, expect, it } from 'vitest';
import { Battle, defaultConfig } from '../src/game/combat/battle';
import { CELL, DT, GRAVITY } from '../src/game/config/constants';
import { Mat } from '../src/game/terrain/terrain';

function battle(legacyHitbox = false): Battle {
  const b = new Battle(defaultConfig({ legacyHitbox }), true);
  Object.assign(b.fighters[0]!, { x: 300, y: 800 });
  Object.assign(b.fighters[1]!, { x: 600, y: 800 });
  return b;
}

function sendArrow(b: Battle, height: number, direction = 1) {
  const target = b.fighters[1]!;
  const arrow = b.newProjectile(0, 1, 'arrow', target.x - direction * 40, target.y - height, direction * 1000, -3 * GRAVITY * DT);
  for (let i = 0; i < 5 && !arrow.dead; i++) b.stepProjectile(arrow, DT);
  return { arrow, damage: b.drainEvents().find(event => event.type === 'damage' && event.target === target.idx) };
}

describe('포탄의 장수 피격 범위', () => {
  it.each([1, -1])('위쪽 몸통을 가로지른 탄이 직격한다 (방향 %i)', direction => {
    const { arrow, damage } = sendArrow(battle(), 62, direction);
    expect(arrow.dead).toBe(true);
    expect(damage).toMatchObject({ type: 'damage', crit: true });
  });

  it('몸통 위로 지나가는 탄은 빗나가고 하단을 향한 탄은 계속 직격한다', () => {
    expect(sendArrow(battle(), 85).arrow.dead).toBe(false);
    expect(sendArrow(battle(), 12).damage).toMatchObject({ crit: true });
  });

  it('장수와 판정이 겹치는 벽에 먼저 닿으면 직격이 되지 않는다', () => {
    const b = battle();
    const target = b.fighters[1]!;
    for (let y = 725; y < 753; y += CELL) {
      for (let x = target.x - 20; x < target.x - 14; x += CELL) {
        b.terrain.set(Math.floor(x / CELL), Math.floor(y / CELL), Mat.Bedrock);
      }
    }
    const { arrow, damage } = sendArrow(b, 62);
    expect(arrow.dead).toBe(true);
    expect(damage?.type === 'damage' && damage.crit).toBeFalsy();
  });

  it('이전 방과 이전 저장 상태는 원래 피격 범위를 사용한다', () => {
    expect(sendArrow(battle(true), 62).arrow.dead).toBe(false);
    const current = battle().serialize();
    const old = JSON.parse(current);
    delete old.cfg.legacyHitbox;
    expect(sendArrow(Battle.deserialize(JSON.stringify(old)), 62).arrow.dead).toBe(false);
    expect(sendArrow(Battle.deserialize(current), 62).damage).toMatchObject({ crit: true });
  });
});
