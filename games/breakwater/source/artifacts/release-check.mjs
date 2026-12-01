import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { STAGES } from '../src/campaign.js'

const browser = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader'] })
const reports = []
try {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true, offline: true,
  })
  const page = await context.newPage()
  const errors = []
  const remote = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('request', request => { if (/^https?:/.test(request.url())) remote.push(request.url()) })
  const file = new URL('../dist/index.html', import.meta.url).href
  await page.goto(file)
  await page.locator('#viewport[data-mode="rush"]').waitFor()
  assert.equal(await page.evaluate(() => typeof window.__THREE_GAME_TEST_HOOKS__), 'undefined')

  await page.evaluate(() => localStorage.setItem('breakwater-campaign-cleared-v1', '8'))
  await page.reload()
  await page.getByRole('button', { name: '여덟 전선' }).tap()
  await page.locator('#viewport[data-mode="campaign"][data-state="ready"]').waitFor()
  assert.equal(await page.locator('.stage-option:not(:disabled)').count(), STAGES.length)
  for (const [index, stage] of STAGES.entries()) {
    const button = page.locator(`.stage-option[data-stage="${index}"]`)
    await button.tap()
    await page.locator(`.stage-option[data-stage="${index}"][aria-pressed="true"]`).waitFor()
    assert.match(await page.locator('#stage-label').textContent(), new RegExp(stage.name))
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight), true)
    reports.push({ stage: stage.name, selected: true })
  }

  await page.locator('.stage-option[data-stage="0"]').tap()
  await page.getByRole('button', { name: '전투 시작' }).tap()
  const touch = await context.newCDPSession(page)
  const { x, y, width, height } = await page.locator('canvas').boundingBox()
  const origin = x + width / 2
  const row = y + height * 0.66
  const send = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints })
  await send('touchStart', [{ x: origin, y: row }])
  for (let step = 1; step <= 4; step += 1) {
    await send('touchMove', [{ x: origin - width * 0.20 * step / 4, y: row }])
  }
  await send('touchEnd', [])
  await page.locator('#reward-recruit').filter({ hasText: '+6명' }).waitFor()
  await mkdir('.dream-loop/final', { recursive: true })
  await page.screenshot({ path: '.dream-loop/final/offline-touch.png', scale: 'css' })
  assert.deepEqual(errors, [])
  assert.deepEqual(remote, [])
  reports.push({ offline: true, touch: true, viewport: [320, 568], stageSave: 8, externalRequests: 0 })
  await writeFile('artifacts/campaign-offline-result.json', JSON.stringify(reports, null, 2))
  console.log(JSON.stringify(reports))
} finally {
  await browser.close()
}
