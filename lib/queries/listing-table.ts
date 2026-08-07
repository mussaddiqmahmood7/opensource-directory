import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { db } from '@/db';
import {
  alternatives,
  categories,
  listingAlternatives,
  listingCategories,
  listings,
  listingTags,
  tags,
} from '@/db/schema';
import {
  alternativeMatches,
  formatListing,
  getSearchTerms,
  listingPreviewColumns,
  listingPreviewWith,
} from './listing-query-shared';

type TableQuery = {
  q?: string;
  categories?: string[];
  licenses?: string[];
  stars?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  status?: string;
  alternativeSlug?: string;
  alternatives?: string[];
};

export async function getListingsTableData({
  q = '',
  categories: filterCategories = [],
  licenses = [],
  stars = [],
  sortBy = 'createdAt',
  sortOrder = 'desc',
  limit = 10,
  offset = 0,
  status = 'published',
  alternativeSlug,
  alternatives: filterAlternatives = [],
}: TableQuery) {
  const conditions = [];
  if (status !== 'all') {
    conditions.push(eq(listings.status, status as 'draft' | 'published'));
  }

  if (filterCategories.length > 0) {
    conditions.push(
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
              inArray(categories.name, filterCategories)
            )
          )
      )
    );
  }
  if (alternativeSlug) {
    conditions.push(
      exists(
        db
          .select()
          .from(listingAlternatives)
          .innerJoin(
            alternatives,
            eq(listingAlternatives.alternativeId, alternatives.id)
          )
          .where(
            and(
              eq(listingAlternatives.listingId, listings.id),
              eq(alternatives.slug, alternativeSlug)
            )
          )
      )
    );
  }
  if (filterAlternatives.length > 0) {
    conditions.push(
      exists(
        db
          .select()
          .from(listingAlternatives)
          .innerJoin(
            alternatives,
            eq(listingAlternatives.alternativeId, alternatives.id)
          )
          .where(
            and(
              eq(listingAlternatives.listingId, listings.id),
              inArray(alternatives.slug, filterAlternatives)
            )
          )
      )
    );
  }
  if (licenses.length > 0) {
    conditions.push(inArray(listings.license, licenses));
  }
  if (stars.length > 0) {
    const starConditions = stars
      .map((range) => {
        if (range === '100k+') return sql`${listings.starsCount} >= 100000`;
        if (range === '50k-100k')
          return sql`${listings.starsCount} >= 50000 AND ${listings.starsCount} < 100000`;
        if (range === '10k-50k')
          return sql`${listings.starsCount} >= 10000 AND ${listings.starsCount} < 50000`;
        if (range === '0-10k') return sql`${listings.starsCount} < 10000`;
      })
      .filter(Boolean) as SQL<unknown>[];
    if (starConditions.length > 0) conditions.push(or(...starConditions)!);
  }

  if (q) {
    for (const term of getSearchTerms(q)) {
      const searchQuery = `%${term.replace(/[%_]/g, '\\\\$&')}%`;
      conditions.push(
        or(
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
        )!
      );
    }
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  let order: SQL | ReturnType<typeof desc> = desc(listings.createdAt);
  if (sortBy === 'name') {
    order = sortOrder === 'asc' ? asc(listings.name) : desc(listings.name);
  } else if (sortBy === 'visitCount') {
    order =
      sortOrder === 'asc'
        ? asc(listings.visitCount)
        : desc(listings.visitCount);
  } else if (sortBy === 'starsCount') {
    order =
      sortOrder === 'asc'
        ? asc(listings.starsCount)
        : desc(listings.starsCount);
  } else if (q && (!sortBy || sortBy === 'createdAt')) {
    const fullMatch = `%${q.replace(/[%_]/g, '\\\\$&')}%`;
    order = sql`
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
  }

  const results = await db.query.listings.findMany({
    where,
    orderBy: [order, desc(listings.id)],
    limit,
    offset,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
    extras: { totalCount: sql<number>`count(*) over()`.as('total_count') },
  });

  let total = Number(results[0]?.totalCount ?? 0);
  if (results.length === 0 && offset > 0) {
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(listings)
      .where(where);
    total = Number(countResult[0]?.count ?? 0);
  }

  return {
    data: results.map(({ totalCount, ...result }) => {
      void totalCount;
      return formatListing(result, filterCategories);
    }),
    total,
  };
}
