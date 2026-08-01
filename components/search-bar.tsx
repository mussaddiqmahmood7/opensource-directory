'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function SearchBar({ defaultValue = '' }: { defaultValue?: string }) {
  const [query, setQuery] = useState(defaultValue);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/browse?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push(`/browse`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-border bg-background focus-within:border-primary focus-within:ring-primary/20 flex w-full max-w-2xl items-center rounded-full border px-4 py-2 shadow-sm transition-all focus-within:ring-4"
    >
      <Search className="text-muted-foreground h-5 w-5 shrink-0" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search tools, templates, AI models..."
        className="text-foreground placeholder:text-muted-foreground ml-3 flex-1 bg-transparent outline-none"
      />
      <button
        type="submit"
        className="bg-primary text-primary-foreground hidden rounded-full px-4 py-1.5 text-sm font-medium transition-opacity hover:opacity-90 sm:block"
      >
        Search
      </button>
    </form>
  );
}
