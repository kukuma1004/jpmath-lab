import { expect, test } from 'vitest';
import { COURSE_LENGTH, FINAL_TARGET_AMPLITUDE, FINAL_TARGET_PERIOD_MS, MAX_POWER, courseFromSeed, isCenter, movingTargetOffset, scoreShot, shotFlightMs, summarize } from '../src/game/target/course';

test('마지막 표적의 점수는 발사 시점이 아니라 탄이 도착할 때의 높이로 정한다', () => {
  const course = courseFromSeed(2);
  expect(course.map(target => !!target.moving)).toEqual([...Array(9).fill(false), true]);
  const target = course[COURSE_LENGTH - 1]!;
  const slope = 100;
  const power = Array.from({ length: MAX_POWER }, (_, i) => i + 1).find(value =>
    scoreShot({ ...target, moving:undefined }, { power:value, slope }).points > 990)!;
  expect(power).toBeDefined();
  const withArrival = (arrivalPhase: number) => ({
    power, slope, phase:(FINAL_TARGET_PERIOD_MS + arrivalPhase - shotFlightMs(power)) % FINAL_TARGET_PERIOD_MS,
  });
  const atCenter = scoreShot(target, withArrival(FINAL_TARGET_PERIOD_MS / 4));
  expect(atCenter.points).toBeGreaterThan(990);
  for (const arrival of [0, FINAL_TARGET_PERIOD_MS / 2]) {
    const shot = scoreShot(target, withArrival(arrival));
    expect(shot.stop).toBe('target');
    expect(shot.impactHeight).toBe(atCenter.impactHeight);
    expect(Math.abs(shot.offset - atCenter.offset)).toBe(FINAL_TARGET_AMPLITUDE);
    expect(isCenter(shot)).toBe(false);
  }
  expect(movingTargetOffset(0)).toBe(-FINAL_TARGET_AMPLITUDE);
  expect(movingTargetOffset(FINAL_TARGET_PERIOD_MS / 2)).toBe(FINAL_TARGET_AMPLITUDE);
  expect(movingTargetOffset(FINAL_TARGET_PERIOD_MS)).toBe(-FINAL_TARGET_AMPLITUDE);
});

test('누적 점수 재현에는 마지막 발의 한 주기 내 정수 발사 시점만 받는다', () => {
  const firstNine = Array.from({ length: COURSE_LENGTH - 1 }, () => ({ power:750, slope:100 }));
  const last = { power:900, slope:100 };
  const valid = [...firstNine, { ...last, phase:1200 }];
  expect(summarize(valid, 2)).not.toBeNull();
  expect(summarize(summarize(valid, 2)!.shots, 2)).toEqual(summarize(valid, 2));
  for (const phase of [undefined, -1, .25, FINAL_TARGET_PERIOD_MS]) {
    expect(summarize([...firstNine, { ...last, phase }], 2)).toBeNull();
  }
  expect(summarize([{ ...firstNine[0]!, phase:0 }, ...valid.slice(1)], 2)).toBeNull();
});
