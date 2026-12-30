import { FOUR_TABLE, TABLE } from '../physics/config';
import { makeBall } from '../physics/presets';
import type { BallState } from '../physics/types';
import type { Discipline, PlayerIndex } from './types';

/** UMB spots on the long axis; either of the ±18.25 cm start-side spots is allowed. */
export function createCaromOpening(shooter: PlayerIndex = 0, discipline: Discipline = 'three-cushion'): BallState[] {
  const table = discipline === 'four-ball' ? FOUR_TABLE : TABLE;
  const head = -table.width / 4, foot = table.width / 4;
  const offset = discipline === 'four-ball' ? .157 : .1825;
  const white = makeBall('white', 'white', head, shooter === 0 ? offset : 0);
  const yellow = makeBall('yellow', 'yellow', head, shooter === 1 ? offset : 0);
  const balls = [white, yellow, makeBall('red', 'red', foot, 0)];
  // A named domestic four-ball layout; the second red has its own unoccupied practice spot.
  if (discipline === 'four-ball') balls.push(makeBall('red2', 'red2', foot, -.315));
  return balls;
}
