import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function getAdminListingById(id: string) {
  const listing = await db.query.listings.findFirst({
    where: eq(listings.id, id),
    with: {
      author: true,
      listingCategories: { with: { category: true } },
      listingTags: { with: { tag: true } },
      listingAlternatives: { with: { alternative: true } },
    },
  });
  if (!listing) return null;

  const {
    author,
    listingCategories,
    listingTags,
    listingAlternatives,
    ...core
  } = listing;
  return {
    ...core,
    author: author?.name ?? 'Admin',
    categories: listingCategories.map((item) => item.category.name),
    tags: listingTags.map((item) => ({
      name: item.tag.name,
      slug: item.tag.slug,
    })),
    alternatives: listingAlternatives.map((item) => item.alternative.name),
  };
}

export type AdminListingDetail = NonNullable<
  Awaited<ReturnType<typeof getAdminListingById>>
>;
