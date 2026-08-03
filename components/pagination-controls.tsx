'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function PaginationControls({
  totalItems,
  pageSize,
}: {
  totalItems: number;
  pageSize: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlPage = Number(searchParams.get('page')) || 1;
  const pageCount = Math.ceil(totalItems / pageSize) || 1;

  if (totalItems <= pageSize) return null;

  return (
    <div className="mt-6 flex items-center justify-end space-x-4 py-4">
      <div className="text-muted-foreground text-sm">
        Page {urlPage} of {pageCount}
      </div>
      <div className="flex space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            params.set('page', String(urlPage - 1));
            router.push(`?${params.toString()}`, { scroll: false });
          }}
          disabled={urlPage <= 1}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const params = new URLSearchParams(searchParams.toString());
            params.set('page', String(urlPage + 1));
            router.push(`?${params.toString()}`, { scroll: false });
          }}
          disabled={urlPage >= pageCount}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
