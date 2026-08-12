import type { AzureDevOpsClient } from "../clients/azureDevOpsClient.js";
import type { Team } from "../models/types.js";

interface WebApiTeamResponse {
  value: Array<{ id: string; name: string }>;
}

export async function listTeams(client: AzureDevOpsClient): Promise<Team[]> {
  const response = await client.getProject<WebApiTeamResponse>("/_apis/teams");
  return response.value.map((team) => ({ id: team.id, name: team.name }));
}
