import { db } from '@/db';
import { listings } from '@/db/schema';
import { desc, count, eq } from 'drizzle-orm';
import Link from 'next/link';

export const metadata = {
  title: 'Admin Dashboard — TiloBox',
};

export default async function AdminDashboardPage() {
  // Fetch stats
  const [totalResult] = await db.select({ value: count() }).from(listings);
  const totalListings = totalResult.value;

  const [publishedResult] = await db
    .select({ value: count() })
    .from(listings)
    .where(eq(listings.status, 'published'));
  const publishedListings = publishedResult.value;

  const draftListings = totalListings - publishedListings;

  // Fetch recently added
  const recentListings = await db.query.listings.findMany({
    orderBy: [desc(listings.createdAt)],
    limit: 5,
  });

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-[var(--text-primary)]">
        Dashboard Overview
      </h1>

      <div className="mb-8 grid gap-6 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6">
          <h3 className="text-sm font-medium text-[var(--text-secondary)]">
            Total Listings
          </h3>
          <p className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
            {totalListings}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6">
          <h3 className="text-sm font-medium text-[var(--text-secondary)]">
            Published
          </h3>
          <p className="mt-2 text-3xl font-bold text-green-500">
            {publishedListings}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6">
          <h3 className="text-sm font-medium text-[var(--text-secondary)]">
            Drafts
          </h3>
          <p className="mt-2 text-3xl font-bold text-yellow-500">
            {draftListings}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Recently Added
          </h2>
          <Link
            href="/admin/listings"
            className="text-sm text-[var(--accent)] hover:underline"
          >
            View all
          </Link>
        </div>

        {recentListings.length === 0 ? (
          <p className="text-[var(--text-secondary)]">No listings found.</p>
        ) : (
          <div className="space-y-4">
            {recentListings.map((listing) => (
              <div
                key={listing.id}
                className="flex items-center justify-between rounded-md border border-[var(--border-primary)] p-4"
              >
                <div>
                  <h4 className="font-medium text-[var(--text-primary)]">
                    {listing.name}
                  </h4>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {listing.category} • {listing.status}
                  </p>
                </div>
                <div className="text-sm text-[var(--text-secondary)]">
                  {new Date(listing.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
