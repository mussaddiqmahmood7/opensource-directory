import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolCard } from '@/components/tool-card';
import {
  getListingsTableData,
  getDistinctCategories,
  getCategoryBySlug,
} from '@/lib/queries/listings';
import { Container } from '@/components/ui/container';

// Revalidate this page in the background every hour if no tag invalidation hits it
export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getDistinctCategories();
  return categories.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    return { title: 'Category Not Found' };
  }

  const title = `Top ${category.name} Tools`;
  const description = `Explore the best free and open-source ${category.name} tools and alternatives.`;
  const url = `https://www.tilobox.com/category/${categorySlug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: 'TiloBox',
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  // Fetch top tools for this category statically
  const { data: listings, total } = await getListingsTableData({
    categories: [category.name],
    limit: 60, // Arbitrary large limit for the static SEO page
    sortBy: 'visitCount',
    sortOrder: 'desc',
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Top ${category.name} Tools`,
    description: `A collection of the best free and open-source ${category.name} tools.`,
    url: `https://www.tilobox.com/category/${categorySlug}`,
    numberOfItems: total,
    itemListElement: listings.map((tool, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: tool.name,
        url: `https://www.tilobox.com/tools/${tool.slug}`,
      },
    })),
  };

  return (
    <Container className="py-6 sm:py-10">
      <div className="mb-8">
        <h1 className="text-foreground text-3xl leading-tight font-black tracking-tight sm:text-4xl md:text-5xl">
          Top {category.name} Tools
        </h1>
        <p className="text-muted-foreground mt-4 text-lg">
          Explore the best free and open-source {category.name} tools and
          alternatives.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((tool) => (
          <ToolCard
            key={tool.slug}
            slug={tool.slug}
            name={tool.name}
            tagline={tool.tagline}
            category={tool.category}
            imageUrl={tool.imageUrl}
            starsCount={tool.starsCount}
            tags={tool.tags}
          />
        ))}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Container>
  );
}
