'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import {
  listings,
  submissions,
  authors,
  categories,
  listingCategories,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { createClient } from '@/lib/supabase/server';
import { categoryDisplayName } from '@/lib/taxonomy';

function normalizeGithubUrl(url: string): string {
  let normalized = url.toLowerCase().trim();
  if (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  if (normalized.endsWith('.git')) {
    normalized = normalized.slice(0, -4);
  }
  return normalized;
}

export async function approveSubmission(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  // Get submission
  const sub = await db.query.submissions.findFirst({
    where: eq(submissions.id, id),
  });

  if (!sub || sub.status !== 'pending') {
    throw new Error('Submission not found or not pending');
  }

  // Parse owner/repo for imageUrl
  let owner = '';
  let repo = '';
  if (sub.githubUrl) {
    try {
      const urlParts = new URL(sub.githubUrl).pathname
        .split('/')
        .filter(Boolean);
      if (urlParts.length >= 2) {
        owner = urlParts[0];
        repo = urlParts[1];
        if (repo.endsWith('.git')) repo = repo.slice(0, -4);
      }
    } catch {
      // If not a valid URL, ignore
    }
  }

  const imageUrl = sub.logoUrl
    ? sub.logoUrl
    : owner && repo
      ? `https://opengraph.githubassets.com/1/${owner}/${repo}`
      : null;
  const normalizedGithubUrl = sub.githubUrl
    ? normalizeGithubUrl(sub.githubUrl)
    : null;

  const safeSlug =
    sub.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
    '-' +
    Math.random().toString(36).substring(2, 6);

  // 1. Ensure 'admin' author exists
  const adminSlug = 'admin';
  let [authorRecord] = await db
    .select()
    .from(authors)
    .where(eq(authors.slug, adminSlug));

  if (!authorRecord) {
    [authorRecord] = await db
      .insert(authors)
      .values({ slug: adminSlug, name: 'Admin' })
      .returning();
  }

  // 2. Use the controlled functional fallback until an admin classifies it.
  const catSlug = 'other';
  let [catRecord] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, catSlug));

  if (!catRecord) {
    [catRecord] = await db
      .insert(categories)
      .values({ slug: catSlug, name: categoryDisplayName(catSlug) })
      .returning();
  }

  // 3. Insert into listings
  const [newListing] = await db
    .insert(listings)
    .values({
      slug: safeSlug,
      name: sub.name,
      tagline: 'To be added',
      description: 'To be added',
      githubUrl: normalizedGithubUrl,
      sourceUrl: sub.sourceUrl,
      websiteUrl: sub.websiteUrl,
      imageUrl: imageUrl,
      authorId: authorRecord.id,
      metaTitle: `${sub.name} — Free Open Source Tool`,
      metaDescription: `Explore ${sub.name} features and installation on TiloBox.`,
      status: 'draft',
      source: 'public',
    })
    .onConflictDoNothing({ target: listings.sourceUrl })
    .returning();

  // 4. Link category
  if (newListing) {
    await db
      .insert(listingCategories)
      .values({
        listingId: newListing.id,
        categoryId: catRecord.id,
      })
      .onConflictDoNothing();
  }

  // Update submission status
  await db
    .update(submissions)
    .set({ status: 'approved' })
    .where(eq(submissions.id, id));

  revalidatePath('/admin/submissions');
  revalidatePath('/admin/listings');
}

export async function rejectSubmission(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }

  await db
    .update(submissions)
    .set({ status: 'rejected' })
    .where(eq(submissions.id, id));

  revalidatePath('/admin/submissions');
}
