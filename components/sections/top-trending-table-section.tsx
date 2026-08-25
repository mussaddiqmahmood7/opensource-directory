import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import { getTrendingListings } from '@/lib/queries/trending';
import { ListingsDataTable } from '@/components/listing-columns';
import { Container } from '@/components/ui/container';

export async function TopTrendingTableSection() {
  const listings = await getTrendingListings(10);

  return (
    <section className="section-alt border-border border-b py-14 sm:py-20">
      <Container>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <Flame className="h-4 w-4" /> Trending signals
            </div>
            <h2 className="text-foreground mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Top 10 trending tools
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
              Discover the fastest-growing open-source software and tools
              gaining momentum right now.
            </p>
          </div>
          <Link
            href="/browse"
            className="text-primary hover:bg-primary/10 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl px-3 text-sm font-bold transition-colors sm:self-auto"
          >
            View full directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {listings.length > 0 ? (
          <ListingsDataTable
            data={listings}
            syncToUrl={false}
            enableSorting={false}
            pageSize={10}
          />
        ) : (
          <p className="text-muted-foreground rounded-xl border p-5 text-sm">
            Trending tools will appear here as repository metrics update.
          </p>
        )}
      </Container>
    </section>
  );
}
