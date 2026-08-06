# TiloBox — MCP Specification

> Detailed continuation of `docs/PROJECT-DESCRIPTION.md`.

## Endpoint and transport

The MCP endpoint is `https://www.tilobox.com/api/mcp/tilobox-connect-v1` and uses stateless Streamable HTTP. Clients initialize and discover tools through standard JSON-RPC `initialize` and `tools/list` requests. The old generic `/api/mcp` URL is retired and returns `404`.

Requests with an invalid browser `Origin` receive `403`. Requests without a valid bearer credential receive `401` with a `WWW-Authenticate` link to protected-resource metadata.

## Authentication

Discovery endpoints:

- `/.well-known/oauth-protected-resource/api/mcp/tilobox-connect-v1`
- `/.well-known/oauth-authorization-server`
- `/.well-known/openid-configuration` (compatibility discovery)

OAuth uses a pre-registered client, the canonical resource `https://www.tilobox.com/api/mcp/tilobox-connect-v1`, S256 PKCE, five-minute single-use authorization codes, one-hour opaque access tokens, and rotated 30-day refresh tokens stored as hashes in Redis. Redirect URIs must match the comma-separated exact `OAUTH_REDIRECT_URI` allowlist. The authorization endpoint requires an active TiloBox Supabase session; it redirects unauthenticated owners through `/login` before issuing a code. Clients should send the canonical `resource` parameter; Gemini Spark compatibility accepts an omitted resource and binds it to that endpoint, but rejects a different resource.

OAuth supports `tilobox:read` and `tilobox:write`. Only Supabase user IDs in `MCP_OAUTH_WRITE_USER_IDS` can receive write scope; other signed-in users receive read scope. The configured `MCP_SECRET` remains a direct service bearer token for trusted server-to-server automation and has both scopes. Tokens in URL query strings are never accepted or logged.

## Agent research workflow

An agent adding a listing must:

1. Find the canonical repository or official product page.
2. Call `check_urls_exist` before generating content.
3. Read the official README, documentation, repository homepage metadata, and license source.
4. Search TiloBox for duplicates and nearby tools.
5. Verify the official website or explicitly report `websiteUrlStatus: not-available` after checking.
6. Write a complete tutorial that passes the rubric below.
7. Call `insert_tilobox_listing`; the result is always a draft.
8. Leave publishing to an authenticated administrator.

## Listing content contract

Required listing content includes:

- Official name and lowercase hyphenated slug.
- Specific 20–160 character tagline.
- Factual 100–300 character two-sentence summary.
- At least one canonical GitHub or website URL.
- Verified website status.
- One to three functional category slugs.
- Two to six specific tags that are not category duplicates.
- Zero to three established alternative products, stored as relationships.
- Verified license identifier or exact license name.
- One tutorial Markdown document between 2,500 and 20,000 characters.

The tutorial must be based on official sources and include at least six descriptive headings covering:

- Overview and intended audience.
- Prerequisites.
- Installation, deployment, or setup.
- Quick start.
- At least three practical use cases.
- Troubleshooting or limitations.
- Official resources.
- At least one copy-ready fenced code example.

Invented commands, URLs, features, configuration, requirements, or licensing are prohibited.

## Functional categories

Accepted slugs:

`ai-ml`, `analytics`, `automation`, `communication`, `content-cms`, `databases`, `developer-tools`, `devops-infrastructure`, `design`, `education`, `finance`, `media`, `monitoring`, `productivity`, `security`, `other`.

Categories describe purpose. License, language, framework, self-hosting, and deployment details belong in their dedicated field or tags.

## Exposed tools

### `check_urls_exist`

Read-only bulk source-URL deduplication. Call before research-heavy generation.

### `search_tilobox`

Read-only published directory search by text, functional category, and tags.

### `insert_tilobox_listing` (`tilobox:write`)

Validates the full object schema, tutorial rubric, URL-status consistency, categories, and tags. The handler deduplicates by canonical `sourceUrl` and slug, writes core content plus taxonomy in one transaction, initializes optional GitHub metrics without a false trend spike, and always sets `status = draft` and `source = mcp`.

### `update_tilobox_listing` (`tilobox:write`)

Improves summary, tutorial, tags, or relational alternatives on a draft. Tutorial updates use the same quality rubric. Published listings are rejected so changes return to the human review workflow.

### `update_stars_and_commit` (`tilobox:write`)

Copies the current star count to the previous snapshot before writing verified stars and last-commit time.

### `get_pending_submissions` (`tilobox:write`)

Returns community submissions awaiting review.

### `update_submission_status` (`tilobox:write`)

Marks a processed submission approved or rejected.

## Error behavior

- `401` — missing or invalid bearer credential. Includes an RFC 9728 `resource_metadata` challenge.
- `403` — disallowed browser origin.
- JSON-RPC invalid-params error — payload fails the complete Zod schema or tutorial rubric.
- Tool result with `created: false` — canonical source or slug already exists.
- Tool result with `reason: not-found` — update target does not exist.
- `500` — unexpected receiver or database failure; secrets and request bodies are not logged.
