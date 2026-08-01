# MCP Module (`lib/mcp`)

The MCP module is a passive receiver that exposes a Model Context Protocol endpoint for external AI agents to programmatically add and update tool listings in the database.

## Exports

| Export                     | Type      | Description                                          |
| -------------------------- | --------- | ---------------------------------------------------- |
| `InsertListingSchema`      | ZodSchema | Schema for validating new tool listing payloads      |
| `UpdateStarsSchema`        | ZodSchema | Schema for validating GitHub signal updates          |
| `CheckUrlsSchema`          | ZodSchema | Schema for validating bulk GitHub URL checks         |
| `SearchTiloboxSchema`      | ZodSchema | Schema for validating existing tool context searches |
| `validateMcpAuth`          | Function  | Validates the Bearer token against `MCP_SECRET`      |
| `insertTiloBoxListingTool` | Function  | Handler for `insert_tilobox_listing`                 |
| `updateStarsAndCommitTool` | Function  | Handler for `update_stars_and_commit`                |
| `checkUrlsExistTool`       | Function  | Handler for `check_urls_exist`                       |
| `searchTiloboxTool`        | Function  | Handler for `search_tilobox`                         |

## Dependency Tracking

**Uses:**

- `db/schema.ts` (Listings table structure)
- `db/index.ts` (Database instance)
- `drizzle-orm` (Queries, updates, inserts)
- `zod` (Validation)

**Used By:**

- `app/api/mcp/route.ts` (MCP endpoint logic)
