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
