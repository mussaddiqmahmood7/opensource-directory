# TiloBox — Phase Status Tracker

> **Purpose**: This is the single source of truth for build progress.
> Any agent, in any IDE, reads this file FIRST to know what's been built and what to build next.

---

## Quick Reference

| Phase | Name                        | Status         | Completed By |
| ----- | --------------------------- | -------------- | ------------ |
| 1     | Foundation & Infrastructure | 🔨 In Progress | 2026-08-01   |
| 2     | Content & Discovery         | 🔲 Pending     | —            |
| 3     | MCP Server                  | 🔲 Pending     | —            |
| 4     | Community & Admin           | 🔲 Pending     | —            |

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

**Status**: 🔨 In Progress — all code created, pending `pnpm add` + `drizzle-kit push` + `pnpm build`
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

**Status**: 🔲 Not started
**Details**: See [phase-2.md](./phase-2.md)

---

### Phase 3 — MCP Server

**Status**: 🔲 Not started
**Details**: See [phase-3.md](./phase-3.md)

---

### Phase 4 — Community & Admin

**Status**: 🔲 Not started
**Details**: See [phase-4.md](./phase-4.md)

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
| MCP             | Custom API route (not SDK)           | Passive receiver, no internal AI     |
| Images          | Zero-upload (constructed URLs)       | No Supabase Storage for images       |
| Themes          | CSS variables + `localStorage`       | No DB persistence for user prefs     |
