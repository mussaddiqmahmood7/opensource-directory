import { db } from '@/db';
import {
  authors,
  alternatives,
  categories,
  listingAlternatives,
  listingCategories,
  listingTags,
  tags,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { categoryDisplayName, formatTaxonomyName } from '@/lib/taxonomy';

export type McpTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function ensureAuthor(tx: McpTransaction, author: string) {
  const slug = slugify(author);
  const existing = await tx.query.authors.findFirst({
    where: eq(authors.slug, slug),
  });
  if (existing) return existing;

  const [created] = await tx
    .insert(authors)
    .values({ name: formatTaxonomyName(author), slug })
    .onConflictDoNothing({ target: authors.slug })
    .returning();
  if (created) return created;

  const concurrent = await tx.query.authors.findFirst({
    where: eq(authors.slug, slug),
  });
  if (!concurrent) throw new Error('Unable to create listing author.');
  return concurrent;
}

async function ensureCategory(tx: McpTransaction, value: string) {
  const slug = slugify(value);
  const existing = await tx.query.categories.findFirst({
    where: eq(categories.slug, slug),
  });
  if (existing) return existing;

  const [created] = await tx
    .insert(categories)
    .values({ name: categoryDisplayName(value), slug })
    .onConflictDoNothing({ target: categories.slug })
    .returning();
  if (created) return created;

  const concurrent = await tx.query.categories.findFirst({
    where: eq(categories.slug, slug),
  });
  if (!concurrent) throw new Error('Unable to create listing category.');
  return concurrent;
}

async function ensureTag(tx: McpTransaction, value: string) {
  const slug = slugify(value);
  const existing = await tx.query.tags.findFirst({
    where: eq(tags.slug, slug),
  });
  if (existing) return existing;

  const [created] = await tx
    .insert(tags)
    .values({ name: formatTaxonomyName(value), slug })
    .onConflictDoNothing({ target: tags.slug })
    .returning();
  if (created) return created;

  const concurrent = await tx.query.tags.findFirst({
    where: eq(tags.slug, slug),
  });
  if (!concurrent) throw new Error('Unable to create listing tag.');
  return concurrent;
}

async function ensureAlternative(tx: McpTransaction, value: string) {
  const slug = slugify(value);
  const existing = await tx.query.alternatives.findFirst({
    where: eq(alternatives.slug, slug),
  });
  if (existing) return existing;

  const [created] = await tx
    .insert(alternatives)
    .values({ name: formatTaxonomyName(value), slug })
    .onConflictDoNothing({ target: alternatives.slug })
    .returning();
  if (created) return created;

  const concurrent = await tx.query.alternatives.findFirst({
    where: eq(alternatives.slug, slug),
  });
  if (!concurrent) throw new Error('Unable to create alternative target.');
  return concurrent;
}

export async function attachCategories(
  tx: McpTransaction,
  listingId: string,
  values: string[]
) {
  for (const value of [...new Set(values)]) {
    const category = await ensureCategory(tx, value);
    await tx
      .insert(listingCategories)
      .values({ listingId, categoryId: category.id })
      .onConflictDoNothing();
  }
}

export async function replaceTags(
  tx: McpTransaction,
  listingId: string,
  values: string[]
) {
  await tx.delete(listingTags).where(eq(listingTags.listingId, listingId));
  for (const value of [...new Set(values)]) {
    const tag = await ensureTag(tx, value);
    await tx
      .insert(listingTags)
      .values({ listingId, tagId: tag.id })
      .onConflictDoNothing();
  }
}

export async function replaceAlternatives(
  tx: McpTransaction,
  listingId: string,
  values: string[]
) {
  await tx
    .delete(listingAlternatives)
    .where(eq(listingAlternatives.listingId, listingId));
  for (const value of [...new Set(values)]) {
    const alternative = await ensureAlternative(tx, value);
    await tx
      .insert(listingAlternatives)
      .values({ listingId, alternativeId: alternative.id })
      .onConflictDoNothing();
  }
}
