import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PNG } from 'pngjs';

const base = process.env.BOWLING_TEST_URL ?? 'http://127.0.0.1:5194/games/bowling/';
const evidence = new URL('../artifacts/browser/', import.meta.url);
await mkdir(evidence, { recursive: true });
const browser = await chromium.launch({
  channel: 'msedge', headless: true,
  args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
const results = [];
const errors = [];

async function open(options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
  return { page, context };
}

async function waitEnabled(locator) {
  await locator.page().waitForFunction(id => {
    const target = document.getElementById(id);
    return target && !target.hidden && !target.disabled && target.getClientRects().length > 0;
  }, await locator.getAttribute('id'));
}

async function go(page, url = base) {
  await page.goto(url);
  await waitEnabled(page.locator('#start'));
}

async function capture(page, name) {
  const image = await page.locator('#lane').screenshot();
  const { width, height, data } = PNG.sync.read(image);
  const colors = new Set();
  for (let y = 0; y < height; y += 5) {
    for (let x = 0; x < width; x += 5) {
      const i = (y * width + x) * 4;
      colors.add((data[i] >> 4) * 256 + (data[i + 1] >> 4) * 16 + (data[i + 2] >> 4));
    }
  }
  assert.ok(colors.size > 25, '3D canvas is visually varied');
  await page.screenshot({ path: fileURLToPath(new URL(name + '.png', evidence)), animations: 'disabled' });
  return { width, height, colors: colors.size };
}

async function checkScoreAboveLane(page) {
  const hud = await page.locator('#match-hud').boundingBox();
  const lane = await page.locator('.stage').boundingBox();
  assert.ok(hud && lane && hud.y + hud.height <= lane.y, 'the score stays above the lane');
  assert.ok(lane.width >= page.viewportSize().width * 0.9, 'active play uses the available width');

  const scorecard = page.locator('#scores');
  const summary = scorecard.locator('summary');
  assert.equal(await scorecard.getAttribute('open'), null);
  await summary.click();
  await scorecard.locator('table').waitFor({ state: 'visible' });
  assert.equal(await scorecard.locator('tbody tr').count(), 2);
  await summary.click();
  await scorecard.locator('table').waitFor({ state: 'hidden' });
}

async function turn(page, label) {
  await page.waitForFunction(value => document.querySelector('#turn').textContent.includes(value), label);
}

async function release(page, options = {}) {
  const ball = page.locator('#ball-grab');
  await waitEnabled(ball);
  const target = options.cue ? page.locator('#grab-cue') : ball;
  const bounds = await target.boundingBox();
  assert.ok(bounds, 'the live ball has a pointer target');
  const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
  const curve = options.curve ?? 0;
  const dx = options.dx ?? 0;
  const dy = Math.min(options.distance ?? 112, center.y - 12);
  assert.ok(dy >= 38);
  const pointAt = step => ({
    x: center.x + dx * step + curve * Math.max(0, step * 2 - 1) ** 2,
    y: center.y - dy * step,
  });

  if (options.touch) {
    const client = await page.context().newCDPSession(page);
    const dispatch = (type, point) => client.send('Input.dispatchTouchEvent', {
      type, touchPoints: point ? [{ ...point, id: 1 }] : [],
    });
    try {
      await dispatch('touchStart', center);
      assert.equal(await ball.getAttribute('data-state'), 'held');
      for (let i = 1; i <= 8; i++) {
        await dispatch('touchMove', pointAt(i / 8));
      }
      if (options.held) await options.held(page);
      await dispatch(options.cancel ? 'touchCancel' : 'touchEnd');
    } finally {
      await client.detach();
    }
    return;
  }

  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  assert.equal(await ball.getAttribute('data-state'), 'held');
  for (let i = 1; i <= 12; i++) {
    const point = pointAt(i / 12);
    await page.mouse.move(point.x, point.y);
  }
  if (options.held) await options.held(page);
  await page.mouse.up();
}

async function curveAndCancel(page) {
  const ball = page.locator('#ball-grab');
  await waitEnabled(ball);
  const bounds = await ball.boundingBox();
  const anchor = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, id: 1 };
  const client = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
  try {
    await send('touchStart', [anchor]);
    for (let i = 1; i <= 9; i++) {
      const t = i / 9;
      await send('touchMove', [{ ...anchor, y: anchor.y - 48 * t,
        x: anchor.x + 14 * Math.max(0, t * 2 - 1) ** 2 }]);
    }
    await page.waitForFunction(() => document.querySelector('#ball-grab').dataset.spin === 'right');
    await send('touchCancel', []);
    assert.equal(await ball.getAttribute('data-state'), 'ready');
    assert.equal(await ball.getAttribute('data-spin'), 'none');
    assert.match(await page.locator('#delivery').textContent(), /1번째/);
  } finally {
    await client.detach();
  }
}

async function timedGutter(page) {
  const previous = await page.locator('#score-table').textContent();
  await release(page, { dx: 185 });
  await page.clock.fastForward(6500);
  await page.waitForFunction(score => document.querySelector('#score-table').textContent !== score, previous);
}

async function roomHost(format) {
  const host = await open({ viewport: { width: 1045, height: 760 } });
  host.outbound = [];
  host.page.on('websocket', ws => ws.on('framesent', frame => {
    const data = JSON.parse(String(frame.payload));
    if (data.type === 'roll') host.outbound.push(data.intent);
  }));
  await go(host.page);
  await host.page.locator('[data-place="invite"]').click();
  await host.page.locator('[data-mode="' + format + '"]').click();
  await host.page.locator('#start').click();
  await host.page.locator('#room-code').waitFor({ state: 'visible' });
  assert.equal(await host.page.locator('#lobby-start').isDisabled(), true);
  return host;
}

async function join(code, useQuery = false) {
  const client = await open({ viewport: { width: 890, height: 650 } });
  const inviteUrl = new URL(base);
  if (useQuery) inviteUrl.searchParams.set('room', code);
  await go(client.page, inviteUrl.href);
  if (!useQuery) {
    await client.page.locator('[data-place="invite"]').click();
    await client.page.locator('#room-input').fill(code.toLowerCase());
  } else {
    assert.equal(await client.page.locator('#room-input').inputValue(), code);
  }
  await client.page.locator('#join button').click();
  await client.page.locator('#room-code').waitFor({ state: 'visible' });
  return client;
}

try {
  const desktop = await open({ viewport: { width: 1366, height: 768 } });
  await go(desktop.page);
  results.push({ desktopMenu: await capture(desktop.page, 'desktop-menu') });
  await desktop.page.locator('#start').click();
  await turn(desktop.page, 'A 선수');
  await checkScoreAboveLane(desktop.page);
  results.push({ desktopAim: await capture(desktop.page, 'desktop-aim') });
  await release(desktop.page);
  await desktop.page.waitForFunction(() => document.querySelector('#turn-note').textContent === '핀 낙하 확인 중');
  await desktop.page.locator('#shot-banner').waitFor({ state: 'visible' });
  const mark = await desktop.page.locator('#shot-banner').textContent();
  assert.match(mark, /스트라이크|[1-9]핀/);
  await desktop.page.locator('#pin-map').waitFor({ state: 'visible' });
  const knockedDown = mark === '스트라이크!' ? 10 : Number.parseInt(mark, 10);
  assert.equal(await desktop.page.locator('#pin-map .standing').count(), 10 - knockedDown);
  results.push({ desktopImpact: await capture(desktop.page, 'desktop-impact') });
  await waitEnabled(desktop.page.locator('#ball-grab'));
  assert.match(await desktop.page.locator('#scores tbody tr').first().textContent(), /X|[1-9]/);
  assert.equal(await desktop.page.locator('input[type="range"]').count(), 0);
  const keyboardBall = desktop.page.locator('#ball-grab');
  await keyboardBall.focus();
  await keyboardBall.press('Shift+ArrowLeft');
  assert.equal(await keyboardBall.getAttribute('data-spin'), 'left');
  await keyboardBall.press('Enter');
  await desktop.page.locator('#shot-banner').waitFor({ state: 'visible' });
  await desktop.page.locator('#mute').click();
  results.push('Keyboard aim, spin and release');
  assert.equal(await desktop.page.locator('#mute').getAttribute('aria-pressed'), 'true');
  await desktop.context.close();

  const mobile = await open({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await go(mobile.page);
  await mobile.page.locator('[data-mode="doubles"]').tap();
  await mobile.page.locator('#start').tap();
  await turn(mobile.page, 'A팀 1번');
  await checkScoreAboveLane(mobile.page);
  await waitEnabled(mobile.page.locator('#ball-grab'));
  const ballBounds = await mobile.page.locator('#ball-grab').boundingBox();
  assert.ok(ballBounds.y + ballBounds.height <= 568);
  assert.equal(await mobile.page.evaluate(() => document.documentElement.scrollWidth), 320);
  results.push({ mobileAim: await capture(mobile.page, 'mobile-aim'), ballBounds });
  await curveAndCancel(mobile.page);
  await release(mobile.page, { touch: true, curve: 10, distance: 44, cue: true });
  await mobile.page.locator('#shot-banner').waitFor({ state: 'visible' });
  assert.match(await mobile.page.locator('#shot-banner').textContent(), /스트라이크|[1-9]핀/);
  await waitEnabled(mobile.page.locator('#ball-grab'));
  await mobile.context.close();
  results.push('320×568 one-stroke touch hook from the ball label, cancellation and score');

  const denied = await open({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  await denied.page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => new Promise((_, reject) => {
      window.denyCamera = () => reject(new DOMException('Test denial', 'NotAllowedError'));
    });
  });
  await go(denied.page);
  await denied.page.locator('#start').tap();
  assert.equal(await denied.page.locator('#camera-panel').isVisible(), false);
  await denied.page.locator('#camera-toggle').tap();
  await denied.page.locator('#camera-panel[data-phase="loading"]').waitFor();
  await waitEnabled(denied.page.locator('#ball-grab'));
  await denied.page.evaluate(() => window.denyCamera());
  await denied.page.getByText('카메라 권한이 꺼져 있어요.', { exact: false }).waitFor();
  await waitEnabled(denied.page.locator('#ball-grab'));
  assert.equal(await denied.page.locator('#camera-toggle').getAttribute('aria-pressed'), 'false');
  assert.equal(await denied.page.evaluate(() => document.documentElement.scrollWidth), 320);
  await denied.context.close();
  results.push('Camera is opt-in and manual input stays available during permission and after denial');

  const full = await open({ viewport: { width: 980, height: 670 }, reducedMotion: 'reduce' });
  await full.page.clock.install();
  await go(full.page);
  await full.page.locator('[data-mode="doubles"]').click();
  await full.page.locator('#start').click();
  const names = ['A팀 1번', 'B팀 1번', 'A팀 2번', 'B팀 2번'];
  for (let frame = 0; frame < 8; frame++) {
    await turn(full.page, names[frame % 4]);
    await timedGutter(full.page);
    await timedGutter(full.page);
  }
  await full.page.locator('#result').waitFor({ state: 'visible' });
  assert.equal(await full.page.locator('#winner').textContent(), '무승부');
  assert.equal(await full.page.locator('#result-score').textContent(), '0 : 0');
  await full.page.locator('#retry').click();
  await turn(full.page, 'A팀 1번');
  await full.context.close();
  results.push('Local 2:2 full 4-frame draw with gutter, seat rotation and retry');

  for (const format of ['duel', 'doubles']) {
    const host = await roomHost(format);
    const code = await host.page.locator('#room-code').textContent();
    const clients = [host];
    for (let i = 1; i < (format === 'duel' ? 2 : 4); i++) {
      clients.push(await join(code, i === 1));
    }
    await waitEnabled(host.page.locator('#lobby-start'));
    await host.page.locator('#lobby-start').click();
    await Promise.all(clients.map(client => client.page.locator('#play').waitFor({ state: 'visible' })));
    assert.match(await host.page.locator('#turn').textContent(), /내 차례/);
    assert.equal(await clients[1].page.locator('#ball-grab').isDisabled(), true);
    const curve = format === 'duel' ? -13 : 13;
    await release(host.page, { curve, distance: 70, held: page => capture(page, 'desktop-held') });
    await Promise.all(clients.map(client => client.page.locator('#shot-banner').waitFor({ state: 'visible' })));
    assert.equal(host.outbound.length, 1);
    assert.ok(host.outbound[0].hook * Math.sign(curve) >= 0.3, 'the room receives the same hook direction as the curved release');
    assert.ok(host.outbound[0].power >= 0.45, 'pausing for the held screenshot still allows a soft delivery');
    assert.ok(host.outbound[0].loft > 0 && host.outbound[0].loft <= 1, 'the room receives the release loft');
    const marks = await Promise.all(clients.map(client => client.page.locator('#shot-banner').textContent()));
    assert.ok(marks.every(mark => mark === marks[0]));
    const racks = await Promise.all(clients.map(client => client.page.locator('#pin-map').getAttribute('aria-label')));
    assert.ok(racks[0] && racks.every(rack => rack === racks[0]), 'all players see the same standing pin numbers');
    const resumed = clients.at(-1).page;
    await resumed.reload();
    await resumed.locator('#play').waitFor({ state: 'visible' });
    await host.page.locator('#shot-banner').waitFor({ state: 'hidden' });
    const score = await host.page.locator('#score-table').textContent();
    await resumed.waitForFunction(expected => document.querySelector('#score-table').textContent === expected, score);
    if (format === 'doubles') {
      results.push({ onlineDoubles: await capture(host.page, 'online-doubles') });
      assert.equal(await resumed.locator('#ball-grab').isDisabled(), true);
      for (const [seat, name] of names.entries()) {
        const page = clients[seat].page;
        if (seat === 0 && !(await page.locator('#turn').textContent()).includes(name)) continue;
        await turn(page, name);
        let shots = 0;
        while ((await page.locator('#turn').textContent()).includes(name)) {
          assert.ok(++shots <= 2, 'seat completes its frame within two throws');
          const previous = await page.locator('#score-table').textContent();
          await release(page);
          await page.waitForFunction(score => document.querySelector('#score-table').textContent !== score, previous);
        }
      }
      await turn(host.page, 'A팀 1번');
      assert.equal(await host.page.locator('#hud-frame').textContent(), '3 / 4 프레임');
      results.push('All four connected players can roll in A1 → B1 → A2 → B2 order');
    }
    await Promise.all(clients.map(client => client.context.close()));
    results.push(format + ' room starts only when full, broadcasts actual pinfall and restores identical score on reload');
  }

  assert.deepEqual(errors, []);
  await writeFile(new URL('results.json', evidence), JSON.stringify({ base, results, errors }, null, 2));
  console.log(JSON.stringify({ results, errors }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ results, errors }, null, 2));
  throw error;
} finally {
  await browser.close();
}
