# Business Components

This file documents smart components that contain specific business logic or connect to state/server actions.
These components are typically tied to a specific module and are not globally reusable.

### Pagination Controls

- **Path:** `components/pagination-controls.tsx`
- **Purpose:** Standalone pagination interface specifically for the grid view on the browse page. Manipulates search params.
- **Uses:** `next/navigation` (`useRouter`, `useSearchParams`, `usePathname`), `components/ui/button.tsx`
- **Used By:** `app/browse/page.tsx`, `app/category/[slug]/page.tsx`
- **Notes:** Syncs pagination state with URL search parameters.

### Listing Columns

- **Path:** `components/listing-columns.tsx`
- **Purpose:** Defines the columns for the TanStack React Table for listings. Also exports `ListingsDataTable`, a wrapper over the generic `DataTable` that injects the routing logic for row clicks.
- **Uses:** `@tanstack/react-table`, `next/navigation` (`useRouter`), `components/ui/data-table.tsx`
- **Used By:** `components/sections/top-trending-table-section.tsx`, `components/sections/top-visited-table-section.tsx`, `app/browse/page.tsx`, `app/category/[slug]/page.tsx`
- **Notes:** Configures columns (Name, Category, License, Alternatives To, Stars, Links) and direct external link routing without triggering row clicks.

### View Toggle

- **Path:** `components/view-toggle.tsx`
- **Purpose:** Toggles between grid and table directory views while preserving the rest of the URL state.
- **Uses:** `next/navigation` (`useRouter`, `useSearchParams`), `components/ui/button.tsx`, `lucide-react`
- **Used By:** `components/browse-filters.tsx`
- **Notes:** State is derived from the `view` search parameter and the control exposes pressed state through an accessible labeled group.
