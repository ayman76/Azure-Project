import type { ProgressCounts, StoryPointProgress, WorkItem } from "../models/types.js";

export function calculateProgress(workItems: WorkItem[]): ProgressCounts {
  const total = workItems.length;
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const item of workItems) {
    if (item.stateCategory === "completed") completed += 1;
    else if (item.stateCategory === "inProgress") inProgress += 1;
    else notStarted += 1;
  }

  return {
    total,
    completed,
    inProgress,
    notStarted,
    completionPercent: total === 0 ? 0 : Math.round((completed / total) * 100)
  };
}

export function calculateStoryPointProgress(workItems: WorkItem[]): StoryPointProgress {
  const withPoints = workItems.filter((item) => typeof item.storyPoints === "number");
  const total = withPoints.reduce((sum, item) => sum + (item.storyPoints ?? 0), 0);
  const completed = withPoints
    .filter((item) => item.stateCategory === "completed")
    .reduce((sum, item) => sum + (item.storyPoints ?? 0), 0);

  return {
    completed,
    total,
    completionPercent: total === 0 ? 0 : Math.round((completed / total) * 100),
    itemsWithStoryPoints: withPoints.length,
    itemsWithoutStoryPoints: workItems.length - withPoints.length
  };
}
