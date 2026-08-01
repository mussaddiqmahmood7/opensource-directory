'use client';

import { useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import { Button } from '@/components/ui/button';

export default function SubmitToolPage() {
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!turnstileToken) {
      setErrorMessage('Please complete the Turnstile challenge.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      githubUrl: formData.get('githubUrl'),
      websiteUrl: formData.get('websiteUrl'),
      logoUrl: formData.get('logoUrl'),
      submittedBy: formData.get('submittedBy'),
      note: formData.get('note'),
      turnstileToken,
    };

    try {
      const res = await fetch('/api/v1/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 429) {
          throw new Error('Too many submissions. Please try again later.');
        }
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || 'Failed to submit tool.');
      }

      setStatus('success');
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error ? err.message : 'An unexpected error occurred.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="border-border bg-card rounded-xl border p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <svg
              className="h-6 w-6 text-green-600 dark:text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-foreground mt-4 text-2xl font-bold">
            Submission Received!
          </h2>
          <p className="text-muted-foreground mt-2">
            Thank you for submitting a tool to TiloBox. Our moderators will
            review it shortly.
          </p>
          <div className="mt-6">
            <Button asChild>
              <a href="/browse">Browse other tools</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">
          Submit a Tool
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Know a great open-source or free tool? Submit it to the directory.
        </p>
      </div>

      <div className="border-border bg-card rounded-xl border shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Tool Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="e.g. TiloBox"
              />
            </div>

            <div>
              <label
                htmlFor="githubUrl"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                GitHub Repository URL{' '}
                <span className="text-muted-foreground font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="url"
                id="githubUrl"
                name="githubUrl"
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="https://github.com/owner/repo"
              />
              <p className="text-muted-foreground mt-1 text-xs">
                At least one of GitHub URL or Website URL must be provided.
              </p>
            </div>

            <div>
              <label
                htmlFor="websiteUrl"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Website URL{' '}
                <span className="text-muted-foreground font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="url"
                id="websiteUrl"
                name="websiteUrl"
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label
                htmlFor="logoUrl"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Custom Logo URL{' '}
                <span className="text-muted-foreground font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="url"
                id="logoUrl"
                name="logoUrl"
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="https://example.com/logo.svg"
              />
              <p className="text-muted-foreground mt-1 text-xs">
                Provide an external image URL (.png, .jpg, .svg) for non-GitHub
                tools.
              </p>
            </div>

            <div className="border-border my-6 border-t pt-6" />

            <div>
              <label
                htmlFor="submittedBy"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Your Email{' '}
                <span className="text-muted-foreground font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="email"
                id="submittedBy"
                name="submittedBy"
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="you@example.com"
              />
              <p className="text-muted-foreground mt-1 text-xs">
                Used only if we need to contact you about your submission.
              </p>
            </div>

            <div>
              <label
                htmlFor="note"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Note to Reviewer{' '}
                <span className="text-muted-foreground font-normal">
                  (Optional)
                </span>
              </label>
              <textarea
                id="note"
                name="note"
                rows={3}
                className="border-input bg-background text-foreground focus:ring-primary focus:border-primary block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:ring-1 focus:outline-none"
                placeholder="Any context or details..."
              />
            </div>
          </div>

          {/* Turnstile Widget */}
          <div className="flex justify-center py-2">
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
              onSuccess={(token) => {
                setTurnstileToken(token);
                setErrorMessage('');
              }}
              onError={() =>
                setErrorMessage(
                  'Failed to load Turnstile. Please refresh the page.'
                )
              }
            />
          </div>

          {errorMessage && (
            <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
              <p className="text-sm font-medium text-red-800 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={status === 'submitting' || !turnstileToken}
          >
            {status === 'submitting' ? 'Submitting...' : 'Submit Tool'}
          </Button>
        </form>
      </div>
    </div>
  );
}
