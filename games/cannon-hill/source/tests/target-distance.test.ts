import { expect, test } from 'vitest';
import { COURSE_LENGTH, FAR_DISTANCE, MAX_COURSE_SEED, MAX_POWER, NEAR_DISTANCE, courseFromSeed, isCenter, scoreShot, slopeForDegrees } from '../src/game/target/course';

test('재현 가능한 장거리 코스에는 초반 45도 득점 여유가 있고 낮은 직격은 돌벽에 막힌다', () => {
  const flat = slopeForDegrees(30);
  for (let seed = 1; seed <= MAX_COURSE_SEED; seed += 9_214_759) {
    const course = courseFromSeed(seed);
    expect(course).toHaveLength(COURSE_LENGTH);
    expect(course).toEqual(courseFromSeed(seed));
    for (const [round, target] of course.entries()) {
      expect(target.distance).toBeGreaterThanOrEqual(NEAR_DISTANCE);
      expect(target.distance).toBeLessThanOrEqual(FAR_DISTANCE);
      let hits = 0;
      let centers = 0;
      let shallow = 0;
      for (let power = 0; power <= MAX_POWER; power++) {
        const shot = scoreShot(target, { power, slope: 100 });
        hits += Number(shot.points > 0);
        centers += Number(isCenter(shot));
        shallow += Number(scoreShot(target, { power, slope: flat }).points > 0);
      }
      expect(shallow).toBe(0);
      expect(hits).toBeGreaterThanOrEqual(round < 3 ? 80 : 1);
      if (round < 3) {
        expect(Math.abs(target.wind)).toBeLessThanOrEqual(2);
        expect(centers).toBeGreaterThanOrEqual(12);
      }
    }
  }
});
