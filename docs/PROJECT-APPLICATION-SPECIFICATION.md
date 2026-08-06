# TiloBox — Application Specification

> Detailed continuation of `docs/PROJECT-DESCRIPTION.md`.

## 6. URL Structure & Routing

```
/                            → Homepage: hero, top table, directory, featured, submit CTA, contact
/browse                      → Full catalog with search, multi-filter, table/grid views
/submit                      → Public Turnstile-protected tool submission form
/tools/[slug]                → Individual tool landing page (pSEO)
/category/[slug]             → Category listing page (pSEO)
/admin                       → Protected admin dashboard (Supabase Auth gate)
/admin/listings              → List all drafts + published, edit, publish/unpublish
/admin/listings/[id]         → Edit single listing
/api/mcp                     → MCP server endpoint (external agent entry point)
/api/v1/track-click          → POST endpoint — writes to Redis only, never Postgres directly
/api/v1/submit               → Validated and rate-limited public tool submission endpoint
/api/v1/contact              → Validated and rate-limited public contact endpoint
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

Themes are CSS variable sets on `<html>` via `data-theme` attribute. Font size uses `data-font-size`. Both are selected through animated, keyboard-accessible Shadcn controls and persisted in `localStorage` only — no database involved.

**Themes:**

- `soft-slate` (default) — light neutral `#f3f4f6` gray canvas with white panels, restrained blue actions, standard component geometry, and no decorative gradients
- `cyberpunk-slate` — deep slate `#0b0f19`, neon emerald accents
- `classic-obsidian` — OLED black, monochrome
- `paper-light` — warm sepia/cream, low eyestrain
- `terminal-monochrome` — green-on-black hacker aesthetic

**Font sizes:** `small` (14px) | `default` (16px) | `large` (18px) | `xl` (20px)

`AccessibilityToolbar` is a client component with two animated Shadcn/Radix selects that read/write `localStorage` and set `data-*` attributes on `<html>` on mount and on change.

---

## 10. Click Tracking — Redis Buffered

`/api/v1/track-click` accepts `POST { slug: string }`.

1. Increment Redis key `clicks:{slug}` by 1.
2. An authenticated Server Action, triggered by the **Sync Visit Statistics** button in `/admin`, applies all pending counts to `listings.visit_count` in one Drizzle SQL update. A Redis lock prevents overlapping runs, and an atomic drain preserves clicks that arrive during synchronization.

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

Search covers `name`, `tagline`, `tags`, and `alternativeTo`. The buttonless search field updates `/browse?q=` after a 300ms typing pause (or immediately on Enter), with no native clear control. A root search provider preserves in-flight keystrokes, focus, and caret position across the homepage-to-browse transition. Results are handled server-side in a Next.js Server Component using Drizzle's ORM logic; `ILIKE` remains sufficient for the current scale.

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

Public contact messages are collected in the homepage `ContactSection`, validated by `/api/v1/contact`, protected by origin checks, a honeypot, payload limits, and Upstash rate limiting, then stored privately in `contact_messages` with an `unread` status.

---

## 15. Homepage Sections

1. **Hero** — value proposition, search, browse/submit actions, trust signals
2. **Top Visited Tools** — information-dense table ranked by `visitCount`
3. **Browse Directory** — live category, license, and popularity filter links
4. **Featured Tools** — curated listing cards when featured data exists
5. **Submit CTA** — explains community submission and review
6. **Contact** — responsive contact form with private message storage

Rendered homepage sections alternate between opaque base and raised surfaces by actual section position, preserving clear boundaries even when optional sections are absent.

---

## 16. Tool Detail Page Sections (`/tools/[slug]`)

1. **Header** — `ToolLogo`, name, tagline, category badge, `alternativeTo` pill
2. **Action links** — responsive GitHub and website buttons
3. **Meta row** — license, stars count, last commit date, tags
4. **Overview** — `quickSummary` with `description` fallback
5. **Guided Learning** — `tutorialMarkdown` rendered with contents navigation, reading metadata, compact lazy-loaded images, responsive tables, and VS Code-style copyable code blocks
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
- Manual admin action for flushing buffered `visitCount` values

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
- Public click tracking must never write directly to Postgres; it always buffers in Redis for a manual authenticated admin flush.
- No `userSettings` table. Theme and font are `localStorage` only, never persisted to DB.
- Admin routes must validate Supabase session server-side on every request.
- All images are constructed URL strings — no file uploads, no Supabase Storage buckets for images.
- `starsCountPrev` is always set inside the `update_stars_and_commit` handler before overwriting `starsCount`. The external agent never sends `starsCountPrev` — TiloBox manages that field internally.
- `/api/mcp` returns `401` for any request missing a valid `Authorization: Bearer <MCP_SECRET>` header.
