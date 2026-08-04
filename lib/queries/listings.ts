import { eq, and, desc, asc, sql, SQL, ilike, or, inArray } from 'drizzle-orm';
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

export async function getTopVisitedListings(limit = 10) {
  return db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    orderBy: [desc(listings.visitCount), desc(listings.createdAt)],
    limit,
  });
}

export async function getListingsTableData({
  q = '',
  categories = [],
  licenses = [],
  stars = [],
  sortBy = 'createdAt',
  sortOrder = 'desc',
  limit = 10,
  offset = 0,
}: {
  q?: string;
  categories?: string[];
  licenses?: string[];
  stars?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}) {
  const searchQuery = q ? `%${q}%` : '';

  const conditions = [eq(listings.status, 'published')];

  if (categories.length > 0) {
    conditions.push(inArray(listings.category, categories));
  }

  if (licenses.length > 0) {
    conditions.push(inArray(listings.license, licenses));
  }

  if (stars.length > 0) {
    const starConditions = stars
      .map((starRange) => {
        if (starRange === '100k+') return sql`${listings.starsCount} >= 100000`;
        if (starRange === '50k-100k')
          return sql`${listings.starsCount} >= 50000 AND ${listings.starsCount} < 100000`;
        if (starRange === '10k-50k')
          return sql`${listings.starsCount} >= 10000 AND ${listings.starsCount} < 50000`;
        if (starRange === '0-10k') return sql`${listings.starsCount} < 10000`;
        return undefined;
      })
      .filter(Boolean) as SQL<unknown>[];

    if (starConditions.length > 0) {
      conditions.push(or(...starConditions)!);
    }
  }

  if (q) {
    const searchOr = or(
      ilike(listings.name, searchQuery),
      ilike(listings.tagline, searchQuery),
      sql`array_to_string_immutable(${listings.tags}, ',') ILIKE ${searchQuery}`,
      ilike(listings.alternativeTo, searchQuery)
    );
    if (searchOr) conditions.push(searchOr);
  }

  const whereCondition = and(...conditions);

  let orderFn = desc(listings.createdAt);

  if (sortBy === 'name')
    orderFn = sortOrder === 'asc' ? asc(listings.name) : desc(listings.name);
  if (sortBy === 'visitCount')
    orderFn =
      sortOrder === 'asc'
        ? asc(listings.visitCount)
        : desc(listings.visitCount);
  if (sortBy === 'starsCount')
    orderFn =
      sortOrder === 'asc'
        ? asc(listings.starsCount)
        : desc(listings.starsCount);

  const data = await db.query.listings.findMany({
    where: whereCondition,
    orderBy: [orderFn],
    limit,
    offset,
  });

  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(listings)
    .where(whereCondition);

  return {
    data,
    total: Number(countResult[0]?.count || 0),
  };
}
