import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ToolDetailContent } from '@/components/tool-detail-content';
import { FAQSection } from '@/components/sections/faq-section';
import { getToolFaqs } from '@/lib/content/page-faqs';
import { VisitTracker } from '@/components/visit-tracker';
import { getListingBySlug, getRelatedListings } from '@/lib/queries/listings';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getListingBySlug(slug);

  if (!tool) return {};

  const primaryAlternative = tool.alternatives[0]?.name;
  const title =
    tool.metaTitle ||
    (primaryAlternative
      ? `${tool.name} — Free Open Source Alternative to ${primaryAlternative}`
      : `${tool.name} — Free ${tool.category} Tool`);

  const description =
    tool.metaDescription ||
    `${tool.tagline}. Explore features, installation, and use cases on TiloBox.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://www.tilobox.com/tools/${tool.slug}`,
      siteName: 'TiloBox',
      images: [
        {
          url: tool.imageUrl ?? 'https://tilobox.com/og-default.png',
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: { canonical: `https://www.tilobox.com/tools/${tool.slug}` },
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
  const toolFaqs = getToolFaqs(tool);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    description: tool.metaDescription || tool.tagline,
    applicationCategory: tool.schemaCategory ?? 'DeveloperApplication',
    operatingSystem: 'Windows, macOS, Linux, Web', // Can be refined later based on actual tool data
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
    url: `https://www.tilobox.com/tools/${tool.slug}`,
    ...(tool.imageUrl ? { image: tool.imageUrl } : {}),
  };

  return (
    <>
      <VisitTracker slug={tool.slug} />
      <ToolDetailContent tool={tool} relatedTools={relatedTools} />
      <FAQSection faqs={toolFaqs} title={`${tool.name} FAQs`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
