// Note under the result of a finished study session (FR-8, AT-4 step 2, issue I-AT4-1).

/** Active minutes needed to earn points (FR-8; StandardPointStrategy on the server). */
export const MIN_ACTIVE_MINUTES_FOR_POINTS = 15;

/**
 * The note shown with the session result, or null when none is needed.
 * A session under 15 active minutes earns 0 points; the user is told why,
 * so that "+0 pts" is not read as an error. The server still decides the points.
 */
export function resultNote(result: { earnedPoints: number; activeDurationSec: number }): string | null {
  if (result.earnedPoints === 0 && result.activeDurationSec < MIN_ACTIVE_MINUTES_FOR_POINTS * 60) {
    return `At least ${MIN_ACTIVE_MINUTES_FOR_POINTS} active minutes are needed to earn points.`;
  }
  return null;
}
