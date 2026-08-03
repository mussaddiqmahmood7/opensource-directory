import { getTopVisitedListings } from '@/lib/queries/listings';
import { ListingsDataTable } from '@/components/listing-columns';
import { Container } from '@/components/ui/container';

export async function TopVisitedTableSection() {
  const listings = await getTopVisitedListings();

  if (listings.length === 0) return null;

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mb-6">
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Top Visited Tools
          </h2>
          <p className="text-muted-foreground mt-1">
            The most popular resources checked out by developers recently.
          </p>
        </div>
        <div className="w-full">
          <ListingsDataTable
            data={listings}
            syncToUrl={false}
            enableSorting={false}
            pageSize={10}
          />
        </div>
      </Container>
    </section>
  );
}
