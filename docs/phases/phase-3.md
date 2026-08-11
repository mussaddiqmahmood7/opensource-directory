# Phase 3 — MCP Server

> **Status:** ✅ Done
> **Goal:** A secure passive MCP receiver with evidence-enforced content quality and
> controlled automated publication.

## Current architecture

TiloBox exposes stateless Streamable HTTP at
`/api/mcp/tilobox-connect-v1`. External agents gather official evidence and submit
typed payloads; the application contains no AI SDK or internal agent scheduler.

Authentication supports a direct service bearer and OAuth discovery with an exact
resource, S256 PKCE, single-use codes, opaque Redis tokens, write-subject allowlists,
and strict browser origins. Secrets, request bodies, and evidence are not logged.

## Tool files

- `lib/mcp/schemas.ts` and `evidence-schemas.ts` — public payload contracts.
- `lib/mcp/safe-source-fetch.ts` — bounded public HTTPS evidence retrieval.
- `lib/mcp/content-similarity.ts` — source/corpus similarity and fingerprints.
- `lib/mcp/listing-quality-gate.ts` — dynamic evidence enforcement.
- `lib/mcp/listing-write-handlers.ts` — atomic insert, draft repair, and publication.
- `lib/mcp/listing-read-handlers.ts` — search, deduplication, and metric updates.
- `lib/mcp/server-route.ts` — authenticated, scope-aware MCP transport.

## Listing contract

Every insertion contains verified repository identity, website state, license,
metrics, taxonomy, a 2,000–12,000 character article, and a private evidence manifest.
The manifest maps at least five claims and every fenced technical block to fresh
official sources.

The server fetches and validates source URLs, rejects SSRF targets, verifies GitHub
repository/release/license/activity evidence, detects excessive source overlap,
compares the full TiloBox corpus, and stores passed reports privately. Failed gates
return structured repair information and write nothing.

`publish-if-passed` performs controlled direct publication. A passed draft can later
be published only through `publish_tilobox_listing`, which re-runs all checks.

## Exposed tools

1. `check_urls_exist`
2. `search_tilobox`
3. `insert_tilobox_listing`
4. `update_tilobox_listing`
5. `publish_tilobox_listing`
6. `update_stars_and_commit`
7. `get_pending_submissions`
8. `update_submission_status`

## Acceptance criteria

- [x] Authorization, OAuth discovery, scopes, and origin controls are enforced.
- [x] Logs exclude bearer values, request bodies, and private evidence.
- [x] Duplicate source URLs and slugs cannot create a second listing.
- [x] Evidence URLs are public HTTPS, bounded, fresh, and reachable.
- [x] Claims and technical blocks map to server-fetched official sources.
- [x] Repository, stars, commits, archive state, license, and release are verified.
- [x] Source overlap and internal tutorial duplication are hard gates.
- [x] Failed gates return a structured report and create no data.
- [x] Redis enforces one initial attempt plus one repair within 24 hours.
- [x] Passed inserts and quality reviews are atomic.
- [x] Controlled publication occurs only after every hard gate passes.
- [x] AI-detector probability is not a publication gate.
