# TiloBox — MCP Specification

> Detailed continuation of `docs/PROJECT-DESCRIPTION.md`.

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
    githubMetrics: z
      .object({
        starsCount: z.number().int().nonnegative(),
        lastCommitAt: z.string().datetime(),
      })
      .optional(),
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
  const { githubMetrics, ...listingInput } = input;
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
    .values({
      ...listingInput,
      imageUrl,
      metaTitle,
      metaDescription,
      status: 'draft',
      ...(githubMetrics
        ? {
            starsCount: githubMetrics.starsCount,
            starsCountPrev: githubMetrics.starsCount,
            lastCommitAt: new Date(githubMetrics.lastCommitAt),
          }
        : {}),
    })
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

### Tool: `list_github_sync_targets`

Returns GitHub-backed listings in stable slug order. Pass `nextCursor` back as
`afterSlug` until it is `null`. Pages contain at most 100 targets.

### Tool: `bulk_update_github_metrics`

Accepts up to 100 `{ slug, starsCount, lastCommitAt }` items. One SQL statement
preserves current stars as the previous snapshot and writes all new metrics.
The response reports the updated count and any unknown slugs.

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
