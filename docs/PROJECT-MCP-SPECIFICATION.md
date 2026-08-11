# TiloBox — MCP Specification

> Detailed continuation of `docs/PROJECT-DESCRIPTION.md`.

## Endpoint and transport

The stateless Streamable HTTP endpoint is
`https://www.tilobox.com/api/mcp/tilobox-connect-v1`. The old `/api/mcp` route
returns `404`. Invalid browser origins receive `403`; protected calls without a
valid bearer credential receive `401` and protected-resource discovery metadata.

Request logs contain method, path, origin, content length, and whether authorization
was present. They never contain bearer values, request bodies, evidence excerpts, or
listing drafts.

## Authentication

OAuth uses a pre-registered client, exact canonical resource, S256 PKCE, five-minute
single-use authorization codes, one-hour opaque access tokens, and rotating 30-day
refresh tokens stored as hashes in Redis. Only configured Supabase user IDs receive
`tilobox:write`; other authenticated users receive `tilobox:read`. `MCP_SECRET` is a
trusted service credential with both scopes.

## Agent research workflow

1. Find a public, active GitHub repository with at least 100 stars.
2. Call `check_urls_exist` before deep research.
3. Read the repository, README, official documentation, license, and releases.
4. Search TiloBox for related phrasing and tools.
5. Build a private evidence manifest before drafting.
6. Draft an independently organized, project-specific article from the notes.
7. Call `insert_tilobox_listing` with `publish-if-passed` or `draft`.
8. Repair only reported failed gates, at most once.

## Evidence manifest

Every insertion and controlled draft publication carries:

- Three to ten credential-free HTTPS sources with access timestamps no older than
  seven days. Repository, license, and release kinds are mandatory.
- Five to forty exact article claims. Each maps to a cited source URL and an exact
  supporting source excerpt.
- One to twelve technical excerpts. Every public fenced block must exactly match one
  of them and exist in the referenced source.
- Repository URL, star count, latest commit datetime, and `archived: false`.
- License identifier and official license-file URL.
- Latest release tag, timestamp, and URL, or verified evidence that no release exists.

The manifest is private. It is stored in `listing_quality_reviews`, not rendered in
the listing article or returned by public directory queries.

## Server quality gate

Before any insert or publish, the server independently:

1. Rejects non-HTTPS, credential-bearing, local, private, or reserved source hosts.
2. Validates every redirect and fetches bounded source responses with timeouts.
3. Confirms evidence freshness and that every cited source is reachable.
4. Checks inline claim citations, exact supporting excerpts, and at least 80% material-paragraph claim coverage.
5. Checks every fenced technical block against an official source.
6. Measures source-prose overlap and rejects excessive copied sequences.
7. Compares the article with every existing TiloBox tutorial.
8. Queries GitHub for repository identity, archive state, stars, latest commit,
   license, and releases.
9. Confirms payload metrics and license agree with the evidence.
10. Creates a normalized content fingerprint and stores the passed report privately.

A failure returns `success: false`, `reason: quality-gate-failed`, and structured
checks. It creates no listing and never publishes a draft. AI-detector probability is
not a gate. Redis permits one initial verification plus one repair per repository
insert or draft publication in 24 hours; additional calls return
`quality-retry-limit` before performing network checks.

## Listing content contract

Required content includes canonical repository identity, official website status,
one to three functional categories, two to six specific tags, zero to three genuine
alternative products, verified GitHub metrics, verified license, and one tutorial
between 2,000 and 12,000 characters.

The tutorial needs at least three descriptive headings, official source citations,
and one fenced technical example. It does not require a universal heading sequence,
word target, or fixed set of use cases. Unsupported claims, invented experience,
copied structure, invalid commands, and generic template reuse are prohibited.

## Publication behavior

- `publicationMode: publish-if-passed` inserts as `published` only after every gate
  passes in the same controlled workflow.
- `publicationMode: draft` stores the passed listing as a draft.
- `update_tilobox_listing` changes drafts but never publishes.
- `publish_tilobox_listing` re-runs all gates using fresh evidence, stores the report,
  and then publishes the draft.
- Published content remains locked from MCP content updates.

Insertion, taxonomy relationships, private quality review, and final status are
written atomically. A concurrent duplicate is returned as `created: false`.

## Functional categories

Accepted slugs are:

`ai-ml`, `analytics`, `automation`, `communication`, `content-cms`, `databases`,
`developer-tools`, `devops-infrastructure`, `design`, `education`, `finance`,
`media`, `monitoring`, `productivity`, `security`, `other`.

## Exposed tools

1. `check_urls_exist` — bulk canonical URL deduplication.
2. `search_tilobox` — published listing search.
3. `insert_tilobox_listing` — evidence-gated insert and optional publication.
4. `update_tilobox_listing` — draft content repair.
5. `publish_tilobox_listing` — evidence-gated draft publication.
6. `update_stars_and_commit` — verified metric snapshot update.
7. `get_pending_submissions` — community submission queue.
8. `update_submission_status` — community submission resolution.

## Error behavior

- `401` — missing or invalid bearer credential.
- `403` — disallowed browser origin.
- Invalid params — payload fails the complete Zod contract.
- `quality-gate-failed` — dynamic evidence or originality check failed.
- `quality-retry-limit` — the initial attempt and one repair were already consumed.
- `created: false` — source URL or slug already exists.
- `not-found` — requested draft does not exist.
- `published-content-locked` — an agent tried to rewrite published content.
- `500` — unexpected receiver or database failure without secret/body logging.
