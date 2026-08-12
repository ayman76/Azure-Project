import fs from "node:fs";
import path from "node:path";
import type { StateCategory, Team } from "../models/types.js";

export interface DashboardConfig {
  businessAchievementTags: string[];
  achievementCategoryTagMap: Record<string, string>;
  stateCategoryMap: Record<string, StateCategory>;
  sprintHealthThresholds: { yellow: number; red: number };
}

export const DEFAULT_DASHBOARD_CONFIG: DashboardConfig = {
  businessAchievementTags: ["business-achievement", "business-value", "customer-impact"],
  achievementCategoryTagMap: {},
  stateCategoryMap: {
    New: "notStarted",
    "To Do": "notStarted",
    Proposed: "notStarted",
    Backlog: "notStarted",
    Approved: "notStarted",
    Active: "inProgress",
    Committed: "inProgress",
    "In Progress": "inProgress",
    Doing: "inProgress",
    Resolved: "inProgress",
    Done: "completed",
    Closed: "completed",
    Completed: "completed"
  },
  sprintHealthThresholds: { yellow: 10, red: 25 }
};

function readJsonFile<T>(filePath: string): T | null {
  const resolved = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolved)) return null;
  const raw = fs.readFileSync(resolved, "utf-8");
  return JSON.parse(raw) as T;
}

export function loadDashboardConfig(configPath?: string): DashboardConfig {
  if (!configPath) return DEFAULT_DASHBOARD_CONFIG;
  const overrides = readJsonFile<Partial<DashboardConfig>>(configPath);
  if (!overrides) return DEFAULT_DASHBOARD_CONFIG;

  return {
    businessAchievementTags: overrides.businessAchievementTags ?? DEFAULT_DASHBOARD_CONFIG.businessAchievementTags,
    achievementCategoryTagMap: {
      ...DEFAULT_DASHBOARD_CONFIG.achievementCategoryTagMap,
      ...(overrides.achievementCategoryTagMap ?? {})
    },
    stateCategoryMap: {
      ...DEFAULT_DASHBOARD_CONFIG.stateCategoryMap,
      ...(overrides.stateCategoryMap ?? {})
    },
    sprintHealthThresholds: {
      ...DEFAULT_DASHBOARD_CONFIG.sprintHealthThresholds,
      ...(overrides.sprintHealthThresholds ?? {})
    }
  };
}

export function loadTeamsConfig(configPath?: string): Team[] | null {
  if (!configPath) return null;
  const parsed = readJsonFile<{ teams: Team[] }>(configPath);
  return parsed?.teams ?? null;
}
