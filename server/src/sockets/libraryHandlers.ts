import type { Server, Socket } from 'socket.io';
import { LibraryRoom } from '../library/LibraryRoom';
import { RoomResult } from '../library/RoomState';
import { UserClient } from '../library/UserClient';
import { ReconnectionManager } from './ReconnectionManager';
import { SocketUser } from './socketAuth';

/** Optional acknowledgement callback of a client request. */
type Ack = (result: RoomResult) => void;

/**
 * Library events of Design Document 2.3 (UC1, FR-3, FR-4):
 *   client -> server: `library:join`, `library:leave`, `seat:take` { seatId }
 *   server -> client: `room:state` (through UserClient, the observer)
 * A rejected `seat:take` changes nothing and is answered only to the sender,
 * through the acknowledgement: { ok: false, error: 'SEAT_OCCUPIED' } (AC-1.4).
 * The sockets must already be authenticated by socketAuth (NFR-3).
 * With `presence` (FR-15), a dropped connection keeps the seat during the grace period.
 */
export function registerLibraryHandlers(io: Server, room: LibraryRoom, presence?: ReconnectionManager): void {
  io.on('connection', (socket: Socket) => {
    const { user } = socket.data as SocketUser;
    const client = new UserClient(user.userId, socket);

    socket.on('library:join', (ack?: Ack) => {
      room.joinRoom({ userId: user.userId, username: user.username }, client);
      reply(ack, { ok: true });
    });

    socket.on('seat:take', (payload: { seatId?: unknown } | undefined, ack?: Ack) => {
      if (!room.isAttached(client)) {
        reply(ack, { ok: false, error: 'NOT_IN_LIBRARY' });
        return;
      }
      reply(ack, room.takeSeat(user.userId, Number(payload?.seatId)));
    });

    socket.on('library:leave', (ack?: Ack) => {
      if (room.isAttached(client)) {
        room.leaveRoom(user.userId);
      }
      reply(ack, { ok: true });
    });

    // Sprint 1 (AC-1.8, before FR-15): closing the connection counted as leaving at once.
    // socket.on('disconnect', () => {
    //   if (room.isAttached(client)) {
    //     room.leaveRoom(user.userId);
    //   }
    // });

    // FR-15 (updated AC-1.8): a dropped connection keeps the seat and the status.
    //   - Another socket of the user is still open (one of two tabs closed): leave as before.
    //   - It was the last socket: only the observer is detached; the seat stays taken during
    //     the grace period of ReconnectionManager. A new `library:join` within 30 s attaches
    //     the new connection to the same seat; after 30 s app.ts finishes the session and
    //     calls leaveRoom.
    // Without a ReconnectionManager (unit tests of Sprint 1) the old behavior is kept.
    socket.on('disconnect', () => {
      if (!room.isAttached(client)) {
        return;
      }
      if (!presence || presence.isConnected(user.userId)) {
        room.leaveRoom(user.userId);
      } else {
        room.detach(user.userId);
      }
    });
  });
}

function reply(ack: Ack | undefined, result: RoomResult): void {
  if (typeof ack === 'function') {
    ack(result);
  }
}
