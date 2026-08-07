'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Search } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';
import { useSearchExperience } from '@/components/search-experience-provider';
import { cn } from '@/lib/utils';

export function SearchBar({ defaultValue = '' }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [localQuery, setLocalQuery] = useState(defaultValue);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    transfer,
    focusOnBrowseRef,
    updateTransferValue,
    beginTransfer,
    finishTransfer,
  } = useSearchExperience();
  const isBrowse =
    pathname === '/browse' ||
    pathname.startsWith('/alternative/') ||
    pathname.startsWith('/category/') ||
    pathname.startsWith('/license/') ||
    pathname.startsWith('/popularity/');
  const transferActive = transfer.active;
  const transferValue = transfer.value;
  const query = isBrowse && transferActive ? transferValue : localQuery;

  const navigateToSearch = (value: string, replace = false) => {
    if (!isBrowse) beginTransfer(value);
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (value.trim()) {
        params.set('q', value.trim());
      } else {
        params.delete('q');
      }
      const queryString = params.toString();
      const baseHref = isBrowse ? pathname : '/browse';
      const href = queryString ? `${baseHref}?${queryString}` : baseHref;
      if (replace) {
        router.replace(href);
      } else {
        router.push(href);
      }
    });
  };

  const handleLiveSearch = useDebouncedCallback((value: string) => {
    const normalizedValue = value.trim();
    if (!isBrowse && !normalizedValue) return;
    if (normalizedValue.length > 0 && normalizedValue.length < 2) return;
    navigateToSearch(value, true);
  }, 500);

  useEffect(() => {
    if (!isBrowse || !transferActive) return;
    if (transferValue.trim() === defaultValue.trim()) return;
    handleLiveSearch(transferValue);
  }, [defaultValue, handleLiveSearch, isBrowse, transferActive, transferValue]);

  useEffect(() => {
    if (!isBrowse || !transferActive) return;
    const frame = requestAnimationFrame(() => {
      const input = inputRef.current;
      if (!input) return;
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
      focusOnBrowseRef.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [focusOnBrowseRef, isBrowse, transferActive]);

  useEffect(() => {
    if (!isBrowse) return;
    return () => {
      if (
        window.location.pathname !== '/browse' &&
        !window.location.pathname.startsWith('/alternative/')
      ) {
        finishTransfer();
      }
    };
  }, [finishTransfer, isBrowse]);

  useEffect(() => {
    if (!isBrowse || !transferActive) return;
    if (defaultValue.trim() !== transferValue.trim()) return;
    const timeout = window.setTimeout(() => {
      setLocalQuery(transferValue);
      finishTransfer();
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [defaultValue, finishTransfer, isBrowse, transferActive, transferValue]);

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setLocalQuery(value);
    if (!isBrowse || transferActive) updateTransferValue(value);
    handleLiveSearch(value);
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
      className={cn(
        'border-border bg-card/90 focus-within:border-primary focus-within:ring-primary/15 premium-shadow flex w-full max-w-2xl items-center border transition-all focus-within:ring-4 sm:min-h-14 sm:rounded-full sm:px-4',
        isBrowse ? 'min-h-11 rounded-lg px-3' : 'min-h-14 rounded-xl px-4'
      )}
    >
      {isPending ? (
        <Loader2
          className={cn(
            'text-muted-foreground shrink-0 animate-spin sm:size-5',
            isBrowse ? 'size-4' : 'size-5'
          )}
        />
      ) : (
        <Search
          className={cn(
            'text-muted-foreground shrink-0 sm:size-5',
            isBrowse ? 'size-4' : 'size-5'
          )}
        />
      )}
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={onChange}
        placeholder="Search tools, templates, AI models..."
        aria-label="Search the TiloBox directory"
        autoComplete="off"
        maxLength={100}
        enterKeyHint="search"
        onFocus={() => {
          if (!isBrowse) {
            router.prefetch('/browse');
          }
        }}
        className={cn(
          'text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none sm:ml-3 sm:py-3 sm:text-base',
          isBrowse ? 'ml-2.5 py-2' : 'ml-3 py-3'
        )}
      />
    </form>
  );
}
