# Pages

### Home Page

- **Path:** `app/page.tsx`
- **Purpose:** Composes hero, a persistent visit table, top-five directory groups, featured tools, submission CTA, and contact form.
- **Uses:** `components/sections/hero-section.tsx`, `components/sections/top-visited-table-section.tsx`, `components/sections/categories-section.tsx`, `components/sections/featured-section.tsx`, `components/sections/submit-cta-section.tsx`, `components/sections/contact-section.tsx`
- **Used By:** Next.js routing (`/`)
- **Notes:** Uses ISR, declares the canonical `https://www.tilobox.com/`, and keeps zero visit or star-delta states visible.

### Browse Page

- **Path:** `app/browse/page.tsx`
- **Purpose:** Presents the full searchable and filterable directory in table or grid form.
- **Uses:** Listing and statistics queries, search, filters, table, grid cards, view toggle, pagination
- **Used By:** Next.js routing (`/` links, navigation, category alternatives)
- **Notes:** URL parameters are the source of truth and invalid paging values fall back safely.

### Category Page

- **Path:** `app/category/[slug]/page.tsx`
- **Purpose:** Presents a premium category landing page and its published tools.
- **Uses:** `lib/queries/listings.ts`, `components/tool-card.tsx`, `components/ui/container.tsx`
- **Used By:** Category and directory links
- **Notes:** Resolves published functional categories and applies `noindex,follow` below three matching tools.

### Tool Detail Page

- **Path:** `app/tools/[slug]/page.tsx`
- **Purpose:** Provides the pSEO entry point and structured data for a single published listing.
- **Uses:** Database queries, `components/tool-detail-content.tsx`
- **Used By:** Tool cards, listing table rows, related-tool links
- **Notes:** Visual rendering is separated from server data and metadata logic to keep the route file below 300 lines.

### Alternative Collection Page

- **Path:** `app/alternative/[slug]/page.tsx`
- **Purpose:** Renders a stable pSEO collection of published listings related to one normalized alternative target.
- **Uses:** `lib/queries/listings.ts`, `components/tool-card.tsx`, `components/ui/container.tsx`
- **Used By:** Browse Directory alternative links, tool-detail alternative pills, and sitemap
- **Notes:** Resolves the canonical relational name by slug, returns not found for empty collections, and applies `noindex,follow` below three tools.

### License Collection Page

- **Path:** `app/license/[license]/page.tsx`
- **Purpose:** Renders published tools for one license with canonical metadata, filters, pagination, FAQs, and truthful result counts.
- **Uses:** `lib/queries/listings.ts`, `lib/queries/stats.ts`, `lib/seo/collection-indexing.ts`, directory components
- **Used By:** Tool-detail license links, browse discovery, and sitemap routes
- **Notes:** Applies `noindex,follow` when fewer than three published tools use the license.

### Popularity Collection Page

- **Path:** `app/popularity/[popularity]/page.tsx`
- **Purpose:** Renders one verified GitHub-star range with canonical metadata, filters, pagination, FAQs, and result counts.
- **Uses:** `lib/queries/listings.ts`, `lib/queries/stats.ts`, `lib/seo/collection-indexing.ts`, directory components
- **Used By:** Homepage browse groups and sitemap routes
- **Notes:** Applies `noindex,follow` when fewer than three published tools match the range.

### XML Sitemap

- **Path:** `app/sitemap.ts`
- **Purpose:** Emits core pages, published tool pages, and collection pages meeting the shared minimum-item indexing threshold.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/queries/stats.ts`, `lib/seo/collection-indexing.ts`
- **Used By:** Search-engine crawlers and webmaster sitemap submissions
- **Notes:** Uses listing `updatedAt` only for tool modification dates and omits synthetic current timestamps from static or derived routes.

### Submit Tool Page

- **Path:** `app/submit/page.tsx`
- **Purpose:** Collects community tool submissions through a responsive Turnstile-protected form.
- **Uses:** `app/api/v1/submit/route.ts`, shared button and container components
- **Used By:** Header, footer, hero, and homepage submission CTA
- **Notes:** Includes URL presence validation, accessible feedback, and a success state.
