'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

export function SearchBar({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();

  const handleSearch = useDebouncedCallback((value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        params.set('q', value.trim());
      } else {
        params.delete('q');
      }
      // If we are not on /browse, go to /browse, else replace current URL params
      const currentPath = window.location.pathname;
      if (currentPath !== '/browse') {
        router.push(`/browse?${params.toString()}`);
      } else {
        router.push(`/browse?${params.toString()}`);
      }
    });
  }, 500);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    handleSearch(val);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="border-border bg-background focus-within:border-primary focus-within:ring-primary/20 flex w-full max-w-2xl items-center rounded-full border px-4 py-2 shadow-sm transition-all focus-within:ring-4"
    >
      {isPending ? (
        <Loader2 className="text-muted-foreground h-5 w-5 shrink-0 animate-spin" />
      ) : (
        <Search className="text-muted-foreground h-5 w-5 shrink-0" />
      )}
      <input
        type="text"
        value={query}
        onChange={onChange}
        placeholder="Search tools, templates, AI models..."
        className="text-foreground placeholder:text-muted-foreground ml-3 flex-1 bg-transparent py-1 outline-none"
      />
    </form>
  );
}
