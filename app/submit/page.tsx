'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import {
  ArrowLeft,
  CheckCircle2,
  GitFork,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';

const fieldClass =
  'border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/15 min-h-12 w-full rounded-xl border px-3.5 text-sm outline-none transition focus:ring-4';

export default function SubmitToolPage() {
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const githubUrl = String(formData.get('githubUrl') || '').trim();
    const websiteUrl = String(formData.get('websiteUrl') || '').trim();

    if (!githubUrl && !websiteUrl) {
      setStatus('error');
      setErrorMessage('Add a GitHub repository or website URL.');
      return;
    }

    if (!turnstileToken) {
      setStatus('error');
      setErrorMessage('Please complete the security check.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/v1/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          githubUrl,
          websiteUrl,
          logoUrl: formData.get('logoUrl'),
          submittedBy: formData.get('submittedBy'),
          note: formData.get('note'),
          turnstileToken,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many submissions. Please try again later.');
        }
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'We could not submit this tool.');
      }

      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'An unexpected error occurred.'
      );
    }
  };

  if (status === 'success') {
    return (
      <Container size="small" className="py-16 sm:py-24">
        <div className="border-primary/20 bg-card premium-shadow relative overflow-hidden rounded-3xl border p-7 text-center sm:p-12">
          <div className="bg-primary/10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
            <CheckCircle2 className="text-primary h-7 w-7" />
          </div>
          <h1 className="text-foreground mt-6 text-3xl font-black tracking-tight sm:text-4xl">
            Submission received
          </h1>
          <p className="text-muted-foreground mx-auto mt-4 max-w-xl leading-7">
            Thank you for helping improve TiloBox. Our team will review the tool
            for quality, fit, and accurate information.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="rounded-xl">
              <Link href="/browse">Browse the directory</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <section className="relative isolate overflow-hidden py-12 sm:py-20">
      <div className="site-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-30" />
      <Container size="small">
        <Link
          href="/"
          className="text-muted-foreground hover:text-primary mb-8 inline-flex items-center gap-2 text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to TiloBox
        </Link>

        <div className="mb-9">
          <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
            <Sparkles className="h-4 w-4" /> Community submissions
          </div>
          <h1 className="text-foreground mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            Submit a great tool
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-8">
            Share a credible open-source project, free product, or AI resource.
            We review every submission before it appears in the directory.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-border bg-card premium-shadow space-y-8 rounded-3xl border p-5 sm:p-8"
        >
          <fieldset className="space-y-5">
            <legend className="text-foreground mb-5 flex items-center gap-2 text-lg font-bold">
              <GitFork className="text-primary h-5 w-5" /> Tool details
            </legend>
            <div>
              <label
                htmlFor="name"
                className="text-foreground mb-2 block text-sm font-semibold"
              >
                Tool name <span className="text-primary">*</span>
              </label>
              <input
                id="name"
                name="name"
                required
                maxLength={100}
                className={fieldClass}
                placeholder="e.g. AppFlowy"
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="githubUrl"
                  className="text-foreground mb-2 block text-sm font-semibold"
                >
                  GitHub repository
                </label>
                <input
                  type="url"
                  id="githubUrl"
                  name="githubUrl"
                  className={fieldClass}
                  placeholder="https://github.com/owner/repo"
                />
              </div>
              <div>
                <label
                  htmlFor="websiteUrl"
                  className="text-foreground mb-2 block text-sm font-semibold"
                >
                  Website
                </label>
                <input
                  type="url"
                  id="websiteUrl"
                  name="websiteUrl"
                  className={fieldClass}
                  placeholder="https://example.com"
                />
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              Add at least one URL so our team can review the tool.
            </p>
            <div>
              <label
                htmlFor="logoUrl"
                className="text-foreground mb-2 block text-sm font-semibold"
              >
                Custom logo URL{' '}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <input
                type="url"
                id="logoUrl"
                name="logoUrl"
                className={fieldClass}
                placeholder="https://example.com/logo.svg"
              />
            </div>
          </fieldset>

          <fieldset className="border-border space-y-5 border-t pt-8">
            <legend className="text-foreground mb-5 flex items-center gap-2 pr-3 text-lg font-bold">
              <ShieldCheck className="text-primary h-5 w-5" /> About your
              submission
            </legend>
            <div>
              <label
                htmlFor="submittedBy"
                className="text-foreground mb-2 block text-sm font-semibold"
              >
                Your email{' '}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <input
                type="email"
                id="submittedBy"
                name="submittedBy"
                autoComplete="email"
                className={fieldClass}
                placeholder="you@example.com"
              />
              <p className="text-muted-foreground mt-2 text-xs">
                Used only if we need clarification about this submission.
              </p>
            </div>
            <div>
              <label
                htmlFor="note"
                className="text-foreground mb-2 block text-sm font-semibold"
              >
                Note to reviewer{' '}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <textarea
                id="note"
                name="note"
                rows={4}
                maxLength={1000}
                className={`${fieldClass} resize-y py-3 leading-6`}
                placeholder="Why is this tool useful? What should we know?"
              />
            </div>
          </fieldset>

          <div className="border-border flex min-w-0 justify-center overflow-hidden rounded-2xl border p-2 sm:p-4">
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''}
              options={{ size: 'flexible', theme: 'auto' }}
              onSuccess={(token) => {
                setTurnstileToken(token);
                setErrorMessage('');
                setStatus('idle');
              }}
              onExpire={() => setTurnstileToken(null)}
              onError={() =>
                setErrorMessage(
                  'The security check failed to load. Please refresh the page.'
                )
              }
            />
          </div>

          {errorMessage && (
            <div
              className="bg-destructive/10 text-destructive rounded-xl border border-current/20 p-4"
              role="alert"
            >
              <p className="text-sm font-semibold">{errorMessage}</p>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="min-h-12 w-full rounded-xl"
            disabled={status === 'submitting' || !turnstileToken}
          >
            <Send className="h-4 w-4" />
            {status === 'submitting' ? 'Submitting…' : 'Submit for review'}
          </Button>
        </form>
      </Container>
    </section>
  );
}
