'use server';

import { db } from '@/db';
import { listings, tags, listingTags } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

async function verifySession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
}

export async function publishListing(id: string) {
  await verifySession();
  await db
    .update(listings)
    .set({ status: 'published', updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
}

export async function unpublishListing(id: string) {
  await verifySession();
  await db
    .update(listings)
    .set({ status: 'draft', updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
}

export async function deleteListing(id: string) {
  await verifySession();
  await db.delete(listings).where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
}

type UpdateListingData = {
  quickSummary?: string | null;
  tutorialMarkdown?: string | null;
  isFeatured?: boolean | null;
  status?: 'draft' | 'published';
  tags?: string[] | null;
  alternativeTo?: string | null;
  imageUrl?: string | null;
};

export async function updateListing(id: string, data: UpdateListingData) {
  await verifySession();

  const { tags: tagNames, ...updateData } = data;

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
              .values({ name: tagName, slug })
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
  });

  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/category/[category]', 'page');
  revalidatePath('/alternative/[slug]', 'page');
}
