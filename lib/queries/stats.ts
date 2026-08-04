import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings, categories, listingCategories } from '@/db/schema';
import { redis } from '@/lib/redis';

export type BrowseStats = {
  categories: { name: string; count: number }[];
  licenses: { name: string; count: number }[];
  stars: { name: string; count: number }[];
};

export async function getBrowseStats(): Promise<BrowseStats> {
  const cacheKey = 'browse_stats:v3'; // Busted cache version for relational changes

  try {
    const cached = await redis.get<BrowseStats>(cacheKey);
    if (cached) {
      return typeof cached === 'string' ? JSON.parse(cached) : cached;
    }
  } catch (err) {
    console.error('Redis cache get error for browse_stats:', err);
  }

  // 1. Categories (using relational tables)
  const categoryCounts = await db
    .select({
      name: categories.name,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(categories)
    .innerJoin(
      listingCategories,
      eq(categories.id, listingCategories.categoryId)
    )
    .innerJoin(listings, eq(listingCategories.listingId, listings.id))
    .where(eq(listings.status, 'published'))
    .groupBy(categories.name);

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
          WHEN stars_count >= 100000 THEN '100k+'
          WHEN stars_count >= 50000 THEN '50k-100k'
          WHEN stars_count >= 10000 THEN '10k-50k'
          ELSE '0-10k'
        END
      `.as('range'),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published')).groupBy(sql`
      CASE 
        WHEN stars_count >= 100000 THEN '100k+'
        WHEN stars_count >= 50000 THEN '50k-100k'
        WHEN stars_count >= 10000 THEN '10k-50k'
        ELSE '0-10k'
      END
    `);

  // Ensure standard ranges always appear even if 0 count
  const defaultStarRanges = {
    '0-10k': 0,
    '10k-50k': 0,
    '50k-100k': 0,
    '100k+': 0,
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
    categories: categoryCounts
      .map((c) => ({
        name: c.name || 'Unknown',
        count: c.count,
      }))
      .sort((a, b) => b.count - a.count),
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
