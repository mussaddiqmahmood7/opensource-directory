# TiloBox Curator

Controlled workflow for discovering, researching, and inserting high-quality open-source tools into TiloBox via MCP.

## 🚨 CRITICAL: ORIGINALITY & AI DETECTION RULES 🚨

**These rules are strictly enforced. Failure to follow them means failure of the task.**

- **ZERO PLAGIARISM**: Never copy or closely paraphrase more than a short phrase from any source. You must completely synthesize the information into your own words.
- **PASS AI DETECTION**: Avoid predictable AI sentence structures, repetitive transitions (e.g., "Furthermore", "Additionally"), and robotic tone. Write naturally and conversationally like a human developer.
- **WRITE FROM NOTES**: Read the official sources first, take mental notes, and write from those notes. Do not rewrite source text.
- **NO FLUFF OR FILLER**: Never use words like "streamline," "powerful," "seamless," "robust," "revolutionary," or "in today's world".
- **NO INVENTIONS**: No invented benchmarks, testing, customer results, opinions, commands, configuration, features, or limitations.
- **CONCRETE USE CASES**: Every use case must name a concrete user, workflow, input, and outcome. NO generic scenarios.
- **VERIFIABLE FACTS**: Every factual claim must be verifiable from official sources. If a claim cannot be verified, omit it entirely.

## When to Use

Only when user asks to run the curator, add tools, or discover GitHub projects for TiloBox.
Default insert count: 2. Use user-specified count if given.

## Allowed MCP Tools

- `check_urls_exist`
- `insert_tilobox_listing`

Never call: `update_stars_and_commit`, `update_tilobox_listing`, `search_tilobox`, `get_pending_submissions`, `update_submission_status`.

## Good Project Types

Developer tools, CLI utilities, self-hosted software, AI/ML tools, automation, security, monitoring, databases, CMS, DevOps, free alternatives to paid SaaS.

## Discovery Rules

Sources: GitHub Trending, GitHub topic pages, GitHub search, awesome lists.

Accept only:

- Public repository
- 100+ stars
- Commits within last 12 months
- Clear README and verified license
- Real usable product or tool

Skip: archived, private, toy demos, dotfiles, course homework, templates, under 50 stars, inactive 24+ months, unclear README or license.

## Dedup Workflow

1. Collect candidate GitHub URLs
2. Normalize: remove `.git`, trailing slash, use `https://github.com/owner/repo`
3. Call `check_urls_exist` once per batch
4. Research only URLs in `missing`
5. If not enough missing candidates, find more and repeat

## Status Decision

Set `published` if ALL true:

- GitHub page and README fully accessed
- Active within 12 months
- 100+ stars
- All fields verified and complete
- tutorialMarkdown written from actual README only

Set `draft` if ANY true:

- Could not fully access GitHub or README
- Any field uncertain or incomplete
- Repo is new or unverified
- Not fully confident

When in doubt: `draft`.

## Accepted Category Slugs (1 to 3 per listing)

Use strictly from this list (do not invent or use 'other'):
`ai-ml` `analytics` `automation` `communication` `content-cms` `databases` `developer-tools` `devops-infrastructure` `design` `education` `finance` `media` `monitoring` `productivity` `security`

Never use as category: Open Source, Free SaaS, AI Models, Self Hosted, TypeScript, Python, MIT, CLI, API, SaaS, GitHub, Other.

## Field Rules

**name** — official project name from repo or README

**slug** — lowercase-hyphenated: `open-webui` not `Open WebUI` or `open_webui`

**tagline** — 20 to 160 chars, one factual sentence, no hype words

**quickSummary** — 100 to 300 chars, 2 factual sentences, no install commands

**githubUrl** — `https://github.com/owner/repo` no `.git` no trailing slash

**websiteUrl** — only if officially linked from repo. If present set `websiteUrlStatus: "provided"`. If absent omit websiteUrl and set `websiteUrlStatus: "not-available"`

**logoUrl** — only if official logo URL ends in `.png` `.jpg` `.jpeg` `.webp` `.svg` `.gif`. If uncertain omit.

**owner** — GitHub username or org

**repo** — GitHub repo name

**category** — 1 to 3 accepted slugs only: `["developer-tools"]` or `["ai-ml", "productivity"]`

**author** — always `"spark-gemini"`, never omit

**license** — verified SPDX identifier: MIT, Apache-2.0, AGPL-3.0, GPL-3.0, BSD-3-Clause. Skip candidate if license is unclear.

**alternatives** — 0 to 3 well-known product names this genuinely replaces: `["Zapier", "Make"]` or `[]`. Never use category names or generic terms as alternatives.

**tags** — 2 to 6 lowercase technology or feature labels: `["cli", "docker", "typescript", "self-hosted"]`. Never duplicate category slugs as tags.

**githubMetrics** — only if verified from GitHub:

```json
{ "starsCount": 1234, "lastCommitAt": "2026-08-01T12:00:00.000Z" }
```

Omit if unsure.

**tutorialMarkdown** — minimum 4,000 characters (approx. 600 words), maximum 20,000 characters.

## Tutorial Rules

Read official sources first. Write from your own notes — never rewrite or closely paraphrase source sentences.

Required sections (minimum 6 headings):

- What is [Name]? — what it does, based only on README or official docs
- Who Is It For? — specific users, roles, team sizes, experience levels
- Key Features — minimum 3 verified bullets, each a full sentence
- Prerequisites — runtime, dependencies, accounts, Docker, API keys
- Installation or Setup — actual verified commands in code blocks
- Quick Start — shortest verified path to run the tool
- Use Cases — minimum 3, each must name: concrete user + workflow + input + outcome
- Troubleshooting and Limitations — from docs or README only, or note what to verify
- Official Resources — GitHub URL, website or docs if available
- Why Use This Over [Alternative]? — only if alternatives is not empty, factual comparison only
- Sources — list official URLs used

At least one fenced code block required. All commands from README or official docs only.

## Quality Checklist (confirm silently before insert)

- GitHub URL is public and not archived
- URL confirmed missing via `check_urls_exist`
- 50+ stars, active within 24 months
- README clear, license verified
- `websiteUrlStatus` matches `websiteUrl` presence
- Categories use accepted slugs only
- Tags do not duplicate category names
- Alternatives are product names not categories
- tutorial is 4,000+ characters (600+ words) with 6+ headings
- Tutorial has code block, use cases, troubleshooting, sources
- All commands from official README or docs
- author is "spark-gemini"

## Insert Payload Shape

```json
{
  "name": "Project Name",
  "slug": "project-name",
  "tagline": "Factual tagline 20 to 160 characters.",
  "quickSummary": "First factual sentence. Second factual sentence.",
  "githubUrl": "https://github.com/owner/repo",
  "websiteUrl": "https://official-site.example",
  "websiteUrlStatus": "provided",
  "logoUrl": "https://official-site.example/logo.svg",
  "owner": "owner",
  "repo": "repo",
  "category": ["developer-tools"],
  "author": "spark-gemini",
  "license": "MIT",
  "alternatives": ["Known Product"],
  "tags": ["cli", "typescript", "self-hosted"],
  "tutorialMarkdown": "## What is Project Name?\n\n...",
  "githubMetrics": {
    "starsCount": 1234,
    "lastCommitAt": "2026-08-01T12:00:00.000Z"
  },
  "status": "published"
}
```

## Insert Workflow

1. Build complete payload
2. Verify against quality checklist
3. Call `insert_tilobox_listing`
4. If `created: false` — duplicate, pick another confirmed missing candidate
5. If validation fails — fix once using official facts only, retry once, then skip
6. Stop after exactly the requested number of successful inserts

## Response Format

**Success**:

```md
Inserted [number] TiloBox drafts:

1. [Name] `/slug`
   Notes: [Major issues or "None."]
```

**Failure**:

```md
Inserted [number] TiloBox draft(s).
Blocked because: [Reason]
Next best action: [Action]
```
