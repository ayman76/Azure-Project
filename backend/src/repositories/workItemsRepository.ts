import type { AzureDevOpsClient } from "../clients/azureDevOpsClient.js";
import type { StateCategory, WorkItem } from "../models/types.js";

const BATCH_CHUNK_SIZE = 200;

const FIELDS = [
  "System.Id",
  "System.Title",
  "System.WorkItemType",
  "System.State",
  "System.AssignedTo",
  "System.AreaPath",
  "System.IterationPath",
  "System.Tags",
  "System.CreatedDate",
  "System.ChangedDate",
  "Microsoft.VSTS.Common.Priority",
  "Microsoft.VSTS.Scheduling.StoryPoints"
];

interface WiqlResponse {
  workItems: Array<{ id: number }>;
}

interface WorkItemsBatchResponse {
  value: Array<{
    id: number;
    fields: Record<string, unknown>;
  }>;
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}

export async function queryWorkItemIdsForIteration(
  client: AzureDevOpsClient,
  teamName: string,
  iterationPath: string
): Promise<number[]> {
  const wiql = `SELECT [System.Id] FROM WorkItems WHERE [System.IterationPath] = '${iterationPath.replace(/'/g, "''")}'`;
  const response = await client.postTeam<WiqlResponse>(teamName, "/_apis/wit/wiql", { query: wiql });
  return response.workItems.map((item) => item.id);
}

function toWorkItem(
  raw: { id: number; fields: Record<string, unknown> },
  teamName: string,
  stateCategoryMap: Record<string, StateCategory>
): WorkItem {
  const fields = raw.fields;
  const state = String(fields["System.State"] ?? "");
  const tagsRaw = fields["System.Tags"];
  const tags = typeof tagsRaw === "string" && tagsRaw.length > 0 ? tagsRaw.split(";").map((t) => t.trim()) : [];
  const assignedTo = fields["System.AssignedTo"] as { displayName?: string } | string | undefined;
  const storyPointsRaw = fields["Microsoft.VSTS.Scheduling.StoryPoints"];

  return {
    id: raw.id,
    title: String(fields["System.Title"] ?? ""),
    workItemType: String(fields["System.WorkItemType"] ?? ""),
    state,
    stateCategory: stateCategoryMap[state] ?? "notStarted",
    assignedTo:
      typeof assignedTo === "object" && assignedTo?.displayName
        ? assignedTo.displayName
        : typeof assignedTo === "string"
          ? assignedTo
          : null,
    areaPath: String(fields["System.AreaPath"] ?? ""),
    iterationPath: String(fields["System.IterationPath"] ?? ""),
    team: teamName,
    storyPoints: typeof storyPointsRaw === "number" ? storyPointsRaw : null,
    priority:
      typeof fields["Microsoft.VSTS.Common.Priority"] === "number"
        ? (fields["Microsoft.VSTS.Common.Priority"] as number)
        : null,
    tags,
    createdDate: String(fields["System.CreatedDate"] ?? ""),
    changedDate: String(fields["System.ChangedDate"] ?? "")
  };
}

export async function getWorkItemsByIds(
  client: AzureDevOpsClient,
  ids: number[],
  teamName: string,
  stateCategoryMap: Record<string, StateCategory>
): Promise<WorkItem[]> {
  if (ids.length === 0) return [];

  const batches = chunk(ids, BATCH_CHUNK_SIZE);
  const results: WorkItem[] = [];
  for (const batch of batches) {
    const response = await client.postOrg<WorkItemsBatchResponse>("/_apis/wit/workitemsbatch", {
      ids: batch,
      fields: FIELDS
    });
    results.push(...response.value.map((item) => toWorkItem(item, teamName, stateCategoryMap)));
  }
  return results;
}

export async function getWorkItemsForIteration(
  client: AzureDevOpsClient,
  teamName: string,
  iterationPath: string,
  stateCategoryMap: Record<string, StateCategory>
): Promise<WorkItem[]> {
  const ids = await queryWorkItemIdsForIteration(client, teamName, iterationPath);
  return getWorkItemsByIds(client, ids, teamName, stateCategoryMap);
}
