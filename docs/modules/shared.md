# Module: Shared

This documentation covers global components, shared utilities, and foundational elements that are completely decoupled from specific business logic.

_(No file documented here should exceed 300 lines)._

---

### components/accessibility-toolbar.tsx

- **Path:** `components/accessibility-toolbar.tsx`
- **Purpose:** Client component providing theme and font size pickers. Reads `localStorage` on mount and sets `data-theme` / `data-font-size` attributes on `<html>`. Updates both `localStorage` and DOM on change. Renders nothing until mounted to avoid hydration mismatch.
- **Uses:** React (`useState`, `useEffect`)
- **Used By:** `components/layout/header.tsx`
- **Notes:** Theme key: `tilobox-theme`. Font size key: `tilobox-font-size`. No database persistence.

---

### components/tool-logo.tsx

- **Path:** `components/tool-logo.tsx`
- **Purpose:** Displays a tool's logo using `next/image`. Falls back to a styled monogram div (first letter of tool name) if `imageUrl` is null or the image fails to load.
- **Uses:** `next/image`, React (`useState`)
- **Used By:** `app/tools/[slug]/page.tsx`
- **Notes:** Accepts configurable `size` prop (default 64px). Uses `onError` callback for fallback.

---

### components/layout/header.tsx

- **Path:** `components/layout/header.tsx`
- **Purpose:** Site header with TiloBox logo linking to `/`, navigation links (Browse, Submit a Tool), and the `AccessibilityToolbar`. Responsive — shows hamburger menu on mobile with slide-down nav.
- **Uses:** `components/accessibility-toolbar.tsx`, `next/link`, `lucide-react` (Menu, X), React (`useState`)
- **Used By:** `app/layout.tsx`
- **Notes:** Sticky header with `backdrop-blur-md`. `z-50` for overlay priority.

---

### components/layout/footer.tsx

- **Path:** `components/layout/footer.tsx`
- **Purpose:** Site footer with copyright notice, navigation links (Browse, Submit, GitHub), and "Built with ❤️" tagline.
- **Uses:** `next/link`
- **Used By:** `app/layout.tsx`
- **Notes:** Server component. `mt-auto` ensures footer stays at bottom of flex layout.

---

### lib/supabase/server.ts

- **Path:** `lib/supabase/server.ts`
- **Purpose:** Creates a server-side Supabase client using `SUPABASE_SERVICE_ROLE_KEY`. For admin operations and server components. Auth persistence and auto-refresh are disabled.
- **Uses:** `@supabase/supabase-js` (createClient)
- **Used By:** Admin routes (Phase 4)
- **Notes:** NEVER expose this client or its key to the browser.

---

### lib/supabase/client.ts

- **Path:** `lib/supabase/client.ts`
- **Purpose:** Creates a browser-side Supabase client using `NEXT_PUBLIC_SUPABASE_ANON_KEY`. For client components that need auth state.
- **Uses:** `@supabase/supabase-js` (createClient)
- **Used By:** Client components needing auth (Phase 4)
- **Notes:** Uses public anon key, safe for browser exposure.

---

### lib/utils.ts

- **Path:** `lib/utils.ts`
- **Purpose:** Exports the `cn()` utility function that merges Tailwind CSS classes using `clsx` and `tailwind-merge`.
- **Uses:** `clsx`, `tailwind-merge`
- **Used By:** `components/ui/button.tsx`, various components
- **Notes:** Standard Shadcn/UI utility.

---

### components/ui/button.tsx

- **Path:** `components/ui/button.tsx`
- **Purpose:** Shadcn Button component with multiple variants (default, outline, secondary, ghost, destructive, link) and sizes.
- **Uses:** `class-variance-authority`, `radix-ui` (Slot), `lib/utils.ts`
- **Used By:** Various pages and components
- **Notes:** Supports `asChild` prop for composition.

---

### app/layout.tsx

- **Path:** `app/layout.tsx`
- **Purpose:** Root layout. Sets Inter font, TiloBox metadata (title, description, OpenGraph), `data-theme="cyberpunk-slate"` and `data-font-size="default"` on `<html>`, `suppressHydrationWarning`. Wraps children with Header and Footer.
- **Uses:** `next/font/google` (Inter), `components/layout/header.tsx`, `components/layout/footer.tsx`, `app/globals.css`
- **Used By:** All pages (Next.js root layout)
- **Notes:** Uses template metadata for child page titles: `%s | TiloBox`.

---

### app/globals.css

- **Path:** `app/globals.css`
- **Purpose:** Global styles with Tailwind v4 imports, `@theme inline` block, 4 theme definitions via `[data-theme]` selectors (cyberpunk-slate, classic-obsidian, paper-light, terminal-monochrome), and font size system via `[data-font-size]` selectors.
- **Uses:** `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`
- **Used By:** `app/layout.tsx` (imported globally)
- **Notes:** Cyberpunk-slate is the default theme (set on `:root`). Maps to Shadcn CSS variable names.
