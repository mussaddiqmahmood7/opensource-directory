# Module: Contact

### components/sections/contact-section.tsx

- **Path:** `components/sections/contact-section.tsx`
- **Purpose:** Renders the homepage contact experience, manages form submission state, and posts validated contact details to the contact API.
- **Uses:** React (`useRef`, `useState`), `lucide-react`, `components/ui/container.tsx`, `components/ui/select.tsx`, `app/api/v1/contact/route.ts`
- **Used By:** `app/page.tsx`
- **Notes:** Uses an animated required Shadcn topic select, accessible labels, live status feedback, character limits, responsive layout, and a hidden honeypot field.

### app/api/v1/contact/route.ts

- **Path:** `app/api/v1/contact/route.ts`
- **Purpose:** Accepts public contact messages after payload, content-type, size, origin, honeypot, and rate-limit checks, then persists unread messages.
- **Uses:** `zod`, `@upstash/ratelimit`, `lib/redis.ts`, `db/index.ts`, `db/schema.ts`
- **Used By:** `components/sections/contact-section.tsx`
- **Notes:** Allows five requests per hour per IP, rejects non-JSON/oversized requests, and never exposes stored messages through a public read route.

### app/admin/messages/page.tsx

- **Path:** `app/admin/messages/page.tsx`
- **Purpose:** Admin dashboard view to list, read, and archive incoming contact messages.
- **Uses:** `drizzle-orm`, `lib/actions/admin-contact.ts`, `components/ui/button.tsx`
- **Used By:** Accessed via admin sidebar (`app/admin/layout.tsx`)
- **Notes:** Fetches active (non-archived) messages, displaying unread messages first.

### lib/actions/admin-contact.ts

- **Path:** `lib/actions/admin-contact.ts`
- **Purpose:** Server actions for the admin to mark contact messages as read or archived.
- **Uses:** `db/schema.ts`, `next/cache`, `lib/supabase/server.ts`
- **Used By:** `app/admin/messages/page.tsx`
- **Notes:** Protects all mutations by verifying the active Supabase session (checkAdmin).

### contactMessages

- **Path:** `db/schema.ts`
- **Purpose:** Stores contact name, email, topic, message, review status, and timezone-aware creation time.
- **Uses:** `drizzle-orm/pg-core`, `drizzle-orm`
- **Used By:** `app/api/v1/contact/route.ts`, `drizzle/0001_add_contact_messages.sql`
- **Notes:** Uses a sequential identity key, database length and allowlist constraints, and a partial index for unread-message review.

### add_contact_messages Migration

- **Path:** `drizzle/0001_add_contact_messages.sql`
- **Purpose:** Creates the contact message table, constraints, partial unread index, sequence, and Supabase security configuration.
- **Uses:** PostgreSQL DDL, RLS, role privileges
- **Used By:** Database deployment workflow
- **Notes:** Enables RLS and revokes table and sequence access from `anon` and `authenticated`; trusted server database access performs inserts.
