'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrowseStats } from '@/lib/queries/stats';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';
import { ViewToggle } from '@/components/view-toggle';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';

export function BrowseFilters({ stats }: { stats: BrowseStats }) {
  const router = useRouter();
  const pathname = usePathname();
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

  const pathCategorySlug = pathname.startsWith('/category/')
    ? pathname.replace('/category/', '')
    : null;
  const pathCategoryName = pathCategorySlug
    ? stats.categories.find((c) => c.slug === pathCategorySlug)?.name
    : null;

  const selectedCategoriesUrl = getArrayParam('categories');
  const selectedCategories = Array.from(
    new Set([
      ...selectedCategoriesUrl,
      ...(pathCategoryName ? [pathCategoryName] : []),
    ])
  );

  const pathAlternative = pathname.startsWith('/alternative/')
    ? pathname.replace('/alternative/', '')
    : null;
  const selectedAlternativesUrl = getArrayParam('alternatives');
  const selectedAlternatives = Array.from(
    new Set([
      ...selectedAlternativesUrl,
      ...(pathAlternative ? [pathAlternative] : []),
    ])
  );

  const pathLicense = pathname.startsWith('/license/')
    ? decodeURIComponent(pathname.replace('/license/', ''))
    : null;
  const selectedLicensesUrl = getArrayParam('licenses');
  const selectedLicenses = Array.from(
    new Set([...selectedLicensesUrl, ...(pathLicense ? [pathLicense] : [])])
  );

  const pathPopularity = pathname.startsWith('/popularity/')
    ? decodeURIComponent(pathname.replace('/popularity/', ''))
    : null;
  const selectedStarsUrl = getArrayParam('stars');
  const selectedStars = Array.from(
    new Set([...selectedStarsUrl, ...(pathPopularity ? [pathPopularity] : [])])
  );

  const handleNavigation = (
    cats: string[],
    alts: string[],
    lics: string[],
    strs: string[]
  ) => {
    let basePath = '/browse';
    let queryCats = [...cats];
    let queryAlts = [...alts];
    let queryLics = [...lics];
    let queryStrs = [...strs];

    const totalFilters = cats.length + alts.length + lics.length + strs.length;

    if (totalFilters === 1) {
      if (alts.length === 1) {
        basePath = `/alternative/${alts[0]}`;
        queryAlts = [];
      } else if (cats.length === 1) {
        const catSlug = stats.categories.find((c) => c.name === cats[0])?.slug;
        if (catSlug) {
          basePath = `/category/${catSlug}`;
          queryCats = [];
        }
      } else if (lics.length === 1) {
        basePath = `/license/${encodeURIComponent(lics[0])}`;
        queryLics = [];
      } else if (strs.length === 1) {
        basePath = `/popularity/${encodeURIComponent(strs[0])}`;
        queryStrs = [];
      }
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete('categories');
    params.delete('alternatives');
    params.delete('licenses');
    params.delete('stars');
    params.delete('page');

    queryCats.forEach((c) => params.append('categories', c));
    queryAlts.forEach((a) => params.append('alternatives', a));
    queryLics.forEach((l) => params.append('licenses', l));
    queryStrs.forEach((s) => params.append('stars', s));

    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath, { scroll: false });
  };

  const handleToggle = (
    type: 'categories' | 'alternatives' | 'licenses' | 'stars',
    value: string,
    isSelected: boolean
  ) => {
    const lists = {
      categories: selectedCategories,
      alternatives: selectedAlternatives,
      licenses: selectedLicenses,
      stars: selectedStars,
    };

    let newList = [...lists[type]];
    if (isSelected) {
      newList = newList.filter((v) => v !== value);
    } else {
      newList.push(value);
    }

    lists[type] = newList;
    handleNavigation(
      lists.categories,
      lists.alternatives,
      lists.licenses,
      lists.stars
    );
  };

  const handleClear = (
    type: 'categories' | 'alternatives' | 'licenses' | 'stars'
  ) => {
    const lists = {
      categories: selectedCategories,
      alternatives: selectedAlternatives,
      licenses: selectedLicenses,
      stars: selectedStars,
    };
    lists[type] = [];
    handleNavigation(
      lists.categories,
      lists.alternatives,
      lists.licenses,
      lists.stars
    );
  };

  const clearAllFilters = () => {
    handleNavigation([], [], [], []);
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedLicenses.length +
    selectedStars.length +
    selectedAlternatives.length;
  const hasFilters = activeFilterCount > 0;

  const renderFilterControls = (className: string) => (
    <div className={className}>
      {stats.alternatives && stats.alternatives.length > 0 && (
        <MultiSelectDropdown
          title="Alternatives"
          options={stats.alternatives.map((alt) => ({
            label: alt.name,
            value: alt.slug,
            count: alt.count,
          }))}
          selectedValues={selectedAlternatives}
          onSelect={(value, isSelected) =>
            handleToggle('alternatives', value, isSelected)
          }
          onClear={() => handleClear('alternatives')}
        />
      )}
      <MultiSelectDropdown
        title="Categories"
        options={stats.categories.map((category) => ({
          label: category.name,
          value: category.name,
          count: category.count,
        }))}
        selectedValues={selectedCategories}
        onSelect={(value, isSelected) =>
          handleToggle('categories', value, isSelected)
        }
        onClear={() => handleClear('categories')}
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
          handleToggle('licenses', value, isSelected)
        }
        onClear={() => handleClear('licenses')}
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
          handleToggle('stars', value, isSelected)
        }
        onClear={() => handleClear('stars')}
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
          'grid w-full flex-1 grid-cols-2 lg:grid-cols-4 gap-3 lg:max-w-4xl'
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
