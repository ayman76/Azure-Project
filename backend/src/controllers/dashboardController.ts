import type { Request, Response, NextFunction } from "express";
import type { AppContext } from "../appContext.js";
import { discoverTeams } from "../services/teamDiscoveryService.js";
import { loadAllTeamsDashboardData } from "../services/teamAggregationService.js";
import { buildDashboardSummary } from "../services/dashboardService.js";
import type { DashboardSummary } from "../models/types.js";

async function computeDashboard(ctx: AppContext): Promise<DashboardSummary> {
  const teams = await discoverTeams(ctx.client, ctx.configuredTeams);
  const results = await loadAllTeamsDashboardData(ctx.client, teams, ctx.config);
  return buildDashboardSummary(results);
}

export function getDashboardHandler(ctx: AppContext) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const forceRefresh = req.query.refresh === "true";
      if (forceRefresh) ctx.cache.invalidate("dashboard");
      const summary = await ctx.cache.getOrFetch("dashboard", () => computeDashboard(ctx));
      res.json(summary);
    } catch (err) {
      next(err);
    }
  };
}

export function getAchievementsHandler(ctx: AppContext) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await ctx.cache.getOrFetch("dashboard", () => computeDashboard(ctx));
      const { team, category } = req.query;

      const filterFn = (a: { team: string; category: string | null }) =>
        (typeof team !== "string" || a.team.toLowerCase() === team.toLowerCase()) &&
        (typeof category !== "string" || (a.category ?? "").toLowerCase() === category.toLowerCase());

      res.json({
        delivered: summary.achievements.delivered.filter(filterFn),
        upcoming: summary.achievements.upcoming.filter(filterFn)
      });
    } catch (err) {
      next(err);
    }
  };
}

export function postRefreshHandler(ctx: AppContext) {
  return async (_req: Request, res: Response, next: NextFunction) => {
    try {
      ctx.cache.invalidateAll();
      const summary = await ctx.cache.getOrFetch("dashboard", () => computeDashboard(ctx));
      res.json(summary);
    } catch (err) {
      next(err);
    }
  };
}
