import Link from 'next/link';
import {
  BarChart3,
  ChevronRight,
  FolderOpen,
  Replace,
  Scale,
  Sparkles,
  Star,
} from 'lucide-react';
import { getBrowseStats, RankedListing } from '@/lib/queries/stats';
import { Container } from '@/components/ui/container';
import { MIN_INDEXABLE_COLLECTION_ITEMS } from '@/lib/seo/collection-indexing';

type DirectoryItem = {
  href: string;
  title: string;
  count: number;
};

function formatCount(value: number) {
  return value >= 1000
    ? `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`
    : value.toLocaleString();
}

function DirectoryGroup({
  title,
  icon,
  items,
  emptyMessage,
  note,
}: {
  title: string;
  icon: React.ReactNode;
  items: DirectoryItem[];
  emptyMessage?: string;
  note?: string;
}) {
  return (
    <div className="border-border bg-card rounded-xl border p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="bg-primary/10 text-primary rounded-lg p-2">
          {icon}
        </span>
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      {note && (
        <p className="bg-muted text-muted-foreground mb-3 rounded-lg px-3 py-2 text-xs leading-5">
          {note}
        </p>
      )}
      {items.length > 0 ? (
        <div className="divide-border divide-y">
          {items.slice(0, 5).map((item) => (
            <Link
              key={`${item.href}-${item.title}`}
              href={item.href}
              className="group hover:text-primary flex min-h-11 items-center gap-3 py-2 text-sm font-semibold transition-colors"
            >
              <span className="min-w-0 flex-1 truncate">{item.title}</span>
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
                {formatCount(item.count)}
              </span>
              <ChevronRight className="text-muted-foreground h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground py-4 text-sm leading-6">
          {emptyMessage}
        </p>
      )}
    </div>
  );
}

function rankedItems(listings: RankedListing[]): DirectoryItem[] {
  return listings.map((listing) => ({
    href: `/tools/${listing.slug}`,
    title: listing.name,
    count: listing.count,
  }));
}

export async function CategoriesSection() {
  const stats = await getBrowseStats();
  const { highlights } = stats;

  const categories = highlights.categories.map((category) => ({
    href:
      category.count >= MIN_INDEXABLE_COLLECTION_ITEMS
        ? `/category/${category.slug}`
        : `/browse?categories=${encodeURIComponent(category.name)}`,
    title: category.name,
    count: category.count,
  }));
  const licenses = highlights.licenses.map((license) => ({
    href:
      license.count >= MIN_INDEXABLE_COLLECTION_ITEMS
        ? `/license/${encodeURIComponent(license.name)}`
        : `/browse?licenses=${encodeURIComponent(license.name)}`,
    title: license.name,
    count: license.count,
  }));
  const alternatives = highlights.alternatives.map((alternative) => ({
    href:
      alternative.count >= MIN_INDEXABLE_COLLECTION_ITEMS
        ? `/alternative/${alternative.slug}`
        : `/browse?alternatives=${encodeURIComponent(alternative.slug)}`,
    title: alternative.name,
    count: alternative.count,
  }));
  const popularity = stats.stars.map((starGroup) => ({
    href:
      starGroup.count >= MIN_INDEXABLE_COLLECTION_ITEMS
        ? `/popularity/${encodeURIComponent(starGroup.name)}`
        : `/browse?stars=${encodeURIComponent(starGroup.name)}`,
    title: starGroup.name,
    count: starGroup.count,
  }));

  return (
    <section className="section-base border-border border-b">
      <Container className="py-16 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
            Browse Directory
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-lg">
            Discover tools by purpose, license, repository popularity, and real
            community interest.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <DirectoryGroup
            title="Top categories"
            icon={<FolderOpen className="h-5 w-5" />}
            items={categories}
          />
          <DirectoryGroup
            title="Top licenses"
            icon={<Scale className="h-5 w-5" />}
            items={licenses}
          />
          <DirectoryGroup
            title="Popular alternatives"
            icon={<Replace className="h-5 w-5" />}
            items={alternatives}
            emptyMessage="Alternative collections will appear as listings are classified."
          />
          <DirectoryGroup
            title="Popularity"
            icon={<Star className="h-5 w-5" />}
            items={popularity}
          />
          <DirectoryGroup
            title="Most visited tools"
            icon={<BarChart3 className="h-5 w-5" />}
            items={rankedItems(highlights.mostVisited)}
            note={
              highlights.hasVisitData
                ? undefined
                : 'Visit tracking is active. Values remain at zero until the first verified visit-stat sync.'
            }
            emptyMessage="No published tools are available yet."
          />
          <DirectoryGroup
            title="Trending repositories"
            icon={<Sparkles className="h-5 w-5" />}
            items={rankedItems(highlights.trending)}
            note={
              highlights.hasTrendData
                ? undefined
                : 'Showing the current repository set while a second GitHub snapshot establishes real star growth.'
            }
            emptyMessage="No GitHub repositories are available yet."
          />
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/browse"
            className="text-primary hover:bg-primary/10 inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors"
          >
            View the full directory <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
