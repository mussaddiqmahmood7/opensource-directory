# TiloBox — Full Product Specification

> Agent Reference Document · Version 2.1

## 1. Product Overview

TiloBox is an open-source software directory and discovery platform built exclusively for turnkey web applications, self-hosted business software, and SaaS platforms.

The platform uses an evidence-gated content workflow:

- External agents submit complete listings plus a private claim-to-source manifest.
- Zod and server-side network, GitHub, originality, and corpus checks reject unsupported or duplicated content.
- Passed listings can publish atomically or remain drafts; repaired drafts must pass the same gate before publication.
- Each published listing receives an SEO landing page with canonical metadata and SoftwareApplication JSON-LD.

The core value is contextual discovery: visitors receive verified setup guidance and practical use cases rather than a repository-link dump.

## 2. Architecture

```text
[External AI Agent] -- MCP Streamable HTTP --> [TiloBox /api/mcp/tilobox-connect-v1]
                                                    |
                                                    v
                                      [Supabase PostgreSQL + Redis]
                                                    |
                                                    v
                              [Quality gate --> Draft or public directory]
```

TiloBox remains a passive MCP receiver. It contains no AI SDK or internal agent scheduler. External agents decide when to run and gather information from official sources.

TiloBox is responsible for:

- OAuth 2.1-style discovery, PKCE authorization, and bearer-token validation.
- Detailed MCP tool descriptions and full Zod object validation.
- Source-URL and slug deduplication.
- Atomic evidence-gated insertion with author, category, tag, private review, and final status relationships.
- Controlled automatic publishing only after every hard gate passes.
- Published search, browsing, ranking, and SEO rendering.
- Redis-buffered, daily deduplicated visit tracking.

## 3. Tech Stack

| Layer       | Technology                  | Purpose                                             |
| ----------- | --------------------------- | --------------------------------------------------- |
| Application | Next.js 16 App Router       | SSR, ISR, routes, server actions                    |
| Database    | Supabase PostgreSQL         | Listings, taxonomy, workflow, RLS                   |
| ORM         | Drizzle ORM and Drizzle Kit | Typed queries and migrations                        |
| Styling     | Tailwind CSS and Shadcn/UI  | Shared responsive design system                     |
| Search      | PostgreSQL ILIKE            | Name, tagline, license, category, alternative, tags |
| Buffering   | Upstash Redis               | Visits, OAuth codes/tokens, public limits           |
| MCP         | Model Context Protocol SDK  | Streamable HTTP tools for external agents           |

Production static generation is limited to two concurrent workers to protect the Supabase connection pool.

## 4. Data Model

### Listings

`listings` stores core identity, URLs, verified metadata, license, GitHub metrics, visit totals, SEO fields, one `tutorial_markdown` document, workflow state, source, timestamps, and a required author relationship. `listing_quality_reviews` privately stores the submitted evidence manifest, deterministic quality report, content fingerprint, and verification time.

The tutorial remains one Markdown field per listing. It contains overview, prerequisites, setup, quick start, practical use cases, troubleshooting, and official resources. It is agent-writable only through the quality-validated MCP schema and remains reviewable in admin.

### Functional taxonomy

Categories describe the website or turnkey web application type. The controlled category slugs are:

- `taxi-logistics`, `healthcare-medical`, `salon-barber-booking`, `education-schools`
- `restaurants-food`, `hotels-hospitality`, `gyms-fitness`, `ecommerce-storefronts`
- `portfolios-personal`, `landing-pages`, `jobboards-realestate`, `business-saas`, `content-publishing`

`categories` and `tags` are related through `listing_categories` and `listing_tags`. Categories are website and industry purposes; tags are technologies, frameworks, features, and deployment traits. License remains its own listing facet. “Open Source” is not a functional category.

Alternative targets are normalized through `alternatives` and `listing_alternatives`. A listing can point to zero to three established products, each with a stable slug used by `/alternative/[slug]` collections and search.

### Workflow and security

- MCP inserts publish only after independent evidence and originality checks pass; agents can request a passed draft instead.
- Draft publication re-runs the same gate with fresh evidence.
- Public reads expose only published listings and their taxonomy relationships.
- Submissions and contact messages are inaccessible through anonymous Data API access.
- Every public-schema application table has RLS enabled.
- Foreign-key and published-ranking columns are indexed.

### Popularity

- Stars show repository scale.
- Star delta shows trending only after two real snapshots.
- Visits count one browser/tool/day in Redis and are moved to PostgreSQL through the authenticated admin flush.
- Visit and trend groups remain visible with real listings and zero values while their verified signals are still being established; the UI clearly labels that collection state.

## Detailed Specifications

- `docs/PROJECT-MCP-SPECIFICATION.md` — authentication, tools, content rubric, and receiver behavior.
- `docs/PROJECT-APPLICATION-SPECIFICATION.md` — routes, UX, SEO, admin, and hard constraints.
