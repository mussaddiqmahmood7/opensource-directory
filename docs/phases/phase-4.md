# Phase 4 — Community & Admin

> **Status**: 🔲 Pending
> **Prerequisite**: Phase 1 must be ✅ Done (database + Supabase client required)
> **Goal**: User submission form, admin dashboard with Supabase Auth, and auto-generated sitemap.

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

#### `middleware.ts` (project root)
- Next.js middleware — runs on every request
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

#### `app/submit/page.tsx`
- Public page — no auth required
- Form fields (from PROJECT-DESCRIPTION §14):
  - Tool name (required)
  - GitHub URL (required)
  - Website URL (optional)
  - Your email (optional)
  - Short note (optional)
- Uses Server Action on submit
- Shows success/error feedback
- Metadata: "Submit a Tool — TiloBox"

#### `lib/actions/submit.ts`
- `'use server'` Server Action
- Validates input (basic Zod validation)
- Inserts into `submissions` table with `status: 'pending'`
- Returns `{ success: true }` or `{ success: false, error: '...' }`

### Admin Dashboard

#### `app/admin/layout.tsx`
- Server component
- Verifies Supabase session server-side (redundant with middleware, defense in depth)
- If no session → redirect to `/login`
- Renders admin navigation sidebar/header:
  - Dashboard (overview)
  - Listings
  - Submissions
  - Logout button
- Wraps `{children}`

#### `app/admin/page.tsx`
- Admin overview/dashboard
- Shows quick stats:
  - Total listings (draft + published counts)
  - Total pending submissions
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
  - `tutorialMarkdown` (textarea with markdown preview)
  - `isFeatured` (checkbox)
  - `status` (draft/published select)
  - `tags` (editable array)
  - `alternativeTo` (text input)
- Non-editable fields shown as read-only: name, slug, githubUrl, imageUrl
- Save button → Server Action
- Back link to listings table

#### `app/admin/submissions/page.tsx`
- Table of submissions with `status: 'pending'`
- Columns: name, GitHub URL, submitted by, note, created date
- Actions per row:
  - **Approve** → creates a new `listings` draft pre-populated from submission data, sets submission `status: 'approved'`
  - **Reject** → sets submission `status: 'rejected'`
- All mutations via Server Actions

### Admin Server Actions

#### `lib/actions/admin-listings.ts`
- `'use server'` — all functions verify session before executing
- `publishListing(id)` — set `status: 'published'`, update `updatedAt`
- `unpublishListing(id)` — set `status: 'draft'`, update `updatedAt`
- `deleteListing(id)` — delete from `listings` table
- `updateListing(id, data)` — update editable fields
- Each function validates session server-side before mutating

#### `lib/actions/admin-submissions.ts`
- `'use server'` — all functions verify session before executing
- `approveSubmission(id)` — creates draft listing from submission data, sets submission `status: 'approved'`
- `rejectSubmission(id)` — sets submission `status: 'rejected'`
- Each function validates session server-side before mutating

### Sitemap

#### `app/sitemap.ts`
- Next.js native sitemap generation (export `default function sitemap()`)
- Fetches all published listing slugs
- Returns sitemap entries for:
  - `/` (homepage)
  - `/browse`
  - `/submit`
  - `/tools/[slug]` for each published listing
  - `/category/open-source`, `/category/free-saas`, `/category/ai-models`
- `changeFrequency: 'daily'` for homepage, `'weekly'` for tool pages

---

## Implementation Order

1. Auth infrastructure (`lib/supabase/middleware.ts`, `middleware.ts`)
2. Login page (`app/login/page.tsx`)
3. Submission form + action (`app/submit/page.tsx`, `lib/actions/submit.ts`)
4. Admin layout (`app/admin/layout.tsx`)
5. Admin server actions (`lib/actions/admin-listings.ts`, `lib/actions/admin-submissions.ts`)
6. Admin pages (dashboard, listings, edit, submissions)
7. Sitemap (`app/sitemap.ts`)
8. Verify: `pnpm build` passes

---

## Acceptance Criteria

- [ ] `/submit` form creates a pending submission in DB
- [ ] Unauthenticated access to `/admin/*` redirects to `/login`
- [ ] Login with valid Supabase credentials → redirected to `/admin`
- [ ] `/admin` shows overview stats
- [ ] `/admin/listings` shows all listings in a table
- [ ] Publish/unpublish toggle works (status changes in DB)
- [ ] `/admin/listings/[id]` edits and saves listing fields
- [ ] `/admin/submissions` shows pending submissions
- [ ] Approve creates draft listing + marks submission as approved
- [ ] Reject marks submission as rejected
- [ ] `/sitemap.xml` returns valid XML with all published tool URLs
- [ ] All admin mutations verify session server-side
- [ ] `pnpm build` passes
- [ ] All files registered in `docs/project-tree.md` and `docs/modules/*.md`
- [ ] `PHASE-STATUS.md` updated to ✅ Done

---

## Hard Constraints (from PROJECT-DESCRIPTION §19)

- Admin routes MUST validate Supabase session server-side on every request
- All mutations use Server Actions — no separate API routes for admin
- `tutorialMarkdown` is human-curated only — editable in admin, never set by MCP
- No Payload CMS — admin is custom Next.js routes
