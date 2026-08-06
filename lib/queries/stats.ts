import { eq, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { db } from '@/db';
import { listings, categories, listingCategories } from '@/db/schema';

export type BrowseStats = {
  categories: { name: string; count: number }[];
  licenses: { name: string; count: number }[];
  stars: { name: string; count: number }[];
};

async function queryBrowseStats(): Promise<BrowseStats> {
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

  return stats;
}

// Browse facets change only when listings are curated. Persist them in the
// shared Next/Vercel data cache instead of paying for an Upstash HTTP request
// on every search navigation.
export const getBrowseStats = unstable_cache(
  queryBrowseStats,
  ['browse-stats-v4'],
  {
    revalidate: 3600,
    tags: ['browse-stats'],
  }
);
