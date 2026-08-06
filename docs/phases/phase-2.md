# Phase 2 — Content & Discovery

> **Status**: 🔲 Pending
> **Prerequisite**: Phase 1 must be ✅ Done
> **Goal**: Homepage with all 7 sections, browse page with search, category pages, click tracking via Upstash Redis.

---

## Packages to Install

```bash
pnpm add @upstash/redis
```

> **Note**: We use Upstash Redis (serverless), NOT `ioredis` + `bullmq`.
> Upstash has a built-in REST API — no persistent connection needed.
> The click flush uses Upstash's `@upstash/redis` client directly.

---

## Environment Setup

The executing agent must verify `.env.local` has:

```
REDIS_URL=<your-upstash-redis-rest-url>
```

> Upstash provides two values: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
> We use the combined `REDIS_URL` or split into two env vars — check Upstash dashboard.

---

## Files to Create

### Redis Client

#### `lib/redis.ts`

- Create Upstash Redis client using `@upstash/redis`
- Import `Redis` from `@upstash/redis`
- Connect via `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` env vars
- Export `redis` instance

### Click Tracking

#### `app/api/v1/track-click/route.ts`

- POST handler accepting `{ slug: string }`
- Validate slug exists
- Increment Redis key `clicks:{slug}` by 1 using `redis.incr()`
- Return `{ success: true }`
- **NEVER write directly to Postgres** — Redis only

#### `app/admin/actions.ts` — `flushVisitStats()`

- Authenticated Server Action triggered manually from the admin dashboard
- Reads Redis keys matching `clicks:*` using bounded `SCAN` + `MGET`
- Updates all matching `listings.visit_count` values in one SQL statement
- Uses a Redis lock and atomic drains so overlapping runs cannot double count and newly arriving clicks remain buffered
- Supersedes the original cron-oriented `/api/v1/flush-clicks` endpoint

### Query Utilities

#### `lib/queries/listings.ts`

- `getPublishedListings()` — all published, paginated
- `getFeaturedListings()` — `isFeatured = true`, published only
- `getRecentListings(limit)` — latest published by `createdAt`
- `getListingsByCategory(category)` — filter by category
- `searchListings(query)` — full-text search via `pg_trgm` / `to_tsvector`
- All queries use Drizzle ORM, target only `status = 'published'`

#### `lib/queries/trending.ts`

- `getTrendingListings(limit)` — ranked by `starsCount - starsCountPrev` (star delta)
- `getMostVisitedListings(limit)` — ranked by `visitCount` desc
- Both return only published listings

### Homepage Components

Each section is its own component file (keeps everything under 300 lines).

#### `components/sections/hero-section.tsx`

- Tagline: "Discover Free & Open Source Alternatives"
- Large search bar (navigates to `/browse?q=...`)
- CTA button → `/browse`
- Visually striking — use the active theme's accent colors

#### `components/sections/trending-section.tsx`

- Title: "Top Trending This Week"
- 6 `ToolCard` components ranked by star growth delta
- Uses `getTrendingListings(6)` server-side

#### `components/sections/most-visited-section.tsx`

- Title: "Most Visited"
- 6 `ToolCard` components ranked by `visitCount`
- Uses `getMostVisitedListings(6)` server-side

#### `components/sections/categories-section.tsx`

- Title: "Browse by Category"
- 3 category tiles linking to `/category/[slug]`:
  - Open Source → `/category/open-source`
  - Free SaaS → `/category/free-saas`
  - AI Models → `/category/ai-models`
- Each tile shows category name + count of published listings

#### `components/sections/featured-section.tsx`

- Title: "Featured Tools"
- `ToolCard` grid for `isFeatured = true` listings
- Uses `getFeaturedListings()` server-side

#### `components/sections/recent-section.tsx`

- Title: "Recently Added"
- 6 `ToolCard` components, latest published by `createdAt`
- Uses `getRecentListings(6)` server-side

#### `components/sections/submit-cta-section.tsx`

- CTA card: "Know a great open source tool? Submit it!"
- Link to `/submit`

### Shared Components

#### `components/tool-card.tsx`

- Reusable card used across ALL homepage sections and browse page
- Shows: `ToolLogo`, name, tagline, category badge, star count, tags (max 3 visible)
- Links to `/tools/[slug]`
- Hover effect with subtle animation

#### `components/search-bar.tsx`

- Search input with icon
- On submit: navigates to `/browse?q={query}`
- Used in hero section and browse page

### Pages

#### `app/page.tsx` (REPLACE existing)

- Server component — fetches all section data in parallel
- Renders all 7 sections in order:
  1. HeroSection
  2. TrendingSection
  3. MostVisitedSection
  4. CategoriesSection
  5. FeaturedSection
  6. RecentSection
  7. SubmitCtaSection
- Metadata: title "TiloBox — Discover Free & Open Source Tools"

#### `app/browse/page.tsx`

- Server component — reads `?q=` and `?category=` and `?tag=` from searchParams
- Renders search bar + filter UI + paginated `ToolCard` grid
- Uses `searchListings()` or `getPublishedListings()` depending on params
- Metadata: dynamic title based on filters

#### `app/category/[slug]/page.tsx`

- Server component — maps slug to category name:
  - `open-source` → `'Open Source'`
  - `free-saas` → `'Free SaaS'`
  - `ai-models` → `'AI Models'`
- Fetches listings by category, renders `ToolCard` grid
- pSEO metadata: "Open Source Tools — TiloBox" etc.
- 404 for unknown category slugs

---

## Implementation Order

1. Redis client (`lib/redis.ts`)
2. Query utilities (`lib/queries/listings.ts`, `lib/queries/trending.ts`)
3. Click tracking API (`app/api/v1/track-click/route.ts`)
4. Manual click flush action (`app/admin/actions.ts`)
5. Shared components (`tool-card.tsx`, `search-bar.tsx`)
6. Homepage sections (all 7 section components)
7. Homepage page (`app/page.tsx`)
8. Browse page (`app/browse/page.tsx`)
9. Category page (`app/category/[category]/page.tsx`)
10. Verify: `pnpm build` passes

---

## Acceptance Criteria

- [ ] Homepage renders all 7 sections (empty-state OK if no data)
- [ ] `/browse` shows full catalog with working search
- [ ] `/browse?q=react` returns filtered results
- [ ] `/category/open-source` renders category page with correct metadata
- [ ] `POST /api/v1/track-click` with `{ slug: "test" }` increments Redis key
- [ ] Flush endpoint reads Redis → updates Postgres `visit_count`
- [ ] `ToolCard` component renders correctly with all fields
- [ ] All section components are under 300 lines
- [ ] `pnpm build` passes
- [ ] All files registered in `docs/project-tree.md` and `docs/modules/*.md`
- [ ] `PHASE-STATUS.md` updated to ✅ Done

---

## Hard Constraints

- Click tracking NEVER writes directly to Postgres — always Redis first
- Search uses native Postgres `pg_trgm` / full-text — no Algolia
- All queries filter by `status = 'published'` on public pages
- No fake data in production — empty states are fine
