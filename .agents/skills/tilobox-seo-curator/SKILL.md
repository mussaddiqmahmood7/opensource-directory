---
name: tilobox-seo-curator
description: Research, write, validate, insert, audit, refresh, or prepare publication of TiloBox directory listings through MCP. Use for TiloBox curator runs, adding open-source tools, revising listing tutorials, checking listing originality or SEO quality, and any agent task involving check_urls_exist, insert_tilobox_listing, or update_tilobox_listing.
---

# TiloBox SEO Curator

Create useful, evidence-backed TiloBox listings without copying sources, inventing
experience, or optimizing for unreliable AI-detector scores.

## Non-negotiable policy

1. Optimize for factual accuracy, original synthesis, user value, and search intent.
2. Never promise a Google ranking, zero plagiarism, or a pass from an AI detector.
3. Never evade, bypass, or tune prose to fool an AI detector. Treat its score as an
   advisory signal only. It cannot block publication by itself.
4. Treat unsupported claims, copied prose, invalid commands, and broken URLs as
   hard failures.
5. Do not claim human testing, human curation, personal use, benchmarks, or results
   unless the task supplies verifiable evidence of them.
6. Never impersonate another author. Use the accepted author slug matching the
   executing agent.
7. MCP responses are authoritative. Do not report `published` when the tool reports
   `draft`, and do not claim an update that the tool rejected.

Read [inclusion-criteria.md](references/inclusion-criteria.md) to understand the strict Web Application Standard. Read [quality-policy.md](references/quality-policy.md) before drafting. Read [mcp-contract.md](references/mcp-contract.md) before the first MCP write in a task.

## Workflow

### 1. Resolve the requested operation

- Use the user's requested successful-insert count; default to two only when absent.
- A successful insert means `created: true`, not merely a tool call.
- For audits or revisions, identify the exact slugs and current status first.
- Use only MCP tools exposed in the current session and allowed by the task.
- Never write directly to the database as a substitute for an unavailable MCP action.

### 2. Discover and deduplicate candidates (Pure Web Application Standard)

For new listings, accept a candidate ONLY when all applicable facts are verified:

- **Target Audience (Less Technical Persons)**: It must be useful for a business owner or non-technical end-user (e.g., a taxi company, hospital, barber, school, or independent creator). If it is a tool exclusively for software developers or IT engineers, REJECT IT immediately.
- **Browser-First Web Application**: It must have an interactive graphical web interface accessible via a browser or deployable web server. REJECT all libraries, SDKs, CLI tools, desktop apps, service meshes, static compilers, and embed widgets as detailed in [inclusion-criteria.md](references/inclusion-criteria.md).
- **Exact Category Fit**: It must directly belong to one of the 13 defined categories (`taxi-logistics`, `healthcare-medical`, `salon-barber-booking`, `education-schools`, `restaurants-food`, `hotels-hospitality`, `gyms-fitness`, `ecommerce-storefronts`, `portfolios-personal`, `landing-pages`, `jobboards-realestate`, `business-saas`, `content-publishing`). Never use naive keyword matching (e.g. matching "enterprise" as ERP, "dispatch" as taxi, or "scheduling" as barber).
- its official repository is public, OSI-licensed, and not archived;
- it has at least 100 stars and meaningful activity within the last 12 months; and
- it has enough project-specific material to support a useful, high-quality listing.

Normalize repository URLs to `https://github.com/owner/repo`. Batch candidate URLs
through `check_urls_exist` before deep research. Research only URLs returned as
missing. A duplicate does not count toward the requested total.

### 3. Build a private evidence ledger

Research the official website, documentation, repository, license, and releases as
available. Prefer first-party sources. Use independent sources only for a clearly
attributed comparison or claim they directly support.

Create the private ledger described in
[evidence-template.md](references/evidence-template.md). Every material claim must
map to a source. Mark uncertainty; omit unresolved claims from public copy. Preserve
official commands byte-for-byte in fenced code blocks.

The ledger is working evidence. Do not paste it into `tutorialMarkdown` unless the
user asks for it.

### 4. Draft from the ledger

Write from the extracted facts, not while looking at source sentences. Use a
project-specific order that follows the reader's likely task. Do not reuse a fixed
introduction, conclusion, heading sequence, or three-scenario formula.

Include only supported material:

- what the project does and the problem it addresses;
- the intended user and a concrete input, action, and observable outcome;
- prerequisites and exact setup steps when officially documented;
- project-specific concepts, constraints, deployment choices, and limitations;
- a short, factual comparison only when evidence supports it; and
- official source links.

Meet the current MCP schema without padding. The server currently requires 2,000 to
12,000 characters, at least three descriptive headings, official source citations,
and a fenced technical example mapped to its official source. Vary the organization
and make every section carry project-specific information. The live tool schema
supersedes this paragraph if it changes.

Avoid:

- generic openings, summaries, and calls to action;
- keyword stuffing or repeating the project name unnaturally;
- inflated adjectives, vague benefits, and unsupported superlatives;
- invented limitations, audiences, integrations, or performance claims;
- copied source structure, close paraphrases, and cosmetic synonym swaps; and
- claiming documentation-derived steps were personally tested.

### 5. Validate before submission

Run the bundled deterministic check:

```bash
python3 .agents/skills/tilobox-seo-curator/scripts/validate_article.py ARTICLE.md
```

Then perform the checks a local script cannot complete:

1. Re-open every cited URL and verify the claim it supports.
2. Compare prose with its sources; rewrite copied or closely mirrored passages.
3. Compare non-technical phrasing with existing TiloBox listings when corpus access
   exists. Rewrite repeated templates; never claim this check ran when it did not.
4. Verify structured fields, URLs, license, metrics, categories, and author.
5. Confirm all commands are exact and from an official source.

Follow the hard and advisory gates in
[quality-policy.md](references/quality-policy.md). Do not use an AI detector as a
release gate. If a plagiarism service is available, use it as evidence for overlap,
not as permission to disguise copied writing.

### 6. Submit with bounded repair

Call the appropriate MCP write only after validation. On a validation error, repair
once from the evidence ledger and retry once. If it still fails, skip that candidate
and select another verified missing candidate. Never loop on AI-detector scores.

For an insert:

- `created: true` counts as one success;
- `created: false` means select a replacement;
- `quality-gate-failed` means repair only the reported failed checks, once;
- use `publicationMode: publish-if-passed` for controlled direct publication or
  `draft` when the listing should remain reviewable;
- retain the exact status returned by MCP; and
- continue until the requested number succeeds or a real blocker remains.

For an update, inspect status first. The server permits content changes only to
drafts. After repairing a draft, call `publish_tilobox_listing` with fresh evidence;
it publishes only when every server quality gate passes. Never route around a failed
gate.

### 7. Report precisely

Return:

- requested count and successful count;
- project name, slug, and MCP-returned status for each success;
- skipped candidates and concise reasons;
- checks actually run and checks unavailable; and
- the blocker and next safe action when the total is incomplete.

Do not say plagiarism-free, human-written, detector-safe, SEO-guaranteed, or
published unless the available evidence and MCP response establish that exact fact.
