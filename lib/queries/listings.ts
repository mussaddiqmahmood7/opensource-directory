import { and, desc, eq, exists, ne } from 'drizzle-orm';
import { db } from '@/db';
import { categories, listingCategories, listings } from '@/db/schema';
import {
  defaultWith,
  formatListing,
  listingPreviewColumns,
  listingPreviewWith,
} from './listing-query-shared';

export { searchListings } from './listing-search';
export { getListingsTableData } from './listing-table';
export {
  formatListing,
  listingPreviewColumns,
  listingPreviewWith,
} from './listing-query-shared';
export {
  getAlternativeBySlug,
  getCategoryBySlug,
  getDistinctAlternatives,
  getDistinctCategories,
  getListingsByAlternative,
} from './listing-taxonomy';

export type ListingData = NonNullable<
  Awaited<ReturnType<typeof getListingBySlug>>
>;

export async function getPublishedListings(limit = 20, offset = 0) {
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.createdAt)],
    limit,
    offset,
    with: defaultWith,
  });
  return results.map(formatListing);
}

export async function getFeaturedListings(limit = 6) {
  const results = await db.query.listings.findMany({
    where: and(eq(listings.status, 'published'), eq(listings.isFeatured, true)),
    orderBy: [desc(listings.createdAt)],
    limit,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
  });
  return results.map(formatListing);
}

export async function getRecentListings(limit = 6) {
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.createdAt)],
    limit,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
  });
  return results.map(formatListing);
}

export async function getListingsByCategory(
  categoryName: string,
  limit = 20,
  offset = 0
) {
  const results = await db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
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
              eq(categories.name, categoryName)
            )
          )
      )
    ),
    orderBy: [desc(listings.createdAt)],
    limit,
    offset,
    with: defaultWith,
  });
  return results.map(formatListing);
}

export async function getTopVisitedListings(limit = 10) {
  const results = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.visitCount), desc(listings.createdAt)],
    limit,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
  });
  return results.map(formatListing);
}

export async function getListingBySlug(slug: string) {
  const result = await db.query.listings.findFirst({
    where: and(eq(listings.slug, slug), eq(listings.status, 'published')),
    with: defaultWith,
  });
  return result ? formatListing(result) : null;
}

export async function getRelatedListings(slug: string, limit = 4) {
  const current = await getListingBySlug(slug);
  if (!current?.category) {
    const fallback = await db.query.listings.findMany({
      where: and(eq(listings.status, 'published'), ne(listings.slug, slug)),
      orderBy: [desc(listings.createdAt)],
      limit,
      with: defaultWith,
    });
    return fallback.map(formatListing);
  }

  const results = await db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
      ne(listings.slug, slug),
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
              eq(categories.name, current.category)
            )
          )
      )
    ),
    orderBy: [desc(listings.createdAt)],
    limit,
    with: defaultWith,
  });
  return results.map(formatListing);
}

export async function getListingById(id: string) {
  const result = await db.query.listings.findFirst({
    where: eq(listings.id, id),
    with: defaultWith,
  });
  return result ? formatListing(result) : null;
}

export async function getAllListingsAdmin(limit?: number, offset = 0) {
  const results = await db.query.listings.findMany({
    orderBy: [desc(listings.createdAt)],
    with: defaultWith,
    ...(limit ? { limit } : {}),
    offset,
  });
  return results.map(formatListing);
}
