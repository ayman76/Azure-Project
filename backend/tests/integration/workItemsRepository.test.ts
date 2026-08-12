import { describe, expect, it, vi } from "vitest";
import { AzureDevOpsClient } from "../../src/clients/azureDevOpsClient.js";
import { getWorkItemsByIds, queryWorkItemIdsForIteration } from "../../src/repositories/workItemsRepository.js";
import { DEFAULT_DASHBOARD_CONFIG } from "../../src/config/dashboardConfig.js";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function buildClient(fetchImpl: ReturnType<typeof vi.fn>) {
  return new AzureDevOpsClient({ organization: "org", project: "proj", personalAccessToken: "pat", fetchImpl });
}

describe("queryWorkItemIdsForIteration", () => {
  it("sends a WIQL query filtered by the explicit iteration path", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ workItems: [{ id: 1 }, { id: 2 }] }));
    const client = buildClient(fetchImpl);

    const ids = await queryWorkItemIdsForIteration(client, "Team A", "Proj\\Sprint 1");

    expect(ids).toEqual([1, 2]);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toContain("/proj/Team%20A/_apis/wit/wiql");
    const body = JSON.parse(init.body as string);
    expect(body.query).toContain("[System.IterationPath] = 'Proj\\Sprint 1'");
  });
});

describe("getWorkItemsByIds", () => {
  it("chunks requests into batches of 200 ids", async () => {
    const fetchImpl = vi.fn().mockImplementation(() => Promise.resolve(jsonResponse({ value: [] })));
    const client = buildClient(fetchImpl);
    const ids = Array.from({ length: 250 }, (_, i) => i + 1);

    await getWorkItemsByIds(client, ids, "Team A", DEFAULT_DASHBOARD_CONFIG.stateCategoryMap);

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const firstBody = JSON.parse(fetchImpl.mock.calls[0][1].body as string);
    const secondBody = JSON.parse(fetchImpl.mock.calls[1][1].body as string);
    expect(firstBody.ids).toHaveLength(200);
    expect(secondBody.ids).toHaveLength(50);
  });

  it("maps raw Azure DevOps fields onto the WorkItem model, treating missing story points as absent", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        value: [
          {
            id: 42,
            fields: {
              "System.Title": "Fix login bug",
              "System.WorkItemType": "Bug",
              "System.State": "Done",
              "System.AssignedTo": { displayName: "Jane Doe" },
              "System.AreaPath": "Proj\\Team A",
              "System.IterationPath": "Proj\\Sprint 1",
              "System.Tags": "business-achievement; customer-impact",
              "System.CreatedDate": "2026-08-01T00:00:00Z",
              "System.ChangedDate": "2026-08-10T00:00:00Z"
            }
          }
        ]
      })
    );
    const client = buildClient(fetchImpl);

    const [item] = await getWorkItemsByIds(client, [42], "Team A", DEFAULT_DASHBOARD_CONFIG.stateCategoryMap);

    expect(item.title).toBe("Fix login bug");
    expect(item.stateCategory).toBe("completed");
    expect(item.assignedTo).toBe("Jane Doe");
    expect(item.tags).toEqual(["business-achievement", "customer-impact"]);
    expect(item.storyPoints).toBeNull();
  });
});
