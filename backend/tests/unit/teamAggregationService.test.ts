import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../src/repositories/iterationsRepository.js", () => ({
  getCurrentIteration: vi.fn()
}));
vi.mock("../../src/repositories/workItemsRepository.js", () => ({
  getWorkItemsForIteration: vi.fn()
}));

import { getCurrentIteration } from "../../src/repositories/iterationsRepository.js";
import { getWorkItemsForIteration } from "../../src/repositories/workItemsRepository.js";
import { loadAllTeamsDashboardData, loadTeamDashboardData } from "../../src/services/teamAggregationService.js";
import { DEFAULT_DASHBOARD_CONFIG } from "../../src/config/dashboardConfig.js";
import type { AzureDevOpsClient } from "../../src/clients/azureDevOpsClient.js";
import type { Sprint, Team, WorkItem } from "../../src/models/types.js";

const fakeClient = {} as AzureDevOpsClient;

const sprint: Sprint = {
  id: "1",
  name: "Sprint 1",
  path: "Proj\\Sprint 1",
  startDate: "2026-08-01T00:00:00Z",
  finishDate: "2026-08-15T00:00:00Z"
};

function makeWorkItem(overrides: Partial<WorkItem>): WorkItem {
  return {
    id: 1,
    title: "Item",
    workItemType: "Task",
    state: "Active",
    stateCategory: "inProgress",
    assignedTo: null,
    areaPath: "Proj",
    iterationPath: sprint.path,
    team: "Team A",
    storyPoints: null,
    priority: null,
    tags: [],
    createdDate: "2026-08-01T00:00:00Z",
    changedDate: "2026-08-01T00:00:00Z",
    ...overrides
  };
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("loadTeamDashboardData", () => {
  it("returns an ok result with an empty sprint when the team has no active iteration", async () => {
    vi.mocked(getCurrentIteration).mockResolvedValue(null);
    const team: Team = { id: "t1", name: "Team A" };

    const result = await loadTeamDashboardData(fakeClient, team, DEFAULT_DASHBOARD_CONFIG);

    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.data.sprint).toBeNull();
      expect(result.data.progress.total).toBe(0);
    }
    expect(getWorkItemsForIteration).not.toHaveBeenCalled();
  });

  it("returns an ok result with zeroed progress for an empty sprint", async () => {
    vi.mocked(getCurrentIteration).mockResolvedValue(sprint);
    vi.mocked(getWorkItemsForIteration).mockResolvedValue([]);
    const team: Team = { id: "t1", name: "Team A" };

    const result = await loadTeamDashboardData(fakeClient, team, DEFAULT_DASHBOARD_CONFIG);

    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.data.progress).toEqual({ total: 0, completed: 0, inProgress: 0, notStarted: 0, completionPercent: 0 });
    }
  });

  it("returns an error result (not a throw) when the Azure DevOps call fails", async () => {
    vi.mocked(getCurrentIteration).mockRejectedValue(new Error("Azure DevOps rejected the request"));
    const team: Team = { id: "t1", name: "Team A" };

    const result = await loadTeamDashboardData(fakeClient, team, DEFAULT_DASHBOARD_CONFIG);

    expect(result.status).toBe("error");
    if (result.status === "error") {
      expect(result.error).toContain("Azure DevOps rejected the request");
    }
  });
});

describe("loadAllTeamsDashboardData", () => {
  it("isolates a single team's failure so the other teams still return data", async () => {
    const teamA: Team = { id: "t1", name: "Team A" };
    const teamB: Team = { id: "t2", name: "Team B" };

    vi.mocked(getCurrentIteration).mockImplementation(async (_client, teamName: string) => {
      if (teamName === "Team A") throw new Error("PAT invalid");
      return sprint;
    });
    vi.mocked(getWorkItemsForIteration).mockResolvedValue([makeWorkItem({ id: 1, stateCategory: "completed" })]);

    const results = await loadAllTeamsDashboardData(fakeClient, [teamA, teamB], DEFAULT_DASHBOARD_CONFIG);

    expect(results[0].status).toBe("error");
    expect(results[1].status).toBe("ok");
    if (results[1].status === "ok") {
      expect(results[1].data.progress.total).toBe(1);
    }
  });
});
