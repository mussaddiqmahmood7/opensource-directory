'use client';

import { useTransition } from 'react';
import {
  publishListing,
  unpublishListing,
  deleteListing,
} from '@/lib/actions/admin-listings';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function ListingActions({ id, status }: { id: string; status: string }) {
  const [isPending, startTransition] = useTransition();

  const handleTogglePublish = () => {
    startTransition(async () => {
      if (status === 'published') {
        await unpublishListing(id);
      } else {
        await publishListing(id);
      }
    });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this listing?')) {
      startTransition(async () => {
        await deleteListing(id);
      });
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Link href={`/admin/listings/${id}`}>
        <Button variant="outline" size="sm">
          Edit
        </Button>
      </Link>

      <Button
        variant="outline"
        size="sm"
        onClick={handleTogglePublish}
        disabled={isPending}
      >
        {status === 'published' ? 'Unpublish' : 'Publish'}
      </Button>

      <Button
        variant="destructive"
        size="sm"
        onClick={handleDelete}
        disabled={isPending}
      >
        Delete
      </Button>
    </div>
  );
}
