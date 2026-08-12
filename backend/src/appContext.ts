import type { AppEnv } from "./config/env.js";
import { loadDashboardConfig, loadTeamsConfig, type DashboardConfig } from "./config/dashboardConfig.js";
import { AzureDevOpsClient } from "./clients/azureDevOpsClient.js";
import { TtlCache } from "./services/cacheService.js";
import type { Team } from "./models/types.js";

export interface AppContext {
  client: AzureDevOpsClient;
  config: DashboardConfig;
  configuredTeams: Team[] | null;
  cache: TtlCache;
  cacheTtlSeconds: number;
}

export function buildAppContext(env: AppEnv): AppContext {
  const client = new AzureDevOpsClient({
    organization: env.AZURE_DEVOPS_ORG,
    project: env.AZURE_DEVOPS_PROJECT,
    personalAccessToken: env.AZURE_DEVOPS_PAT
  });

  return {
    client,
    config: loadDashboardConfig(env.DASHBOARD_CONFIG_PATH),
    configuredTeams: loadTeamsConfig(env.TEAMS_CONFIG_PATH),
    cache: new TtlCache(env.CACHE_TTL_SECONDS),
    cacheTtlSeconds: env.CACHE_TTL_SECONDS
  };
}

export function findTeam(teams: Team[], idOrName: string): Team | undefined {
  const needle = idOrName.toLowerCase();
  return teams.find((team) => team.id.toLowerCase() === needle || team.name.toLowerCase() === needle);
}
