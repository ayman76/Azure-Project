import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { loadEnv } from "./config/env.js";
import { buildAppContext } from "./appContext.js";
import { buildApp } from "./app.js";
import { logger } from "./utils/logger.js";

// Always load the repo-root .env, regardless of the process's working directory
// (npm workspace scripts run with cwd=backend/, but .env lives at the repo root).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", "..", ".env") });

try {
  const env = loadEnv();
  const ctx = buildAppContext(env);
  const app = buildApp(ctx);

  app.listen(env.PORT, () => {
    logger.info(`Azure Sprint Dashboard backend listening on port ${env.PORT}`);
  });
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  logger.error(message);
  process.exit(1);
}
