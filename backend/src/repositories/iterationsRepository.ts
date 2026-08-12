import type { AzureDevOpsClient } from "../clients/azureDevOpsClient.js";
import type { Sprint } from "../models/types.js";

interface TeamSettingsIterationsResponse {
  value: Array<{
    id: string;
    name: string;
    path: string;
    attributes: { startDate: string | null; finishDate: string | null };
  }>;
}

export async function getCurrentIteration(client: AzureDevOpsClient, teamName: string): Promise<Sprint | null> {
  const response = await client.getTeam<TeamSettingsIterationsResponse>(
    teamName,
    "/_apis/work/teamsettings/iterations",
    { $timeframe: "current" }
  );

  const iteration = response.value[0];
  if (!iteration) return null;

  return {
    id: iteration.id,
    name: iteration.name,
    path: iteration.path,
    startDate: iteration.attributes.startDate,
    finishDate: iteration.attributes.finishDate
  };
}
