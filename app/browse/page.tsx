import type { Metadata } from 'next';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import { getListingsTableData } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { ViewToggle } from '@/components/view-toggle';
import { PaginationControls } from '@/components/pagination-controls';
import { Container } from '@/components/ui/container';
import { getBrowseStats } from '@/lib/queries/stats';
import { BrowseFilters } from '@/components/browse-filters';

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
  const q = typeof params.q === 'string' ? params.q : '';
  const categories = ensureArray(params.categories);

  let title = 'Browse Tools';
  if (q) title = `Search: ${q}`;
  else if (categories.length > 0) title = `${categories.join(', ')} Tools`;

  return { title };
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const categories = ensureArray(params.categories);
  const licenses = ensureArray(params.licenses);
  const stars = ensureArray(params.stars);

  const view = params.view === 'grid' ? 'grid' : 'table';
  const requestedPage =
    typeof params.page === 'string' ? parseInt(params.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof params.sort === 'string' ? params.sort : 'createdAt';
  const sortOrder = params.order === 'asc' ? 'asc' : 'desc';

  const limit = 12;
  const offset = (Math.max(1, page) - 1) * limit;

  const [stats, { data: listings, total }] = await Promise.all([
    getBrowseStats(),
    getListingsTableData({
      q,
      categories,
      licenses,
      stars,
      sortBy,
      sortOrder,
      limit,
      offset,
    }),
  ]);

  let subtitle = 'Explore all free and open-source alternatives.';
  if (q) {
    subtitle = `Showing results for "${q}"`;
  } else if (categories.length > 0) {
    subtitle = `Showing ${categories.join(', ')} tools`;
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-9 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-4 md:justify-start">
            <h1 className="text-foreground text-3xl font-black tracking-tight sm:text-4xl">
              Browse Directory
            </h1>
            <ViewToggle defaultView="table" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-muted-foreground">{subtitle}</p>
            <span className="border-border bg-card text-muted-foreground rounded-full border px-2.5 py-1 text-xs font-bold">
              {total} {total === 1 ? 'result' : 'results'}
            </span>
          </div>
        </div>
        <div className="w-full md:max-w-md">
          <SearchBar defaultValue={q} />
        </div>
      </div>

      <BrowseFilters stats={stats} />

      {listings.length === 0 ? (
        <div className="border-border bg-card rounded-3xl border p-8 text-center sm:p-12">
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
          <PaginationControls totalItems={total} pageSize={limit} />
        </>
      )}
    </Container>
  );
}
