import type { Metadata } from 'next';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import { getListingsTableData } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { ViewToggle } from '@/components/view-toggle';
import { PaginationControls } from '@/components/pagination-controls';
import { Container } from '@/components/ui/container';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const category = typeof params.category === 'string' ? params.category : '';

  let title = 'Browse Tools | TiloBox';
  if (q) title = `Search: ${q} | TiloBox`;
  else if (category) title = `${category} Tools | TiloBox`;

  return { title };
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const category = typeof params.category === 'string' ? params.category : '';
  const view = typeof params.view === 'string' ? params.view : 'table';
  const page = typeof params.page === 'string' ? parseInt(params.page, 10) : 1;
  const sortBy = typeof params.sort === 'string' ? params.sort : 'createdAt';
  const sortOrder =
    typeof params.order === 'string'
      ? (params.order as 'asc' | 'desc')
      : 'desc';

  const limit = 20;
  const offset = (Math.max(1, page) - 1) * limit;

  const { data: listings, total } = await getListingsTableData({
    q,
    category,
    sortBy,
    sortOrder,
    limit,
    offset,
  });

  return (
    <Container className="py-12">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <h1 className="text-foreground text-3xl font-bold tracking-tight">
              Browse Directory
            </h1>
            <ViewToggle defaultView="table" />
          </div>
          <p className="text-muted-foreground mt-2">
            {q
              ? `Showing results for "${q}"`
              : category
                ? `Showing ${category} tools`
                : 'Explore all free and open-source alternatives.'}
          </p>
        </div>
        <div className="w-full md:max-w-md">
          <SearchBar defaultValue={q} />
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="border-border bg-card rounded-xl border p-12 text-center">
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
