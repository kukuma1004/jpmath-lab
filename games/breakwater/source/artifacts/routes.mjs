import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { newRush, RUSH_LIMIT, RUSH_STAGES, rushFormation, tickRush } from '../src/rush.js'

const lanes = [[0,-2.72],[2.43,2.72],[4.02,-2.72],[5.39,2.72],[6.7,0],[7.45,-2.72],[10.34,2.72],
  [13.59,0],[14.39,-2.72],[15.5,2.72],[18.67,-2.72],[20.67,0],[21.4,-2.72],[24.73,2.72],
  [27.62,0],[28.42,-2.72],[30,2.72],[34.55,0],[35.42,-2.72]]

export function turnsFor(stage) {
  const windows = RUSH_STAGES[stage].multipliers.map(([at]) => [at - 0.38, at + 0.20])
  const markers = [...new Set(lanes.map(([at]) => at).concat(windows.flat()))].sort((a, b) => a - b)
  return markers.reduce((turns, at) => {
    const next = windows.some(([from, until]) => at >= from && at < until)
      ? 0 : lanes.findLast(([when]) => when <= at)[1]
    if (turns.at(-1)?.[1] !== next) turns.push([at, next])
    return turns
  }, [])
}

export function safeLane(run) {
  const bossX = run.boss?.x ?? 0
  const zones = run.alarm?.zones ?? []
  return [bossX, 0, -2.35, 2.35, -3.40, 3.40].find(x =>
    zones.every(zone => Math.abs(x - zone.x) > zone.width / 2 + 0.24)
  ) ?? 0
}

function simulate(stage, command) {
  const run = newRush(stage)
  const values = { left: 0, levels: [], multipliers: [], max: 1, enemies: 0, bossWarnings: 0, pulse: 0 }
  while (run.time < 80 && run.state === 'playing') {
    const target = command(run)
    const previous = run.count
    tickRush(run, 1 / 60, target, 0, (event, data) => {
      if (event === 'recruit' && data.small) {
        assert.ok(data.people === 1 || (data.people === 0 && run.count === RUSH_LIMIT))
        assert.ok(data.x < 0)
        values.left += data.people
      }
      if (event === 'recruit' && data.multiply) {
        assert.equal(data.x, 0)
        assert.equal(run.count, Math.min(RUSH_LIMIT, previous * data.factor))
        values.multipliers.push([data.factor, run.count])
      }
      if (event === 'upgrade') {
        assert.ok(data.x > 0)
        values.levels.push(data.level)
      }
      if (event === 'overcharge') values.pulse += 1
      if (event === 'alarm') values.bossWarnings += 1
    })
    values.max = Math.max(values.max, run.count)
    values.enemies = Math.max(values.enemies, run.enemies.filter(enemy => enemy.z > -50).length)
  }
  return { state: run.state, time: +run.time.toFixed(2), survivors: run.count, ...values }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const report = RUSH_STAGES.map((chapter, index) => {
    const turns = turnsFor(index)
    const result = simulate(index, run => run.boss ? safeLane(run) : turns.findLast(([at]) => at <= run.time)[1])
    assert.equal(result.state, 'won')
    assert.deepEqual(result.levels, [1, 2, 3])
    assert.equal(result.multipliers.length, chapter.multipliers.length)
    assert.equal(result.max, RUSH_LIMIT)
    assert.ok(result.left >= 8 && result.enemies > 155 && result.bossWarnings >= 1 && result.pulse >= 1)
    const risks = simulate(index, () => 0)
    assert.equal(risks.state, 'lost', 'Staying in the center before recruiting is unsafe')
    const column = simulate(index, () => -2.72)
    assert.ok(column.max < RUSH_LIMIT, 'Left increments should not have a multiplier effect')
    return { chapter: chapter.name, ...result, centerLoss: risks.time }
  })
  const full = rushFormation(RUSH_LIMIT, -3.51)
  assert.equal(full.length, RUSH_LIMIT)
  assert.ok(full.every(unit => Math.abs(unit.x) <= 3.81 && unit.z >= 0))
  console.log(JSON.stringify(report, null, 2))
}
