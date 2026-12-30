// 컴퓨터 상대: 골문 앞에서 길목을 지키다가, 제 쪽에 온 호떡 뒤로 돌아가 힘껏 때린다. 늘 v>0 쪽에서 생각한다
import { MR, PR, W } from './rules.js';
const LV = [{ sp: 62, err: 15, hit: 190, wait: .6, lead: .5, late: .3 }, { sp: 98, err: 11, hit: 310, wait: .36, lead: .8, late: .2 }, { sp: 150, err: 7, hit: 440, wait: .18, lead: 1, late: .12 }];
export function brain(level, rand = Math.random) {
  const L = LV[level]; let e = 0, t = 0, rest = 0, st = '', aimU = 0, clock = 0, gx = 0, gy = 0, now = 0; const seen = [];
  return (g, dt) => {                                                 // g는 자기가 위쪽(v>0)인 판. 이번에 옮길 자리를 준다
    now += dt; seen.push([now, { ...g.puck }]); while (seen.length > 1 && seen[1][0] <= now - L.late) seen.shift(); const o = seen[0][1], m = g.m[1], p = Math.hypot(g.puck.du, g.puck.dv) < 60 || g.puck.v > m.v - 25 ? g.puck : o, sp0 = Math.hypot(p.du, p.dv); let u, v, sp = L.sp; rest -= dt; clock -= dt; if ((t -= dt) <= 0) { t = L.wait + rand() * .3; e = (rand() - .5) * 2 * L.err; }
    if (st === 'hit') { u = gx; v = gy; sp = L.hit; if (clock <= 0) { st = ''; rest = .35 + rand() * .5; } }
    else if (rest <= 0 && !g.dead && (p.v > 8 || (sp0 < 8 && p.v > -3 && now > .5 + L.wait)) && p.v < m.v + 2 && (sp0 < 130 || p.dv < 0)) {
      if (st !== 'wind') { st = 'wind'; clock = .15 + L.wait * rand(); const r = rand(); aimU = (rand() - .5) * 38 + (r < .28 ? -190 : r < .56 ? 190 : 0); }      // 바로 노리거나 옆벽에 튕겨 노린다
      const tx = aimU - p.u, ty = -g.L - p.v, d = Math.hypot(tx, ty), k = MR + PR + 7; u = p.u - tx / d * k + p.du * .1; v = p.v - ty / d * k + p.dv * .1; sp *= 1.6; if (clock <= 0 && Math.hypot(u - m.u, v - m.v) < 9) { st = 'hit'; clock = .17; const q = 26; gx = p.u + p.du * .06 * L.lead + tx / d * q + e * .5; gy = p.v + p.dv * .06 * L.lead + ty / d * q; }
    } else { st = ''; if (!g.dead && p.v >= m.v + 2) { u = p.u + (p.u > m.u ? -1 : 1) * MR * 2.1; v = Math.min(g.L - MR, p.v + MR); sp *= 1.5; }                       // 뒤로 빠진 호떡은 돌아가서 막는다
      else { const goal = g.L * .76; let x = p.u; if (p.dv > 20) { x = p.u + p.du * ((goal - p.v) / p.dv); const s = W - PR; for (let k = 0; k < 4 && Math.abs(x) > s; k++) x = Math.sign(x) * 2 * s - x; } else x *= .45; u = Math.max(-28, Math.min(28, x)) + e; v = goal; } }
    const a = u - m.u, b = v - m.v, d = Math.hypot(a, b), q = Math.min(1, sp * dt / (d || 1)); return [m.u + a * q, m.v + b * q];
  };
}
