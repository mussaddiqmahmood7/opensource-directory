import { desc, eq, isNotNull, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import { db } from '@/db';
import {
  alternatives,
  categories,
  listingAlternatives,
  listingCategories,
  listings,
} from '@/db/schema';

export type BrowseStats = {
  categories: { name: string; slug: string; count: number }[];
  licenses: { name: string; count: number }[];
  stars: { name: string; count: number }[];
  alternatives: { name: string; slug: string; count: number }[];
  highlights: {
    categories: { name: string; slug: string; count: number }[];
    licenses: { name: string; count: number }[];
    alternatives: { name: string; slug: string; count: number }[];
    mostStarred: RankedListing[];
    mostVisited: RankedListing[];
    trending: RankedListing[];
    hasVisitData: boolean;
    hasTrendData: boolean;
  };
};

export type RankedListing = {
  name: string;
  slug: string;
  count: number;
};

async function queryBrowseStats(): Promise<BrowseStats> {
  // 1. Categories (using relational tables)
  const categoryCounts = await db
    .select({
      name: categories.name,
      slug: categories.slug,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(categories)
    .innerJoin(
      listingCategories,
      eq(categories.id, listingCategories.categoryId)
    )
    .innerJoin(listings, eq(listingCategories.listingId, listings.id))
    .where(eq(listings.status, 'published'))
    .groupBy(categories.name, categories.slug)
    .orderBy(desc(sql`count(*)`));

  // 2. Licenses
  const licenseCounts = await db
    .select({
      name: listings.license,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published'))
    .groupBy(listings.license)
    .orderBy(desc(sql`count(*)`));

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

  const categoryStats = categoryCounts.map((category) => ({
    name: category.name || 'Unknown',
    slug: category.slug || 'unknown',
    count: category.count,
  }));
  const licenseStats = licenseCounts
    .filter((license) => license.name)
    .map((license) => ({ name: license.name!, count: license.count }));

  const alternativeStats = await db
    .select({
      name: alternatives.name,
      slug: alternatives.slug,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(alternatives)
    .innerJoin(
      listingAlternatives,
      eq(alternatives.id, listingAlternatives.alternativeId)
    )
    .innerJoin(listings, eq(listingAlternatives.listingId, listings.id))
    .where(eq(listings.status, 'published'))
    .groupBy(alternatives.id, alternatives.name, alternatives.slug)
    .orderBy(desc(sql`count(*)`), alternatives.name);

  const [mostStarred, mostVisited, trending] = await Promise.all([
    db
      .select({
        name: listings.name,
        slug: listings.slug,
        count: listings.starsCount,
      })
      .from(listings)
      .where(
        sql`${listings.status} = 'published' and ${isNotNull(listings.githubUrl)}`
      )
      .orderBy(desc(listings.starsCount), desc(listings.createdAt))
      .limit(5),
    db
      .select({
        name: listings.name,
        slug: listings.slug,
        count: listings.visitCount,
      })
      .from(listings)
      .where(eq(listings.status, 'published'))
      .orderBy(desc(listings.visitCount), desc(listings.createdAt))
      .limit(5),
    db
      .select({
        name: listings.name,
        slug: listings.slug,
        count:
          sql<number>`${listings.starsCount} - ${listings.starsCountPrev}`.mapWith(
            Number
          ),
      })
      .from(listings)
      .where(
        sql`${listings.status} = 'published' and ${isNotNull(listings.githubUrl)}`
      )
      .orderBy(
        desc(sql`${listings.starsCount} - ${listings.starsCountPrev}`),
        desc(listings.starsCount)
      )
      .limit(5),
  ]);

  const stats: BrowseStats = {
    categories: categoryStats,
    licenses: licenseStats,
    stars,
    alternatives: alternativeStats,
    highlights: {
      categories: categoryStats
        .filter((category) => category.name !== 'Other')
        .slice(0, 5),
      licenses: licenseStats.slice(0, 5),
      alternatives: alternativeStats.slice(0, 5),
      mostStarred: mostStarred.map((listing) => ({
        ...listing,
        count: listing.count ?? 0,
      })),
      mostVisited: mostVisited.map((listing) => ({
        ...listing,
        count: listing.count ?? 0,
      })),
      trending: trending.map((listing) => ({
        ...listing,
        count: listing.count ?? 0,
      })),
      hasVisitData: mostVisited.some((listing) => (listing.count ?? 0) > 0),
      hasTrendData: trending.some((listing) => (listing.count ?? 0) > 0),
    },
  };

  return stats;
}

// Browse facets change only when listings are curated. Persist them in the
// shared Next/Vercel data cache instead of paying for an Upstash HTTP request
// on every search navigation.
export const getBrowseStats = unstable_cache(
  queryBrowseStats,
  ['browse-stats-v6'],
  {
    revalidate: 3600,
    tags: ['browse-stats'],
  }
);
