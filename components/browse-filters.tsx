'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { BrowseStats } from '@/lib/queries/stats';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { ViewToggle } from '@/components/view-toggle';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';

export function BrowseFilters({ stats }: { stats: BrowseStats }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const clearAllFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('categories');
    params.delete('licenses');
    params.delete('stars');
    params.delete('page');
    const query = params.toString();
    router.push(query ? `/browse?${query}` : '/browse', { scroll: false });
  };

  const activeFilterCount =
    selectedCategories.length + selectedLicenses.length + selectedStars.length;
  const hasFilters = activeFilterCount > 0;

  const renderFilterControls = (className: string) => (
    <div className={className}>
      <MultiSelectDropdown
        title="Categories"
        options={stats.categories.map((category) => ({
          label: category.name,
          value: category.name,
          count: category.count,
        }))}
        selectedValues={selectedCategories}
        onSelect={(value, isSelected) =>
          toggleFilter('categories', value, isSelected)
        }
        onClear={() => clearFilter('categories')}
      />
      <MultiSelectDropdown
        title="Licenses"
        options={stats.licenses.map((license) => ({
          label: license.name,
          value: license.name,
          count: license.count,
        }))}
        selectedValues={selectedLicenses}
        onSelect={(value, isSelected) =>
          toggleFilter('licenses', value, isSelected)
        }
        onClear={() => clearFilter('licenses')}
      />
      <MultiSelectDropdown
        title="Popularity"
        options={stats.stars.map((stars) => ({
          label: stars.name,
          value: stars.name,
          count: stars.count,
        }))}
        selectedValues={selectedStars}
        onSelect={(value, isSelected) =>
          toggleFilter('stars', value, isSelected)
        }
        onClear={() => clearFilter('stars')}
      />
    </div>
  );

  return (
    <>
      <div
        className="mb-4 flex items-start gap-2 sm:hidden"
        role="toolbar"
        aria-label="Directory controls"
      >
        <div className="border-border bg-card min-w-0 flex-1 rounded-md border">
          <div className="flex min-h-11 items-center gap-1 p-1">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              className="text-foreground hover:bg-muted flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-sm px-2.5 text-left text-sm font-semibold transition-colors"
              aria-expanded={mobileFiltersOpen}
            >
              <SlidersHorizontal className="text-primary size-4" />
              <span>Filters</span>
              {hasFilters && (
                <span className="bg-primary/12 text-primary inline-flex min-w-5 items-center justify-center rounded-sm px-1.5 py-0.5 text-[0.65rem] font-bold">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={`text-muted-foreground ml-auto size-4 transition-transform duration-200 ${
                  mobileFiltersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive inline-flex h-9 items-center gap-1.5 rounded-sm px-2 text-xs font-semibold transition-colors"
                aria-label="Reset directory filters"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
            )}
          </div>
          {mobileFiltersOpen && (
            <div className="border-border animate-in fade-in-0 slide-in-from-top-1 border-t p-2.5 duration-150">
              {renderFilterControls('grid gap-2')}
            </div>
          )}
        </div>
        <ViewToggle defaultView="table" />
      </div>

      <div
        className="border-border bg-card mb-6 hidden items-center gap-3 rounded-lg border p-3 sm:flex"
        role="toolbar"
        aria-label="Directory controls"
      >
        <div className="text-muted-foreground flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
          <SlidersHorizontal className="size-4" /> Filters
        </div>
        {renderFilterControls(
          'grid w-full flex-1 grid-cols-3 gap-3 lg:max-w-3xl'
        )}
        {hasFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive ml-auto flex h-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors"
          >
            <RotateCcw className="mr-2 size-4" />
            Reset
          </button>
        )}
        <div className="border-border ml-auto flex shrink-0 items-center gap-2 border-l pl-3">
          <span className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
            View
          </span>
          <ViewToggle defaultView="table" />
        </div>
      </div>
    </>
  );
}
