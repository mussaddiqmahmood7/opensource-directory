# Server Actions

### Admin Listing Actions

- **Path:** `lib/actions/admin-listings.ts`
- **Purpose:** Authenticates and performs listing publication, deletion, and atomic content/category/tag updates.
- **Uses:** `db/index.ts`, `db/schema.ts`, `lib/supabase/server.ts`, `lib/taxonomy.ts`, Next.js cache revalidation
- **Used By:** Admin listing table and edit form
- **Notes:** Functional categories and tags are independently replaced inside one transaction; publishing remains admin-only.
