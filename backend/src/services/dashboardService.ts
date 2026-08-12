import type { DashboardSummary, TeamResult } from "../models/types.js";
import { splitDeliveredAndUpcoming } from "./achievementService.js";

export function buildDashboardSummary(teamResults: TeamResult[], now: Date = new Date()): DashboardSummary {
  const okResults = teamResults.filter((r): r is TeamResult & { status: "ok" } => r.status === "ok");

  const totalWorkItems = okResults.reduce((sum, r) => sum + r.data.progress.total, 0);
  const completedWorkItems = okResults.reduce((sum, r) => sum + r.data.progress.completed, 0);
  const completedStoryPoints = okResults.reduce((sum, r) => sum + r.data.storyPoints.completed, 0);
  const totalStoryPoints = okResults.reduce((sum, r) => sum + r.data.storyPoints.total, 0);
  const activeSprintsCount = okResults.filter((r) => r.data.sprint !== null).length;

  const allAchievements = okResults.flatMap((r) => r.data.achievements);
  const { delivered, upcoming } = splitDeliveredAndUpcoming(allAchievements);

  return {
    generatedAt: now.toISOString(),
    teamsCount: teamResults.length,
    activeSprintsCount,
    totalWorkItems,
    completedWorkItems,
    overallCompletionPercent: totalWorkItems === 0 ? 0 : Math.round((completedWorkItems / totalWorkItems) * 100),
    completedStoryPoints,
    totalStoryPoints,
    businessAchievementsCount: delivered.length,
    teams: teamResults.map((r) => ({
      team: r.team,
      status: r.status,
      error: r.status === "error" ? r.error : undefined,
      sprint: r.status === "ok" ? r.data.sprint : null,
      progress: r.status === "ok" ? r.data.progress : null,
      storyPoints: r.status === "ok" ? r.data.storyPoints : null,
      health: r.status === "ok" ? r.data.health : null,
      achievementsCount: r.status === "ok" ? r.data.achievements.length : 0
    })),
    achievements: { delivered, upcoming }
  };
}
