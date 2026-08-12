export type StateCategory = "notStarted" | "inProgress" | "completed";
export type SprintHealth = "ON_TRACK" | "AT_RISK" | "BEHIND" | "UNKNOWN";

export interface Team {
  id: string;
  name: string;
}

export interface Sprint {
  id: string;
  name: string;
  path: string;
  startDate: string | null;
  finishDate: string | null;
}

export interface WorkItem {
  id: number;
  title: string;
  workItemType: string;
  state: string;
  stateCategory: StateCategory;
  assignedTo: string | null;
  areaPath: string;
  iterationPath: string;
  team: string;
  storyPoints: number | null;
  priority: number | null;
  tags: string[];
  createdDate: string;
  changedDate: string;
}

export interface Achievement {
  id: number;
  title: string;
  team: string;
  workItemType: string;
  state: string;
  tags: string[];
  category: string | null;
  delivered: boolean;
}

export interface ProgressCounts {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  completionPercent: number;
}

export interface StoryPointProgress {
  completed: number;
  total: number;
  completionPercent: number;
  itemsWithStoryPoints: number;
  itemsWithoutStoryPoints: number;
}

export interface SprintHealthResult {
  health: SprintHealth;
  elapsedPercent: number | null;
  completionPercent: number;
}

export interface TeamSummary {
  team: Team;
  status: "ok" | "error";
  error?: string;
  sprint: Sprint | null;
  progress: ProgressCounts | null;
  storyPoints: StoryPointProgress | null;
  health: SprintHealthResult | null;
  achievementsCount: number;
}

export interface DashboardSummary {
  generatedAt: string;
  teamsCount: number;
  activeSprintsCount: number;
  totalWorkItems: number;
  completedWorkItems: number;
  overallCompletionPercent: number;
  completedStoryPoints: number;
  totalStoryPoints: number;
  businessAchievementsCount: number;
  teams: TeamSummary[];
  achievements: {
    delivered: Achievement[];
    upcoming: Achievement[];
  };
}

export interface TeamWorkItemsResponse {
  team: Team;
  sprint: Sprint | null;
  workItems: WorkItem[];
}
