import { MetadataRoute } from 'next';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getBrowseStats } from '@/lib/queries/stats';
import { MIN_INDEXABLE_COLLECTION_ITEMS } from '@/lib/seo/collection-indexing';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com';

  const [publishedListings, stats] = await Promise.all([
    db.query.listings.findMany({
      where: eq(listings.status, 'published'),
      columns: { slug: true, updatedAt: true },
    }),
    getBrowseStats(),
  ]);

  const toolRoutes = publishedListings.map((listing) => ({
    url: `${baseUrl}/tools/${listing.slug}`,
    lastModified: listing.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const categoryRoutes = stats.categories
    .filter((item) => item.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((cat) => ({
      url: `${baseUrl}/category/${cat.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

  const alternativeRoutes = stats.alternatives
    .filter((item) => item.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((alt) => ({
      url: `${baseUrl}/alternative/${alt.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

  const licenseRoutes = stats.licenses
    .filter((item) => item.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((item) => ({
      url: `${baseUrl}/license/${encodeURIComponent(item.name)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

  const popularityRoutes = stats.stars
    .filter((item) => item.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((item) => ({
      url: `${baseUrl}/popularity/${encodeURIComponent(item.name)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/browse`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...categoryRoutes,
    ...alternativeRoutes,
    ...licenseRoutes,
    ...popularityRoutes,
    ...toolRoutes,
  ];
}
