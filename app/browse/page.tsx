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
import { BrowseFaqSection } from '@/components/sections/browse-faq-section';
import { getFaqsByPlacements } from '@/lib/queries/faqs';

const ensureArray = (val: string | string[] | undefined): string[] => {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const categories = ensureArray(params.categories);

  let title = 'Browse Free & Open Source Tools Directory';
  if (q) title = `Free & Open Source Tools matching "${q}"`;
  else if (categories.length > 0)
    title = `Best Free & Open Source ${categories.join(', ')} Tools`;

  const description =
    'Browse our curated directory of free and open-source software, self-hosted applications, and privacy-respecting alternatives to paid SaaS.';

  const licenses = ensureArray(params.licenses);
  const stars = ensureArray(params.stars);
  const hasFilters =
    Boolean(q) ||
    categories.length > 0 ||
    licenses.length > 0 ||
    stars.length > 0 ||
    Boolean(params.sort) ||
    Boolean(params.order);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: 'https://www.tilobox.com/browse',
      siteName: 'TiloBox',
    },
    alternates: {
      canonical: 'https://www.tilobox.com/browse',
    },
    ...(hasFilters && { robots: { index: false, follow: true } }),
  };
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const categories = ensureArray(params.categories);
  const licenses = ensureArray(params.licenses);
  const stars = ensureArray(params.stars);
  const alternatives = ensureArray(params.alternatives);

  const view = params.view === 'grid' ? 'grid' : 'table';
  const requestedPage =
    typeof params.page === 'string' ? parseInt(params.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof params.sort === 'string' ? params.sort : 'createdAt';
  const sortOrder = params.order === 'asc' ? 'asc' : 'desc';

  const limit = 12;
  const offset = (Math.max(1, page) - 1) * limit;

  const [stats, { data: listings, total }, preloadedFaqs] = await Promise.all([
    getBrowseStats(),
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
    }),
    getFaqsByPlacements([
      'browse',
      'category',
      'alternative',
      'license',
      'popularity',
    ]),
  ]);

  const totalPages = Math.ceil(total / limit);
  if (page > totalPages && total > 0) {
    notFound();
  }

  let subtitle: React.ReactNode =
    'Explore all free and open-source alternatives.';
  if (q) {
    subtitle = (
      <>
        Showing results for{' '}
        <span className="text-primary font-semibold">&quot;{q}&quot;</span>
      </>
    );
  } else {
    const allFilters = [...alternatives, ...categories, ...licenses, ...stars];
    if (allFilters.length > 0) {
      if (allFilters.length <= 3) {
        subtitle = (
          <>
            Showing{' '}
            {allFilters.map((f, i) => (
              <span key={f}>
                {i > 0 && i === allFilters.length - 1
                  ? ' and '
                  : i > 0
                    ? ', '
                    : ''}
                <span className="text-primary font-semibold">{f}</span>
              </span>
            ))}{' '}
            tools
          </>
        );
      } else {
        subtitle = (
          <>
            Showing{' '}
            {allFilters.slice(0, 3).map((f, i) => (
              <span key={f}>
                {i > 0 && ', '}
                <span className="text-primary font-semibold">{f}</span>
              </span>
            ))}{' '}
            and{' '}
            <span className="text-foreground font-semibold">
              {allFilters.length - 3} more
            </span>
          </>
        );
      }
    }
  }

  const hasActiveFilters =
    Boolean(q) ||
    categories.length > 0 ||
    licenses.length > 0 ||
    stars.length > 0 ||
    alternatives.length > 0;

  return (
    <Container className="py-6 sm:py-10">
      <div className="mb-5 grid grid-cols-[minmax(0,1fr)] gap-4 sm:mb-7 md:grid-cols-[1fr_minmax(20rem,28rem)] md:items-end md:gap-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2 sm:gap-4">
            <h1 className="text-foreground text-[20px] leading-tight font-black tracking-tight whitespace-nowrap min-[360px]:text-[1.35rem] sm:text-4xl">
              Browse Directory
            </h1>
            {hasActiveFilters && (
              <span
                className="border-border bg-card text-muted-foreground hidden min-w-7 items-center justify-center rounded-sm border px-1.5 py-1 text-[0.65rem] font-bold min-[360px]:inline-flex sm:hidden"
                aria-label={`${total} ${total === 1 ? 'result' : 'results'}`}
                title={`${total} ${total === 1 ? 'result' : 'results'}`}
              >
                {total}
              </span>
            )}
          </div>
          <div className="mt-3 hidden flex-wrap items-center gap-3 sm:flex">
            <p className="text-muted-foreground">{subtitle}</p>
            {hasActiveFilters && (
              <span className="border-border bg-card text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-bold">
                {total} {total === 1 ? 'result' : 'results'}
              </span>
            )}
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

      <div className="mt-12 md:mt-20">
        <BrowseFaqSection preloadedFaqs={preloadedFaqs} />
      </div>
    </Container>
  );
}
