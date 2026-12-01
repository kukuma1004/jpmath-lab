import { describe, expect, it } from 'vitest';
import { Battle, defaultConfig } from '../src/game/combat/battle';
import { ALIEN, CHARACTERS } from '../src/game/data/characters';
import { isCharacterPick, resolveCharacterPick, resolveLocalCharacterPicks, rollAlienLoadout } from '../src/game/data/randomRoster';

describe('온라인 랜덤 장수와 별손님', () => {
  it('현재 장수와 별손님이 같은 확률로 추첨되며 별손님을 직접 고를 수 없다', () => {
    const counts = new Map([...CHARACTERS, ALIEN].map(c => [c.id, 0]));
    for (let seed = 1; seed <= 16000; seed++) {
      const id = resolveCharacterPick('random', seed, 0);
      counts.set(id, counts.get(id)! + 1);
    }
    expect(counts.size).toBe(16);
    for (const count of counts.values()) expect(Math.abs(count - 1000)).toBeLessThan(110);
    expect(isCharacterPick(ALIEN.id)).toBe(false);
    expect(isCharacterPick('random')).toBe(true);
    for (const c of CHARACTERS) expect(resolveCharacterPick(c.id, 123, 0)).toBe(c.id);
  });

  it('세 슬롯을 각각 뽑고 다른 장수의 탄종을 섞는다', () => {
    const rolls = Array.from({length: 150}, (_, i) => rollAlienLoadout(i + 1, 3));
    for (const [slot, kind] of (['normal', 'special', 'ultimate'] as const).entries())
      expect(new Set(rolls.map(roll => roll[slot]))).toEqual(new Set(CHARACTERS.map(c => c[kind])));
    for (const [normal, special, ultimate] of rolls) {
      const donors = CHARACTERS.filter(c => c.normal === normal || c.special === special || c.ultimate === ultimate);
      expect(donors).toHaveLength(3);
    }
    expect(rollAlienLoadout(123, 0)).not.toEqual(rollAlienLoadout(123, 1));
  });

  it('오프라인 추첨은 별손님을 포함해 서로 다른 장수를 뽑고 직접 고른 장수를 보존한다', () => {
    const picks = ['random', 'archer', 'random', 'random'];
    const drawn = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const chars = resolveLocalCharacterPicks(picks, seed);
      expect(chars[1]).toBe('archer');
      expect(new Set(chars).size).toBe(4);
      drawn.add(chars[0]!);
    }
    expect(drawn).toEqual(new Set([...CHARACTERS, ALIEN].filter(c => c.id !== 'archer').map(c => c.id)));
    expect(picks).toEqual(['random', 'archer', 'random', 'random']);
    expect(resolveLocalCharacterPicks(['archer', 'archer'], 1)).toEqual(['archer', 'archer']);
  });

  it('재생과 복제에서 같은 무장이 유지되고 실제 발사에도 쓰인다', () => {
    const original = new Battle(defaultConfig({ mapId: 'meadow', seed: 123, chars: [ALIEN.id, 'general'] }));
    const slots = [0, 1, 2] as const;
    const weapons = rollAlienLoadout(123, 0);
    expect(slots.map(slot => original.weaponOf(original.fighters[0]!, slot).id)).toEqual(weapons);
    for (const slot of slots) {
      const battle = original.clone();
      battle.current = 0;
      battle.phase = 'AIM';
      battle.cur.turnsTaken = battle.cur.nextUltimateTurn;
      battle.selectWeapon(slot);
      battle.fireNow(62);
      expect(battle.projectiles[0]?.weaponId).toBe(weapons[slot]);
    }
  });
});
