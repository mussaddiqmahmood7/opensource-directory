import { and, desc, eq, exists } from 'drizzle-orm';
import { db } from '@/db';
import {
  alternatives,
  categories,
  listingAlternatives,
  listingCategories,
  listings,
} from '@/db/schema';
import { defaultWith, formatListing } from './listing-query-shared';

export function getCategoryBySlug(slug: string) {
  return db.query.categories.findFirst({ where: eq(categories.slug, slug) });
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
  return result.filter((item) => Boolean(item.name && item.slug));
}

export function getDistinctAlternatives() {
  return db
    .selectDistinct({ name: alternatives.name, slug: alternatives.slug })
    .from(alternatives)
    .innerJoin(
      listingAlternatives,
      eq(alternatives.id, listingAlternatives.alternativeId)
    )
    .innerJoin(listings, eq(listingAlternatives.listingId, listings.id))
    .where(eq(listings.status, 'published'));
}

export async function getListingsByAlternative(slug: string) {
  const results = await db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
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
              eq(alternatives.slug, slug)
            )
          )
      )
    ),
    orderBy: [desc(listings.visitCount), desc(listings.createdAt)],
    with: defaultWith,
    limit: 60,
  });
  return results.map(formatListing);
}

export function getAlternativeBySlug(slug: string) {
  return db.query.alternatives.findFirst({
    where: eq(alternatives.slug, slug),
    columns: { name: true, slug: true },
  });
}
