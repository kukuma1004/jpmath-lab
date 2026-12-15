import {expect, test} from '@playwright/test';
import {CHAPTER_SIZE, MINE_STAGE_COUNT, mineStage} from '../src/game/collapse/stages';

test('정규 코스 100개 미리보기는 각 단계의 발판과 장수 배치를 따르고 잠금을 유지한다', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  await page.addInitScript(() => localStorage.setItem('jpml.warureu.collapse.campaign-v4', JSON.stringify([3,2])));
  await page.goto('./');
  await expect(page.locator('.collapse-entry')).toContainText('3단계 도전');
  await page.locator('.collapse-entry').click();
  const start = page.locator('.campaign-continue');
  await expect(start).toBeInViewport({ratio:1});
  const drawings = new Set<string>();
  for (let chapter = 0; chapter < MINE_STAGE_COUNT/CHAPTER_SIZE; chapter++) {
    await page.locator(`[data-chapter="${chapter}"]`).click();
    const stages = await page.locator('.campaign-stage').evaluateAll(buttons => buttons.map(button => ({
      number:Number((button as HTMLButtonElement).dataset.stage),
      locked:(button as HTMLButtonElement).disabled,
      drawing:button.querySelector('svg')!.innerHTML,
      seats:button.querySelectorAll('svg [fill="#ff8774"]').length,
      left:button.getBoundingClientRect().left,
      right:button.getBoundingClientRect().right,
    })));
    expect(stages).toHaveLength(CHAPTER_SIZE);
    for (const stage of stages) {
      const data = mineStage(stage.number,'atlas');
      expect(stage.locked).toBe(stage.number > 3);
      expect(stage.seats).toBe(data.spawns.length-1);
      for (const [x,y,right,bottom] of data.wood) expect(stage.drawing).toContain(`M${x} ${y}H${right}V${bottom}H${x}Z`);
      expect(stage.left).toBeGreaterThanOrEqual(0);
      expect(stage.right).toBeLessThanOrEqual(320);
      drawings.add(stage.drawing);
    }
  }
  expect(drawings.size).toBe(MINE_STAGE_COUNT);
  await page.getByRole('button',{name:'3단계로 돌아가기'}).click();
  await expect(start).toHaveAttribute('data-stage','3');
  await expect(page.locator('.campaign-tab[aria-pressed=true]')).toHaveText('01');
  await page.getByLabel('코스 선택').selectOption('canyon');
  await expect(page.locator('.campaign-preview')).toHaveCount(0);
  await page.getByLabel('코스 선택').selectOption('atlas');
  await expect(start).toHaveAttribute('data-stage','3');
});
