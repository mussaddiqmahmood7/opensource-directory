import { db } from '@/db';
import { faqs } from '@/db/schema';
import { asc } from 'drizzle-orm';

export async function getFaqs() {
  return await db.query.faqs.findMany({
    orderBy: [asc(faqs.createdAt)],
  });
}

export async function getFaqsByPlacement(placement: string) {
  // Using Postgres array overlap operator or any operator
  // drizzle-orm supports array-contains: arrayContains(faqs.placements, [placement])
  // Wait, drizzle-orm pg-core array functions: `arrayContains(faqs.placements, [placement])`
  const { arrayContains } = await import('drizzle-orm');

  return await db.query.faqs.findMany({
    where: arrayContains(faqs.placements, [placement]),
    orderBy: [asc(faqs.orderIndex), asc(faqs.createdAt)],
  });
}

export async function getFaqsByPlacements(placements: string[]) {
  const { arrayOverlaps } = await import('drizzle-orm');

  return await db.query.faqs.findMany({
    where: arrayOverlaps(faqs.placements, placements),
    orderBy: [asc(faqs.orderIndex), asc(faqs.createdAt)],
  });
}
