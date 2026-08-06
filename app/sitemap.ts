import { MetadataRoute } from 'next';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import {
  getDistinctCategories,
  getDistinctAlternatives,
} from '@/lib/queries/listings';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com';

  const publishedListings = await db.query.listings.findMany({
    where: eq(listings.status, 'published'),
    columns: {
      slug: true,
      updatedAt: true,
    },
  });

  const toolRoutes = publishedListings.map((listing) => ({
    url: `${baseUrl}/tools/${listing.slug}`,
    lastModified: listing.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const distinctCategories = await getDistinctCategories();
  const categoryRoutes = distinctCategories.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const distinctAlternatives = await getDistinctAlternatives();
  const alternativeRoutes = distinctAlternatives.map((alt) => ({
    url: `${baseUrl}/alternative/${encodeURIComponent(alt.toLowerCase().replace(/\\s+/g, '-'))}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/browse`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...categoryRoutes,
    ...alternativeRoutes,
    ...toolRoutes,
  ];
}
