import { eq, and, desc, sql, ilike, or } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';

export async function getPublishedListings(limit = 20, offset = 0) {
  return db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.createdAt)],
    limit,
    offset,
  });
}

export async function getFeaturedListings() {
  return db.query.listings.findMany({
    where: and(eq(listings.status, 'published'), eq(listings.isFeatured, true)),
    orderBy: [desc(listings.createdAt)],
  });
}

export async function getRecentListings(limit = 6) {
  return db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.createdAt)],
    limit,
  });
}

export async function getListingsByCategory(
  category: string,
  limit = 20,
  offset = 0
) {
  // Try to map slugs to proper category string if needed, or assume the caller passes the right string.
  // We'll do exact string match here, the caller should map 'open-source' -> 'Open Source'
  return db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
      eq(listings.category, category)
    ),
    orderBy: [desc(listings.createdAt)],
    limit,
    offset,
  });
}

export async function searchListings(query: string, limit = 20, offset = 0) {
  const searchQuery = `%${query}%`;

  // Using ilike combined with 'or' for simple full-text search fallback.
  // Alternatively, we can use to_tsvector, but Drizzle's ilike is simpler unless pg_trgm is fully configured.
  // Since the prompt mentioned pg_trgm/to_tsvector, we'll try a hybrid approach or just ilike which pg_trgm accelerates.
  return db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
      or(
        ilike(listings.name, searchQuery),
        ilike(listings.tagline, searchQuery),
        sql`array_to_string_immutable(${listings.tags}, ',') ILIKE ${searchQuery}`,
        ilike(listings.alternativeTo, searchQuery)
      )
    ),
    orderBy: [desc(listings.createdAt)],
    limit,
    offset,
  });
}
