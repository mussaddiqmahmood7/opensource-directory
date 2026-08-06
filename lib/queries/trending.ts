import { eq, desc, sql } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';
import {
  formatListing,
  listingPreviewColumns,
  listingPreviewWith,
} from './listings';

export async function getTrendingListings(limit = 6) {
  // Rank by starsCount - starsCountPrev (star delta)
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [
      desc(sql`${listings.starsCount} - ${listings.starsCountPrev}`),
      desc(listings.visitCount), // tie-breaker
    ],
    limit,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
  });
  return results.map(formatListing);
}

export async function getMostVisitedListings(limit = 6) {
  // Rank by visitCount desc
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.visitCount)],
    limit,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
  });
  return results.map(formatListing);
}
