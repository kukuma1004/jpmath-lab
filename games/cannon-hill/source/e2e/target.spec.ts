import { expect, test, type Page } from '@playwright/test';
import { LADDER_STAGES, LEGACY_LADDER_STAGES } from '../src/game/target/ladder';
import { BASE_RANGE, COURSE_LENGTH, MAX_COURSE_SEED, MAX_POWER, SLOPE_SCALE, TARGET_RANK_BRANCH, WIND_RANGE, courseFromSeed, formatTenths, movingTargetOffset, scoreShot, type Target, type TargetAim } from '../src/game/target/course';

const powerToCenter = (target: Target, slope: number) => {
  const tangent = slope / SLOPE_SCALE;
  return Math.round(MAX_POWER * target.distance * Math.sqrt((1 + tangent ** 2) /
    (2 * (BASE_RANGE + WIND_RANGE * target.wind) * (target.distance * tangent - target.height))));
};

async function openRange(page: Page, seed?: number) {
  if (seed !== undefined) {
    await page.addInitScript(value => { Math.random = () => value; }, (seed - 0.5) / MAX_COURSE_SEED);
  }
  await page.goto('./');
  await page.clock.install();
  await page.getByRole('button', { name: /표적 10발/ }).click();
  await expect(page.locator('.target-fire')).toBeEnabled();
  await page.clock.pauseAt(new Date(Date.now() + 250));
}

test('울트라와이드와 낮은 창에서 포대와 표적이 하단 조작판 위에 보인다', async ({page}) => {
  await page.goto('./');
  await page.getByRole('button', {name: /표적 10발/}).click();
  for (const [width, height] of [[3440, 1090], [2560, 830], [1920, 620], [1366, 575], [1920, 300]]) {
    await page.setViewportSize({width, height});
    const field = (await page.locator('.target-field').boundingBox())!;
    const canvas = (await page.locator('.target-field canvas[aria-label]').boundingBox())!;
    const controls = (await page.locator('.target-control').boundingBox())!;
    expect(canvas).toEqual(field);
    // The bottom edge of the lowest target is within 71% of the field.
    expect(canvas.y + canvas.height * .71).toBeLessThan(controls.y);
    expect(controls.y + controls.height).toBeLessThanOrEqual(height);
  }
});

test('전투처럼 방향키를 누른 동안 포신을 돌리고 힘을 모으면 조준이 멈춘다', async ({ page }) => {
  await openRange(page);
  const angle = page.locator('[data-slope]');
  await expect(angle).toHaveText('45°');
  await page.keyboard.press('ArrowUp');
  await expect(angle).toHaveText('46°');
  await page.keyboard.down('s');
  await page.clock.runFor(300);
  await page.keyboard.up('s');
  const settled = await angle.textContent();
  expect(Number.parseInt(settled!)).toBeGreaterThanOrEqual(37);
  expect(Number.parseInt(settled!)).toBeLessThanOrEqual(39);
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: '포신 올리기' })).toBeDisabled();
  await page.keyboard.down('ArrowDown');
  await page.clock.runFor(450);
  await page.keyboard.up('ArrowDown');
  await expect(angle).toHaveText(settled!);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.getByRole('button', { name: '포신 올리기' })).toBeEnabled();
});

test('스페이스바 두 번째 입력의 왕복 게이지 힘으로 1발만 쏜다', async ({ page }) => {
  await openRange(page);
  const power = page.locator('[data-power]');
  const feedback = page.locator('[data-feedback]');
  const shots = page.locator('[data-shots] [data-hit]');
  await page.keyboard.down('Space');
  await expect(feedback).toHaveText('원하는 힘에서 다시 눌러 발사');
  await page.clock.runFor(2200);
  expect(Number(await power.textContent())).toBeGreaterThan(90);
  await page.keyboard.down('Space');
  await page.keyboard.up('Space');
  await page.clock.runFor(1400);
  expect(Number(await power.textContent())).toBeCloseTo(50, -1);
  await expect(shots).toHaveCount(0);

  await page.keyboard.press('Space');
  await expect(feedback).toHaveText('비행 중');
  await expect(power).toHaveText('50.0');
  await page.clock.runFor(2500);
  await expect(shots).toHaveCount(1);
});

test('창을 벗어나 취소된 스페이스바는 발사하지 않고 다음 입력을 받을 수 있다', async ({ page }) => {
  await openRange(page);
  const fire = page.locator('.target-fire');
  await page.keyboard.down('Space');
  await page.clock.runFor(600);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('Space');
  await page.clock.runFor(2500);
  await expect(page.locator('[data-shots] [data-hit]')).toHaveCount(0);
  await expect(page.locator('[data-power]')).toHaveText('0.0');
  await expect(fire).toBeEnabled();

  await page.keyboard.press('Space');
  await page.clock.runFor(1200);
  await page.keyboard.press('Space');
  await expect(page.locator('[data-power]')).toHaveText('50.0');
  await expect(fire).toBeDisabled();
});

test('모바일 발사 버튼은 두 번째 터치에서 1발만 쏜다', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  try {
    await openRange(page);
    const fire = page.locator('.target-fire');
    await page.getByRole('button', { name: '포신 내리기' }).tap();
    await expect(page.locator('[data-slope]')).toHaveText('44°');
    await fire.tap();
    await page.clock.runFor(1200);
    await expect(page.locator('[data-feedback]')).toHaveText('원하는 힘에서 다시 눌러 발사');
    const shots = page.locator('[data-shots] [data-hit]');
    await expect(shots).toHaveCount(0);
    await fire.tap();
    await expect(page.locator('[data-power]')).toHaveText('50.0');
    await page.clock.runFor(3000);
    await expect(shots).toHaveCount(1);
  } finally {
    await page.close();
  }
});

test('승급전에서 실패한 단계와 통과에 부족한 점수를 보여준다', async ({ page }) => {
  await page.goto('./');
  await page.clock.install();
  await page.getByRole('button', { name: /포격 승급전/ }).click();
  await page.clock.pauseAt(new Date(Date.now() + 250));
  await page.keyboard.press('Space');
  await page.clock.runFor(240);
  await page.keyboard.press('Space');
  await expect(page.locator('.target-mode')).toHaveAttribute('data-flight', '');
  await page.clock.runFor(2700);
  await expect(page.locator('[data-total]')).toHaveText(`0 / ${LADDER_STAGES.length}단계 통과`);
  await expect(page.locator('[data-course-result]')).toHaveText('1단계 · 기초 사격');
  await expect(page.locator('[data-stage-gap]')).toHaveText('22.0점 부족');
  await expect(page.locator('[data-stage-points]')).toHaveText('이번 발 0.0점 · 통과선 22.0점');
  await expect(page.locator('[data-stage-reason]')).toHaveText('표적에 닿기 전에 떨어졌어요.');
  await expect(page.locator('[data-shots] [aria-current]')).toHaveCount(0);
  await page.getByRole('button', { name: '다시 도전' }).click();
  await expect(page.locator('[data-stage-result]')).toBeHidden();
});

test('승급전에서 짧은 탭은 한 칸만 움직이고, 취소하면 같은 단계에서 각도를 다시 잡는다', async ({page}) => {
  await page.goto('./');
  await page.clock.install();
  await page.locator('.ladder-entry').click();
  await page.clock.pauseAt(new Date(Date.now() + 250));
  const slope = page.locator('[data-slope]');
  await page.keyboard.down('ArrowUp');
  const initial = await slope.innerText();
  await page.clock.runFor(100);
  await page.keyboard.up('ArrowUp');
  await expect(slope).toHaveText(initial);
  for (const method of ['key','button']) {
    await page.keyboard.press('Space');
    await page.clock.runFor(600);
    if (method === 'key') await page.keyboard.press('Escape');
    else await page.getByRole('button', {name:'힘 취소'}).click();
    await expect(page.locator('[data-power]')).toHaveText('0.0');
    await expect(page.locator('.target-fire')).toContainText('힘 시작');
    await expect(page.locator('[data-shots] [data-hit]')).toHaveCount(0);
    await expect(slope).toHaveText(initial);
  }
});

test('실패 단계의 연습 통과가 정식 결과와 저장 기록을 바꾸지 않는다', async ({page}) => {
  await page.route('**/board.json?*', route => route.fulfill({json:{}}));
  await page.goto('./');
  await page.clock.install();
  await page.locator('.ladder-entry').click();
  await page.clock.pauseAt(new Date(Date.now() + 250));
  const shoot = async (power: number) => {
    await page.keyboard.press('Space');
    await page.clock.fastForward(Math.round(power * 2.4));
    await page.keyboard.press('Space');
    await page.clock.fastForward(2800);
    await page.clock.runFor(20);
  };
  await shoot(powerToCenter(LADDER_STAGES[0]!, 100));
  await shoot(0);
  const total = page.locator('[data-total]');
  const best = () => page.evaluate(() => localStorage.getItem('jpml.warureu.ladder.best.v2'));
  const original = await best();
  expect(original).toBeTruthy();
  await expect(total).toHaveText(`1 / ${LADDER_STAGES.length}단계 통과`);
  await page.getByRole('button',{name:'이 단계 연습'}).click();
  await expect(page.locator('[data-feedback]')).toContainText('직전 궤적');
  await shoot(powerToCenter(LADDER_STAGES[1]!, 100));
  await expect(page.locator('[data-practice-count]')).toHaveText('1회 중 1회 통과');
  await expect(page.locator('[data-round]')).toHaveText(`2 / ${LADDER_STAGES.length}`);
  await page.locator('.target-board').click();
  await expect(page.locator('.target-submit')).toBeHidden();
  await page.locator('[data-action=dismiss]').click();
  await page.clock.runFor(35);
  await shoot(0);
  await expect(page.locator('[data-practice-count]')).toHaveText('2회 중 1회 통과');
  await page.locator('.target-back').click();
  await expect(total).toHaveText(`1 / ${LADDER_STAGES.length}단계 통과`);
  expect(await best()).toBe(original);
  await page.locator('.target-back').click();
  await expect(page.locator('.ladder-entry')).toContainText('최고 1단계');
  await page.clock.resume();
  await page.reload();
  await page.locator('.ladder-entry').click();
  await page.locator('.target-board').click();
  await expect(page.locator('[data-register-score]')).toContainText('이 기기 최고 · 1단계');
  await page.getByRole('button',{name:`이전 ${LEGACY_LADDER_STAGES.length}단계`}).click();
  await expect(page.locator('.target-submit')).toBeHidden();
  await page.locator('[data-action=current-board]').click();
  await expect(page.locator('.target-submit')).toBeVisible();
});

test('낮은 직격은 돌벽에 충돌하고 돌벽을 넘겨 떨어진 탄은 득점한다', async ({ page }) => {
  await openRange(page, 2);
  const targets = courseFromSeed(2);
  const slope = () => page.evaluate(() => (window as any).__app.target.aim.slope as number);
  const feedback = page.locator('[data-feedback]');
  const shots = page.locator('[data-shots] [data-hit]');
  await expect(feedback).toHaveText('가운데 돌벽을 넘겨 표적을 맞히세요');
  await expect(page.locator('[data-distance]')).toContainText(String(targets[0]!.distance));

  for (let i = 0; i < 29; i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-slope]')).toHaveText('25°');
  const lowPower = powerToCenter(targets[0]!, await slope());
  await page.keyboard.press('Space');
  await page.clock.runFor(Math.round(lowPower * 2.4)); // Would reach the center without the wall.
  await page.keyboard.press('Space');
  await page.clock.runFor(2600);
  await expect(shots.nth(0)).toHaveText('0.0');
  await expect(feedback).toContainText('돌벽에 맞았어요');
  await expect(feedback).toHaveAttribute('data-impact', 'wall');

  await expect(page.locator('[data-distance]')).toContainText(String(targets[1]!.distance));
  for (let i = 0; i < 14; i++) await page.keyboard.press('ArrowUp');
  await expect(page.locator('[data-slope]')).toHaveText('35°');
  const highPower = powerToCenter(targets[1]!, await slope());
  await page.keyboard.press('Space');
  await page.clock.runFor(Math.round(highPower * 2.4));
  await page.keyboard.press('Space');
  await page.clock.runFor(2600);
  await expect(shots.nth(1)).toHaveAttribute('data-hit', 'center');
  expect(Number(await shots.nth(1).textContent())).toBeGreaterThan(98);
  await expect(feedback).toHaveAttribute('data-impact', 'center');
});

test('마지막 표적은 조준과 비행 중 움직이고 착탄 때의 높이로 점수를 남긴다', async ({ page }) => {
  await openRange(page, 2);
  const target = courseFromSeed(2)[COURSE_LENGTH - 1]!;
  const lift = () => page.evaluate(() => (window as any).__app.target.paintedLift as number);
  for (let index = 0; index < COURSE_LENGTH - 1; index++) {
    await page.keyboard.press('Space');
    await page.clock.runFor(1750);
    await page.keyboard.press('Space');
    await page.clock.runFor(2700);
  }
  await expect(page.locator('[data-round]')).toHaveText('10 / 10');
  await expect(page.locator('[data-distance]')).toContainText('상하 이동');
  await expect(page.locator('[data-feedback]')).toContainText('탄이 닿을 때');

  const before = await lift();
  await page.clock.runFor(400);
  expect(await lift()).not.toBe(before);
  await page.keyboard.press('Space');
  await page.clock.runFor(Math.round(powerToCenter(target, 100) * 2.4));
  await page.keyboard.press('Space');
  const { aim, start, time } = await page.evaluate(() => {
    const range = (window as any).__app.target;
    return { aim:range.aims.at(-1) as TargetAim, start:range.trajectory.start as number, time:range.trajectory.flightMs as number };
  });
  const expected = scoreShot(target, aim);
  expect(expected.stop).toBe('target');
  const heights = [];
  for (const interval of [100, 100, 110]) {
    await page.clock.runFor(interval);
    const frame = await page.evaluate(() => {
      const range = (window as any).__app.target;
      return { time:range.lastFrame as number, lift:range.paintedLift as number };
    });
    expect(frame.lift).toBe(movingTargetOffset(aim.phase! + frame.time - start));
    heights.push(frame.lift);
  }
  expect(new Set(heights).size).toBeGreaterThan(1);
  await page.clock.runFor(Math.ceil(time));
  await expect(page.locator('[data-shots] li').last()).toHaveText(formatTenths(expected.points));
  expect(await lift()).toBe(movingTargetOffset(aim.phase! + time));
});

test('열 발을 마치고 다시 도전하면 새 코스가 열리고 현재 누적 순위를 바로 볼 수 있다', async ({ page }) => {
  await openRange(page);
  const target = page.locator('[data-distance]');
  const first = await target.textContent();
  for (let index = 0; index < 10; index++) {
    await page.keyboard.press('Space');
    await page.clock.runFor(1750);
    await page.keyboard.press('Space');
    await page.clock.runFor(2700);
  }
  await expect(page.locator('[data-hit]')).toHaveCount(10);
  await expect(page.locator('[data-total]')).toHaveText(/\/ 1000.0점/);
  const request = page.waitForRequest(url => url.url().includes(`/${TARGET_RANK_BRANCH}/board.json`));
  await page.getByRole('button', { name: '누적 순위' }).click();
  await expect(page.getByRole('dialog', { name: '누적 순위' })).toBeVisible();
  await expect(page.getByLabel('순위 코스')).toHaveCount(0);
  await request;
  await page.getByRole('button', {name:'닫기', exact:true}).click();
  await page.locator('[data-action=retry]').click();
  await expect(page.locator('[data-hit]')).toHaveCount(0);
  await expect(page.locator('[data-round]')).toHaveText('1 / 10');
  await expect(target).not.toHaveText(first!);
});
