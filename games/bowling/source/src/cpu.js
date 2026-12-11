import { FULL_RACK, countPins } from './rules.js';
import { RACK, sanitizeIntent } from './physics.js';

// The computer opponent throws through the same physics as the player.
// A level changes how well it reads a spare and how far each release
// drifts from the line it meant to throw.
export const CPU_LEVELS = {
  easy: { name: '초급', aim: 0.25, x: 0.16, hook: 0.4, power: 0.2, spareReads: 1 },
  normal: { name: '중급', aim: 0.08, x: 0.09, hook: 0.16, power: 0.09, spareReads: 3 },
  hard: { name: '고수', aim: 0.033, x: 0.04, hook: 0.06, power: 0.045, spareReads: 7 },
};

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function gaussian(random) {
  const u = Math.max(1e-9, random());
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function loftFor(power) {
  return clamp(0.1 + (power - 0.31) * 0.95, 0.1, 0.9);
}

// The front-most standing pins decide the line; the rest of the leave
// pulls the aim toward its middle.
export function spareTarget(mask) {
  const standing = RACK.map(([x, , z], index) => ({ x, z, index })).filter(pin => mask & (1 << pin.index));
  if (!standing.length) return 0;
  const front = Math.max(...standing.map(pin => pin.z));
  let total = 0;
  let weight = 0;
  for (const pin of standing) {
    const w = pin.z >= front - 0.01 ? 3 : 1;
    total += pin.x * w;
    weight += w;
  }
  return total / weight;
}

function spareLine(target, offset) {
  const aim = clamp(target + offset, -0.46, 0.46);
  // Cross-lane line: start on the opposite side of the leave.
  return { x: clamp(-aim * 0.55, -0.3, 0.3), aim, hook: 0, power: 0.84 };
}

// Lines the computer considers for this rack, best guess first.
export function cpuCandidates(mask, level = 'normal', random = Math.random) {
  const skill = CPU_LEVELS[level] ?? CPU_LEVELS.normal;
  // First ball: a real hook that swings out and comes back into the 1-2 pocket.
  if (mask === FULL_RACK) return [{ x: -0.12 + random() * 0.24, aim: -0.085, hook: 0.55, power: 0.8 }];
  const target = spareTarget(mask);
  return [0, -0.04, 0.04, -0.08, 0.08, -0.12, 0.12].slice(0, skill.spareReads)
    .map(offset => spareLine(target, offset));
}

// `simulate(mask, intent)` returns the pins a clean release leaves standing.
export function trialIntent(line) {
  return { ...line, loft: loftFor(line.power) };
}

// The release drifts from the chosen line by the level's spread.
export function cpuRelease(plan, level = 'normal', random = Math.random) {
  const skill = CPU_LEVELS[level] ?? CPU_LEVELS.normal;
  const power = clamp(plan.power + gaussian(random) * skill.power, 0.42, 0.98);
  return sanitizeIntent({
    x: clamp(plan.x + gaussian(random) * skill.x, -0.46, 0.46),
    aim: clamp(plan.aim + gaussian(random) * skill.aim, -0.8, 0.8),
    hook: clamp(plan.hook + gaussian(random) * skill.hook, -1, 1),
    power,
    loft: loftFor(power),
  });
}

// Synchronous form for tests and calibration.
export function cpuIntent(mask, level = 'normal', simulate = null, random = Math.random) {
  const candidates = cpuCandidates(mask, level, random);
  let plan = candidates[0];
  if (simulate && candidates.length > 1) {
    let bestLeft = Infinity;
    for (const line of candidates) {
      const left = countPins(simulate(mask, trialIntent(line)));
      if (left < bestLeft) {
        plan = line;
        bestLeft = left;
        if (!left) break;
      }
    }
  }
  return cpuRelease(plan, level, random);
}
