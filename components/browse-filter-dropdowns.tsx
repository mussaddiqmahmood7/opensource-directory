'use client';

import { BrowseStats } from '@/lib/queries/stats';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';

export type FilterType = 'categories' | 'alternatives' | 'licenses' | 'stars';

export function BrowseFilterDropdowns({
  stats,
  selectedAlternatives,
  selectedCategories,
  selectedLicenses,
  selectedStars,
  onToggle,
  onClear,
  className,
}: {
  stats: BrowseStats;
  selectedAlternatives: string[];
  selectedCategories: string[];
  selectedLicenses: string[];
  selectedStars: string[];
  onToggle: (type: FilterType, value: string, isSelected: boolean) => void;
  onClear: (type: FilterType) => void;
  className: string;
}) {
  return (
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
            onToggle('alternatives', value, isSelected)
          }
          onClear={() => onClear('alternatives')}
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
          onToggle('categories', value, isSelected)
        }
        onClear={() => onClear('categories')}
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
          onToggle('licenses', value, isSelected)
        }
        onClear={() => onClear('licenses')}
      />
      <MultiSelectDropdown
        title="Popularity"
        options={stats.stars.map((stars) => ({
          label: stars.name,
          value: stars.name,
          count: stars.count,
        }))}
        selectedValues={selectedStars}
        onSelect={(value, isSelected) => onToggle('stars', value, isSelected)}
        onClear={() => onClear('stars')}
      />
    </div>
  );
}
