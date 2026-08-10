# MCP Module

### TiloBox SEO Curator Skill

- **Path:** `.agents/skills/tilobox-seo-curator/SKILL.md`
- **Purpose:** Gives Codex and Gemini one evidence-first workflow for researching, validating, inserting, auditing, and revising TiloBox listings.
- **Uses:** `references/quality-policy.md`, `references/evidence-template.md`, `references/mcp-contract.md`, `scripts/validate_article.py`, TiloBox MCP tools
- **Used By:** Project agents handling TiloBox listing content through MCP
- **Notes:** Plagiarism and factuality are hard gates; AI-detector and ranking scores are advisory and never promised.

### TiloBox Curator Validation Script

- **Path:** `.agents/skills/tilobox-seo-curator/scripts/validate_article.py`
- **Purpose:** Checks Markdown against the current MCP tutorial shape and flags repeated prose, generic phrases, unverifiable guarantees, and first-hand claims.
- **Uses:** Python standard library, TiloBox curator quality policy
- **Used By:** `.agents/skills/tilobox-seo-curator/SKILL.md`
- **Notes:** Does not verify sources, compare a corpus, predict detector scores, or predict search rankings.

### TiloBox Curator Compatibility Prompt

- **Path:** `docs/prompts/NEW-INSERT.md`
- **Purpose:** Redirects legacy curator invocations to the canonical project skill instead of retaining a conflicting fixed article template.
- **Uses:** `.agents/skills/tilobox-seo-curator/SKILL.md`
- **Used By:** Agents or workflows that still open the former curator prompt path
- **Notes:** Explicitly retires AI-detector pass requirements and relies on evidence-based quality gates.

### MCP API Route

- **Path:** `app/api/mcp/route.ts`
- **Purpose:** Exposes the stateless Streamable HTTP server at its non-generic endpoint and delegates authorization, origin checks, scope-filtered tool registration, and transport handling.
- **Uses:** `lib/mcp/server-route.ts`
- **Used By:** External MCP clients at `/api/mcp/tilobox-connect-v1`
- **Notes:** The former `/api/mcp` URL is retired; only OAuth discovery metadata is publicly available.

### MCP Transport Route Helper

- **Path:** `lib/mcp/server-route.ts`
- **Purpose:** Creates the Streamable HTTP MCP server, exposes read or write tools according to the authenticated principal, applies safe CORS, and returns RFC 9728 OAuth challenges.
- **Uses:** `lib/mcp/auth.ts`, `lib/mcp/handlers.ts`, `lib/mcp/schemas.ts`, Model Context Protocol SDK, Next.js responses
- **Used By:** `app/api/mcp/tilobox-connect-v1/route.ts`
- **Notes:** Browser origins must be explicitly allowlisted; no wildcard CORS or public tool manifest is served.

### MCP Schemas

- **Path:** `lib/mcp/schemas.ts`
- **Purpose:** Defines field-documented Zod schemas for listing research, tutorial quality, search, metrics, deduplication, and submission operations.
- **Uses:** `zod`, `lib/taxonomy.ts`
- **Used By:** `lib/mcp/server-route.ts`, MCP handler modules
- **Notes:** Tutorials remain one Markdown field and require 2,500–20,000 characters, six headings, setup, use cases, and a fenced example.

### MCP Authentication

- **Path:** `lib/mcp/auth.ts`
- **Purpose:** Defines the canonical unique endpoint and scopes, validates direct service credentials and audience-bound opaque OAuth tokens, issues hashed Redis OAuth credentials, and enforces browser origins.
- **Uses:** `crypto`, `lib/redis.ts`
- **Used By:** `lib/mcp/server-route.ts`, OAuth routes, protected-resource metadata route
- **Notes:** Only Authorization bearer headers are accepted; access, refresh, and authorization-code values are never logged or stored raw.

### MCP Handler Exports

- **Path:** `lib/mcp/handlers.ts`
- **Purpose:** Provides one stable export surface for listing-read, listing-write, and submission tool handlers.
- **Uses:** `lib/mcp/listing-read-handlers.ts`, `lib/mcp/listing-write-handlers.ts`, `lib/mcp/submission-handlers.ts`
- **Used By:** `lib/mcp/server-route.ts`
- **Notes:** Contains no business logic.

### MCP Listing Read Handlers

- **Path:** `lib/mcp/listing-read-handlers.ts`
- **Purpose:** Checks canonical URLs, searches published relational listings, and updates one verified GitHub metric snapshot.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, `drizzle-orm`
- **Used By:** `lib/mcp/handlers.ts`
- **Notes:** Search returns GitHub and official website URLs plus categories and tags.

### MCP Listing Write Handlers

- **Path:** `lib/mcp/listing-write-handlers.ts`
- **Purpose:** Inserts a complete researched draft atomically and improves validated draft content without publishing.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, `lib/mcp/taxonomy-records.ts`, `lib/taxonomy.ts`
- **Used By:** `lib/mcp/handlers.ts`
- **Notes:** Deduplicates by canonical source URL and slug, initializes current/previous stars to the same baseline, and rejects content changes to published listings.

### MCP Taxonomy Records

- **Path:** `lib/mcp/taxonomy-records.ts`
- **Purpose:** Finds or creates normalized authors, categories, tags, and alternative targets and writes junction relationships inside the caller transaction.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/taxonomy.ts`, `drizzle-orm`
- **Used By:** `lib/mcp/listing-write-handlers.ts`
- **Notes:** Handles concurrent taxonomy creation with unique-slug conflict recovery.

### MCP Submission Handlers

- **Path:** `lib/mcp/submission-handlers.ts`
- **Purpose:** Returns pending community submissions and resolves one submission as approved or rejected.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, `drizzle-orm`
- **Used By:** `lib/mcp/handlers.ts`
- **Notes:** Missing update targets return a not-found tool result.

### OAuth Authorize Route

- **Path:** `app/api/mcp/oauth/authorize/route.ts`
- **Purpose:** Requires a signed-in TiloBox owner, validates the pre-registered client, exact redirect, resource, scope, and S256 challenge before issuing a five-minute authorization code.
- **Uses:** `crypto`, `lib/supabase/server.ts`, `lib/mcp/auth.ts`, Next.js responses
- **Used By:** OAuth-capable MCP clients
- **Notes:** Codes store their PKCE challenge and are redirected only to the exact configured URI.

### OAuth Token Route

- **Path:** `app/api/mcp/oauth/token/route.ts`
- **Purpose:** Atomically consumes an authorization code or rotating refresh token, validates client credentials, PKCE, and resource binding, then issues one-hour opaque Redis tokens.
- **Uses:** `crypto`, `lib/mcp/auth.ts`, Next.js responses
- **Used By:** OAuth-capable MCP clients
- **Notes:** Responses disable caching and never expose the long-lived service secret; access and refresh tokens are distinct.

### OAuth Discovery Routes

- **Path:** `app/.well-known/oauth-protected-resource/route.ts`, `app/.well-known/oauth-authorization-server/route.ts`, `app/.well-known/openid-configuration/route.ts`
- **Purpose:** Advertises the exact MCP resource, authorization server, endpoints, PKCE, token methods, grant, and scope.
- **Uses:** Next.js responses
- **Used By:** MCP OAuth discovery
- **Notes:** The canonical protected resource is `/api/mcp/tilobox-connect-v1`, which is also exposed at its RFC 9728 path-specific discovery URL.
