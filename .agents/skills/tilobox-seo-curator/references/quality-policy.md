# TiloBox Content Quality Policy

## Objective

Publish pages that answer a real searcher's task with verified, project-specific
information. Search visibility is an outcome to measure, not a promise an agent can
make at writing time.

## Hard gates

A listing must not proceed when any applicable gate fails:

- The candidate fails the Pure Web Application Standard (is a code library, CLI tool, desktop-only app, devops/service mesh, static compiler, or embed widget; see [inclusion-criteria.md](inclusion-criteria.md)).
- The candidate does not strictly match one of the 13 defined website categories.
- The canonical project URL is broken, private, archived, or already listed.
- The license, project identity, or core function is uncertain.
- A material claim lacks a supporting source.
- An installation command differs from the official command.
- Prose copies or closely follows a source's distinctive wording or structure.
- Structured data conflicts with the article or official sources.
- The article contains invented testing, experience, metrics, popularity, features,
  compatibility, or outcomes.
- The payload violates the live MCP schema.

Fix a hard failure from evidence once. If it remains, skip the candidate or report
the blocker.

## Advisory signals

These signals can trigger inspection but never independently block publication:

- AI-detector probability or phrase flags;
- word count beyond the live schema bounds;
- style-detector labels;
- readability scores; and
- keyword-density scores.

AI detectors estimate patterns; they do not establish authorship, plagiarism,
accuracy, or search quality. Do not rewrite solely to lower their score.

## Originality check

Originality means independent organization and explanation grounded in verified
facts. Product names, license names, commands, API identifiers, and necessary short
technical phrases may match their sources. Explanatory prose must not.

When a corpus or plagiarism checker is available:

1. inspect each highlighted passage rather than trusting one percentage;
2. exclude unavoidable technical strings from prose-overlap judgment;
3. rewrite genuine source or template overlap from the evidence ledger; and
4. record what was checked without claiming universal or permanent clearance.

## Search-quality check

Each page should provide unique value that a searcher can verify, such as exact
prerequisites, a shortest supported workflow, project-specific concepts, meaningful
limitations, version or activity context, and links to primary resources.

Do not pad to a target length, manufacture comparisons, repeat keywords, mass-change
only names in a shared template, or create pages for near-empty query variations.

Use concise headings that describe the task. Keep the title, tagline, summary, body,
categories, tags, and metadata consistent. Internal links must be relevant rather
than inserted to reach a quota.
