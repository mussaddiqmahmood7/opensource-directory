import { db } from '@/db';
import {
  listings,
  submissions,
  categories,
  tags,
  authors,
  listingCategories,
  listingTags,
} from '@/db/schema';
import { eq, inArray, and, or, ilike, exists } from 'drizzle-orm';
import { z } from 'zod';
import { categoryDisplayName, formatTaxonomyName } from '@/lib/taxonomy';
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

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export async function insertTiloBoxListingTool(
  input: z.infer<typeof InsertListingSchema>
) {
  const {
    logoUrl,
    owner,
    repo,
    githubMetrics,
    category,
    tags: inputTags,
    author,
    ...listingInput
  } = input;
  let imageUrl: string | null = null;
  if (logoUrl) {
    imageUrl = logoUrl;
  } else if (input.githubUrl && owner && repo) {
    imageUrl = `https://opengraph.githubassets.com/1/${owner}/${repo}`;
  }

  // pSEO fields server-side
  const firstCategory = category && category.length > 0 ? category[0] : 'Tool';
  const metaTitle = input.alternativeTo
    ? `${input.name} — Free Open Source Alternative to ${input.alternativeTo}`
    : `${input.name} — Free ${firstCategory}`;

  const metaDescription = `${input.tagline}. Explore features, installation, and use cases on TiloBox.`;

  const description = input.quickSummary;
  const normalizedGithubUrl = input.githubUrl
    ? normalizeGithubUrl(input.githubUrl)
    : null;
  const sourceUrl = normalizedGithubUrl || input.websiteUrl!;

  // Handle Author
  const authorSlug = slugify(author);
  let authorRecord = await db.query.authors.findFirst({
    where: eq(authors.slug, authorSlug),
  });
  if (!authorRecord) {
    const insertedAuthors = await db
      .insert(authors)
      .values({ name: author, slug: authorSlug })
      .returning();
    authorRecord = insertedAuthors[0];
  }

  // Insert Listing
  const insertedListing = await db
    .insert(listings)
    .values({
      ...listingInput,
      authorId: authorRecord.id,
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
    .onConflictDoNothing({ target: listings.sourceUrl })
    .returning({ id: listings.id });

  if (insertedListing.length === 0) {
    return { success: true };
  }

  const listingId = insertedListing[0].id;

  // Handle Categories
  if (category && category.length > 0) {
    for (const catName of category) {
      const catSlug = slugify(catName);
      const displayName = categoryDisplayName(catName);
      let catRecord = await db.query.categories.findFirst({
        where: eq(categories.slug, catSlug),
      });
      if (!catRecord) {
        const insertedCats = await db
          .insert(categories)
          .values({ name: displayName, slug: catSlug })
          .returning();
        catRecord = insertedCats[0];
      } else if (catRecord.name === catRecord.slug) {
        const [updatedCategory] = await db
          .update(categories)
          .set({ name: displayName })
          .where(eq(categories.id, catRecord.id))
          .returning();
        catRecord = updatedCategory;
      }
      await db
        .insert(listingCategories)
        .values({
          listingId,
          categoryId: catRecord.id,
        })
        .onConflictDoNothing();
    }
  }

  // Handle Tags
  if (inputTags && inputTags.length > 0) {
    for (const tagName of inputTags) {
      const tagSlug = slugify(tagName);
      const displayName = formatTaxonomyName(tagName);
      let tagRecord = await db.query.tags.findFirst({
        where: eq(tags.slug, tagSlug),
      });
      if (!tagRecord) {
        const insertedTags = await db
          .insert(tags)
          .values({ name: displayName, slug: tagSlug })
          .returning();
        tagRecord = insertedTags[0];
      } else if (tagRecord.name === tagRecord.slug) {
        const [updatedTag] = await db
          .update(tags)
          .set({ name: displayName })
          .where(eq(tags.id, tagRecord.id))
          .returning();
        tagRecord = updatedTag;
      }
      await db
        .insert(listingTags)
        .values({
          listingId,
          tagId: tagRecord.id,
        })
        .onConflictDoNothing();
    }
  }

  return { success: true };
}

export async function updateStarsAndCommitTool(
  input: z.infer<typeof UpdateStarsSchema>
) {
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

  if (input.tags && input.tags.length > 0) {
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
    const searchQuery = `%${input.query}%`;
    conditions.push(
      or(
        ilike(listings.name, searchQuery),
        ilike(listings.tagline, searchQuery),
        ilike(listings.alternativeTo, searchQuery),
        exists(
          db
            .select()
            .from(listingTags)
            .innerJoin(tags, eq(listingTags.tagId, tags.id))
            .where(
              and(
                eq(listingTags.listingId, listings.id),
                ilike(tags.name, searchQuery)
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
      listingCategories: {
        with: { category: true },
      },
      listingTags: {
        with: { tag: true },
      },
    },
  });

  const formattedResults = results.map((r) => ({
    slug: r.slug,
    name: r.name,
    tagline: r.tagline,
    githubUrl: r.githubUrl,
    websiteUrl: r.websiteUrl,
    categories: r.listingCategories.map((lc) => lc.category.name),
    tags: r.listingTags.map((lt) => lt.tag.name),
  }));

  return { results: formattedResults };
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
  if (input.alternativeTo !== undefined)
    updateData.alternativeTo = input.alternativeTo;
  if (input.status !== undefined) updateData.status = input.status;

  await db
    .update(listings)
    .set(updateData)
    .where(eq(listings.slug, input.slug));

  if (input.tags !== undefined) {
    await db.delete(listingTags).where(eq(listingTags.listingId, current.id));
    if (input.tags.length > 0) {
      for (const tagName of input.tags) {
        const tagSlug = slugify(tagName);
        const displayName = formatTaxonomyName(tagName);
        let tagRecord = await db.query.tags.findFirst({
          where: eq(tags.slug, tagSlug),
        });
        if (!tagRecord) {
          const inserted = await db
            .insert(tags)
            .values({ name: displayName, slug: tagSlug })
            .returning();
          tagRecord = inserted[0];
        } else if (tagRecord.name === tagRecord.slug) {
          const [updatedTag] = await db
            .update(tags)
            .set({ name: displayName })
            .where(eq(tags.id, tagRecord.id))
            .returning();
          tagRecord = updatedTag;
        }
        await db
          .insert(listingTags)
          .values({
            listingId: current.id,
            tagId: tagRecord.id,
          })
          .onConflictDoNothing();
      }
    }
  }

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
