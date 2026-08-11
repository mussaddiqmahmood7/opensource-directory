# TiloBox MCP Contract

Inspect the live tool descriptions before every write. They are authoritative when
this reference and the deployed server differ.

## Controlled insertion

1. Normalize repository URLs.
2. Batch candidates through `check_urls_exist`.
3. Research only URLs returned as missing.
4. Build the article and the structured `evidenceManifest` together.
5. Call `insert_tilobox_listing` with `publicationMode`.
6. Count only `created: true` responses.

`publicationMode: publish-if-passed` publishes atomically only after all server
checks pass. `publicationMode: draft` stores a passed listing as a draft. A failed
gate stores nothing and returns `reason: quality-gate-failed` plus a check-by-check
report. Repair once; do not loop.

The server also enforces this budget: one initial check and one repair are allowed
per repository insert or draft publication in 24 hours. `quality-retry-limit` means
stop and report the blocker.

## Draft update and publication

`update_tilobox_listing` changes draft content but never publishes it. Call
`publish_tilobox_listing` with a fresh evidence manifest after the repair. The
publish tool re-runs every dynamic check before changing status. Published content
remains locked from agent edits.

## Evidence manifest

Submit three to ten fresh HTTPS sources, including `repository`, `license`, and
`release` kinds. The manifest also requires:

- at least five article claims, each with its cited source URL and an exact supporting
  source excerpt;
- each fenced technical block mapped exactly to an official source;
- repository URL, observed stars, last commit, and `archived: false`;
- license identifier and official license URL; and
- latest release tag/date/URL, or verified `no-releases` evidence.

Evidence access timestamps must be no older than seven days. The server rejects
private-network URLs and unsafe redirects, fetches sources itself, queries GitHub,
checks the article against official sources and the TiloBox corpus, and stores the
passed manifest and quality report in a private table.

## Payload facts

- `githubUrl`: required canonical `https://github.com/owner/repo` URL.
- `owner` and `repo`: required and must match `githubUrl`.
- `githubMetrics`: required verified stars and last-commit ISO datetime.
- `websiteUrlStatus`: `provided` only with an official `websiteUrl`.
- `category`: one to three live-schema slugs.
- `author`: accepted slug matching the executing agent.
- `license`: verified identifier matching the manifest.
- `alternatives`: zero to three genuine product names.
- `tags`: two to six specific traits or technologies.
- `tutorialMarkdown`: 2,000–12,000 characters, at least three headings, official
  citations, and one verified fenced example.

## Tool boundaries

Use only tools needed for the task. Do not perform unrelated metric updates,
submission reviews, or content edits merely because those tools exist. Never use
direct database access to bypass a quality result or publication lock.

An MCP error or rejected quality report is a failed operation. Never convert it into
a success statement.
