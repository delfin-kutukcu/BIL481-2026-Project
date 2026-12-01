import { GRACE_PERIOD_MS, ReconnectionManager } from '../../src/sockets/ReconnectionManager';

/**
 * FR-15 / NFR-2: grace period of 30 s after the last socket of a user closes.
 * Jest fake timers replace setTimeout and Date.now, so no test waits 30 s.
 */
describe('ReconnectionManager (FR-15, NFR-2)', () => {
  let manager: ReconnectionManager;
  let expired: Array<{ userId: number; disconnectedAtMs: number }>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-02T10:00:00Z'));
    manager = new ReconnectionManager();
    expired = [];
    manager.onGraceExpired((userId, disconnectedAtMs) => expired.push({ userId, disconnectedAtMs }));
  });

  afterEach(() => {
    manager.close();
    jest.useRealTimers();
  });

  test('the grace period is 30 seconds (NFR-2 reconnection limit)', () => {
    expect(GRACE_PERIOD_MS).toBe(30_000);
  });

  test('the last socket closes: after 30 s the handler gets the user and the moment of the disconnect', () => {
    const disconnectedAt = Date.now();
    manager.socketConnected(1);
    manager.socketDisconnected(1);

    expect(manager.isInGracePeriod(1)).toBe(true);
    jest.advanceTimersByTime(GRACE_PERIOD_MS - 1);
    expect(expired).toEqual([]);

    jest.advanceTimersByTime(1);
    expect(expired).toEqual([{ userId: 1, disconnectedAtMs: disconnectedAt }]);
    expect(manager.isInGracePeriod(1)).toBe(false);
  });

  test('reconnecting within the grace period cancels it and counts as a reconnection', () => {
    manager.socketConnected(1);
    manager.socketDisconnected(1);
    jest.advanceTimersByTime(10_000);

    expect(manager.socketConnected(1)).toBe(true);
    jest.advanceTimersByTime(GRACE_PERIOD_MS);
    expect(expired).toEqual([]);
  });

  test('a first connection is not a reconnection', () => {
    expect(manager.socketConnected(1)).toBe(false);
  });

  test('closing one of two tabs does not start the grace period', () => {
    manager.socketConnected(1);
    manager.socketConnected(1);
    manager.socketDisconnected(1);

    expect(manager.isInGracePeriod(1)).toBe(false);
    jest.advanceTimersByTime(GRACE_PERIOD_MS);
    expect(expired).toEqual([]);

    manager.socketDisconnected(1);
    expect(manager.isInGracePeriod(1)).toBe(true);
  });

  test('a connection after the grace period ended is a new connection, not a reconnection', () => {
    manager.socketConnected(1);
    manager.socketDisconnected(1);
    jest.advanceTimersByTime(GRACE_PERIOD_MS);

    expect(expired).toHaveLength(1);
    expect(manager.socketConnected(1)).toBe(false);
  });

  test('grace periods of different users are independent', () => {
    manager.socketConnected(1);
    manager.socketConnected(2);
    manager.socketDisconnected(1);
    jest.advanceTimersByTime(20_000);
    manager.socketDisconnected(2);
    jest.advanceTimersByTime(10_000);

    expect(expired.map((e) => e.userId)).toEqual([1]);
    jest.advanceTimersByTime(20_000);
    expect(expired.map((e) => e.userId)).toEqual([1, 2]);
  });

  test('an extra disconnect without a connection does not break the count', () => {
    manager.socketDisconnected(1);
    manager.socketDisconnected(1);
    expect(manager.socketConnected(1)).toBe(true);
    manager.socketDisconnected(1);
    jest.advanceTimersByTime(GRACE_PERIOD_MS);
    expect(expired).toHaveLength(1);
  });

  test('close() cancels every running grace period', () => {
    manager.socketConnected(1);
    manager.socketDisconnected(1);
    manager.close();
    jest.advanceTimersByTime(GRACE_PERIOD_MS);
    expect(expired).toEqual([]);
  });
});
