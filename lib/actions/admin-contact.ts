'use server';

import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

async function checkAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
}

export async function markContactMessageRead(id: number) {
  await checkAdmin();
  await db
    .update(contactMessages)
    .set({ status: 'read' })
    .where(eq(contactMessages.id, id));

  revalidatePath('/admin/messages');
}

export async function markContactMessageArchived(id: number) {
  await checkAdmin();
  await db
    .update(contactMessages)
    .set({ status: 'archived' })
    .where(eq(contactMessages.id, id));

  revalidatePath('/admin/messages');
}
