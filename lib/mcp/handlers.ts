import { db } from '@/db';
import { listings, submissions } from '@/db/schema';
import { eq, inArray, and, or, ilike, sql, arrayContains } from 'drizzle-orm';
import { z } from 'zod';
import {
  InsertListingSchema,
  UpdateStarsSchema,
  CheckUrlsSchema,
  SearchTiloboxSchema,
  UpdateListingSchema,
  GetPendingSubmissionsSchema,
  UpdateSubmissionStatusSchema,
} from './schemas';

function normalizeGithubUrl(url: string): string {
  let normalized = url.toLowerCase().trim();
  if (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  if (normalized.endsWith('.git')) {
    normalized = normalized.slice(0, -4);
  }
  return normalized;
}

export async function insertTiloBoxListingTool(
  input: z.infer<typeof InsertListingSchema>
) {
  const { logoUrl, owner, repo, githubMetrics, ...listingInput } = input;
  let imageUrl: string | null = null;
  if (logoUrl) {
    imageUrl = logoUrl;
  } else if (input.githubUrl && owner && repo) {
    imageUrl = `https://opengraph.githubassets.com/1/${owner}/${repo}`;
  }

  // Build pSEO fields server-side, not by the agent
  const metaTitle = input.alternativeTo
    ? `${input.name} — Free Open Source Alternative to ${input.alternativeTo}`
    : `${input.name} — Free ${input.category} Tool`;

  const metaDescription = `${input.tagline}. Explore features, installation, and use cases on TiloBox.`;

  const description = input.quickSummary;
  const normalizedGithubUrl = input.githubUrl
    ? normalizeGithubUrl(input.githubUrl)
    : null;
  const sourceUrl = normalizedGithubUrl || input.websiteUrl!;

  // Insert — skip silently if sourceUrl already exists (dedup)
  await db
    .insert(listings)
    .values({
      ...listingInput,
      githubUrl: normalizedGithubUrl,
      sourceUrl,
      imageUrl,
      metaTitle,
      metaDescription,
      description,
      tutorialMarkdown: input.tutorialMarkdown || null,
      status: input.status,
      source: 'mcp',
      ...(githubMetrics
        ? {
            starsCount: githubMetrics.starsCount,
            starsCountPrev: githubMetrics.starsCount,
            lastCommitAt: new Date(githubMetrics.lastCommitAt),
          }
        : {}),
    })
    .onConflictDoNothing({ target: listings.sourceUrl });

  return { success: true };
}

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

export async function checkUrlsExistTool(
  input: z.infer<typeof CheckUrlsSchema>
) {
  if (input.urls.length === 0) {
    return { exists: [], missing: [] };
  }

  const normalizedUrls = input.urls.map((url) => {
    try {
      if (url.includes('github.com')) {
        return normalizeGithubUrl(url);
      }
      return url;
    } catch {
      return url;
    }
  });

  const found = await db
    .select({ sourceUrl: listings.sourceUrl })
    .from(listings)
    .where(inArray(listings.sourceUrl, normalizedUrls));

  const existSet = new Set(found.map((r) => r.sourceUrl));

  return {
    exists: input.urls.filter((u) =>
      existSet.has(u.includes('github.com') ? normalizeGithubUrl(u) : u)
    ),
    missing: input.urls.filter(
      (u) => !existSet.has(u.includes('github.com') ? normalizeGithubUrl(u) : u)
    ),
  };
}

export async function searchTiloboxTool(
  input: z.infer<typeof SearchTiloboxSchema>
) {
  const conditions: import('drizzle-orm').SQL[] = [
    eq(listings.status, 'published'),
  ];

  if (input.category) {
    conditions.push(eq(listings.category, input.category));
  }

  if (input.tags && input.tags.length > 0) {
    conditions.push(arrayContains(listings.tags, input.tags));
  }

  if (input.query) {
    const searchQuery = `%${input.query}%`;
    conditions.push(
      or(
        ilike(listings.name, searchQuery),
        ilike(listings.tagline, searchQuery),
        ilike(listings.alternativeTo, searchQuery),
        sql`array_to_string_immutable(${listings.tags}, ',') ILIKE ${searchQuery}`
      )!
    );
  }

  const results = await db.query.listings.findMany({
    where: and(...conditions),
    limit: input.limit,
    columns: {
      slug: true,
      name: true,
      tagline: true,
      category: true,
      githubUrl: true,
      websiteUrl: true,
    },
  });

  return { results };
}

export async function updateTiloBoxListingTool(
  input: z.infer<typeof UpdateListingSchema>
) {
  const current = await db.query.listings.findFirst({
    where: eq(listings.slug, input.slug),
  });
  if (!current) return { success: false, reason: 'not found' };

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (input.quickSummary !== undefined)
    updateData.quickSummary = input.quickSummary;
  if (input.tutorialMarkdown !== undefined)
    updateData.tutorialMarkdown = input.tutorialMarkdown;
  if (input.tags !== undefined) updateData.tags = input.tags;
  if (input.alternativeTo !== undefined)
    updateData.alternativeTo = input.alternativeTo;
  if (input.status !== undefined) updateData.status = input.status;

  await db
    .update(listings)
    .set(updateData)
    .where(eq(listings.slug, input.slug));

  return { success: true };
}

export async function getPendingSubmissionsTool(
  input: z.infer<typeof GetPendingSubmissionsSchema>
) {
  const results = await db.query.submissions.findMany({
    where: eq(submissions.status, 'pending'),
    limit: input.limit,
  });

  return { results };
}

export async function updateSubmissionStatusTool(
  input: z.infer<typeof UpdateSubmissionStatusSchema>
) {
  const current = await db.query.submissions.findFirst({
    where: eq(submissions.id, input.id),
  });
  if (!current) return { success: false, reason: 'not found' };

  await db
    .update(submissions)
    .set({ status: input.status })
    .where(eq(submissions.id, input.id));

  return { success: true };
}
