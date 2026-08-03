'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { BrowseStats } from '@/lib/queries/stats';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { X } from 'lucide-react';

export function BrowseFilters({ stats }: { stats: BrowseStats }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const getArrayParam = (key: string) => {
    return searchParams.getAll(key);
  };

  const selectedCategories = getArrayParam('categories');
  const selectedLicenses = getArrayParam('licenses');
  const selectedStars = getArrayParam('stars');

  const createQueryString = useCallback(
    (name: string, value: string, add: boolean) => {
      const params = new URLSearchParams(searchParams.toString());

      if (add) {
        params.append(name, value);
      } else {
        const values = params.getAll(name).filter((v) => v !== value);
        params.delete(name);
        values.forEach((v) => params.append(name, v));
      }

      // Reset to page 1 when filtering
      params.delete('page');

      return params.toString();
    },
    [searchParams]
  );

  const toggleFilter = (type: string, value: string, isSelected: boolean) => {
    const newQuery = createQueryString(type, value, !isSelected);
    router.push(`/browse?${newQuery}`, { scroll: false });
  };

  const clearFilter = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(type);
    params.delete('page');
    router.push(`/browse?${params.toString()}`, { scroll: false });
  };

  const hasFilters = searchParams.toString().length > 0;

  return (
    <div className="border-border bg-card/50 mb-10 flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center">
      <div className="text-muted-foreground mr-2 text-sm font-medium whitespace-nowrap">
        Filters:
      </div>
      <div className="grid w-full grid-cols-1 gap-4 sm:w-auto sm:flex-1 sm:grid-cols-3">
        <MultiSelectDropdown
          title="Categories"
          options={stats.categories.map((c) => ({
            label: c.name,
            value: c.name,
            count: c.count,
          }))}
          selectedValues={selectedCategories}
          onSelect={(val, isSel) => toggleFilter('categories', val, isSel)}
          onClear={() => clearFilter('categories')}
        />
        <MultiSelectDropdown
          title="Licenses"
          options={stats.licenses.map((l) => ({
            label: l.name,
            value: l.name,
            count: l.count,
          }))}
          selectedValues={selectedLicenses}
          onSelect={(val, isSel) => toggleFilter('licenses', val, isSel)}
          onClear={() => clearFilter('licenses')}
        />
        <MultiSelectDropdown
          title="Popularity"
          options={stats.stars.map((s) => ({
            label: s.name,
            value: s.name,
            count: s.count,
          }))}
          selectedValues={selectedStars}
          onSelect={(val, isSel) => toggleFilter('stars', val, isSel)}
          onClear={() => clearFilter('stars')}
        />
      </div>
      {hasFilters && (
        <button
          onClick={() => router.push('/browse')}
          className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground flex h-10 items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors sm:ml-auto"
        >
          <X className="mr-2 h-4 w-4" />
          Reset All
        </button>
      )}
    </div>
  );
}
