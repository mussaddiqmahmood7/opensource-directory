# MCP Module

### TiloBox SEO Curator Skill

- **Path:** `.agents/skills/tilobox-seo-curator/SKILL.md`
- **Purpose:** Gives Codex, Antigravity, and Gemini one evidence-first workflow for researching, validating, inserting, auditing, and revising TiloBox listings according to the Pure Web Application Standard.
- **Uses:** `references/inclusion-criteria.md`, `references/quality-policy.md`, `references/evidence-template.md`, `references/mcp-contract.md`, `scripts/validate_candidate.mjs`, `scripts/validate_article.py`, TiloBox MCP tools
- **Used By:** Project agents handling TiloBox listing content through MCP
- **Notes:** Mandates the 13 defined categories and rejects libraries, CLI tools, desktop apps, devops infrastructure, and widgets.

### TiloBox Candidate Preflight Validator

- **Path:** `.agents/skills/tilobox-seo-curator/scripts/validate_candidate.mjs`
- **Purpose:** Deterministically evaluates candidate repository metadata, topics, taglines, and descriptions to ensure they pass the Pure Web Application Standard and match allowed categories.
- **Uses:** Node.js standard runtime
- **Used By:** `.agents/skills/tilobox-seo-curator/SKILL.md`
- **Notes:** Blocks libraries, SDKs, CLI tools, devops/service meshes, desktop apps, and static site compilers before deep research starts.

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
- **Notes:** Registers controlled publication tools and logs no bearer values, request bodies, article text, or private evidence.

### MCP Schemas

- **Path:** `lib/mcp/schemas.ts`
- **Purpose:** Defines field-documented Zod schemas for evidence-gated listing insertion/publication, tutorial quality, search, metrics, deduplication, and submissions.
- **Uses:** `zod`, `lib/taxonomy.ts`, `lib/mcp/evidence-schemas.ts`
- **Used By:** `lib/mcp/server-route.ts`, MCP handler modules
- **Notes:** Tutorials require 2,000–12,000 characters, three headings, citations, and a source-mapped fenced example without a fixed universal outline.

### MCP Evidence Schemas

- **Path:** `lib/mcp/evidence-schemas.ts`
- **Purpose:** Requires fresh source records, claim-to-source mappings, technical excerpts, repository metrics, license evidence, release evidence, and publication intent.
- **Uses:** `zod`
- **Used By:** `lib/mcp/schemas.ts`, `lib/mcp/listing-quality-gate.ts`, MCP clients through discovered input schemas
- **Notes:** Every referenced evidence URL must be declared; repository, license, and release source kinds are mandatory.

### MCP Directory Revalidation

- **Path:** `lib/mcp/directory-revalidation.ts`
- **Purpose:** Invalidates cached homepage, browse, sitemap, tool, and collection surfaces after controlled MCP publication.
- **Uses:** Next.js cache and path revalidation
- **Used By:** `lib/mcp/listing-write-handlers.ts`
- **Notes:** Runs only after a transaction returns a published status.

### MCP Safe Source Fetch

- **Path:** `lib/mcp/safe-source-fetch.ts`
- **Purpose:** Fetches bounded evidence text while rejecting credentials, non-HTTPS URLs, local/private/reserved addresses, unsafe redirects, oversized bodies, and timeouts.
- **Uses:** Node DNS, IP utilities, Web Fetch API
- **Used By:** `lib/mcp/listing-quality-gate.ts`
- **Notes:** Limits each source response to 1.5 MB and validates every redirect target before following it.

### MCP Content Similarity

- **Path:** `lib/mcp/content-similarity.ts`
- **Purpose:** Normalizes prose, measures shingle containment and longest shared runs, extracts fenced blocks, and creates stable SHA-256 content fingerprints.
- **Uses:** Node crypto
- **Used By:** `lib/mcp/listing-quality-gate.ts`
- **Notes:** Removes code and URLs from prose comparison so necessary technical strings do not dominate plagiarism checks.

### MCP Listing Quality Gate

- **Path:** `lib/mcp/listing-quality-gate.ts`
- **Purpose:** Enforces source reachability, freshness, inline claim mappings and coverage, technical excerpts, GitHub facts, license/release evidence, source originality, and corpus uniqueness.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/safe-source-fetch.ts`, `lib/mcp/content-similarity.ts`, `lib/mcp/github-evidence-check.ts`
- **Used By:** `lib/mcp/listing-write-handlers.ts`
- **Notes:** Returns a structured report; any failed check blocks insertion or publication, while AI-detector scores are intentionally absent.

### MCP GitHub Evidence Check

- **Path:** `lib/mcp/github-evidence-check.ts`
- **Purpose:** Verifies repository identity, archive state, stars, last commit, activity threshold, payload metrics, SPDX license evidence, and latest-release evidence.
- **Uses:** `lib/mcp/safe-source-fetch.ts`, GitHub REST API, `GITHUB_TOKEN` when configured
- **Used By:** `lib/mcp/listing-quality-gate.ts`
- **Notes:** Allows small metric drift but requires repository identity, recency, license, and release state to match current GitHub data.

### MCP Quality Attempt Budget

- **Path:** `lib/mcp/quality-attempts.ts`
- **Purpose:** Enforces one initial evidence-gate attempt plus one repair attempt per repository insert or draft publication in a 24-hour window.
- **Uses:** `lib/redis.ts`, Node crypto
- **Used By:** `lib/mcp/listing-write-handlers.ts`
- **Notes:** Stores only a SHA-256 identity digest and expiring counter; excess calls return `quality-retry-limit` before network verification.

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
- **Purpose:** Inserts an evidence-passed listing as published or draft, repairs draft content, and publishes drafts only after a fresh server quality report passes.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/mcp/schemas.ts`, `lib/mcp/listing-quality-gate.ts`, `lib/mcp/taxonomy-records.ts`, `lib/mcp/directory-revalidation.ts`
- **Used By:** `lib/mcp/handlers.ts`
- **Notes:** Core listing, taxonomy, private review, and status are atomic; failed gates write nothing and published content remains locked.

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
