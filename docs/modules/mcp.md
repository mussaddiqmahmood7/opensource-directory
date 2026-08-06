# MCP Module

### MCP API Route

- **Path:** `app/api/mcp/route.ts`
- **Purpose:** Exposes the stateless Streamable HTTP server, registers seven typed tools, validates origin and bearer authentication, and returns structured tool results.
- **Uses:** `lib/mcp/auth.ts`, `lib/mcp/handlers.ts`, `lib/mcp/schemas.ts`, Model Context Protocol SDK, Next.js responses
- **Used By:** External MCP clients at `/api/mcp`
- **Notes:** Full Zod object schemas preserve refinements; inserts and content updates cannot publish listings.

### MCP Schemas

- **Path:** `lib/mcp/schemas.ts`
- **Purpose:** Defines field-documented Zod schemas for listing research, tutorial quality, search, metrics, deduplication, and submission operations.
- **Uses:** `zod`, `lib/taxonomy.ts`
- **Used By:** `app/api/mcp/route.ts`, MCP handler modules
- **Notes:** Tutorials remain one Markdown field and require 2,500–20,000 characters, six headings, setup, use cases, and a fenced example.

### MCP Authentication

- **Path:** `lib/mcp/auth.ts`
- **Purpose:** Validates direct service secrets and short-lived Redis OAuth tokens, defines the canonical resource and scope, and enforces browser origins.
- **Uses:** `crypto`, `lib/redis.ts`
- **Used By:** `app/api/mcp/route.ts`, `app/api/mcp/oauth/token/route.ts`
- **Notes:** Only Authorization bearer headers are accepted; URL query tokens are rejected.

### MCP Handler Exports

- **Path:** `lib/mcp/handlers.ts`
- **Purpose:** Provides one stable export surface for listing-read, listing-write, and submission tool handlers.
- **Uses:** `lib/mcp/listing-read-handlers.ts`, `lib/mcp/listing-write-handlers.ts`, `lib/mcp/submission-handlers.ts`
- **Used By:** `app/api/mcp/route.ts`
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
- **Purpose:** Validates the pre-registered client, redirect, resource, scope, and S256 challenge before issuing a five-minute authorization code.
- **Uses:** `crypto`, `lib/redis.ts`, `lib/mcp/auth.ts`, Next.js responses
- **Used By:** OAuth-capable MCP clients
- **Notes:** Codes store their PKCE challenge and are redirected only to the exact configured URI.

### OAuth Token Route

- **Path:** `app/api/mcp/oauth/token/route.ts`
- **Purpose:** Atomically consumes an authorization code, validates PKCE and resource binding, and issues a one-hour opaque Redis token.
- **Uses:** `crypto`, `lib/redis.ts`, `lib/mcp/auth.ts`, Next.js responses
- **Used By:** OAuth-capable MCP clients
- **Notes:** Responses disable caching and never expose the long-lived service secret.

### OAuth Discovery Routes

- **Path:** `app/.well-known/oauth-protected-resource/route.ts`, `app/.well-known/oauth-authorization-server/route.ts`, `app/.well-known/openid-configuration/route.ts`
- **Purpose:** Advertises the exact MCP resource, authorization server, endpoints, PKCE, token methods, grant, and scope.
- **Uses:** Next.js responses
- **Used By:** MCP OAuth discovery
- **Notes:** The canonical protected resource is `/api/mcp` and the scope is `tilobox:write`.
