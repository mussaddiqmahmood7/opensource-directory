import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SearchBar } from '@/components/search-bar';
import { ToolCard } from '@/components/tool-card';
import {
  getListingsTableData,
  getDistinctCategories,
  getCategoryBySlug,
} from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { PaginationControls } from '@/components/pagination-controls';
import { Container } from '@/components/ui/container';
import { getBrowseStats } from '@/lib/queries/stats';
import { BrowseFilters } from '@/components/browse-filters';
import { FAQSection } from '@/components/sections/faq-section';
import { getCategoryFaqs } from '@/lib/content/page-faqs';
import { collectionRobots } from '@/lib/seo/collection-indexing';

// Revalidate this page in the background every hour if no tag invalidation hits it
export const revalidate = 3600;

const ensureArray = (val: string | string[] | undefined): string[] => {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
};

export async function generateStaticParams() {
  const categories = await getDistinctCategories();
  return categories.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const [category, stats] = await Promise.all([
    getCategoryBySlug(categorySlug),
    getBrowseStats(),
  ]);

  if (!category) {
    return { title: 'Category Not Found' };
  }

  const title = `Top ${category.name} Tools`;
  const description = `Explore the best free and open-source ${category.name} tools and alternatives.`;
  const url = `https://www.tilobox.com/category/${categorySlug}`;
  const count =
    stats.categories.find((item) => item.slug === categorySlug)?.count ?? 0;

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

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category: categorySlug } = await params;
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const urlCategories = ensureArray(sp.categories);

  const categories = Array.from(new Set([...urlCategories, category.name]));
  const licenses = ensureArray(sp.licenses);
  const stars = ensureArray(sp.stars);
  const alternatives = ensureArray(sp.alternatives);

  const view = sp.view === 'grid' ? 'grid' : 'table';
  const requestedPage = typeof sp.page === 'string' ? parseInt(sp.page, 10) : 1;
  const page =
    Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const sortBy = typeof sp.sort === 'string' ? sp.sort : 'visitCount';
  const sortOrder = sp.order === 'asc' ? 'asc' : 'desc';

  const limit = 12;
  const offset = (Math.max(1, page) - 1) * limit;

  const [stats, { data: listings, total }, categoryFaqs] = await Promise.all([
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
    Promise.resolve(getCategoryFaqs(category.name)),
  ]);

  const totalPages = Math.ceil(total / limit);
  if (page > totalPages && total > 0) {
    notFound();
  }

  let subtitle: React.ReactNode = `Explore the best free and open-source ${category.name} tools and alternatives.`;
  if (q) {
    subtitle = (
      <>
        Showing results for{' '}
        <span className="text-primary font-semibold">&quot;{q}&quot;</span>
      </>
    );
  } else if (categories.length > 1) {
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
    name: `Top ${category.name} Tools`,
    description: `A collection of the best free and open-source ${category.name} tools.`,
    url: `https://www.tilobox.com/category/${categorySlug}`,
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
              Top <span className="text-primary">{category.name}</span> Tools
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
        <FAQSection faqs={categoryFaqs} title={`${category.name} FAQs`} />
      </div>
    </Container>
  );
}
