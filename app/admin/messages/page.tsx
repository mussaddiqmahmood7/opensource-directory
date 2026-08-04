import { db } from '@/db';
import { contactMessages } from '@/db/schema';
import { desc, eq, not } from 'drizzle-orm';
import {
  markContactMessageRead,
  markContactMessageArchived,
} from '@/lib/actions/admin-contact';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Contact Messages — Admin',
};

export default async function AdminMessagesPage() {
  const activeMessages = await db.query.contactMessages.findMany({
    where: not(eq(contactMessages.status, 'archived')),
    orderBy: [
      desc(contactMessages.status), // 'unread' > 'read'
      desc(contactMessages.createdAt),
    ],
  });

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-[var(--text-primary)]">
        Contact Messages
      </h1>

      {activeMessages.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-primary)] p-8 text-center text-[var(--text-secondary)]">
          No new or unread messages.
        </div>
      ) : (
        <div className="space-y-4">
          {activeMessages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg border p-6 ${
                msg.status === 'unread'
                  ? 'border-[var(--accent)] bg-[var(--bg-secondary)]'
                  : 'border-[var(--border-primary)] bg-[var(--bg-primary)] opacity-80'
              }`}
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                <div>
                  <h3 className="flex items-center gap-2 text-xl font-semibold text-[var(--text-primary)]">
                    {msg.name}
                    {msg.status === 'unread' && (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-medium text-white">
                        New
                      </span>
                    )}
                  </h3>
                  <div className="mt-2 flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
                    <p>
                      <strong>Email:</strong>{' '}
                      <a
                        href={`mailto:${msg.email}`}
                        className="hover:text-[var(--accent)]"
                      >
                        {msg.email}
                      </a>
                    </p>
                    <p>
                      <strong>Subject:</strong> {msg.subject}
                    </p>
                    <p>
                      <strong>Received:</strong>{' '}
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {msg.status === 'unread' && (
                    <form
                      action={async () => {
                        'use server';
                        await markContactMessageRead(msg.id);
                      }}
                    >
                      <Button
                        type="submit"
                        variant="outline"
                        className="border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                      >
                        Mark as Read
                      </Button>
                    </form>
                  )}
                  <form
                    action={async () => {
                      'use server';
                      await markContactMessageArchived(msg.id);
                    }}
                  >
                    <Button type="submit" variant="destructive">
                      Archive
                    </Button>
                  </form>
                </div>
              </div>

              <div className="mt-4 rounded border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 whitespace-pre-wrap text-[var(--text-primary)]">
                {msg.message}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
