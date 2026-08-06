import { db } from '@/db';
import {
  categories,
  alternatives,
  listingCategories,
  listingAlternatives,
  listings,
  listingTags,
  tags,
} from '@/db/schema';
import { and, eq, exists, ilike, inArray, or } from 'drizzle-orm';
import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import {
  CheckUrlsSchema,
  SearchTiloboxSchema,
  UpdateStarsSchema,
} from './schemas';

function normalizeGithubUrl(url: string): string {
  return url
    .toLowerCase()
    .trim()
    .replace(/\/$/, '')
    .replace(/\.git$/i, '');
}

export async function updateStarsAndCommitTool(
  input: z.infer<typeof UpdateStarsSchema>
) {
  const current = await db.query.listings.findFirst({
    where: eq(listings.slug, input.slug),
    columns: { starsCount: true },
  });
  if (!current) return { success: false, reason: 'not-found' };

  await db
    .update(listings)
    .set({
      starsCountPrev: current.starsCount,
      starsCount: input.starsCount,
      lastCommitAt: new Date(input.lastCommitAt),
      updatedAt: new Date(),
    })
    .where(eq(listings.slug, input.slug));
  revalidateTag('browse-stats', 'max');
  revalidatePath('/');
  revalidatePath('/browse');
  return { success: true };
}

export async function checkUrlsExistTool(
  input: z.infer<typeof CheckUrlsSchema>
) {
  const normalized = input.urls.map((url) =>
    url.includes('github.com') ? normalizeGithubUrl(url) : url
  );
  if (normalized.length === 0) return { exists: [], missing: [] };

  const found = await db
    .select({ sourceUrl: listings.sourceUrl })
    .from(listings)
    .where(inArray(listings.sourceUrl, normalized));
  const existing = new Set(found.map((row) => row.sourceUrl));

  return {
    exists: input.urls.filter((_, index) => existing.has(normalized[index])),
    missing: input.urls.filter((_, index) => !existing.has(normalized[index])),
  };
}

export async function searchTiloboxTool(
  input: z.infer<typeof SearchTiloboxSchema>
) {
  const conditions: import('drizzle-orm').SQL[] = [
    eq(listings.status, 'published'),
  ];

  if (input.category) {
    conditions.push(
      exists(
        db
          .select()
          .from(listingCategories)
          .innerJoin(
            categories,
            eq(listingCategories.categoryId, categories.id)
          )
          .where(
            and(
              eq(listingCategories.listingId, listings.id),
              eq(categories.name, input.category)
            )
          )
      )
    );
  }
  if (input.tags?.length) {
    conditions.push(
      exists(
        db
          .select()
          .from(listingTags)
          .innerJoin(tags, eq(listingTags.tagId, tags.id))
          .where(
            and(
              eq(listingTags.listingId, listings.id),
              inArray(tags.name, input.tags)
            )
          )
      )
    );
  }
  if (input.query) {
    const query = `%${input.query}%`;
    conditions.push(
      or(
        ilike(listings.name, query),
        ilike(listings.tagline, query),
        exists(
          db
            .select()
            .from(listingAlternatives)
            .innerJoin(
              alternatives,
              eq(listingAlternatives.alternativeId, alternatives.id)
            )
            .where(
              and(
                eq(listingAlternatives.listingId, listings.id),
                ilike(alternatives.name, query)
              )
            )
        ),
        exists(
          db
            .select()
            .from(listingTags)
            .innerJoin(tags, eq(listingTags.tagId, tags.id))
            .where(
              and(
                eq(listingTags.listingId, listings.id),
                ilike(tags.name, query)
              )
            )
        )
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
      githubUrl: true,
      websiteUrl: true,
    },
    with: {
      listingCategories: { with: { category: true } },
      listingTags: { with: { tag: true } },
      listingAlternatives: { with: { alternative: true } },
    },
  });

  return {
    results: results.map((result) => ({
      slug: result.slug,
      name: result.name,
      tagline: result.tagline,
      githubUrl: result.githubUrl,
      websiteUrl: result.websiteUrl,
      categories: result.listingCategories.map((item) => item.category.name),
      tags: result.listingTags.map((item) => item.tag.name),
      alternatives: result.listingAlternatives.map(
        (item) => item.alternative.name
      ),
    })),
  };
}
