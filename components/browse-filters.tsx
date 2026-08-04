'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowseStats } from '@/lib/queries/stats';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { ViewToggle } from '@/components/view-toggle';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';

export function BrowseFilters({ stats }: { stats: BrowseStats }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const mobileFiltersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileFiltersOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        mobileFiltersRef.current &&
        !mobileFiltersRef.current.contains(event.target as Node)
      ) {
        setMobileFiltersOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileFiltersOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileFiltersOpen]);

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
        className="relative z-30 mb-3 flex items-start gap-2 sm:hidden"
        role="toolbar"
        aria-label="Directory controls"
      >
        <div
          ref={mobileFiltersRef}
          className="border-border bg-card relative min-w-0 flex-1 rounded-md border"
        >
          <div className="flex h-10 items-center gap-0.5 p-0.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              className="text-foreground hover:bg-muted flex h-9 min-w-0 flex-1 items-center gap-2 rounded-sm px-2 text-left text-sm font-semibold transition-colors"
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
            <button
              type="button"
              onClick={clearAllFilters}
              disabled={!hasFilters}
              className="text-muted-foreground enabled:hover:bg-destructive/10 enabled:hover:text-destructive inline-flex h-9 items-center gap-1 rounded-sm px-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Reset directory filters"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
          </div>
          {mobileFiltersOpen && (
            <div className="border-border bg-popover animate-in fade-in-0 slide-in-from-top-1 absolute top-[calc(100%+0.375rem)] left-0 z-50 w-full rounded-md border p-2 shadow-xl duration-150">
              {renderFilterControls('grid gap-1.5')}
            </div>
          )}
        </div>
        <ViewToggle defaultView="table" />
      </div>

      <div
        className="border-border bg-card mb-5 hidden items-center gap-2 rounded-lg border p-2 sm:flex"
        role="toolbar"
        aria-label="Directory controls"
      >
        <div className="text-muted-foreground flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
          <SlidersHorizontal className="size-4" /> Filters
        </div>
        {renderFilterControls(
          'grid w-full flex-1 grid-cols-3 gap-3 lg:max-w-3xl'
        )}
        <button
          type="button"
          onClick={clearAllFilters}
          disabled={!hasFilters}
          className="text-muted-foreground enabled:hover:bg-destructive/10 enabled:hover:text-destructive ml-auto flex h-9 items-center justify-center rounded-md px-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-35"
        >
          <RotateCcw className="mr-1.5 size-4" />
          Reset
        </button>
        <div className="border-border flex shrink-0 items-center gap-2 border-l pl-2">
          <span className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
            View
          </span>
          <ViewToggle defaultView="table" />
        </div>
      </div>
    </>
  );
}
