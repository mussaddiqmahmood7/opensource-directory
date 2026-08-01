import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq, inArray, and, or, ilike, sql, arrayContains } from 'drizzle-orm';
import { z } from 'zod';
import {
  InsertListingSchema,
  UpdateStarsSchema,
  CheckUrlsSchema,
  SearchTiloboxSchema,
} from './schemas';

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

  const description = input.quickSummary;

  // Insert — skip silently if githubUrl already exists (dedup)
  await db
    .insert(listings)
    .values({
      ...input,
      imageUrl,
      metaTitle,
      metaDescription,
      description,
      status: 'draft',
    })
    .onConflictDoNothing({ target: listings.githubUrl });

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

  const found = await db
    .select({ githubUrl: listings.githubUrl })
    .from(listings)
    .where(inArray(listings.githubUrl, input.urls));

  const existSet = new Set(found.map((r) => r.githubUrl));

  return {
    exists: input.urls.filter((u) => existSet.has(u)),
    missing: input.urls.filter((u) => !existSet.has(u)),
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
        sql`array_to_string(${listings.tags}, ',') ILIKE ${searchQuery}`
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
