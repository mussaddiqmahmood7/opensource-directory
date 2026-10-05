# Master Directory Map

This file acts as the absolute directory map of the codebase.
The AI uses this to understand what files exist in the project.

_(Note: AI will add paths to this map as files are created)._

## 📂 app/

- `app/layout.tsx` — Root layout (Inter font, TiloBox metadata, Header + Footer, theme attributes)
- `app/page.tsx` — Dynamic homepage composing discovery, submission, and contact sections
- `app/globals.css` — Global styles (Tailwind v4 + 5 themes + font size and alternating section surfaces)
- `app/favicon.ico` — Favicon
- `app/sitemap.ts` — Published-tool and non-thin collection sitemap using truthful modification dates
- `app/about/page.tsx` — Short founder story with GitHub avatar and profile links

### 📂 app/api/

- `app/api/mcp/route.ts` — Retired generic MCP endpoint (returns 404)
- `app/api/mcp/tilobox-connect-v1/route.ts` — Unique authenticated Streamable HTTP MCP endpoint
- `app/api/mcp/oauth/authorize/route.ts` — OAuth authorization-code endpoint with signed-in owner approval
- `app/api/mcp/oauth/token/route.ts` — OAuth PKCE token and refresh-token endpoint
- `app/.well-known/oauth-protected-resource/route.ts` — Public OAuth protected-resource metadata
- `app/.well-known/oauth-protected-resource/api/mcp/tilobox-connect-v1/route.ts` — Path-specific protected-resource metadata alias
- `app/.well-known/oauth-authorization-server/route.ts` — Public OAuth authorization-server metadata
- `app/.well-known/openid-configuration/route.ts` — OAuth compatibility discovery metadata
- `app/api/v1/track-click/route.ts` — Daily browser-deduplicated Redis visit tracking endpoint
- `app/api/v1/contact/route.ts` — Validated and rate-limited public contact endpoint

### 📂 app/admin/

- `app/admin/layout.tsx` — Admin dashboard layout
- `app/admin/page.tsx` — Admin dashboard overview
- `app/admin/logout-button.tsx` — Logout button client component
- `app/admin/messages/page.tsx` — Admin contact messages UI
- `app/admin/actions.ts` — Authenticated GitHub and visit-stat synchronization actions
- `app/admin/components/flush-visit-stats-button.tsx` — Manual Redis visit-stat sync control

### 📂 app/admin/listings/

- `app/admin/listings/page.tsx` — Admin listings table
- `app/admin/listings/listing-actions.tsx` — Listing actions client component
- `app/admin/listings/admin-listing-columns.tsx` — Admin listing data table columns
- `app/admin/listings/[id]/page.tsx` — Admin edit listing page
- `app/admin/listings/[id]/edit-form.tsx` — Admin edit listing form

### 📂 app/login/

- `app/login/page.tsx` — Admin login page

### 📂 app/browse/

- `app/browse/page.tsx` — Browse directory with search and filtering

### 📂 app/submit/

- `app/submit/page.tsx` — Public tool submission form with Turnstile

### 📂 app/tools/

- `app/tools/[slug]/page.tsx` — Tool detail page (pSEO, JSON-LD, 7 sections)

## 📂 components/

- `components/accessibility-toolbar.tsx` — Theme + font size picker (client component)
- `components/brand-mark.tsx` — Theme-aware SVG mark derived from the favicon
- `components/tool-logo.tsx` — Square tool logo and landscape project preview with resilient monogram fallback
- `components/tool-card.tsx` — Reusable premium card for tools
- `components/tool-detail-content.tsx` — Responsive visual content for tool landing pages
- `components/tutorial-content.tsx` — Guided markdown learning UI with VS Code-style copyable code blocks and compact media
- `components/visit-tracker.tsx` — Client trigger for deduplicated tool-detail visits
- `components/search-bar.tsx` — Search input component
- `components/search-experience-provider.tsx` — Cross-route search draft and focus handoff state
- `components/listing-columns.tsx` — Data table column definitions for listings
- `components/pagination-controls.tsx` — Standalone pagination controls for grid view
- `components/view-toggle.tsx` — Toggle between grid and table views
- `components/browse-filters.tsx` — URL-synced category, license, and popularity filters
- `components/browse-filter-dropdowns.tsx` — Modular category, license, popularity, and alternative filter dropdowns

### 📂 components/layout/

- `components/layout/header.tsx` — Site header with nav + accessibility toolbar (responsive)
- `components/layout/footer.tsx` — Site footer with links + copyright

### 📂 components/sections/

- `components/sections/hero-section.tsx` — Homepage hero with search
- `components/sections/trending-section.tsx` — Top trending tools
- `components/sections/most-visited-section.tsx` — Most visited tools
- `components/sections/categories-section.tsx` — Top-five category, license, alternative, star, visit, and trend directory groups
- `components/sections/featured-section.tsx` — Featured tools
- `components/sections/recent-section.tsx` — Recently added tools
- `components/sections/top-visited-table-section.tsx` — Table view of top visited tools
- `components/sections/top-trending-table-section.tsx` — Table view of top 10 trending tools
- `components/sections/submit-cta-section.tsx` — CTA to submit tools
- `components/sections/contact-section.tsx` — Homepage contact form and response states

### 📂 components/ui/

- `components/ui/button.tsx` — Shadcn Button component
- `components/ui/container.tsx` — Shared layout wrapper for standardized max-width and padding
- `components/ui/data-table.tsx` — Reusable TanStack data table component
- `components/ui/table.tsx` — Shadcn Table primitives
- `components/ui/input.tsx` — Shadcn Input primitive
- `components/ui/select.tsx` — Animated Shadcn/Radix select primitives
- `components/ui/tool-card-skeleton.tsx` — Skeleton loaders for tool cards and sections
- `components/ui/multi-select-dropdown.tsx` — Accessible searchable multi-select menu

## 📂 db/

- `db/schema.ts` — Relational Drizzle schema for listings, taxonomy, alternatives, and authors
- `db/community-schema.ts` — Submission and contact-message Drizzle tables
- `db/quality-schema.ts` — Private listing evidence and quality-review table factory
- `db/index.ts` — Drizzle client (postgres driver via DATABASE_URL)

## 📂 drizzle/

- `drizzle/0000_lethal_hemingway.sql` — Initial database schema migration
- `drizzle/0001_add_contact_messages.sql` — Contact messages table, constraints, index, RLS, and privileges
- `drizzle/meta/0001_snapshot.json` — Drizzle schema snapshot for the contact migration
- `drizzle/0002_relational_taxonomy_indexes.sql` — Idempotent taxonomy migration, functional remap, indexes, constraints, grants, and RLS
- `drizzle/meta/0002_snapshot.json` — Relational taxonomy schema snapshot
- `drizzle/0003_normalized-alternatives.sql` — Alternative target normalization, migration, RLS, and indexes
- `drizzle/meta/0003_snapshot.json` — Normalized alternatives schema snapshot
- `drizzle/0005_nasty_apocalypse.sql` — Private evidence-review table, fingerprint constraint, RLS, and revoked public access
- `drizzle/meta/0005_snapshot.json` — Evidence-gated listing schema snapshot

## 📂 lib/

- `lib/utils.ts` — Shadcn utility (cn function)
- `lib/redis.ts` — Upstash Redis client
- `lib/taxonomy.ts` — Human-readable category and tag name normalization
- `lib/queries/listings.ts` — Stable listing-query export surface and core retrieval
- `lib/queries/listing-query-shared.ts` — Shared relational projections and result formatting
- `lib/queries/listing-search.ts` — Published directory text search
- `lib/queries/listing-table.ts` — Browse/admin table filters, sorting, and pagination
- `lib/queries/listing-taxonomy.ts` — Category and alternative collection queries

### 📂 lib/actions/

- `lib/actions/admin-listings.ts` — Server actions for managing listings

### 📂 lib/mcp/

- `lib/mcp/schemas.ts` — Zod schemas for MCP validation
- `lib/mcp/evidence-schemas.ts` — Private evidence-manifest and publication-mode schemas
- `lib/mcp/directory-revalidation.ts` — Published directory, collection, tool, and sitemap cache invalidation
- `lib/mcp/safe-source-fetch.ts` — SSRF-resistant bounded public HTTPS evidence retrieval
- `lib/mcp/content-similarity.ts` — Source/corpus overlap, code extraction, and content fingerprints
- `lib/mcp/github-evidence-check.ts` — GitHub repository, activity, license, metric, and release verification
- `lib/mcp/listing-quality-gate.ts` — Server-enforced evidence, GitHub, plagiarism, and duplication checks
- `lib/mcp/quality-attempts.ts` — Redis-backed one-repair quality-attempt budget
- `lib/mcp/auth.ts` — Service/OAuth bearer validation, canonical resources, scopes, origins, and CORS
- `lib/mcp/server-route.ts` — Scope-aware Streamable HTTP MCP transport and tool registration
- `lib/mcp/handlers.ts` — Stable MCP handler export surface
- `lib/mcp/listing-read-handlers.ts` — Listing search, URL checks, and single metric updates
- `lib/mcp/listing-write-handlers.ts` — Evidence-gated insertion, draft repair, and controlled publication
- `lib/mcp/submission-handlers.ts` — Pending-submission reads and status updates
- `lib/mcp/taxonomy-records.ts` — Transactional MCP author/category/tag relationship helpers

### 📂 lib/seo/

- `lib/seo/collection-indexing.ts` — Shared minimum-item threshold and robots policy for pSEO collections

### 📂 lib/queries/

- `lib/queries/listings.ts` — Drizzle queries for fetching listings
- `lib/queries/trending.ts` — Drizzle queries for trending and most visited
- `lib/queries/stats.ts` — Cached category, license, and popularity counts
- `lib/queries/admin-listing-detail.ts` — Full relational listing detail for admin editing

### 📂 lib/supabase/

- `lib/supabase/server.ts` — Server-side Supabase client (service role key)
- `lib/supabase/client.ts` — Browser-side Supabase client (anon key)
- `lib/supabase/middleware.ts` — Middleware Supabase client

## 📂 .agents/

- `.agents/AGENTS.md` — Universal project rules, including mandatory curator-skill activation
- `.agents/skills/tilobox-seo-curator/SKILL.md` — Canonical Codex and Gemini listing workflow
- `.agents/skills/tilobox-seo-curator/agents/openai.yaml` — Codex skill UI metadata
- `.agents/skills/tilobox-seo-curator/references/quality-policy.md` — Hard and advisory listing quality gates
- `.agents/skills/tilobox-seo-curator/references/evidence-template.md` — Private claim-to-source ledger template
- `.agents/skills/tilobox-seo-curator/references/mcp-contract.md` — Current MCP payload and status rules
- `.agents/skills/tilobox-seo-curator/scripts/validate_article.py` — Deterministic Markdown preflight checker

## 📂 docs/

- `docs/PROJECT-DESCRIPTION.md` — Product overview, architecture, stack, and schema
- `docs/PROJECT-MCP-SPECIFICATION.md` — MCP authentication, tool, and receiver specification
- `docs/PROJECT-APPLICATION-SPECIFICATION.md` — Routes, UX, SEO, themes, admin, environment, and constraints
- `docs/project-tree.md` — This file (master directory map)
- `docs/prompts/NEW-INSERT.md` — Compatibility pointer to the canonical TiloBox curator skill

### 📂 docs/phases/

- `docs/phases/PHASE-STATUS.md` — Phase tracker (single source of truth for build progress)
- `docs/phases/phase-1.md` — Phase 1: Foundation & Infrastructure spec
- `docs/phases/phase-2.md` — Phase 2: Content & Discovery spec
- `docs/phases/phase-3.md` — Phase 3: MCP Server spec
- `docs/phases/phase-4.md` — Phase 4: Community & Admin spec

### 📂 docs/modules/

- `docs/modules/modules.md` — Module-specific logic index
- `docs/modules/shared.md` — Shared module documentation
- `docs/modules/database.md` — Database layer documentation
- `docs/modules/listings.md` — Listings module documentation
- `docs/modules/mcp.md` — MCP module documentation
- `docs/modules/submissions.md` — Submissions module documentation
- `docs/modules/contact.md` — Contact form, API, and storage documentation

### 📂 docs/common/

- `docs/common/common.md` — Common utilities documentation

### 📂 docs/components/

- `docs/components/business-components.md` — Business component docs
- `docs/components/dumb-components.md` — Presentational component docs

### 📂 docs/pages/

- `docs/pages/pages.md` — Page-level documentation

### 📂 docs/sections/

- `docs/sections/sections.md` — Section component documentation

### 📂 docs/server/

- `docs/server/server-actions.md` — Server action documentation

## 📂 .agents/

- `.agents/AGENTS.md` — Global workspace rules and Pure Web Application Standard
- `.agents/skills/tilobox-seo-curator/SKILL.md` — Authoritative SEO curation skill
- `.agents/skills/tilobox-seo-curator/references/inclusion-criteria.md` — Pure Web Application Standard and 13 categories
- `.agents/skills/tilobox-seo-curator/references/quality-policy.md` — Quality gates and content policy
- `.agents/skills/tilobox-seo-curator/references/mcp-contract.md` — MCP evidence manifest and publishing contract
- `.agents/skills/tilobox-seo-curator/scripts/validate_candidate.mjs` — Candidate preflight qualification script
- `.agents/skills/tilobox-seo-curator/scripts/validate_article.py` — Tutorial markdown preflight validation script

## 📂 public/

- `public/banner.png` — Master 16:9 minimalist brand banner (The Obsidian Squircle) for README and social media
- `public/og-default.png` — Default OpenGraph metadata image for social previews and unfurls
- `public/banner-wide.png` — Alternate split-layout brand banner with isometric cube and metadata pills
- `public/banner-platform.png` — Alternate developer ecosystem banner with floating glassmorphic UI cards
- `public/favicon.ico` — Favicon
- `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg` — Next.js starter static vectors

## 📄 Config Files

- `proxy.ts` — Next.js 16 Proxy entry point for Supabase session refresh and admin route protection

- `.env.example` — Environment variable template
- `components.json` — Shadcn/UI config (radix-nova style)
- `drizzle.config.ts` — Drizzle Kit config (PostgreSQL, db/schema.ts)
- `eslint.config.mjs` — ESLint config
- `next.config.ts` — Next.js config (remote image patterns)
- `package.json` — Package manifest (pnpm)
- `postcss.config.mjs` — PostCSS config
- `tsconfig.json` — TypeScript config (strict, @/* alias)
- `.prettierrc` — Prettier config
- `.npmrc` — npm config

---

> **AI Instruction**: To read the detailed 5-line summary (with Dependency Tracking) of any file listed above, check the corresponding module documentation in `docs/modules/[module-name].md`.
