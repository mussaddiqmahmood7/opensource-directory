# Phase 4 — Community & Admin

> **Status**: 🔲 Pending
> **Prerequisite**: Phase 1 must be ✅ Done (database + Supabase client required)
> **Goal**: Admin dashboard with Supabase Auth, and auto-generated sitemap.

---

## Packages to Install

```bash
pnpm add @supabase/ssr
```

---

## Environment Setup

All Supabase env vars from Phase 1 are required. No new env vars needed.
Supabase Auth must have at least one auth method enabled (email/password is sufficient for admin).

---

## Files to Create

### Auth Infrastructure

#### `lib/supabase/middleware.ts`

- Creates Supabase client for middleware context using `@supabase/ssr`
- Handles cookie-based session refresh
- Exports `updateSession(request)` helper

#### `proxy.ts` (project root)

- Next.js Proxy — runs on matched requests
- Calls `updateSession()` to refresh Supabase session cookies
- Protects `/admin/*` routes:
  - If no valid session → redirect to `/login`
  - If valid session → allow through
- Matcher config: `['/admin/:path*']`

#### `app/login/page.tsx`

- Simple login form (email + password)
- Client component with Supabase Auth `signInWithPassword()`
- On success → redirect to `/admin`
- On error → show error message
- Minimal styling — admin-only page, doesn't need to be fancy

### Submission Flow

- `app/submit/page.tsx` — Public tool submission form with Turnstile for bot protection.
- `app/api/v1/submit/route.ts` — API endpoint with Upstash Redis ratelimiting and Turnstile verification. Writes to `submissions` table.

### Admin Dashboard

#### `app/admin/layout.tsx`

- Server component
- Verifies Supabase session server-side (redundant with middleware, defense in depth)
- If no session → redirect to `/login`
- Renders admin navigation sidebar/header:
  - Dashboard (overview)
  - Listings
  - Logout button
- Wraps `{children}`

#### `app/admin/page.tsx`

- Admin overview/dashboard
- Shows quick stats:
  - Total listings (draft + published counts)
  - Recently added listings
- Simple cards layout

#### `app/admin/listings/page.tsx`

- Table of ALL listings (both draft and published)
- Columns: name, category, status, stars, created date
- Actions per row:
  - Edit → links to `/admin/listings/[id]`
  - Publish / Unpublish toggle
  - Delete (with confirmation)
- All mutations via Server Actions
- Filter/sort controls (by status, category)

#### `app/admin/listings/[id]/page.tsx`

- Edit form for a single listing
- Editable fields (from PROJECT-DESCRIPTION §13):
  - `quickSummary`
  - One `tutorialMarkdown` document plus functional categories and tags
  - `isFeatured` (checkbox)
  - `status` (draft/published select)
  - `tags` (editable array)
  - relational alternatives (up to three names)
- Non-editable fields shown as read-only: name, slug, githubUrl, imageUrl
- Save button → Server Action
- Back link to listings table

### Admin Server Actions

#### `lib/actions/admin-listings.ts`

- `'use server'` — all functions verify session before executing
- `publishListing(id)` — set `status: 'published'`, update `updatedAt`
- `unpublishListing(id)` — set `status: 'draft'`, update `updatedAt`
- `deleteListing(id)` — delete from `listings` table
- `updateListing(id, data)` — update editable fields
- Each function validates session server-side before mutating

### Sitemap

#### `app/sitemap.ts`

- Next.js native sitemap generation (export `default function sitemap()`)
- Fetches all published listing slugs
- Returns sitemap entries for:
  - `/` (homepage)
  - `/browse`
  - `/tools/[slug]` for each published listing
  - Every populated functional `/category/[slug]` route
- `changeFrequency: 'daily'` for homepage, `'weekly'` for tool pages

---

## Implementation Order

1. Auth infrastructure (`lib/supabase/middleware.ts`, `proxy.ts`)
2. Login page (`app/login/page.tsx`)
3. Admin layout (`app/admin/layout.tsx`)
4. Admin server actions (`lib/actions/admin-listings.ts`)
5. Admin pages (dashboard, listings, edit)
6. Sitemap (`app/sitemap.ts`)
7. Verify: `pnpm build` passes

---

## Acceptance Criteria

- [ ] Unauthenticated access to `/admin/*` redirects to `/login`
- [ ] Login with valid Supabase credentials → redirected to `/admin`
- [ ] `/admin` shows overview stats
- [ ] `/admin/listings` shows all listings in a table
- [ ] Publish/unpublish toggle works (status changes in DB)
- [ ] `/admin/listings/[id]` edits and saves listing fields
- [ ] `/sitemap.xml` returns valid XML with all published tool URLs
- [ ] All admin mutations verify session server-side
- [ ] `pnpm build` passes
- [ ] All files registered in `docs/project-tree.md` and `docs/modules/*.md`
- [ ] `PHASE-STATUS.md` updated to ✅ Done

---

## Hard Constraints (from PROJECT-DESCRIPTION §19)

- Admin routes MUST validate Supabase session server-side on every request
- All mutations use Server Actions — no separate API routes for admin
- `tutorialMarkdown` is one reviewed document, editable in admin and writable through the MCP quality gate; only admins publish
- No Payload CMS — admin is custom Next.js routes
