# Phase 3 — MCP Server

> **Status:** ✅ Done
> **Goal:** A secure passive MCP receiver for researched draft listings and directory maintenance.

## Current architecture

TiloBox exposes stateless Streamable HTTP at `/api/mcp/tilobox-connect-v1`. External agents perform research and call typed tools; the application contains no AI SDK or internal agent scheduler.

Authentication supports a direct service bearer secret and standards-oriented OAuth discovery with a pre-registered client, exact redirect/resource validation, S256 PKCE, single-use five-minute codes, and one-hour opaque Redis access tokens. URL query tokens are not accepted.

## Tool files

- `lib/mcp/schemas.ts` — field descriptions and complete object refinements.
- `lib/mcp/auth.ts` — bearer validation, origins, resource, scope, and CORS.
- `lib/mcp/listing-read-handlers.ts` — search, URL checks, and metric updates.
- `lib/mcp/listing-write-handlers.ts` — transactional researched draft writes.
- `lib/mcp/taxonomy-records.ts` — author/category/tag relationship helpers.
- `lib/mcp/submission-handlers.ts` — community queue operations.
- `lib/mcp/handlers.ts` — stable export surface.
- `app/api/mcp/tilobox-connect-v1/route.ts` — unique Streamable HTTP transport entry point.
- `app/api/mcp/oauth/*` and `app/.well-known/*` — OAuth flow and discovery.

## Listing contract

Every inserted listing includes verified identity, source URL, website status, license, functional categories, tags, summary, and one complete tutorial Markdown document. Tutorials contain 2,500–20,000 characters, at least six headings, setup guidance, practical use cases, troubleshooting/resources, and a fenced example.

The server deduplicates canonical source URL and slug, stores listing and taxonomy relationships in one transaction, and always creates a draft. Only the authenticated admin workflow can publish.

## Exposed tools

1. `check_urls_exist`
2. `search_tilobox`
3. `insert_tilobox_listing`
4. `update_tilobox_listing`
5. `update_stars_and_commit`
6. `get_pending_submissions`
7. `update_submission_status`

## Acceptance criteria

- [x] Unauthorized requests return `401` and protected-resource discovery.
- [x] Invalid browser origins return `403`.
- [x] OAuth requires S256 PKCE and resource binding.
- [x] Tool discovery exposes detailed descriptions and field schemas.
- [x] Full listing refinements run during MCP calls.
- [x] Missing URL, unverified website state, shallow tutorial, or invalid category is rejected.
- [x] Duplicate sources return a non-created result without duplicating taxonomy.
- [x] Listing and taxonomy writes are atomic.
- [x] Agent writes remain drafts.
- [x] Initial GitHub current and previous stars use the same baseline.
- [x] Typecheck, lint, build, database advisors, and protocol probes are release checks.
