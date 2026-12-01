import { describe, expect, test } from 'vitest';
import { maxReconnectionWaitMs, RECONNECTION_OPTIONS } from './reconnection';

describe('reconnection settings (FR-15, NFR-2)', () => {
  test('the client reconnects automatically and never gives up', () => {
    expect(RECONNECTION_OPTIONS.reconnection).toBe(true);
    expect(RECONNECTION_OPTIONS.reconnectionAttempts).toBe(Infinity);
  });

  test('exponential backoff starts at 1 s and grows up to 5 s', () => {
    expect(RECONNECTION_OPTIONS.reconnectionDelay).toBe(1000);
    expect(RECONNECTION_OPTIONS.reconnectionDelayMax).toBe(5000);
  });

  test('the longest wait (7.5 s) stays inside the 30 s grace period of the server (NFR-2)', () => {
    expect(maxReconnectionWaitMs()).toBe(7500);
    expect(maxReconnectionWaitMs()).toBeLessThan(30_000);
  });
});
