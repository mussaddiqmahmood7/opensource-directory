# Module: Shared

### components/accessibility-toolbar.tsx

- **Path:** `components/accessibility-toolbar.tsx`
- **Purpose:** Applies persisted theme and font-size preferences and renders compact responsive display controls.
- **Uses:** React (`useState`, `useEffect`, `useId`), `lucide-react`, `components/ui/select.tsx`, browser `localStorage`
- **Used By:** `components/layout/header.tsx`
- **Notes:** Uses widened animated Shadcn selects with instance-safe control IDs, defaults new visitors to Soft Slate, synchronizes `color-scheme`, and reserves hydration space.

### components/layout/header.tsx

- **Path:** `components/layout/header.tsx`
- **Purpose:** Renders the sticky responsive public navigation, theme-aware brand, About/contact paths, mobile menu, and display preferences.
- **Uses:** `components/brand-mark.tsx`, `components/accessibility-toolbar.tsx`, `components/ui/container.tsx`, `next/link`, React state/effect, `lucide-react`
- **Used By:** `app/layout.tsx`
- **Notes:** The inert closed state prevents hidden focus targets; smooth reduced-motion-aware transitions and an `lg` desktop breakpoint protect tablet layouts at large font scales.

### components/layout/footer.tsx

- **Path:** `components/layout/footer.tsx`
- **Purpose:** Renders product positioning, directory/submission/About/contact links, founder GitHub link, and current-year attribution.
- **Uses:** `components/brand-mark.tsx`, `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/layout.tsx`
- **Notes:** Responsive two-column layout with theme-derived surfaces and colors.

### components/brand-mark.tsx

- **Path:** `components/brand-mark.tsx`
- **Purpose:** Reuses the favicon geometry as the visible TiloBox logo.
- **Uses:** `lib/utils.ts`, theme CSS variables
- **Used By:** `components/layout/header.tsx`, `components/layout/footer.tsx`
- **Notes:** Background, border, and T colors adapt independently across all five themes.

### app/about/page.tsx

- **Path:** `app/about/page.tsx`
- **Purpose:** Introduces the founder, the directory's motivation, and personal contact links.
- **Uses:** `next/image`, `lucide-react`, `components/ui/container.tsx`
- **Used By:** Next.js routing (`/about`), public header/footer navigation
- **Notes:** Uses the founder's public GitHub profile image and links to GitHub and LinkedIn.

### components/ui/container.tsx

- **Path:** `components/ui/container.tsx`
- **Purpose:** Provides standardized full-width max-width wrappers and responsive page gutters.
- **Uses:** React, `lib/utils.ts`
- **Used By:** Public and admin pages, layouts, and section components
- **Notes:** Mobile gutters are 16px; supports `default` and `small` maximum widths.

### components/ui/button.tsx

- **Path:** `components/ui/button.tsx`
- **Purpose:** Provides shared variant-driven button styling and accessible production touch sizes.
- **Uses:** `class-variance-authority`, `radix-ui`, `lib/utils.ts`
- **Used By:** Forms, tables, toggles, pagination, admin actions, and public pages
- **Notes:** Supports default, outline, secondary, ghost, destructive, and link variants with composable `asChild` behavior.

### components/ui/data-table.tsx

- **Path:** `components/ui/data-table.tsx`
- **Purpose:** Provides TanStack table rendering, URL-synced sorting and pagination, horizontal mobile scrolling, and row navigation.
- **Uses:** `@tanstack/react-table`, `next/navigation`, `components/ui/table.tsx`, `components/ui/button.tsx`
- **Used By:** `components/listing-columns.tsx`, admin table wrappers
- **Notes:** Compact mode reduces header and row density while preserving every column inside a contained horizontal scroller; rows remain keyboard accessible.

### components/search-experience-provider.tsx

- **Path:** `components/search-experience-provider.tsx`
- **Purpose:** Preserves an in-progress homepage search draft and its focus intent while navigation replaces the page-level search component.
- **Uses:** React context, state, callbacks, and refs
- **Used By:** `app/layout.tsx`, `components/search-bar.tsx`
- **Notes:** Keeps every in-flight keystroke available until the browse URL settles, then releases the transfer without persisting stale searches across unrelated routes.

### components/ui/select.tsx

- **Path:** `components/ui/select.tsx`
- **Purpose:** Provides reusable Shadcn-styled Radix Select primitives with portal positioning and polished open/close motion.
- **Uses:** `radix-ui`, `lucide-react`, React, `lib/utils.ts`
- **Used By:** `components/accessibility-toolbar.tsx`, `components/sections/contact-section.tsx`
- **Notes:** Includes accessible triggers, values, items, selection indicators, separators, and scroll controls with reduced-motion support inherited globally.

### components/ui/multi-select-dropdown.tsx

- **Path:** `components/ui/multi-select-dropdown.tsx`
- **Purpose:** Renders searchable multi-select filter menus with counts and clear actions.
- **Uses:** React state/effects/id, `lucide-react`, `lib/utils.ts`
- **Used By:** `components/browse-filters.tsx`
- **Notes:** Supports Escape/outside-click dismissal, animated menu entry, menu semantics, checked state, and viewport-safe dropdown width.

### app/layout.tsx

- **Path:** `app/layout.tsx`
- **Purpose:** Defines site metadata, font, first-paint theme initialization, and the shared public header/main/footer shell.
- **Uses:** `next/font/google`, `components/layout/header.tsx`, `components/layout/footer.tsx`, `components/search-experience-provider.tsx`, `app/globals.css`
- **Used By:** All App Router pages
- **Notes:** The inline initializer prevents theme flash, defaults to Soft Slate with native light controls, and wraps the public shell with persistent search-transfer state.

### app/globals.css

- **Path:** `app/globals.css`
- **Purpose:** Defines Tailwind/Shadcn tokens, five themes, font sizes, solid alternating section surfaces, and global focus/selection/motion behavior.
- **Uses:** `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`
- **Used By:** `app/layout.tsx` and theme-aware component class names
- **Notes:** Soft Slate uses the light neutral `#f3f4f6` canvas with white surfaces, standard component geometry, no decorative gradients, and restrained shadows; every theme retains a literal 320px minimum and opaque alternating sections.

### next.config.ts

- **Path:** `next.config.ts`
- **Purpose:** Configures remote images and bounds database-backed static-generation concurrency.
- **Uses:** Next.js configuration API
- **Used By:** Next.js development, build, and deployment commands
- **Notes:** Uses two build CPUs and two concurrent static-generation tasks to stay within free Supabase pool limits.

### lib/supabase/server.ts

- **Path:** `lib/supabase/server.ts`
- **Purpose:** Creates the trusted server-side Supabase client for admin and server operations.
- **Uses:** `@supabase/supabase-js`
- **Used By:** Admin routes and protected server logic
- **Notes:** The service role key is server-only and must never be exposed to client components.

### lib/supabase/client.ts

- **Path:** `lib/supabase/client.ts`
- **Purpose:** Creates the browser-side Supabase client for public-key auth interactions.
- **Uses:** `@supabase/supabase-js`
- **Used By:** Client auth components
- **Notes:** Uses only public environment variables.

### lib/supabase/middleware.ts

- **Path:** `lib/supabase/middleware.ts`
- **Purpose:** Refreshes cookie-backed Supabase sessions and redirects unauthenticated admin requests to login.
- **Uses:** `@supabase/ssr`, `next/server`
- **Used By:** `proxy.ts`
- **Notes:** Validates the current user server-side and mirrors refreshed cookies onto both the request and response.

### proxy.ts

- **Path:** `proxy.ts`
- **Purpose:** Connects the Next.js 16 request boundary to Supabase session refresh and admin route protection.
- **Uses:** `next/server`, `lib/supabase/middleware.ts`
- **Used By:** Next.js request pipeline
- **Notes:** Uses the Next.js 16 `proxy` convention and excludes static assets and image requests through its matcher.

### lib/utils.ts

- **Path:** `lib/utils.ts`
- **Purpose:** Merges conditional Tailwind class names without conflicts.
- **Uses:** `clsx`, `tailwind-merge`
- **Used By:** Shared UI components and feature components
- **Notes:** Exports the standard `cn()` helper.

### lib/taxonomy.ts

- **Path:** `lib/taxonomy.ts`
- **Purpose:** Converts MCP-friendly category and tag slugs into readable display labels.
- **Uses:** Static canonical category and acronym maps
- **Used By:** `lib/mcp/handlers.ts`, `lib/actions/admin-listings.ts`
- **Notes:** Canonicalizes known categories and preserves common technical acronym casing.
