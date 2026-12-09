// Authoritative inputs and scores use integers. Power 735 means 73.5.
export const MAX_POWER = 1000;
export const MIN_SLOPE = 0;
export const MAX_SLOPE = 1143;
export const SLOPE_SCALE = 100;
export const MAX_SHOT_SCORE = 1000;
export const MAX_SCORE = 10000;
export const BASE_RANGE = 2160;
export const WIND_RANGE = 27;
export const FLOOR_HEIGHT = -225;
export const WALL_SPAN = 52;
export const WALL_POSITION_PERCENT = 45;
export const WALL_POSITION_SPREAD = 45;
export const WALL_HEIGHT_RANGE_PERCENT = 12;
export const WALL_HEIGHT_TARGET_PERCENT = 26;
export const TARGET_RANK_BRANCH = 'warureuTargetV8';
export const BANDS = [27, 70, 160] as const;
export const CENTER_SCORE = MAX_SHOT_SCORE - Math.round(BANDS[0] * MAX_SHOT_SCORE / BANDS[2]);
export const COURSE_LENGTH = 10;
export const FINAL_TARGET_AMPLITUDE = 60;
export const FINAL_TARGET_TICK_MS = 32;
export const FINAL_TARGET_PERIOD_MS = 2 * FINAL_TARGET_AMPLITUDE * FINAL_TARGET_TICK_MS;
export const FLIGHT_DELAY_MS = 260;
export const FLIGHT_TRAVEL_BASE_MS = 550;
export const MAX_COURSE_SEED = 2147483646;
export const NEAR_DISTANCE = 1050;
export const DISTANCE_STEP = 70;
export const DISTANCE_VARIATION = 160;
export const FAR_DISTANCE = NEAR_DISTANCE + (COURSE_LENGTH - 1) * DISTANCE_STEP + DISTANCE_VARIATION - 1;
export const TUTORIAL_ROUNDS = 3;
export const START_ELEVATION = [-40, 40] as const;
export const FIELD_ELEVATION = [-55, 95] as const;
export const START_WIND = 2;
export const FIELD_WIND = 6;
export const COURSE_ROLLS = [48271, 62039, 79259, 98081, 112997, 134339, 154873, 176989, 199403, 221223] as const;

// Distances and elevations from the muzzle. A wall has a distance and a top height.
export const ROUNDS = [
  { distance: 510, height: 0, wind: 0 },
  { distance: 635, height: 110, wind: 0 },
  { distance: 825, height: -44, wind: 2 },
  { distance: 960, height: 36, wind: -3, wall: { distance: 488, height: 129 } },
  { distance: 1060, height: 142, wind: 4 },
  { distance: 1215, height: -60, wind: -4 },
  { distance: 1145, height: 20, wind: 5, wall: { distance: 694, height: 174 } },
  { distance: 1380, height: 124, wind: -5 },
  { distance: 1520, height: -28, wind: 6, wall: { distance: 944, height: 196 } },
  { distance: 1600, height: 56, wind: -6, wall: { distance: 780, height: 228 } },
] as const satisfies readonly Target[];

export interface Target {
  distance: number;
  height: number;
  wind: number;
  wall?: { distance: number; height: number };
  ceiling?: { distance: number; height: number };
  moving?: true;
}

export interface TargetAim {
  power: number;
  slope: number;
  phase?: number; // Moving target clock at release, in milliseconds within one cycle.
}

export interface TargetShot extends TargetAim {
  points: number;
  offset: number;
  distanceTenths: number;
  impactX: number;
  impactHeight: number;
  stop: 'floor' | 'wall' | 'ceiling' | 'target';
}

export interface TargetResult {
  seed?: number;
  score: number;
  centers: number;
  rank: number;
  shots: TargetShot[];
}

export function validCourseSeed(seed: unknown): seed is number {
  return typeof seed === 'number' && Number.isInteger(seed) && seed > 0 && seed <= MAX_COURSE_SEED;
}

export function courseFromSeed(seed: number): Target[] {
  return COURSE_ROLLS.map((multiplier, index) => {
    const roll = (seed * multiplier + (index + 1) * 104729) % (MAX_COURSE_SEED + 1);
    const start = index < TUTORIAL_ROUNDS;
    const [low, high] = start ? START_ELEVATION : FIELD_ELEVATION;
    const windLimit = start ? START_WIND : FIELD_WIND;
    const distance = NEAR_DISTANCE + index * DISTANCE_STEP + roll % DISTANCE_VARIATION;
    const height = Math.floor(roll / 91) % (high - low + 1) + low;
    const wind = Math.floor(roll / 16471) % (windLimit * 2 + 1) - windLimit;
    // Before halfway, a shot at 25° or less stays below this wall even
    // when its height at the target is at the top of the scoring ring.
    const wall = {
      distance: Math.floor(distance * WALL_POSITION_PERCENT / 100) + Math.floor(roll / 214123) % WALL_POSITION_SPREAD,
      height: Math.ceil(((height + BANDS[2]) * WALL_HEIGHT_TARGET_PERCENT + distance * WALL_HEIGHT_RANGE_PERCENT) / 100),
    };
    return index === COURSE_LENGTH - 1 ? {distance, height, wind, wall, moving:true} : {distance, height, wind, wall};
  });
}

export function angleDegrees(slope: number): number {
  return Math.atan(slope / SLOPE_SCALE) * 180 / Math.PI;
}

export function slopeForDegrees(degrees: number): number {
  return Math.max(MIN_SLOPE, Math.min(MAX_SLOPE, Math.round(Math.tan(degrees * Math.PI / 180) * SLOPE_SCALE)));
}

function curvature({power, slope}: TargetAim, wind: number): number {
  const tangent = slope / SLOPE_SCALE;
  // Wind changes the effective horizontal reach. The same parabola is used by the renderer and the rules.
  return (1 + tangent * tangent) /
    (2 * (BASE_RANGE + WIND_RANGE * wind) * (power / MAX_POWER) * (power / MAX_POWER));
}

export function heightAt(x: number, aim: TargetAim, wind: number): number {
  if (aim.power === 0) return FLOOR_HEIGHT;
  return x * (aim.slope / SLOPE_SCALE) - x * x * curvature(aim, wind);
}

export function shotFlightMs(power: number, fraction = 1): number {
  return FLIGHT_DELAY_MS + fraction * (FLIGHT_TRAVEL_BASE_MS + power);
}

/** Use the same integer steps in the display, replay and ranking validation. */
export function movingTargetOffset(timeMs: number): number {
  const tick = Math.floor((timeMs % FINAL_TARGET_PERIOD_MS) / FINAL_TARGET_TICK_MS);
  return 2 * Math.min(tick, 2 * FINAL_TARGET_AMPLITUDE - tick) - FINAL_TARGET_AMPLITUDE;
}

export function scoreShot(target: Target, aim: TargetAim): TargetShot {
  const height = heightAt(target.distance, aim, target.wind);
  const arc = curvature(aim, target.wind);
  const tangent = aim.slope / SLOPE_SCALE;
  const descendingX = (level: number) => (tangent + Math.sqrt(Math.max(0, tangent * tangent - 4 * arc * level))) / (2 * arc);
  const floorX = aim.power === 0 ? 0 : descendingX(FLOOR_HEIGHT);
  let wallX = Infinity;
  if (target.wall && floorX >= target.wall.distance) {
    const front = target.wall.distance;
    if (heightAt(front, aim, target.wind) <= target.wall.height) wallX = front;
    else if (heightAt(front + WALL_SPAN, aim, target.wind) <= target.wall.height) wallX = descendingX(target.wall.height);
  }
  let ceilingX = Infinity;
  if (target.ceiling && aim.power > 0) {
    const {distance, height: limit} = target.ceiling;
    const apexX = Math.min(distance + WALL_SPAN, Math.max(distance, tangent / (2 * arc)));
    if (heightAt(distance, aim, target.wind) >= limit) ceilingX = distance;
    else if (heightAt(apexX, aim, target.wind) >= limit) {
      ceilingX = (tangent - Math.sqrt(Math.max(0,tangent*tangent - 4*arc*limit))) / (2*arc);
    }
  }
  const lift = target.moving ? movingTargetOffset((aim.phase ?? 0) + shotFlightMs(aim.power)) : 0;
  const offset = height - (target.height + lift);
  const distanceTenths = Math.round(Math.abs(offset) * 10);
  const blockedAt = Math.min(wallX,ceilingX);
  const stop = blockedAt <= floorX ? wallX <= ceilingX ? 'wall' : 'ceiling'
    : aim.power === 0 || height < FLOOR_HEIGHT ? 'floor' : 'target';
  const points = stop === 'target' ? Math.max(0, MAX_SHOT_SCORE - Math.round(Math.abs(offset) * MAX_SHOT_SCORE / BANDS[2])) : 0;
  return {
    ...aim, points, offset, distanceTenths, stop,
    impactX: stop === 'floor' ? floorX : stop === 'target' ? target.distance : blockedAt,
    impactHeight: stop === 'floor' ? FLOOR_HEIGHT : stop === 'target' ? height : heightAt(blockedAt, aim, target.wind),
  };
}

export function formatTenths(value: number): string {
  return (value / 10).toFixed(1);
}

export function isCenter(shot: TargetShot): boolean {
  return shot.points >= CENTER_SCORE;
}

export function summarize(aims: readonly TargetAim[], seed?: number): TargetResult | null {
  if (seed !== undefined && !validCourseSeed(seed)) return null;
  const targets = seed === undefined ? ROUNDS : courseFromSeed(seed);
  if (aims.length !== COURSE_LENGTH || aims.some((aim, index) => !aim ||
    !Number.isInteger(aim.power) || aim.power < 0 || aim.power > MAX_POWER ||
    !Number.isInteger(aim.slope) || aim.slope < MIN_SLOPE || aim.slope > MAX_SLOPE ||
    (index === COURSE_LENGTH - 1 && seed !== undefined
      ? typeof aim.phase !== 'number' || !Number.isInteger(aim.phase) || aim.phase < 0 || aim.phase >= FINAL_TARGET_PERIOD_MS
      : aim.phase !== undefined))) return null;
  const shots = aims.map((aim, index) => scoreShot(targets[index]!, aim));
  const score = shots.reduce((sum, shot) => sum + shot.points, 0);
  const centers = shots.filter(isCenter).length;
  return {seed, score, centers, rank: score * (COURSE_LENGTH + 1) + centers, shots};
}

export function validNickname(name: string): boolean {
  return /^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/.test(name) && name.trim().length > 0;
}
