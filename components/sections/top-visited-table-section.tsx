import Link from 'next/link';
import { ArrowRight, BarChart3 } from 'lucide-react';
import { getTopVisitedListings } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { Container } from '@/components/ui/container';

export async function TopVisitedTableSection() {
  const listings = await getTopVisitedListings(5);
  const hasVisitData = listings.some(
    (listing) => (listing.visitCount ?? 0) > 0
  );

  return (
    <section className="section-alt border-border border-b py-14 sm:py-20">
      <Container>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <BarChart3 className="h-4 w-4" /> Community signals
            </div>
            <h2 className="text-foreground mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Top visited tools
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
              {hasVisitData
                ? 'See what developers are exploring most, with useful context at a glance.'
                : 'Visit tracking is active. These tools remain visible while the first verified visit totals are collected.'}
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
            pageSize={5}
          />
        ) : (
          <p className="text-muted-foreground rounded-xl border p-5 text-sm">
            Published tools will appear here as the directory grows.
          </p>
        )}
      </Container>
    </section>
  );
}
