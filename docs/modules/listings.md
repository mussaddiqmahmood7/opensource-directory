# Module: Listings

### app/tools/[slug]/page.tsx

- **Path:** `app/tools/[slug]/page.tsx`
- **Purpose:** Fetches a published tool and related listings, generates pSEO metadata and SoftwareApplication JSON-LD, and delegates the visual page to ToolDetailContent.
- **Uses:** `db/index.ts`, `db/schema.ts`, `drizzle-orm`, `components/tool-detail-content.tsx`
- **Used By:** Next.js routing (`/tools/[slug]`)
- **Notes:** Returns `notFound()` for missing or unpublished tools and never adds `aggregateRating` to JSON-LD.

### components/tool-detail-content.tsx

- **Path:** `components/tool-detail-content.tsx`
- **Purpose:** Renders the premium responsive tool header, actions, metadata, overview, tutorial, tags, and related tools.
- **Uses:** `db/schema.ts` types, `components/tool-logo.tsx`, `components/ui/container.tsx`, `react-markdown`, `remark-gfm`, `lucide-react`
- **Used By:** `app/tools/[slug]/page.tsx`
- **Notes:** Long code blocks and markdown tables scroll inside their cards and cannot widen the mobile viewport.

### app/browse/page.tsx

- **Path:** `app/browse/page.tsx`
- **Purpose:** Renders the directory with search, multi-select filters, safe URL state, result counts, table/grid views, sorting, and pagination.
- **Uses:** `components/search-bar.tsx`, `components/browse-filters.tsx`, `components/tool-card.tsx`, `components/listing-columns.tsx`, `lib/queries/listings.ts`, `lib/queries/stats.ts`
- **Used By:** Next.js routing (`/browse`)
- **Notes:** Invalid page, view, and order values fall back safely; table mode is the default.

### app/category/[slug]/page.tsx

- **Path:** `app/category/[slug]/page.tsx`
- **Purpose:** Renders a category-specific pSEO landing page with curated copy, tool count, responsive grid, and actionable empty state.
- **Uses:** `components/tool-card.tsx`, `components/ui/container.tsx`, `lib/queries/listings.ts`, `lucide-react`
- **Used By:** Next.js routing (`/category/[slug]`)
- **Notes:** Supports only the three launch categories and returns `notFound()` for unknown slugs.

### components/tool-card.tsx

- **Path:** `components/tool-card.tsx`
- **Purpose:** Displays a theme-native listing summary with logo, category, stars, tagline, tags, and a clear detail affordance.
- **Uses:** `components/tool-logo.tsx`, `lucide-react`, `next/link`
- **Used By:** `app/browse/page.tsx`, `app/category/[slug]/page.tsx`, homepage listing sections
- **Notes:** Uses a full-card link, truncated tags, responsive content, and visible focus and hover states.

### components/search-bar.tsx

- **Path:** `components/search-bar.tsx`
- **Purpose:** Submits directory searches and provides debounced live search only while already on the browse page.
- **Uses:** React transitions, `next/navigation`, `use-debounce`, `lucide-react`
- **Used By:** `components/sections/hero-section.tsx`, `app/browse/page.tsx`
- **Notes:** Resets pagination when searching and avoids redirecting homepage users while they are still typing.
