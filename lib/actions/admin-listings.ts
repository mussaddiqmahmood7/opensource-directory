'use server';

import { db } from '@/db';
import {
  alternatives,
  categories,
  listingAlternatives,
  listingCategories,
  listings,
  listingTags,
  tags,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import {
  CATEGORY_DISPLAY_NAMES,
  categoryDisplayName,
  categorySlug,
  formatTaxonomyName,
} from '@/lib/taxonomy';
import { revalidatePath, revalidateTag } from 'next/cache';

async function verifySession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
}

function revalidateDirectory() {
  revalidateTag('browse-stats', 'max');
  revalidatePath('/');
  revalidatePath('/browse');
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
}

export async function publishListing(id: string) {
  await verifySession();
  await db
    .update(listings)
    .set({ status: 'published', updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidateDirectory();
}

export async function unpublishListing(id: string) {
  await verifySession();
  await db
    .update(listings)
    .set({ status: 'draft', updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidateDirectory();
}

export async function deleteListing(id: string) {
  await verifySession();
  await db.delete(listings).where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidateDirectory();
}

type UpdateListingData = {
  quickSummary?: string | null;
  tutorialMarkdown?: string | null;
  isFeatured?: boolean | null;
  status?: 'draft' | 'published';
  tags?: string[] | null;
  categories?: string[] | null;
  alternatives?: string[] | null;
  imageUrl?: string | null;
};

export async function updateListing(id: string, data: UpdateListingData) {
  await verifySession();

  const {
    tags: tagNames,
    categories: categoryNames,
    alternatives: alternativeNames,
    ...updateData
  } = data;

  if (categoryNames && categoryNames.length === 0) {
    throw new Error('At least one functional category is required.');
  }
  if (
    categoryNames &&
    (categoryNames.length > 3 ||
      categoryNames.some(
        (name) => !CATEGORY_DISPLAY_NAMES.includes(name.trim())
      ))
  ) {
    throw new Error('Choose one to three categories from the controlled list.');
  }

  await db.transaction(async (tx) => {
    // 1. Update listing core fields
    if (Object.keys(updateData).length > 0) {
      await tx
        .update(listings)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .set({ ...updateData, updatedAt: new Date() } as any)
        .where(eq(listings.id, id));
    }

    // 2. Handle tags if provided (even empty array means clear tags)
    if (tagNames !== undefined && tagNames !== null) {
      // Clear existing tags
      await tx.delete(listingTags).where(eq(listingTags.listingId, id));

      // If there are new tags, find/create them and link them
      if (tagNames.length > 0) {
        for (const tagName of tagNames) {
          const slug = tagName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

          // Find or create tag
          let tagRecord = await tx.query.tags.findFirst({
            where: eq(tags.slug, slug),
          });

          if (!tagRecord) {
            const [newTag] = await tx
              .insert(tags)
              .values({ name: formatTaxonomyName(tagName), slug })
              .returning();
            tagRecord = newTag;
          }

          // Link tag to listing
          if (tagRecord) {
            await tx.insert(listingTags).values({
              listingId: id,
              tagId: tagRecord.id,
            });
          }
        }
      }
    }

    if (categoryNames !== undefined && categoryNames !== null) {
      await tx
        .delete(listingCategories)
        .where(eq(listingCategories.listingId, id));

      for (const categoryName of [...new Set(categoryNames)]) {
        const slug = categorySlug(categoryName);
        let category = await tx.query.categories.findFirst({
          where: eq(categories.slug, slug),
        });
        if (!category) {
          const [created] = await tx
            .insert(categories)
            .values({ name: categoryDisplayName(categoryName), slug })
            .onConflictDoNothing({ target: categories.slug })
            .returning();
          category =
            created ??
            (await tx.query.categories.findFirst({
              where: eq(categories.slug, slug),
            }));
        }
        if (category) {
          await tx
            .insert(listingCategories)
            .values({ listingId: id, categoryId: category.id })
            .onConflictDoNothing();
        }
      }
    }

    if (alternativeNames !== undefined && alternativeNames !== null) {
      if (alternativeNames.length > 3) {
        throw new Error('Choose no more than three alternative targets.');
      }
      await tx
        .delete(listingAlternatives)
        .where(eq(listingAlternatives.listingId, id));

      for (const alternativeName of [...new Set(alternativeNames)]) {
        const slug = alternativeName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        if (!slug) continue;
        let alternative = await tx.query.alternatives.findFirst({
          where: eq(alternatives.slug, slug),
        });
        if (!alternative) {
          const [created] = await tx
            .insert(alternatives)
            .values({ name: formatTaxonomyName(alternativeName), slug })
            .onConflictDoNothing({ target: alternatives.slug })
            .returning();
          alternative =
            created ??
            (await tx.query.alternatives.findFirst({
              where: eq(alternatives.slug, slug),
            }));
        }
        if (alternative) {
          await tx
            .insert(listingAlternatives)
            .values({ listingId: id, alternativeId: alternative.id })
            .onConflictDoNothing();
        }
      }
    }
  });

  revalidatePath('/admin/listings');
  revalidateDirectory();
}
