'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Globe } from 'lucide-react';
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
  githubUrl?: string | null;
  websiteUrl?: string | null;
  visitCount: number | null;
  starsCount: number | null;
  createdAt: Date;
};

function GitHubIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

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
            <span className="text-primary text-[0.65rem] font-bold tracking-wider uppercase">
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
    id: 'links',
    header: () => <div className="font-semibold">Links</div>,
    cell: ({ row }) => {
      const listing = row.original;
      const hasGithub = Boolean(listing.githubUrl);
      const hasWebsite = Boolean(listing.websiteUrl);

      return (
        <div
          className="flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <Link
            href={`/tools/${listing.slug}`}
            title={`View ${listing.name} details`}
            aria-label={`View ${listing.name} details`}
            className="text-muted-foreground hover:text-primary hover:bg-primary/10 border-border/60 focus-visible:ring-ring inline-flex size-7 items-center justify-center rounded-md border transition-colors focus-visible:ring-1 focus-visible:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <Eye className="size-3.5" />
          </Link>
          {hasGithub && (
            <a
              href={listing.githubUrl!}
              target="_blank"
              rel="noopener noreferrer"
              title={`View ${listing.name} on GitHub`}
              aria-label={`View ${listing.name} on GitHub`}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/80 border-border/60 focus-visible:ring-ring inline-flex size-7 items-center justify-center rounded-md border transition-colors focus-visible:ring-1 focus-visible:outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <GitHubIcon className="size-3.5" />
            </a>
          )}
          {hasWebsite && (
            <a
              href={listing.websiteUrl!}
              target="_blank"
              rel="noopener noreferrer"
              title={`Visit ${listing.name} website`}
              aria-label={`Visit ${listing.name} website`}
              className="text-muted-foreground hover:text-foreground hover:bg-muted/80 border-border/60 focus-visible:ring-ring inline-flex size-7 items-center justify-center rounded-md border transition-colors focus-visible:ring-1 focus-visible:outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <Globe className="size-3.5" />
            </a>
          )}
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
