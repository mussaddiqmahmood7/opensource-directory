import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { redis } from '@/lib/redis';

export type BrowseStats = {
  categories: { name: string; count: number }[];
  licenses: { name: string; count: number }[];
  stars: { name: string; count: number }[];
};

export async function getBrowseStats(): Promise<BrowseStats> {
  const cacheKey = 'browse_stats';

  try {
    const cached = await redis.get<BrowseStats>(cacheKey);
    if (cached) {
      return typeof cached === 'string' ? JSON.parse(cached) : cached;
    }
  } catch (err) {
    console.error('Redis cache get error for browse_stats:', err);
  }

  // 1. Categories
  const categoryCounts = await db
    .select({
      name: listings.category,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published'))
    .groupBy(listings.category);

  // 2. Licenses
  const licenseCounts = await db
    .select({
      name: listings.license,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published'))
    .groupBy(listings.license);

  // 3. Stars (using case when for ranges)
  const starCountsData = await db
    .select({
      range: sql<string>`
        CASE 
          WHEN stars_count >= 10000 THEN '10k+'
          WHEN stars_count >= 5000 THEN '5k-10k'
          WHEN stars_count >= 1000 THEN '1k-5k'
          ELSE '0-1k'
        END
      `.as('range'),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published')).groupBy(sql`
      CASE 
        WHEN stars_count >= 10000 THEN '10k+'
        WHEN stars_count >= 5000 THEN '5k-10k'
        WHEN stars_count >= 1000 THEN '1k-5k'
        ELSE '0-1k'
      END
    `);

  // Ensure standard ranges always appear even if 0 count
  const defaultStarRanges = {
    '10k+': 0,
    '5k-10k': 0,
    '1k-5k': 0,
    '0-1k': 0,
  };

  starCountsData.forEach((row) => {
    if (row.range in defaultStarRanges) {
      defaultStarRanges[row.range as keyof typeof defaultStarRanges] =
        row.count;
    }
  });

  const stars = Object.entries(defaultStarRanges).map(([name, count]) => ({
    name,
    count,
  }));

  const stats: BrowseStats = {
    categories: categoryCounts.map((c) => ({
      name: c.name || 'Unknown',
      count: c.count,
    })),
    licenses: licenseCounts
      .filter((l) => l.name) // remove null licenses
      .map((l) => ({ name: l.name!, count: l.count }))
      .sort((a, b) => b.count - a.count), // sort by highest count
    stars,
  };

  try {
    await redis.set(cacheKey, JSON.stringify(stats), { ex: 300 });
  } catch (err) {
    console.error('Redis cache set error for browse_stats:', err);
  }

  return stats;
}
