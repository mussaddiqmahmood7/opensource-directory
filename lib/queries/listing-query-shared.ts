import { and, eq, exists, ilike } from 'drizzle-orm';
import { db } from '@/db';
import { alternatives, listingAlternatives, listings } from '@/db/schema';

type RelationalFields = {
  author?: { name: string } | null;
  listingCategories?: { category?: { name: string } | null }[];
  listingTags?: { tag?: { name: string; slug: string } | null }[];
  listingAlternatives?: {
    alternative?: { name: string; slug: string } | null;
  }[];
};

export function formatListing<T extends RelationalFields>(
  record: T,
  activeCategoriesOrIndex?: string[] | number
) {
  const activeCategories = Array.isArray(activeCategoriesOrIndex)
    ? activeCategoriesOrIndex
    : [];

  const {
    listingCategories,
    listingTags,
    listingAlternatives,
    author,
    ...rest
  } = record;
  const alternativeItems =
    listingAlternatives
      ?.map((item) => item.alternative)
      .filter((item): item is { name: string; slug: string } =>
        Boolean(item)
      ) ?? [];

  const allCategories =
    listingCategories
      ?.map((item) => item.category?.name)
      .filter((name): name is string => Boolean(name)) ?? [];

  const primaryCategory =
    allCategories.find((c) => activeCategories.includes(c)) ||
    allCategories[0] ||
    '';

  const additionalCategoriesCount =
    allCategories.length > 1 ? allCategories.length - 1 : 0;

  return {
    ...rest,
    author: author?.name || 'Admin',
    category: primaryCategory,
    additionalCategoriesCount,
    tags:
      listingTags
        ?.map((item) => item.tag ?? null)
        .filter((item): item is { name: string; slug: string } =>
          Boolean(item)
        ) ?? [],
    alternatives: alternativeItems,
  } as Omit<
    T,
    'listingCategories' | 'listingTags' | 'listingAlternatives' | 'author'
  > & {
    author: string;
    category: string;
    additionalCategoriesCount: number;
    tags: { name: string; slug: string }[];
    alternatives: { name: string; slug: string }[];
  };
}

export const defaultWith = {
  author: true,
  listingCategories: { with: { category: true } },
  listingTags: { with: { tag: true } },
  listingAlternatives: { with: { alternative: true } },
} as const;

export const listingPreviewColumns = {
  id: true,
  slug: true,
  name: true,
  tagline: true,
  imageUrl: true,
  githubUrl: true,
  websiteUrl: true,
  license: true,
  starsCount: true,
  visitCount: true,
  isFeatured: true,
  status: true,
  createdAt: true,
} as const;

export const listingPreviewWith = {
  listingCategories: {
    columns: { listingId: true },
    with: { category: { columns: { name: true } } },
  },
  listingTags: {
    columns: { listingId: true },
    with: { tag: { columns: { name: true, slug: true } } },
  },
  listingAlternatives: {
    columns: { listingId: true },
    with: { alternative: { columns: { name: true, slug: true } } },
  },
} as const;

export function alternativeMatches(pattern: string) {
  return exists(
    db
      .select()
      .from(listingAlternatives)
      .innerJoin(
        alternatives,
        eq(listingAlternatives.alternativeId, alternatives.id)
      )
      .where(
        and(
          eq(listingAlternatives.listingId, listings.id),
          ilike(alternatives.name, pattern)
        )
      )
  );
}

export function getSearchTerms(query: string) {
  return query.trim().slice(0, 100).split(/\s+/).filter(Boolean).slice(0, 5);
}
