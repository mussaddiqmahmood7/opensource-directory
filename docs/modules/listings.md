# Module: Listings

This documentation covers the listings feature — the tool detail page and related components.

_(No file documented here should exceed 300 lines)._

---

### app/tools/[slug]/page.tsx

- **Path:** `app/tools/[slug]/page.tsx`
- **Purpose:** Server component that renders a tool's detail page with pSEO. Fetches listing by slug via Drizzle, generates dynamic metadata (title, description, OpenGraph, canonical URL), renders 7 sections (header, action links, meta row, quick summary, tutorial markdown, related tools, JSON-LD). Returns `notFound()` if listing doesn't exist or isn't published.
- **Uses:** `db/index.ts`, `db/schema.ts`, `components/tool-logo.tsx`, `react-markdown`, `remark-gfm`, `lucide-react`
- **Used By:** Next.js routing (`/tools/[slug]`)
- **Notes:** JSON-LD never includes `aggregateRating` (hard constraint). Related tools query uses same category or overlapping tags, max 4.

---

### app/browse/page.tsx

- **Path:** `app/browse/page.tsx`
- **Purpose:** Server component that renders the full tool directory. Supports search via `?q=` and filtering via `?category=`.
- **Uses:** `components/search-bar.tsx`, `components/tool-card.tsx`, `lib/queries/listings.ts`
- **Used By:** Next.js routing (`/browse`)
- **Notes:** Shows empty state if no tools match.

---

### app/category/[slug]/page.tsx

- **Path:** `app/category/[slug]/page.tsx`
- **Purpose:** Server component that renders tools for a specific category with pSEO metadata.
- **Uses:** `components/tool-card.tsx`, `lib/queries/listings.ts`
- **Used By:** Next.js routing (`/category/[slug]`)
- **Notes:** Maps predefined slugs to category names.

---

### components/tool-card.tsx

- **Path:** `components/tool-card.tsx`
- **Purpose:** Reusable card component for displaying a tool's summary, used across homepage sections and browse pages.
- **Uses:** `components/tool-logo.tsx`, `lucide-react`
- **Used By:** `app/browse/page.tsx`, `app/category/[slug]/page.tsx`, `components/sections/*.tsx`
- **Notes:** Hover effects built with Tailwind transitions.

---

### components/sections/*.tsx

- **Path:** `components/sections/`
- **Purpose:** Contains 7 distinct sections used by the homepage (`hero-section.tsx`, `trending-section.tsx`, `most-visited-section.tsx`, `categories-section.tsx`, `featured-section.tsx`, `recent-section.tsx`, `submit-cta-section.tsx`).
- **Uses:** `components/tool-card.tsx`, `components/search-bar.tsx`, `lib/queries/listings.ts`, `lib/queries/trending.ts`
- **Used By:** `app/page.tsx`
- **Notes:** Split into individual files to adhere to the 300-line constraint. Data is fetched inside each server component.
