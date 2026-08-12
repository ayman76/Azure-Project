import type { DashboardSummary, Team, TeamWorkItemsResponse } from "../types/dashboard";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message ?? `Request to ${path} failed with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export function fetchDashboard(forceRefresh = false): Promise<DashboardSummary> {
  return request<DashboardSummary>(`/api/dashboard${forceRefresh ? "?refresh=true" : ""}`);
}

export function fetchTeams(): Promise<{ teams: Team[] }> {
  return request<{ teams: Team[] }>("/api/teams");
}

export function fetchTeamWorkItems(teamId: string): Promise<TeamWorkItemsResponse> {
  return request<TeamWorkItemsResponse>(`/api/teams/${encodeURIComponent(teamId)}/work-items`);
}

export async function triggerRefresh(): Promise<DashboardSummary> {
  const response = await fetch("/api/refresh", { method: "POST" });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message ?? `Refresh failed with status ${response.status}`);
  }
  return (await response.json()) as DashboardSummary;
}
