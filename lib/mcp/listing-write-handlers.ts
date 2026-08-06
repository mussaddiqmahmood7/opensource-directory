import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { z } from 'zod';
import { categoryDisplayName } from '@/lib/taxonomy';
import { InsertListingSchema, UpdateListingSchema } from './schemas';
import {
  attachCategories,
  ensureAuthor,
  replaceAlternatives,
  replaceTags,
} from './taxonomy-records';

function normalizeGithubUrl(url: string): string {
  return url
    .toLowerCase()
    .trim()
    .replace(/\/$/, '')
    .replace(/\.git$/i, '');
}

function projectImageUrl(input: z.infer<typeof InsertListingSchema>) {
  if (input.logoUrl) return input.logoUrl;
  if (input.githubUrl && input.owner && input.repo) {
    return `https://opengraph.githubassets.com/1/${input.owner}/${input.repo}`;
  }
  if (input.websiteUrl) {
    const domain = new URL(input.websiteUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  }
  return null;
}

export async function insertTiloBoxListingTool(
  input: z.infer<typeof InsertListingSchema>
) {
  const normalizedGithubUrl = input.githubUrl
    ? normalizeGithubUrl(input.githubUrl)
    : null;
  const sourceUrl = normalizedGithubUrl ?? input.websiteUrl;
  if (!sourceUrl) throw new Error('A canonical source URL is required.');

  return db.transaction(async (tx) => {
    const duplicate = await tx.query.listings.findFirst({
      where: or(
        eq(listings.sourceUrl, sourceUrl),
        eq(listings.slug, input.slug)
      ),
      columns: { slug: true },
    });
    if (duplicate) {
      return {
        success: true,
        created: false,
        slug: duplicate.slug,
        reason: 'already-exists',
      };
    }

    const author = await ensureAuthor(tx, input.author);
    const primaryCategory = categoryDisplayName(input.category[0]);
    const primaryAlternative = input.alternatives[0];
    const metaTitle = primaryAlternative
      ? `${input.name} — Free Open Source Alternative to ${primaryAlternative}`
      : `${input.name} — Free ${primaryCategory} Tool`;

    const [created] = await tx
      .insert(listings)
      .values({
        slug: input.slug,
        name: input.name,
        tagline: input.tagline,
        description: input.quickSummary,
        quickSummary: input.quickSummary,
        githubUrl: normalizedGithubUrl,
        sourceUrl,
        websiteUrl: input.websiteUrl ?? null,
        imageUrl: projectImageUrl(input),
        license: input.license,
        metaTitle,
        metaDescription: `${input.tagline}. Explore verified setup guidance and practical use cases on TiloBox.`,
        tutorialMarkdown: input.tutorialMarkdown,
        authorId: author.id,
        status: 'draft',
        source: 'mcp',
        ...(input.githubMetrics
          ? {
              starsCount: input.githubMetrics.starsCount,
              starsCountPrev: input.githubMetrics.starsCount,
              lastCommitAt: new Date(input.githubMetrics.lastCommitAt),
            }
          : {}),
      })
      .returning({ id: listings.id, slug: listings.slug });

    await attachCategories(tx, created.id, input.category);
    await replaceTags(tx, created.id, input.tags);
    await replaceAlternatives(tx, created.id, input.alternatives);

    return {
      success: true,
      created: true,
      slug: created.slug,
      status: 'draft' as const,
    };
  });
}

export async function updateTiloBoxListingTool(
  input: z.infer<typeof UpdateListingSchema>
) {
  const current = await db.query.listings.findFirst({
    where: eq(listings.slug, input.slug),
    columns: { id: true, status: true },
  });
  if (!current) return { success: false, reason: 'not-found' };
  if (current.status !== 'draft') {
    return { success: false, reason: 'published-admin-review-required' };
  }

  await db.transaction(async (tx) => {
    const updateData: Partial<typeof listings.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.quickSummary !== undefined) {
      updateData.quickSummary = input.quickSummary;
      updateData.description = input.quickSummary;
    }
    if (input.tutorialMarkdown !== undefined) {
      updateData.tutorialMarkdown = input.tutorialMarkdown;
    }

    await tx
      .update(listings)
      .set(updateData)
      .where(eq(listings.id, current.id));
    if (input.tags !== undefined) {
      await replaceTags(tx, current.id, input.tags);
    }
    if (input.alternatives !== undefined) {
      await replaceAlternatives(tx, current.id, input.alternatives);
    }
  });

  return { success: true, status: 'draft-review-required' };
}
