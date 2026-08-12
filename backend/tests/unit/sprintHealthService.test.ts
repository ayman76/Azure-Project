import { describe, expect, it } from "vitest";
import { calculateSprintHealth } from "../../src/services/sprintHealthService.js";
import type { Sprint } from "../../src/models/types.js";

const thresholds = { yellow: 10, red: 25 };
const now = new Date("2026-08-15T00:00:00Z");

function makeSprint(startDate: string, finishDate: string): Sprint {
  return { id: "1", name: "Sprint 1", path: "Proj\\Sprint 1", startDate, finishDate };
}

describe("calculateSprintHealth", () => {
  it("is ON_TRACK when completion keeps pace with elapsed time", () => {
    // 10 days elapsed of 20 (50%), 55% complete -> ahead, within yellow gap
    const sprint = makeSprint("2026-08-05T00:00:00Z", "2026-08-25T00:00:00Z");
    const result = calculateSprintHealth(sprint, 55, thresholds, now);
    expect(result.health).toBe("ON_TRACK");
    expect(result.elapsedPercent).toBe(50);
  });

  it("is ON_TRACK when the team is ahead of schedule", () => {
    const sprint = makeSprint("2026-08-05T00:00:00Z", "2026-08-25T00:00:00Z");
    const result = calculateSprintHealth(sprint, 90, thresholds, now);
    expect(result.health).toBe("ON_TRACK");
  });

  it("is AT_RISK when the gap exceeds the yellow threshold but not red", () => {
    // 50% elapsed, 30% complete -> gap 20, between yellow(10) and red(25)
    const sprint = makeSprint("2026-08-05T00:00:00Z", "2026-08-25T00:00:00Z");
    const result = calculateSprintHealth(sprint, 30, thresholds, now);
    expect(result.health).toBe("AT_RISK");
  });

  it("is BEHIND when the gap exceeds the red threshold", () => {
    // 50% elapsed, 10% complete -> gap 40
    const sprint = makeSprint("2026-08-05T00:00:00Z", "2026-08-25T00:00:00Z");
    const result = calculateSprintHealth(sprint, 10, thresholds, now);
    expect(result.health).toBe("BEHIND");
  });

  it("is UNKNOWN when there is no active sprint", () => {
    const result = calculateSprintHealth(null, 0, thresholds, now);
    expect(result.health).toBe("UNKNOWN");
    expect(result.elapsedPercent).toBeNull();
  });

  it("is UNKNOWN when the sprint has no start/finish dates", () => {
    const sprint: Sprint = { id: "1", name: "Sprint 1", path: "Proj\\Sprint 1", startDate: null, finishDate: null };
    const result = calculateSprintHealth(sprint, 50, thresholds, now);
    expect(result.health).toBe("UNKNOWN");
  });
});
