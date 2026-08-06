# Phase 1 — Foundation & Infrastructure

> **Status**: 🔲 Pending
> **Prerequisite**: None (this is the first phase)
> **Goal**: Database schema, Supabase connection, theme system, core layout components, and the tool detail page.

---

## Packages to Install

```bash
pnpm add drizzle-orm @supabase/supabase-js postgres zod react-markdown remark-gfm
pnpm add -D drizzle-kit
```

---

## Environment Setup

The `.env.example` already exists. The executing agent must verify `.env.local` has these populated:

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
DATABASE_URL=<your-direct-postgres-connection-string>
```

---

## Files to Create

### Database Layer

#### `db/schema.ts`

- Drizzle schema with `listings` and `submissions` tables
- Exact schema is in `docs/PROJECT-DESCRIPTION.md` §4
- Use `pgTable` from `drizzle-orm/pg-core`
- `listings.githubUrl` must be `.unique()` — this is the dedup key
- `listings.status` defaults to `'draft'`

#### `db/index.ts`

- Create Drizzle client using `postgres` driver
- Connect via `DATABASE_URL` env var
- Export `db` instance for use across the app

#### `drizzle.config.ts`

- Point to `db/schema.ts`
- Use `DATABASE_URL` for connection
- Dialect: `postgresql`

### Supabase Clients

#### `lib/supabase/server.ts`

- Server-side Supabase client using `SUPABASE_SERVICE_ROLE_KEY`
- For admin operations and server components
- Uses `createClient` from `@supabase/supabase-js`

#### `lib/supabase/client.ts`

- Browser-side Supabase client using `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- For client components that need auth state

### Theme System

#### `app/globals.css` (REPLACE existing)

- Keep Tailwind v4 imports (`@import "tailwindcss"`, `@import "tw-animate-css"`, `@import "shadcn/tailwind.css"`)
- Keep the `@theme inline` block and `@custom-variant dark` from current file
- Add 4 theme variable sets using `[data-theme="..."]` selectors:
  - `cyberpunk-slate` (default) — deep slate `#0b0f19`, neon emerald accents
  - `classic-obsidian` — OLED black `#000000`, monochrome whites
  - `paper-light` — warm sepia/cream `#faf8f5`, low eyestrain
  - `terminal-monochrome` — green-on-black `#0a0a0a`, hacker aesthetic
- Add font size system via `[data-font-size="..."]` selectors:
  - `small` (14px), `default` (16px), `large` (18px), `xl` (20px)
- Map theme variables to Shadcn CSS variable names (--background, --foreground, --primary, etc.)

#### `app/layout.tsx` (UPDATE existing)

- Change font from Geist to Inter (via `next/font/google`)
- Add `data-theme="cyberpunk-slate"` and `data-font-size="default"` to `<html>`
- Update site metadata: title "TiloBox", description about the platform
- Add `suppressHydrationWarning` to `<html>` (for `localStorage` theme)

### Core Components

#### `components/accessibility-toolbar.tsx`

- `'use client'` component
- Two `<select>` inputs: theme picker + font size picker
- On mount: read `localStorage` → set `data-theme` and `data-font-size` on `<html>`
- On change: write to `localStorage` + update `<html>` attributes
- Theme options: `cyberpunk-slate`, `classic-obsidian`, `paper-light`, `terminal-monochrome`
- Font size options: `small`, `default`, `large`, `xl`

#### `components/tool-logo.tsx`

- Takes `name: string` and `imageUrl: string | null`
- If `imageUrl` exists → render `<Image>` with `onError` fallback
- Fallback: styled div with first letter of `name` (monogram)
- Use `next/image` with proper `width`/`height`

#### `components/layout/header.tsx`

- Site logo "TiloBox" linking to `/`
- Nav links: Browse, Submit a Tool
- `AccessibilityToolbar` integrated
- Responsive (hamburger on mobile)

#### `components/layout/footer.tsx`

- Simple footer with copyright, links to GitHub repo
- "Built with ❤️" etc.

### Tool Detail Page

#### `app/tools/[slug]/page.tsx`

- Server component — fetches listing by slug from DB via Drizzle
- If not found or `status !== 'published'` → `notFound()`
- Renders all sections from PROJECT-DESCRIPTION §16:
  1. Header (ToolLogo, name, tagline, category badge, linked alternative pills)
  2. Action links (GitHub, website) — outbound click tracked
  3. Meta row (license, stars, last commit, tags)
  4. Quick Summary
  5. Tutorial markdown (rendered via `react-markdown` + `remark-gfm`, only if populated)
  6. Related Tools (same category or overlapping tags, max 4)
  7. JSON-LD script tag
- `generateMetadata()` — dynamic title, description, OpenGraph, canonical URL
- Exact metadata patterns are in PROJECT-DESCRIPTION §7

### Config Updates

#### `next.config.ts` (UPDATE)

- Add `images.remotePatterns` for:
  - `opengraph.githubassets.com`
  - `www.google.com`
  - `avatars.githubusercontent.com`

---

## Implementation Order

1. Database layer (`db/schema.ts`, `db/index.ts`, `drizzle.config.ts`)
2. Supabase clients (`lib/supabase/server.ts`, `lib/supabase/client.ts`)
3. Run `pnpm drizzle-kit push` to create tables in Supabase
4. Theme CSS (`app/globals.css`)
5. Layout update (`app/layout.tsx`)
6. Core components (`tool-logo.tsx`, `accessibility-toolbar.tsx`, `header.tsx`, `footer.tsx`)
7. Tool detail page (`app/tools/[slug]/page.tsx`)
8. Config update (`next.config.ts`)
9. Verify: `pnpm build` passes

---

## Acceptance Criteria

- [ ] `pnpm build` passes with zero errors
- [ ] `drizzle-kit push` creates `listings` and `submissions` tables in Supabase
- [ ] `/tools/[slug]` renders tool data with correct meta tags and JSON-LD
- [ ] Theme switching works across all 4 themes via `AccessibilityToolbar`
- [ ] Font size switching works across all 4 sizes
- [ ] `ToolLogo` shows image or monogram fallback
- [ ] Header and footer render correctly
- [ ] All files registered in `docs/project-tree.md`
- [ ] All components documented in `docs/modules/*.md`
- [ ] `PHASE-STATUS.md` updated to ✅ Done

---

## Hard Constraints (from PROJECT-DESCRIPTION §19)

- Never add `aggregateRating` to JSON-LD
- All images are constructed URL strings — no file uploads
- No `userSettings` table — theme/font are `localStorage` only
- Follow Supabase skill rules when setting up DB connection
- Follow Postgres best practices skill when defining schema
