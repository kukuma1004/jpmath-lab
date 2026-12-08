import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { launchBrowser } from './browser.mjs';

const url = process.env.BILLIARDS_URL ?? 'http://127.0.0.1:5207/games/billiards/?qa=1';
const output = path.resolve(process.env.BILLIARDS_EVIDENCE ?? '../.dream-loop/contact');
await mkdir(output, { recursive: true });
const browser = await launchBrowser();
const checks = [];
const errors = [];
const writes = [];
const check = (name, pass, detail) => {
  if (!pass) throw new Error(`${name}: ${JSON.stringify(detail)}`);
  checks.push(name);
  console.log('PASS', name);
};
const snapshot = page => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__);

try {
  for (const [name, viewport, touch] of [
    ['desktop', { width: 1280, height: 720 }, false],
    ['mobile', { width: 390, height: 844 }, true],
  ]) {
    const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', response => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    page.on('request', request => {
      if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url());
    });
    await page.goto(url);
    await page.waitForFunction(() => Boolean(window.__THREE_GAME_TEST_HOOKS__));
    check(`${name}: fresh players get contact assist`, await page.locator('#assist').inputValue() === 'contact');
    await page.evaluate(() => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__;
      hooks.newMatch({ discipline: 'four-ball', mode: 'practice' });
      const balls = hooks.game.engine.snapshot().balls;
      const positions = { white: [-.64, -.12], red: [.44, .19], red2: [.5, -.43], yellow: [-.62, .39] };
      for (const ball of balls) {
        const [x, z] = positions[ball.id];
        ball.position = { x, z };
      }
      hooks.fixture(balls, { ballId: 'white', angle: -.32, power: .35, tip: { x: 0, y: 0 } });
    });
    await page.waitForTimeout(600);
    const point = await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.projectBall('red'));
    if (touch) {
      const cdp = await context.newCDPSession(page);
      const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      await finger('touchStart', point.x, point.y - 38);
      await finger('touchMove', point.x, point.y);
      await finger('touchEnd');
    } else {
      await page.mouse.move(point.x, point.y - 38);
      await page.mouse.down();
      await page.mouse.move(point.x, point.y, { steps: 5 });
      await page.mouse.up();
    }
    await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.renderer.contactBallId === 'red');
    const aimed = await snapshot(page);
    check(`${name}: vertical drag aims along the visible table to the target`,
      Math.abs(aimed.angle - Math.atan2(.31, 1.08)) < .016 && aimed.shotCount === 0, aimed.angle);
    const shot = page.locator('#shoot');
    const firstPress = touch ? () => shot.tap() : () => shot.click();
    await firstPress();
    check(`${name}: a single press after aiming starts the gauge`, (await snapshot(page)).gameState === 'charging');
    await page.waitForFunction(() => {
      const state = window.__THREE_GAME_DIAGNOSTICS__;
      return state.gameState === 'charging' && state.power < .10 && !state.renderer.ghostVisible;
    }, null, { timeout: 10000 }).catch(async error => {
      const state = await snapshot(page);
      throw new Error(`${name}: no low-power preview (phase ${state.gameState}, power ${state.power}, count ${state.shotCount})`, { cause: error });
    });
    check(`${name}: soft gauge preview shows no unreachable contact`, true);
    await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.renderer.contactBallId === 'red');
    check(`${name}: firmer gauge preview shows the contact`, true);
    await page.keyboard.press('ArrowRight');
    check(`${name}: gauge captures power without changing aim`, (await snapshot(page)).angle === aimed.angle);
    await page.locator('#cancel-charge').click();
    check(`${name}: cancelling restores the previous power and marker`,
      await page.evaluate(() => {
        const state = window.__THREE_GAME_DIAGNOSTICS__;
        return state.power === .35 && state.renderer.contactBallId === 'red';
      }));
    if (touch) {
      const cdp = await context.newCDPSession(page);
      const bounds = await shot.boundingBox();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [
        { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, id: 1 }
      ] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      check('mobile: cancelling a touch on the shot button never starts the gauge', (await snapshot(page)).gameState === 'aiming');
    }
    await page.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setState('eight-choice'));
    await page.locator('#assist').selectOption('contact');
    await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.renderer.contactBallId === 'ball-8');
    const initial = await snapshot(page);
    check(`${name}: contact guide predicts the black ball`, initial.renderer.ghostVisible);
    await page.locator('#help').click();
    check(`${name}: help distinguishes the contact guide and full prediction`,
      /금색 원.*민트색 선.*예상 경로/.test(await page.locator('#help-dialog').innerText()));
    await page.locator('#help-done').click();
    await page.locator('#pocket-alt-bl').click();
    await page.screenshot({ path: path.join(output, `${name}-contact.png`) });
    const selected = await snapshot(page);
    check(`${name}: declaring a pocket preserves physical state`,
      JSON.stringify(initial.simulationState) === JSON.stringify(selected.simulationState));
    for (const mode of ['none', 'basic', 'advanced']) {
      await page.locator('#assist').selectOption(mode);
      check(`${name}: ${mode} hides the contact marker`, !(await snapshot(page)).renderer.ghostVisible);
    }
    await page.locator('#assist').selectOption('contact');
    await page.locator('#camera-cue').click();
    await page.waitForTimeout(500);
    check(`${name}: cue view keeps contact guidance`, (await snapshot(page)).renderer.ghostVisible);
    await page.locator('#camera-top').click();
    await page.waitForTimeout(450);
    if (touch) {
      await page.setViewportSize({ width: 320, height: 568 });
      const layout = await page.evaluate(() => {
        const tools = document.querySelector('.view-tools').getBoundingClientRect();
        const shot = document.querySelector('#shoot').getBoundingClientRect();
        return { toolbar: tools.right, shot: shot.bottom, width: innerWidth, height: innerHeight };
      });
      check('320px: toolbar and shot are on screen', layout.toolbar <= layout.width && layout.shot <= layout.height + 1, layout);
      await page.setViewportSize(viewport);
    }
    await firstPress();
    await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.power >= .27, null, { timeout: 3000 });
    await firstPress();
    await page.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.contacts.some(event =>
      event.type === 'ball-ball' && (event.ballA === 'white' || event.ballB === 'white')), null, { timeout: 20000 });
    const played = await snapshot(page);
    const collision = played.contacts.find(event => event.type === 'ball-ball' &&
      (event.ballA === 'white' || event.ballB === 'white'));
    check(`${name}: actual shot first hits the predicted ball`, [collision.ballA, collision.ballB].includes('ball-8'), collision);
    await page.reload();
    await page.waitForFunction(() => Boolean(window.__THREE_GAME_TEST_HOOKS__));
    check(`${name}: contact setting persists after reload`, await page.locator('#assist').inputValue() === 'contact');
    await page.evaluate(() => {
      const key = 'jpmath-billiards-settings-v1';
      const settings = JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify({ ...settings, assist: 'basic' }));
    });
    await page.reload();
    await page.waitForFunction(() => Boolean(window.__THREE_GAME_TEST_HOOKS__));
    check(`${name}: previously saved direction mode is preserved`, await page.locator('#assist').inputValue() === 'basic');
    await context.close();
  }
  check('No page, console or HTTP errors', errors.length === 0, errors);
  check('No remote writes', writes.length === 0, writes);
  await writeFile(path.join(output, 'result.json'), JSON.stringify({ url, checks, errors, writes }, null, 2));
} finally {
  await browser.close();
}
