import { eq, desc, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';

export async function getTrendingListings(limit = 6) {
  // Rank by starsCount - starsCountPrev (star delta)
  return db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [
      desc(sql`${listings.starsCount} - ${listings.starsCountPrev}`),
      desc(listings.visitCount), // tie-breaker
    ],
    limit,
  });
}

export async function getMostVisitedListings(limit = 6) {
  // Rank by visitCount desc
  return db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.visitCount)],
    limit,
  });
}
