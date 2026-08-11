# Module: Database

### Database Schema

- **Path:** `db/schema.ts`
- **Purpose:** Defines listings, private quality reviews, relational authors/categories/tags/alternatives, junctions, and ranking and foreign-key indexes.
- **Uses:** `drizzle-orm/pg-core`, `drizzle-orm`, `db/quality-schema.ts`
- **Used By:** `db/index.ts`, API routes, listing queries, admin actions, Drizzle Kit
- **Notes:** Public content remains on listings; evidence manifests and quality reports use a separate private one-to-one record.

### Listing Quality Schema

- **Path:** `db/quality-schema.ts`
- **Purpose:** Defines the private one-to-one evidence manifest, quality report, fingerprint, and verification timestamps for an accepted MCP listing.
- **Uses:** `drizzle-orm/pg-core`, `db/schema.ts` listing identifier supplied by the schema factory
- **Used By:** `db/schema.ts`, `lib/mcp/listing-write-handlers.ts`, Drizzle Kit
- **Notes:** The fingerprint is unique; the deployment migration enables RLS and revokes anonymous and authenticated access.

### Listing Quality Review Migration

- **Path:** `drizzle/0005_nasty_apocalypse.sql`
- **Purpose:** Creates the private listing-quality review table, cascading listing foreign key, unique content fingerprint, RLS, and restricted privileges.
- **Uses:** PostgreSQL JSONB, timestamptz, B-tree uniqueness, RLS, role revocation
- **Used By:** Drizzle database deployment workflow
- **Notes:** Must be applied before deploying the MCP v3 write handlers.

### Listing Quality Schema Snapshot

- **Path:** `drizzle/meta/0005_snapshot.json`
- **Purpose:** Records the Drizzle schema state containing the private listing-quality review table.
- **Uses:** Drizzle Kit metadata format
- **Used By:** Future Drizzle migration generation
- **Notes:** Must remain synchronized with migration journal entry 0005 and `db/schema.ts`.

### Community Schema

- **Path:** `db/community-schema.ts`
- **Purpose:** Defines public submissions and private contact messages separately from the directory taxonomy schema.
- **Uses:** `drizzle-orm/pg-core`, `drizzle-orm`
- **Used By:** `db/schema.ts` re-exports, APIs, admin pages, and Drizzle Kit
- **Notes:** Contact constraints and the unread partial index are unchanged; both tables remain protected by RLS.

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

### Relational Taxonomy Migration

- **Path:** `drizzle/0002_relational_taxonomy_indexes.sql`
- **Purpose:** Reproduces the relational taxonomy, migrates old flat values, maps functional categories, adds indexes and checks, and secures public-schema tables.
- **Uses:** PostgreSQL DDL, conditional migration blocks, data remapping, RLS, grants, and policies
- **Used By:** Drizzle database deployment workflow
- **Notes:** Idempotent against the already-relational production state and keeps one `tutorial_markdown` column on listings.

### Relational Schema Snapshot

- **Path:** `drizzle/meta/0002_snapshot.json`
- **Purpose:** Records the Drizzle schema state after relational taxonomy and ranking indexes.
- **Uses:** Drizzle Kit metadata format
- **Used By:** Future Drizzle migration generation
- **Notes:** Must stay synchronized with `db/schema.ts` and migration journal entry 0002.

### Normalized Alternatives Migration

- **Path:** `drizzle/0003_normalized-alternatives.sql`
- **Purpose:** Creates alternative targets and their listing junction, migrates every legacy text value, adds foreign keys/indexes, and removes the flat column.
- **Uses:** PostgreSQL DDL, data migration, RLS, explicit grants, and published-listing policies
- **Used By:** Drizzle database deployment workflow
- **Notes:** Public reads can resolve alternative collections; anonymous writes remain revoked.

### Alternatives Schema Snapshot

- **Path:** `drizzle/meta/0003_snapshot.json`
- **Purpose:** Records the Drizzle schema after alternative-target normalization.
- **Uses:** Drizzle Kit metadata format
- **Used By:** Future Drizzle migration generation
- **Notes:** Must stay synchronized with the migration journal and current schema exports.

### lib/redis.ts

- **Path:** `lib/redis.ts`
- **Purpose:** Configures the Upstash Redis client for click buffering, OAuth codes, public rate limits, and browse-stat caching.
- **Uses:** `@upstash/redis`
- **Used By:** Tracking APIs, submission APIs, contact API, OAuth helpers, `lib/queries/stats.ts`
- **Notes:** Supports split Upstash REST variables and conversion from standard Redis URLs; OAuth tokens and visit deduplication use expiring keys.

### Core Listing Queries

- **Path:** `lib/queries/listings.ts`, `lib/queries/trending.ts`, `lib/queries/stats.ts`
- **Purpose:** Provides the stable query export surface, core retrieval, trend ranking, and cached browse statistics.
- **Uses:** `drizzle-orm`, `db/index.ts`, `db/schema.ts`, `lib/redis.ts`
- **Used By:** Public pages and homepage sections
- **Notes:** Public queries filter to published listings; browse stats expose top-five category, license, alternative, star, visit, and star-delta groups with signal-readiness flags.

### Shared Listing Query Projections

- **Path:** `lib/queries/listing-query-shared.ts`
- **Purpose:** Defines reusable relational projections, listing preview fields, result formatting, alternative matching, and safe search terms.
- **Uses:** `drizzle-orm`, `db/index.ts`, `db/schema.ts`
- **Used By:** Core, search, table, taxonomy, and trending listing query modules
- **Notes:** Exposes every normalized alternative relationship and keeps preview projections consistent across directory surfaces.

### Listing Search Queries

- **Path:** `lib/queries/listing-search.ts`
- **Purpose:** Searches published listings across identity, license, category, tag, and normalized alternative relationships.
- **Uses:** `lib/queries/listing-query-shared.ts`, `drizzle-orm`, `db/index.ts`, `db/schema.ts`
- **Used By:** `lib/queries/listings.ts` export surface and search consumers
- **Notes:** Preserves relevance ordering and caps normalized search terms.

### Listing Table Queries

- **Path:** `lib/queries/listing-table.ts`
- **Purpose:** Applies browse/admin filters, relational search, sorting, pagination, and windowed result counts.
- **Uses:** `lib/queries/listing-query-shared.ts`, `drizzle-orm`, `db/index.ts`, `db/schema.ts`
- **Used By:** `lib/queries/listings.ts` export surface and directory/admin tables
- **Notes:** Keeps one fallback count only for out-of-range pages.

### Listing Taxonomy Queries

- **Path:** `lib/queries/listing-taxonomy.ts`
- **Purpose:** Resolves functional categories and normalized alternative targets and returns their published listing collections.
- **Uses:** `lib/queries/listing-query-shared.ts`, `drizzle-orm`, `db/index.ts`, `db/schema.ts`
- **Used By:** Category pages, alternative pages, sitemap, and `lib/queries/listings.ts`
- **Notes:** Alternative pages use exact stable slugs rather than approximate text matching.
