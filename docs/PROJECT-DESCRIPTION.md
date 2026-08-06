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
- Fetching GitHub metrics while respecting GitHub API rate limits
- Refreshing metrics through cursor-paginated, 100-item MCP batches
- Calling TiloBox's MCP endpoint with a valid payload

TiloBox is responsible for:

- Validating the payload (Zod)
- Deduplicating (conflict on `githubUrl`)
- Writing the draft to Supabase
- Initializing optional GitHub metrics without a false trend spike
- Providing paginated sync targets and atomic bulk metric updates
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
| Caching / Queues | Redis                     | Buffered clicks, manually flushed from the admin UI    |
| MCP Server       | Custom Next.js API route  | Receives external agent calls, validates, writes to DB |
| Hosting          | Vercel                    | Standard deployment, no cron needed                    |

Production static generation is deliberately limited to two concurrent workers so database-backed SEO pages do not exhaust the free Supabase connection pool during deployment.

**No Payload CMS.** Admin is a custom `/admin` route in Next.js protected by Supabase Auth, using Server Actions for all mutations.

**No internal AI SDK.** No Gemini, no OpenAI, no LangChain inside this codebase.

**No internal cron jobs.** External agents handle their own scheduling, while an administrator manually flushes buffered visit counts from the dashboard.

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
  visitCount: integer('visit_count').default(0), // manually flushed from Redis in batches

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

---

## Detailed Specifications

- Read `docs/PROJECT-MCP-SPECIFICATION.md` for MCP authentication, tools, and receiver behavior.
- Read `docs/PROJECT-APPLICATION-SPECIFICATION.md` for routes, public UX, SEO, themes, admin, environment, and hard constraints.
