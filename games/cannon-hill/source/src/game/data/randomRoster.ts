import { ALIEN, CHARACTERS, character } from './characters';
import { Rng, hashString } from '../utils/rng';

export const RANDOM_CHARACTER = 'random';

// The order is part of the online replay rules. Additions need a new ruleset.
const roster = [
  'general', 'archer', 'dokkaebi', 'mudang', 'turtle', 'gumiho', 'hwacha', 'alchemist',
  'driller', 'haewol', 'seolmae', 'yeonhwa', 'dolbi', 'mukyeong', 'cheongyeon',
] as const;
const lottery = [...roster, ALIEN.id];
export const RANDOM_CHARACTER_COUNT = lottery.length;
const normal = new Set(CHARACTERS.map(c => c.id));
const weaponDonors = roster.map(character);

export function isCharacterPick(pick: string): boolean {
  return pick === RANDOM_CHARACTER || normal.has(pick);
}

export function resolveCharacterPick(pick: string, roomSeed: number, seat: number): string {
  return pick === RANDOM_CHARACTER
    ? new Rng(hashString(`warureu/roster/7/${roomSeed}/${seat}`)).pick(lottery)
    : pick;
}

export function resolveLocalCharacterPicks(picks: readonly string[], seed: number): string[] {
  if (!picks.includes(RANDOM_CHARACTER)) return [...picks];
  const rng = new Rng(hashString(`warureu/local-roster/${seed}`));
  const available = lottery.filter(id => !picks.includes(id));
  return picks.map(id => id === RANDOM_CHARACTER
    ? available.splice(rng.int(0, available.length - 1), 1)[0]!
    : id);
}

export function rollAlienLoadout(roomSeed: number, seat: number): readonly [string, string, string] {
  const rng = new Rng(hashString(`warureu/arsenal/7/${roomSeed}/${seat}`));
  const available = [...weaponDonors];
  const normal = available.splice(rng.int(0, available.length - 1), 1)[0]!;
  const special = available.splice(rng.int(0, available.length - 1), 1)[0]!;
  return [normal.normal, special.special, rng.pick(available).ultimate];
}
