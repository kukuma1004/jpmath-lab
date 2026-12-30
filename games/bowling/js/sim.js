// 물리 계산을 일꾼(worker)에 맡겨 던지는 순간 화면이 멎지 않게 한다. 안 되면 그 자리에서 계산한다.
import { physicsReady, simulateDelivery } from './physics.js';
let worker = null, serial = 0;
const waits = new Map();
try {
  worker = new Worker(new URL('./sim-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => { const w = waits.get(data.id); waits.delete(data.id); if (data.error) w?.no(new Error(data.error)); else w?.ok(data.result); };
  worker.onerror = () => { worker = null; for (const [, w] of waits) w.no(new Error('worker')); waits.clear(); };
} catch { worker = null; }
export async function simulate(mask, intent) {
  if (worker) {
    try { return await new Promise((ok, no) => { const id = ++serial; waits.set(id, { ok, no }); setTimeout(() => { if (waits.delete(id)) { worker = null; no(new Error('늦음')); } }, 8000); worker.postMessage({ id, mask, intent }); }); } catch { /* 아래에서 직접 */ }
  }
  await physicsReady;
  return simulateDelivery(mask, intent);
}
