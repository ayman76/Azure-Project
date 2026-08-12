import { z } from "zod";

const envSchema = z.object({
  AZURE_DEVOPS_ORG: z.string().min(1, "AZURE_DEVOPS_ORG is required"),
  AZURE_DEVOPS_PROJECT: z.string().min(1, "AZURE_DEVOPS_PROJECT is required"),
  AZURE_DEVOPS_PAT: z.string().min(1, "AZURE_DEVOPS_PAT is required"),
  PORT: z.coerce.number().int().positive().default(3000),
  CACHE_TTL_SECONDS: z.coerce.number().int().nonnegative().default(300),
  TEAMS_CONFIG_PATH: z.string().optional(),
  DASHBOARD_CONFIG_PATH: z.string().optional()
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  if (cachedEnv) return cachedEnv;

  const result = envSchema.safeParse(source);
  if (!result.success) {
    const missing = result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    throw new Error(
      `Invalid environment configuration:\n${missing.join("\n")}\nCopy .env.example to .env and fill in the required Azure DevOps values.`
    );
  }

  cachedEnv = result.data;
  return cachedEnv;
}

// Test-only: allow re-validating with a fresh source without cross-test leakage.
export function resetEnvCacheForTests(): void {
  cachedEnv = null;
}
