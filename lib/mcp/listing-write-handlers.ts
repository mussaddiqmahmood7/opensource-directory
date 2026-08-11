import { db } from '@/db';
import { listingQualityReviews, listings } from '@/db/schema';
import { eq, or } from 'drizzle-orm';
import { z } from 'zod';
import { categoryDisplayName } from '@/lib/taxonomy';
import {
  InsertListingSchema,
  PublishListingSchema,
  UpdateListingSchema,
} from './schemas';
import { runListingQualityGate } from './listing-quality-gate';
import { consumeQualityAttempt } from './quality-attempts';
import { revalidatePublishedDirectory } from './directory-revalidation';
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

async function findDuplicate(sourceUrl: string, slug: string) {
  return db.query.listings.findFirst({
    where: or(eq(listings.sourceUrl, sourceUrl), eq(listings.slug, slug)),
    columns: { slug: true },
  });
}

export async function insertTiloBoxListingTool(
  input: z.infer<typeof InsertListingSchema>
) {
  const normalizedGithubUrl = normalizeGithubUrl(input.githubUrl);
  const sourceUrl = normalizedGithubUrl;
  const duplicate = await findDuplicate(sourceUrl, input.slug);
  if (duplicate) {
    return {
      success: true,
      created: false,
      slug: duplicate.slug,
      reason: 'already-exists',
    };
  }

  const attempt = await consumeQualityAttempt('insert', sourceUrl);
  if (!attempt.allowed) {
    return {
      success: false,
      created: false,
      status: 'rejected' as const,
      reason: 'quality-retry-limit',
      ...attempt,
    };
  }

  const qualityReport = await runListingQualityGate({
    slug: input.slug,
    githubUrl: normalizedGithubUrl,
    websiteUrl: input.websiteUrl,
    license: input.license,
    tutorialMarkdown: input.tutorialMarkdown,
    githubMetrics: input.githubMetrics,
    evidenceManifest: input.evidenceManifest,
  });
  if (!qualityReport.passed) {
    return {
      success: false,
      created: false,
      status: 'rejected' as const,
      reason: 'quality-gate-failed',
      qualityReport,
    };
  }

  const requestedStatus =
    input.publicationMode === 'publish-if-passed' ? 'published' : 'draft';
  const result = await db.transaction(async (tx) => {
    const concurrentDuplicate = await tx.query.listings.findFirst({
      where: or(
        eq(listings.sourceUrl, sourceUrl),
        eq(listings.slug, input.slug)
      ),
      columns: { slug: true },
    });
    if (concurrentDuplicate) {
      return {
        success: true,
        created: false,
        slug: concurrentDuplicate.slug,
        reason: 'already-exists' as const,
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
        metaDescription: `${input.tagline}. Review verified setup guidance and project-specific workflows on TiloBox.`,
        tutorialMarkdown: input.tutorialMarkdown,
        authorId: author.id,
        status: requestedStatus,
        source: 'mcp',
        starsCount: input.githubMetrics.starsCount,
        starsCountPrev: input.githubMetrics.starsCount,
        lastCommitAt: new Date(input.githubMetrics.lastCommitAt),
      })
      .returning({ id: listings.id, slug: listings.slug });

    await attachCategories(tx, created.id, input.category);
    await replaceTags(tx, created.id, input.tags);
    await replaceAlternatives(tx, created.id, input.alternatives);
    await tx.insert(listingQualityReviews).values({
      listingId: created.id,
      evidenceManifest: input.evidenceManifest,
      qualityReport,
      contentFingerprint: qualityReport.contentFingerprint,
      verifiedAt: new Date(qualityReport.checkedAt),
    });

    return {
      success: true,
      created: true,
      slug: created.slug,
      status: requestedStatus,
      qualityReport,
    };
  });

  if (result.created && result.status === 'published') {
    revalidatePublishedDirectory(result.slug);
  }
  return result;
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
    return { success: false, reason: 'published-content-locked' };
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
    if (input.tags !== undefined) await replaceTags(tx, current.id, input.tags);
    if (input.alternatives !== undefined) {
      await replaceAlternatives(tx, current.id, input.alternatives);
    }
  });
  return { success: true, status: 'draft-quality-review-required' };
}

export async function publishTiloBoxListingTool(
  input: z.infer<typeof PublishListingSchema>
) {
  const current = await db.query.listings.findFirst({
    where: eq(listings.slug, input.slug),
    columns: {
      id: true,
      slug: true,
      status: true,
      githubUrl: true,
      websiteUrl: true,
      license: true,
      tutorialMarkdown: true,
      starsCount: true,
      lastCommitAt: true,
    },
  });
  if (!current) return { success: false, reason: 'not-found' };
  if (current.status === 'published') {
    return { success: true, status: 'published', reason: 'already-published' };
  }
  if (!current.githubUrl || !current.tutorialMarkdown) {
    return { success: false, reason: 'listing-evidence-fields-incomplete' };
  }

  const attempt = await consumeQualityAttempt('publish', current.slug);
  if (!attempt.allowed) {
    return {
      success: false,
      status: 'rejected' as const,
      reason: 'quality-retry-limit',
      ...attempt,
    };
  }

  const qualityReport = await runListingQualityGate({
    slug: current.slug,
    githubUrl: current.githubUrl,
    websiteUrl: current.websiteUrl,
    license: current.license,
    tutorialMarkdown: current.tutorialMarkdown,
    githubMetrics: current.lastCommitAt
      ? {
          starsCount: current.starsCount ?? 0,
          lastCommitAt: current.lastCommitAt.toISOString(),
        }
      : undefined,
    evidenceManifest: input.evidenceManifest,
  });
  if (!qualityReport.passed) {
    return {
      success: false,
      status: 'rejected' as const,
      reason: 'quality-gate-failed',
      qualityReport,
    };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(listings)
      .set({ status: 'published', updatedAt: new Date() })
      .where(eq(listings.id, current.id));
    await tx
      .insert(listingQualityReviews)
      .values({
        listingId: current.id,
        evidenceManifest: input.evidenceManifest,
        qualityReport,
        contentFingerprint: qualityReport.contentFingerprint,
        verifiedAt: new Date(qualityReport.checkedAt),
      })
      .onConflictDoUpdate({
        target: listingQualityReviews.listingId,
        set: {
          evidenceManifest: input.evidenceManifest,
          qualityReport,
          contentFingerprint: qualityReport.contentFingerprint,
          verifiedAt: new Date(qualityReport.checkedAt),
          updatedAt: new Date(),
        },
      });
  });
  revalidatePublishedDirectory(current.slug);
  return { success: true, status: 'published', qualityReport };
}
