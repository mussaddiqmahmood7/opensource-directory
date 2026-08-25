import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import {
  getAlternativeBySlug,
  getListingsTableData,
} from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { PaginationControls } from '@/components/pagination-controls';
import { Container } from '@/components/ui/container';
import { getBrowseStats } from '@/lib/queries/stats';
import { BrowseFilters } from '@/components/browse-filters';
import { FAQSection } from '@/components/sections/faq-section';
import { getAlternativeFaqs } from '@/lib/content/page-faqs';
import {
  collectionRobots,
  MIN_INDEXABLE_COLLECTION_ITEMS,
} from '@/lib/seo/collection-indexing';

// Revalidate this page in the background every hour if no tag invalidation hits it
export const revalidate = 3600;

const ensureArray = (val: string | string[] | undefined): string[] => {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
};

export async function generateStaticParams() {
  const stats = await getBrowseStats();
  return stats.alternatives
    .filter((alt) => alt.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((alt) => ({
      slug: alt.slug,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [alternative, stats] = await Promise.all([
    getAlternativeBySlug(slug),
    getBrowseStats(),
  ]);
  if (!alternative) return {};
  const originalName = alternative.name;

  const count =
    stats.alternatives.find((item) => item.slug === slug)?.count ?? 0;

  if (count < MIN_INDEXABLE_COLLECTION_ITEMS) {
    return {
      title: 'Alternative Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title = `Best Free & Open Source ${originalName} Alternatives`;
  const description = `Looking for free, self-hosted, and open-source alternatives to ${originalName}? Explore verified open-source replacements, features, and GitHub repos on TiloBox.`;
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
    robots: collectionRobots(count),
  };
}

export default async function AlternativePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const [alternative, stats] = await Promise.all([
    getAlternativeBySlug(slug),
    getBrowseStats(),
  ]);

  if (!alternative) {
    notFound();
  }

  const count =
    stats.alternatives.find((item) => item.slug === slug)?.count ?? 0;

  if (count < MIN_INDEXABLE_COLLECTION_ITEMS) {
    notFound();
  }
  const originalName = alternative.name;

  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const categories = ensureArray(sp.categories);
  const licenses = ensureArray(sp.licenses);
  const stars = ensureArray(sp.stars);
  const alternatives = ensureArray(sp.alternatives);

  const view = sp.view === 'grid' ? 'grid' : 'table';
  const requestedPage = typeof sp.page === 'string' ? parseInt(sp.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof sp.sort === 'string' ? sp.sort : 'starsCount';
  const sortOrder = sp.order === 'asc' ? 'asc' : 'desc';

  const limit = 12;
  const offset = (Math.max(1, page) - 1) * limit;

  const [{ data: listings, total }, alternativeFaqs] = await Promise.all([
    getListingsTableData({
      q,
      categories,
      licenses,
      stars,
      alternatives,
      sortBy,
      sortOrder,
      limit,
      offset,
      alternativeSlug: slug,
    }),
    Promise.resolve(getAlternativeFaqs(originalName)),
  ]);

  const totalPages = Math.ceil(total / limit);
  if (page > totalPages && total > 0) {
    notFound();
  }

  let subtitle: React.ReactNode = `Tired of paying for ${originalName}? Explore these free, open-source, and self-hosted replacements.`;
  if (q) {
    subtitle = (
      <>
        Showing results for{' '}
        <span className="text-primary font-semibold">&quot;{q}&quot;</span>
      </>
    );
  } else if (categories.length > 0) {
    subtitle = (
      <>
        Showing{' '}
        {categories.map((c, i) => (
          <span key={c}>
            {i > 0 && ', '}
            <span className="text-primary font-semibold">{c}</span>
          </span>
        ))}{' '}
        tools
      </>
    );
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Free & Open Source Alternatives to ${originalName}`,
    description: `A collection of free, self-hosted, and open-source alternatives to ${originalName}.`,
    url: `https://www.tilobox.com/alternative/${slug}`,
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
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)] gap-4 sm:mb-7 md:grid-cols-[1fr_minmax(20rem,28rem)] md:items-end md:gap-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 sm:gap-4">
            <h1 className="text-foreground text-[20px] leading-tight font-black tracking-tight whitespace-nowrap min-[360px]:text-[1.35rem] sm:text-4xl">
              Best Free &amp; Open Source Alternatives to{' '}
              <span className="text-primary">{originalName}</span>
            </h1>
            <span
              className="border-border bg-card text-muted-foreground hidden min-w-7 items-center justify-center rounded-sm border px-1.5 py-1 text-[0.65rem] font-bold min-[360px]:inline-flex sm:hidden"
              aria-label={`${total} ${total === 1 ? 'result' : 'results'}`}
              title={`${total} ${total === 1 ? 'result' : 'results'}`}
            >
              {total}
            </span>
          </div>
          <div className="mt-3 hidden flex-wrap items-center gap-3 sm:flex">
            <p className="text-muted-foreground">{subtitle}</p>
            <span className="border-border bg-card text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-bold">
              {total} {total === 1 ? 'result' : 'results'}
            </span>
          </div>
        </div>
        <div className="w-full">
          <SearchBar defaultValue={q} />
        </div>
      </div>

      <BrowseFilters stats={stats} />

      {listings.length === 0 ? (
        <div className="border-border bg-card rounded-lg border p-8 text-center sm:p-12">
          <h2 className="text-foreground text-xl font-semibold">
            No results found
          </h2>
          <p className="text-muted-foreground mt-2">
            Try adjusting your search query or filters.
          </p>
        </div>
      ) : view === 'table' ? (
        <ListingsDataTable
          data={listings}
          totalItems={total}
          pageSize={limit}
          syncToUrl={true}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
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
          <PaginationControls totalItems={total} pageSize={limit} />
        </>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mt-12 md:mt-20">
        <FAQSection
          faqs={alternativeFaqs}
          title={`Alternatives to ${originalName} FAQs`}
        />
      </div>
    </Container>
  );
}
