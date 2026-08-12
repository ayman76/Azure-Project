import { describe, expect, it } from "vitest";
import { calculateProgress, calculateStoryPointProgress } from "../../src/services/sprintProgressService.js";
import type { WorkItem } from "../../src/models/types.js";

function makeItem(overrides: Partial<WorkItem>): WorkItem {
  return {
    id: 1,
    title: "Item",
    workItemType: "Task",
    state: "New",
    stateCategory: "notStarted",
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

describe("calculateProgress", () => {
  it("returns 100% when all items are completed", () => {
    const items = [
      makeItem({ id: 1, stateCategory: "completed" }),
      makeItem({ id: 2, stateCategory: "completed" })
    ];
    const result = calculateProgress(items);
    expect(result).toEqual({ total: 2, completed: 2, inProgress: 0, notStarted: 0, completionPercent: 100 });
  });

  it("returns 0% when no items are completed", () => {
    const items = [
      makeItem({ id: 1, stateCategory: "notStarted" }),
      makeItem({ id: 2, stateCategory: "inProgress" })
    ];
    const result = calculateProgress(items);
    expect(result).toEqual({ total: 2, completed: 0, inProgress: 1, notStarted: 1, completionPercent: 0 });
  });

  it("handles a mix of states", () => {
    const items = [
      makeItem({ id: 1, stateCategory: "completed" }),
      makeItem({ id: 2, stateCategory: "inProgress" }),
      makeItem({ id: 3, stateCategory: "notStarted" }),
      makeItem({ id: 4, stateCategory: "notStarted" })
    ];
    const result = calculateProgress(items);
    expect(result).toEqual({ total: 4, completed: 1, inProgress: 1, notStarted: 2, completionPercent: 25 });
  });

  it("handles an empty sprint without dividing by zero", () => {
    const result = calculateProgress([]);
    expect(result).toEqual({ total: 0, completed: 0, inProgress: 0, notStarted: 0, completionPercent: 0 });
  });
});

describe("calculateStoryPointProgress", () => {
  it("sums only items that have story points and excludes items without them", () => {
    const items = [
      makeItem({ id: 1, stateCategory: "completed", storyPoints: 5 }),
      makeItem({ id: 2, stateCategory: "inProgress", storyPoints: 3 }),
      makeItem({ id: 3, stateCategory: "completed", storyPoints: null })
    ];
    const result = calculateStoryPointProgress(items);
    expect(result.total).toBe(8);
    expect(result.completed).toBe(5);
    expect(result.itemsWithStoryPoints).toBe(2);
    expect(result.itemsWithoutStoryPoints).toBe(1);
    expect(result.completionPercent).toBe(63);
  });

  it("returns 0% (not NaN) when no items carry story points", () => {
    const items = [makeItem({ id: 1, storyPoints: null }), makeItem({ id: 2, storyPoints: null })];
    const result = calculateStoryPointProgress(items);
    expect(result).toEqual({
      completed: 0,
      total: 0,
      completionPercent: 0,
      itemsWithStoryPoints: 0,
      itemsWithoutStoryPoints: 2
    });
  });
});
