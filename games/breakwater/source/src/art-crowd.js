import * as THREE from 'three'
import { RUSH_LIMIT, rushFormation } from './rush.js'
import { contactTexture } from './rush-world.js'

const allyArt = ['ally-crossbow', 'ally-twin', 'ally-rail', 'ally-cannon']
const enemyArt = ['enemy-grunt', 'enemy-runner', 'enemy-armor', 'enemy-grunt-alt']
const bossArt = ['boss-sluice', 'boss-rail', 'boss-tide', 'boss-tide-strike']
import { campaignThemes } from './campaign.js'
const campaignAllies = ['ally-crossbow', 'ally-repeater', 'ally-piercing', 'ally-explosive']
const campaignBosses = campaignThemes.map(theme => 'boss-' + theme)
const campaignBossHeights = [5.5, 5.65, 5.60, 5.35, 5.65, 5.60, 5.60, 6.0]
// Shield bearers brace, polearms draw back sideways, and hammer wielders
// wind up overhead before their forward swing.
const bossWindupRoll = [-0.09, 0.19, -0.23, 0.14, 0.12, -0.16, 0.22, -0.18]
const bossWindupStretch = [-0.09, 0.025, 0.10, -0.04, -0.10, 0.045, 0.085, 0.065]
const campaignUrls = import.meta.glob('./art/campaign/*.webp', { eager: true, query: '?inline', import: 'default' })
const enemyHeights = [1.25, 1.19, 1.45, 1.27]
const imageUrls = import.meta.glob('./art/actors/*.webp', { eager: true, query: '?inline', import: 'default' })
const enemyCapacity = 680
const shadowCapacity = RUSH_LIMIT + enemyCapacity + 1

export function rushArtFormation(count, x) {
  if (count < 38) return rushFormation(count, x)
  const ranks = [{ x, z: 0 }]
  for (let row = 0; ranks.length < count; row += 1) {
    const columns = Math.min(row === 0 ? 5 : row % 2 ? 9 : 8, count - ranks.length)
    const half = (columns - 1) * 0.38
    const center = THREE.MathUtils.clamp(x - Math.sin(row * 0.9) * 0.24, -3.82 + half, 3.82 - half)
    for (let column = 0; column < columns; column += 1) {
      ranks.push({
        x: center - half + column * 0.76,
        z: 0.70 + row * 0.94 + Math.abs(column - (columns - 1) / 2) * 0.075,
      })
    }
  }
  return ranks
}

export function createArtCrowd(scene, camera, fallback, campaign = false) {
  const root = new THREE.Group()
  root.name = campaign ? 'Campaign illustrated units' : 'Tidal sprint illustrated units'
  root.add(fallback.root)
  fallback.root.visible = true
  root.visible = false
  scene.add(root)

  const illustrated = new THREE.Group()
  illustrated.visible = false
  root.add(illustrated)

  const loader = new THREE.TextureLoader()
  const marchClock = { value: 0 }
  const marchStrength = { value: 0 }
  const troopPlane = new THREE.PlaneGeometry(1, 1, 6, 8).translate(0, 0.5, 0)
  const bossPlane = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0)
  const batches = {}
  let ready = false

  function loadBatch(name, capacity, boss) {
    return new Promise((resolve, reject) => {
      const campaignUrl = campaign && campaignUrls[`./art/campaign/${name}.webp`]
      const originalName = campaign && campaignAllies.includes(name) ? allyArt[campaignAllies.indexOf(name)] : name
      const url = campaignUrl || imageUrls[`./art/actors/${originalName}.webp`]
      loader.load(url, texture => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 4
        const material = new THREE.MeshBasicMaterial({
          map: texture, alphaTest: 0.32, alphaToCoverage: true, toneMapped: false,
        })
        if (!boss) {
          material.onBeforeCompile = shader => {
            shader.uniforms.marchClock = marchClock
            shader.uniforms.marchStrength = marchStrength
            shader.vertexShader = shader.vertexShader
              .replace('#include <common>', '#include <common>\nuniform float marchClock; uniform float marchStrength;')
              .replace('#include <begin_vertex>', `#include <begin_vertex>
                vec3 anchor = instanceMatrix[3].xyz;
                float cycle = sin(marchClock * 14.0 + anchor.x * 7.3 + anchor.z * 4.1);
                float feet = (1.0 - smoothstep(0.0, 0.48, position.y)) * marchStrength;
                transformed.x += cycle * position.x * feet * 0.16;
                transformed.y += max(0.0, cycle * position.x) * feet * 0.11;
              `)
          }
        }
        const mesh = new THREE.InstancedMesh(boss ? bossPlane : troopPlane, material, capacity)
        mesh.name = name
        mesh.count = 0
        mesh.frustumCulled = false
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        mesh.setColorAt(0, new THREE.Color())
        mesh.instanceColor.setUsage(THREE.DynamicDrawUsage)
        illustrated.add(mesh)
        const shadowMaterial = new THREE.MeshBasicMaterial({
          map: texture, alphaTest: 0.27, transparent: true, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false,
        })
        shadowMaterial.onBeforeCompile = shader => {
          shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
            outgoingLight = vec3(0.023, 0.019, 0.018);
            diffuseColor.a *= mix(0.25, 0.14, smoothstep(0.0, 0.86, vMapUv.y));
            #include <opaque_fragment>`)
        }
        const castShadow = new THREE.InstancedMesh(bossPlane, shadowMaterial, capacity)
        castShadow.name = `${name} cast shadow`
        castShadow.count = 0
        castShadow.frustumCulled = false
        castShadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
        illustrated.add(castShadow)
        batches[name] = { mesh, castShadow, aspect: texture.image.width / texture.image.height }
        resolve()
      }, undefined, reject)
    })
  }

  Promise.all([
    ...(campaign ? campaignAllies : allyArt).map(name => loadBatch(name, RUSH_LIMIT, false)),
    ...enemyArt.map(name => loadBatch(name, enemyCapacity, false)),
    ...(campaign ? campaignBosses : bossArt).map(name => loadBatch(name, 1, true)),
  ]).then(() => {
    ready = true
  }).catch(() => {
    // The original models cover the rare case of an image decoder failure.
  })

  const shadows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: contactTexture(), transparent: true, depthWrite: false, opacity: 0.91,
    polygonOffset: true, polygonOffsetFactor: -1,
  }), shadowCapacity)
  shadows.count = 0
  shadows.frustumCulled = false
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  illustrated.add(shadows)

  const pose = new THREE.Object3D()
  const tint = new THREE.Color()
  let stage = 0
  let windup = 0
  let recoil = 0
  let bossPose = ''
  let drawnAllies = 0
  let drawnEnemies = 0

  function place(batch, unit, index, height, width, friendly, boss, packed = false) {
    const { mesh, castShadow, aspect } = batch
    if (mesh.count >= mesh.instanceMatrix.count) return false
    const march = Math.sin(marchClock.value * 14 + unit.x * 7.3 + unit.z * 4.1) * marchStrength.value
    const windupRoll = campaign ? bossWindupRoll[stage] : -0.11
    const roll = boss ? windupRoll * windup - recoil * (campaign ? windupRoll * 1.45 : -0.14)
      : march * 0.05 + Math.sin(index * 2.8) * 0.052
    const x = unit.x + (friendly ? Math.sin(index * 17.31) * (packed ? 0.115 : 0.055) : 0)
    const z = unit.z + (friendly ? Math.sin(index * 4.18) * (packed ? 0.24 : 0.09) : 0)
    const y = boss ? 0.025 : 0.012 + Math.abs(march) * 0.022
    pose.position.set(x, y, z + (boss ? windup * 0.31 - recoil * 0.27 : 0))
    pose.quaternion.copy(camera.quaternion)
    pose.rotateZ(roll)
    if (!boss) pose.rotateY(Math.sin(index * 3.4) * 0.17 + march * 0.07)
    pose.scale.set(height * aspect * width, height * (boss ? 1 + windup * (campaign ? bossWindupStretch[stage] : -0.08) : 1), 1)
    pose.updateMatrix()
    mesh.setMatrixAt(mesh.count, pose.matrix)
    // Lift the captain and nearest rank out of the layered formation.
    const variation = campaign
      ? (friendly ? 1.02 + 0.065 * Math.cos(index * 1.7) : 1.08)
      : 0.84 + Math.sin(index * 0.74) * 0.16
    const flash = Math.min(0.63, (unit.flash ?? 0) * 5)
    const warning = boss ? windup * (campaign ? 0.60 : 0.30) : 0
    mesh.setColorAt(mesh.count++, tint.setRGB(variation + flash + warning, variation + flash * 0.70, variation + flash * 0.43))

    pose.position.set(x, 0.018, z)
    pose.rotation.set(-Math.PI / 2, 0, -2.53 - roll * 0.5)
    pose.scale.set(height * aspect * width * 0.8, height * 0.85, 1)
    pose.updateMatrix()
    castShadow.setMatrixAt(castShadow.count++, pose.matrix)

    if (shadows.count < shadowCapacity) {
      pose.position.set(x + (boss ? 0.38 : 0.075), 0.023, z + (boss ? 0.31 : 0.11))
      pose.rotation.set(-Math.PI / 2, 0, -0.29)
      pose.scale.set(boss ? height * 1.13 : height * 0.67, height * (boss ? 0.60 : 0.64), 1)
      pose.updateMatrix()
      shadows.setMatrixAt(shadows.count++, pose.matrix)
    }
    return true
  }

  return {
    root,
    counts() {
      return illustrated.visible
        ? { allies: drawnAllies, enemies: drawnEnemies, artwork: true, bossPose }
        : { ...fallback.counts?.(), artwork: false }
    },
    setStage(index) {
      stage = index
      windup = 0
      recoil = 0
      fallback.setStage(index)
    },
    update(frame) {
      illustrated.visible = ready
      fallback.root.visible = !ready
      if (!ready) {
        fallback.update(frame)
        return
      }
      const { allies, enemies, time, moving, bossAlarm, weapon = 0 } = frame
      const elapsed = Math.max(0, time - marchClock.value)
      if (!bossAlarm && windup > 0.65) recoil = 1
      windup = bossAlarm ? THREE.MathUtils.clamp(1 - bossAlarm.ttl / 1.24, 0, 1) : 0
      recoil *= Math.exp(-elapsed * 6.5)
      marchClock.value = time
      marchStrength.value = moving ? 1 : 0.15
      drawnAllies = 0
      drawnEnemies = 0
      bossPose = ''
      shadows.count = 0
      for (const { mesh, castShadow } of Object.values(batches)) {
        mesh.count = 0
        castShadow.count = 0
      }

      const ally = batches[(campaign ? campaignAllies : allyArt)[weapon]]
      const packed = allies.length >= 38
      for (const [index, unit] of allies.entries()) {
        const height = (index === 0 ? 1.75 : packed ? 1.62 : 1.40) + Math.sin(index * 12.7) * 0.155
        // The campaign has tighter ranks. Keep gaps between helmets and weapon tips.
        const displayHeight = campaign && index > 0 ? height * 0.90 : height
        if (place(ally, unit, index, displayHeight, campaign ? 0.87 : 0.94, true, false, packed)) drawnAllies += 1
      }

      for (const [index, unit] of enemies.entries()) {
        if (unit.hp <= 0 || unit.z > 9 || unit.z < -74) continue
        if (unit.kind === 'boss') {
          bossPose = campaign ? campaignBosses[stage] : stage === 2 && (windup > 0.48 || recoil > 0.52) ? bossArt[3] : bossArt[stage]
          const height = campaign ? campaignBossHeights[stage] : stage === 2 ? (bossPose === bossArt[3] ? 6.28 : 5.85) : 5.40
          if (place(batches[bossPose], unit, index, height, 1, false, true)) drawnEnemies += 1
          continue
        }
        const id = unit.id ?? index
        const kind = unit.kind === 'armor' ? 2 : unit.kind === 'runner' ? 1 : id % 3 === 0 ? 3 : 0
        const height = enemyHeights[kind] + Math.sin(id * 13.37) * 0.096
        if (place(batches[enemyArt[kind]], unit, id, campaign ? height * 1.18 : height, campaign ? 1 : 0.92, false, false)) drawnEnemies += 1
      }

      for (const { mesh, castShadow } of Object.values(batches)) {
        if (!mesh.count) continue
        mesh.instanceMatrix.needsUpdate = true
        mesh.instanceColor.needsUpdate = true
        castShadow.instanceMatrix.needsUpdate = true
      }
      if (shadows.count) shadows.instanceMatrix.needsUpdate = true
    },
  }
}
