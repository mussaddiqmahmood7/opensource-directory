'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { ListingTableItem } from '@/components/listing-columns';
import { ListingActions } from './listing-actions';

type AdminListingItem = ListingTableItem & {
  status: string;
  isFeatured: boolean | null;
};

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') return <ArrowUp className="size-3.5" />;
  if (direction === 'desc') return <ArrowDown className="size-3.5" />;
  return <ArrowUpDown className="size-3.5 opacity-55" />;
}

export const adminListingColumns: ColumnDef<AdminListingItem>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Name</div>;
      const direction = column.getIsSorted();
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(direction === 'asc')}
          className={`hover:text-primary -ml-2 h-8 gap-1 px-2 text-xs font-semibold hover:bg-transparent ${
            direction ? 'text-primary' : ''
          }`}
        >
          Name
          <SortIcon direction={direction} />
        </Button>
      );
    },
    cell: ({ row }) => {
      const listing = row.original;
      return (
        <div className="flex max-w-60 min-w-0 flex-col py-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/listings/${listing.id}`}
              className="text-primary truncate text-sm leading-5 font-semibold hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {listing.name}
            </Link>
            {listing.isFeatured && (
              <span className="rounded bg-yellow-100 px-1.5 py-0.5 text-[0.6rem] font-bold tracking-wider text-yellow-800 uppercase">
                Featured
              </span>
            )}
          </div>
          <span className="text-muted-foreground mt-0.5 hidden truncate text-xs leading-4 sm:block">
            {listing.tagline}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    header: () => <div className="font-semibold">Category</div>,
    cell: ({ row }) => (
      <div className="min-w-0 text-xs">
        <span className="bg-primary/10 text-primary inline-flex max-w-full items-center truncate rounded-sm px-2 py-0.5 text-[0.625rem] leading-4 font-semibold whitespace-nowrap">
          {row.getValue('category') || '—'}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: () => <div className="font-semibold">Status</div>,
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      return (
        <span
          className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider uppercase ${
            status === 'published'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
          }`}
        >
          {status}
        </span>
      );
    },
  },
  {
    accessorKey: 'starsCount',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Stars</div>;
      const direction = column.getIsSorted();
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(direction === 'asc')}
          className={`hover:text-primary -ml-2 h-8 gap-1 px-2 text-xs font-semibold hover:bg-transparent ${
            direction ? 'text-primary' : ''
          }`}
        >
          Stars
          <SortIcon direction={direction} />
        </Button>
      );
    },
    cell: ({ row }) => {
      const stars = row.getValue('starsCount') as number | null;
      return (
        <div className="text-xs font-medium whitespace-nowrap">
          {stars?.toLocaleString() || 0}
        </div>
      );
    },
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Created</div>;
      const direction = column.getIsSorted();
      return (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(direction === 'asc')}
          className={`hover:text-primary -ml-2 h-8 gap-1 px-2 text-xs font-semibold hover:bg-transparent ${
            direction ? 'text-primary' : ''
          }`}
        >
          Created
          <SortIcon direction={direction} />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue('createdAt') as Date;
      return (
        <div className="text-muted-foreground text-xs whitespace-nowrap">
          {new Date(date).toLocaleDateString()}
        </div>
      );
    },
  },
  {
    id: 'actions',
    header: () => <div className="text-right font-semibold">Actions</div>,
    cell: ({ row }) => (
      <div
        className="flex justify-end pr-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <ListingActions
          id={row.original.id}
          status={row.original.status as any}
        />
      </div>
    ),
  },
];

export function AdminListingsDataTable({
  data,
  totalItems,
  pageSize,
}: {
  data: AdminListingItem[];
  totalItems: number;
  pageSize: number;
}) {
  const router = useRouter();
  return (
    <DataTable
      columns={adminListingColumns}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data={data as any}
      totalItems={totalItems}
      pageSize={pageSize}
      syncToUrl={true}
      enableSorting={true}
      compact
      onRowClick={(row) => router.push(`/admin/listings/${row.id}`)}
    />
  );
}
