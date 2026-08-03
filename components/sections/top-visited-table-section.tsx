import Link from 'next/link';
import { ArrowRight, BarChart3 } from 'lucide-react';
import { getTopVisitedListings } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { Container } from '@/components/ui/container';

export async function TopVisitedTableSection() {
  const listings = await getTopVisitedListings();

  if (listings.length === 0) return null;

  return (
    <section className="border-border bg-card/25 border-b py-16 sm:py-24">
      <Container>
        <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <BarChart3 className="h-4 w-4" /> Community signals
            </div>
            <h2 className="text-foreground mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Top visited tools
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
              See what developers are exploring most, with useful context at a
              glance.
            </p>
          </div>
          <Link
            href="/browse"
            className="text-primary hover:bg-primary/10 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl px-3 text-sm font-bold transition-colors sm:self-auto"
          >
            View full directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="text-muted-foreground mb-3 text-xs sm:hidden">
          Swipe horizontally to see every column.
        </p>
        <ListingsDataTable
          data={listings}
          syncToUrl={false}
          enableSorting={false}
          pageSize={10}
        />
      </Container>
    </section>
  );
}
