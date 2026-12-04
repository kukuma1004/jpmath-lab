import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { randomBytes, randomInt } from 'node:crypto';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import { createMatch, currentSeat, recordDelivery } from './src/rules.js';
import { FRAME_RATE, physicsReady, sanitizeIntent, simulateDelivery } from './src/physics.js';

const BASE_PATH = '/games/bowling';
const DIST = fileURLToPath(new URL('./dist', import.meta.url));
const HOST = process.env.HOST ?? '127.0.0.1';
const PORT = Number(process.env.PORT ?? 5194);
const allowedOrigins = new Set([process.env.BOWLING_PUBLIC_ORIGIN, process.env.RENDER_EXTERNAL_URL]
  .flatMap(value => (value ?? '').split(',')).map(value => value.trim()).filter(Boolean));
const MAX_ROOMS = 64;
const MAX_SOCKETS = MAX_ROOMS * 4;
const RESUME_MS = 120_000;
const IDLE_ROOM_MS = 30 * 60_000;
const ROLL_LOCK_MS = 800;
const HEARTBEAT_MS = 15_000;
const WINDOW_MS = 10_000;
const MAX_MESSAGES = 24;
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const contentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.wasm', 'application/wasm'],
  ['.webp', 'image/webp'],
  ['.woff2', 'font/woff2'],
]);

function rejectHttp(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}

async function serve(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    rejectHttp(response, 405, 'GET 또는 HEAD 요청을 사용하세요.');
    return;
  }

  let pathname;
  let search;
  try {
    const url = new URL(request.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
    search = url.search;
  } catch {
    rejectHttp(response, 400, '잘못된 경로입니다.');
    return;
  }

  if (pathname === '/healthz') {
    const origin = request.headers.origin;
    if (origin && acceptedOrigin(request)) response.setHeader('Access-Control-Allow-Origin', origin);
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Vary': 'Origin',
    });
    const status = { ready: true, deliveryModel: 2, commit: process.env.RENDER_GIT_COMMIT ?? null };
    response.end(request.method === 'HEAD' ? undefined : JSON.stringify(status));
    return;
  }
  if (pathname === BASE_PATH) {
    response.writeHead(308, { Location: `${BASE_PATH}/${search}` });
    response.end();
    return;
  }
  if (pathname.startsWith(`${BASE_PATH}/`)) {
    pathname = pathname.slice(BASE_PATH.length);
  }
  const relative = pathname.replace(/^\/+/, '') || 'index.html';
  const filePath = resolve(DIST, relative);
  if (/[\\:\0]/.test(relative) || !filePath.startsWith(`${DIST}${sep}`)) {
    rejectHttp(response, 404, '페이지를 찾을 수 없습니다.');
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      rejectHttp(response, 404, '페이지를 찾을 수 없습니다.');
      return;
    }
    const extension = extname(filePath);
    response.writeHead(200, {
      'Content-Type': contentTypes.get(extension) ?? 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': relative.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const stream = createReadStream(filePath);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    const message = relative === 'index.html'
      ? '빌드 결과물이 없습니다. npm run build를 먼저 실행하세요.'
      : '페이지를 찾을 수 없습니다.';
    rejectHttp(response, 404, message);
  }
}

const rooms = new Map();
const clients = new Map();
const server = createServer({
  keepAliveTimeout: 5_000,
  headersTimeout: 10_000,
  requestTimeout: 15_000,
}, (request, response) => void serve(request, response));
const sockets = new WebSocketServer({
  noServer: true,
  maxPayload: 1024,
  perMessageDeflate: false,
});

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    if (socket.bufferedAmount > 64 * 1024) {
      socket.terminate();
      return;
    }
    socket.send(JSON.stringify(payload));
  }
}

function sendError(socket, message) {
  send(socket, { type: 'error', message });
}

function broadcast(room, payload) {
  for (const member of room.members) {
    if (member?.socket) send(member.socket, payload);
  }
}

function connected(member) {
  return member?.socket?.readyState === WebSocket.OPEN;
}

function updateRoom(room) {
  const seats = room.members.map(connected);
  for (const [seat, member] of room.members.entries()) {
    if (!member?.socket) continue;
    send(member.socket, {
      type: 'room',
      code: room.code,
      seat,
      token: member.token,
      host: seat === room.host,
      seats,
      mode: room.mode,
      frames: room.frames,
      match: room.match,
      readyAt: room.readyAt,
    });
  }
}

function generateCode() {
  let code;
  do {
    code = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function bind(client, room, seat, member) {
  const previousSocket = member.socket;
  if (previousSocket && previousSocket !== client.socket) {
    const previousClient = clients.get(previousSocket);
    if (previousClient) previousClient.room = null;
    previousSocket.close(4001, 'Session resumed');
  }
  member.socket = client.socket;
  member.reservedUntil = 0;
  client.room = room;
  client.seat = seat;
  room.touchedAt = Date.now();
  updateRoom(room);
}

function newMember(client, room, seat) {
  const member = { token: randomBytes(24).toString('base64url'), socket: null, reservedUntil: 0 };
  room.members[seat] = member;
  bind(client, room, seat, member);
}

function releaseSeat(room, seat, now) {
  room.members[seat] = null;
  room.touchedAt = now;
  if (!room.members.some(Boolean)) {
    rooms.delete(room.code);
    return;
  }

  if (room.host === seat) {
    const connectedHost = room.members.findIndex(connected);
    room.host = connectedHost === -1 ? room.members.findIndex(Boolean) : connectedHost;
  }
  if (room.match) {
    if (room.match.winner === null) {
      broadcast(room, { type: 'error', message: '플레이어가 나가 경기를 종료했어요. 방에서 다시 시작할 수 있어요.' });
    }
    room.match = null;
    room.readyAt = 0;
  }
  updateRoom(room);
}

function exitRoom(client, reserve) {
  const { room, seat, socket } = client;
  if (!room) return;
  client.room = null;
  const member = room.members[seat];
  if (member?.socket !== socket) return;
  const now = Date.now();
  if (!reserve) {
    releaseSeat(room, seat, now);
    return;
  }
  member.socket = null;
  member.reservedUntil = now + RESUME_MS;
  room.touchedAt = now;
  updateRoom(room);
}

function openRoom(client, mode, frames) {
  if ((mode !== 'duel' && mode !== 'doubles') || (frames !== 4 && frames !== 10)) {
    sendError(client.socket, '경기 방식과 프레임 수를 다시 선택하세요.');
    return;
  }
  if (rooms.size >= MAX_ROOMS) {
    sendError(client.socket, '열린 방이 많아요. 잠시 후 다시 시도하세요.');
    return;
  }
  const room = {
    code: generateCode(),
    physicalRelease: client.physicalRelease,
    host: 0,
    mode,
    frames,
    match: null,
    members: Array(mode === 'duel' ? 2 : 4).fill(null),
    readyAt: 0,
    touchedAt: Date.now(),
  };
  rooms.set(room.code, room);
  newMember(client, room, 0);
}

function enterRoom(client, code, token, resume) {
  const room = typeof code === 'string' ? rooms.get(code.trim().toUpperCase()) : null;
  if (!room) {
    sendError(client.socket, '초대 코드에 해당하는 방이 없어요.');
    return;
  }
  if (room.physicalRelease !== client.physicalRelease) {
    sendError(client.socket, '방을 만든 플레이어와 같은 게임 버전에서 입장해 주세요.');
    return;
  }
  if (resume) {
    const seat = typeof token === 'string' ? room.members.findIndex((member) => member?.token === token) : -1;
    const member = room.members[seat];
    if (!member || (!member.socket && member.reservedUntil <= Date.now())) {
      sendError(client.socket, '다시 연결할 수 있는 자리가 없어요.');
      return;
    }
    bind(client, room, seat, member);
    return;
  }
  const seat = room.members.indexOf(null);
  if (seat === -1 || room.match) {
    sendError(client.socket, '이 방에는 지금 들어갈 수 없어요.');
    return;
  }
  newMember(client, room, seat);
}

function allConnected(room) {
  return room.members.every(connected);
}

function startMatch(client, restart) {
  const { room, seat, socket } = client;
  if (seat !== room.host) {
    sendError(socket, '방장이 경기를 시작할 수 있어요.');
    return;
  }
  if (!allConnected(room)) {
    sendError(socket, '모든 플레이어가 들어오면 시작할 수 있어요.');
    return;
  }
  if (restart ? !room.match || room.match.winner === null : room.match !== null) {
    sendError(socket, '현재 경기 상태에서 시작할 수 없어요.');
    return;
  }
  if (Date.now() < room.readyAt) {
    sendError(socket, '앞선 투구가 끝난 뒤에 시작해 주세요.');
    return;
  }
  room.match = createMatch(room.mode, room.frames);
  room.readyAt = 0;
  room.touchedAt = Date.now();
  updateRoom(room);
}

function roll(client, { serial, intent }) {
  const { room, seat, socket } = client;
  const match = room.match;
  if (!match || match.winner !== null || currentSeat(match) !== seat || serial !== match.serial) {
    sendError(socket, '지금은 내 투구 차례가 아니에요.');
    return;
  }
  if (!allConnected(room)) {
    sendError(socket, '플레이어가 다시 연결되기를 기다려 주세요.');
    return;
  }
  if (Date.now() < room.readyAt) {
    sendError(socket, '앞선 투구가 끝난 뒤에 던져 주세요.');
    return;
  }
  const shot = sanitizeIntent(intent);
  if (!shot || (shot.loft !== undefined) !== room.physicalRelease) {
    sendError(socket, '투구 입력을 확인하고 다시 던져 주세요.');
    return;
  }
  const standingBefore = match.standing;
  const { standingAfter, frames } = simulateDelivery(standingBefore, shot);
  const feedback = recordDelivery(match, standingAfter);
  room.touchedAt = Date.now();
  room.readyAt = room.touchedAt + (room.physicalRelease ? Math.ceil(frames.length / FRAME_RATE * 1000) : ROLL_LOCK_MS);
  broadcast(room, {
    type: 'roll',
    serial,
    intent: shot,
    standingBefore,
    standingAfter,
    feedback,
    match,
    readyAt: room.readyAt,
  });
}

function receive(client, data, binary) {
  const { socket } = client;
  const now = Date.now();
  if (now >= client.windowStart + WINDOW_MS) {
    client.windowStart = now;
    client.messages = 0;
  }
  client.messages += 1;
  if (client.messages > MAX_MESSAGES || binary) {
    socket.close(1008, 'Unsupported message');
    return;
  }

  let message;
  try {
    message = JSON.parse(data.toString());
  } catch {
    sendError(socket, '메시지를 읽을 수 없어요.');
    return;
  }
  if (!message || typeof message !== 'object' || Array.isArray(message)) {
    sendError(socket, '메시지를 읽을 수 없어요.');
    return;
  }

  if (!client.room) {
    switch (message.type) {
      case 'create':
        openRoom(client, message.mode, message.frames);
        return;
      case 'join':
      case 'resume':
        enterRoom(client, message.code, message.token, message.type === 'resume');
        return;
      default:
        sendError(socket, '먼저 초대방에 들어가세요.');
        return;
    }
  }

  switch (message.type) {
    case 'start':
    case 'restart':
      startMatch(client, message.type === 'restart');
      break;
    case 'roll':
      roll(client, message);
      break;
    case 'leave':
      exitRoom(client, false);
      break;
    default:
      sendError(socket, '지금은 그 동작을 할 수 없어요.');
  }
}

function acceptedOrigin(request) {
  const origin = request.headers.origin;
  if (!origin) return true;
  if (allowedOrigins.size) return allowedOrigins.has(origin);
  try {
    const parsed = new URL(origin);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:')
      && parsed.host === request.headers.host;
  } catch {
    return false;
  }
}

server.on('upgrade', (request, socket, head) => {
  function failUpgrade(code) {
    socket.end(`HTTP/1.1 ${code}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  }
  const physicalRelease = request.url === '/ws-v2';
  if (!physicalRelease && request.url !== '/ws') {
    failUpgrade('404 Not Found');
    return;
  }
  if (!acceptedOrigin(request)) {
    failUpgrade('403 Forbidden');
    return;
  }
  if (clients.size >= MAX_SOCKETS) {
    failUpgrade('503 Service Unavailable');
    return;
  }
  sockets.handleUpgrade(request, socket, head, (upgraded) => sockets.emit('connection', upgraded, physicalRelease));
});

sockets.on('connection', (socket, physicalRelease) => {
  const client = { socket, physicalRelease, room: null, seat: -1, live: true, windowStart: Date.now(), messages: 0 };
  clients.set(socket, client);
  socket.on('pong', () => { client.live = true; });
  socket.on('error', () => socket.terminate());
  socket.on('close', () => {
    clients.delete(socket);
    exitRoom(client, true);
  });
  socket.on('message', (data, binary) => {
    try {
      receive(client, data, binary);
    } catch (error) {
      console.error('Bowling room error:', error);
      sendError(socket, '경기를 진행하는 중 문제가 생겼어요. 다시 시도하세요.');
    }
  });
});

function cleanup() {
  for (const client of clients.values()) {
    if (!client.live) {
      client.socket.terminate();
      continue;
    }
    client.live = false;
    client.socket.ping();
  }

  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.touchedAt + IDLE_ROOM_MS <= now) {
      broadcast(room, { type: 'error', message: '오랫동안 활동이 없어 방을 닫았어요.' });
      rooms.delete(room.code);
      for (const member of room.members) {
        if (!member?.socket) continue;
        const client = clients.get(member.socket);
        if (client) client.room = null;
        member.socket.close(4002, 'Room expired');
      }
      continue;
    }
    for (const [seat, member] of room.members.entries()) {
      if (member && !member.socket && member.reservedUntil <= now) releaseSeat(room, seat, now);
    }
  }
}

await physicsReady;
setInterval(cleanup, HEARTBEAT_MS).unref();
server.listen(PORT, HOST, () => {
  const hostname = HOST.includes(':') ? `[${HOST}]` : HOST;
  const publicOrigin = process.env.RENDER_EXTERNAL_URL ?? `http://${hostname}:${server.address().port}`;
  console.log(`레인 21 · ${publicOrigin}${BASE_PATH}/`);
});
