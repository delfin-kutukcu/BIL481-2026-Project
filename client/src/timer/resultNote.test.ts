import { describe, expect, it } from 'vitest';
import { resultNote } from './resultNote';

// AT-4 steps 1 to 3 (Acceptance Tests 4.4) and issue I-AT4-1 of the Test Results Report.
describe('session result note (FR-8)', () => {
  it('explains +0 points for a session under 15 active minutes (14:30, AT-4 step 2)', () => {
    expect(resultNote({ earnedPoints: 0, activeDurationSec: 870 })).toBe('At least 15 active minutes are needed to earn points.');
  });

  it('shows no note when points were earned (15:30 and 30:35, AT-4 steps 1 and 3)', () => {
    expect(resultNote({ earnedPoints: 75, activeDurationSec: 930 })).toBeNull();
    expect(resultNote({ earnedPoints: 150, activeDurationSec: 1835 })).toBeNull();
  });

  it('shows no note for 0 points after 15 minutes or more (another rule, for example a daily cap)', () => {
    expect(resultNote({ earnedPoints: 0, activeDurationSec: 900 })).toBeNull();
  });
});
