import { db } from '@/db';
import { listings } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { ListingActions } from './listing-actions';

export const metadata = {
  title: 'Manage Listings — Admin',
};

export default async function AdminListingsPage() {
  const allListings = await db.query.listings.findMany({
    orderBy: [desc(listings.createdAt)],
  });

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-[var(--text-primary)]">
        Manage Listings
      </h1>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] shadow-sm">
        <table className="w-full text-left text-sm text-[var(--text-secondary)]">
          <thead className="bg-[var(--bg-primary)] text-xs text-[var(--text-primary)] uppercase">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Stars</th>
              <th className="px-6 py-4">Created</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allListings.map((listing) => (
              <tr
                key={listing.id}
                className="border-b border-[var(--border-primary)] last:border-0 hover:bg-[var(--bg-primary)]"
              >
                <td className="px-6 py-4 font-medium text-[var(--text-primary)]">
                  {listing.name}
                  {listing.isFeatured && (
                    <span className="ml-2 rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
                      Featured
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">{listing.category}</td>
                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      listing.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {listing.status}
                  </span>
                </td>
                <td className="px-6 py-4">{listing.starsCount}</td>
                <td className="px-6 py-4">
                  {new Date(listing.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end">
                    <ListingActions id={listing.id} status={listing.status} />
                  </div>
                </td>
              </tr>
            ))}
            {allListings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center">
                  No listings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
