import { db } from '@/db';
import { submissions } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import {
  approveSubmission,
  rejectSubmission,
} from '@/lib/actions/admin-submissions';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

export default async function AdminSubmissionsPage() {
  const pendingSubmissions = await db.query.submissions.findMany({
    where: eq(submissions.status, 'pending'),
    orderBy: [desc(submissions.createdAt)],
  });

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-[var(--text-primary)]">
        Pending Submissions
      </h1>

      {pendingSubmissions.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-primary)] p-8 text-center text-[var(--text-secondary)]">
          No pending submissions.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                    {sub.name}
                  </h3>
                  <div className="mt-2 flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
                    {sub.githubUrl && (
                      <a
                        href={sub.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 hover:text-[var(--accent)]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {sub.githubUrl}
                      </a>
                    )}
                    {sub.websiteUrl && (
                      <a
                        href={sub.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 hover:text-[var(--accent)]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        {sub.websiteUrl}
                      </a>
                    )}
                    {sub.submittedBy && <p>Submitted by: {sub.submittedBy}</p>}
                  </div>
                </div>

                <div className="flex gap-2">
                  <form
                    action={async () => {
                      'use server';
                      await approveSubmission(sub.id);
                    }}
                  >
                    <Button
                      type="submit"
                      className="bg-green-600 text-white hover:bg-green-700"
                    >
                      Approve
                    </Button>
                  </form>
                  <form
                    action={async () => {
                      'use server';
                      await rejectSubmission(sub.id);
                    }}
                  >
                    <Button type="submit" variant="destructive">
                      Reject
                    </Button>
                  </form>
                </div>
              </div>

              {sub.note && (
                <div className="mt-4 rounded bg-[var(--bg-primary)] p-3 text-sm text-[var(--text-secondary)]">
                  <strong>Note: </strong>
                  {sub.note}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
