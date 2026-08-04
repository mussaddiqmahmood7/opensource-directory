import { eq, desc, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { formatListing, defaultWith } from './listings';

export async function getTrendingListings(limit = 6) {
  // Rank by starsCount - starsCountPrev (star delta)
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [
      desc(sql`${listings.starsCount} - ${listings.starsCountPrev}`),
      desc(listings.visitCount), // tie-breaker
    ],
    limit,
    with: defaultWith,
  });
  return results.map(formatListing);
}

export async function getMostVisitedListings(limit = 6) {
  // Rank by visitCount desc
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.visitCount)],
    limit,
    with: defaultWith,
  });
  return results.map(formatListing);
}
