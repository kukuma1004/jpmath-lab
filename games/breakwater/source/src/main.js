import * as THREE from 'three'
import { formation, makePreview, newCombat, tickCombat, WEAPONS } from './combat.js'
import { loadCleared, saveCleared, STAGES } from './campaign.js'
import { createEffects, createHazard, createPickups } from './field-effects.js'
import { createAudio } from './sound.js'
import { createCrowd, createWorld } from './world.js'
import { createRushCrowd, createRushWorld } from './rush-world.js'
import { createArtCrowd, rushArtFormation } from './art-crowd.js'
import { loadRushCleared, newRush, RUSH_STAGES, RUSH_WEAPONS, saveRushCleared, tickRush } from './rush.js'

const el = id => document.getElementById(id)
const viewport = el('viewport')
const canvas = el('canvas')
const ui = {
  overlay: el('overlay'), title: el('overlay-title'), kicker: el('overlay-kicker'),
  copy: el('overlay-copy'), action: el('action'), restart: el('restart'), pause: el('pause'),
  sound: el('sound'), squad: el('squad'), weapon: el('weapon'), wave: el('wave'),
  progress: el('progress'), hint: el('hint'), toast: el('toast'), boss: el('boss-hud'),
  bossHealth: el('boss-health'), stageLabel: el('stage-label'), stagePicker: el('stage-picker'), stageMenu: el('stage-menu'),
  recruitCue: el('reward-recruit'), weaponCue: el('reward-weapon'),
  modePicker: el('mode-picker'), modeRush: el('mode-rush'), modeCampaign: el('mode-campaign'),
  rushPicker: el('rush-picker'), objective: el('rush-objective'), beat: el('rush-beat'), equipmentLabel: el('equipment-label'),
}
const stageButtons = [...ui.stagePicker.querySelectorAll('button')]
const rushButtons = [...ui.rushPicker.querySelectorAll('button')]

const overlays = {
  ready: ['성문 전선', '해협 돌파', '좌우로 움직여 병사를 모으고 무기 상자를 쏘세요.', '전투 시작'],
  paused: ['성문 전선', '일시정지', '준비되면 전투를 이어가세요.', '계속하기'],
  won: ['작전 성공', '성문 돌파', '', '다시 도전'],
  lost: ['작전 종료', '대열이 무너졌습니다', '', '다시 도전'],
  error: ['실행 오류', '3D 화면을 열 수 없어요', 'WebGL 2를 지원하는 브라우저에서 새로 열어 주세요.', '다시 불러오기'],
}

function boot() {
  const scene = new THREE.Scene()
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  const camera = new THREE.PerspectiveCamera(49, 1, 0.17, 155)
  const campaign = { world: createWorld(scene), crowd: createArtCrowd(scene, camera, createCrowd(scene), true) }
  const campaignFog = scene.fog
  const rush = { world: createRushWorld(scene), crowd: createArtCrowd(scene, camera, createRushCrowd(scene)) }
  const pickups = createPickups(scene)
  const hazards = [createHazard(), createHazard()]
  const effects = createEffects(scene)
  for (const hazard of hazards) scene.add(hazard.root)
  const allies = []
  const audio = createAudio()
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const keys = new Set()
  const left = ['ArrowLeft', 'KeyA']
  const right = ['ArrowRight', 'KeyD']
  const movementKeys = new Set([...left, ...right])
  const fixedStep = 1 / 60
  let mode = new URLSearchParams(location.search).get('mode') === 'campaign' ? 'campaign' : 'rush'
  const cleared = { campaign: loadCleared(), rush: loadRushCleared() }
  const stageList = () => mode === 'rush' ? RUSH_STAGES : STAGES
  const lastStage = () => stageList().length - 1
  const nextUnlocked = () => Math.min(cleared[mode], lastStage())
  const stageSelection = { rush: Math.min(cleared.rush, RUSH_STAGES.length - 1), campaign: Math.min(cleared.campaign, STAGES.length - 1) }
  const weapons = () => mode === 'rush' ? RUSH_WEAPONS : WEAPONS
  const battle = (index, preview) => mode === 'rush' ? newRush(index, preview) : preview ? makePreview(index) : newCombat(index)
  let stageIndex = nextUnlocked()
  let state = 'ready'
  let run = battle(stageIndex, true)
  let desiredX = 0
  let pointer = null
  let viewWidth = 400
  let viewAspect = 0.5
  let baseFov = 49
  let previous = performance.now()
  let accumulator = 0
  let artTime = 0
  let toastEnd = 0
  let beatEnd = 0
  const rewardEnd = { recruitCue: 0, weaponCue: 0 }
  let shake = 0
  let cameraPull = 0
  let cameraLean = 0
  let lastCameraX = 0
  let frame = 0
  let stopped = false
  let screenshotPaused = false
  let testRate = 1
  let reduceEffects = reducedMotion.matches

  function showStage() {
    const sprint = mode === 'rush'
    const stages = stageList()
    const chapter = stages[stageIndex]
    viewport.dataset.mode = mode
    for (const object of [campaign.world, campaign.crowd]) object.root.visible = !sprint
    for (const object of [rush.world, rush.crowd]) object.root.visible = sprint
    const art = sprint ? rush : campaign
    if (!sprint) scene.fog = campaignFog
    art.world.setStage(stageIndex)
    art.crowd.setStage(stageIndex)
    renderer.toneMappingExposure = sprint ? 1.04 : 1.2
    ui.modeRush.setAttribute('aria-pressed', String(sprint))
    ui.modeCampaign.setAttribute('aria-pressed', String(!sprint))
    setText(ui.equipmentLabel, sprint ? '병종' : '무기')
    setText(ui.stageLabel, `${stageIndex + 1}/${stages.length} ${chapter.name}`)
    canvas.setAttribute('aria-label', `3D 전투 화면 · ${chapter.name}`)
    setText(ui.boss.querySelector('span'), chapter.boss)
  }

  function refreshStagePicker() {
    const sprint = mode === 'rush'
    const buttons = sprint ? rushButtons : stageButtons
    buttons.forEach((button, index) => {
      button.disabled = index > cleared[mode]
      button.setAttribute('aria-pressed', String(index === stageIndex))
      button.querySelector('small').textContent = index < cleared[mode] ? '돌파 완료' : button.disabled ? '잠김' : '진입 가능'
    })
  }

  function setText(node, value) {
    const text = String(value)
    if (node.textContent !== text) node.textContent = text
  }

  function setHidden(node, value) {
    if (node.hidden !== value) node.hidden = value
  }

  function updateMute() {
    ui.sound.setAttribute('aria-pressed', String(audio.muted))
    ui.sound.setAttribute('aria-label', audio.muted ? '소리 켜기' : '소리 끄기')
  }

  function clearInput() {
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id)
    pointer = null
    keys.clear()
    desiredX = run.x
  }

  function stateTo(next) {
    state = next
    viewport.dataset.state = next
    const active = next === 'playing'
    setHidden(ui.overlay, active)
    setHidden(ui.pause, !active)
    setHidden(ui.restart, next !== 'paused')
    setHidden(ui.stageMenu, next !== 'won' && next !== 'lost' && next !== 'paused')
    setHidden(ui.modePicker, next !== 'ready')
    setHidden(ui.stagePicker, next !== 'ready' || mode !== 'campaign')
    setHidden(ui.rushPicker, next !== 'ready' || mode !== 'rush')
    if (active) return
    clearInput()
    setHidden(ui.hint, true)
    setHidden(ui.toast, true)
    const [, title, message, action] = overlays[next]
    const sprint = mode === 'rush'
    const stages = stageList()
    const lastVictory = next === 'won' && stageIndex === lastStage()
    if (next === 'won' && stageIndex + 1 > cleared[mode]) {
      cleared[mode] = (sprint ? saveRushCleared : saveCleared)(stageIndex + 1)
    }
    setText(ui.kicker, `${stageIndex + 1} / ${stages.length} · ${stages[stageIndex].name}`)
    setText(ui.title, lastVictory ? (sprint ? '물길을 열었습니다' : '전 전선 돌파')
      : next === 'won' ? '전장 돌파' : next === 'ready' && sprint ? '물결 질주' : title)
    setText(ui.copy, message || (next === 'won'
      ? `적 ${run.kills}명 격파 · 병사 ${run.count}명 생존${sprint ? ` · ${run.time.toFixed(1)}초` : ''}`
      : battlefieldLoss()))
    if (next === 'ready') {
      setText(ui.copy, stages[stageIndex].plan)
      refreshStagePicker()
    }
    setText(ui.action, next === 'won' && !lastVictory ? '다음 전장' : next === 'ready' && sprint ? '질주 시작' : action)
    if (next === 'paused' || next === 'won' || next === 'lost') ui.action.focus({ preventScroll: true })
    if (next === 'won' || next === 'lost') audio.play(next)
  }

  function battlefieldLoss() {
    if (lastDamageWasBoss) return '바닥에 표시된 공격 범위를 피하면 대열을 지킬 수 있어요.'
    if (mode === 'rush') return run.time < 9 ? '왼쪽 +1을 여러 번 지나 병력을 모은 뒤 중앙으로 가세요.' : '오른쪽 표적을 부숴 병종을 교체하고, 중앙 배수문은 병력을 모은 뒤 통과하세요.'
    if (run.time < 12) return '첫 증원문을 통과하면 일곱 명이 함께 싸워요.'
    return '측면 기습이 오면 반대편으로 움직여 대열을 지키세요.'
  }

  let lastDamageWasBoss = false

  function resetBattle() {
    clearInput()
    desiredX = 0
    accumulator = 0
    shake = 0
    cameraPull = 0
    cameraLean = 0
    lastCameraX = 0
    toastEnd = 0
    beatEnd = 0
    rewardEnd.recruitCue = 0
    rewardEnd.weaponCue = 0
    lastDamageWasBoss = false
    allies.length = 0
    pickups.update([], artTime)
    effects.reset()
  }

  function start(unlockAudio = true) {
    resetBattle()
    stageSelection[mode] = stageIndex
    run = battle(stageIndex, false)
    showStage()
    if (unlockAudio) audio.unlock()
    stateTo('playing')
    updateHud()
  }

  function prepare(index) {
    resetBattle()
    stageIndex = index
    stageSelection[mode] = index
    run = battle(stageIndex, true)
    showStage()
    stateTo('ready')
    updateHud()
  }

  function updateHud() {
    const sprint = mode === 'rush'
    setText(ui.squad, run.count)
    setText(ui.weapon, weapons()[run.weapon])
    setText(ui.wave, state === 'ready' ? '준비' : run.boss ? '보스전' : sprint ? `${Math.ceil(Math.max(0, run.bossTime - run.time))}초` : `${run.wave} / 3 공세`)
    setHidden(ui.objective, !sprint || state !== 'playing')
    if (sprint) setText(ui.objective, run.boss ? `보스 체력 ${Math.max(0, run.boss.hp)}` : `배수문 ${run.multiplied}/${run.chapter.multipliers.length} · 병종 ${run.weapon + 1}/4`)
    setHidden(ui.beat, !sprint || state !== 'playing' || artTime >= beatEnd)
    const progress = run.boss ? 82 + (1 - Math.max(0, run.boss.hp) / run.boss.maxHp) * 18
      : 82 * Math.min(1, run.time / run.bossTime)
    ui.progress.style.width = `${progress.toFixed(1)}%`
    setHidden(ui.boss, !run.boss || (state !== 'playing' && state !== 'paused'))
    if (run.boss) ui.bossHealth.style.width = `${100 * Math.max(0, run.boss.hp) / run.boss.maxHp}%`
    setHidden(ui.toast, state !== 'playing' || artTime >= toastEnd)
    for (const key of ['recruitCue', 'weaponCue']) {
      if (ui[key]) setHidden(ui[key], state !== 'playing' || artTime >= rewardEnd[key])
    }
    setHidden(ui.hint, state !== 'playing' || run.time > (sprint ? 2.42 : 3.55) || Math.abs(run.x) > 1.1)
  }

  function showToast(message, tone, duration = 1.36) {
    setText(ui.toast, message)
    ui.toast.dataset.tone = tone
    toastEnd = artTime + duration
  }

  function showReward(key, message) {
    if (!ui[key]) return
    setText(ui[key], message)
    rewardEnd[key] = artTime + 2.25
  }

  function showBeat(message, tone) {
    setText(ui.beat, message)
    ui.beat.dataset.tone = tone
    beatEnd = artTime + 1.55
  }

  function event(type, data) {
    audio.play(type, data)
    switch (type) {
      case 'shoot':
        effects.burst(data.x, 0.7, data.z - 0.51, data.level ? 0xffce83 : 0x72efff, 2, 1.3)
        return
      case 'target':
        effects.burst(data.x, 1.02, data.z + 0.26, 0xffd099, 5, 2.3)
        return
      case 'impact':
        effects.burst(data.x, 0.79, data.z + 0.15, 0xffc985, 2, 2.2)
        return
      case 'blast':
        effects.pulse(data.x, data.z, 0xff9c4b, 1.65)
        effects.burst(data.x, 0.44, data.z, 0xffaa58, 14, 4.2)
        return
      case 'destroy': {
        const boss = data.kind === 'boss'
        effects.burst(data.x, boss ? 2 : 0.82, data.z, 0xff804d, boss ? 85 : 9, boss ? 9.2 : 3.7)
        effects.burst(data.x, boss ? 2.3 : 0.65, data.z, 0xffe4a5, boss ? 56 : 4, boss ? 7.5 : 2.1)
        effects.pulse(data.x, data.z, 0xffa372, boss ? 5.7 : 0.84)
        shake = Math.max(shake, boss ? 0.73 : 0.035)
        return
      }
      case 'hurt':
        lastDamageWasBoss = data.boss
        effects.burst(data.x, 0.82, 0, 0xff916d, 16, 4.2)
        showToast(`병력 −${data.loss}`, 'danger')
        shake = 0.6
        return
      case 'recruit':
        effects.pulse(data.x, data.z, data.multiply && mode === 'rush' ? 0xffcc79 : 0x4ff6b1, data.small ? 0.95 : 3.1)
        effects.burst(data.x, 0.76, data.z, data.multiply && mode === 'rush' ? 0xffe0a2 : 0x7affc7, data.small ? 5 : 30, data.small ? 2 : 4.6)
        showReward('recruitCue', data.people ? `+${data.people}명 증원` : '최대 병력')
        if (mode === 'rush' && data.multiply) showBeat(`×${data.factor} · ${run.count}명`, 'upgrade')
        for (let index = 0; index < data.people; index += 1) {
          allies.push({ x: data.x + ((index % 5) - 2) * 0.18, z: 0.7 + Math.min(2.5, Math.floor(index / 5) * 0.13) })
        }
        return
      case 'upgrade':
        effects.pulse(data.x, data.z, 0xffbc67, 2.35)
        effects.pulse(run.x, 0, 0xffbc67, 1.9)
        effects.burst(data.x, 1.18, data.z, 0xffba69, 38, 5.7)
        showReward('weaponCue', `${mode === 'rush' ? '병종 교체' : '무기 강화'} · ${data.level + 1}/${weapons().length}`)
        if (mode === 'rush') showBeat(`${weapons()[data.level]} 장착`, 'upgrade')
        return
      case 'overcharge':
        effects.pulse(data.x, data.z, 0xffd474, 5.9)
        effects.pulse(run.x, 0, 0xffe5a9, 3.5)
        effects.burst(data.x, 1.0, data.z, 0xffce75, 58, 6.1)
        showReward('weaponCue', '충격파 방출')
        showBeat('전방 충격파', 'upgrade')
        return
      case 'boss':
        showToast(`${stageList()[stageIndex].boss} 접근`, 'danger', 1.8)
        return
      case 'flank':
        showToast(data.side < 0 ? '왼쪽 기습 접근' : '오른쪽 기습 접근', 'danger', 1.4)
        return
      case 'alarm':
        showToast(({ outer: '양옆 위험 · 가운데로', center: '가운데 위험 · 양옆으로', left: '왼쪽 위험 · 오른쪽으로', right: '오른쪽 위험 · 왼쪽으로' })[data.attack]
          ?? '바닥의 공격 범위를 피하세요', 'danger', 1.5)
        return
      case 'strike':
        for (let i = 0; i < 6; i += 1) effects.burst(data.x, 0.17, -i * 2, 0xff7c4c, 10, 5.1)
        shake = Math.max(shake, 0.28)
    }
  }

  function updateModels(dt) {
    const sprint = mode === 'rush'
    const people = (sprint ? rushArtFormation : formation)(run.count, run.x)
    for (let i = 0; i < people.length; i += 1) {
      const member = people[i]
      const unit = allies[i] ?? (allies[i] = { x: run.x, z: 0 })
      unit.x = THREE.MathUtils.damp(unit.x, member.x, 25, dt)
      unit.z = THREE.MathUtils.damp(unit.z, member.z, 19, dt)
    }
    allies.length = people.length
    const art = sprint ? rush : campaign
    art.crowd.update({
      allies, enemies: run.enemies, bossAlarm: run.alarm, weapon: run.weapon,
      time: artTime, moving: state === 'playing',
    })
    pickups.update(run.pickups, artTime)
    for (const [index, hazard] of hazards.entries()) {
      const zone = run.alarm?.zones[index]
      hazard.update(zone && { ...zone, ttl: run.alarm.ttl }, artTime)
    }
    effects.update(run.shots, dt)
  }

  function resize() {
    const bounds = viewport.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    viewWidth = bounds.width
    viewAspect = bounds.width / bounds.height
    const dprLimit = viewWidth <= 600 ? 1.5 : 1.65
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprLimit))
    renderer.setSize(Math.round(bounds.width), Math.round(bounds.height), false)
    camera.aspect = viewAspect
    baseFov = THREE.MathUtils.clamp(50.5 + Math.max(0, 0.55 - viewAspect) * 34, 49, 63)
    camera.fov = baseFov
    camera.updateProjectionMatrix()
  }

  function cameraUpdate(dt) {
    const sprint = mode === 'rush'
    const offset = reduceEffects ? 0 : shake * shake
    const spread = sprint ? THREE.MathUtils.smoothstep(run.count, 8, 320) * 2.2 : THREE.MathUtils.smoothstep(run.count, 12, 34) * 1.55
    cameraPull = THREE.MathUtils.damp(cameraPull, spread, 4.2, dt)
    const fov = baseFov + (sprint ? cameraPull * 0.32 : 0)
    if (Math.abs(camera.fov - fov) > 0.025) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    camera.position.set(run.x * (sprint ? 0.40 : 0.47) + offset * 0.27 * Math.sin(46 * artTime),
      (sprint ? 10.45 : 9.1) + cameraPull * (sprint ? 0.43 : 0.33) + offset * 0.16 * Math.cos(55 * artTime),
      (sprint ? 12.25 : 11.9) + cameraPull)
    camera.lookAt(run.x * (sprint ? 0.29 : 0.32), 0.45, sprint ? -9.8 + cameraPull * 0.14 : -8.6)
    const lateralSpeed = (run.x - lastCameraX) / Math.max(dt, 0.01)
    const lean = state === 'playing' && !reduceEffects ? THREE.MathUtils.clamp(lateralSpeed * -0.0022, -0.019, 0.019) : 0
    cameraLean = THREE.MathUtils.damp(cameraLean, lean, 9, dt)
    camera.rotateZ(cameraLean)
    lastCameraX = run.x
  }

  function render(now) {
    if (stopped) return
    const dt = Math.min(0.12, (now - previous) / 1000)
    previous = now
    if (state !== 'paused' && !screenshotPaused) artTime += dt
    if (state === 'playing' && !screenshotPaused) {
      const direction = Number(right.some(key => keys.has(key))) - Number(left.some(key => keys.has(key)))
      accumulator += dt * (import.meta.env.DEV ? testRate : 1)
      while (accumulator >= fixedStep && run.state === 'playing') {
        const tick = mode === 'rush' ? tickRush : tickCombat
        tick(run, fixedStep, desiredX, direction, event)
        if (direction) desiredX = run.x
        accumulator -= fixedStep
      }
      if (run.state !== 'playing') stateTo(run.state)
    }
    if (!screenshotPaused) shake = Math.max(0, shake - dt * 1.66)
    cameraUpdate(dt)
    const art = mode === 'rush' ? rush : campaign
    art.world.update(artTime, run.distance)
    updateModels(state === 'paused' || screenshotPaused ? 0 : dt)
    updateHud()
    renderer.render(scene, camera)
    frame += 1
    requestAnimationFrame(render)
  }

  canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing' || pointer || (e.pointerType === 'mouse' && e.button !== 0)) return
    pointer = { id: e.pointerId, origin: e.clientX, startingX: desiredX }
    canvas.setPointerCapture(e.pointerId)
  })

  canvas.addEventListener('pointermove', e => {
    if (pointer?.id !== e.pointerId || state !== 'playing') return
    desiredX = THREE.MathUtils.clamp(pointer.startingX + (e.clientX - pointer.origin) / viewWidth * 10.6, -3.45, 3.45)
  })

  function endPointer(e) {
    if (pointer?.id !== e.pointerId) return
    pointer = null
  }

  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, endPointer)
  window.addEventListener('keydown', e => {
    if (movementKeys.has(e.code) && state === 'playing') {
      e.preventDefault()
      keys.add(e.code)
    }
    if (e.code === 'Escape' && !e.repeat) {
      if (state === 'playing') stateTo('paused')
      else if (state === 'paused') {
        audio.unlock()
        stateTo('playing')
      }
    }
  })
  window.addEventListener('keyup', e => keys.delete(e.code))
  window.addEventListener('blur', clearInput)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') stateTo('paused')
  })
  ui.action.addEventListener('click', () => {
    if (state === 'error') location.reload()
    else if (state === 'paused') {
      audio.unlock()
      stateTo('playing')
      ui.action.blur()
    } else {
      if (state === 'won' && stageIndex < lastStage()) stageIndex += 1
      start()
      ui.action.blur()
    }
  })
  ui.restart.addEventListener('click', () => start())
  ui.stageMenu.addEventListener('click', () => prepare(nextUnlocked()))
  for (const [selectedMode, button, buttons] of [['rush', ui.modeRush, rushButtons], ['campaign', ui.modeCampaign, stageButtons]]) {
    button.addEventListener('click', () => {
      mode = selectedMode
      prepare(stageSelection[mode])
    })
    for (const [index, option] of buttons.entries()) {
      option.addEventListener('click', () => { if (mode === selectedMode && index <= cleared[mode]) prepare(index) })
    }
  }
  ui.pause.addEventListener('click', () => stateTo('paused'))
  ui.sound.addEventListener('click', () => {
    audio.toggle()
    updateMute()
  })
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    stopped = true
    stateTo('error')
  })
  reducedMotion.addEventListener('change', event => { reduceEffects = event.matches })
  new ResizeObserver(resize).observe(viewport)

  if (import.meta.env.DEV && new URLSearchParams(location.search).has('qa')) {
    window.__THREE_GAME_DIAGNOSTICS__ = {
      renderer: renderer.info,
      campaignCrowd: () => campaign.crowd.counts(),
      rushCrowd: () => rush.crowd.counts?.(),
      get state() {
        return {
          frame, state, mode, stage: stageIndex, cleared: cleared[mode], x: run.x, time: run.time, squad: run.count, weapon: run.weapon, kills: run.kills,
          pickups: run.pickups, boss: run.boss && { x: run.boss.x, z: run.boss.z, hp: run.boss.hp },
          alarm: run.alarm, multiplied: run.multiplied, enemies: run.enemies.map(({ kind, x, z, hp }) => ({ kind, x, z, hp })),
          traveled: run.traveled, muted: audio.muted, shots: run.shots.length, dpr: renderer.getPixelRatio(),
        }
      },
    }
    window.__THREE_GAME_TEST_HOOKS__ = {
      setPausedForScreenshot(paused) { screenshotPaused = paused },
      setReducedMotion(reduced) { reduceEffects = reduced },
      setClockRate(rate) { testRate = THREE.MathUtils.clamp(rate, 1, 3) },
      setState(name, { mode: requestedMode = 'campaign', index, at, turns = [] } = {}) {
        mode = requestedMode
        if (!stageList()[index] || !Number.isFinite(at)) throw new Error(`Unknown capture state: ${name}`)
        stageIndex = index
        start(false)
        let x = 0
        let turnIndex = 0
        while (run.time < at && run.state === 'playing') {
          while (turns[turnIndex]?.[0] <= run.time) x = turns[turnIndex++][1]
          artTime = run.time
          const tick = mode === 'rush' ? tickRush : tickCombat
          tick(run, fixedStep, x, 0, (type, data) => {
            if (at - run.time < 2.25 && ['upgrade', 'recruit', 'overcharge', 'alarm'].includes(type)) event(type, data)
          })
        }
        if (run.state !== 'playing') throw new Error(`Failed to enter ${name}`)
        desiredX = run.x
        artTime = run.time
        cameraUpdate(1)
        updateModels(1)
        updateHud()
        return { state: name }
      },
    }
  }
  resize()
  updateMute()
  showStage()
  stateTo('ready')
  requestAnimationFrame(render)
}

try {
  boot()
} catch (error) {
  console.error(error)
  viewport.dataset.state = 'error'
  const [kicker, title, text, action] = overlays.error
  ui.kicker.textContent = kicker
  ui.title.textContent = title
  ui.copy.textContent = text
  ui.action.textContent = action
  ui.action.addEventListener('click', () => location.reload())
  ui.pause.hidden = true
  ui.sound.hidden = true
  ui.stagePicker.hidden = true
  ui.rushPicker.hidden = true
  ui.modePicker.hidden = true
}
