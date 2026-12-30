// 초대방 연결. 주고받는 내용은 예전 판과 같아서 서버를 바꾸지 않는다.
const KEY = 'jp-lane-21-invite-v2';
export const canInvite = location.hostname === 'kukuma1004.github.io' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

function address() {
  if (location.hostname === 'kukuma1004.github.io') return new URL('wss://jp-math-lab-lane-21.onrender.com/ws-v2');
  const u = new URL('/ws-v2', location.href);
  u.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return u;
}
export function savedSeat() { try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); } catch { return null; } }
function keep(v) { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch { /* 없어도 된다 */ } }

export class Room {
  constructor({ notice, change, packet, closed }) {
    Object.assign(this, { notice, change, packet, closed });
    this.state = null; this.socket = null; this.busy = false; this.todo = null; this.waking = null; this.timer = 0; this.until = 0;
  }
  get live() { return Boolean(this.state) && this.socket?.readyState === WebSocket.OPEN; }
  get full() { return Boolean(this.state?.seats.every(Boolean)); }
  send(data) {
    if (this.socket?.readyState === WebSocket.OPEN) { this.socket.send(JSON.stringify(data)); return true; }
    this.notice('초대방 서버와 연결이 끊겼어요.');
    this.change();
    return false;
  }
  async wake(url, signal) {
    const health = new URL('/healthz', url);
    health.protocol = url.protocol === 'wss:' ? 'https:' : 'http:';
    const end = Date.now() + 80000;
    while (!signal.aborted && Date.now() < end) {
      const cut = new AbortController(), t = setTimeout(() => cut.abort(), 9000), stop = () => cut.abort();
      signal.addEventListener('abort', stop, { once: true });
      try {
        const r = await fetch(health, { cache: 'no-store', signal: cut.signal });
        if (r.ok) { const { ready, deliveryModel } = await r.json(); if (ready === true && deliveryModel === 2) return true; }
      } catch { /* 무료 서버가 깨어나는 중 */ } finally { clearTimeout(t); signal.removeEventListener('abort', stop); }
      if (!signal.aborted) await new Promise(ok => setTimeout(ok, 1800));
    }
    return false;
  }
  async open(action) {
    if (this.busy) return;
    this.busy = true; this.todo = action;
    this.notice(); this.change();
    if (this.socket?.readyState === WebSocket.OPEN) { this.send(action); return; }
    const url = address();
    if (url.host !== location.host) {
      const c = this.waking = new AbortController();
      if (action.type !== 'resume') this.notice('초대방 서버를 깨우는 중이에요. 1분쯤 걸릴 수 있어요.');
      const ok = await this.wake(url, c.signal);
      if (this.waking !== c) return;
      this.waking = null;
      if (!ok) { this.busy = false; this.todo = null; this.notice('초대방 서버가 대답하지 않아요. 잠시 뒤 다시 해 보세요.'); this.change(); return; }
    }
    const s = this.socket = new WebSocket(url);
    s.addEventListener('open', () => { if (this.socket === s && this.todo) { this.notice(); this.send(this.todo); } });
    s.addEventListener('message', e => { if (this.socket === s) this.receive(JSON.parse(e.data)); });
    s.addEventListener('close', () => {
      if (this.socket !== s) return;
      const resuming = this.todo?.type === 'resume', seat = savedSeat();
      this.socket = null; this.busy = false;
      if ((this.state || resuming) && seat) {
        this.until ||= Date.now() + 115000;
        if (Date.now() < this.until) { this.notice('연결이 끊겼어요. 자리를 되찾는 중이에요.'); this.timer = setTimeout(() => { this.timer = 0; this.open({ type: 'resume', ...seat }); }, 1300); }
        else { this.leave(); this.notice('자리를 되찾지 못했어요. 초대 코드로 다시 들어와 주세요.'); }
      } else this.notice('초대방 서버에 연결하지 못했어요.');
      this.change(true);
    });
  }
  receive(p) {
    if (p.type === 'error') {
      const resuming = this.todo?.type === 'resume';
      this.todo = null; this.busy = false;
      if (resuming) this.leave();
      this.notice(p.message); this.change(true);
      return;
    }
    if (p.type === 'room') {
      const before = this.state;
      this.state = p; this.busy = false; this.todo = null; this.until = 0;
      keep({ code: p.code, token: p.token });
      if (this.full) this.notice();
      this.packet(p, before);
      return;
    }
    if (p.type === 'roll' && this.state) { this.state.match = p.match; this.packet(p); }
  }
  leave() {
    this.waking?.abort(); this.waking = null;
    clearTimeout(this.timer); this.timer = 0; this.until = 0;
    if (this.live) this.send({ type: 'leave' });
    const s = this.socket;
    this.socket = null; this.state = null; this.busy = false; this.todo = null;
    s?.close(); keep(null); this.notice(); this.closed();
  }
}
