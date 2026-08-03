# Pages

### Home Page

- **Path:** `app/page.tsx`
- **Purpose:** Composes the data-driven homepage in the current product order: hero, top-visited table, directory browse, featured tools, submission CTA, and contact form.
- **Uses:** `components/sections/hero-section.tsx`, `components/sections/top-visited-table-section.tsx`, `components/sections/categories-section.tsx`, `components/sections/featured-section.tsx`, `components/sections/submit-cta-section.tsx`, `components/sections/contact-section.tsx`
- **Used By:** Next.js routing (`/`)
- **Notes:** Explicitly dynamic because homepage sections use live database data and Redis-backed statistics.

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
- **Notes:** Supports Open Source, Free SaaS, and AI Models only.

### Tool Detail Page

- **Path:** `app/tools/[slug]/page.tsx`
- **Purpose:** Provides the pSEO entry point and structured data for a single published listing.
- **Uses:** Database queries, `components/tool-detail-content.tsx`
- **Used By:** Tool cards, listing table rows, related-tool links
- **Notes:** Visual rendering is separated from server data and metadata logic to keep the route file below 300 lines.

### Submit Tool Page

- **Path:** `app/submit/page.tsx`
- **Purpose:** Collects community tool submissions through a responsive Turnstile-protected form.
- **Uses:** `app/api/v1/submit/route.ts`, shared button and container components
- **Used By:** Header, footer, hero, and homepage submission CTA
- **Notes:** Includes URL presence validation, accessible feedback, and a success state.
