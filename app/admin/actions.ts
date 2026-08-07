'use server';

import { db } from '@/db';
import { listings } from '@/db/schema';
import { and, asc, gt, inArray, isNotNull, sql } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { redis } from '@/lib/redis';
import { revalidatePath, revalidateTag } from 'next/cache';

async function verifySession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');
}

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
  await verifySession();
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
        sql`(${item.slug}::text, ${item.starsCount}::integer, ${new Date(item.lastCommitAt).toISOString()}::timestamp)`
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
    revalidateTag('browse-stats', 'max');
    revalidatePath('/');
    revalidatePath('/browse');
  }

  return {
    success: true,
    updated: metrics.length,
    failures,
    nextCursor,
  };
}

const RELEASE_LOCK_SCRIPT = `
  if redis.call('GET', KEYS[1]) == ARGV[1] then
    return redis.call('DEL', KEYS[1])
  end
  return 0
`;

const DRAIN_CLICK_SCRIPT = `
  local current = tonumber(redis.call('GET', KEYS[1]) or '0')
  local amount = tonumber(ARGV[1])
  if current <= amount then
    return redis.call('DEL', KEYS[1])
  end
  return redis.call('DECRBY', KEYS[1], amount)
`;

export async function flushVisitStats() {
  await verifySession();

  const lockKey = 'admin:visit-stats-flush-lock';
  const lockToken = crypto.randomUUID();
  const acquired = await redis.set(lockKey, lockToken, { nx: true, ex: 300 });

  if (!acquired) {
    return {
      success: false as const,
      error: 'A visit-stat sync is already running. Please try again shortly.',
    };
  }

  try {
    let cursor: string | number = '0';
    const keys: string[] = [];

    do {
      const [nextCursor, batch] = (await redis.scan(cursor, {
        match: 'clicks:*',
        count: 500,
      })) as [string | number, string[]];
      cursor = nextCursor;
      keys.push(...batch);
    } while (String(cursor) !== '0');

    if (keys.length === 0) {
      return { success: true as const, processed: 0, clicks: 0, ignored: 0 };
    }

    const values = await redis.mget<(number | string | null)[]>(...keys);
    const pending = keys.flatMap((key, index) => {
      const count = Number(values[index]);
      const slug = key.slice('clicks:'.length);
      return slug && Number.isSafeInteger(count) && count > 0
        ? [{ key, slug, count }]
        : [];
    });

    if (pending.length === 0) {
      return {
        success: true as const,
        processed: 0,
        clicks: 0,
        ignored: keys.length,
      };
    }

    const existing = await db
      .select({ slug: listings.slug })
      .from(listings)
      .where(
        inArray(
          listings.slug,
          pending.map((item) => item.slug)
        )
      );
    const existingSlugs = new Set(existing.map((item) => item.slug));
    const updates = pending.filter((item) => existingSlugs.has(item.slug));

    if (updates.length > 0) {
      const valueRows = updates.map(
        (item) => sql`(${item.slug}::text, ${item.count}::integer)`
      );

      await db.execute(sql`
        UPDATE ${listings}
        SET
          visit_count = COALESCE(${listings.visitCount}, 0) + updates.click_count,
          updated_at = NOW()
        FROM (VALUES ${sql.join(valueRows, sql`, `)})
          AS updates(slug, click_count)
        WHERE ${listings.slug} = updates.slug
      `);
    }

    const pipeline = redis.pipeline();
    for (const item of pending) {
      pipeline.eval(DRAIN_CLICK_SCRIPT, [item.key], [item.count]);
    }
    await pipeline.exec();

    revalidateTag('browse-stats', 'max');
    revalidatePath('/');
    revalidatePath('/browse');

    return {
      success: true as const,
      processed: updates.length,
      clicks: updates.reduce((total, item) => total + item.count, 0),
      ignored: keys.length - updates.length,
    };
  } finally {
    await redis.eval(RELEASE_LOCK_SCRIPT, [lockKey], [lockToken]);
  }
}
