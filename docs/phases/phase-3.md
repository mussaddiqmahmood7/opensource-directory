# Phase 3 — MCP Server

> **Status**: 🔲 Pending
> **Prerequisite**: Phase 1 must be ✅ Done (database schema + Drizzle client required)
> **Goal**: The API endpoint that external AI agents call to insert and update listings.

---

## Packages to Install

```bash
# No new packages — Zod and Drizzle are already installed from Phase 1
```

---

## Context

TiloBox is a **passive MCP receiver**. It exposes tools via a POST endpoint. External AI agents (running outside this codebase) connect to this URL, authenticate with a Bearer token, and call the available tools.

TiloBox does NOT:

- Run any AI SDK internally
- Have cron jobs or schedulers
- Initiate outbound agent calls

TiloBox DOES:

- Validate incoming payloads (Zod)
- Deduplicate on `githubUrl`
- Write draft listings to Supabase
- Construct `imageUrl`, `metaTitle`, `metaDescription` server-side

Full MCP spec is in `docs/PROJECT-DESCRIPTION.md` §5.

---

## Files to Create

### MCP Schemas

#### `lib/mcp/schemas.ts`

Two Zod schemas, exactly as defined in PROJECT-DESCRIPTION §5:

**`InsertListingSchema`:**

```typescript
z.object({
  name: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  tagline: z.string().max(160),
  quickSummary: z.string().max(300),
  githubUrl: z.string().url(),
  websiteUrl: z.string().url().optional(),
  owner: z.string(),
  repo: z.string(),
  category: z.enum(['Open Source', 'Free SaaS', 'AI Models']),
  license: z.string().default('MIT'),
  alternativeTo: z.string().optional(),
  tags: z.array(z.string()).max(6),
});
```

**`UpdateStarsSchema`:**

```typescript
z.object({
  slug: z.string(),
  starsCount: z.number(),
  lastCommitAt: z.string().datetime(),
});
```

GitHub-backed inserts may include an optional nested `githubMetrics` object.
Initial current and previous stars use the same baseline to avoid a false trend
spike. Large refreshes use cursor pagination and atomic batches of up to 100.

**`CheckUrlsSchema`:**

```typescript
z.object({
  urls: z.array(z.string().url()).max(50),
});
```

**`SearchTiloboxSchema`:**

```typescript
z.object({
  query: z.string().optional(),
  category: z.enum(['Open Source', 'Free SaaS', 'AI Models']).optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(20).default(10),
});
```

### MCP Auth

#### `lib/mcp/auth.ts`

- Export `validateMcpAuth(request: Request): boolean`
- Extract `Authorization` header
- Check it matches `Bearer ${process.env.MCP_SECRET}`
- Return `true` if valid, `false` if not
- `MCP_SECRET` comes from `.env.local`

### MCP Handlers

#### `lib/mcp/handlers.ts`

Two handler functions:

**`insertTiloBoxListingTool(input)`:**

1. Construct `imageUrl`: `https://opengraph.githubassets.com/1/${input.owner}/${input.repo}`
2. Build `metaTitle` server-side:
   - If `alternativeTo`: `"${name} — Free Open Source Alternative to ${alternativeTo}"`
   - Else: `"${name} — Free ${category} Tool"`
3. Build `metaDescription`: `"${tagline}. Explore features, installation, and use cases on TiloBox."`
4. Build `description` from `quickSummary` (or use tagline if needed)
5. Insert into `listings` via Drizzle with `status: 'draft'`
6. Use `.onConflictDoNothing({ target: listings.githubUrl })` for dedup
7. Return `{ success: true }`

**`updateStarsAndCommitTool(input)`:**

1. Fetch current listing by `slug`
2. If not found → return `{ success: false, reason: 'not found' }`
3. Copy current `starsCount` to `starsCountPrev` (snapshot BEFORE overwrite)
4. Update `starsCount`, `lastCommitAt`, `updatedAt`
5. Return `{ success: true }`

**`checkUrlsExistTool(input)`:**

1. Use `inArray` to query `githubUrl` matches in DB.
2. Filter the input array using a `Set`.
3. Return `{ exists: [...], missing: [...] }`.

**`searchTiloboxTool(input)`:**

1. Start with base condition: `status = 'published'`.
2. Apply `category`, `tags`, or `query` filters dynamically.
3. Return limited list of fields (`slug`, `name`, `githubUrl`, etc.).

### MCP API Route

#### `app/api/mcp/route.ts`

- POST handler only
- Step 1: Validate auth via `validateMcpAuth()` → 401 if invalid
- Step 2: Parse JSON body → extract `tool` name and `input` data
- Step 3: Route to handler:
  - `tool === 'insert_tilobox_listing'` → `insertTiloBoxListingTool(input)`
  - `tool === 'update_stars_and_commit'` → `updateStarsAndCommitTool(input)`
  - `tool === 'check_urls_exist'` → `checkUrlsExistTool(input)`
  - `tool === 'search_tilobox'` → `searchTiloboxTool(input)`
  - Unknown tool → 400 error
- Step 4: Validate input against Zod schema → 400 if invalid
- Step 5: Execute handler → return result as JSON
- Also handle GET for tool discovery/manifest (list available tools + schemas)

**Request format:**

```json
{
  "tool": "insert_tilobox_listing",
  "input": { ... }
}
```

**Response format:**

```json
{ "success": true }
```

**Error format:**

```json
{ "success": false, "error": "description" }
```

---

## Implementation Order

1. MCP schemas (`lib/mcp/schemas.ts`)
2. MCP auth (`lib/mcp/auth.ts`)
3. MCP handlers (`lib/mcp/handlers.ts`)
4. MCP API route (`app/api/mcp/route.ts`)
5. Verify: `pnpm build` passes
6. Test with `curl`:
   ```bash
   # Should return 401
   curl -X POST http://localhost:3000/api/mcp

   # Should insert a draft listing
   curl -X POST http://localhost:3000/api/mcp \
     -H "Authorization: Bearer your-random-secret" \
     -H "Content-Type: application/json" \
     -d '{"tool":"insert_tilobox_listing","input":{...}}'
   ```

---

## Acceptance Criteria

- [ ] `POST /api/mcp` without Bearer → returns 401
- [ ] `POST /api/mcp` with valid Bearer + valid payload → creates draft listing in DB
- [ ] Duplicate `githubUrl` → silently skipped (no error, `onConflictDoNothing`)
- [ ] `imageUrl` is constructed as `https://opengraph.githubassets.com/1/{owner}/{repo}`
- [ ] `metaTitle` and `metaDescription` are built server-side
- [ ] `update_stars_and_commit` preserves `starsCountPrev` before overwriting
- [ ] `update_stars_and_commit` for non-existent slug → `{ success: false }`
- [ ] Initial MCP metrics set current and previous stars to the same baseline
- [ ] Sync targets are cursor-paginated with a maximum page size of 100
- [ ] Bulk metrics updates accept at most 100 items and report unknown slugs
- [ ] `GET /api/mcp` returns tool manifest (available tools + schemas)
- [ ] `pnpm build` passes
- [ ] All files registered in `docs/project-tree.md` and `docs/modules/*.md`
- [ ] `PHASE-STATUS.md` updated to ✅ Done

---

## Hard Constraints (from PROJECT-DESCRIPTION §19)

- `githubUrl` is the unique dedup key — always `onConflictDoNothing`
- `tutorialMarkdown` is human-only — NEVER set by MCP tool calls
- `quickSummary` is the only agent-writable content field — max 300 chars
- `starsCountPrev` is managed internally — agent never sends it
- 401 for any request missing valid `Authorization: Bearer <MCP_SECRET>`
- No internal AI SDK — this is a passive receiver only
