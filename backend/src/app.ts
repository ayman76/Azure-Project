import express, { type Request, type Response, type NextFunction } from "express";
import type { AppContext } from "./appContext.js";
import { buildApiRouter } from "./routes/index.js";
import { AzureDevOpsApiError } from "./clients/azureDevOpsClient.js";
import { HttpError } from "./utils/httpErrors.js";
import { logger } from "./utils/logger.js";

export function buildApp(ctx: AppContext) {
  const app = express();
  app.use(express.json());
  app.use("/api", buildApiRouter(ctx));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: { message: "Not found" } });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.statusCode).json({ error: { message: err.message } });
      return;
    }
    if (err instanceof AzureDevOpsApiError) {
      logger.error("Azure DevOps API error", { status: err.status, message: err.message });
      res.status(502).json({ error: { message: err.message } });
      return;
    }
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    logger.error("Unhandled error", { message });
    res.status(500).json({ error: { message: "Unexpected server error." } });
  });

  return app;
}
