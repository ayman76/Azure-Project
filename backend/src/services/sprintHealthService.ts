import type { Sprint, SprintHealthResult } from "../models/types.js";
import { elapsedPercent } from "../utils/dateHelpers.js";

export interface SprintHealthThresholds {
  yellow: number;
  red: number;
}

/**
 * Health compares completion% against how much of the sprint's calendar time has elapsed —
 * a sprint can be "72% done" and still be behind if 90% of the time is gone.
 * ON_TRACK: completion% >= elapsed% - yellow gap (includes ahead-of-schedule sprints).
 * AT_RISK:  completion% >= elapsed% - red gap.
 * BEHIND:   otherwise.
 * UNKNOWN:  no sprint, or sprint is missing start/finish dates.
 */
export function calculateSprintHealth(
  sprint: Sprint | null,
  completionPercent: number,
  thresholds: SprintHealthThresholds,
  now: Date = new Date()
): SprintHealthResult {
  if (!sprint) {
    return { health: "UNKNOWN", elapsedPercent: null, completionPercent };
  }

  const elapsed = elapsedPercent(sprint.startDate, sprint.finishDate, now);
  if (elapsed === null) {
    return { health: "UNKNOWN", elapsedPercent: null, completionPercent };
  }

  const gap = elapsed - completionPercent;
  const health = gap <= thresholds.yellow ? "ON_TRACK" : gap <= thresholds.red ? "AT_RISK" : "BEHIND";

  return { health, elapsedPercent: elapsed, completionPercent };
}
