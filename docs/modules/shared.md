# Module: Shared

### components/accessibility-toolbar.tsx

- **Path:** `components/accessibility-toolbar.tsx`
- **Purpose:** Applies persisted theme and font-size preferences and renders compact responsive display controls.
- **Uses:** React (`useState`, `useEffect`), `lucide-react`, browser `localStorage`
- **Used By:** `components/layout/header.tsx`
- **Notes:** Validates stored values, synchronizes native `color-scheme`, and reserves space before hydration to prevent layout shift.

### components/layout/header.tsx

- **Path:** `components/layout/header.tsx`
- **Purpose:** Renders the sticky responsive public navigation, brand, contact path, mobile menu, and display preferences.
- **Uses:** `components/accessibility-toolbar.tsx`, `components/ui/container.tsx`, `next/link`, React state/effect, `lucide-react`
- **Used By:** `app/layout.tsx`
- **Notes:** Mobile actions meet touch-size guidance and the menu closes on navigation or Escape.

### components/layout/footer.tsx

- **Path:** `components/layout/footer.tsx`
- **Purpose:** Renders product positioning, directory/submission/contact links, GitHub link, and current-year attribution.
- **Uses:** `components/ui/container.tsx`, `next/link`, `lucide-react`
- **Used By:** `app/layout.tsx`
- **Notes:** Responsive two-column layout with theme-derived surfaces and colors.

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
- **Notes:** Clickable rows are keyboard accessible and ignore nested links, buttons, inputs, and selects.

### components/ui/multi-select-dropdown.tsx

- **Path:** `components/ui/multi-select-dropdown.tsx`
- **Purpose:** Renders searchable multi-select filter menus with counts and clear actions.
- **Uses:** React state/effects/id, `lucide-react`, `lib/utils.ts`
- **Used By:** `components/browse-filters.tsx`
- **Notes:** Supports Escape/outside-click dismissal, menu semantics, checked state, and viewport-safe dropdown width.

### app/layout.tsx

- **Path:** `app/layout.tsx`
- **Purpose:** Defines site metadata, font, first-paint theme initialization, and the shared public header/main/footer shell.
- **Uses:** `next/font/google`, `components/layout/header.tsx`, `components/layout/footer.tsx`, `app/globals.css`
- **Used By:** All App Router pages
- **Notes:** The inline preference initializer prevents theme flash and sets native light/dark control rendering before hydration.

### app/globals.css

- **Path:** `app/globals.css`
- **Purpose:** Defines Tailwind/Shadcn tokens, four themes, font sizes, global focus/selection/motion behavior, and premium grid/shadow utilities.
- **Uses:** `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`
- **Used By:** `app/layout.tsx` and theme-aware component class names
- **Notes:** Includes reduced-motion safeguards, a 320px minimum viewport, and theme-specific shadow colors.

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

### lib/utils.ts

- **Path:** `lib/utils.ts`
- **Purpose:** Merges conditional Tailwind class names without conflicts.
- **Uses:** `clsx`, `tailwind-merge`
- **Used By:** Shared UI components and feature components
- **Notes:** Exports the standard `cn()` helper.
