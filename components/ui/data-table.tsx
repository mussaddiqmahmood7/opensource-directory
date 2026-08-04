'use client';

import * as React from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table';
import { useRouter, useSearchParams } from 'next/navigation';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  totalItems?: number;
  pageSize?: number;
  syncToUrl?: boolean;
  enableSorting?: boolean;
  onRowClick?: (row: TData) => void;
  compact?: boolean;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  totalItems = 0,
  pageSize = 10,
  syncToUrl = false,
  enableSorting = true,
  onRowClick,
  compact = false,
}: DataTableProps<TData, TValue>) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlPage = syncToUrl ? Number(searchParams.get('page')) || 1 : 1;
  const urlSort = syncToUrl ? searchParams.get('sort') : null;
  const urlOrder = syncToUrl ? searchParams.get('order') || 'desc' : 'desc';

  const [sorting, setSorting] = React.useState<SortingState>(
    urlSort ? [{ id: urlSort, desc: urlOrder === 'desc' }] : []
  );

  // Sync sorting to URL
  const handleSortingChange = (
    updater: import('@tanstack/react-table').Updater<SortingState>
  ) => {
    const newSorting =
      typeof updater === 'function' ? updater(sorting) : updater;
    setSorting(newSorting);

    if (syncToUrl) {
      const params = new URLSearchParams(searchParams.toString());
      if (newSorting.length > 0) {
        const { id, desc } = newSorting[0];
        params.set('sort', id);
        params.set('order', desc ? 'desc' : 'asc');
      } else {
        params.delete('sort');
        params.delete('order');
      }
      router.push(`?${params.toString()}`, { scroll: false });
    }
  };

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    enableSorting,
    pageCount: Math.ceil(totalItems / pageSize),
    state: {
      sorting,
      pagination: {
        pageIndex: urlPage - 1,
        pageSize,
      },
    },
    onSortingChange: handleSortingChange,
  });

  return (
    <div>
      <div className="border-border bg-card overflow-hidden rounded-md border shadow-sm">
        <Table className={compact ? 'min-w-180' : 'min-w-190'}>
          <TableHeader className="bg-muted/45">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        'text-foreground font-semibold',
                        compact && 'h-9 px-2.5 text-xs sm:px-3',
                        compact && header.column.id === 'name' && 'min-w-44',
                        compact &&
                          header.column.id === 'category' &&
                          'min-w-29',
                        compact && header.column.id === 'license' && 'min-w-22',
                        compact &&
                          header.column.id === 'alternativeTo' &&
                          'min-w-34',
                        compact &&
                          header.column.id === 'starsCount' &&
                          'min-w-20',
                        compact &&
                          header.column.id === 'visitCount' &&
                          'min-w-20'
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className={cn(
                    'hover:bg-muted/10 transition-colors',
                    onRowClick && 'cursor-pointer'
                  )}
                  role={onRowClick ? 'link' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={(event) => {
                    if (
                      (event.target as HTMLElement).closest(
                        'a, button, input, select'
                      )
                    )
                      return;
                    onRowClick?.(row.original);
                  }}
                  onKeyDown={(event) => {
                    if (
                      onRowClick &&
                      (event.key === 'Enter' || event.key === ' ')
                    ) {
                      event.preventDefault();
                      onRowClick(row.original);
                    }
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(compact && 'px-2.5 py-1.5 sm:px-3')}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="text-muted-foreground h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {syncToUrl && totalItems > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 sm:justify-end">
          <div className="text-muted-foreground text-sm">
            Page {urlPage} of {table.getPageCount() || 1}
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
              disabled={urlPage >= table.getPageCount()}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
