/**
 * Reconnection settings of the Socket.io client (FR-15, NFR-2).
 *
 * After a dropped connection the client tries again with exponential backoff:
 * the waiting time starts at 1 s and doubles after every failed attempt
 * (1 s, 2 s, 4 s, ...) up to 5 s, with ±50 % random variation so that many
 * clients do not reconnect at the same moment. It never stops trying.
 *
 * These are the Socket.io defaults; they are written out here so that the
 * FR-15 requirement ("reconnect automatically using exponential backoff") is
 * visible and traceable in the code.
 *
 * NFR-2: once the network is back, the next attempt starts at most
 * reconnectionDelayMax × (1 + randomizationFactor) = 7.5 s later, well inside
 * the 30 s limit, and the server keeps the seat and the timer for 30 s
 * (server/src/sockets/ReconnectionManager.ts).
 */
export const RECONNECTION_OPTIONS = {
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  randomizationFactor: 0.5,
} as const;

/** Longest possible wait before the next reconnection attempt, in ms. */
export function maxReconnectionWaitMs(options: typeof RECONNECTION_OPTIONS = RECONNECTION_OPTIONS): number {
  return options.reconnectionDelayMax * (1 + options.randomizationFactor);
}
