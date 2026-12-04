export const FULL_RACK = 0b1111111111;

export function createMatch(mode, limit) {
  if (!['duel', 'doubles'].includes(mode) || ![4, 10].includes(limit)) {
    throw new RangeError('Invalid match format');
  }
  return {
    mode, limit, frame: 0, side: 0, standing: FULL_RACK, winner: null, serial: 0,
    cards: [[], []],
  };
}

export function currentSeat(match) {
  return match.side + (match.mode === 'doubles' ? 2 * (match.frame % 2) : 0);
}

export function countPins(mask) {
  let count = 0;
  for (; mask; mask &= mask - 1) count++;
  return count;
}

function complete(rolls, final) {
  if (!final) return rolls[0] === 10 || rolls.length === 2;
  return rolls.length === 3 || (rolls.length === 2 && rolls[0] < 10 && rolls[0] + rolls[1] < 10);
}

function freshRack(rolls) {
  return rolls.length === 0 || (rolls.length === 1 && rolls[0] === 10)
    || (rolls.length === 2 && (rolls[0] === 10 ? rolls[1] === 10 : rolls[0] + rolls[1] === 10));
}

export function rollMark(rolls, index) {
  const value = rolls[index];
  if (value === undefined) return '';
  if (index > 0 && !freshRack(rolls.slice(0, index)) && rolls[index - 1] + value === 10) return '/';
  if (value === 10) return 'X';
  return value === 0 ? '–' : String(value);
}

export function scorecard(card, limit) {
  let running = 0;
  let pending = false;
  return Array.from({ length: limit }, (_, index) => {
    const rolls = card[index] ?? [];
    const marks = rolls.map((_, ball) => rollMark(rolls, ball));
    const final = index === limit - 1;
    if (pending || !complete(rolls, final)) return { marks, total: null };
    const bonusCount = final ? 0 : rolls[0] === 10 ? 2 : rolls[0] + rolls[1] === 10 ? 1 : 0;
    const bonus = card.slice(index + 1).flat().slice(0, bonusCount);
    if (bonus.length < bonusCount) {
      pending = true;
      return { marks, total: null };
    }
    running += [...rolls, ...bonus].reduce((sum, pins) => sum + pins, 0);
    return { marks, total: running };
  });
}

export function totalScore(card, limit) {
  return scorecard(card, limit).reduce((score, frame) => frame.total ?? score, 0);
}

export function recordDelivery(match, standingAfter) {
  if (match.winner !== null || !Number.isInteger(standingAfter) || standingAfter < 0
    || standingAfter > FULL_RACK || (standingAfter & match.standing) !== standingAfter) {
    throw new RangeError('Invalid delivery');
  }
  const rack = match.cards[match.side];
  const rolls = rack[match.frame] ??= [];
  const pins = countPins(match.standing & ~standingAfter);
  rolls.push(pins);
  const mark = rollMark(rolls, rolls.length - 1);
  match.serial++;

  if (complete(rolls, match.frame === match.limit - 1)) {
    match.standing = FULL_RACK;
    if (match.side === 0) {
      match.side = 1;
    } else if (match.frame < match.limit - 1) {
      match.side = 0;
      match.frame++;
    } else {
      const [a, b] = match.cards.map(card => totalScore(card, match.limit));
      match.winner = a === b ? 'tie' : a > b ? 0 : 1;
    }
  } else {
    match.standing = freshRack(rolls) ? FULL_RACK : standingAfter;
  }

  return { pins, mark };
}
