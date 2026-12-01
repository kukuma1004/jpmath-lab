import * as THREE from 'three'
import { campaignThemes } from './campaign.js'

const artwork = import.meta.glob('./art/campaign/landmark-*.webp', { eager: true, query: '?inline', import: 'default' })
const profiles = [
  [7.6, 334], [6.5, 353], [8.0, 314], [9.4, 345],
  [8.0, 399], [7.2, 404], [7.7, 438], [9.8, 316],
]

// Buildings face the approach. Their footings extend below the bridge surface
// and their inner edges stay beyond the rail throughout the scroll cycle.
export function landmarkPairs(index, loader) {
  const [height, artWidth] = profiles[index]
  const texture = loader.load(artwork[`./art/campaign/landmark-${campaignThemes[index]}.webp`])
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const material = new THREE.MeshBasicMaterial({map: texture, alphaTest: .32, alphaToCoverage: true, toneMapped: false})
  const geometry = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0)
  return Array.from({length: 7}, (_, segment) => {
    const pair = new THREE.Group()
    for (const side of [-1, 1]) {
      const variant = (segment * 3 + (side + 1)) % 5
      const h = height * (.79 + variant * .085)
      const width = h * artWidth / 468
      const tower = new THREE.Mesh(geometry, material)
      tower.scale.set(side * width, h, 1)
      tower.position.set(side * (4.76 + width * .48 + variant * .16), -.74, side * (2.6 + variant * .6))
      pair.add(tower)
    }
    return pair
  })
}
