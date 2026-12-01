import * as THREE from 'three'

// Section rings are [height, half width, half depth, forward offset].
function shell(rings, segments = 10, hem = 0) {
  const position = [], index = []
  for (const [row, [y, x, z, offset = 0]] of rings.entries()) {
    for (let i = 0; i < segments; i++) {
      const a = i * Math.PI * 2 / segments
      position.push(Math.sin(a)*x, y + (row === 0 ? hem*Math.cos(3*a) : 0), Math.cos(a)*z + offset)
      if (!row) continue
      const lo = (row-1)*segments+i, next = (row-1)*segments+(i+1)%segments
      index.push(lo,next,lo+segments,next,next+segments,lo+segments)
    }
  }
  const last = (rings.length-1)*segments
  for (let i=1;i<segments-1;i++) index.push(0,i+1,i,last,last+i,last+i+1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export const actorShells = {
  rankLimb: shell([[-.5,.34,.40],[.5,.5,.50]],4),
  rankCoat: shell([[-.5,.51,.50,.06],[.16,.38,.38],[.5,.51,.48]],5,.07),
  rankHelm: shell([[-.27,.51,.5],[-.18,.45,.46],[.40,.20,.23]],6),
  rankMantle: shell([[-.5,.50,.30,.26],[.5,.34,.31]],4,.1),
  kettle: shell([[0,.50,.49],[.035,.51,.50],[.088,.34,.36],[.19,.31,.33],[.29,.22,.25],[.35,.08,.09]],12),
  sallet: shell([[-.22,.23,.32,-.08],[-.08,.41,.46],[.06,.45,.49],[.21,.31,.35],[.43,.035,.06,-.09]],8),
  harness: shell([[-.49,.32,.38],[-.26,.38,.45],[.11,.50,.51],[.32,.46,.45],[.50,.26,.32]],8),
  coat: shell([[-.5,.52,.49,.10],[-.18,.47,.43,.045],[.5,.34,.36]],8,.08),
  mantle: shell([[-.50,.47,.28,.48],[-.29,.49,.29,.38],[.25,.42,.30,.08],[.5,.33,.26]],8,.12),
  piston: shell([[-.5,.31,.30],[-.34,.49,.44],[.14,.44,.48],[.41,.32,.35],[.50,.23,.24]],8),
  sabaton: shell([[-.49,.45,.50,.09],[-.27,.50,.53,.05],[.18,.40,.42,-.07],[.49,.30,.28,-.16]],8),
  bell: shell([[-.50,.49,.48],[-.44,.50,.50],[-.34,.44,.44],[.07,.40,.43],[.36,.26,.30],[.49,.09,.12]],12),
  hull: shell([[-.5,.085,.18,.12],[-.30,.34,.46,.13],[.06,.51,.52],[.32,.44,.48,-.05],[.47,.28,.37,-.1],[.51,.12,.20,-.14]],12),
  talon: shell([[-.50,.012,.016,.36],[-.29,.19,.17,.28],[.01,.34,.28,.16],[.31,.49,.43],[.50,.41,.41,-.08]],6)
}
