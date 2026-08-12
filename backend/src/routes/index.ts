import { Router } from "express";
import type { AppContext } from "../appContext.js";
import { listTeamsHandler, getTeamSprintHandler, getTeamWorkItemsHandler } from "../controllers/teamsController.js";
import { getDashboardHandler, getAchievementsHandler, postRefreshHandler } from "../controllers/dashboardController.js";
import { getHealthHandler } from "../controllers/healthController.js";

export function buildApiRouter(ctx: AppContext): Router {
  const router = Router();

  router.get("/health", getHealthHandler());
  router.get("/teams", listTeamsHandler(ctx));
  router.get("/teams/:teamId/sprint", getTeamSprintHandler(ctx));
  router.get("/teams/:teamId/work-items", getTeamWorkItemsHandler(ctx));
  router.get("/dashboard", getDashboardHandler(ctx));
  router.get("/dashboard/achievements", getAchievementsHandler(ctx));
  router.post("/refresh", postRefreshHandler(ctx));

  return router;
}
