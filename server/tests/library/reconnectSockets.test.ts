import { createServer, Server as HttpServer } from 'http';
import { AddressInfo } from 'net';
import { Server } from 'socket.io';
import { io as connect, Socket as ClientSocket } from 'socket.io-client';
import { JwtTokenService } from '../../src/auth/TokenService';
import { LibraryRoom } from '../../src/library/LibraryRoom';
import { RoomResult, RoomState } from '../../src/library/RoomState';
import { registerLibraryHandlers } from '../../src/sockets/libraryHandlers';
import { ReconnectionManager } from '../../src/sockets/ReconnectionManager';
import { registerReconnectionHandlers } from '../../src/sockets/reconnectionHandlers';
import { socketAuth } from '../../src/sockets/socketAuth';

/**
 * FR-15 and the updated AC-1.8 over real Socket.io connections:
 * a dropped connection keeps the seat during the grace period, a new connection
 * of the same user gets the same seat back, and the seat is freed when the grace
 * period ends. The grace period is shortened to 300 ms so the tests stay fast.
 */

const GRACE_MS = 300;
const tokens = new JwtTokenService('test-secret-that-is-at-least-32-characters-long');
let httpServer: HttpServer;
let io: Server;
let room: LibraryRoom;
let presence: ReconnectionManager;
let url: string;
const clients: ClientSocket[] = [];

beforeEach((done) => {
  httpServer = createServer();
  io = new Server(httpServer);
  room = new LibraryRoom();
  presence = new ReconnectionManager(GRACE_MS);
  io.use(socketAuth(tokens));
  // Same order and wiring as app.ts.
  registerReconnectionHandlers(io, presence);
  registerLibraryHandlers(io, room, presence);
  // Each test's handler keeps its own room, so a late timer of an earlier test cannot touch it.
  const testRoom = room;
  presence.onGraceExpired((userId) => testRoom.leaveRoom(userId));
  httpServer.listen(0, () => {
    url = `http://localhost:${(httpServer.address() as AddressInfo).port}`;
    done();
  });
});

afterEach((done) => {
  clients.splice(0).forEach((c) => c.disconnect());
  const testPresence = presence;
  // io.close() disconnects the remaining server sockets first; only then are the grace periods they start cancelled.
  io.close(() => {
    testPresence.close();
    done();
  });
});

function connectAs(userId: number, username: string): Promise<ClientSocket> {
  const socket = connect(url, {
    auth: { token: tokens.issue({ userId, username }) },
    transports: ['websocket'],
    reconnection: false,
  });
  clients.push(socket);
  return new Promise((resolve, reject) => {
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', reject);
  });
}

function nextState(socket: ClientSocket): Promise<RoomState> {
  return new Promise((resolve) => socket.once('room:state', resolve));
}

function request(socket: ClientSocket, event: string, payload?: unknown): Promise<RoomResult> {
  return new Promise((resolve) => {
    if (payload === undefined) {
      socket.emit(event, resolve);
    } else {
      socket.emit(event, payload, resolve);
    }
  });
}

async function joinedClient(userId: number, username: string): Promise<ClientSocket> {
  const socket = await connectAs(userId, username);
  const firstState = nextState(socket);
  await request(socket, 'library:join');
  await firstState;
  return socket;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits until the server has noticed that the user has no open socket left. */
async function untilDisconnected(userId: number): Promise<void> {
  for (let i = 0; i < 50 && presence.isConnected(userId); i++) {
    await wait(5);
  }
  expect(presence.isConnected(userId)).toBe(false);
}

describe('Library reconnection (FR-15, updated AC-1.8)', () => {
  test('a dropped connection keeps the seat and the user during the grace period', async () => {
    const a = await joinedClient(1, 'atest_reader_a');
    const c = await joinedClient(3, 'atest_reader_c');
    await request(c, 'seat:take', { seatId: 6 });

    let pushesToA = 0;
    a.on('room:state', () => pushesToA++);
    c.disconnect();
    await untilDisconnected(3);

    const state = room.getRoomState();
    expect(state.seats[5].occupant?.userId).toBe(3);
    expect(state.users.map((u) => u.userId)).toEqual([1, 3]);
    expect(presence.isInGracePeriod(3)).toBe(true);
    expect(pushesToA).toBe(0); // nothing changed for the others
  });

  test('reconnecting within the grace period gets the same seat back (FR-15)', async () => {
    const a = await joinedClient(1, 'atest_reader_a');
    const c = await joinedClient(3, 'atest_reader_c');
    await request(c, 'seat:take', { seatId: 6 });
    c.disconnect();
    await untilDisconnected(3);

    const c2 = await joinedClient(3, 'atest_reader_c');
    expect(presence.isInGracePeriod(3)).toBe(false);
    expect(room.getRoomState().seats[5].occupant?.userId).toBe(3);

    // The new connection is the observer now: it receives the next room update.
    const stateOnC2 = nextState(c2);
    await request(a, 'seat:take', { seatId: 1 });
    const state = await stateOnC2;
    expect(state.seats[0].occupant?.userId).toBe(1);
    expect(state.seats[5].occupant?.userId).toBe(3);

    // The grace period was cancelled: the seat is still taken after it would have ended.
    await wait(GRACE_MS + 100);
    expect(room.getRoomState().seats[5].occupant?.userId).toBe(3);
  });

  test('when the grace period ends, the seat becomes empty for the others (updated AC-1.8)', async () => {
    const a = await joinedClient(1, 'atest_reader_a');
    const c = await joinedClient(3, 'atest_reader_c');
    await request(c, 'seat:take', { seatId: 6 });

    const started = Date.now();
    const stateOnA = nextState(a);
    c.disconnect();
    const state = await stateOnA;

    expect(Date.now() - started).toBeGreaterThanOrEqual(GRACE_MS - 20);
    expect(state.seats[5].occupant).toBeNull();
    expect(state.users.map((u) => u.userId)).toEqual([1]);
  });

  test('library:leave still frees the seat at once (updated AC-1.8)', async () => {
    const a = await joinedClient(1, 'atest_reader_a');
    const c = await joinedClient(3, 'atest_reader_c');
    await request(c, 'seat:take', { seatId: 6 });

    const started = Date.now();
    const stateOnA = nextState(a);
    await request(c, 'library:leave');
    const state = await stateOnA;

    expect(Date.now() - started).toBeLessThan(GRACE_MS);
    expect(state.seats[5].occupant).toBeNull();
  });

  test('closing one of two tabs while the other stays open leaves the library at once', async () => {
    const a = await joinedClient(1, 'atest_reader_a');
    const cLibraryTab = await joinedClient(3, 'atest_reader_c');
    await connectAs(3, 'atest_reader_c'); // second tab, e.g. the store page
    await request(cLibraryTab, 'seat:take', { seatId: 6 });

    const stateOnA = nextState(a);
    cLibraryTab.disconnect();
    const state = await stateOnA;

    expect(state.seats[5].occupant).toBeNull();
    expect(presence.isInGracePeriod(3)).toBe(false);
  });
});
