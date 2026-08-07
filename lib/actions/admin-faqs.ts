'use server';

import { db } from '@/db';
import { faqs } from '@/db/schema';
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

export type FAQInput = {
  question: string;
  answer: string;
  placements: string[];
  orderIndex: number;
};

export async function createFAQ(data: FAQInput) {
  await verifySession();

  if (!data.question || !data.answer) {
    throw new Error('Question and Answer are required.');
  }

  await db.insert(faqs).values({
    question: data.question,
    answer: data.answer,
    placements: data.placements || [],
    orderIndex: data.orderIndex || 0,
  });

  revalidatePath('/admin/faqs');
  revalidatePath('/faq');
  revalidatePath('/', 'layout');
}

export async function updateFAQ(id: string, data: FAQInput) {
  await verifySession();

  if (!data.question || !data.answer) {
    throw new Error('Question and Answer are required.');
  }

  await db
    .update(faqs)
    .set({
      question: data.question,
      answer: data.answer,
      placements: data.placements || [],
      orderIndex: data.orderIndex || 0,
      updatedAt: new Date(),
    })
    .where(eq(faqs.id, id));

  revalidatePath('/admin/faqs');
  revalidatePath('/faq');
  revalidatePath('/', 'layout');
}

export async function deleteFAQ(id: string) {
  await verifySession();
  await db.delete(faqs).where(eq(faqs.id, id));
  revalidatePath('/admin/faqs');
  revalidatePath('/faq');
  revalidatePath('/', 'layout');
}
