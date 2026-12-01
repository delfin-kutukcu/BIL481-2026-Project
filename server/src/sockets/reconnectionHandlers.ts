import type { Server, Socket } from 'socket.io';
import { ReconnectionManager } from './ReconnectionManager';
import { SocketUser } from './socketAuth';

/**
 * Reports every authenticated socket to the ReconnectionManager (FR-15).
 *
 * Must be registered BEFORE the other socket handlers (see app.ts): Socket.io
 * runs the `disconnect` listeners of a socket in the order they were added, so
 * the open-socket count is already updated when libraryHandlers asks
 * `presence.isConnected(userId)` in its own `disconnect` listener.
 */
export function registerReconnectionHandlers(io: Server, presence: ReconnectionManager): void {
  io.on('connection', (socket: Socket) => {
    const { user } = socket.data as SocketUser;
    presence.socketConnected(user.userId);
    socket.on('disconnect', () => presence.socketDisconnected(user.userId));
  });
}
