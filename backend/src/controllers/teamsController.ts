import type { Request, Response, NextFunction } from "express";
import type { AppContext } from "../appContext.js";
import { findTeam } from "../appContext.js";
import { discoverTeams } from "../services/teamDiscoveryService.js";
import { loadTeamDashboardData } from "../services/teamAggregationService.js";
import { NotFoundError } from "../utils/httpErrors.js";

async function resolveTeams(ctx: AppContext) {
  return ctx.cache.getOrFetch("teams:list", () => discoverTeams(ctx.client, ctx.configuredTeams));
}

export function listTeamsHandler(ctx: AppContext) {
  return async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const teams = await resolveTeams(ctx);
      res.json({ teams });
    } catch (err) {
      next(err);
    }
  };
}

export function getTeamSprintHandler(ctx: AppContext) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teams = await resolveTeams(ctx);
      const team = findTeam(teams, req.params.teamId);
      if (!team) throw new NotFoundError(`No team matching "${req.params.teamId}" was found.`);

      const result = await loadTeamDashboardData(ctx.client, team, ctx.config);
      if (result.status === "error") {
        res.status(502).json({ team, error: result.error });
        return;
      }
      res.json({ team, sprint: result.data.sprint, progress: result.data.progress, storyPoints: result.data.storyPoints, health: result.data.health });
    } catch (err) {
      next(err);
    }
  };
}

export function getTeamWorkItemsHandler(ctx: AppContext) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teams = await resolveTeams(ctx);
      const team = findTeam(teams, req.params.teamId);
      if (!team) throw new NotFoundError(`No team matching "${req.params.teamId}" was found.`);

      const result = await loadTeamDashboardData(ctx.client, team, ctx.config);
      if (result.status === "error") {
        res.status(502).json({ team, error: result.error });
        return;
      }

      let items = result.data.workItems;
      const { state, type, tag } = req.query;
      if (typeof state === "string") items = items.filter((i) => i.state.toLowerCase() === state.toLowerCase());
      if (typeof type === "string") items = items.filter((i) => i.workItemType.toLowerCase() === type.toLowerCase());
      if (typeof tag === "string") items = items.filter((i) => i.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));

      res.json({ team, sprint: result.data.sprint, workItems: items });
    } catch (err) {
      next(err);
    }
  };
}
