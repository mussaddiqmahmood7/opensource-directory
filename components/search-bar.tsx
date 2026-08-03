'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

export function SearchBar({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();

  const navigateToSearch = (value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (value.trim()) {
        params.set('q', value.trim());
      } else {
        params.delete('q');
      }
      const queryString = params.toString();
      router.push(queryString ? `/browse?${queryString}` : '/browse');
    });
  };

  const handleLiveSearch = useDebouncedCallback((value: string) => {
    navigateToSearch(value);
  }, 500);

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    if (pathname === '/browse') handleLiveSearch(value);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    handleLiveSearch.cancel();
    navigateToSearch(query);
  };

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="border-border bg-card/90 focus-within:border-primary focus-within:ring-primary/15 premium-shadow flex min-h-14 w-full max-w-2xl items-center rounded-2xl border p-1.5 pl-4 transition-all focus-within:ring-4 sm:rounded-full"
    >
      {isPending ? (
        <Loader2 className="text-muted-foreground h-5 w-5 shrink-0 animate-spin" />
      ) : (
        <Search className="text-muted-foreground h-5 w-5 shrink-0" />
      )}
      <input
        type="search"
        value={query}
        onChange={onChange}
        placeholder="Search tools, templates, AI models..."
        aria-label="Search the TiloBox directory"
        className="text-foreground placeholder:text-muted-foreground ml-3 min-w-0 flex-1 bg-transparent py-2 text-sm outline-none sm:text-base"
      />
      <button
        type="submit"
        disabled={isPending}
        className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors disabled:opacity-60 sm:rounded-full sm:px-5"
      >
        <span className="hidden sm:inline">Search</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
