# TiloBox — Full Product Specification

> Agent Reference Document · Version 2.0

---

## 1. Product Overview

TiloBox is an open-source software directory and digital discovery platform. It aggregates open-source GitHub repositories, free SaaS tools, developer utilities, self-hosted software, AI models, and design resources into a single, fast, searchable web application.

The platform runs on a hybrid content model:

- An **MCP server** exposed by TiloBox accepts tool calls from any external AI agent to insert and manage listings. TiloBox has no internal automation, no scheduler, and no AI SDK. It just receives calls and writes to the DB.
- A **lightweight custom admin UI** (built in Next.js with Server Actions) allows human review, editing, and publishing of draft listings.

Every listing gets its own auto-generated SEO landing page with structured metadata, a canonical URL, and Google JSON-LD structured data.

**Core value proposition:** Developers and makers find free, open-source alternatives to paid tools — fast, with real context, not just a GitHub link dump.

---

## 2. Architecture

```
[ External AI Agent ]  ──MCP protocol──▶  [ TiloBox MCP Server ]  ──▶  [ Supabase PostgreSQL ]
  (lives outside                            /api/mcp route                 (Drizzle ORM)
   TiloBox entirely)                        validates + writes
```

TiloBox is a **passive MCP receiver**. It exposes tools. External agents call those tools. No cron jobs, no Gemini SDK, no scheduler, no automation code inside this codebase.

The external agent (whatever AI system you run separately) is responsible for:

- Deciding when to run
- Discovering tools to add
- Calling TiloBox's MCP endpoint with a valid payload

TiloBox is responsible for:

- Validating the payload (Zod)
- Deduplicating (conflict on `githubUrl`)
- Writing the draft to Supabase
- Exposing the listing via the frontend after admin approval

---

## 3. Tech Stack

| Layer            | Technology                | Notes                                                  |
| ---------------- | ------------------------- | ------------------------------------------------------ |
| Framework        | Next.js 14+ (App Router)  | SSR, ISR, dynamic metadata, server actions             |
| Database         | Supabase (PostgreSQL)     | Auth, RLS, real-time                                   |
| ORM              | Drizzle ORM + Drizzle Kit | Type-safe, shared schema across app and MCP server     |
| Styling          | Tailwind CSS + Shadcn/UI  | CSS variable-driven theming                            |
| Search           | Postgres ILIKE            | Simple full-text matching, no Algolia at v1            |
| Caching / Queues | Redis                     | Buffered click-count writes via scheduled endpoint     |
| MCP Server       | Custom Next.js API route  | Receives external agent calls, validates, writes to DB |
| Hosting          | Vercel                    | Standard deployment, no cron needed                    |

**No Payload CMS.** Admin is a custom `/admin` route in Next.js protected by Supabase Auth, using Server Actions for all mutations.

**No internal AI SDK.** No Gemini, no OpenAI, no LangChain inside this codebase.

**No cron jobs.** The external agent handles scheduling. TiloBox has no `vercel.json` cron config.

---

## 4. Database Schema (`db/schema.ts`)

```typescript
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
} from 'drizzle-orm/pg-core';

// Core listings table
export const listings = pgTable('listings', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(), // max 160 chars
  description: text('description').notNull(),
  githubUrl: text('github_url').unique(),
  sourceUrl: text('source_url').notNull().unique(), // primary dedup key
  websiteUrl: text('website_url'),
  imageUrl: text('image_url'), // constructed URL string or custom logoUrl, never an upload

  // Categorization
  category: text('category').notNull(), // 'Open Source' | 'Free SaaS' | 'AI Models'
  tags: text('tags').array().default([]), // e.g. ['typescript','docker','self-hosted']
  license: text('license').default('MIT'),
  alternativeTo: text('alternative_to'), // e.g. 'Figma', 'Notion', 'Slack'

  // GitHub signals
  starsCount: integer('stars_count').default(0),
  starsCountPrev: integer('stars_count_prev').default(0), // snapshot — used for trend delta
  lastCommitAt: timestamp('last_commit_at'), // repo health signal

  // Engagement
  visitCount: integer('visit_count').default(0), // flushed from Redis in batches, never written directly

  // SEO
  metaTitle: text('meta_title').notNull(),
  metaDescription: text('meta_description').notNull(),
  schemaCategory: text('schema_category').default('DeveloperApplication'),

  // Content
  quickSummary: text('quick_summary'), // 1–2 sentences — safe field for agent output
  tutorialMarkdown: text('tutorial_markdown'), // human-curated only, optional

  // Workflow
  isFeatured: boolean('is_featured').default(false),
  status: text('status').default('draft').notNull(), // 'draft' | 'published'
  source: text('source', { enum: ['admin', 'mcp', 'public'] })
    .default('admin')
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// User-submitted tools
export const submissions = pgTable('submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  githubUrl: text('github_url'),
  sourceUrl: text('source_url').notNull().unique(),
  logoUrl: text('logo_url'),
  websiteUrl: text('website_url'),
  submittedBy: text('submitted_by'), // email, optional
  note: text('note'),
  status: text('status').default('pending').notNull(), // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

**Category values at launch:** `'Open Source'` | `'Free SaaS'` | `'AI Models'` — three only. Expand later when data fills in.

---

## 5. MCP Server (`/api/mcp`)

TiloBox exposes an MCP endpoint with standard OAuth 2.0 support. External agents connect to this URL, discover the OAuth endpoints, and authenticate using a standard OAuth flow.

### OAuth 2.0 Discovery

```
GET https://tilobox.com/api/mcp
```

Returns a JSON discovery document containing the available tools, alongside the `authorization_url` and `token_url` required for OAuth 2.0 connections.

### OAuth Endpoints

1. **Authorize (`/api/mcp/oauth/authorize`)**: Redirects users to login (if not authenticated), then generates a short-lived authorization code stored in Redis.
2. **Token (`/api/mcp/oauth/token`)**: Exchanges the authorization code for an `access_token` (which evaluates to the `MCP_SECRET`).

### Tool Execution

```
POST https://tilobox.com/api/mcp
Authorization: Bearer <MCP_SECRET>
```

Every incoming MCP request to execute a tool must include `Authorization: Bearer <MCP_SECRET>`. The route rejects anything without a valid matching secret with a `401`.

### Tool: `insert_tilobox_listing`

This is the primary tool external agents call to add a new listing.

**Zod validation schema:**

```typescript
import { z } from 'zod';

export const InsertListingSchema = z
  .object({
    name: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/), // lowercase, hyphenated only
    tagline: z.string().max(160),
    quickSummary: z.string().max(300), // 2 sentences max, no install commands
    githubUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    logoUrl: z
      .string()
      .url()
      .regex(/\.(png|jpe?g|webp|svg|gif)$/i)
      .optional(),
    owner: z.string().optional(), // GitHub repo owner, used for image URL construction
    repo: z.string().optional(), // GitHub repo name, used for image URL construction
    category: z.enum(['Open Source', 'Free SaaS', 'AI Models']),
    license: z.string().default('MIT'),
    alternativeTo: z.string().optional(),
    tags: z.array(z.string()).max(6),
  })
  .superRefine((data, ctx) => {
    if (!data.githubUrl && !data.websiteUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'At least one of githubUrl or websiteUrl must be provided.',
        path: ['websiteUrl'],
      });
    }
  });
```

**Tool handler logic:**

```typescript
export async function insertTiloBoxListingTool(
  input: z.infer<typeof InsertListingSchema>
) {
  // Construct image URL — no upload, just a string
  const imageUrl = `https://opengraph.githubassets.com/1/${input.owner}/${input.repo}`;

  // Build pSEO fields server-side, not by the agent
  const metaTitle = input.alternativeTo
    ? `${input.name} — Free Open Source Alternative to ${input.alternativeTo}`
    : `${input.name} — Free ${input.category} Tool`;

  const metaDescription = `${input.tagline}. Explore features, installation, and use cases on TiloBox.`;

  // Insert — skip silently if githubUrl already exists (dedup)
  await db
    .insert(listings)
    .values({ ...input, imageUrl, metaTitle, metaDescription, status: 'draft' })
    .onConflictDoNothing({ target: listings.githubUrl });

  return { success: true };
}
```

### Tool: `update_stars_and_commit`

Called by external agent (on whatever schedule it decides) to refresh GitHub signals.

```typescript
export const UpdateStarsSchema = z.object({
  slug: z.string(),
  starsCount: z.number(),
  lastCommitAt: z.string().datetime(),
});

export async function updateStarsAndCommitTool(
  input: z.infer<typeof UpdateStarsSchema>
) {
  // Copy current starsCount to starsCountPrev before overwriting — always
  const current = await db.query.listings.findFirst({
    where: eq(listings.slug, input.slug),
  });
  if (!current) return { success: false, reason: 'not found' };

  await db
    .update(listings)
    .set({
      starsCountPrev: current.starsCount,
      starsCount: input.starsCount,
      lastCommitAt: new Date(input.lastCommitAt),
      updatedAt: new Date(),
    })
    .where(eq(listings.slug, input.slug));

  return { success: true };
}
```

### Tool: `check_urls_exist`

Called by external agent to bulk-check if GitHub URLs are already listed, saving generation context and time.

```typescript
export const CheckUrlsSchema = z.object({
  urls: z.array(z.string().url()).max(50),
});
```

Returns `{ exists: string[], missing: string[] }`.

### Tool: `search_tilobox`

Called by external agent to query existing published listings to build context, find alternative tools, or understand a category.

```typescript
export const SearchTiloboxSchema = z.object({
  query: z.string().optional(),
  category: z.enum(['Open Source', 'Free SaaS', 'AI Models']).optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(20).default(10),
});
```

Returns lightweight JSON representations of matching published listings.

### Tool: `update_tilobox_listing`

Called by external agent to update an existing listing (e.g. to write a full tutorial, edit tags, or change status to published).

### Tool: `get_pending_submissions`

Called by external agent to fetch user-submitted tools from the `submissions` table that have a `pending` status.

### Tool: `update_submission_status`

Called by external agent to approve or reject a user-submitted tool so it doesn't get processed twice.
---

## 6. URL Structure & Routing

```
/                            → Homepage: hero, trending, featured, categories
/browse                      → Full catalog with search, filter by category/tag
/tools/[slug]                → Individual tool landing page (pSEO)
/category/[slug]             → Category listing page (pSEO)
/admin                       → Protected admin dashboard (Supabase Auth gate)
/admin/listings              → List all drafts + published, edit, publish/unpublish
/admin/listings/[id]         → Edit single listing
/api/mcp                     → MCP server endpoint (external agent entry point)
/api/v1/track-click          → POST endpoint — writes to Redis only, never Postgres directly
/sitemap.xml                 → Auto-generated from all published slugs
```

---

## 7. Programmatic SEO — Tool Page (`app/tools/[slug]/page.tsx`)

Every tool page auto-generates:

- Unique `<title>` and `<meta description>`
- OpenGraph tags with tool image
- Canonical URL
- `SoftwareApplication` JSON-LD — no fake ratings, `aggregateRating` is omitted entirely

```typescript
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const tool = await db.query.listings.findFirst({
    where: eq(listings.slug, params.slug),
  });
  if (!tool) return {};

  const title = tool.alternativeTo
    ? `${tool.name} — Free Open Source Alternative to ${tool.alternativeTo}`
    : `${tool.name} — Free ${tool.category} Tool`;

  const description = `${tool.tagline}. Explore features, installation, and use cases on TiloBox.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://tilobox.com/tools/${tool.slug}`,
      siteName: 'TiloBox',
      images: [
        {
          url: tool.imageUrl ?? 'https://tilobox.com/og-default.png',
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: { canonical: `https://tilobox.com/tools/${tool.slug}` },
  };
}
```

JSON-LD on the page:

```typescript
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: tool.name,
  operatingSystem: 'Web, Windows, macOS, Linux',
  applicationCategory: tool.schemaCategory ?? 'DeveloperApplication',
  offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
};
```

---

## 8. Image Handling — Zero Upload Strategy

No image uploads. All `imageUrl` values are constructed strings pointing to external APIs.

| Source                | Formula                                                     |
| --------------------- | ----------------------------------------------------------- |
| GitHub repo           | `https://opengraph.githubassets.com/1/{owner}/{repo}`       |
| Web tool (non-GitHub) | `https://www.google.com/s2/favicons?domain={domain}&sz=128` |

**`next.config.js` remote patterns:**

```js
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'opengraph.githubassets.com' },
    { protocol: 'https', hostname: 'www.google.com' },
    { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
  ],
},
```

`ToolLogo` component falls back to a styled initial monogram if the image URL fails or is null.

---

## 9. Theme & Typography System

Themes are CSS variable sets on `<html>` via `data-theme` attribute. Font size via `data-font-size`. Both persisted in `localStorage` only — no database involved.

**Themes:**

- `cyberpunk-slate` (default) — deep slate `#0b0f19`, neon emerald accents
- `classic-obsidian` — OLED black, monochrome
- `paper-light` — warm sepia/cream, low eyestrain
- `terminal-monochrome` — green-on-black hacker aesthetic

**Font sizes:** `small` (14px) | `default` (16px) | `large` (18px) | `xl` (20px)

`AccessibilityToolbar` is a client component — two `<select>` inputs that read/write `localStorage` and set `data-*` attributes on `<html>` on mount and on change.

---

## 10. Click Tracking — Redis Buffered

`/api/v1/track-click` accepts `POST { slug: string }`.

1. Increment Redis key `clicks:{slug}` by 1.
2. An API endpoint (`/api/v1/flush-clicks/route.ts`) secured by a `CRON_SECRET` flushes counts to `listings.visit_count` via Drizzle `UPDATE` and deletes the keys. This serverless endpoint is designed to be triggered by an external cron job (e.g., Vercel Cron) every 5 minutes.

This prevents per-click Postgres writes under load. Direct DB writes from this endpoint are not allowed.

---

## 11. Trending Algorithm

"Top Trending" ranks on:

- `starsCount - starsCountPrev` → star growth delta
- `visitCount` → engagement signal

`starsCountPrev` is always set to the current `starsCount` before the agent overwrites `starsCount` via `update_stars_and_commit`. This is enforced in the MCP tool handler — the agent never sends `starsCountPrev` directly.

---

## 12. Full-Text Search

PostgreSQL simple full-text search via `ILIKE` operators.

Search covers `name`, `tagline`, `tags`, and `alternativeTo`. Exposed via `/browse?q=` query param, handled server-side in a Next.js Server Component using Drizzle's ORM logic. While advanced text vectors can be added later for typo tolerance as the directory grows, `ILIKE` is perfectly sufficient and lightweight for the current scale.

No Algolia, no external search service at v1.

---

## 13. Admin Dashboard (`/admin`)

Protected by Supabase Auth — server-side session check on every admin route. Unauthenticated requests redirect to login.

Pages:

- `/admin/listings` — table of all listings (draft + published). Columns: name, category, status, stars, created. Actions: edit, publish/unpublish, delete.
- `/admin/listings/[id]` — edit form. Editable: `tutorialMarkdown`, `isFeatured`, `status`, `tags`, `alternativeTo`, `quickSummary`.

All mutations use Next.js Server Actions. No separate API routes for admin operations.

---

## 14. User Submission Flow

Public submissions are supported via `/submit`.

- **UI:** A public form at `app/submit/page.tsx` utilizing Cloudflare Turnstile for bot protection.
- **API:** `app/api/v1/submit/route.ts` handles the POST request, ratelimited via Upstash Redis (5 requests per hour per IP).
- **Storage:** Submissions are written to the `submissions` table with a `pending` status.
- **Admin Review:** Fully functional at `/admin/submissions`. Admins can approve or reject submissions via Server Actions. When approved, a listing is inserted into the database with a 4-character random suffix appended to its generated slug to prevent 99.9% of slug collisions cleanly.
- **Bot Protection:** The public form gracefully degrades if the `TURNSTILE_SECRET_KEY` is not present in `.env` (excellent for local development), but the key must be supplied in production to avoid spam.

---

## 15. Homepage Sections

1. **Hero** — tagline, search bar, CTA to browse
2. **Top Trending This Week** — 6 cards ranked by star growth delta
3. **Most Visited** — 6 cards ranked by `visitCount`
4. **Browse by Category** — 3 category tiles (Open Source, Free SaaS, AI Models)
5. **Featured Tools** — `isFeatured = true` listings, manually curated in admin
6. **Recently Added** — latest 6 published listings by `createdAt`

---

## 16. Tool Detail Page Sections (`/tools/[slug]`)

1. **Header** — `ToolLogo`, name, tagline, category badge, `alternativeTo` pill
2. **Action links** — GitHub button, website button — outbound tracked via `/api/v1/track-click`
3. **Meta row** — license, stars count, last commit date, tags
4. **Quick Summary** — `quickSummary` field
5. **Tutorial / Use Cases** — `tutorialMarkdown` rendered as markdown (only shows if populated)
6. **Related Tools** — same category or overlapping tags, max 4
7. **JSON-LD** — injected via `<script type="application/ld+json">`

---

## 17. Build Order — Phased

### Phase 1 — Foundation

- Drizzle schema + `drizzle-kit push` to Supabase
- `/tools/[slug]` page with metadata + JSON-LD
- `ToolLogo` component with monogram fallback
- Theme + font system via CSS variables + `localStorage`
- `AccessibilityToolbar` component

### Phase 2 — Content & Discovery

- Homepage with all 7 sections
- `/browse` page with search + category/tag filters
- `/category/[slug]` pSEO page
- `/api/v1/track-click` → Redis increment
- Flush endpoint for `visitCount` (`/api/v1/flush-clicks/route.ts`)

### Phase 3 — MCP Server

- `/api/mcp` route with `Authorization: Bearer` check
- `insert_tilobox_listing` tool handler with Zod validation + `onConflictDoNothing`
- `update_stars_and_commit` tool handler
- MCP tool discovery/manifest response so external agents can introspect available tools

### Phase 4 — Community & Admin

- `/admin` dashboard with Supabase Auth gate
- `/admin/listings` edit + publish flow
- `/sitemap.xml` auto-generated from published slugs

---

## 18. Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=              # Direct Supabase connection string for Drizzle

# Redis (Upstash)
REDIS_URL=
UPSTASH_REDIS_REST_URL=    # Used via @upstash/redis
UPSTASH_REDIS_REST_TOKEN=

# GitHub token — used by external agent, also needed if any server-side GitHub fetch exists
GITHUB_TOKEN=

# MCP auth — external agent sends this as Bearer token on every /api/mcp call
MCP_SECRET=

# MCP OAuth 2.0 configuration for Gemini/external apps
OAUTH_CLIENT_ID=
OAUTH_CLIENT_SECRET=
OAUTH_REDIRECT_URI=

# Cloudflare Turnstile (Submission Bot Protection)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

---

## 19. Hard Constraints — Agent Must Follow

- Never add `aggregateRating` to JSON-LD. Omit it entirely.
- `githubUrl` is the unique dedup key — always use `onConflictDoNothing` on insert.
- `tutorialMarkdown` can be written by the AI agent to provide full tutorials and use cases.
- `quickSummary` should be max 300 chars, no install commands, no version numbers.
- Click tracking must never write directly to Postgres — always Redis → BullMQ flush.
- No `userSettings` table. Theme and font are `localStorage` only, never persisted to DB.
- Admin routes must validate Supabase session server-side on every request.
- All images are constructed URL strings — no file uploads, no Supabase Storage buckets for images.
- `starsCountPrev` is always set inside the `update_stars_and_commit` handler before overwriting `starsCount`. The external agent never sends `starsCountPrev` — TiloBox manages that field internally.
- `/api/mcp` returns `401` for any request missing a valid `Authorization: Bearer <MCP_SECRET>` header.
