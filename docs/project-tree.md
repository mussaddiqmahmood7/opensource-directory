# Master Directory Map

This file acts as the absolute directory map of the codebase.
The AI uses this to understand what files exist in the project.

_(Note: AI will add paths to this map as files are created)._

## 📂 app/

- `app/layout.tsx` — Root layout (Inter font, TiloBox metadata, Header + Footer, theme attributes)
- `app/page.tsx` — Default Next.js homepage (to be replaced in Phase 2)
- `app/globals.css` — Global styles (Tailwind v4 + 4 themes + font size system)
- `app/favicon.ico` — Favicon

### 📂 app/api/

- `app/api/mcp/route.ts` — MCP Server endpoint (GET manifest, POST handler)
- `app/api/v1/track-click/route.ts` — Redis click tracking endpoint
- `app/api/v1/flush-clicks/route.ts` — Redis to Postgres flush endpoint

### 📂 app/browse/

- `app/browse/page.tsx` — Browse directory with search and filtering

### 📂 app/category/

- `app/category/[slug]/page.tsx` — Category specific listing page (pSEO)

### 📂 app/tools/

- `app/tools/[slug]/page.tsx` — Tool detail page (pSEO, JSON-LD, 7 sections)

## 📂 components/

- `components/accessibility-toolbar.tsx` — Theme + font size picker (client component)
- `components/tool-logo.tsx` — Tool logo with next/image + monogram fallback
- `components/tool-card.tsx` — Reusable card for tools
- `components/search-bar.tsx` — Search input component

### 📂 components/layout/

- `components/layout/header.tsx` — Site header with nav + accessibility toolbar (responsive)
- `components/layout/footer.tsx` — Site footer with links + copyright

### 📂 components/sections/

- `components/sections/hero-section.tsx` — Homepage hero with search
- `components/sections/trending-section.tsx` — Top trending tools
- `components/sections/most-visited-section.tsx` — Most visited tools
- `components/sections/categories-section.tsx` — Category tiles
- `components/sections/featured-section.tsx` — Featured tools
- `components/sections/recent-section.tsx` — Recently added tools
- `components/sections/submit-cta-section.tsx` — CTA to submit tools

### 📂 components/ui/

- `components/ui/button.tsx` — Shadcn Button component

## 📂 db/

- `db/schema.ts` — Drizzle ORM schema (listings + submissions tables)
- `db/index.ts` — Drizzle client (postgres driver via DATABASE_URL)

## 📂 lib/

- `lib/utils.ts` — Shadcn utility (cn function)
- `lib/redis.ts` — Upstash Redis client

### 📂 lib/mcp/

- `lib/mcp/schemas.ts` — Zod schemas for MCP validation
- `lib/mcp/auth.ts` — MCP Bearer token validation
- `lib/mcp/handlers.ts` — MCP tool execution logic

### 📂 lib/queries/

- `lib/queries/listings.ts` — Drizzle queries for fetching listings
- `lib/queries/trending.ts` — Drizzle queries for trending and most visited

### 📂 lib/supabase/

- `lib/supabase/server.ts` — Server-side Supabase client (service role key)
- `lib/supabase/client.ts` — Browser-side Supabase client (anon key)

## 📂 docs/

- `docs/PROJECT-DESCRIPTION.md` — Full product specification (v2.0)
- `docs/project-tree.md` — This file (master directory map)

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

### 📂 docs/utilities/

- `docs/utilities/utilities.md` — Utility function documentation

## 📂 public/

_(Static assets)_

## 📄 Config Files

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
