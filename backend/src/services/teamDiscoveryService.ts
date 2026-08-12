import type { AzureDevOpsClient } from "../clients/azureDevOpsClient.js";
import { listTeams } from "../repositories/teamsRepository.js";
import type { Team } from "../models/types.js";

export async function discoverTeams(client: AzureDevOpsClient, configuredTeams: Team[] | null): Promise<Team[]> {
  if (configuredTeams && configuredTeams.length > 0) {
    return configuredTeams;
  }
  return listTeams(client);
}
