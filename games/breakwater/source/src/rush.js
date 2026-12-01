export const RUSH_WEAPONS = ['경량궁수', '쌍궁 척후병', '관통 창포대', '폭풍 공병대']
export const RUSH_LIMIT = 320
export const RUSH_LANE = 2.72
export const RUSH_STAGES = [
  {
    name: '모래빛 수문', boss: '수문 파수기', time: 32, hp: 1210,
    plan: '왼쪽 +1로 병력을 모으고 오른쪽 표적을 부수세요. 가운데 배수문은 적을 뚫어야 닿아요.',
    conversions: [7, 13, 20, 26, 32, 40],
    multipliers: [[7, 3], [14, 3], [21, 4], [28, 3]],
    attacks: ['center', 'aim', 'outer'],
  },
  {
    name: '구리 조차장', boss: '쌍륜 분쇄기', time: 35, hp: 1640,
    plan: '오른쪽에서 관통 병종을 먼저 얻으면 중앙 갑옷병을 뚫기 쉬워요.',
    conversions: [8, 15, 23, 30, 38, 46, 53],
    multipliers: [[7.5, 3], [14.6, 4], [22.3, 3], [29, 4]],
    attacks: ['outer', 'left', 'right', 'aim'],
  },
  {
    name: '파도 관측소', boss: '조류 수집기', time: 38, hp: 2150,
    plan: '왼쪽에서 대열을 지키며 오른쪽 폭풍 공병대를 준비해요. 큰 배수문은 폭풍 공세 사이에 열려요.',
    conversions: [9, 17, 26, 35, 44, 51, 60],
    multipliers: [[7.85, 3], [15, 4], [22.5, 4], [31.1, 5], [35, 3]],
    attacks: ['outer', 'center', 'aim', 'right', 'left'],
  },
]

const progressKey = 'breakwater-rush-cleared-v1'
export function loadRushCleared() {
  try {
    const value = localStorage.getItem(progressKey)
    return /^[0-3]$/.test(value) ? Number(value) : 0
  } catch {
    return 0
  }
}

export function saveRushCleared(cleared) {
  const best = Math.max(loadRushCleared(), cleared)
  try { localStorage.setItem(progressKey, String(best)) } catch { /* Play continues without storage. */ }
  return best
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const movement = 7.5
const shotSpeed = 38
const conversionInterval = 4.85
const danger = {
  center: [{ x: 0, width: 3.58 }],
  left: [{ x: -1.88, width: 3.24 }],
  right: [{ x: 1.88, width: 3.24 }],
  outer: [{ x: -2.5, width: 2.6 }, { x: 2.5, width: 2.6 }],
}

export function rushFormation(count, x) {
  if (!count) return []
  const ranks = [{ x, z: 0 }]
  const columns = count > 150 ? 21 : count > 85 ? 16 : count > 38 ? 12 : count > 18 ? 8 : count > 7 ? 5 : 3
  for (let row = 0; ranks.length < count; row += 1) {
    const width = Math.min(columns, count - ranks.length, 3 + row * 3)
    const spacing = columns > 10 ? Math.min(0.48, 6.68 / (columns - 1)) : 0.53
    const half = (width - 1) * spacing / 2
    const center = clamp(x, -3.81 + half, 3.81 - half)
    for (let index = 0; index < width; index += 1) {
      ranks.push({ x: center - half + index * spacing, z: 0.5 + row * (count > 150 ? 0.36 : 0.44) })
    }
  }
  return ranks
}

function addGate(run, type, z, amount) {
  const recruit = type !== 'upgrade'
  run.pickups.push({
    id: ++run.serial, kind: recruit ? 'recruit' : 'upgrade', rush: true, z, flash: 0,
    x: type === 'one' ? -RUSH_LANE : recruit ? 0 : RUSH_LANE,
    small: type === 'one', multiply: type === 'multiply', amount: recruit ? amount : undefined,
    hp: recruit ? undefined : amount, maxHp: recruit ? undefined : amount,
    overcharge: !recruit && run.weapon === RUSH_WEAPONS.length - 1,
  })
}

function mountRank(run, z) {
  const row = run.rank++
  const thick = run.wave > 1
  const size = thick ? 15 + run.stage : 12 + run.stage
  const center = [0, 0.27, -0.25, -0.17, 0.14][row % 5]
  for (let index = 0; index < size; index += 1) {
    const kind = thick && (index + row * 2) % (run.stage === 1 ? 5 : 9) === 0
      ? 'armor' : thick && (index * 2 + row) % 7 === 2 ? 'runner' : 'grunt'
    const width = thick && row % 5 === 2 ? 5.8 : thick ? 3.9 : 2.8
    const x = clamp(center + (index / (size - 1) - 0.5) * width, -3.7, 3.7)
    const hp = kind === 'armor' ? 6 + run.stage : kind === 'runner' ? 2 : 2 + Number(run.stage === 2 && thick)
    run.enemies.push({
      kind, id: ++run.serial, x, lane: x, z: z - (index % 3) * 0.54, hp, maxHp: hp,
      radius: kind === 'armor' ? 0.38 : 0.27,
      speed: (kind === 'runner' ? 8.0 : kind === 'armor' ? 6.35 : 7.15) + run.stage * 0.27,
      loss: kind === 'armor' ? 3 : 1,
    })
  }
}

export function newRush(stage, preview = false) {
  const chapter = RUSH_STAGES[stage]
  const run = {
    stage, chapter, time: 0, bossTime: chapter.time, wave: 1, state: 'playing',
    x: 0, distance: 0, traveled: 0, count: 1, weapon: 0, kills: 0, recruited: 0,
    shots: [], pickups: [], enemies: [], boss: null, alarm: null, serial: 0,
    nextRecruit: 0, nextRight: 1, nextMultiplier: 0, volley: 0.05, rank: 0, nextRank: 0.42, volleyId: 0,
    protection: 0, strikeCount: 0, choices: 0, overcharges: 0, multiplied: 0,
  }
  for (let row = 0; row < 8; row += 1) mountRank(run, -24 - row * 3.1)
  for (let row = 0; row < 8; row += 1) addGate(run, 'one', -7.45 - row * 5.1, 1)
  addGate(run, 'upgrade', -25, chapter.conversions[0])
  if (preview) addGate(run, 'multiply', -17.5, chapter.multipliers[0][1])
  return run
}

function takeLoss(run, amount, x, emit, boss = false) {
  if (run.protection > 0) return
  const loss = Math.min(run.count, amount)
  run.count -= loss
  run.protection = boss ? 0.42 : 0.19
  emit('hurt', { x, z: 0, loss, boss })
  if (!run.count) run.state = 'lost'
}

function moveGates(run, dt, emit) {
  if (run.time >= run.nextRecruit && run.time < run.bossTime - 5.9) {
    addGate(run, 'one', -48.25, 1)
    run.nextRecruit += 0.68
  }
  if (run.time >= run.nextRight * conversionInterval && run.time < run.bossTime - 3.4) {
    const target = run.chapter.conversions[run.nextRight++]
    if (target) addGate(run, 'upgrade', -28.5, target)
  }
  const [at, factor] = run.chapter.multipliers[run.nextMultiplier] ?? [Infinity, 0]
  if (run.time >= at - 3.4) {
    addGate(run, 'multiply', -3.4 * movement, factor)
    run.nextMultiplier += 1
  }
  for (const pickup of run.pickups) {
    if (pickup.used) continue
    pickup.z += dt * movement
    pickup.flash = Math.max(0, pickup.flash - dt)
    if (pickup.z < 0) continue
    if (pickup.kind === 'recruit' && Math.abs(run.x - pickup.x) < (pickup.small ? 1.06 : 0.87)) {
      const wanted = pickup.multiply ? pickup.amount * run.count : run.count + pickup.amount
      const people = Math.min(RUSH_LIMIT, wanted) - run.count
      run.count += people
      run.recruited += people
      run.choices += 1
      if (pickup.multiply) run.multiplied += 1
      emit('recruit', { x: pickup.x, z: 0, people, multiply: pickup.multiply, factor: pickup.amount, small: pickup.small })
    }
  }
  run.pickups = run.pickups.filter(pickup => !pickup.used && pickup.z < 0)
}

function volley(run, emit) {
  const level = run.weapon
  const leader = { x: run.x, z: 0 }
  const angles = level === 0 ? [0] : level === 1 ? [-0.055, 0.055] : [-0.09, 0, 0.09]
  const extra = Math.min(23, Math.floor(Math.sqrt(run.count) * 1.58))
  const strength = 1 + Math.floor(Math.sqrt(run.count) / 4.8)
  function fire(x, z, dx, main = false) {
    run.shots.push({
      x, z, startZ: z, dx, damage: strength + (main && level > 1 ? 1 : 0),
      level, pierce: level === 2 && main ? 2 : 0, blast: level === 3 && main,
    })
  }
  for (const angle of angles) fire(leader.x, -0.44, angle, true)
  if (run.count > 1) {
    const width = Math.min(3.05, 0.48 + Math.sqrt(run.count) * 0.27)
    const center = clamp(run.x, -3.8 + width / 2, 3.8 - width / 2)
    for (let index = 0; index < extra; index += 1) {
      const spread = extra > 1 ? index / (extra - 1) - 0.5 : 0
      fire(center + spread * width, 0.16 + ((index + run.volleyId) % 3) * 0.32, spread * 0.038)
    }
  }
  run.volleyId += 1
  emit('shoot', { ...leader, level, wide: run.count >= 6 })
}

function hit(run, unit, power, emit) {
  unit.hp -= power
  unit.flash = 0.10
  if (unit.hp > 0) return
  emit('destroy', unit)
  if (unit.kind === 'boss') run.state = 'won'
  else run.kills += 1
}

function discharge(run, rack, emit) {
  rack.used = true
  run.choices += 1
  if (run.weapon < RUSH_WEAPONS.length - 1) {
    run.weapon += 1
    emit('upgrade', { x: rack.x, z: rack.z, level: run.weapon })
    return
  }
  run.overcharges += 1
  emit('overcharge', rack)
  for (const enemy of run.enemies) {
    if (enemy.hp > 0 && enemy.z > -24) hit(run, enemy, 9, emit)
  }
}

function moveShots(run, dt, emit) {
  const step = shotSpeed * dt
  for (const shot of run.shots) {
    let nearest = shot.z - step
    let unit
    let rack
    for (const enemy of run.enemies) {
      if (enemy.hp <= 0 || enemy.id === shot.lastHit || enemy.z > shot.z || enemy.z < nearest) continue
      const x = shot.x + (shot.z - enemy.z) * shot.dx
      if (Math.abs(x - enemy.x) > enemy.radius + 0.1) continue
      nearest = enemy.z
      unit = enemy
    }
    for (const pickup of run.pickups) {
      if (pickup.kind !== 'upgrade' || pickup.used || pickup.z > shot.z || pickup.z < nearest) continue
      const x = shot.x + (shot.z - pickup.z) * shot.dx
      if (Math.abs(x - pickup.x) > 1.16) continue
      nearest = pickup.z
      rack = pickup
    }
    if (rack) {
      shot.dead = true
      rack.hp -= shot.damage
      rack.flash = 0.13
      if (rack.hp <= 0) discharge(run, rack, emit)
      else emit('target', rack)
    } else if (unit) {
      hit(run, unit, shot.damage, emit)
      if (shot.blast && unit.kind !== 'boss') {
        emit('blast', unit)
        for (const enemy of run.enemies) {
          if (enemy !== unit && enemy.hp > 0 && enemy.kind !== 'boss' &&
              Math.abs(enemy.x - unit.x) < 0.82 && Math.abs(enemy.z - unit.z) < 1.30) hit(run, enemy, 2, emit)
        }
      }
      shot.lastHit = unit.id
      if (shot.pierce > 0) shot.pierce -= 1
      else shot.dead = true
    }
    shot.z -= step
    shot.x += step * shot.dx
  }
  run.shots = run.shots.filter(shot => !shot.dead && shot.z > -51 && Math.abs(shot.x) < 5.2)
}

function moveBoss(run, boss, dt, emit) {
  boss.z = Math.min(-9.75, boss.z + dt * 7.6)
  boss.x = Math.sin((run.time - run.bossTime) * 0.92) * 1.38
  if (!run.alarm && run.time >= boss.nextAttack) {
    const attacks = run.chapter.attacks
    const attack = attacks[run.strikeCount++ % attacks.length]
    const zones = danger[attack] ?? [{ x: clamp(run.x, -2.7, 2.7), width: 2.67 }]
    run.alarm = { attack, zones, ttl: 1.24 }
    emit('alarm', run.alarm)
  }
  if (!run.alarm) return
  run.alarm.ttl -= dt
  if (run.alarm.ttl > 0) return
  const { zones } = run.alarm
  run.alarm = null
  boss.nextAttack = run.time + (boss.hp < boss.maxHp / 2 ? 0.88 : 1.35)
  for (const zone of zones) emit('strike', zone)
  if (zones.some(zone => Math.abs(run.x - zone.x) < zone.width / 2)) {
    takeLoss(run, Math.max(5, Math.ceil(run.count * 0.31)), run.x, emit, true)
  }
}

function moveEnemies(run, dt, emit) {
  for (const enemy of run.enemies) {
    enemy.flash = Math.max(0, (enemy.flash ?? 0) - dt)
    if (enemy.kind === 'boss') {
      moveBoss(run, enemy, dt, emit)
      continue
    }
    enemy.z += dt * enemy.speed
    const shift = enemy.kind === 'runner' ? 0.38 : 0.16
    enemy.x = enemy.lane + Math.sin(run.time * 2.2 + enemy.id) * shift
    if (enemy.z < 0.15) continue
    enemy.passed = true
    const width = Math.min(1.64, 0.24 + Math.sqrt(run.count) * 0.16)
    if (Math.abs(enemy.x - run.x) < width + enemy.radius) {
      const pressure = Math.min(7, Math.floor(run.count * 0.022))
      takeLoss(run, enemy.loss + pressure, enemy.x, emit)
    }
    if (run.state === 'lost') break
  }
  run.enemies = run.enemies.filter(enemy => !enemy.passed && enemy.hp > 0)
}

export function tickRush(run, dt, target, direction, emit) {
  if (run.state !== 'playing') return
  const next = direction ? run.x + direction * dt * 12.6 : target
  const x = clamp(next, -3.51, 3.51)
  const previous = run.x
  run.x += (x - previous) * (1 - Math.exp(-dt * (direction ? 100 : 30)))
  run.traveled += Math.abs(run.x - previous)
  run.time += dt
  run.distance += dt * (run.boss ? 2.9 : movement)
  run.wave = run.time < 8 ? 1 : run.time < 17 ? 2 : 3
  run.protection = Math.max(0, run.protection - dt)
  moveGates(run, dt, emit)
  if (run.time >= run.nextRank && run.time < run.bossTime - 2.0) {
    mountRank(run, -48)
    const surge = run.rank % 9 < 6
    run.nextRank += (surge ? 0.30 : 0.46) - run.stage * 0.021
  }
  if (!run.boss && run.time >= run.bossTime) {
    const hp = run.chapter.hp
    run.boss = { kind: 'boss', id: ++run.serial, x: 0, z: -27, hp, maxHp: hp, radius: 1.30,
      nextAttack: run.time + 1.7, flash: 0 }
    run.enemies.push(run.boss)
    emit('boss', run.boss)
  }
  moveEnemies(run, dt, emit)
  if (run.state !== 'playing') return
  run.volley -= dt
  if (run.volley <= 0) {
    volley(run, emit)
    run.volley += [0.23, 0.198, 0.184, 0.173][run.weapon]
  }
  moveShots(run, dt, emit)
  run.enemies = run.enemies.filter(enemy => enemy.hp > 0)
  run.pickups = run.pickups.filter(pickup => !pickup.used)
}
