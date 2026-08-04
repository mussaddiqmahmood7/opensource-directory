import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolCard } from '@/components/tool-card';
import {
  getDistinctAlternatives,
  getListingsByAlternative,
} from '@/lib/queries/listings';
import { Container } from '@/components/ui/container';

// Revalidate this page in the background every hour if no tag invalidation hits it
export const revalidate = 3600;

function formatSlugToName(slug: string) {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function generateStaticParams() {
  const alternatives = await getDistinctAlternatives();
  return alternatives.map((alt) => ({
    slug: encodeURIComponent(alt.toLowerCase().replace(/\s+/g, '-')),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const originalName = formatSlugToName(slug);

  const title = `Best Free & Open Source Alternatives to ${originalName}`;
  const description = `Find the best free, self-hosted, and open-source alternatives to ${originalName}. Explore features, pricing, and comparisons on TiloBox.`;
  const url = `https://www.tilobox.com/alternative/${slug}`;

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

export default async function AlternativePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const originalName = formatSlugToName(slug);
  const listings = await getListingsByAlternative(slug);

  if (!listings || listings.length === 0) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Alternatives to ${originalName}`,
    description: `A collection of free and open-source alternatives to ${originalName}.`,
    url: `https://www.tilobox.com/alternative/${slug}`,
    numberOfItems: listings.length,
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
          Best <span className="text-primary">{originalName}</span> Alternatives
        </h1>
        <p className="text-muted-foreground mt-4 text-lg">
          Tired of paying for {originalName}? Explore these free, open-source,
          and self-hosted replacements.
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
