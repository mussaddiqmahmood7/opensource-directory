import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { LogoutButton } from './logout-button';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <aside className="w-64 border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] p-6">
        <h2 className="mb-6 text-xl font-bold text-[var(--text-primary)]">
          TiloBox Admin
        </h2>
        <nav className="flex flex-col space-y-2">
          <Link
            href="/admin"
            className="rounded-md p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--accent)]"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/listings"
            className="rounded-md p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--accent)]"
          >
            Listings
          </Link>
          <Link
            href="/admin/submissions"
            className="rounded-md p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--accent)]"
          >
            Submissions
          </Link>
          <Link
            href="/admin/messages"
            className="rounded-md p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--accent)]"
          >
            Messages
          </Link>
        </nav>
        <div className="mt-8">
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
}
