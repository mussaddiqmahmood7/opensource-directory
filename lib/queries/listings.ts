import {
  eq,
  and,
  desc,
  asc,
  sql,
  SQL,
  ilike,
  or,
  exists,
  inArray,
  ne,
} from 'drizzle-orm';
import { db } from '@/db';
import {
  listings,
  listingCategories,
  categories,
  listingTags,
  tags,
} from '@/db/schema';

type RelationalFields = {
  author?: { name: string } | null;
  listingCategories?: { category?: { name: string } | null }[];
  listingTags?: { tag?: { name: string; slug: string } | null }[];
};

// Helper to format the relational data back to the flat structure the frontend expects
export function formatListing<T extends RelationalFields>(r: T) {
  const { listingCategories, listingTags, author, ...rest } = r;
  return {
    ...rest,
    author: author?.name || 'Admin',
    category: listingCategories?.[0]?.category?.name || '',
    tags:
      listingTags
        ?.map((lt) =>
          lt.tag ? { name: lt.tag.name, slug: lt.tag.slug } : null
        )
        .filter((t): t is { name: string; slug: string } => Boolean(t)) || [],
  } as Omit<T, 'listingCategories' | 'listingTags' | 'author'> & {
    author: string;
    category: string;
    tags: { name: string; slug: string }[];
  };
}

export const defaultWith = {
  author: true,
  listingCategories: { with: { category: true } },
  listingTags: { with: { tag: true } },
} as const;

export const listingPreviewColumns = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  imageUrl: true,
  license: true,
  alternativeTo: true,
  starsCount: true,
  visitCount: true,
  isFeatured: true,
  status: true,
  createdAt: true,
} as const;

export const listingPreviewWith = {
  listingCategories: {
    columns: { listingId: true },
    with: { category: { columns: { name: true } } },
  },
  listingTags: {
    columns: { listingId: true },
    with: { tag: { columns: { name: true, slug: true } } },
  },
} as const;

function getSearchTerms(query: string) {
  return query.trim().slice(0, 100).split(/\s+/).filter(Boolean).slice(0, 5);
}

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

export async function searchListings(query: string, limit = 20, offset = 0) {
  const terms = getSearchTerms(query);
  if (terms.length === 0) return [];

  const conditions = terms.map((term) => {
    const escapedTerm = term.replace(/[%_]/g, '\\\\$&');
    const searchQuery = `%${escapedTerm}%`;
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
      ilike(listings.alternativeTo, searchQuery),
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

  const escapedQ = query.replace(/[%_]/g, '\\\\$&');
  const fullMatch = `%${escapedQ}%`;
  const orderFn = sql`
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
      WHEN ${listings.alternativeTo} ILIKE ${fullMatch} THEN 4
      ELSE 5
    END ASC, ${listings.visitCount} DESC
  `;

  const results = await db.query.listings.findMany({
    where: and(eq(listings.status, 'published'), ...conditions),
    orderBy: [orderFn, desc(listings.createdAt)],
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
}: {
  q?: string;
  categories?: string[];
  licenses?: string[];
  stars?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
  status?: string;
}) {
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
    const terms = getSearchTerms(q);
    terms.forEach((term) => {
      const escapedTerm = term.replace(/[%_]/g, '\\\\$&');
      const searchQuery = `%${escapedTerm}%`;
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
          ilike(listings.alternativeTo, searchQuery),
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
    });
  }

  const whereCondition = conditions.length > 0 ? and(...conditions) : undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let orderFn: any = desc(listings.createdAt);

  if (sortBy === 'name')
    orderFn = sortOrder === 'asc' ? asc(listings.name) : desc(listings.name);
  else if (sortBy === 'visitCount')
    orderFn =
      sortOrder === 'asc'
        ? asc(listings.visitCount)
        : desc(listings.visitCount);
  else if (sortBy === 'starsCount')
    orderFn =
      sortOrder === 'asc'
        ? asc(listings.starsCount)
        : desc(listings.starsCount);
  else if (q && (!sortBy || sortBy === 'createdAt')) {
    const escapedQ = q.replace(/[%_]/g, '\\\\$&');
    const fullMatch = `%${escapedQ}%`;
    orderFn = sql`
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
        WHEN ${listings.alternativeTo} ILIKE ${fullMatch} THEN 4
        ELSE 5
      END ASC, ${listings.visitCount} DESC
    `;
  }

  const results = await db.query.listings.findMany({
    where: whereCondition,
    orderBy: [orderFn, desc(listings.id)],
    limit,
    offset,
    columns: listingPreviewColumns,
    with: listingPreviewWith,
    extras: {
      totalCount: sql<number>`count(*) over()`.as('total_count'),
    },
  });

  // A window count removes the second cross-region query for every normal
  // result page. Only an out-of-range page needs the fallback count.
  let total = Number(results[0]?.totalCount ?? 0);
  if (results.length === 0 && offset > 0) {
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(listings)
      .where(whereCondition);
    total = Number(countResult[0]?.count ?? 0);
  }

  return {
    data: results.map(({ totalCount, ...result }) => {
      void totalCount;
      return formatListing(result);
    }),
    total,
  };
}

export async function getListingBySlug(slug: string) {
  const result = await db.query.listings.findFirst({
    where: and(eq(listings.slug, slug), eq(listings.status, 'published')),
    with: defaultWith,
  });
  if (!result) return null;
  return formatListing(result);
}

export async function getRelatedListings(slug: string, limit = 4) {
  // To avoid complex DB queries for related tools, we can fetch them simply or use the helper
  // For simplicity, we just fetch recent tools in the same category if category is known
  const current = await getListingBySlug(slug);
  if (!current || !current.category) {
    const fallbackResults = await db.query.listings.findMany({
      where: and(eq(listings.status, 'published'), ne(listings.slug, slug)),
      orderBy: [desc(listings.createdAt)],
      limit,
      with: defaultWith,
    });
    return fallbackResults.map(formatListing);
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
  if (!result) return null;
  return formatListing(result);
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

export async function getCategoryBySlug(slug: string) {
  return await db.query.categories.findFirst({
    where: eq(categories.slug, slug),
  });
}

export async function getDistinctCategories(): Promise<
  { name: string; slug: string }[]
> {
  const result = await db
    .selectDistinct({ name: categories.name, slug: categories.slug })
    .from(categories)
    .innerJoin(
      listingCategories,
      eq(categories.id, listingCategories.categoryId)
    )
    .innerJoin(listings, eq(listingCategories.listingId, listings.id))
    .where(eq(listings.status, 'published'));

  return result.filter((r): r is { name: string; slug: string } =>
    Boolean(r.name && r.slug)
  );
}

export async function getDistinctAlternatives(): Promise<string[]> {
  const result = await db
    .selectDistinct({ alternativeTo: listings.alternativeTo })
    .from(listings)
    .where(
      and(
        eq(listings.status, 'published'),
        sql`${listings.alternativeTo} IS NOT NULL`,
        sql`${listings.alternativeTo} != ''`
      )
    );

  return result
    .map((r) => r.alternativeTo)
    .filter((n): n is string => Boolean(n));
}

export async function getListingsByAlternative(slug: string) {
  // Try to match the slug back to the original casing, or use ILIKE
  // We'll replace hyphens with spaces for a rough match, but ILIKE is safer
  const queryTerm = slug.replace(/-/g, ' ');

  const results = await db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
      ilike(listings.alternativeTo, queryTerm)
    ),
    orderBy: [desc(listings.visitCount), desc(listings.createdAt)],
    with: defaultWith,
    limit: 60,
  });

  return results.map(formatListing);
}
