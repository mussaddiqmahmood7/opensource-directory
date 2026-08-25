# Sections

### HeroSection

- **Path:** `components/sections/hero-section.tsx`
- **Purpose:** Establishes the free-first value proposition, search, primary actions, and trust signals.
- **Uses:** `components/search-bar.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`, React Suspense
- **Used By:** `app/page.tsx`
- **Notes:** Theme-native grid/glow decoration and stacked mobile actions; search has a stable Suspense fallback.

### TopTrendingTableSection

- **Path:** `components/sections/top-trending-table-section.tsx`
- **Purpose:** Displays the top 10 most trending listings in the information-dense directory table format on the homepage.
- **Uses:** `lib/queries/trending.ts`, `components/listing-columns.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Shows top 10 fastest-growing open-source listings with links and star counts.

### TopVisitedTableSection

- **Path:** `components/sections/top-visited-table-section.tsx`
- **Purpose:** Displays the most visited listings in the preferred information-dense table format.
- **Uses:** `lib/queries/listings.ts`, `components/listing-columns.tsx`, `components/ui/container.tsx`
- **Used By:** Previous versions of `app/page.tsx`
- **Notes:** Shows at most five tools and remains visible with an honest collection-state message while verified visit totals are zero.

### CategoriesSection

- **Path:** `components/sections/categories-section.tsx`
- **Purpose:** Shows separate top-five groups for functional categories, licenses, alternative targets, starred repositories, verified visits, and star trends.
- **Uses:** `lib/queries/stats.ts`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Alternative entries link to collection pages; visit/trend groups retain real listings with zero values and explicit readiness notes until signals mature.

### FeaturedSection

- **Path:** `components/sections/featured-section.tsx`
- **Purpose:** Displays curated featured tools with premium section hierarchy and a full-directory link.
- **Uses:** `lib/queries/listings.ts`, `components/tool-card.tsx`, `components/ui/container.tsx`
- **Used By:** `app/page.tsx`
- **Notes:** Returns nothing when no featured listings exist.

### SubmitCtaSection

- **Path:** `components/sections/submit-cta-section.tsx`
- **Purpose:** Invites community tool submissions and explains the human review and free submission model.
- **Uses:** `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Uses theme-derived colors with a distinct high-contrast action across all four themes.

### ContactSection

- **Path:** `components/sections/contact-section.tsx`
- **Purpose:** Provides the homepage contact form and supporting privacy and response expectations.
- **Uses:** React state, `components/ui/container.tsx`, `app/api/v1/contact/route.ts`, `lucide-react`
- **Used By:** `app/page.tsx`
- **Notes:** Mobile-first form with a 2000-character limit, live status messages, and honeypot protection.
