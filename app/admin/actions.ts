'use server';

import { db } from '@/db';
import { listings } from '@/db/schema';
import { and, asc, gt, isNotNull, sql } from 'drizzle-orm';

function repositoryName(githubUrl: string) {
  const url = new URL(githubUrl);
  if (url.hostname.toLowerCase() !== 'github.com') {
    throw new Error(`Unsupported GitHub host: ${url.hostname}`);
  }
  const [owner, repoWithSuffix] = url.pathname.split('/').filter(Boolean);
  if (!owner || !repoWithSuffix) throw new Error('Missing owner or repository');
  return `${owner}/${repoWithSuffix.replace(/\\.git$/i, '')}`;
}

export async function syncGithubMetricsBatch(afterSlug?: string) {
  const limit = 10; // Process 10 items at a time to prevent server timeouts

  const conditions = [isNotNull(listings.githubUrl)];
  if (afterSlug) conditions.push(gt(listings.slug, afterSlug));

  const rows = await db.query.listings.findMany({
    where: and(...conditions),
    orderBy: asc(listings.slug),
    limit: limit + 1,
    columns: {
      slug: true,
      githubUrl: true,
    },
  });

  const hasMore = rows.length > limit;
  const targets = rows.slice(0, limit);
  const nextCursor = hasMore ? targets.at(-1)?.slug : null;

  if (targets.length === 0) {
    return { success: true, updated: 0, nextCursor: null, failures: [] };
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    return {
      success: false,
      error: 'GITHUB_TOKEN environment variable is missing.',
    };
  }

  const metrics = [];
  const failures = [];

  for (const target of targets) {
    if (!target.githubUrl) continue;
    try {
      const repo = repositoryName(target.githubUrl);
      const endpoint = `https://api.github.com/repos/${repo}`;

      const response = await fetch(endpoint, {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${githubToken}`,
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'TiloBox-Admin-Sync',
        },
      });

      if (response.ok) {
        const repository = await response.json();
        if (repository.pushed_at) {
          metrics.push({
            slug: target.slug,
            starsCount: repository.stargazers_count,
            lastCommitAt: repository.pushed_at,
          });
        } else {
          failures.push({ slug: target.slug, reason: 'No pushed_at value' });
        }
      } else {
        failures.push({
          slug: target.slug,
          reason: `GitHub returned ${response.status}`,
        });
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      failures.push({ slug: target.slug, reason: errorMessage });
    }
  }

  if (metrics.length > 0) {
    const valueRows = metrics.map(
      (item) =>
        sql`(${item.slug}, ${item.starsCount}, ${new Date(item.lastCommitAt)})`
    );

    await db.execute(sql`
      UPDATE ${listings}
      SET
        stars_count_prev = COALESCE(${listings.starsCount}, 0),
        stars_count = updates.stars_count,
        last_commit_at = updates.last_commit_at,
        updated_at = NOW()
      FROM (VALUES ${sql.join(valueRows, sql`, `)})
        AS updates(slug, stars_count, last_commit_at)
      WHERE ${listings.slug} = updates.slug
    `);
  }

  return {
    success: true,
    updated: metrics.length,
    failures,
    nextCursor,
  };
}
