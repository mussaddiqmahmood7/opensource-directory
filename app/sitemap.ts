import { MetadataRoute } from 'next';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://tilobox.com';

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

  const categoryRoutes = ['open-source', 'free-saas', 'ai-models'].map(
    (cat) => ({
      url: `${baseUrl}/category/${cat}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })
  );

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
    ...categoryRoutes,
    ...toolRoutes,
  ];
}
