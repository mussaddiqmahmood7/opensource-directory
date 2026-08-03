import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ToolCard } from '@/components/tool-card';
import { Container } from '@/components/ui/container';
import { getListingsByCategory } from '@/lib/queries/listings';

const CATEGORY_MAP: Record<string, string> = {
  'open-source': 'Open Source',
  'free-saas': 'Free SaaS',
  'ai-models': 'AI Models',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categoryName = CATEGORY_MAP[slug];

  if (!categoryName) return {};

  return {
    title: `${categoryName} Tools | TiloBox`,
    description: `Browse the best free and open-source ${categoryName} tools, alternatives, and utilities on TiloBox.`,
    alternates: {
      canonical: `https://tilobox.com/category/${slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categoryName = CATEGORY_MAP[slug];

  if (!categoryName) {
    notFound();
  }

  const listings = await getListingsByCategory(categoryName, 100);

  return (
    <Container className="py-12">
      <div className="mb-10">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">
          {categoryName} Tools
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Browse all free and open-source {categoryName.toLowerCase()} available
          on TiloBox.
        </p>
      </div>

      {listings.length === 0 ? (
        <div className="border-border bg-card rounded-xl border p-12 text-center">
          <h2 className="text-foreground text-xl font-semibold">
            No tools found
          </h2>
          <p className="text-muted-foreground mt-2">
            We haven&apos;t added any tools to this category yet. Check back
            soon!
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      )}
    </Container>
  );
}
