import * as T from './vendor/three.module.min.js';

// Race distance is measured along the main road. Both ends of the bypass
// correspond to the same checkpoints on either road.
export function makeBypass(course, start, end, waypoints, name, entryLane, plates = []) {
  const anchor = (d) => course.point(d, entryLane, .025);
  const curve = new T.CatmullRomCurve3([anchor(start), anchor(start + 4),
    ...waypoints.map(p => new T.Vector3(...p)), anchor(end - 4), anchor(end)], false, 'centripetal');
  curve.arcLengthDivisions = 700;
  const length = curve.getLength();
  const count = Math.ceil(length * 2);
  const points = curve.getSpacedPoints(count);
  // In the overlap at a merge the two roads must be one banked surface,
  // rather than an independent low bridge through the main driving volume.
  const attachment = new Array(points.length).fill(null);
  const main = Array.from({length: Math.ceil(course.length / 1.5)}, (_, i) =>
    ({...course.sample(i * 1.5), distance: i * 1.5}));
  for (let i = 0; i < points.length; i++) {
    const d = i * length / count;
    if (d > 40 && d < length - 40) continue;
    const p = points[i]; let nearest, squared = Infinity;
    for (const row of main) {
      const ds = (row.x-p.x)**2 + (row.z-p.z)**2;
      if (ds < squared) { nearest = row; squared = ds; }
    }
    if (Math.abs(nearest.distance - (d < 40 ? start : end)) > 65) continue;
    const weight = 1 - T.MathUtils.smoothstep(Math.sqrt(squared), course.halfWidth + 2.85, course.halfWidth + 6.5);
    if (!weight) continue;
    const lane = (p.x-nearest.x)*-nearest.dz + (p.z-nearest.z)*nearest.dx;
    const forward = (p.x-nearest.x)*nearest.dx + (p.z-nearest.z)*nearest.dz;
    p.y = T.MathUtils.lerp(p.y, nearest.y + nearest.bank*lane + nearest.slope*forward + .025, weight);
    attachment[i] = {row: nearest, weight};
  }
  const rows = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(count, i + 1)];
    const flat = Math.max(.00001, Math.hypot(b.x - a.x, b.z - a.z));
    const dx=(b.x-a.x)/flat, dz=(b.z-a.z)/flat, attach=attachment[i];
    const bank = attach ? attach.weight * (attach.row.bank*(attach.row.dz*dz+attach.row.dx*dx)
      + attach.row.slope*(-attach.row.dx*dz+attach.row.dz*dx)) : 0;
    return {x:p.x, y:p.y, z:p.z, dx, dz, slope:(b.y-a.y)/flat, bank, curve:0};
  });
  rows.forEach((row, i) => {
    const a = rows[Math.max(0,i-1)], b = rows[Math.min(count,i+1)];
    row.curve = Math.atan2(a.dz*b.dx-a.dx*b.dz,a.dx*b.dx+a.dz*b.dz)/(2*length/count);
  });
  function sample(distance, out = {}) {
    const t = T.MathUtils.clamp(distance / length, 0, 1) * count;
    const i = Math.floor(t), a = rows[i], b = rows[Math.min(count,i+1)];
    for (const field of ['x','y','z','dx','dz','slope','bank','curve']) out[field] = T.MathUtils.lerp(a[field], b[field], t-i);
    const flat = Math.hypot(out.dx, out.dz) || 1;
    out.dx /= flat;
    out.dz /= flat;
    return out;
  }
  function point(distance, lane=0, height=0) {
    const p = sample(distance);
    return new T.Vector3(p.x-p.dz*lane,p.y+p.bank*lane+height,p.z+p.dx*lane);
  }
  // Any car on this side of the road is taken in, so a small steering error no
  // longer costs the turn-off. Plates are placed by their share of the bridge.
  const halfWidth = 3.2;
  // Where the two roads share a surface, neither may put a rail across the other.
  const reach = 95, side = Math.sign(entryLane), level = 1.6;
  const guards = [start, end].map((joint, last) => {
    let from = Infinity, to = -Infinity;
    for (let d = last ? joint - reach : joint - 6; d <= (last ? joint + 6 : joint + reach); d++) {
      const g = course.point(d, side * (course.halfWidth + .49));
      const near = rows.reduce((best, row) => (row.x-g.x)**2+(row.z-g.z)**2 < (best.x-g.x)**2+(best.z-g.z)**2 ? row : best);
      const lane = (g.x-near.x)*-near.dz + (g.z-near.z)*near.dx, along = (g.x-near.x)*near.dx + (g.z-near.z)*near.dz;
      if (Math.abs(lane) > halfWidth + .5 || Math.abs(along) > 1.5 || Math.abs(g.y-near.y) > level) continue;
      from = Math.min(from, d); to = Math.max(to, d);
    }
    return [from - 1.5, to + 1.5];
  });
  const rails = {};
  for (const edge of [-1, 1]) {
    let from = 0, to = length;
    for (let d = 0; d < reach && d < length / 2; d++) {
      for (const [at, joint] of [[d, start], [length - d, end]]) {
        const g = point(at, edge * halfWidth);
        let best = Infinity, lane = 0, y = 0;
        for (let m = joint - reach; m <= joint + reach; m += 2) {
          const row = course.sample(m), squared = (row.x-g.x)**2+(row.z-g.z)**2;
          if (squared < best) {
            best = squared;
            lane = (g.x-row.x)*-row.dz + (g.z-row.z)*row.dx;
            y = row.y + row.bank*lane;
          }
        }
        if (Math.abs(lane) > course.halfWidth + .45 || Math.abs(g.y-y) > level) continue;
        if (joint === start) from = Math.max(from, d + 1); else to = Math.min(to, length - d - 1);
      }
    }
    rails[edge] = [from, to];
  }
  const opens = (distance, edge) => edge === side && guards.some(([from, to]) => distance > from && distance < to);
  return {name,start,end,entryLane,length,halfWidth,mouth:2.7,rails,opens,sample,point,ratio:(end-start)/length,
    plates: plates.map(([share, kind, lane = 0]) => ({distance: length * share, kind, lane, reach: halfWidth}))};
}
export function sampleDriver(track, car, distance, out={}) {
  if (!car.shortcut) return track.sample(distance,out);
  const route = car.shortcut;
  const local = (distance-car.shortcutBase-route.start)/route.ratio;
  if (local >= 0 && local <= route.length) return route.sample(local,out);
  track.sample(distance,out);
  out.x -= out.dz * route.entryLane;
  out.z += out.dx * route.entryLane;
  out.y += out.bank * route.entryLane;
  return out;
}
