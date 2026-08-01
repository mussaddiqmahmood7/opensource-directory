'use server';

import { db } from '@/db';
import { listings } from '@/db/schema';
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
  revalidatePath('/');
}

export async function unpublishListing(id: string) {
  await verifySession();
  await db
    .update(listings)
    .set({ status: 'draft', updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/');
}

export async function deleteListing(id: string) {
  await verifySession();
  await db.delete(listings).where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/');
}

type UpdateListingData = {
  quickSummary?: string | null;
  tutorialMarkdown?: string | null;
  isFeatured?: boolean | null;
  status?: string;
  tags?: string[] | null;
  alternativeTo?: string | null;
};

export async function updateListing(id: string, data: UpdateListingData) {
  await verifySession();
  await db
    .update(listings)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(listings.id, id));
  revalidatePath('/admin/listings');
  revalidatePath('/browse');
  revalidatePath('/');
}
