# TiloBox — Phase Status Tracker

> **Purpose**: This is the single source of truth for build progress.
> Any agent, in any IDE, reads this file FIRST to know what's been built and what to build next.

---

## Quick Reference

| Phase | Name                        | Status  | Completed By |
| ----- | --------------------------- | ------- | ------------ |
| 1     | Foundation & Infrastructure | ✅ Done | 2026-08-01   |
| 2     | Content & Discovery         | ✅ Done | 2026-08-01   |
| 3     | MCP Server                  | ✅ Done | 2026-08-01   |
| 4     | Community & Admin           | ✅ Done | 2026-08-01   |

---

## How to Use This File

### If you're a new agent picking up work:

1. Read `docs/PROJECT-DESCRIPTION.md` — the full product spec
2. Read `docs/project-tree.md` — what files exist
3. Read THIS file — see which phases are done
4. Read `docs/phases/phase-N.md` for the next pending phase — it has everything you need

### After completing a phase:

1. Update the table above — change status to `✅ Done`, add date and summary
2. Fill in the "Completion Notes" section below for that phase
3. Update `docs/project-tree.md` — add all new files
4. Update `docs/modules/*.md` — add dependency tracking for new components
5. Commit all changes

---

## Completion Notes

### Phase 1 — Foundation & Infrastructure

**Status**: ✅ Done
**Details**: See [phase-1.md](./phase-1.md)

**Files Created:**

- `db/schema.ts` — Drizzle schema (listings + submissions)
- `db/index.ts` — Drizzle client
- `drizzle.config.ts` — Drizzle Kit config
- `lib/supabase/server.ts` — Server Supabase client
- `lib/supabase/client.ts` — Browser Supabase client
- `components/accessibility-toolbar.tsx` — Theme + font picker
- `components/tool-logo.tsx` — Logo with monogram fallback
- `components/layout/header.tsx` — Responsive header
- `components/layout/footer.tsx` — Footer
- `app/tools/[slug]/page.tsx` — Tool detail page (pSEO)

**Files Modified:**

- `app/globals.css` — 4 themes + font size system
- `app/layout.tsx` — Inter font, metadata, Header + Footer
- `next.config.ts` — Remote image patterns

---

### Phase 2 — Content & Discovery

**Status**: ✅ Done
**Details**: See [phase-2.md](./phase-2.md)

**Files Created:**

- `lib/redis.ts` — Upstash Redis client
- `app/api/v1/track-click/route.ts` — Redis click tracking API
- `app/admin/actions.ts` — Manual authenticated Redis visit-stat flush (supersedes the original flush API)
- `lib/queries/listings.ts` — Queries for listings
- `lib/queries/trending.ts` — Queries for trending
- `components/tool-card.tsx` — Shared tool card component
- `components/search-bar.tsx` — Shared search bar
- `components/sections/*.tsx` — 7 homepage sections
- `app/browse/page.tsx` — Browse and search page
- `app/category/[category]/page.tsx` — Dynamic category page

**Files Modified:**

- `app/page.tsx` — Replaced with 7 sections
- `docs/project-tree.md` — Updated tree
- `docs/phases/PHASE-STATUS.md` — Status update
- `docs/modules/*.md` — Updated docs

---

### Phase 3 — MCP Server

**Status**: ✅ Done
**Details**: See [phase-3.md](./phase-3.md)

---

### Phase 4 — Community & Admin

**Status**: ✅ Done
**Details**: See [phase-4.md](./phase-4.md)

**Files Created:**

- `proxy.ts` — Route protection and session refresh
- `lib/supabase/middleware.ts` — Auth middleware client
- `app/login/page.tsx` — Login form
- `app/submit/page.tsx` — Public submission form
- `app/api/v1/submit/route.ts` — Submission API endpoint
- `app/admin/layout.tsx` — Admin layout
- `app/admin/page.tsx` — Admin dashboard
- `app/admin/logout-button.tsx` — Logout button
- `app/admin/listings/page.tsx` — Admin listings table
- `app/admin/listings/listing-actions.tsx` — Row actions
- `app/admin/listings/[id]/page.tsx` — Edit listing page
- `app/admin/listings/[id]/edit-form.tsx` — Edit listing form
- `lib/actions/admin-listings.ts` — Server actions for mutations
- `app/sitemap.ts` — Auto-generated sitemap

---

## Tech Decisions (Locked)

These decisions were made during planning and MUST be followed by all phases:

| Decision        | Choice                               | Rationale                            |
| --------------- | ------------------------------------ | ------------------------------------ |
| Framework       | Next.js 16 (App Router)              | Already scaffolded                   |
| Package Manager | pnpm                                 | Already configured                   |
| Styling         | Tailwind CSS v4 + Shadcn/UI          | Already installed                    |
| ORM             | Drizzle ORM                          | Type-safe, schema-first              |
| Database        | Supabase PostgreSQL                  | Auth + RLS + real-time               |
| Redis           | **Upstash Redis** (`@upstash/redis`) | Serverless, Vercel-native, free tier |
| Auth            | Supabase Auth + `@supabase/ssr`      | Server-side sessions in App Router   |
| MCP             | Official SDK, stateless HTTP route   | Passive receiver, no internal AI     |
| Images          | Zero-upload (constructed URLs)       | No Supabase Storage for images       |
| Themes          | CSS variables + `localStorage`       | No DB persistence for user prefs     |
