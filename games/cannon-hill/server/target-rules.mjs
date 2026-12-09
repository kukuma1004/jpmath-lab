import {
  BASE_RANGE, WIND_RANGE, FLOOR_HEIGHT, WALL_SPAN, MIN_SLOPE, MAX_SLOPE, SLOPE_SCALE, MAX_POWER, MAX_SCORE,
  MAX_SHOT_SCORE, CENTER_SCORE, COURSE_LENGTH, MAX_COURSE_SEED, COURSE_ROLLS, NEAR_DISTANCE, DISTANCE_STEP, DISTANCE_VARIATION,
  TUTORIAL_ROUNDS, START_ELEVATION, FIELD_ELEVATION, START_WIND, FIELD_WIND,
  BANDS, WALL_POSITION_PERCENT, WALL_POSITION_SPREAD, WALL_HEIGHT_RANGE_PERCENT, WALL_HEIGHT_TARGET_PERCENT, TARGET_RANK_BRANCH,
  FINAL_TARGET_AMPLITUDE, FINAL_TARGET_PERIOD_MS, FINAL_TARGET_TICK_MS, FLIGHT_DELAY_MS, FLIGHT_TRAVEL_BASE_MS,
} from '../source/src/game/target/course.ts';
import { LADDER_MAX_SCORE, LADDER_RANK_BRANCH, LADDER_RANK_FACTOR, LADDER_STAGES,
  LEGACY_LADDER_MAX_SCORE, LEGACY_LADDER_RANK_BRANCH, LEGACY_LADDER_RANK_FACTOR, LEGACY_LADDER_STAGES,
} from '../source/src/game/target/ladder.ts';
import { ATLAS_COLLAPSE_BRANCH, CLASSIC_COLLAPSE_BRANCH, COLLAPSE_BRANCH, EXPEDITION_COLLAPSE_BRANCH, COLLAPSE_RANK_STEP, MINE_STAGE_COUNT, collapseRank, stageShotLimit } from '../source/src/game/collapse/rank.ts';

export const BRANCH = TARGET_RANK_BRANCH;
const owner = "auth != null && auth.uid == $uid && auth.token.firebase.sign_in_provider == 'anonymous'";
const rank = "newData.child('rank').val()";
const board = "newData.parent().parent().child('board/' + $uid)";
const proof = "newData.parent().parent().child('proof/' + $uid)";
const shots = COURSE_ROLLS.map((_, index) => `s${index}`);
const floorDiv = (value, divisor) => `((${value} - ${value} % ${divisor}) / ${divisor})`;
const field = name => `newData.parent().child('${name}').val()`;

function courseFields(index) {
  const seed = "newData.parent().parent().child('seed').val()";
  const roll = `((${seed} * ${COURSE_ROLLS[index]} + ${(index + 1) * 104729}) % ${MAX_COURSE_SEED + 1})`;
  const start = index < TUTORIAL_ROUNDS;
  const [low, high] = start ? START_ELEVATION : FIELD_ELEVATION;
  const windLimit = start ? START_WIND : FIELD_WIND;
  const check = expression => ({'.validate': `newData.isNumber() && (${expression})`});
  const wallHeight = `((${field('height')} + ${BANDS[2]}) * ${WALL_HEIGHT_TARGET_PERCENT} + ${field('distance')} * ${WALL_HEIGHT_RANGE_PERCENT} + 99)`;
  return {
    distance: check(`newData.val() == ${NEAR_DISTANCE + index * DISTANCE_STEP} + ${roll} % ${DISTANCE_VARIATION}`),
    height: check(`newData.val() == ${floorDiv(roll, 91)} % ${high - low + 1} - ${-low}`),
    wind: check(`newData.val() == ${floorDiv(roll, 16471)} % ${windLimit * 2 + 1} - ${windLimit}`),
    wallX: check(`newData.val() == ${floorDiv(`(${field('distance')} * ${WALL_POSITION_PERCENT})`, 100)} + ${floorDiv(roll, 214123)} % ${WALL_POSITION_SPREAD}`),
    wallY: check(`newData.val() == ${floorDiv(wallHeight, 100)}`),
  };
}

function proofShot(index, stage = null, ladderFactor = LADDER_RANK_FACTOR) {
  const [distance, height, wind, wallX, wallY] = stage
    ? [stage.distance, stage.height, stage.wind, stage.wall?.distance, stage.wall?.height].map(value => `(${value ?? 0})`)
    : ['distance', 'height', 'wind', 'wallX', 'wallY'].map(field);
  const power = field('power');
  const moving = !stage && index === COURSE_LENGTH - 1;
  const slope = "(newData.parent().child('slope').val() / " + SLOPE_SCALE + ")";
  const strength = `(${power} / ${MAX_POWER})`;
  const curvature = `((1 + ${slope} * ${slope}) / (2 * (${BASE_RANGE} + ${WIND_RANGE} * ${wind}) * ${strength} * ${strength}))`;
  const arcAt = x => `(${x} * ${slope} - ${x} * ${x} * ${curvature})`;
  const targetHeight = arcAt(distance);
  const clearWall = stage && !stage.wall ? 'true' : `${arcAt(wallX)} > ${wallY} && ${arcAt(`(${wallX} + ${WALL_SPAN})`)} > ${wallY}`;
  let clearCeiling = '';
  if (stage?.ceiling) {
    const {distance, height: ceiling} = stage.ceiling;
    const end = distance + WALL_SPAN;
    const apex = `(${slope} / (2 * ${curvature}))`;
    const peak = `((${slope} * ${slope}) / (4 * ${curvature}))`;
    clearCeiling = ` && ${arcAt(distance)} < ${ceiling} && ${arcAt(end)} < ${ceiling} && (${apex} <= ${distance} || ${apex} >= ${end} || ${peak} < ${ceiling})`;
  }
  const reachable = `(${power} > 0 && ${targetHeight} >= ${FLOOR_HEIGHT} && ${clearWall}${clearCeiling})`;
  const value = "newData.val()";
  const factor = stage ? ladderFactor : COURSE_LENGTH + 1;
  const remainder = `(${value} % ${factor})`;
  const quotient = `((${value} - ${remainder}) / ${factor})`;
  const [points, center] = stage ? [remainder, quotient] : [quotient, remainder];
  const delta = `(${targetHeight} - (${height}${moving ? ` + ${field('lift')}` : ''}))`;
  // Each rounded tenth has a half-tenth boundary. Check both sides of the reported score.
  const within = minimum => {
    const threshold = `((${MAX_SHOT_SCORE} - (${minimum}) + 0.5) * ${BANDS[2]} / ${MAX_SHOT_SCORE})`;
    return `(${delta} > 0 - ${threshold} && ${delta} < ${threshold})`;
  };
  const consistent = `(!${reachable} && ${points} == 0) || (${reachable} && (${points} == 0 || ${within(points)}) && !${within(`${points} + 1`)})`;
  const threshold = stage?.passPoints ?? CENTER_SCORE;
  const centered = `((${points} >= ${threshold} && ${center} == 1) || (${points} < ${threshold} && ${center} == 0))`;
  const requiredFields = stage ? ['power', 'slope', 'value'] : ['power', 'slope', 'value', 'distance', 'height', 'wind', 'wallX', 'wallY'];
  if (moving) requiredFields.push('phase', 'lift');
  const arrival = `((${field('phase')} + ${FLIGHT_DELAY_MS + FLIGHT_TRAVEL_BASE_MS} + ${power}) % ${FINAL_TARGET_PERIOD_MS})`;
  const tick = floorDiv(arrival, FINAL_TARGET_TICK_MS);
  const limit = FINAL_TARGET_AMPLITUDE;
  return {
    '.validate': `newData.hasChildren(${JSON.stringify(requiredFields)})` + (stage && index > 0
      ? ` && (newData.parent().child('s${index - 1}/value').val() >= ${ladderFactor} || (newData.child('power').val() == 0 && newData.child('slope').val() == 0))`
      : ''),
    ...(stage ? {} : courseFields(index)),
    power: {'.validate': `newData.isNumber() && ${value} % 1 == 0 && ${value} >= 0 && ${value} <= ${MAX_POWER}`},
    slope: {'.validate': `newData.isNumber() && ${value} % 1 == 0 && ${value} >= ${MIN_SLOPE} && ${value} <= ${MAX_SLOPE}`},
    value: {'.validate': `newData.isNumber() && ${value} % 1 == 0 && ${value} >= 0 && ${points} <= ${MAX_SHOT_SCORE} && ${centered} && (${consistent})`},
    ...(moving ? {
      phase: {'.validate': `newData.isNumber() && ${value} % 1 == 0 && ${value} >= 0 && ${value} < ${FINAL_TARGET_PERIOD_MS}`},
      lift: {'.validate': `newData.isNumber() && ((${tick} <= ${limit} && ${value} == 2 * ${tick} - ${limit}) || (${tick} > ${limit} && ${value} == 2 * (${2 * limit} - ${tick}) - ${limit}))`},
    } : {}),
    '$other': {'.validate': false},
  };
}

export function targetRules() {
  return { [BRANCH]: recordRules(MAX_SCORE * (COURSE_LENGTH + 1) + COURSE_LENGTH,
    shots, shots.map((_, index) => proofShot(index)), true) };
}

export function ladderRules(legacy = false) {
  const stages = legacy ? LEGACY_LADDER_STAGES : LADDER_STAGES;
  const factor = legacy ? LEGACY_LADDER_RANK_FACTOR : LADDER_RANK_FACTOR;
  const max = legacy ? LEGACY_LADDER_MAX_SCORE : LADDER_MAX_SCORE;
  const branch = legacy ? LEGACY_LADDER_RANK_BRANCH : LADDER_RANK_BRANCH;
  const keys = stages.map((_, index) => `s${index}`);
  return {[branch]: recordRules(stages.length * factor + max,
    keys, stages.map((stage, index) => proofShot(index, stage, factor)), false)};
}

export function collapseRules(classic = false, expedition = false) {
  return buildCollapseRules(expedition ? EXPEDITION_COLLAPSE_BRANCH : classic ? CLASSIC_COLLAPSE_BRANCH : COLLAPSE_BRANCH, classic);
}

export function atlasRules() {
  return buildCollapseRules(ATLAS_COLLAPSE_BRANCH, false);
}

function buildCollapseRules(branch, classic) {
  const keys = Array.from({length:MINE_STAGE_COUNT}, (_, index) => `s${index+1}`);
  const stages = keys.map((_, index) => ({'.validate':
    `newData.isNumber() && newData.val() % 1 == 0 && ((newData.parent().child('cleared').val() >= ${index+1} && newData.val() >= 1 && newData.val() <= ${stageShotLimit(index+1,classic)}) || (newData.parent().child('cleared').val() < ${index+1} && newData.val() == 0))`}));
  const rules = recordRules(collapseRank(MINE_STAGE_COUNT, MINE_STAGE_COUNT), keys, stages, false);
  const rule = rules.proof.$uid;
  rule.cleared = {'.validate':`newData.isNumber() && newData.val() % 1 == 0 && newData.val() >= 1 && newData.val() <= ${MINE_STAGE_COUNT}`};
  rule['.validate'] = `newData.hasChildren(${JSON.stringify(['rank', 'cleared', ...keys])}) && ${rank} == ${board}.child('rank').val() && ${rank} == newData.child('cleared').val() * ${COLLAPSE_RANK_STEP} - (${keys.map(key => `newData.child('${key}').val()`).join(' + ')})`;
  return {[branch]:rules};
}

function recordRules(maxRank, shotKeys, shotRules, seeded) {
  const rankRule = {'.validate': `newData.isNumber() && newData.val() % 1 == 0 && newData.val() >= 1 && newData.val() <= ${maxRank}`};
  const ownWrite = (peer, condition) => `${owner} && ((!newData.exists() && !${peer}.exists()) || (newData.exists() && (${condition})))`;
  return {
    board: {
      '.read': "query.orderByChild == 'rank' && query.limitToLast >= 1 && query.limitToLast <= 100",
      '.indexOn': ['rank'],
      '$uid': {
        '.read': owner,
        '.write': ownWrite(proof, `!data.exists() || (${rank} > data.child('rank').val() && now - data.child('submittedAt').val() >= 10000)`),
        '.validate': `newData.hasChildren(['rank', 'nickname', 'submittedAt']) && ${rank} == ${proof}.child('rank').val()`,
        rank: rankRule,
        nickname: {'.validate': 'newData.isString() && newData.val().matches(/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9 _.-]{1,12}$/) && newData.val().matches(/.*[^ ].*/) '},
        submittedAt: {'.validate': 'newData.isNumber() && newData.val() == now'},
        '$other': {'.validate': false},
      },
    },
    proof: { '$uid': {
      '.read': owner,
      '.write': ownWrite(board, `!data.exists() || ${rank} > data.child('rank').val()`),
      '.validate': `newData.hasChildren(${JSON.stringify(['rank', ...(seeded ? ['seed'] : []), ...shotKeys])}) && ${rank} == ${board}.child('rank').val() && ${rank} == ${shotKeys.map(key => `newData.child('${key}/value').val()`).join(' + ')}`,
      rank: rankRule,
      ...(seeded ? { seed: {'.validate': `newData.isNumber() && newData.val() % 1 == 0 && newData.val() >= 1 && newData.val() <= ${MAX_COURSE_SEED}`} } : {}),
      ...Object.fromEntries(shotKeys.map((key, index) => [key, shotRules[index]])),
      '$other': {'.validate': false},
    }},
  };
}
