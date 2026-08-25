import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import { getListingsTableData } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { PaginationControls } from '@/components/pagination-controls';
import { Container } from '@/components/ui/container';
import { getBrowseStats } from '@/lib/queries/stats';
import { BrowseFilters } from '@/components/browse-filters';
import { FAQSection } from '@/components/sections/faq-section';
import { getPopularityFaqs } from '@/lib/content/page-faqs';
import {
  collectionRobots,
  MIN_INDEXABLE_COLLECTION_ITEMS,
} from '@/lib/seo/collection-indexing';

// Revalidate this page in the background every hour if no tag invalidation hits it
export const revalidate = 3600;

export async function generateStaticParams() {
  const stats = await getBrowseStats();
  return stats.stars
    .filter((starGroup) => starGroup.count >= MIN_INDEXABLE_COLLECTION_ITEMS)
    .map((starGroup) => ({
      popularity: starGroup.name,
    }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ popularity: string }>;
}): Promise<Metadata> {
  const { popularity: rawPopularity } = await params;
  const popularityName = decodeURIComponent(rawPopularity);
  const stats = await getBrowseStats();

  const count =
    stats.stars.find((item) => item.name === popularityName)?.count ?? 0;

  if (count < MIN_INDEXABLE_COLLECTION_ITEMS) {
    return {
      title: 'Popularity Range Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title = `Top Free & Open Source Tools with ${popularityName} GitHub Stars`;
  const description = `Browse top-rated free and open-source software projects with ${popularityName} GitHub stars on TiloBox. Discover verified developer tools and self-hosted apps.`;
  const url = `https://www.tilobox.com/popularity/${rawPopularity}`;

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

export default async function PopularityPage({
  params,
  searchParams,
}: {
  params: Promise<{ popularity: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { popularity: rawPopularity } = await params;
  const popularityName = decodeURIComponent(rawPopularity);

  const [stats, sp] = await Promise.all([getBrowseStats(), searchParams]);
  const starEntry = stats.stars.find((s) => s.name === popularityName);

  if (!starEntry || starEntry.count < MIN_INDEXABLE_COLLECTION_ITEMS) {
    notFound();
  }

  const view = sp.view === 'grid' ? 'grid' : 'table';
  const requestedPage = typeof sp.page === 'string' ? parseInt(sp.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof sp.sort === 'string' ? sp.sort : 'starsCount';
  const sortOrder = sp.order === 'asc' ? 'asc' : 'desc';

  const limit = 12;
  const offset = (Math.max(1, page) - 1) * limit;

  // Strict Isolation: Only this popularity filter is active
  const { data: listings, total } = await getListingsTableData({
    q: '',
    categories: [],
    licenses: [],
    stars: [popularityName],
    alternatives: [],
    sortBy,
    sortOrder,
    limit,
    offset,
  });

  const totalPages = Math.ceil(total / limit);
  if (page > totalPages && total > 0) {
    notFound();
  }

  const pageFaqs = getPopularityFaqs(popularityName);

  const subtitle: React.ReactNode = `Explore the best free and open-source tools and software with ${popularityName} GitHub stars.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Top Free & Open Source Tools with ${popularityName} Stars`,
    description: `A collection of the best free and open-source tools with ${popularityName} stars.`,
    url: `https://www.tilobox.com/popularity/${rawPopularity}`,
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
              Top Free &amp; Open Source Tools with{' '}
              <span className="text-primary">{popularityName}</span> Stars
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
          <SearchBar defaultValue="" />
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
                additionalCategoriesCount={tool.additionalCategoriesCount}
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
        <FAQSection faqs={pageFaqs} title={`${popularityName} Stars FAQs`} />
      </div>
    </Container>
  );
}
