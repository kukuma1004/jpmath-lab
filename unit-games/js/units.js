// 세 게임의 단원을 한곳에 모은다
import { CUT_UNITS } from './cut-units.js';
import { BASE_RIDGE } from './ridge-units.js'; import { MORE_RIDGE } from './ridge-more.js';
import { BASE_SKEWER } from './skewer-units.js'; import { MORE_SKEWER } from './skewer-more.js';
export { CUT_UNITS };
// 첫 자리가 늘 시작에서 한 칸 뒤에 오면 박자로 맞힐 수 있다. 앞뒤 길이를 제각각 늘린다
const loose = u => ({ ...u, make: (r, lv, n) => { const s = u.make(r, lv, n); if (s.axis === 'x' && u.id !== 'trig_graph') { const room = Math.max(0, 9 - (s.x1 - s.x0)), a = Math.min(room, r.int(0, 2)); s.x0 -= a; s.x1 += Math.min(room - a, r.int(0, 1)); } return s; } });
export const RIDGE_UNITS = [...BASE_RIDGE, ...MORE_RIDGE].map(loose), SKEWER_UNITS = [...BASE_SKEWER, ...MORE_SKEWER];
