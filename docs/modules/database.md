# Module: Database

### db/schema.ts

- **Path:** `db/schema.ts`
- **Purpose:** Defines the listings, public tool submissions, and private contact messages tables with indexes, defaults, and constraints.
- **Uses:** `drizzle-orm/pg-core`, `drizzle-orm`
- **Used By:** `db/index.ts`, API routes, listing queries, admin actions, Drizzle Kit
- **Notes:** Contact messages use timezone-aware timestamps, allowlist checks, and an unread partial index; listing JSON-LD constraints remain unchanged.

### db/index.ts

- **Path:** `db/index.ts`
- **Purpose:** Creates the shared Drizzle PostgreSQL client for trusted server-side database access.
- **Uses:** `drizzle-orm/postgres-js`, `postgres`, `db/schema.ts`
- **Used By:** Server components, API routes, queries, and admin actions
- **Notes:** Uses `prepare: false` for pooler compatibility and requires `DATABASE_URL`.

### drizzle.config.ts

- **Path:** `drizzle.config.ts`
- **Purpose:** Configures Drizzle Kit for PostgreSQL schema and migration generation.
- **Uses:** `drizzle-kit`, `dotenv`, `db/schema.ts`
- **Used By:** Drizzle CLI
- **Notes:** Reads `.env.local` and writes migrations to `drizzle/`.

### drizzle/0001_add_contact_messages.sql

- **Path:** `drizzle/0001_add_contact_messages.sql`
- **Purpose:** Creates and secures the contact message storage used by the homepage contact form.
- **Uses:** PostgreSQL table, check constraints, partial index, RLS, and role privilege statements
- **Used By:** Database deployment workflow
- **Notes:** Must be applied to the target Supabase database before real contact messages can be stored.

### lib/redis.ts

- **Path:** `lib/redis.ts`
- **Purpose:** Configures the Upstash Redis client for click buffering, OAuth codes, public rate limits, and browse-stat caching.
- **Uses:** `@upstash/redis`
- **Used By:** Tracking APIs, submission APIs, contact API, OAuth helpers, `lib/queries/stats.ts`
- **Notes:** Supports split Upstash REST variables and conversion from standard Redis URLs.

### lib/queries/*.ts

- **Path:** `lib/queries/listings.ts`, `lib/queries/trending.ts`, `lib/queries/stats.ts`
- **Purpose:** Encapsulates published listing retrieval, search/filter/sort behavior, trend ranking, and cached browse statistics.
- **Uses:** `drizzle-orm`, `db/index.ts`, `db/schema.ts`, `lib/redis.ts`
- **Used By:** Public pages and homepage sections
- **Notes:** Public listing queries always filter to `status = 'published'`; popularity filters use `0-10k`, `10k-50k`, `50k-100k`, and `100k+` star ranges, with versioned cached counts.
