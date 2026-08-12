import type { Achievement, WorkItem } from "../models/types.js";

export function detectAchievements(
  workItems: WorkItem[],
  businessAchievementTags: string[],
  achievementCategoryTagMap: Record<string, string>
): Achievement[] {
  const tagSet = new Set(businessAchievementTags.map((tag) => tag.toLowerCase()));
  const categoryMap = new Map(
    Object.entries(achievementCategoryTagMap).map(([tag, category]) => [tag.toLowerCase(), category])
  );

  return workItems
    .filter((item) => item.tags.some((tag) => tagSet.has(tag.toLowerCase())))
    .map((item) => {
      const categoryTag = item.tags.find((tag) => categoryMap.has(tag.toLowerCase()));
      const category = categoryTag ? categoryMap.get(categoryTag.toLowerCase())! : null;

      return {
        id: item.id,
        title: item.title,
        team: item.team,
        workItemType: item.workItemType,
        state: item.state,
        tags: item.tags,
        category,
        delivered: item.stateCategory === "completed"
      };
    });
}

export function splitDeliveredAndUpcoming(achievements: Achievement[]): {
  delivered: Achievement[];
  upcoming: Achievement[];
} {
  return {
    delivered: achievements.filter((a) => a.delivered),
    upcoming: achievements.filter((a) => !a.delivered)
  };
}
