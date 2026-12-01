import { createServer, Server as HttpServer } from 'http';
import { AddressInfo } from 'net';
import { Server } from 'socket.io';
import { io as connect, Socket as ClientSocket } from 'socket.io-client';
import { JwtTokenService } from '../../src/auth/TokenService';
import { SavedSession, SessionRepository } from '../../src/db/SessionRepository';
import { NewUser, UserRecord, UserRepository, UserWithPassword } from '../../src/db/UserRepository';
import { LibraryRoom } from '../../src/library/LibraryRoom';
import { StudySession } from '../../src/models/StudySession';
import { registerLibraryHandlers } from '../../src/sockets/libraryHandlers';
import { ReconnectionManager } from '../../src/sockets/ReconnectionManager';
import { registerReconnectionHandlers } from '../../src/sockets/reconnectionHandlers';
import { socketAuth } from '../../src/sockets/socketAuth';
import { registerTimerHandlers } from '../../src/sockets/timerHandlers';
import { StudyTimer } from '../../src/timer/StudyTimer';
import { TimerSnapshot } from '../../src/timer/TimerState';

/**
 * FR-15 / NFR-2 for the study timer (Delta Design, decision A):
 *   - reconnecting within the grace period: the timer continues, nothing is lost;
 *   - no reconnection: the session is finished at the moment of the disconnect,
 *     points are awarded (FR-8), the session is saved (FR-16), the seat is freed.
 */

describe('StudyTimer.finishTimer(atMs) (FR-15, decision A)', () => {
  test('a running session finished at an earlier moment counts only the time until that moment', () => {
    let now = 0;
    const timer = new StudyTimer(1, () => now);
    timer.startTimer();
    now += 20 * 60_000; // disconnect after 20 min
    const disconnectedAt = now;
    now += 30_000; // grace period ends 30 s later

    const session = timer.finishTimer(disconnectedAt);
    expect(session!.activeDurationSec).toBe(20 * 60);
    expect(session!.date.getTime()).toBe(disconnectedAt);
    expect(timer.getStateName()).toBe('IDLE');
    expect(timer.getActiveDuration()).toBe(0);
  });

  test('a session that was paused at the disconnect keeps its active time', () => {
    let now = 0;
    const timer = new StudyTimer(1, () => now);
    timer.startTimer();
    now += 16 * 60_000;
    timer.autoPauseTimer();
    now += 5 * 60_000;

    const session = timer.finishTimer(now);
    expect(session!.activeDurationSec).toBe(16 * 60);
    expect(session!.pausedCount).toBe(1);
  });

  test('without atMs the behavior is unchanged (finishes now)', () => {
    let now = 0;
    const timer = new StudyTimer(1, () => now);
    timer.startTimer();
    now += 15 * 60_000;
    const session = timer.finishTimer();
    expect(session!.activeDurationSec).toBe(15 * 60);
    expect(session!.date.getTime()).toBe(now);
  });

  test('an idle timer has nothing to finish', () => {
    expect(new StudyTimer(1).finishTimer(1_000)).toBeNull();
  });
});

class FakeUsers implements UserRepository {
  readonly users = new Map<number, UserWithPassword>();
  seed(user: UserRecord): void {
    this.users.set(user.userId, { ...user, passwordHash: 'hash' });
  }
  async create(_user: NewUser): Promise<UserRecord> {
    throw new Error('not used');
  }
  async findByLogin(): Promise<UserWithPassword | null> {
    return null;
  }
  async findById(userId: number): Promise<UserRecord | null> {
    return this.users.get(userId) ?? null;
  }
}

class FakeSessions implements SessionRepository {
  readonly saved: StudySession[] = [];
  constructor(private readonly users: FakeUsers) {}
  async pointsEarnedToday(): Promise<number> {
    return 0;
  }
  async saveFinishedSession(session: StudySession): Promise<SavedSession> {
    this.saved.push(session);
    const user = this.users.users.get(session.userId)!;
    user.points += session.pointsEarned;
    user.lifetimePoints += session.pointsEarned;
    return { sessionId: this.saved.length, points: user.points, lifetimePoints: user.lifetimePoints };
  }
}

describe('Timer and reconnection over sockets (FR-15, NFR-2)', () => {
  const GRACE_MS = 300;
  const tokens = new JwtTokenService('test-secret-that-is-at-least-32-characters-long');
  let httpServer: HttpServer;
  let io: Server;
  let url: string;
  let now: number;
  let room: LibraryRoom;
  let presence: ReconnectionManager;
  let users: FakeUsers;
  let sessions: FakeSessions;
  const clients: ClientSocket[] = [];

  beforeEach((done) => {
    now = 1_000_000;
    httpServer = createServer();
    io = new Server(httpServer);
    room = new LibraryRoom();
    // The timer and the manager share the fake clock, as both use Date.now() in production.
    presence = new ReconnectionManager(GRACE_MS, () => now);
    users = new FakeUsers();
    users.seed({ userId: 1, username: 'alice', email: 'a@test.com', points: 0, lifetimePoints: 0 });
    users.seed({ userId: 2, username: 'bob', email: 'b@test.com', points: 0, lifetimePoints: 0 });
    sessions = new FakeSessions(users);

    // Same order and wiring as app.ts.
    io.use(socketAuth(tokens));
    registerReconnectionHandlers(io, presence);
    registerLibraryHandlers(io, room, presence);
    registerTimerHandlers(io, { room, users, sessions, nowMs: () => now, presence, log: () => {} });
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
    io.close(() => {
      testPresence.close();
      done();
    });
  });

  /** Connects and waits for the first timer:state, which the server sends on every connection. */
  function connectAs(userId: number, username: string): Promise<{ socket: ClientSocket; timer: TimerSnapshot }> {
    const socket = connect(url, {
      auth: { token: tokens.issue({ userId, username }) },
      transports: ['websocket'],
      reconnection: false,
    });
    clients.push(socket);
    return new Promise((resolve, reject) => {
      socket.once('timer:state', (timer: TimerSnapshot) => resolve({ socket, timer }));
      socket.on('connect_error', reject);
    });
  }

  const emitAck = (socket: ClientSocket, event: string, payload?: unknown) =>
    new Promise<unknown>((res) => (payload === undefined ? socket.emit(event, res) : socket.emit(event, payload, res)));

  async function seatedAndStudying(userId: number, username: string, seatId: number): Promise<ClientSocket> {
    const { socket } = await connectAs(userId, username);
    await emitAck(socket, 'library:join');
    await emitAck(socket, 'seat:take', { seatId });
    await emitAck(socket, 'timer:start');
    return socket;
  }

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  async function untilDisconnected(userId: number): Promise<void> {
    for (let i = 0; i < 50 && presence.isConnected(userId); i++) {
      await wait(5);
    }
    expect(presence.isConnected(userId)).toBe(false);
  }

  test('reconnecting within the grace period restores seat, status, and timer without loss (FR-15, NFR-2)', async () => {
    const alice = await seatedAndStudying(1, 'alice', 3);
    now += 20 * 60_000;

    alice.disconnect();
    await untilDisconnected(1);
    now += 10_000; // back after 10 s, as in the FR-15 verification

    const { socket: alice2, timer } = await connectAs(1, 'alice');
    await emitAck(alice2, 'library:join');

    expect(timer.state).toBe('RUNNING');
    expect(timer.activeDurationSec).toBe(20 * 60 + 10); // NFR-2: no study time lost
    const me = room.getRoomState().users.find((u) => u.userId === 1);
    expect(me?.seatId).toBe(3);
    expect(me?.status).toBe('STUDYING');
    expect(sessions.saved).toHaveLength(0);

    await wait(GRACE_MS + 100);
    expect(sessions.saved).toHaveLength(0); // the grace period was cancelled
  });

  test('no reconnection: the session is saved with the time until the disconnect and the seat is freed', async () => {
    const { socket: bob } = await connectAs(2, 'bob');
    await emitAck(bob, 'library:join');
    const alice = await seatedAndStudying(1, 'alice', 3);
    now += 20 * 60_000;

    alice.disconnect();
    await untilDisconnected(1);
    now += 30_000; // the grace period passes on the fake clock as well

    await wait(GRACE_MS + 100);

    expect(sessions.saved).toHaveLength(1);
    expect(sessions.saved[0].activeDurationSec).toBe(20 * 60); // offline time not counted (R4)
    expect(sessions.saved[0].pointsEarned).toBe(100); // FR-8: 20 min x 5
    expect(users.users.get(1)!.points).toBe(100);
    expect(room.getRoomState().seats[2].occupant).toBeNull();
    expect(room.isInRoom(1)).toBe(false);

    // Coming back later: the timer is idle and a new session can start.
    const { timer } = await connectAs(1, 'alice');
    expect(timer.state).toBe('IDLE');
    expect(timer.activeDurationSec).toBe(0);
  });

  test('no reconnection with an idle timer: nothing is saved, only the seat is freed', async () => {
    const { socket: alice } = await connectAs(1, 'alice');
    await emitAck(alice, 'library:join');
    await emitAck(alice, 'seat:take', { seatId: 5 });

    alice.disconnect();
    await untilDisconnected(1);
    await wait(GRACE_MS + 100);

    expect(sessions.saved).toHaveLength(0);
    expect(room.getRoomState().seats[4].occupant).toBeNull();
  });

  test('timer:finish works as before after the refactoring (session:result, freed seat)', async () => {
    const alice = await seatedAndStudying(1, 'alice', 3);
    now += 30 * 60_000;
    const result = new Promise<any>((res) => alice.once('session:result', res));
    await emitAck(alice, 'timer:finish');

    expect((await result).earnedPoints).toBe(150);
    expect(room.getRoomState().seats[2].occupant).toBeNull();
  });
});
