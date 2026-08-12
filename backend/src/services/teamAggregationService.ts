import type { AzureDevOpsClient } from "../clients/azureDevOpsClient.js";
import { getCurrentIteration } from "../repositories/iterationsRepository.js";
import { getWorkItemsForIteration } from "../repositories/workItemsRepository.js";
import type { DashboardConfig } from "../config/dashboardConfig.js";
import { calculateProgress, calculateStoryPointProgress } from "./sprintProgressService.js";
import { calculateSprintHealth } from "./sprintHealthService.js";
import { detectAchievements } from "./achievementService.js";
import { logger } from "../utils/logger.js";
import type { Team, TeamDashboardData, TeamResult } from "../models/types.js";

export async function loadTeamDashboardData(
  client: AzureDevOpsClient,
  team: Team,
  config: DashboardConfig
): Promise<TeamResult> {
  try {
    const sprint = await getCurrentIteration(client, team.name);

    if (!sprint) {
      const data: TeamDashboardData = {
        team,
        sprint: null,
        workItems: [],
        progress: calculateProgress([]),
        storyPoints: calculateStoryPointProgress([]),
        health: calculateSprintHealth(null, 0, config.sprintHealthThresholds),
        achievements: []
      };
      return { status: "ok", team, data };
    }

    const workItems = await getWorkItemsForIteration(client, team.name, sprint.path, config.stateCategoryMap);
    const progress = calculateProgress(workItems);
    const storyPoints = calculateStoryPointProgress(workItems);
    const health = calculateSprintHealth(sprint, progress.completionPercent, config.sprintHealthThresholds);
    const achievements = detectAchievements(workItems, config.businessAchievementTags, config.achievementCategoryTagMap);

    const data: TeamDashboardData = { team, sprint, workItems, progress, storyPoints, health, achievements };
    return { status: "ok", team, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error while loading team data.";
    logger.warn("Failed to load dashboard data for team", { teamId: team.id, teamName: team.name, message });
    return { status: "error", team, error: message };
  }
}

export async function loadAllTeamsDashboardData(
  client: AzureDevOpsClient,
  teams: Team[],
  config: DashboardConfig
): Promise<TeamResult[]> {
  const settled = await Promise.allSettled(teams.map((team) => loadTeamDashboardData(client, team, config)));

  return settled.map((result, index) => {
    if (result.status === "fulfilled") return result.value;
    const team = teams[index];
    const message = result.reason instanceof Error ? result.reason.message : "Unknown error while loading team data.";
    logger.warn("Unexpected rejection while loading team data", { teamId: team.id, teamName: team.name, message });
    return { status: "error", team, error: message };
  });
}
