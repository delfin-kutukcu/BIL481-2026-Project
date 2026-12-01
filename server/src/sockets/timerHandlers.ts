import type { Server, Socket } from 'socket.io';
import { SessionRepository } from '../db/SessionRepository';
import { UserRepository } from '../db/UserRepository';
import { LibraryRoom } from '../library/LibraryRoom';
import { AvatarStatus } from '../library/RoomState';
import { User } from '../models/User';
import { PointService } from '../points/PointService';
import { StudyTimer } from '../timer/StudyTimer';
import { TimerSnapshot } from '../timer/TimerState';
import { ReconnectionManager } from './ReconnectionManager';
import { SocketUser } from './socketAuth';

export interface TimerHandlerDeps {
  room: LibraryRoom;
  users: UserRepository;
  sessions: SessionRepository;
  pointService?: PointService;
  nowMs?: () => number;
  /** FR-15: when given, a session left running by a user who does not come back is finished and saved. */
  presence?: ReconnectionManager;
  /** Writes one line when a session is finished after a dropped connection (default: console.log). */
  log?: (line: string) => void;
}

/** session:result payload (PointResult plus the stored values). */
export interface SessionResultPayload {
  earnedPoints: number;
  newBalance: number;
  newTier: number;
  tierUnlocked: boolean;
  lifetimePoints: number;
  activeDurationSec: number;
  pausedCount: number;
}

type FinishOutcome =
  | { ok: true; snapshot: TimerSnapshot; result: SessionResultPayload }
  | { ok: false; error: 'TIMER_IDLE' | 'SAVE_FAILED' };

type TimerAck = (res: { ok: true; timer: TimerSnapshot } | { ok: false; error: string }) => void;

function statusForTimer(state: TimerSnapshot['state']): AvatarStatus {
  if (state === 'RUNNING') return 'STUDYING';
  if (state === 'PAUSED') return 'IDLE (PAUSED)';
  return 'AVAILABLE';
}

/**
 * Use Case 2 WebSocket olayları (FR-6, FR-7, FR-8, FR-15, FR-16, AC-2.8, Design Document 2.3 & 3.2):
 *   client -> server: timer:start, timer:pause, timer:resume, timer:autoPause, timer:finish
 *   server -> client: timer:state, session:result ve room:state
 */
export function registerTimerHandlers(io: Server, deps: TimerHandlerDeps): Map<number, StudyTimer> {
  const timers = new Map<number, StudyTimer>();
  const pointService = deps.pointService ?? new PointService();
  const log = deps.log ?? ((line: string) => console.log(line));

  const getOrCreateTimer = (userId: number): StudyTimer => {
    let timer = timers.get(userId);
    if (!timer) {
      timer = new StudyTimer(userId, deps.nowMs);
      timers.set(userId, timer);
    }
    return timer;
  };

  /**
   * Finishes the user's timer, awards the points (UC4, FR-8), saves the session (FR-16)
   * and frees the seat (Design 3.2 step 6, AC-2.8). Used by `timer:finish` and, with
   * `atMs` = moment of the disconnect, by the end of the grace period (FR-15, decision A).
   */
  const finishAndSave = async (userId: number, atMs?: number): Promise<FinishOutcome> => {
    const timer = getOrCreateTimer(userId);
    const session = timer.finishTimer(atMs);
    if (!session) {
      return { ok: false, error: 'TIMER_IDLE' };
    }
    try {
      const record = await deps.users.findById(userId);
      const domainUser = new User(userId, record?.points ?? 0, record?.lifetimePoints ?? 0);
      const earnedToday = await deps.sessions.pointsEarnedToday(userId);
      const pointResult = pointService.awardPoints(domainUser, session, earnedToday);
      const saved = await deps.sessions.saveFinishedSession(session);
      pointResult.newBalance = saved.points;

      // Design Document 3.2 step 6 & AC-2.8: oturum bitince koltuğu boşalt ve durumu AVAILABLE yap
      deps.room.releaseSeat(userId);
      return {
        ok: true,
        snapshot: timer.getSnapshot(),
        result: {
          ...pointResult,
          lifetimePoints: saved.lifetimePoints,
          activeDurationSec: session.activeDurationSec,
          pausedCount: session.pausedCount,
        },
      };
    } catch (err) {
      console.error('Failed to finish study session:', err);
      return { ok: false, error: 'SAVE_FAILED' };
    }
  };

  // FR-15 (decision A): nobody came back within the grace period. A running or paused
  // session is finished at the moment of the disconnect, so the offline time is not counted.
  deps.presence?.onGraceExpired((userId, disconnectedAtMs) => {
    void finishAndSave(userId, disconnectedAtMs).then((outcome) => {
      if (outcome.ok) {
        log(
          `[timer] session of user=${userId} finished after a dropped connection: ` +
            `${outcome.result.activeDurationSec} s, +${outcome.result.earnedPoints} points`,
        );
      }
    });
  });

  io.on('connection', (socket: Socket) => {
    const { user } = socket.data as SocketUser;
    const timer = getOrCreateTimer(user.userId);

    // Bağlantı kurulduğunda veya yeniden bağlanıldığında mevcut sayaç durumunu gönder (FR-15)
    socket.emit('timer:state', timer.getSnapshot());

    const isSeated = (): boolean => {
      const state = deps.room.getRoomState();
      return state.users.some((u) => u.userId === user.userId && u.seatId !== null);
    };

    const syncState = (ack?: TimerAck): void => {
      const snapshot = timer.getSnapshot();
      deps.room.setStatus(user.userId, statusForTimer(snapshot.state));
      socket.emit('timer:state', snapshot);
      if (typeof ack === 'function') {
        ack({ ok: true, timer: snapshot });
      }
    };

    socket.on('timer:start', (ack?: TimerAck) => {
      if (!isSeated()) {
        if (typeof ack === 'function') ack({ ok: false, error: 'NOT_SEATED' });
        return;
      }
      timer.startTimer();
      syncState(ack);
    });

    socket.on('timer:pause', (ack?: TimerAck) => {
      timer.pauseTimer();
      syncState(ack);
    });

    socket.on('timer:autoPause', (ack?: TimerAck) => {
      timer.autoPauseTimer();
      syncState(ack);
    });

    socket.on('timer:resume', (ack?: TimerAck) => {
      timer.resumeTimer();
      syncState(ack);
    });

    socket.on('timer:finish', async (ack?: TimerAck) => {
      // Before FR-15 this handler contained the whole finish-and-save code; it was moved
      // unchanged into finishAndSave() above, so that the grace period can use it too.
      const outcome = await finishAndSave(user.userId);
      if (!outcome.ok) {
        if (typeof ack === 'function') ack({ ok: false, error: outcome.error });
        return;
      }
      socket.emit('timer:state', outcome.snapshot);
      if (typeof ack === 'function') {
        ack({ ok: true, timer: outcome.snapshot });
      }
      socket.emit('session:result', outcome.result);
    });
  });

  return timers;
}