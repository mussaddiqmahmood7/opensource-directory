# Module: Listings

### app/admin/actions.ts

- **Path:** `app/admin/actions.ts`
- **Purpose:** Runs authenticated, batched GitHub metric and Redis visit-stat synchronization.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/redis.ts`, `lib/supabase/server.ts`, `next/cache`
- **Used By:** Admin dashboard quick-action components
- **Notes:** Visit synchronization uses SCAN, one SQL update, an overlap lock, and atomic Redis drains; GitHub synchronization creates real star deltas after the initial baseline.

### app/admin/components/flush-visit-stats-button.tsx

- **Path:** `app/admin/components/flush-visit-stats-button.tsx`
- **Purpose:** Lets an administrator manually move buffered Redis visits into Postgres.
- **Uses:** `app/admin/actions.ts`, React state, `lucide-react`
- **Used By:** `app/admin/page.tsx`
- **Notes:** Reports synced visit and listing totals and disables itself while a request is active.

### app/tools/[slug]/page.tsx

- **Path:** `app/tools/[slug]/page.tsx`
- **Purpose:** Fetches a published tool and related listings, generates pSEO metadata and SoftwareApplication JSON-LD, and delegates the visual page to ToolDetailContent.
- **Uses:** `db/index.ts`, `db/schema.ts`, `drizzle-orm`, `components/tool-detail-content.tsx`
- **Used By:** Next.js routing (`/tools/[slug]`)
- **Notes:** Returns `notFound()` for missing or unpublished tools and omits ratings, operating systems, prices, and offers unless structured verified fields exist.

### Visit Tracker

- **Path:** `components/visit-tracker.tsx`
- **Purpose:** Sends a background visit event whenever a published tool detail page mounts.
- **Uses:** React effect, `app/api/v1/track-click/route.ts`
- **Used By:** `app/tools/[slug]/page.tsx`
- **Notes:** The server performs daily browser/tool deduplication, so retries and development double effects cannot inflate totals.

### Visit Tracking API

- **Path:** `app/api/v1/track-click/route.ts`
- **Purpose:** Validates a tool slug, assigns an anonymous HTTP-only visitor cookie, and buffers at most one visit per browser/tool/day.
- **Uses:** `lib/redis.ts`, `crypto`, Next.js request/response cookies
- **Used By:** `components/visit-tracker.tsx`
- **Notes:** Writes only to Redis; PostgreSQL totals change through the authenticated admin flush.

### components/tool-detail-content.tsx

- **Path:** `components/tool-detail-content.tsx`
- **Purpose:** Renders the full-width responsive tool header, project preview, actions, metadata, overview, guided tutorial, tags, and related tools.
- **Uses:** `db/schema.ts` types, `components/tool-logo.tsx`, `components/tutorial-content.tsx`, `components/ui/container.tsx`, `lucide-react`
- **Used By:** `app/tools/[slug]/page.tsx`
- **Notes:** Uses the standard public-page container and links category, license, alternative, and related-tool values to relevant internal pages.

### Collection Indexing Policy

- **Path:** `lib/seo/collection-indexing.ts`
- **Purpose:** Defines the shared minimum threshold of 10 published tools (`MIN_INDEXABLE_COLLECTION_ITEMS = 10`) required to create and index a standalone category, alternative, license, or popularity collection page.
- **Uses:** Next.js Metadata type
- **Used By:** Collection route metadata, collection pages (`notFound` guard), `components/browse-filters.tsx`, `components/sections/categories-section.tsx`, and `app/sitemap.ts`
- **Notes:** Thin collections (< 10 items) are excluded from static generation and sitemaps, and return 404 when directly requested, while navigation links gracefully route them to browse filters.

### components/tool-logo.tsx

- **Path:** `components/tool-logo.tsx`
- **Purpose:** Renders reusable square tool logos or responsive landscape project previews with resilient branded fallbacks.
- **Uses:** React state, `next/image`
- **Used By:** `components/tool-detail-content.tsx`, `components/tool-card.tsx`, `components/listing-columns.tsx`
- **Notes:** Preview mode preserves the complete source image with `object-contain`; both modes replace missing or failed remote images with an accessible monogram treatment.

### components/tutorial-content.tsx

- **Path:** `components/tutorial-content.tsx`
- **Purpose:** Turns tutorial markdown into a structured learning guide with contents navigation, reading metadata, compact media, tables, and copyable code examples.
- **Uses:** React, `react-markdown`, `remark-gfm`, `lucide-react`
- **Used By:** `components/tool-detail-content.tsx`
- **Notes:** Code blocks use a VS Code-inspired palette, language labels, line numbers, contained scrolling, and clipboard feedback; contents navigation is sticky on desktop and expandable on mobile, while tutorial images use lazy loading and a 20rem maximum height.

### app/browse/page.tsx

- **Path:** `app/browse/page.tsx`
- **Purpose:** Renders the directory with search, multi-select filters, safe URL state, result counts, table/grid views, sorting, and pagination.
- **Uses:** `components/search-bar.tsx`, `components/browse-filters.tsx`, `components/tool-card.tsx`, `components/listing-columns.tsx`, `lib/queries/listings.ts`, `lib/queries/stats.ts`
- **Used By:** Next.js routing (`/browse`)
- **Notes:** Mobile puts the count beside the heading, hides redundant subtitle copy, and keeps all six compact table columns in an internal horizontal scroller; view controls live beside the filter toolbar on every breakpoint.

### components/tool-card.tsx

- **Path:** `components/tool-card.tsx`
- **Purpose:** Displays a theme-native listing summary with logo, category, stars, tagline, tags, and a clear detail affordance.
- **Uses:** `components/tool-logo.tsx`, `lucide-react`, `next/link`
- **Used By:** `app/browse/page.tsx`, `app/category/[slug]/page.tsx`, homepage listing sections
- **Notes:** Uses a full-card link, single-line category badge, compact mobile spacing, hidden mobile tagline/tags, and visible focus and hover states.

### components/search-bar.tsx

- **Path:** `components/search-bar.tsx`
- **Purpose:** Provides a buttonless directory search that automatically navigates or refreshes results after a short typing pause.
- **Uses:** React state/effects/transitions, `next/navigation`, `use-debounce`, `lucide-react`, `components/search-experience-provider.tsx`
- **Used By:** `components/sections/hero-section.tsx`, `app/browse/page.tsx`
- **Notes:** Preserves keystrokes during navigation, restores browse focus and caret position, prefetches on homepage focus, debounces at 300ms, and submits immediately on Enter.

### components/listing-columns.tsx

- **Path:** `components/listing-columns.tsx`
- **Purpose:** Defines a dense six-column listing table (Name, Category, License, Alternatives To, Stars, Links), compact cell content, direct GitHub/Website icon links, row navigation, and single-column sorting controls.
- **Uses:** `@tanstack/react-table`, `components/ui/data-table.tsx`, `components/ui/button.tsx`, `next/link`, `next/navigation`, `lucide-react`
- **Used By:** `app/browse/page.tsx`, `components/sections/top-trending-table-section.tsx`, `components/sections/top-visited-table-section.tsx`, `app/admin/listings/admin-listing-columns.tsx`
- **Notes:** All valuable columns remain available on phones through horizontal scrolling; inactive sorts show a bidirectional icon and only the active sort shows its direction; links open externally without triggering row navigation.

### app/admin/listings/admin-listing-columns.tsx

- **Path:** `app/admin/listings/admin-listing-columns.tsx`
- **Purpose:** Defines the administrative data table columns and provides a wrapped DataTable specifically for managing listings.
- **Uses:** `@tanstack/react-table`, `components/ui/data-table.tsx`, `components/listing-columns.tsx`, `./listing-actions.tsx`
- **Used By:** `app/admin/listings/page.tsx`
- **Notes:** Extends the standard table item with status and featured flags, and delegates individual row operations to the ListingActions component.

### Admin Listing Detail Query

- **Path:** `lib/queries/admin-listing-detail.ts`
- **Purpose:** Fetches one listing with its complete author, category, tag, and alternative relationships for editing.
- **Uses:** `db/index.ts`, `db/schema.ts`, `drizzle-orm`
- **Used By:** `app/admin/listings/[id]/page.tsx`, `app/admin/listings/[id]/edit-form.tsx`
- **Notes:** Preserves every functional category and alternative instead of flattening relationships during editing.

### Admin Listing Edit Form

- **Path:** `app/admin/listings/[id]/edit-form.tsx`
- **Purpose:** Edits workflow, featured state, summary, functional categories, tags, image, up to three alternative targets, and the single tutorial Markdown document.
- **Uses:** `lib/actions/admin-listings.ts`, `lib/queries/admin-listing-detail.ts`, shared buttons, Next.js navigation
- **Used By:** `app/admin/listings/[id]/page.tsx`
- **Notes:** Categories use the controlled checkbox list; alternatives are comma-separated relational targets; identity/source fields remain read-only.

### components/browse-filters.tsx

- **Path:** `components/browse-filters.tsx`
- **Purpose:** Renders category, license, and popularity filters and synchronizes multi-value selections with the browse URL.
- **Uses:** `next/navigation`, React, `components/ui/multi-select-dropdown.tsx`, `components/view-toggle.tsx`, `lib/queries/stats.ts`, `lucide-react`
- **Used By:** `app/browse/page.tsx`
- **Notes:** Phones show one collapsed filter control with the table/grid switch anchored on its right; desktop places the labeled view switch at the far edge of the filter toolbar. Reset appears only for real filters.

### components/sections/featured-section.tsx

- **Path:** `components/sections/featured-section.tsx`
- **Purpose:** Fetches and renders curated featured listings with a route to the full grid directory.
- **Uses:** `lib/queries/listings.ts`, `components/tool-card.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Returns no section for an empty result set and tightens card gaps on small screens.

### components/sections/top-trending-table-section.tsx

- **Path:** `components/sections/top-trending-table-section.tsx`
- **Purpose:** Fetches and renders the top 10 trending public listings in the responsive directory table on the homepage.
- **Uses:** `lib/queries/trending.ts`, `components/listing-columns.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Shows top 10 fastest-growing open-source listings with links and star counts, and disables interactive sorting on the homepage summary view.

### components/sections/top-visited-table-section.tsx

- **Path:** `components/sections/top-visited-table-section.tsx`
- **Purpose:** Fetches and renders the most visited public listings in the responsive directory table.
- **Uses:** `lib/queries/listings.ts`, `components/listing-columns.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** Previous versions of `app/page.tsx`
- **Notes:** Remains visible before visit totals exist, explains collection status, shows at most five listings, and disables interactive sorting.
