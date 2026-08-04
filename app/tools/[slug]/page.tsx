import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ToolDetailContent } from '@/components/tool-detail-content';
import { getListingBySlug, getRelatedListings } from '@/lib/queries/listings';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getListingBySlug(slug);

  if (!tool) return {};

  const title = tool.alternativeTo
    ? `${tool.name} — Free Open Source Alternative to ${tool.alternativeTo}`
    : `${tool.name} — Free ${tool.category} Tool`;
  const description = `${tool.tagline}. Explore features, installation, and use cases on TiloBox.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://tilobox.com/tools/${tool.slug}`,
      siteName: 'TiloBox',
      images: [
        {
          url: tool.imageUrl ?? 'https://tilobox.com/og-default.png',
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: { canonical: `https://tilobox.com/tools/${tool.slug}` },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = await getListingBySlug(slug);

  if (!tool) notFound();

  const relatedTools = await getRelatedListings(slug, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    operatingSystem: 'Web, Windows, macOS, Linux',
    applicationCategory: tool.schemaCategory ?? 'DeveloperApplication',
    offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
  };

  return (
    <>
      <ToolDetailContent tool={tool} relatedTools={relatedTools} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
