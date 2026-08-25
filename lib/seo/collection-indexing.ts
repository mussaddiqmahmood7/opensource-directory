import type { Metadata } from 'next';

export const MIN_INDEXABLE_COLLECTION_ITEMS = 10;

export function collectionRobots(count: number): Metadata['robots'] {
  return count >= MIN_INDEXABLE_COLLECTION_ITEMS
    ? { index: true, follow: true }
    : { index: false, follow: true };
}
