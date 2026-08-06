import { and, desc, eq, exists, ilike, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  categories,
  listingCategories,
  listings,
  listingTags,
  tags,
} from '@/db/schema';
import {
  alternativeMatches,
  defaultWith,
  formatListing,
  getSearchTerms,
} from './listing-query-shared';

export async function searchListings(query: string, limit = 20, offset = 0) {
  const terms = getSearchTerms(query);
  if (terms.length === 0) return [];

  const conditions = terms.map((term) => {
    const searchQuery = `%${term.replace(/[%_]/g, '\\\\$&')}%`;
    return or(
      ilike(listings.name, searchQuery),
      ilike(listings.tagline, searchQuery),
      ilike(listings.license, searchQuery),
      exists(
        db
          .select()
          .from(listingCategories)
          .innerJoin(
            categories,
            eq(listingCategories.categoryId, categories.id)
          )
          .where(
            and(
              eq(listingCategories.listingId, listings.id),
              ilike(categories.name, searchQuery)
            )
          )
      ),
      alternativeMatches(searchQuery),
      exists(
        db
          .select()
          .from(listingTags)
          .innerJoin(tags, eq(listingTags.tagId, tags.id))
          .where(
            and(
              eq(listingTags.listingId, listings.id),
              ilike(tags.name, searchQuery)
            )
          )
      )
    );
  });

  const fullMatch = `%${query.replace(/[%_]/g, '\\\\$&')}%`;
  const order = sql`
    CASE
      WHEN ${listings.name} ILIKE ${fullMatch} THEN 1
      WHEN ${listings.tagline} ILIKE ${fullMatch} THEN 2
      WHEN ${exists(
        db
          .select({ count: sql`1` })
          .from(listingCategories)
          .innerJoin(
            categories,
            eq(listingCategories.categoryId, categories.id)
          )
          .where(
            and(
              eq(listingCategories.listingId, listings.id),
              ilike(categories.name, fullMatch)
            )
          )
      )} THEN 3
      WHEN ${alternativeMatches(fullMatch)} THEN 4
      ELSE 5
    END ASC, ${listings.visitCount} DESC
  `;

  const results = await db.query.listings.findMany({
    where: and(eq(listings.status, 'published'), ...conditions),
    orderBy: [order, desc(listings.createdAt)],
    limit,
    offset,
    with: defaultWith,
  });
  return results.map(formatListing);
}
