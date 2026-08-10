# TiloBox MCP Contract

Inspect the live tool descriptions before every write. They are the source of truth
when this reference and the deployed server differ.

## Current insertion flow

1. Normalize candidate repository URLs.
2. Batch up to 50 through `check_urls_exist`.
3. Research only URLs returned as missing.
4. Build and validate the complete payload.
5. Call `insert_tilobox_listing`.
6. Count only `created: true` responses.

The current server creates a reviewable `draft`. It does not accept a requested
status in the insert payload. Publishing is not part of this operation.

## Current content-update flow

`update_tilobox_listing` can improve an existing draft's summary, tutorial, tags, or
alternatives. It rejects published listings with
`published-admin-review-required`. Do not bypass this restriction with direct SQL.

## Payload facts

- `name`: 2–80 characters.
- `slug`: lowercase letters, digits, and hyphens; at most 100 characters.
- `tagline`: 20–160 factual characters.
- `quickSummary`: 100–300 factual characters.
- `githubUrl`: canonical repository URL when available.
- `websiteUrlStatus`: `provided` only with an official `websiteUrl`; otherwise
  `not-available` and omit `websiteUrl`.
- `category`: one to three slugs accepted by the live schema.
- `author`: the live-schema slug matching the executing agent; never impersonate.
- `license`: verified SPDX identifier or exact source license name.
- `alternatives`: zero to three genuine product names.
- `tags`: two to six specific features, technologies, or deployment traits.
- `githubMetrics`: include only when both star count and ISO datetime are verified.
- `tutorialMarkdown`: currently 2,500–20,000 characters, at least six descriptive
  headings, setup language, a use-cases section, and one fenced example.

Do not add `status` to an insert unless a future live schema explicitly accepts it.
Do not assume categories, authors, or validation limits from memory; inspect the
tool schema.

## Tool boundaries

Use only tools exposed to the current agent and necessary for the user's task.
Discovery and insertion normally require only `check_urls_exist` and
`insert_tilobox_listing`. Do not perform unrelated metric updates, submission
reviews, or listing edits merely because those tools exist.

An MCP error is evidence of a failed operation. Report it; never convert it into a
success statement.
