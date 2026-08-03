# Dumb Components

This file documents purely presentational, highly reusable UI components (e.g., buttons, inputs, Shadcn wrappers).
These components MUST NOT contain any business logic or side effects.

### Container

- **Path:** `components/ui/container.tsx`
- **Purpose:** Centralized layout wrapper that controls maximum width and responsive horizontal padding.
- **Uses:** `lib/utils.ts` (cn)
- **Used By:** Layouts, pages, and section components across the app.
- **Notes:** Has a `size` prop (`default` or `small`).

### Data Table

- **Path:** `components/ui/data-table.tsx`
- **Purpose:** Reusable TanStack React Table component that handles pagination, sorting, filtering, and row clicks.
- **Uses:** `@tanstack/react-table`, `components/ui/table.tsx`, `components/pagination-controls.tsx`
- **Used By:** `components/listing-columns.tsx`, admin components.
- **Notes:** Purely presentational wrapper for table state logic.

### Table

- **Path:** `components/ui/table.tsx`
- **Purpose:** Shadcn UI Table primitives.
- **Uses:** `lib/utils.ts` (cn)
- **Used By:** `components/ui/data-table.tsx`
- **Notes:** Uses standard table tags styled with Tailwind.

### Input

- **Path:** `components/ui/input.tsx`
- **Purpose:** Shadcn UI Input primitive.
- **Uses:** `lib/utils.ts` (cn)
- **Used By:** `components/search-bar.tsx`, `components/ui/data-table.tsx`, forms.
- **Notes:** Standard styled input field.

### Tool Card Skeleton

- **Path:** `components/ui/tool-card-skeleton.tsx`
- **Purpose:** Loading placeholders for tool cards and whole sections.
- **Uses:** `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/container.tsx`
- **Used By:** `app/browse/page.tsx`, `app/category/[slug]/page.tsx`
- **Notes:** Uses Tailwind's `animate-pulse` utility.
