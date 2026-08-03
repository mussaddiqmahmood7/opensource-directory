'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export type ListingTableItem = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  category: string;
  license?: string | null;
  alternativeTo?: string | null;
  visitCount: number | null;
  starsCount: number | null;
  createdAt: Date;
};

export const listingColumns: ColumnDef<ListingTableItem>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Name</div>;
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="hover:text-primary -ml-4 font-semibold hover:bg-transparent"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const listing = row.original;
      return (
        <div className="flex max-w-[300px] flex-col py-2">
          <Link
            href={`/tools/${listing.slug}`}
            className="text-primary text-base font-semibold hover:underline"
          >
            {listing.name}
          </Link>
          <span className="text-muted-foreground mt-1 line-clamp-2 text-sm">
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
      <div className="text-sm">
        <span className="bg-primary/10 text-primary inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium">
          {row.getValue('category')}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'license',
    header: () => <div className="font-semibold">License</div>,
    cell: ({ row }) => (
      <div className="text-muted-foreground text-sm whitespace-nowrap">
        {row.getValue('license') || 'N/A'}
      </div>
    ),
  },
  {
    accessorKey: 'alternativeTo',
    header: () => <div className="font-semibold">Alternative To</div>,
    cell: ({ row }) => (
      <div className="text-muted-foreground text-sm whitespace-nowrap">
        {row.getValue('alternativeTo') || '—'}
      </div>
    ),
  },
  {
    accessorKey: 'starsCount',
    header: ({ column }) => {
      if (!column.getCanSort())
        return <div className="font-semibold">Stars</div>;
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="hover:text-primary -ml-4 font-semibold hover:bg-transparent"
        >
          Stars
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const stars = row.getValue('starsCount') as number | null;
      return (
        <div className="text-sm font-medium">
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
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="hover:text-primary -ml-4 font-semibold hover:bg-transparent"
        >
          Visits
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const visits = row.getValue('visitCount') as number | null;
      return (
        <div className="text-sm font-medium">
          {visits?.toLocaleString() || 0}
        </div>
      );
    },
  },
];

import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/ui/data-table';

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
      onRowClick={(row) => router.push(`/tools/${row.slug}`)}
    />
  );
}
