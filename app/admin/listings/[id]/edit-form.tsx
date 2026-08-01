'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { updateListing } from '@/lib/actions/admin-listings';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type ListingData = {
  id: string;
  name: string;
  slug: string;
  githubUrl: string | null;
  imageUrl: string | null;
  quickSummary: string | null;
  tutorialMarkdown: string | null;
  isFeatured: boolean | null;
  status: string;
  tags: string[] | null;
  alternativeTo: string | null;
};

export function EditForm({ listing }: { listing: ListingData }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState({
    quickSummary: listing.quickSummary || '',
    tutorialMarkdown: listing.tutorialMarkdown || '',
    isFeatured: listing.isFeatured || false,
    status: listing.status,
    tags: listing.tags ? listing.tags.join(', ') : '',
    alternativeTo: listing.alternativeTo || '',
    imageUrl: listing.imageUrl || '',
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const data = {
        quickSummary: formData.quickSummary || null,
        tutorialMarkdown: formData.tutorialMarkdown || null,
        isFeatured: formData.isFeatured,
        status: formData.status,
        tags: formData.tags
          ? formData.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        alternativeTo: formData.alternativeTo || null,
        imageUrl: formData.imageUrl || null,
      };

      await updateListing(listing.id, data);
      router.push('/admin/listings');
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-[var(--text-primary)]">
            Read-only Fields
          </h3>
          <div className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 text-sm text-[var(--text-secondary)]">
            <p>
              <strong>Name:</strong> {listing.name}
            </p>
            <p className="mt-2">
              <strong>Slug:</strong> {listing.slug}
            </p>
            {listing.githubUrl && (
              <p className="mt-2">
                <strong>GitHub:</strong>{' '}
                <a
                  href={listing.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--accent)] hover:underline"
                >
                  {listing.githubUrl}
                </a>
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium text-[var(--text-primary)]">
            Editable Fields
          </h3>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isFeatured"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              className="h-4 w-4 rounded border-[var(--border-primary)]"
            />
            <label
              htmlFor="isFeatured"
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              Featured Listing
            </label>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Quick Summary (Max 300 chars)
            </label>
            <textarea
              name="quickSummary"
              value={formData.quickSummary}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Logo / Image URL
            </label>
            <input
              type="text"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Alternative To
            </label>
            <input
              type="text"
              name="alternativeTo"
              value={formData.alternativeTo}
              onChange={handleChange}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
              Tutorial Markdown
            </label>
            <textarea
              name="tutorialMarkdown"
              value={formData.tutorialMarkdown}
              onChange={handleChange}
              rows={10}
              className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 font-mono text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
        <Link href="/admin/listings">
          <Button type="button" variant="outline" disabled={isPending}>
            Cancel
          </Button>
        </Link>
      </div>
    </form>
  );
}
