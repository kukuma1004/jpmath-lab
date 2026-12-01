import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { PNG } from 'pngjs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { RUSH_STAGES } from '../src/rush.js'
import { safeLane, turnsFor } from './routes.mjs'

const port = Number(process.env.TIDE_PORT || '5219')
const url = `http://127.0.0.1:${port}/?qa=1`
const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
const server = await createServer({ server: { host: '127.0.0.1', port, strictPort: true } })
await server.listen()
const directory = process.argv[2] ?? 'artifacts/verified'
await mkdir(directory, { recursive: true })
const results = []
const current = page => page.evaluate(() => window.__THREE_GAME_DIAGNOSTICS__.state)

function observe(page) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', log => { if (log.type() === 'error') errors.push(log.text()) })
  page.setDefaultTimeout(15000)
  return errors
}

async function move(page, delta, touch) {
  const rect = await page.locator('canvas').boundingBox()
  const pixels = rect.width * delta / 10.6
  const x = rect.x + (rect.width - pixels) / 2
  const y = rect.y + rect.height * 0.66
  if (touch) {
    const send = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints })
    await send('touchStart', [{ x, y }])
    for (let i = 1; i <= 4; i += 1) await send('touchMove', [{ x: x + pixels * i / 4, y }])
    await send('touchEnd', [])
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + pixels, y)
    await page.mouse.up()
  }
}

async function screenshot(page, name) {
  const bytes = await page.screenshot({ path: `${directory}/${name}.png`, scale: 'css' })
  const { data } = PNG.sync.read(bytes)
  const colors = new Set()
  for (let index = 0; index < data.length; index += 191 * 4) {
    colors.add(((data[index] >> 3) << 10) | ((data[index + 1] >> 3) << 5) | (data[index + 2] >> 3))
  }
  assert.ok(colors.size > 140, 'The captured game is visually populated')
}

try {
  if (!process.env.RUSH_SKIP_INPUT) {
    const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const errors = observe(desktop)
    await desktop.goto(url)
    await desktop.evaluate(() => window.__THREE_GAME_TEST_HOOKS__.setClockRate(1.7))
    await desktop.getByRole('button', { name: '질주 시작' }).click()
    for (const [index, chapter] of RUSH_STAGES.entries()) {
      const turns = turnsFor(index).filter(([at]) => at < chapter.time)
      let desired = 0
      for (const [at, lane] of turns) {
        await desktop.waitForFunction(at => window.__THREE_GAME_DIAGNOSTICS__.state.time >= at, at)
        await move(desktop, lane - desired)
        desired = lane
      }
      await desktop.waitForFunction(t => window.__THREE_GAME_DIAGNOSTICS__.state.time >= t, chapter.time)
      const deadline = Date.now() + 24000
      while (Date.now() < deadline) {
        const run = await current(desktop)
        if (run.state !== 'playing') break
        const target = safeLane(run)
        if (Math.abs(desired - target) > 0.25) {
          await move(desktop, target - desired)
          desired = target
        }
        await desktop.waitForTimeout(55)
      }
      const outcome = await current(desktop)
      assert.equal(outcome.state, 'won', JSON.stringify({ index, ...outcome, enemies: outcome.enemies.length }))
      assert.equal(outcome.weapon, 3)
      assert.equal(outcome.cleared, index + 1)
      assert.ok(outcome.multiplied >= 3 && outcome.squad >= 210, JSON.stringify({ index, outcome: outcome.squad, multiplied: outcome.multiplied }))
      const proof = { stage: index + 1, time: +outcome.time.toFixed(2), squad: outcome.squad, weapon: outcome.weapon, multiplied: outcome.multiplied }
      results.push(proof)
      console.log('Mouse input', proof)
      if (index < 2) await desktop.getByRole('button', { name: '다음 전장' }).click()
    }
    await desktop.getByRole('heading', { name: '물길을 열었습니다' }).waitFor()
    await desktop.reload()
    await desktop.locator('.rush-option[aria-pressed="true"][data-stage="2"]').waitFor()
    assert.equal(await desktop.locator('.rush-option:not(:disabled)').count(), 3)
    assert.equal(await desktop.evaluate(() => localStorage.getItem('breakwater-rush-cleared-v1')), '3')
    assert.deepEqual(errors, [])
    await desktop.close()
  }

  const wide = process.env.VANGUARD_DESKTOP === '1'
  const phone = await browser.newPage(wide
    ? { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }
    : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  const errors = observe(phone)
  await phone.goto(url)
  await phone.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state.frame > 2)
  await phone.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.rushCrowd().artwork)
  await screenshot(phone, 'ready')
  const views = [
    { name: 'opening', index: 0, at: 5.42, boss: false },
    { name: 'horde', index: 2, at: 16.41, boss: false },
    { name: 'boss-sluice', index: 0, at: 33.95, boss: true },
    { name: 'boss-rail', index: 1, at: 37.0, boss: true },
    { name: 'harbor', index: 2, at: 34.9, boss: false },
    { name: 'boss-tide', index: 2, at: 40.45, boss: true },
    { name: 'rangers-one', index: 0, at: 2.28, boss: false, level: 0 },
    { name: 'rangers-two', index: 0, at: 3.62, boss: false, level: 1 },
    { name: 'rangers-three', index: 0, at: 7.11, boss: false, level: 2 },
    { name: 'rangers-four', index: 0, at: 12.1, boss: false, level: 3 },
  ]
  const selected = new Set(process.argv.slice(3))
  for (const { name, index, at, boss, level } of views) {
    if (selected.size && !selected.has(name)) continue
    await phone.evaluate(({ name, index, at, turns }) => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__
      hooks.setState(name, { mode: 'rush', index, at, turns })
      hooks.setPausedForScreenshot(true)
    }, { name, index, at, turns: turnsFor(index) })
    await phone.waitForTimeout(175)
    const metrics = await phone.evaluate(() => {
      const { state, renderer, rushCrowd } = window.__THREE_GAME_DIAGNOSTICS__
      return { boss: Boolean(state.boss), squad: state.squad, enemies: state.enemies.length,
        weapon: state.weapon, gates: state.pickups.map(p => p.small ? 'left' : p.multiply ? 'middle' : 'right'),
        crowd: rushCrowd(), draws: renderer.render.calls, triangles: renderer.render.triangles }
    })
    await screenshot(phone, name)
    results.push({ view: name, ...metrics })
    assert.equal(metrics.boss, boss)
    if (level !== undefined) assert.equal(metrics.weapon, level)
    const triangleBudget = process.env.VANGUARD_WORKING_CAPTURE === '1' ? Infinity : 300000
    assert.ok(metrics.draws > 0 && metrics.draws <= 150 && metrics.triangles > 10000 && metrics.triangles < triangleBudget,
      `${name}: ${metrics.draws} draw calls; ${metrics.triangles} triangles`)
    if (name === 'opening') assert.ok(['left', 'middle', 'right'].every(lane => metrics.gates.includes(lane)))
    if (name === 'horde') assert.ok(metrics.enemies >= 300)
    assert.equal(metrics.crowd.allies, metrics.squad)
    assert.equal(metrics.crowd.enemies, metrics.enemies)
    assert.equal(metrics.crowd.artwork, true)
  }
  if (process.env.VANGUARD_MOTION === '1') {
    await phone.evaluate(turns => {
      const hooks = window.__THREE_GAME_TEST_HOOKS__
      hooks.setState('boss-motion', { mode: 'rush', index: 2, at: 40.02, turns })
      hooks.setReducedMotion(false)
      hooks.setPausedForScreenshot(false)
    }, turnsFor(2))
    await phone.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.state.alarm?.ttl > 0.27)
    const windup = await current(phone)
    await screenshot(phone, 'motion-windup')
    await phone.waitForFunction(() => window.__THREE_GAME_DIAGNOSTICS__.rushCrowd().bossPose === 'boss-tide-strike')
    await screenshot(phone, 'motion-strike')
    await phone.waitForFunction(t => window.__THREE_GAME_DIAGNOSTICS__.state.time >= t && !window.__THREE_GAME_DIAGNOSTICS__.state.alarm, windup.time + windup.alarm.ttl)
    const recovery = await current(phone)
    await screenshot(phone, 'motion-recovery')
    results.push({ motion: 'boss', windupAt: windup.time, recoveryAt: recovery.time, illustratedStrike: true })
  }
  assert.deepEqual(errors, [])
  await phone.close()

  if (!process.env.TIDE_VISUAL_ONLY) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })
  const file = await context.newPage()
  const fileErrors = observe(file)
  await file.goto(new URL('../dist/index.html', import.meta.url).href)
  await file.locator('#viewport[data-mode="rush"]').waitFor()
  await file.getByRole('button', { name: '질주 시작' }).waitFor()
  assert.equal(await file.evaluate(() => typeof window.__THREE_GAME_TEST_HOOKS__), 'undefined')
  assert.equal(await file.evaluate(() => document.documentElement.scrollHeight <= innerHeight), true)
  await file.getByRole('button', { name: '질주 시작' }).tap()
  await file.getByRole('button', { name: '다시 도전' }).waitFor({ timeout: 18000 })
  await file.getByRole('button', { name: '다시 도전' }).tap()
  const touch = await context.newCDPSession(file)
  await move(file, -2.72, touch)
  await file.locator('#reward-recruit').filter({ hasText: '+1명' }).waitFor()
  await file.waitForFunction(() => Number(document.getElementById('squad').textContent) >= 4)
  await move(file, 5.44, touch)
  await file.locator('#reward-weapon').filter({ hasText: '2/4' }).waitFor({ timeout: 9500 })
  assert.equal(await file.locator('#weapon').textContent(), '쌍궁 척후병')
  const pause = file.getByRole('button', { name: '일시정지' })
  const pauseBox = await pause.boundingBox()
  const point = { x: pauseBox.x + pauseBox.width / 2, y: pauseBox.y + pauseBox.height / 2 }
  await file.waitForTimeout(140)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await file.locator('#viewport[data-state="paused"]').waitFor({ timeout: 6000 }).catch(async error => {
    await file.screenshot({ path: `${directory}/pause-failed.png`, scale: 'css' }).catch(() => {})
    const currentState = await file.locator('#viewport').getAttribute('data-state')
    throw new Error(`Pause state was ${currentState}. ${fileErrors.join('\n')}`, { cause: error })
  })
  await file.getByRole('button', { name: '전장 선택' }).tap()
  await file.evaluate(() => localStorage.setItem('breakwater-campaign-cleared-v1', '4'))
  await file.reload()
  await file.locator('#mode-campaign').tap()
  await file.locator('.stage-option[data-stage="4"][aria-pressed="true"]').waitFor()
  assert.equal(await file.locator('.stage-option:not(:disabled)').count(), 5)
  await file.locator('.stage-option[data-stage="0"]').tap()
  await file.getByRole('button', { name: '전투 시작' }).tap()
  await move(file, -2.13, touch)
  await file.locator('#reward-recruit').filter({ hasText: '+6명' }).waitFor()
  assert.deepEqual(fileErrors, [])
  results.push({ offline: true, width: 320, touch: true, retry: true, weaponSwap: true, legacy: true })
  console.log('Offline release and original campaign checked on 320×568.')
  }
} finally {
  await writeFile(`${directory}/metrics.json`, JSON.stringify(results, null, 2))
  await browser.close()
  await server.close()
}
