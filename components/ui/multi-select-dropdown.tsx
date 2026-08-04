'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Option {
  label: string;
  value: string;
  count?: number;
}

interface MultiSelectDropdownProps {
  title: string;
  options: Option[];
  selectedValues: string[];
  onSelect: (value: string, isSelected: boolean) => void;
  onClear: () => void;
}

export function MultiSelectDropdown({
  title,
  options,
  selectedValues,
  onSelect,
  onClear,
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const ref = React.useRef<HTMLDivElement>(null);
  const menuId = React.useId();

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus:ring-ring flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="truncate">
          {selectedValues.length > 0
            ? `${title} (${selectedValues.length})`
            : title}
        </span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          className="bg-popover text-popover-foreground animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 absolute top-full z-50 mt-1 max-h-[300px] w-full max-w-[calc(100vw-2rem)] min-w-full rounded-md border shadow-xl duration-150 outline-none sm:w-[280px]"
        >
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <input
              type="search"
              aria-label={`Search ${title.toLowerCase()}`}
              className="placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[250px] overflow-y-auto p-1">
            <button
              type="button"
              disabled={selectedValues.length === 0}
              onClick={() => {
                onClear();
                setIsOpen(false);
              }}
              className="enabled:hover:bg-destructive/10 enabled:hover:text-destructive relative flex w-full items-center rounded-sm py-1.5 pr-2 pl-8 text-sm font-medium transition-colors outline-none select-none disabled:cursor-not-allowed disabled:opacity-35"
            >
              Clear selection
            </button>
            {selectedValues.length > 0 && filteredOptions.length > 0 && (
              <div className="bg-border my-1 h-px" />
            )}
            {filteredOptions.length === 0 ? (
              <div className="text-muted-foreground py-6 text-center text-sm">
                No results found.
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = selectedValues.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={isSelected}
                    onClick={() => onSelect(option.value, isSelected)}
                    className={cn(
                      'hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-pointer items-center rounded-sm py-1.5 pr-2 pl-8 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                      isSelected
                        ? 'bg-accent/50 text-accent-foreground font-medium'
                        : ''
                    )}
                  >
                    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                      {isSelected && <Check className="h-4 w-4" />}
                    </span>
                    <span className="flex-1 text-left">{option.label}</span>
                    {option.count !== undefined && (
                      <span className="text-muted-foreground ml-2 text-xs">
                        {option.count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
