import { db } from '@/db';
import { submissions } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import {
  GetPendingSubmissionsSchema,
  UpdateSubmissionStatusSchema,
} from './schemas';

export async function getPendingSubmissionsTool(
  input: z.infer<typeof GetPendingSubmissionsSchema>
) {
  const results = await db.query.submissions.findMany({
    where: eq(submissions.status, 'pending'),
    limit: input.limit,
  });
  return { results };
}

export async function updateSubmissionStatusTool(
  input: z.infer<typeof UpdateSubmissionStatusSchema>
) {
  const [updated] = await db
    .update(submissions)
    .set({ status: input.status })
    .where(eq(submissions.id, input.id))
    .returning({ id: submissions.id });
  return updated ? { success: true } : { success: false, reason: 'not-found' };
}
