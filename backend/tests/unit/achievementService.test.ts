import { describe, expect, it } from "vitest";
import { detectAchievements, splitDeliveredAndUpcoming } from "../../src/services/achievementService.js";
import type { WorkItem } from "../../src/models/types.js";

const tags = ["business-achievement", "customer-impact"];
const categoryMap = { "customer-impact": "Customer" };

function makeItem(overrides: Partial<WorkItem>): WorkItem {
  return {
    id: 1,
    title: "Item",
    workItemType: "User Story",
    state: "Active",
    stateCategory: "inProgress",
    assignedTo: null,
    areaPath: "Proj",
    iterationPath: "Proj\\Sprint 1",
    team: "Team A",
    storyPoints: null,
    priority: null,
    tags: [],
    createdDate: "2026-01-01T00:00:00Z",
    changedDate: "2026-01-01T00:00:00Z",
    ...overrides
  };
}

describe("detectAchievements", () => {
  it("flags a completed work item tagged with an achievement tag as delivered", () => {
    const item = makeItem({ tags: ["business-achievement"], stateCategory: "completed" });
    const [achievement] = detectAchievements([item], tags, categoryMap);
    expect(achievement.delivered).toBe(true);
  });

  it("flags an incomplete tagged work item as not yet delivered", () => {
    const item = makeItem({ tags: ["business-achievement"], stateCategory: "inProgress" });
    const [achievement] = detectAchievements([item], tags, categoryMap);
    expect(achievement.delivered).toBe(false);
  });

  it("picks up a category when multiple achievement tags are present", () => {
    const item = makeItem({ tags: ["business-achievement", "customer-impact"], stateCategory: "completed" });
    const [achievement] = detectAchievements([item], tags, categoryMap);
    expect(achievement.category).toBe("Customer");
  });

  it("excludes work items with no achievement tags", () => {
    const item = makeItem({ tags: ["needs-triage"] });
    const achievements = detectAchievements([item], tags, categoryMap);
    expect(achievements).toHaveLength(0);
  });
});

describe("splitDeliveredAndUpcoming", () => {
  it("separates delivered from upcoming achievements", () => {
    const achievements = [
      { id: 1, title: "A", team: "Team A", workItemType: "Bug", state: "Done", tags: [], category: null, delivered: true },
      { id: 2, title: "B", team: "Team A", workItemType: "Bug", state: "Active", tags: [], category: null, delivered: false }
    ];
    const { delivered, upcoming } = splitDeliveredAndUpcoming(achievements);
    expect(delivered.map((a) => a.id)).toEqual([1]);
    expect(upcoming.map((a) => a.id)).toEqual([2]);
  });
});
