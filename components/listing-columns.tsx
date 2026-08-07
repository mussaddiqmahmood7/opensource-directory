'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';

export type ListingTableItem = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  category: string;
  additionalCategoriesCount: number;
  license?: string | null;
  alternatives: { name: string; slug: string }[];
  visitCount: number | null;
  starsCount: number | null;
  createdAt: Date;
};

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') return <ArrowUp className="size-3.5" />;
  if (direction === 'desc') return <ArrowDown className="size-3.5" />;
  return <ArrowUpDown className="size-3.5 opacity-55" />;
}

export const listingColumns: ColumnDef<ListingTableItem>[] = [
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
        <div className="flex max-w-60 min-w-0 flex-col">
          <Link
            href={`/tools/${listing.slug}`}
            className="text-primary truncate text-sm leading-5 font-semibold hover:underline"
          >
            {listing.name}
          </Link>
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
    cell: ({ row }) => {
      const additionalCount = row.original.additionalCategoriesCount;
      return (
        <div className="flex min-w-0 items-center gap-1.5 text-xs">
          <span className="bg-primary/10 text-primary inline-flex max-w-full items-center truncate rounded-sm px-2 py-0.5 text-[0.625rem] leading-4 font-semibold whitespace-nowrap">
            {row.getValue('category')}
          </span>
          {additionalCount > 0 && (
            <span className="text-muted-foreground text-[0.65rem] font-bold tracking-wider uppercase">
              +{additionalCount}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'license',
    header: () => <div className="font-semibold">License</div>,
    cell: ({ row }) => (
      <div className="text-muted-foreground text-xs whitespace-nowrap">
        {row.getValue('license') || 'N/A'}
      </div>
    ),
  },
  {
    id: 'alternatives',
    accessorFn: (listing) =>
      listing.alternatives.map((alternative) => alternative.name).join(', '),
    header: () => <div className="font-semibold">Alternatives To</div>,
    cell: ({ row }) => (
      <div className="text-muted-foreground max-w-36 truncate text-xs whitespace-nowrap">
        {row.getValue('alternatives') || '—'}
      </div>
    ),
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
    accessorKey: 'visitCount',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Visits</div>;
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
          Visits
          <SortIcon direction={direction} />
        </Button>
      );
    },
    cell: ({ row }) => {
      const visits = row.getValue('visitCount') as number | null;
      return (
        <div className="text-xs font-medium whitespace-nowrap">
          {visits?.toLocaleString() || 0}
        </div>
      );
    },
  },
];

export function ListingsDataTable({
  data,
  totalItems,
  pageSize,
  syncToUrl,
  enableSorting,
}: {
  data: ListingTableItem[];
  totalItems?: number;
  pageSize?: number;
  syncToUrl?: boolean;
  enableSorting?: boolean;
}) {
  const router = useRouter();
  return (
    <DataTable
      columns={listingColumns}
      data={data}
      totalItems={totalItems}
      pageSize={pageSize}
      syncToUrl={syncToUrl}
      enableSorting={enableSorting}
      compact
      onRowClick={(row) => router.push(`/tools/${row.slug}`)}
    />
  );
}
