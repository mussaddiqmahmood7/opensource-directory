# MCP Module (`lib/mcp`)

The MCP module is a passive receiver that exposes a Model Context Protocol endpoint for external AI agents to programmatically add and update tool listings in the database.

## Exports

| Export                          | Type      | Description                                      |
| ------------------------------- | --------- | ------------------------------------------------ |
| `GithubMetricsSchema`           | ZodSchema | Validated GitHub metric pair                     |
| `InsertListingSchema`           | ZodSchema | Listing payload with optional initial metrics    |
| `UpdateStarsSchema`             | ZodSchema | Schema for one GitHub signal update              |
| `BulkUpdateGithubMetricsSchema` | ZodSchema | Schema for 1–100 GitHub updates                  |
| `ListGithubSyncTargetsSchema`   | ZodSchema | Schema for cursor-paginated target reads         |
| `bulkUpdateGithubMetricsTool`   | Function  | Applies a metrics batch in one SQL statement     |
| `listGithubSyncTargetsTool`     | Function  | Returns a stable page of GitHub-backed listings  |
| `validateMcpAuth`               | Function  | Validates the Bearer token against `MCP_SECRET`  |
| `insertTiloBoxListingTool`      | Function  | Inserts listings and optional initial metrics    |
| `updateStarsAndCommitTool`      | Function  | Updates one listing and preserves previous stars |
| `checkUrlsExistTool`            | Function  | Handler for `check_urls_exist`                   |
| `searchTiloboxTool`             | Function  | Handler for `search_tilobox`                     |

## Dependency Tracking

**Uses:**

- `db/schema.ts` (Listings table structure)
- `db/index.ts` (Database instance)
- `drizzle-orm` (Queries, updates, inserts)
- `zod` (Validation)

**Used By:**

- `app/api/mcp/route.ts` (MCP endpoint logic)

### MCP Listing Handlers

- **Path:** `lib/mcp/handlers.ts`
- **Purpose:** Validates and executes listing insert, update, search, and submission operations.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, `lib/taxonomy.ts`, `drizzle-orm`
- **Used By:** `app/api/mcp/route.ts`
- **Notes:** New category and tag slugs are saved with readable labels, and legacy slug labels self-heal when touched.

### GitHub Metrics Handlers

- **Path:** `lib/mcp/github-metrics.ts`
- **Purpose:** Lists cursor-paginated sync targets and atomically updates up to 100 listings.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, and `drizzle-orm`.
- **Used By:** `app/api/mcp/route.ts`.
- **Notes:** The external worker owns GitHub fetching, rate limiting, retries, and scheduling.

### GitHub Metrics Worker

- **Path:** `scripts/sync-github-metrics.mjs`
- **Purpose:** Fetches GitHub metrics for every paginated MCP target and submits bounded bulk updates.
- **Uses:** TiloBox MCP client, GitHub REST API, and environment-provided credentials.
- **Used By:** `.github/workflows/sync-github-metrics.yml`.
- **Notes:** Honors rate-limit responses, retries transient failures, and reports partial failures.

### GitHub Metrics Workflow

- **Path:** `.github/workflows/sync-github-metrics.yml`
- **Purpose:** Runs the external metrics worker daily or through a manual dispatch.
- **Uses:** `scripts/sync-github-metrics.mjs`, Node.js 22, pnpm, and repository configuration.
- **Used By:** GitHub Actions scheduler and maintainers.
- **Notes:** Requires the MCP URL variable plus MCP and GitHub token secrets.
