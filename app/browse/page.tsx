import type { Metadata } from 'next';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import {
  getPublishedListings,
  searchListings,
  getListingsByCategory,
} from '@/lib/queries/listings';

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

  // Basic filtering strategy
  let listings = [];
  if (q) {
    listings = await searchListings(q, 100);
    // Client-side filter by category if both are provided (since our search query doesn't handle both)
    if (category) {
      listings = listings.filter((l) => l.category === category);
    }
  } else if (category) {
    listings = await getListingsByCategory(category, 100);
  } else {
    listings = await getPublishedListings(100);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex-1">
          <h1 className="text-foreground text-3xl font-bold tracking-tight">
            Browse Directory
          </h1>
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
    </div>
  );
}
