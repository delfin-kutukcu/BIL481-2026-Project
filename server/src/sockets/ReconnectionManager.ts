/**
 * Grace period for dropped connections (FR-15, NFR-2, Delta Design: reconnection).
 *
 * The manager counts the open sockets of every user. When the LAST socket of a
 * user closes, it does not treat this as leaving at once: it waits for the grace
 * period (30 s, the reconnection limit of NFR-2).
 *
 *   - The user connects again within the grace period: the timer is cancelled and
 *     nothing is lost (seat, status, and study timer stay as they were).
 *   - The grace period ends: every registered handler is called with the user id
 *     and the moment of the disconnect. The application then finishes the study
 *     session at that moment (decision A: the offline time is not counted, risk R4)
 *     and frees the seat.
 *
 * Closing one of two open tabs is not a disconnect, because another socket of the
 * same user is still open.
 */
export const GRACE_PERIOD_MS = 30_000;

export type GraceExpiredHandler = (userId: number, disconnectedAtMs: number) => void;

interface PendingGrace {
  timer: ReturnType<typeof setTimeout>;
  disconnectedAtMs: number;
}

export class ReconnectionManager {
  /** userId -> number of open sockets. */
  private readonly liveSockets = new Map<number, number>();
  /** Users whose last socket closed and whose grace period is running. */
  private readonly pending = new Map<number, PendingGrace>();
  private readonly handlers: GraceExpiredHandler[] = [];

  constructor(
    private readonly graceMs: number = GRACE_PERIOD_MS,
    private readonly nowMs: () => number = () => Date.now(),
  ) {}

  /**
   * A socket of the user is connected. Returns true if this connection ended a
   * running grace period, that is, if it is a reconnection.
   */
  socketConnected(userId: number): boolean {
    this.liveSockets.set(userId, (this.liveSockets.get(userId) ?? 0) + 1);
    const grace = this.pending.get(userId);
    if (!grace) {
      return false;
    }
    clearTimeout(grace.timer);
    this.pending.delete(userId);
    return true;
  }

  /** A socket of the user is closed. The grace period starts when it was the last one. */
  socketDisconnected(userId: number): void {
    const remaining = (this.liveSockets.get(userId) ?? 0) - 1;
    if (remaining > 0) {
      this.liveSockets.set(userId, remaining);
      return;
    }
    this.liveSockets.delete(userId);
    if (this.pending.has(userId)) {
      return;
    }
    const disconnectedAtMs = this.nowMs();
    const timer = setTimeout(() => this.expire(userId), this.graceMs);
    // A waiting grace period must not keep the Node.js process (or Jest) alive.
    timer.unref?.();
    this.pending.set(userId, { timer, disconnectedAtMs });
  }

  /** True while the user has at least one open socket. */
  isConnected(userId: number): boolean {
    return (this.liveSockets.get(userId) ?? 0) > 0;
  }

  isInGracePeriod(userId: number): boolean {
    return this.pending.has(userId);
  }

  onGraceExpired(handler: GraceExpiredHandler): void {
    this.handlers.push(handler);
  }

  /** Cancels every running grace period (server shutdown, tests). */
  close(): void {
    for (const grace of this.pending.values()) {
      clearTimeout(grace.timer);
    }
    this.pending.clear();
  }

  private expire(userId: number): void {
    const grace = this.pending.get(userId);
    if (!grace) {
      return;
    }
    this.pending.delete(userId);
    for (const handler of this.handlers) {
      handler(userId, grace.disconnectedAtMs);
    }
  }
}
