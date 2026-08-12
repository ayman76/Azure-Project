# Azure Sprint Dashboard

A local, **read-only** dashboard that pulls current-sprint data from Azure DevOps/Azure Boards across multiple teams and shows sprint progress, team comparisons, sprint health, and delivered "business achievements" — the technical-metrics-plus-business-value view management actually wants to see in standups.

The app never writes to Azure DevOps and never exposes your Personal Access Token to the browser.

## 1. Purpose

Sprint status is usually scattered across per-team boards. This dashboard aggregates the **current** sprint for every configured/discovered team into one view: overall progress, per-team health (are they actually on pace, not just "X% done"), and a dedicated list of work items tagged as delivering business value.

## 2. Architecture

```
backend/   Express + TypeScript API. The only thing that talks to Azure DevOps.
  src/clients/        HTTP client — auth, retries, typed errors (never logs the PAT)
  src/repositories/    One module per Azure DevOps resource (teams, iterations, work items)
  src/services/        Pure business logic (progress %, health, achievement detection) + aggregation/caching
  src/controllers/     Route handlers, shape the JSON responses
  src/config/           Env validation + optional JSON config loading

frontend/  React + TypeScript + Vite. Talks only to the backend's own REST API.
  src/pages/            Cross-team dashboard, team drill-down
  src/components/       Cards, progress bars, tables, filters
  src/services/api.ts   fetch wrapper — the only place that calls `/api/*`
```

The backend is the **only** thing with Azure DevOps credentials. The frontend never sees the PAT, org, or project name — it only calls the backend's own API.

## 3. Prerequisites

- Node.js **18.19+** (developed and tested on Node 22) — the backend uses the native `fetch` API.
- npm 10+ (workspaces).
- An Azure DevOps organization/project and a Personal Access Token (PAT).

## 4. Azure DevOps PAT requirements

Create a PAT (Azure DevOps → User Settings → Personal Access Tokens) with **read-only** scopes:

- **Work Items — Read**
- **Project and Team — Read**

No write scopes are required or used anywhere in this codebase.

## 5. Environment variables

Copy `.env.example` to `.env` in the repo root and fill in the required values:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `AZURE_DEVOPS_ORG` | yes | — | Azure DevOps organization name (`https://dev.azure.com/{org}`) |
| `AZURE_DEVOPS_PROJECT` | yes | — | Project name |
| `AZURE_DEVOPS_PAT` | yes | — | Personal Access Token, read-only scopes above |
| `PORT` | no | `3000` | Backend port |
| `CACHE_TTL_SECONDS` | no | `300` | How long dashboard data is cached before Azure DevOps is called again |
| `TEAMS_CONFIG_PATH` | no | — | Path to a `teams.json` (see §11) to bypass dynamic team discovery |
| `DASHBOARD_CONFIG_PATH` | no | — | Path to a `dashboard.config.json` (see §11) for achievement tags/categories, state buckets, health thresholds |

The backend validates these on startup and refuses to boot with a clear message (never the PAT value) if a required variable is missing.

## 6. Installation

```bash
npm install
```

This is an npm-workspaces repo — one install at the root installs both `backend` and `frontend`.

## 7. Running the backend only

```bash
npm run dev --workspace=backend
```

## 8. Running the frontend only

```bash
npm run dev --workspace=frontend
```

The Vite dev server proxies `/api/*` to `http://localhost:3000` (see `frontend/vite.config.ts`) — start the backend first.

## 9. Running the complete application

```bash
npm run dev
```

Runs both backend and frontend concurrently. Open the URL Vite prints (typically `http://localhost:5173`).

## 10. Configuration

Two optional JSON files (examples provided as `config/*.example.json` — copy and edit, then point `TEAMS_CONFIG_PATH` / `DASHBOARD_CONFIG_PATH` at them):

**`config/teams.json`** — explicit team list, bypasses dynamic discovery:
```json
{ "teams": [{ "name": "Team A", "id": "<team-guid-or-name>" }] }
```
If absent, teams are discovered dynamically via `GET /_apis/projects/{project}/teams`.

**`config/dashboard.config.json`** — soft tunables, merged over built-in defaults (`backend/src/config/dashboardConfig.ts`):
```json
{
  "businessAchievementTags": ["business-achievement", "business-value", "customer-impact"],
  "achievementCategoryTagMap": { "customer-impact": "Customer" },
  "stateCategoryMap": { "Active": "inProgress", "Done": "completed" },
  "sprintHealthThresholds": { "yellow": 10, "red": 25 }
}
```
Any key you omit falls back to the built-in default, so you only need to override what differs from your process template.

## 11. Azure DevOps API dependencies

All calls are pinned to `api-version=7.1`, authenticated with HTTP Basic auth (`:{PAT}` base64-encoded):

- `GET /_apis/projects/{project}/teams` — team discovery
- `GET /{project}/{team}/_apis/work/teamsettings/iterations?$timeframe=current` — current sprint (an empty `value[]` means "no active sprint", not an error)
- `POST /{project}/{team}/_apis/wit/wiql` — work item ids for the sprint's iteration path (REST calls require the explicit path; the `@CurrentIteration` macro only works in the web UI)
- `POST /_apis/wit/workitemsbatch` — batched field fetch, chunked at 200 ids per call

## 12. Dashboard calculations

**Progress** — each work item is bucketed into `notStarted` / `inProgress` / `completed` via `stateCategoryMap` (state names vary by process template, so this is configurable, not hard-coded). Completion % = completed / total.

**Story points** — summed only over items where `Microsoft.VSTS.Scheduling.StoryPoints` is a defined number. Items where the field doesn't apply (e.g. some Task/Bug templates) are **excluded from both totals**, never treated as 0.

**Sprint health** — completion % is compared against how much of the sprint's calendar time has elapsed:
```
elapsed%   = (today - sprintStart) / (sprintEnd - sprintStart), clamped to [0, 100]
gap        = elapsed% - completion%
ON_TRACK   if gap <= yellowThreshold   (includes ahead-of-schedule sprints)
AT_RISK    if gap <= redThreshold
BEHIND     otherwise
UNKNOWN    if there's no active sprint, or it's missing start/finish dates
```
Defaults: `yellow = 10`, `red = 25` (percentage points), configurable in `dashboard.config.json`.

**Aggregation** — every team is fetched independently. A team that fails (bad PAT, team not found, API timeout, etc.) produces an error entry for that team only — the rest of the dashboard still renders (see `backend/src/services/teamAggregationService.ts`).

## 13. Business achievement configuration

A work item is a "business achievement" if any of its tags (case-insensitive) match `businessAchievementTags` in `dashboard.config.json` (default: `business-achievement`, `business-value`, `customer-impact`). It's **delivered** if its state falls in the `completed` bucket, otherwise it's listed under **upcoming**. If a tag also appears in `achievementCategoryTagMap`, the achievement is labeled with that category (e.g. `customer-impact` → `Customer`).

## 14. API reference

```
GET  /api/teams                        discovered/configured teams
GET  /api/teams/:teamId/sprint          current sprint + progress/health for one team
GET  /api/teams/:teamId/work-items      work items for that team's sprint (?state=&type=&tag=)
GET  /api/dashboard                     full cross-team aggregation (?refresh=true bypasses cache)
POST /api/refresh                       invalidates the cache and recomputes the dashboard
GET  /api/dashboard/achievements        delivered + upcoming achievements (?team=&category=)
GET  /api/health                        liveness only — does not call Azure DevOps
```
`:teamId` matches either the team's Azure DevOps id or its name (case-insensitive).

## 15. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Backend exits immediately on startup | A required env var is missing/empty — check the printed message, copy `.env.example` → `.env` |
| A team shows "⚠ Unable to retrieve sprint data" | That team's Azure DevOps call failed (bad team name/id, no access, timeout) — other teams are unaffected |
| A team shows "No active sprint" | The team's current-iteration API returned no result — not an error |
| Story point totals look low | Some work item types on your process template don't carry `Microsoft.VSTS.Scheduling.StoryPoints` — those items are excluded from the total by design, not counted as 0 |
| Achievements list is empty | Check that work items are actually tagged with one of `businessAchievementTags`; tags are matched case-insensitively |
| 401/403 from Azure DevOps | PAT is invalid, expired, or missing the Work Items/Project-and-Team read scopes |
| Frontend can't reach the API in dev | Make sure the backend is running on the port Vite proxies to (`frontend/vite.config.ts`, default `3000`) |

## Testing

```bash
npm test               # both workspaces
npm run test:backend   # Vitest: business logic (pure functions) + mocked-HTTP client/repository tests
npm run test:frontend  # Vitest + Testing Library: component tests
```

No test hits real Azure DevOps — the client's `fetch` is injected/mocked throughout.

## Assumptions & known limitations

- Dynamic team discovery calls the project-scoped Teams API; an explicit `teams.json` is the documented escape hatch if that endpoint's project-name-vs-id behavior differs from what your organization expects.
- `/api/health` is a liveness check only (env-config presence), not a live Azure DevOps connectivity check, to avoid spending API calls on every poll — Azure DevOps connectivity errors surface per-team through `/api/dashboard` instead.
- Filtering (team/type/state/tag/category) is applied client-side over already-fetched dashboard/work-item data, so the UI updates without a refetch or full page reload.
- Removed/abandoned work items aren't specially handled — an unrecognized state falls back to the `notStarted` bucket; add it to `stateCategoryMap` if your process template needs different behavior.
