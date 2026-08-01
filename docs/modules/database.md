# Module: Database

This documentation covers the database layer — Drizzle ORM schema, client, and configuration.

_(No file documented here should exceed 300 lines)._

---

### db/schema.ts

- **Path:** `db/schema.ts`
- **Purpose:** Defines the Drizzle ORM schema for the `listings` and `submissions` PostgreSQL tables. Contains all column definitions, types, defaults, and constraints. `githubUrl` is the unique dedup key.
- **Uses:** `drizzle-orm/pg-core` (pgTable, text, timestamp, boolean, integer, uuid)
- **Used By:** `db/index.ts`, `app/tools/[slug]/page.tsx`
- **Notes:** Status defaults to `'draft'`. Tags is a text array. Category is one of `'Open Source'`, `'Free SaaS'`, `'AI Models'`.

---

### db/index.ts

- **Path:** `db/index.ts`
- **Purpose:** Creates and exports the Drizzle database client instance. Connects to Supabase PostgreSQL via `DATABASE_URL` using the `postgres` driver with `prepare: false` for connection pooler compatibility.
- **Uses:** `drizzle-orm/postgres-js`, `postgres`, `db/schema.ts`
- **Used By:** `app/tools/[slug]/page.tsx`, all server-side data-fetching code
- **Notes:** Single shared connection. Throws if `DATABASE_URL` is not set.

---

### drizzle.config.ts

- **Path:** `drizzle.config.ts`
- **Purpose:** Configuration file for Drizzle Kit CLI (`drizzle-kit push`, `drizzle-kit generate`). Points to the schema file and sets PostgreSQL dialect.
- **Uses:** `drizzle-kit` (defineConfig)
- **Used By:** CLI tool only (`pnpm drizzle-kit push`)
- **Notes:** Outputs migrations to `./drizzle` directory. Uses `DATABASE_URL` env var.

---

### lib/redis.ts

- **Path:** `lib/redis.ts`
- **Purpose:** Upstash Redis client setup for click tracking.
- **Uses:** `@upstash/redis`
- **Used By:** `app/api/v1/track-click/route.ts`, `app/api/v1/flush-clicks/route.ts`, `app/api/v1/submit/route.ts`
- **Notes:** Uses `REDIS_URL` or `UPSTASH_REDIS_REST_URL`. Auto-converts standard `redis://` URLs to Upstash REST endpoints if needed.

---

### lib/queries/*.ts

- **Path:** `lib/queries/listings.ts`, `lib/queries/trending.ts`
- **Purpose:** Encapsulates complex Drizzle queries for fetching listings (published, featured, recent, categories, search, trending, most visited).
- **Uses:** `drizzle-orm`, `db/index.ts`, `db/schema.ts`
- **Used By:** All frontend pages and sections.
- **Notes:** `searchListings` uses Drizzle `ilike` and `sql` template literals for full-text search fallback.
