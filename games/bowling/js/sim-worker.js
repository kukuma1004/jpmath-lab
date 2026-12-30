import { physicsReady, simulateDelivery } from './physics.js';
self.onmessage = async ({ data: { id, mask, intent } }) => {
  try { await physicsReady; self.postMessage({ id, result: simulateDelivery(mask, intent) }); } catch (e) { self.postMessage({ id, error: String(e) }); }
};
