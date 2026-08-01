import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { EditForm } from './edit-form';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Edit Listing — Admin',
};

export default async function AdminEditListingPage({
  params,
}: {
  params: { id: string };
}) {
  const listing = await db.query.listings.findFirst({
    where: eq(listings.id, params.id),
  });

  if (!listing) {
    notFound();
  }

  return (
    <div>
      <div className="mb-6 flex items-center space-x-4">
        <Link
          href="/admin/listings"
          className="flex items-center text-sm text-[var(--text-secondary)] hover:text-[var(--accent)]"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Listings
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">
          Edit Listing: {listing.name}
        </h1>
        <p className="mt-2 text-[var(--text-secondary)]">
          Modify the listing details below.
        </p>
      </div>

      <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6 shadow-sm">
        <EditForm listing={listing} />
      </div>
    </div>
  );
}
