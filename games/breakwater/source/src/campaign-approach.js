const brass = 0xb38753
const iron = 0x393b40
const timber = 0x694b34

// Repeated approach landmarks sit outside both rails. All parts in a pair
// are baked together so the chapter dressing costs one mesh per marker.
export function approachMarker(stage, Assembly, finish) {
  const build = new Assembly()
  for (const side of [-1, 1]) {
    const x = side * 5.7
    const z = side * 1.45
    function part(shape, color, dx, y, dz, w, h, d, tilt = 0, yaw = 0) {
      build.add(shape, color, [x + side * dx, y, z + dz], [w,h,d], [0,yaw,side * tilt])
    }
    function wheel(dx, y, radius, color) {
      for (let i=0; i<12; i++) {
        const a = i*Math.PI/6
        part('block', color, dx+radius*Math.cos(a), y+radius*Math.sin(a), .06,
          radius*.56, .17, .27, a+Math.PI/2)
        if (i%2===0) part('block', brass, dx+radius*.5*Math.cos(a), y+radius*.5*Math.sin(a), .08,
          radius, .105, .11, a)
      }
      part('dome', brass, dx, y, .23, .53,.53,.36)
    }
    if (stage===0 || stage===7) {
      const dark = stage===0 ? 0x615950 : 0x292637
      part('taper', dark, .15, .48, 0, 1.48, 1.4, 1.54)
      part('octagon', brass, .15, 1.14, 0, 1.55,.15,1.55)
      part('hex', iron, .15, 2.57, 0, .16,3.05,.16)
      part('shard', brass, .15, 4.28, 0, .32,.64,.35)
      part('block', brass, .66, 3.75, 0, 1.52,.11,.13)
      part('pennant', stage===0 ? 0x9e3231 : 0x45314e, .70, 2.78, 0, 1.4,1.92,.27)
      part('spade', brass, .69, 3.02, .10, .50,.67,.14)
      if(stage===7) {
        for(const dx of [-.48,.78]) {
          part('shard', iron, dx, 2.03, .05, .37,2.12,.44, -.12*(dx<0?-1:1))
          part('shard', 0xef8070, dx, 2.75,.08,.16,.46,.17)
        }
      }
    } else if(stage===1) {
      for(let i=0;i<8;i++) {
        const dx = .36+(i%4)*.32
        const y = 1.05+(i%3)*.42
        part('shard', [0x95bfd0,0x9fe3eb,0x4d92ae][i%3],dx,y*.46,-.8+i*.27,.47,y*2.5,.64,-.2+Math.sin(i*5)*.3)
      }
    } else if(stage===2) {
      part('octagon',iron,.28,1.18,0,1.85,2.8,1.85)
      for(const y of [.32,1.52,2.52]) part('octagon',brass,.28,y,0,1.99,.16,1.99)
      part('cone',iron,.28,2.88,0,2.03,.85,2.03)
      part('hex',iron,.28,3.63,0,.47,1.24,.47)
      for(const dx of [-.44,-.20,.04,.28,.52]) part('block',0xff8d31,dx+.22,1.0,.84,.13,.61,.08)
    } else if(stage===3) {
      for(let i=0;i<5;i++) {
        const lateral=i*.52-.52
        const h=1.54+Math.abs(Math.sin(i*4.3))*1.22
        part('hex',timber,lateral,h/2,0,.44,h,.48,.035*i)
        part('cone',0xb5966d,lateral-h*.018*i,h+.25,0,.46,.55,.48,.035*i)
      }
      for(const y of [.67,1.27]) part('block',0x524238,.44,y,.25,2.72,.18,.20)
    } else if(stage===4 || stage===5) {
      const radius=stage===4 ? 1.38 : 1.10
      for(const dx of [-.48,.48]) part('block',iron,.33+dx,1.1,-.15,.27,2.65,.52,dx*.26)
      wheel(.33,1.48,radius,stage===4 ? 0x686252 : 0xa2764c)
      if (stage===5) for(const dx of [-1,1]) part('block',timber,.33+dx,1.05,-.36,.25,2.65,.36)
    } else {
      for(const dx of [-.58,.58]) part('block',timber,.35+dx,1.14,0,.26,3.26,.42,dx*.15)
      part('block',iron,.72,2.99,0,3.44,.29,.40,.26)
      part('block',iron,2.28,2.35,0,.08,1.93,.08)
      part('rock',0xa56752,2.28,1.28,0,1.05,.96,.96)
      for(const y of [.75,1.48,2.19]) part('block',brass,.35,y,.18,1.55,.12,.17)
    }
  }
  const mesh=build.mesh()
  mesh.material=finish
  return mesh
}
