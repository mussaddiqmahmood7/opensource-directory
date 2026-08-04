import { db } from '@/db';
import { listings } from '@/db/schema';
import { and, asc, gt, isNotNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  BulkUpdateGithubMetricsSchema,
  ListGithubSyncTargetsSchema,
} from './schemas';

export async function bulkUpdateGithubMetricsTool(
  input: z.infer<typeof BulkUpdateGithubMetricsSchema>
) {
  const uniqueItems = [
    ...new Map(input.items.map((item) => [item.slug, item])).values(),
  ];
  const valueRows = uniqueItems.map(
    (item) =>
      sql`(${item.slug}, ${item.starsCount}, ${new Date(item.lastCommitAt)})`
  );

  const updated = await db.execute<{ slug: string }>(sql`
    UPDATE ${listings}
    SET
      stars_count_prev = COALESCE(${listings.starsCount}, 0),
      stars_count = updates.stars_count,
      last_commit_at = updates.last_commit_at,
      updated_at = NOW()
    FROM (VALUES ${sql.join(valueRows, sql`, `)})
      AS updates(slug, stars_count, last_commit_at)
    WHERE ${listings.slug} = updates.slug
    RETURNING ${listings.slug} AS slug
  `);

  const updatedSlugs = new Set(updated.map((row) => row.slug));

  return {
    success: true,
    updated: updatedSlugs.size,
    notFound: uniqueItems
      .map((item) => item.slug)
      .filter((slug) => !updatedSlugs.has(slug)),
  };
}

export async function listGithubSyncTargetsTool(
  input: z.infer<typeof ListGithubSyncTargetsSchema>
) {
  const conditions = [isNotNull(listings.githubUrl)];
  if (input.afterSlug) conditions.push(gt(listings.slug, input.afterSlug));

  const rows = await db.query.listings.findMany({
    where: and(...conditions),
    orderBy: asc(listings.slug),
    limit: input.limit + 1,
    columns: {
      slug: true,
      githubUrl: true,
      starsCount: true,
      lastCommitAt: true,
    },
  });
  const hasMore = rows.length > input.limit;
  const targets = rows.slice(0, input.limit);

  return {
    targets,
    nextCursor: hasMore ? targets.at(-1)?.slug : null,
  };
}
